import { describe, it, expect } from 'vitest';
import { labelLines, noteGraph } from '../src/notes/graph';
import type { NoteLinks } from '../src/notes/notes';

// Six notes shaped like the real garden: one note linked with all the others, four linked with each other, and one
// linked only with the hub.
const ids = ['hub', 'a', 'b', 'c', 'd', 'leaf'];
const pairs: [string, string][] = [['hub', 'a'], ['hub', 'b'], ['hub', 'c'], ['hub', 'd'], ['leaf', 'hub'], ['a', 'b'], ['a', 'c'], ['b', 'd'], ['c', 'd'], ['a', 'd']];
const linksFor = (ids: string[], pairs: [string, string][]) => new Map<string, NoteLinks>(ids.map((id) => [id, {
  linksTo: pairs.filter(([from]) => from === id).map(([, to]) => to),
  linkedFrom: pairs.filter(([, to]) => to === id).map(([from]) => from),
} as NoteLinks]));
const links = linksFor(ids, pairs);
const labels = new Map(ids.map((id) => [id, id === 'hub' ? 'Resilient AI systems' : id === 'leaf' ? 'Artifact and verifier' : `Note about ${id} things`]));

// The label's box as drawn: lines of 22.5px with the first baseline 16px below the top. Widths are the same estimate
// the layout uses, so this checks the layout against itself, not against a browser (the browser test does that).
type Graph = ReturnType<typeof noteGraph>;
function box(node: Graph['nodes'][number]) {
  const label = node.label!;
  if (label.pill) return { left: label.pill.x, top: label.pill.y, right: label.pill.x + label.pill.width, bottom: label.pill.y + label.pill.height };
  const width = Math.max(...label.lines.map((line) => line.length)) * 7.9;
  const left = label.anchor === 'start' ? label.x : label.anchor === 'end' ? label.x - width : label.x - width / 2;
  return { left, top: label.y - 16, right: left + width, bottom: label.y - 16 + label.lines.length * 22.5 };
}

// Only the hub's name is always drawn; every other name shows while its note is pointed at or focused, one at a
// time. So every note gets a name, every name sits inside the frame, and none covers the hub's name. Names may
// overlap each other, since only one shows at once.
function expectTidy(graph: Graph) {
  expect(graph.nodes.every((node) => node.label), 'every note has a name').toBe(true);
  for (const node of graph.nodes) {
    const b = box(node);
    expect(b.left, node.id).toBeGreaterThanOrEqual(0);
    expect(b.top, node.id).toBeGreaterThanOrEqual(0);
    expect(b.right, node.id).toBeLessThanOrEqual(graph.width);
    expect(b.bottom, node.id).toBeLessThanOrEqual(graph.height);
  }
  const hub = graph.nodes.find((node) => node.hub)!;
  const h = box(hub);
  for (const node of graph.nodes) {
    if (node === hub) continue;
    const b = box(node);
    expect(b.left < h.right && h.left < b.right && b.top < h.bottom && h.top < b.bottom, `${node.id} covers the hub's name`).toBe(false);
  }
}

