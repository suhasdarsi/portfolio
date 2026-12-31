// The share images (og:image): one for each note and one for the site, as a 1200x630 SVG for sharp to turn into a PNG.
// The spec is design-directions/share-images.md, and blood/share_card.blood draws the same pictures.
// Text is drawn as glyph outlines from the site's own font file, so an image looks the same on any machine (sharp's SVG
// renderer otherwise falls back to whatever font the build machine has).
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import * as fontkit from 'fontkit';
import { marks, shape } from '../home/drawings';
import { catchNet, cutHub, layouts, makeNet, settleNet } from '../home/net';
import { site } from '../site/site';

// Light theme colours from site.css.
const color = { bg: '#ffffff', ink: '#241a2e', muted: '#665b70', thread: '#8d8298', green: '#0f8a6d', violet: '#7a47c9', orange: '#d97a00', alert: '#d92f55' };

interface Face { layout(text: string, features: Record<string, boolean>): { glyphs: { path: { toSVG(): string } }[]; positions: { xAdvance: number }[] }; unitsPerEm: number }

let faces: { regular: Face; strong: Face } | undefined;
function loadFaces() {
  if (faces) return faces;
  const file = fontkit.create(readFileSync(resolve(process.cwd(), 'public/fonts/podkova.woff2'))) as unknown as { getVariation(v: Record<string, number>): Face };
  faces = { regular: file.getVariation({ wght: 400 }), strong: file.getVariation({ wght: 600 }) };
  return faces;
}

// Blood's font reader has no ligatures, so there are none here either.
const features = { liga: false, clig: false, calt: false };

/** Width in pixels of `text` set in `face` at `size`. */
const measure = (face: Face, text: string, size: number) =>
  (face.layout(text, features).positions.reduce((sum, p) => sum + p.xAdvance, 0) * size) / face.unitsPerEm;

/** `text` as outlines, starting at (x, baseline). */
function draw(face: Face, text: string, x: number, baseline: number, size: number, fill: string) {
  const run = face.layout(text, features);
  const scale = size / face.unitsPerEm;
  let pen = x;
  const paths = run.glyphs.map((glyph, i) => {
    const d = glyph.path.toSVG();
    const path = d && `<path transform="translate(${pen.toFixed(2)} ${baseline}) scale(${scale.toFixed(5)} ${(-scale).toFixed(5)})" d="${d}"/>`;
    pen += run.positions[i].xAdvance * scale;
    return path;
  });
  return `<g fill="${fill}">${paths.join('')}</g>`;
}

/** The title's box, and how large it may be set. `cap` is Podkova's capital height, in ems. */
export const TITLE = { width: 590, height: 300, maxLines: 4, largest: 92, smallest: 56, leading: 1.06, cap: 0.589 };

/** Width in pixels of one title line at `size`. */
export const titleWidth = (line: string, size: number) => measure(loadFaces().regular, line, size);

/** Height in pixels of a title, from the top of its first capital to its last baseline. */
export const titleHeight = (lines: number, size: number) => size * (TITLE.cap + TITLE.leading * (lines - 1));

/** Greedy word wrap of `words` into lines no wider than `width`. */
function wrap(words: string[], size: number, width: number) {
  const lines: string[] = [];
  for (const word of words) {
    const joined = lines.length ? `${lines.at(-1)} ${word}` : word;
    if (lines.length && titleWidth(joined, size) <= width) lines[lines.length - 1] = joined;
    else lines.push(word);
  }
  return lines;
}

/** The largest size at which the title fits its box, with the lines evened out (like `text-wrap: balance`). */
export function fitTitle(title: string) {
  const words = title.trim().split(/\s+/);
  for (let size = TITLE.largest; size >= TITLE.smallest; size -= 2) {
    const lines = wrap(words, size, TITLE.width);
    if (lines.length > TITLE.maxLines || titleHeight(lines.length, size) > TITLE.height || lines.some((line) => titleWidth(line, size) > TITLE.width)) continue;
    // Narrow the box until one more step would add a line, so the last line is not left short.
    let narrow = TITLE.width;
    while (narrow > 200 && wrap(words, size, narrow - 8).length === lines.length) narrow -= 8;
    return { size, lines: wrap(words, size, narrow) };
  }
  // Too long even at the smallest size: keep the lines there is room for and end the last with an ellipsis.
  const size = TITLE.smallest;
  const all = wrap(words, size, TITLE.width);
  const fits = (text: string) => titleWidth(text, size) <= TITLE.width;
  const lines = all.slice(0, TITLE.maxLines).map((line, i) => {
    const cut = i === TITLE.maxLines - 1 && all.length > TITLE.maxLines;
    if (!cut && fits(line)) return line;
    // Drop trailing words, then characters (a word wider than the box), until the line and its ellipsis fit.
    let text = line;
    while (/\s/.test(text) && !fits(`${text}…`)) text = text.replace(/\s+\S+$/, '');
    while (text && !fits(`${text}…`)) text = [...text].slice(0, -1).join('');
    return `${text.trimEnd()}…`;
  });
  return { size, lines };
}

