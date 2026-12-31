// The site's type system, written as roles. Every piece of visible text on every page must be set as one of these;
// fonts.spec.ts checks that on desktop and on a phone. To change how the site's type works, change it here and in the
// stylesheet together. Drawings of other things (app thumbnails, the Wallet card preview) carry `data-type-drawing`
// and are not checked.
import type { TextStyle } from './type-audit';

export interface Role {
  name: string;
  /** Where the role is used, for the failure message. */
  use: string;
  /** Sizes in px on screens 760px and wider, and on narrower ones. */
  desktop: number[];
  phone: number[];
  weights: number[];
  /** Line height as a multiple of the size. */
  leading: number[];
  /** Letter spacing in em. */
  tracking: number[];
  /** Only on the home page, which uses no other roles. */
  home?: true;
}

/** One typeface for everything but code, which is not checked. */
const FAMILY = 'Podkova';

export const roles: Role[] = [
  { name: 'Interface text', use: 'navigation, buttons, chips and labels', desktop: [17], phone: [17], weights: [400, 600], leading: [1.45], tracking: [0] },
  { name: 'Corner control', use: 'search and the light/dark switch in the header', desktop: [15], phone: [15], weights: [400], leading: [1.45], tracking: [0] },
  { name: 'List label', use: 'contents list and dates in the notes list', desktop: [17], phone: [16, 17], weights: [400], leading: [1.3], tracking: [0] },
  { name: 'Figure label', use: 'boxes and titles in a diagram', desktop: [17], phone: [17], weights: [400, 600], leading: [1.4], tracking: [0] },
  { name: 'Month', use: 'months in the notes list', desktop: [21], phone: [21], weights: [400], leading: [1.45], tracking: [0] },
  { name: 'Linked note', use: 'the linked notes in the rail', desktop: [18], phone: [18], weights: [400], leading: [1.3], tracking: [0] },
  { name: 'Description', use: 'summaries, captions and tables', desktop: [18], phone: [18], weights: [400, 600], leading: [1.42], tracking: [0] },
  { name: 'Row description', use: 'notes list on a phone', desktop: [18], phone: [18], weights: [400], leading: [1.4], tracking: [0] },
  { name: 'Reference', use: 'footnotes', desktop: [18], phone: [18], weights: [400], leading: [1.5], tracking: [0] },
  { name: 'Footnote number', use: 'the ring in the text, and on a second way back', desktop: [14], phone: [14], weights: [400, 500], leading: [1], tracking: [0] },
  { name: 'Row', use: 'lists of links', desktop: [19, 20], phone: [19, 20], weights: [400], leading: [1.45], tracking: [0] },
  { name: 'Note name', use: 'note titles in lists and links', desktop: [20], phone: [20], weights: [400], leading: [1.3], tracking: [0] },
  { name: 'Note text', use: 'the text of a note', desktop: [21], phone: [19], weights: [400, 600], leading: [1.58, 1.55], tracking: [0] },
  { name: 'Letter text', use: 'the About page', desktop: [21], phone: [19], weights: [400], leading: [1.5], tracking: [0] },
  { name: 'Section heading', use: 'card titles and section headings', desktop: [25], phone: [25], weights: [400], leading: [1.24], tracking: [0] },
  { name: 'Figure of speed', use: 'the numbers on Grove’s page', desktop: [31], phone: [31], weights: [400], leading: [1.24], tracking: [0] },
  { name: 'Note heading', use: 'h2 inside a note', desktop: [31], phone: [27], weights: [400], leading: [1.2], tracking: [-0.01] },
  { name: 'Subheading', use: 'h3 inside a note', desktop: [24], phone: [22], weights: [400], leading: [1.3], tracking: [0] },
  { name: 'Note intro', use: 'the paragraph under a note’s title', desktop: [24], phone: [22], weights: [400], leading: [1.36], tracking: [0] },
  { name: 'Page intro', use: 'the paragraph under a page title', desktop: [25], phone: [22], weights: [400], leading: [1.36], tracking: [0] },
  { name: 'Letter intro', use: 'the paragraph under “About”', desktop: [27], phone: [22], weights: [400], leading: [1.35], tracking: [0] },
  { name: 'Page title', use: 'page titles', desktop: [52], phone: [38], weights: [400], leading: [1.06], tracking: [-0.015] },
  { name: 'Note title', use: 'the title of a note', desktop: [48], phone: [38], weights: [400], leading: [1.08], tracking: [-0.015] },
  { name: 'Home greeting', use: 'the first line of the letter', desktop: [60], phone: [42], weights: [400], leading: [1.05], tracking: [-0.015], home: true },
  { name: 'Home lead', use: 'the line under the greeting', desktop: [27], phone: [23], weights: [400], leading: [1.35], tracking: [0], home: true },
  { name: 'Home letter', use: 'the letter', desktop: [21], phone: [19], weights: [400], leading: [1.5], tracking: [0], home: true },
  { name: 'Home status', use: 'the button and sentence under the net', desktop: [17], phone: [17], weights: [400], leading: [1.35], tracking: [0], home: true },
  { name: 'Home small control', use: 'the light/dark switch', desktop: [15], phone: [15], weights: [400], leading: [1.5], tracking: [0], home: true },
];

const near = (value: number, allowed: number[], slack: number) => allowed.some((a) => Math.abs(a - value) <= slack);

/** What is wrong with this text for a given role; empty when it fits. */
function problems(text: TextStyle, role: Role, phone: boolean): string[] {
  const sizes = phone ? role.phone : role.desktop;
  const wrong: string[] = [];
  if (text.family !== FAMILY) wrong.push(`typeface ${text.family} (expected ${FAMILY})`);
  if (!sizes.includes(text.size)) wrong.push(`size ${text.size}px (expected ${sizes.join(' or ')}px)`);
  if (!role.weights.includes(text.weight)) wrong.push(`weight ${text.weight} (expected ${role.weights.join(', ')})`);
  if (!near(text.leading, role.leading, 0.011)) wrong.push(`line height ${text.leading || 'browser default'} (expected ${role.leading.join(' or ')})`);
  if (!near(text.tracking, role.tracking, 0.002)) wrong.push(`letter spacing ${text.tracking}em (expected ${role.tracking.join(' or ')}em)`);
  if (text.upper) wrong.push('capitals (not expected)');
  return wrong;
}

/** Undefined when the text fits a role; otherwise the nearest role and what differs from it. */
export function check(text: TextStyle, phone: boolean, home = false): { role: Role; wrong: string[] } | undefined {
  if (text.code) return undefined; // Paper Mono, checked in typography.spec.ts
  let best: { role: Role; wrong: string[] } | undefined;
  for (const role of roles) {
    if (Boolean(role.home) !== home) continue;
    const wrong = problems(text, role, phone);
    if (!wrong.length) return undefined;
    if (!best || wrong.length < best.wrong.length) best = { role, wrong };
  }
  return best;
}
