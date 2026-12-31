import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { describe, expect, test } from 'vitest';
import { noteCover } from '../src/notes/cover';
import { fitLabel, fitTitle, noteImageSvg, siteImageSvg, TITLE, titleHeight, titleWidth } from '../src/notes/share-card';
import { noteFiles } from './note-files';

const long = 'What Happens When Every Agent in the Organization Quietly Routes Its Requests Through a Single Vendor Gateway Nobody Audits';
const titles = ['Hubs', 'AI as the Ultimate Hub', 'Designing Resilient AI Systems Through Network Science', long, 'Supercalifragilisticexpialidociousnessnessnessness tokens'];
const ALERT = '#d92f55';
const published = noteFiles().filter((note) => !note.draft).map((note) => note.slug);
const image = (cover: string) => noteImageSvg({ title: 'AI as the Ultimate Hub', series: 'Networks', slot: 1, readingTime: '3 min read', cover });

test.each(titles)('the title "%s" fits the share image in at most four lines', (title) => {
  const { size, lines } = fitTitle(title);
  expect(size).toBeGreaterThanOrEqual(TITLE.smallest);
  expect(size).toBeLessThanOrEqual(TITLE.largest);
  expect(lines.length).toBeGreaterThan(0);
  expect(lines.length).toBeLessThanOrEqual(4);
  expect(titleHeight(lines.length, size)).toBeLessThanOrEqual(300);
  for (const line of lines) expect(titleWidth(line, size)).toBeLessThanOrEqual(TITLE.width);
});

test('a title that fits is kept whole, one that does not ends with an ellipsis', () => {
  expect(fitTitle(titles[2]).lines.join(' ')).toBe(titles[2]);
  expect(fitTitle(long).lines.at(-1)).toMatch(/\S…$/);
  expect(fitTitle(titles[4]).lines[0]).toMatch(/^Supercali.*…$/);
});

test('the label names the series and reading time, and a series too long for the thread is shortened', () => {
  expect(fitLabel('Networks', '3 min read').text).toBe('Networks · 3 min read');
  expect(fitLabel(undefined, '3 min read').text).toBe('Note · 3 min read');
  expect(fitLabel('Networks').text).toBe('Networks');
  const cut = fitLabel('Everything that connects to everything else '.repeat(3), '3 min read');
  expect(cut.text).toMatch(/^Everything that connects.*\S… · 3 min read$/);
  expect(cut.end).toBeLessThanOrEqual(1092);
});

test('the share images draw their text as outlines, so they do not depend on fonts installed on the build machine', () => {
  for (const svg of [image(noteCover('ai-as-the-ultimate-hub')), siteImageSvg()]) {
    expect(svg).toMatch(/^<svg [^>]*width="1200" height="630"/);
    expect(svg).not.toMatch(/<text|font-family|class=|NaN|Infinity|undefined/);
    expect((svg.match(/<path /g) ?? []).length).toBeGreaterThan(40);
  }
});

test.each(published)('the image of %s is red only where its cover marks a failure', (id) => {
  const cover = noteCover(id);
  expect(image(cover).includes(ALERT)).toBe(/class="[^"]*\bbad\b/.test(cover));
});

test('a shape the share image cannot draw stops the build', () => {
  expect(() => image('<line x1="0" y1="0" x2="9" y2="9"/><path d="M0 0L9 9"/>')).toThrow(/can't draw <path/);
  expect(() => image('<ellipse cx="5" cy="5" rx="4" ry="2"/>')).toThrow(/can't draw <ellipse/);
});

// CI tests the Blood build, which is the one published; build.test.ts makes the Astro one beside it.
describe.skipIf(!process.env.SITE_DIST)('the two builds', () => {
  const folders = [join(__dirname, '../dist/og'), join(__dirname, '..', process.env.SITE_DIST ?? '', 'og')];
  test('draw the same share images', async () => {
    expect(existsSync(folders[1])).toBe(true);
    const files = readdirSync(folders[0]).sort();
    expect(readdirSync(folders[1]).sort()).toEqual(files);
    expect(files).toHaveLength(published.length + 1);
    const different: string[] = [];
    for (const file of files) {
      const [a, b] = await Promise.all(folders.map((folder) => sharp(join(folder, file)).flatten({ background: '#fff' }).toColourspace('srgb').raw().toBuffer({ resolveWithObject: true })));
      expect([b.info.width, b.info.height, b.info.channels]).toEqual([a.info.width, a.info.height, a.info.channels]);
      let total = 0, far = 0;
      for (let i = 0; i < a.data.length; i += 3) {
        const gap = Math.max(Math.abs(a.data[i] - b.data[i]), Math.abs(a.data[i + 1] - b.data[i + 1]), Math.abs(a.data[i + 2] - b.data[i + 2]));
        total += gap;
        if (gap > 64) far += 1;
      }
      const pixels = a.data.length / 3;
      // The edges of shapes are smoothed by two different programs; anything moved or missing is far more than this.
      if (total / pixels > 0.25 || far > 100) different.push(`${file}: average ${(total / pixels).toFixed(2)} of 255, ${far} pixels far apart`);
    }
    expect(different).toEqual([]);
  }, 60_000);
});
