// Writes the opening drawings where the Blood build reads them: `bun scripts/build-openings.ts`. Run it after a change to
// src/notes/openings.ts or src/notes/playable.ts; tests/openings.test.ts fails until the copy matches.
import { writeFileSync } from 'node:fs';
import { openingsJson } from '../src/notes/openings';

writeFileSync(new URL('../blood/data/openings.json', import.meta.url), openingsJson());