describe('graph of notes', () => {
  for (const [width, height] of [[580, 400], [420, 340], [300, 300], [272, 340]]) {
    it(`names every note inside a ${width}×${height} frame, clear of the hub's name`, () => {
      expectTidy(noteGraph(ids, links, { width, height, labels }));
    });
  }

  // The home graph's zoom buttons sit over its bottom-right corner, so the layout keeps that corner clear: no note
  // (with a little room round it) and no name under the buttons.
  const reserve = { width: 126, height: 52 };
  function expectCornerClear(graph: Graph) {
    const corner = { left: graph.width - reserve.width, top: graph.height - reserve.height };
    for (const node of graph.nodes) {
      expect(node.x + node.r + 2 > corner.left && node.y + node.r + 2 > corner.top, `${node.id} sits under the buttons`).toBe(false);
      const b = box(node);
      expect(b.right > corner.left && b.bottom > corner.top, `${node.id}'s name sits under the buttons`).toBe(false);
    }
  }
  for (const [width, height] of [[580, 400], [420, 340], [300, 300], [272, 340]]) {
    it(`keeps the zoom buttons' corner of a ${width}×${height} frame clear`, () => {
      const graph = noteGraph(ids, links, { width, height, labels, reserve });
      expectTidy(graph);
      expectCornerClear(graph);
    });
  }
  const many = Array.from({ length: 14 }, (_, i) => `note-${String(i).padStart(2, '0')}`);
  const ring = many.map((id, i): [string, string] => [id, many[(i + 1) % many.length]]);
  const spokes = many.slice(1).filter((_, i) => i % 2 === 0).map((id): [string, string] => [id, many[0]]);
  for (const [width, height] of [[580, 400], [300, 300], [272, 340]]) {
    // The layout search is slow with 14 notes; CI runners are a few times slower than a laptop.
    it(`keeps the buttons' corner of a ${width}×${height} frame clear with many notes too`, () => {
      const graph = noteGraph(many, linksFor(many, [...ring, ...spokes]), { width, height, reserve, labels: new Map(many.map((id, i) => [id, `Note ${i} on systems`])) });
      expectTidy(graph);
      expectCornerClear(graph);
    }, 20_000);
  }

  it("never puts the hub's tag over another note's dot, even when the tag is nearly as wide as the frame", () => {
    const names = new Map(many.map((id, i) => [id, i === 0 ? 'Your AI vendor is a hub' : `Note ${i} on systems`]));
    const { nodes } = noteGraph(many, linksFor(many, [...ring, ...spokes]), { width: 272, height: 340, reserve, labels: names });
    const tag = box(nodes.find((node) => node.hub)!);
    for (const { id, hub, x, y, r } of nodes) if (!hub) {
      expect(x + r > tag.left && x - r < tag.right && y + r > tag.top && y - r < tag.bottom, `${id} is under the tag`).toBe(false);
    }
  }, 20_000);

  it("names a note's own neighbours in the rail, clear of the hub's name", () => {
    expectTidy(noteGraph(ids, links, { width: 320, height: 320, here: 'a', labels }));
  });

  it('keeps every name, even in a crowded frame, inside the frame', () => {
    // A long title with no short name, on the hub's tag in a small frame.
    const pair = ['first', 'second'];
    const long = new Map([['first', 'Designing Resilient AI Systems Through Network Science and Much More Besides'], ['second', 'Another note']]);
    expectTidy(noteGraph(pair, linksFor(pair, [['first', 'second']]), { width: 300, height: 300, labels: long }));
    // Ten notes with no links and long names: more than could all be shown at once.
    const many = Array.from({ length: 10 }, (_, i) => `note-${i}`);
    expectTidy(noteGraph(many, linksFor(many, []), { width: 300, height: 300, labels: new Map(many.map((id, i) => [id, `Note number ${i} about systems`])) }));
  });

  it('draws a single note', () => {
    const graph = noteGraph(['only'], linksFor(['only'], []), { width: 300, height: 300, labels: new Map([['only', 'The only note']]) });
    expect(graph.nodes).toHaveLength(1);
    expect(graph.nodes[0].hub).toBe(true);
    expectTidy(graph);
  });

  it('draws the most-linked note as the hub, on a tag, with every link to it marked', () => {
    const graph = noteGraph(ids, links, { width: 580, height: 400, labels });
    expect(graph.nodes.filter((node) => node.hub).map((node) => node.id)).toEqual(['hub']);
    expect(graph.nodes.find((node) => node.hub)!.label!.pill).toBeDefined();
    expect(graph.edges.filter((edge) => edge.spoke)).toHaveLength(5);
  });

  it('gives every named note a target a finger can hit (48px across at full size)', () => {
    for (const node of noteGraph(ids, links, { width: 300, height: 300, labels }).nodes) expect(node.hit).toBeGreaterThanOrEqual(24);
  });

  it("on a note, the note being read is the hub and only its own links are drawn", () => {
    const graph = noteGraph(ids, links, { width: 320, height: 320, here: 'a', labels });
    expect(graph.nodes.find((node) => node.hub)!.id).toBe('a');
    expect(graph.nodes.map((node) => node.id).sort()).toEqual(['a', 'b', 'c', 'd', 'hub']);
    expect(graph.edges.every((edge) => edge.a.id === 'a' || edge.b.id === 'a')).toBe(true);
  });

  it('is the same drawing every build, whatever order the notes load in', () => {
    const drawing = noteGraph(ids, links, { width: 580, height: 400, labels });
    expect(noteGraph(ids, links, { width: 580, height: 400, labels })).toEqual(drawing);
    const shuffled = linksFor([...ids].reverse(), [...pairs].reverse());
    expect(noteGraph([...ids].reverse(), shuffled, { width: 580, height: 400, labels })).toEqual(drawing);
    // Two notes with the same number of links: the hub is chosen by id, not by which came first.
    const tie = ['beta', 'alpha'];
    expect(noteGraph(tie, linksFor(tie, [['beta', 'alpha']]), { width: 300, height: 300 }).nodes.find((node) => node.hub)!.id).toBe('alpha');
  });

  it('splits a long name over two lines at most', () => {
    expect(labelLines('Small worlds')).toEqual(['Small worlds']);
    expect(labelLines('Why AI security is different')).toEqual(['Why AI security', 'is different']);
    expect(labelLines('Designing Resilient AI Systems Through Network Science')).toHaveLength(2);
  });
});
