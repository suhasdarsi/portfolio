import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { rankSeries, seriesBead } from '../src/notes/series.mjs';
import { buildWikilinkIndex, extractWikilinkTargets, resolveWikilink } from '../src/notes/wikilinks.mjs';

const tempDirs: string[] = [];

function makeFixture() {
  const blog = mkdtempSync(join(tmpdir(), 'wikilinks-'));
  tempDirs.push(blog);
  return { blog };
}

function writeMarkdown(file: string, frontmatter: string, body = '') {
  writeFileSync(file, `---\n${frontmatter.trim()}\n---\n\n${body}`);
}

afterEach(() => {
  for (const dir of tempDirs.splice(0)) {
    rmSync(dir, { recursive: true, force: true });
  }
});

describe('native wikilinks', () => {
  it('resolves note filenames, titles, and headings to public routes', () => {
    expect(resolveWikilink('ai-as-the-ultimate-hub')).toMatchObject({
      id: 'ai-as-the-ultimate-hub',
      href: '/notes/ai-as-the-ultimate-hub',
    });
    expect(resolveWikilink('AI as the Ultimate Hub#The Implications')?.href).toBe(
      '/notes/ai-as-the-ultimate-hub#the-implications'
    );
  });

  it('extracts linked notes without treating embeds as backlinks', () => {
    const markdown =
      'See [[ai-as-the-ultimate-hub|AI as the Ultimate Hub]] and [[small-world-networks-and-hubs#The Power-Law Distribution]]. ![[diagram.png]]';

    expect(extractWikilinkTargets(markdown)).toEqual([
      'ai-as-the-ultimate-hub',
      'small-world-networks-and-hubs#The Power-Law Distribution',
    ]);
  });

  it('does not resolve missing notes', () => {
    expect(resolveWikilink('a-note-that-does-not-exist')).toBeUndefined();
  });

  it('indexes only published documents using parsed frontmatter', () => {
    const fixture = makeFixture();
    writeMarkdown(join(fixture.blog, 'published.md'), 'title: "Published Note"');
    writeMarkdown(join(fixture.blog, 'draft.md'), 'title: "Draft Note"\ndraft: true');
    writeMarkdown(join(fixture.blog, 'due.md'), 'title: "Due Note"\ndraft: true\ndueDate: 2020-01-01');

    const index = buildWikilinkIndex(fixture.blog);

    expect(resolveWikilink('Published Note', index)?.href).toBe('/notes/published');
    expect(resolveWikilink('Draft Note', index)).toBeUndefined();
    expect(resolveWikilink('Due Note', index)?.href).toBe('/notes/due');
    expect(new Set([...index.values()].map((entry) => entry.id))).toEqual(new Set(['published', 'due']));
  });

  it('gives each note the bead of its series, biggest series first, and none past the third', () => {
    const fixture = makeFixture();
    const series: Record<string, string> = { a: 'Beta', b: 'Beta', c: 'Alpha', d: 'Gamma', e: 'Zeta' };
    for (const [id, name] of Object.entries(series)) writeMarkdown(join(fixture.blog, `${id}.md`), `title: "${id}"\nseries: ${name}`);
    writeMarkdown(join(fixture.blog, 'f.md'), 'title: "f"');
    writeMarkdown(join(fixture.blog, 'g.md'), 'title: "g"\nseries: Alpha\ndraft: true');
    const index = buildWikilinkIndex(fixture.blog);
    expect(['a', 'b', 'c', 'd', 'e', 'f'].map((id) => resolveWikilink(id, index)?.series)).toEqual([1, 1, 2, 3, undefined, undefined]);
    expect(resolveWikilink('c#A heading', index)).toMatchObject({ href: '/notes/c#a-heading', series: 2 });
    expect(rankSeries(['Beta', 'Beta', undefined, 'Alpha']).names).toEqual(['Beta', 'Alpha']);
    expect(seriesBead(2)).toBe('<i class="sdot" data-series="2"></i>');
    expect(seriesBead(undefined)).toBe('<i class="sdot"></i>');
  });

  it('does not validate links from draft documents', () => {
    const fixture = makeFixture();
    writeMarkdown(join(fixture.blog, 'published.md'), 'title: "Published Note"');
    writeMarkdown(join(fixture.blog, 'draft.md'), 'title: "Draft Note"\ndraft: true', '[[missing-note]]');

    expect(() => buildWikilinkIndex(fixture.blog)).not.toThrow();
  });

  it('allows links to notes that are not published yet, and resolves aliases', () => {
    const fixture = makeFixture();
    writeMarkdown(join(fixture.blog, 'source.md'), 'title: "Source Note"\naliases: ["Src"]', '[[Target Note]] %%[[Hidden Note]]%%');
    writeMarkdown(join(fixture.blog, 'target.md'), 'title: "Target Note"\ndraft: true');

    const index = buildWikilinkIndex(fixture.blog);
    expect(resolveWikilink('Target Note', index)).toBeUndefined();
    expect(resolveWikilink('Src', index)?.href).toBe('/notes/source');
    expect(extractWikilinkTargets('[[Target Note]] %%[[Hidden Note]]%%')).toEqual(['Target Note']);
  });

  it('rejects block references and ambiguous targets', () => {
    const fixture = makeFixture();
    writeMarkdown(join(fixture.blog, 'source.md'), 'title: "Source Note"', '[[Target Note#^block]]');
    writeMarkdown(join(fixture.blog, 'target.md'), 'title: "Target Note"');
    expect(() => buildWikilinkIndex(fixture.blog)).toThrow('Block-reference wikilinks are not supported');

    const other = makeFixture();
    writeMarkdown(join(other.blog, 'one.md'), 'title: "Same Title"');
    writeMarkdown(join(other.blog, 'two.md'), 'title: "Same Title"');
    expect(() => buildWikilinkIndex(other.blog)).toThrow('Ambiguous wikilink target');
  });
});
