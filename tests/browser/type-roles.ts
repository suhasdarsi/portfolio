// The site's type system, written as roles. Every piece of visible text on every page must be set as one of these;
// fonts.spec.ts checks that on desktop and on a phone. To change how the site's type works, change it here and in the
// stylesheet together. Drawings of other things (app thumbnails, the Wallet card preview) carry `data-type-drawing`
// and are not checked.
import type { TextStyle } from './type-audit';

export interface Role {
  name: string;
  /** Where the role is used, for the failure message. */
  use: string;
  families: string[];
  /** Sizes in px on screens 760px and wider, and on narrower ones. */
  desktop: number[];
  phone: number[];
  weights: number[];
  /** Line height as a multiple of the size. */
  leading: number[];
  /** Letter spacing in em. */
  tracking: number[];
  upper?: boolean;
  /** Only on the home page, which uses no other roles. */
  home?: true;
}

const MONO = ['Paper Mono'];
const LETTER = ['Podkova'];

export const roles: Role[] = [
  { name: 'Interface text', use: 'navigation, dates, buttons and labels', families: MONO, desktop: [15], phone: [15], weights: [400, 500, 600], leading: [1.5, 1.6], tracking: [0] },
  { name: 'Wordmark', use: 'site name in the header', families: MONO, desktop: [18], phone: [18], weights: [600], leading: [1.5], tracking: [-0.02] },
  { name: 'Label', use: 'small capital labels', families: MONO, desktop: [15], phone: [15], weights: [400, 500, 600], leading: [1.5, 1.6], tracking: [0.06], upper: true },
  { name: 'Heading', use: 'card titles and section headings', families: MONO, desktop: [22], phone: [22], weights: [550], leading: [1.3], tracking: [-0.02] },
  { name: 'Description', use: 'summaries and footnotes', families: MONO, desktop: [16], phone: [16], weights: [400], leading: [1.5, 1.6], tracking: [0] },
  { name: 'Catalogue title', use: 'monthly note list', families: MONO, desktop: [18], phone: [18], weights: [500], leading: [1.5], tracking: [-0.01] },
  { name: 'Reading text', use: 'note text and the About bio', families: MONO, desktop: [18], phone: [18], weights: [400, 500], leading: [1.6], tracking: [0] },
  { name: 'Intro', use: 'the paragraph under a page title', families: MONO, desktop: [20], phone: [18], weights: [400], leading: [1.5], tracking: [0] },
  { name: 'Note heading', use: 'h2 inside a note', families: MONO, desktop: [28], phone: [24], weights: [550], leading: [1.25], tracking: [-0.025] },
  { name: 'Page title', use: 'page titles', families: MONO, desktop: [48], phone: [34], weights: [500], leading: [1.12], tracking: [-0.035] },
  { name: 'Subheading', use: 'h3 inside a note', families: MONO, desktop: [22], phone: [18], weights: [600], leading: [1.3], tracking: [-0.01] },
  { name: 'Home greeting', use: 'the first line of the letter', families: LETTER, desktop: [60], phone: [44], weights: [400], leading: [1.05], tracking: [-0.015], home: true },
  { name: 'Home lead', use: 'the line under the greeting', families: LETTER, desktop: [27], phone: [23], weights: [400], leading: [1.35], tracking: [0], home: true },
  { name: 'Home letter', use: 'the letter', families: LETTER, desktop: [21], phone: [19], weights: [400], leading: [1.5], tracking: [0], home: true },
  { name: 'Home copy button', use: 'beside the email address', families: LETTER, desktop: [16.8], phone: [15.2], weights: [400], leading: [1.5], tracking: [0], home: true },
  { name: 'Home status', use: 'the button and sentence under the net', families: LETTER, desktop: [17], phone: [17], weights: [400], leading: [1.35], tracking: [0], home: true },
  { name: 'Home small control', use: 'the theme switch and the skip link', families: LETTER, desktop: [15], phone: [15], weights: [400], leading: [1.5], tracking: [0], home: true },
];

const near = (value: number, allowed: number[], slack: number) => allowed.some((a) => Math.abs(a - value) <= slack);

/** What is wrong with this text for a given role; empty when it fits. */
function problems(text: TextStyle, role: Role, phone: boolean): string[] {
  const sizes = phone ? role.phone : role.desktop;
  const wrong: string[] = [];
  if (!role.families.includes(text.family)) wrong.push(`typeface ${text.family} (expected ${role.families[0]})`);
  if (!sizes.includes(text.size)) wrong.push(`size ${text.size}px (expected ${sizes.join(' or ')}px)`);
  if (!role.weights.includes(text.weight)) wrong.push(`weight ${text.weight} (expected ${role.weights.join(', ')})`);
  if (!near(text.leading, role.leading, 0.011)) wrong.push(`line height ${text.leading || 'browser default'} (expected ${role.leading.join(' or ')})`);
  if (!near(text.tracking, role.tracking, 0.002)) wrong.push(`letter spacing ${text.tracking}em (expected ${role.tracking.join(' or ')}em)`);
  if (text.upper !== Boolean(role.upper)) wrong.push(text.upper ? 'capitals (not expected)' : 'not in capitals');
  return wrong;
}

/** Undefined when the text fits a role; otherwise the nearest role and what differs from it. */
export function check(text: TextStyle, phone: boolean, home = false): { role: Role; wrong: string[] } | undefined {
  if (text.code) return undefined; // code keeps the browser's monospace face
  let best: { role: Role; wrong: string[] } | undefined;
  for (const role of roles) {
    if (Boolean(role.home) !== home) continue;
    const wrong = problems(text, role, phone);
    if (!wrong.length) return undefined;
    if (!best || wrong.length < best.wrong.length) best = { role, wrong };
  }
  return best;
}