const at = (x: number, y: number, drawing: string) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">${drawing}</g>`;
const circle = (r: number, fill: string) => `<circle r="${r}" fill="${fill}"/>`;
const ringBead = (r: number, width: number, stroke: string) => `<circle r="${r}" fill="${color.bg}" stroke="${stroke}" stroke-width="${width}"/>`;
const thread = (x1: number, y1: number, x2: number, y2: number, width: number, stroke = color.thread) =>
  `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round"/>`;
const sheet = (body: string) => `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630"><rect width="1200" height="630" fill="${color.bg}"/>${body}</svg>`;

/** The knotted hub: the site's mark. */
function hub(r: number) {
  const w = r * 0.55, h = r * 0.3;
  return `${circle(r, color.ink)}<path d="M${-w} ${-h}Q0 ${-h} 0 0Q0 ${h} ${w} ${h}M${-w} ${h}Q0 ${h} 0 0Q0 ${-h} ${w} ${-h}" fill="none" stroke="${color.bg}" stroke-width="${r * 0.1}"/>`;
}

/** A bead from the home page, with its colours written on it: `shape` leaves them to home.css. */
const bead = (kind: Parameters<typeof shape>[0], slot: 2 | 3 | 4, r: number) => {
  const fill = { 2: color.green, 3: color.violet, 4: color.orange }[slot];
  return shape(kind, slot, r).replace(/class="s( ring)? c\d"/g, (_, ring) => (ring ? `fill="${color.bg}" stroke="${fill}"` : `fill="${fill}"`));
};

/** The bead of the note's series, as in `.sdot`; a plain ring for a note in none. */
function seriesBead(slot?: number) {
  if (slot === 1) return bead('circle', 3, 13);
  if (slot === 2) return bead('square', 4, 14);
  if (slot === 3) return bead('diamond', 2, 13);
  return ringBead(10.5, 5, color.ink);
}

// Where a note's drawing goes, and the most it is enlarged.
const BOX = { x: 716, y: 144, width: 412, height: 414, most: 2.3 };
/** The smallest radius of a bead, so it survives at a quarter of the size. */
const SMALLEST_BEAD = 9;

/**
 * A cover (see cover.ts) with its colours written on each element, scaled so its own bounds fill the box. It knows the
 * three shapes covers are made of, and stops the build at any other instead of leaving it out of the picture.
 */
