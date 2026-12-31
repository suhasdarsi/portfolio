import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { noteOpening, openings, openingsJson } from '../src/notes/openings';
import { route, world } from '../src/notes/playable';
import { noteFiles } from './note-files';

test('every published note has an opening drawing, and one without stops the build', () => {
  for (const { slug } of noteFiles().filter((note) => !note.draft)) expect(noteOpening(slug), slug).toBeDefined();
  expect(() => noteOpening('nobody-drew-this')).toThrow('no opening drawing');
});

test('every drawing has both layouts, a caption and a description, and fits attributes and JSON as it is', () => {
  for (const [id, { wide, tall, caption, alt }] of Object.entries(openings)) {
    for (const part of [wide, tall, caption, alt]) expect(part, id).toBeTruthy();
    expect(wide + tall, id).not.toMatch(/NaN|undefined/);
  }
});

test('the Blood build has the same drawings (run `bun scripts/build-openings.ts`)', () => {
  expect(readFileSync('blood/data/openings.json', 'utf8')).toBe(openingsJson());
});

test('small worlds: the hub shortens the way between two far beads, and never lengthens it', () => {
  const steps = (to: number, tied: boolean) => route(world.from, to, tied).length - 1;
  expect([steps(4, true), steps(4, false)]).toEqual([4, 9]);
  for (let to = 0; to < world.count; to++) {
    const round = Math.abs(to - world.from);
    expect(steps(to, false)).toBe(Math.min(round, world.count - round));
    expect(steps(to, true)).toBeLessThanOrEqual(steps(to, false));
  }
});