function figure(cover: string) {
  const shapes = (cover.match(/<[^>]*>/g) ?? []).map((tag) => {
    const name = tag.match(/^<(line|circle|rect)\s/)?.[1];
    if (!name) throw new Error(`A share image can't draw ${tag}. Teach \`figure\` in src/notes/share-card.ts and \`figure\` in blood/share_card.blood about it.`);
    const number = (attribute: string) => Number(tag.match(new RegExp(` ${attribute}="([^"]*)"`))?.[1] ?? 0);
    const classes = (tag.match(/ class="([^"]*)"/)?.[1] ?? '').split(' ');
    const [x, y, r] = [number('cx'), number('cy'), number('r')];
    const bounds = name === 'line' ? [number('x1'), number('y1'), number('x2'), number('y2')]
      : name === 'circle' ? [x - r, y - r, x + r, y + r]
      : [number('x'), number('y'), number('x') + number('width'), number('y') + number('height')];
    return { name, tag, r, bounds, has: (name: string) => classes.includes(name) };
  });
  if (!shapes.length) return ''; // a test fixture without a cover
  const xs = shapes.flatMap(({ bounds }) => [bounds[0], bounds[2]]), ys = shapes.flatMap(({ bounds }) => [bounds[1], bounds[3]]);
  const left = Math.min(...xs), top = Math.min(...ys), width = Math.max(...xs) - left, height = Math.max(...ys) - top;
  const scale = Math.min(BOX.width / width, BOX.height / height, BOX.most);
  /** A size in the finished picture, in the drawing's own units. */
  const px = (size: number) => (size / scale).toFixed(3);
  const body = shapes.map(({ name, tag, r, has }) => {
    const paint = name === 'line'
      ? `stroke="${has('bad') ? color.alert : color.thread}" stroke-width="${px(has('bad') ? 5 : 3.5)}" stroke-linecap="round"${has('cut') ? ` stroke-dasharray="${px(2)} ${px(10)}"` : ''}`
      : has('zone') ? `fill="none" stroke="${color.thread}" stroke-width="${px(3)}" stroke-linecap="round" stroke-dasharray="${px(8)} ${px(10)}"`
      : `fill="${has('bad') ? color.alert : has('gate') ? color.orange : has('hub') ? color.violet : color.ink}"`;
    const small = name === 'circle' && has('n') && r * scale < SMALLEST_BEAD;
    return (small ? tag.replace(/ r="[^"]*"/, ` r="${px(SMALLEST_BEAD)}"`) : tag).replace(/ class="[^"]*"/, '').replace(`<${name}`, `<${name} ${paint}`);
  });
  const x = BOX.x + (BOX.width - width * scale) / 2 - left * scale, y = BOX.y + (BOX.height - height * scale) / 2 - top * scale;
  return `<g transform="translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${scale.toFixed(4)})">${body.join('')}</g>`;
}

const LABEL = { x: 128, size: 28, end: 1092 };

/** The line above the title: the note's series and reading time. A series too long for the thread ends with an ellipsis. */
export function fitLabel(series = 'Note', readingTime = '') {
  const label = (name: string) => [name, readingTime].filter(Boolean).join(' · ');
  const end = (text: string) => LABEL.x + measure(loadFaces().regular, text, LABEL.size);
  let text = label(series);
  for (let kept = [...series]; end(text) > LABEL.end && kept.length; text = label(`${kept.join('').trimEnd()}…`)) kept = kept.slice(0, -1);
  return { text, end: end(text) };
}

export interface NoteImage {
  title: string;
  series?: string;
  /** Which bead the series has (series.mjs). */
  slot?: number;
  readingTime?: string;
  /** The note's cover, from cover.ts. */
  cover: string;
}

export function noteImageSvg({ title, series, slot, readingTime, cover }: NoteImage): string {
  const { regular, strong } = loadFaces();
  const { size, lines } = fitTitle(title);
  // The title block is centred between the thread and the name.
  const top = 144, bottom = 486;
  const first = Math.round(top + (bottom - top - titleHeight(lines.length, size)) / 2 + size * TITLE.cap);
  const label = fitLabel(series, readingTime);
  return sheet([
    // The tight thread of the site's header, with the note's bead on it. It breaks for the label.
    thread(72, 84, 112, 84, 3), thread(label.end + 18, 84, 1128, 84, 3), at(88, 84, seriesBead(slot)), at(1128, 84, circle(6, color.ink)),
    draw(regular, label.text, LABEL.x, 93, LABEL.size, color.muted),
    ...lines.map((line, i) => draw(regular, line, 72, Math.round(first + i * size * TITLE.leading), size, color.ink)),
    figure(cover),
    at(94, 540, hub(22)), draw(strong, site.name, 130, 551, 34, color.ink),
  ].join(''));
}

/** The home page as a visitor first sees it: the hub has come loose and three red threads hold the net. */
export function siteImageSvg(): string {
  const { regular } = loadFaces();
  const net = makeNet('wide');
  cutHub(net);
  catchNet(net);
  settleNet(net);
  const scale = 0.92, x = (value: number) => 48 + value * scale, y = (value: number) => 304 + value * scale;
  // The emergency threads go on top.
  const threads = net.threads.filter(({ on }) => on).sort((a, b) => Number(a.kind === 'catch') - Number(b.kind === 'catch'))
    .map(({ a, b, kind }) => thread(x(a.x), y(a.y), x(b.x), y(b.y), kind === 'catch' ? 5 : 3.5, kind === 'catch' ? color.alert : undefined));
  const drawings = new Map(Object.values(marks).map((mark) => [mark.bead as string, bead(mark.shape, mark.colour, 16)]));
  drawings.set('h', hub(layouts.wide.hubR));
  const beads = [...net.beads.values()].map((each) => at(x(each.x), y(each.y), drawings.get(each.id) ?? circle(6, color.ink)));
  // The headline breaks after its comma.
  const headline = site.headline.split(/(?<=,) /).map((line, i) => draw(regular, line, 216, 214 + i * 66, 58, color.ink));
  return sheet([draw(regular, site.name, 214, 136, 92, color.ink), ...headline, ...threads, ...beads].join(''));
}
