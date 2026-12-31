// Draws the prototype share images. From the repository root: bun design-directions/share-images/render.ts
// Reads the site's own net, covers, titles and series, so the pictures show real content. Not part of the site.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import * as fontkit from 'fontkit';
import sharp from 'sharp';
import { catchNet, cutHub, layouts, makeNet, settleNet } from '../../src/home/net';
import { noteCover } from '../../src/notes/cover';
import { stripDiagramSource } from '../../src/notes/diagrams.mjs';
import { stripComments } from '../../src/notes/obsidian.mjs';
import { rankSeries } from '../../src/notes/series.mjs';
import { curl } from '../../src/site/format';
import { site } from '../../src/site/site';

const HERE = 'design-directions/share-images';
const C = { bg: '#ffffff', ink: '#241a2e', muted: '#665b70', thread: '#8d8298', c2: '#0f8a6d', c3: '#7a47c9', c4: '#d97a00', alert: '#d92f55' };

// ---- Text as outlines. Ligatures off, because Blood's font reader has none.
const file = fontkit.create(readFileSync('public/fonts/podkova.woff2')) as any;
const regular = file.getVariation({ wght: 400 }), strong = file.getVariation({ wght: 600 });
const OFF = { liga: false, clig: false, calt: false };
const measure = (face: any, text: string, size: number) => face.layout(text, OFF).positions.reduce((s: number, p: any) => s + p.xAdvance, 0) * size / face.unitsPerEm;
function draw(face: any, text: string, x: number, y: number, size: number, fill: string) {
  const run = face.layout(text, OFF), k = size / face.unitsPerEm;
  let out = '';
  run.glyphs.forEach((g: any, i: number) => {
    const d = g.path.toSVG();
    if (d) out += `<path transform="translate(${x.toFixed(2)} ${y}) scale(${k.toFixed(5)} ${(-k).toFixed(5)})" d="${d}"/>`;
    x += run.positions[i].xAdvance * k;
  });
  return `<g fill="${fill}">${out}</g>`;
}

// ---- The title: the largest size that fits its box, in at most four lines, lines evened out.
const CAP = .589; // Podkova's capital height, in ems
export const TITLE = { width: 590, height: 300, lines: 4, largest: 92, smallest: 56, leading: 1.06 };
function wrap(words: string[], size: number, width: number) {
  const lines: string[] = [];
  for (const word of words) {
    const joined = lines.length ? `${lines.at(-1)} ${word}` : word;
    if (lines.length && measure(regular, joined, size) <= width) lines[lines.length - 1] = joined; else lines.push(word);
  }
  return lines;
}
export function fitTitle(title: string) {
  const words = title.trim().split(/\s+/);
  for (let size = TITLE.largest; size >= TITLE.smallest; size -= 2) {
    const lines = wrap(words, size, TITLE.width);
    if (lines.length > TITLE.lines || size * (CAP + TITLE.leading * (lines.length - 1)) > TITLE.height || lines.some((l) => measure(regular, l, size) > TITLE.width)) continue;
    let narrow = TITLE.width;
    while (narrow > 200 && wrap(words, size, narrow - 8).length === lines.length) narrow -= 8;
    return { size, lines: wrap(words, size, narrow) };
  }
  const size = TITLE.smallest, all = wrap(words, size, TITLE.width), fits = (t: string) => measure(regular, t, size) <= TITLE.width;
  const lines = all.slice(0, TITLE.lines).map((line, i) => {
    if (fits(line) && !(i === TITLE.lines - 1 && all.length > TITLE.lines)) return line;
    let t = line;
    while (/\s/.test(t) && !fits(`${t}…`)) t = t.replace(/\s+\S+$/, '');
    while (t && !fits(`${t}…`)) t = t.slice(0, -1);
    return `${t.trimEnd()}…`;
  });
  return { size, lines };
}

// ---- Beads and hub, centred on 0,0.
const at = (x: number, y: number, s: string) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">${s}</g>`;
const circle = (r: number, f: string) => `<circle r="${r}" fill="${f}"/>`;
const square = (r: number, f: string) => `<rect x="${-r * .88}" y="${-r * .88}" width="${r * 1.76}" height="${r * 1.76}" rx="${r * .2}" fill="${f}"/>`;
const diamond = (r: number, f: string) => `<path d="M0 ${-r * 1.2}L${r * 1.2} 0 0 ${r * 1.2} ${-r * 1.2} 0z" fill="${f}"/>`;
const ringBead = (r: number, w: number, c: string) => `<circle r="${r}" fill="${C.bg}" stroke="${c}" stroke-width="${w}"/>`;
function hub(r: number) {
  const w = r * .55, h = r * .3;
  return `${circle(r, C.ink)}<path d="M${-w} ${-h}Q0 ${-h} 0 0Q0 ${h} ${w} ${h}M${-w} ${h}Q0 ${h} 0 0Q0 ${-h} ${w} ${-h}" fill="none" stroke="${C.bg}" stroke-width="${r * .1}"/>`;
}
const seriesBead = (slot?: number) => slot === 1 ? circle(13, C.c3) : slot === 2 ? square(14, C.c4) : slot === 3 ? diamond(13, C.c2) : ringBead(10.5, 5, C.ink);
const line = (x1: number, y1: number, x2: number, y2: number, c = C.thread, w = 3) => `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
const sheet = (body: string) => `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630"><rect width="1200" height="630" fill="${C.bg}"/>${body}</svg>`;

// ---- A note's drawing, scaled so its own bounds fill the box.
const BOX = { x: 716, y: 144, width: 412, height: 414, most: 2.3 };
const num = (tag: string, name: string) => Number(tag.match(new RegExp(` ${name}="([^"]*)"`))?.[1] ?? 0);
function figure(markup: string) {
  const tags = markup.match(/<(line|circle|rect)[^>]*>/g) ?? [];
  let l = 1e9, t = 1e9, r = -1e9, b = -1e9;
  const grow = (x1: number, y1: number, x2: number, y2: number) => { l = Math.min(l, x1, x2); r = Math.max(r, x1, x2); t = Math.min(t, y1, y2); b = Math.max(b, y1, y2); };
  for (const g of tags) {
    if (g.startsWith('<line')) grow(num(g, 'x1'), num(g, 'y1'), num(g, 'x2'), num(g, 'y2'));
    else if (g.startsWith('<circle')) grow(num(g, 'cx') - num(g, 'r'), num(g, 'cy') - num(g, 'r'), num(g, 'cx') + num(g, 'r'), num(g, 'cy') + num(g, 'r'));
    else grow(num(g, 'x'), num(g, 'y'), num(g, 'x') + num(g, 'width'), num(g, 'y') + num(g, 'height'));
  }
  const k = Math.min(BOX.width / (r - l), BOX.height / (b - t), BOX.most), px = (v: number) => (v / k).toFixed(3);
  const dx = BOX.x + (BOX.width - (r - l) * k) / 2 - l * k, dy = BOX.y + (BOX.height - (b - t) * k) / 2 - t * k;
  const body = tags.map((g) => {
    const cls = ` ${g.match(/class="([^"]*)"/)?.[1] ?? ''} `, has = (c: string) => cls.includes(` ${c} `), tag = g.slice(0, g.indexOf(' ')), rest = g.slice(tag.length).replace(/ class="[^"]*"/, '').replace(/\/?>$/, '');
    const paint = tag === '<line'
      ? `stroke="${has('bad') ? C.alert : C.thread}" stroke-width="${px(has('bad') ? 5 : 3.5)}" stroke-linecap="round"${has('cut') ? ` stroke-dasharray="${px(2)} ${px(10)}"` : ''}`
      : has('zone') ? `fill="none" stroke="${C.thread}" stroke-width="${px(3)}" stroke-linecap="round" stroke-dasharray="${px(8)} ${px(10)}"`
      : `fill="${has('bad') ? C.alert : has('gate') ? C.c4 : has('hub') ? C.c3 : C.ink}"`;
    // A bead is never under 9px, so it survives at a quarter of the size.
    const bead = tag === '<circle' && has('n') && num(g, 'r') * k < 9 ? rest.replace(/ r="[^"]*"/, ` r="${px(9)}"`) : rest;
    return `${tag}${bead} ${paint}/>`;
  }).join('');
  return `<g transform="translate(${dx.toFixed(2)} ${dy.toFixed(2)}) scale(${k.toFixed(4)})">${body}</g>`;
}

function noteCard(title: string, kicker: string, slot: number | undefined, markup: string) {
  const { size, lines } = fitTitle(title), step = size * TITLE.leading, cap = size * CAP;
  const top = 144, bottom = 486, first = Math.round(top + (bottom - top - cap - step * (lines.length - 1)) / 2 + cap);
  const label = 128, end = label + measure(regular, kicker, 28);
  return { size, lines, svg: sheet(
    // The tight thread of the site's header, with this note's series bead on it. It breaks for the label.
    line(72, 84, 112, 84) + line(end + 18, 84, 1128, 84) + at(88, 84, seriesBead(slot)) + at(1128, 84, circle(6, C.ink))
    + draw(regular, kicker, label, 93, 28, C.muted)
    + lines.map((l, i) => draw(regular, l, 72, Math.round(first + i * step), size, C.ink)).join('')
    + figure(markup)
    + at(94, 540, hub(22)) + draw(strong, site.name, 130, 551, 34, C.ink)) };
}

function siteCard() {
  const net = makeNet('wide'); cutHub(net); catchNet(net); settleNet(net);
  const k = .92, ox = 600 - 600 * k, oy = 304, p = (b: { x: number; y: number }) => [ox + b.x * k, oy + b.y * k] as const;
  const on = net.threads.filter((t) => t.on);
  const threads = [...on.filter((t) => t.kind !== 'catch'), ...on.filter((t) => t.kind === 'catch')].map((t) => line(...p(t.a), ...p(t.b), t.kind === 'catch' ? C.alert : C.thread, t.kind === 'catch' ? 5 : 3.5)).join('');
  const r = 16, shapes: Record<string, string> = { b0: circle(r, C.c3), b1: square(r, C.c2), b2: ringBead(r * .72, r * .55, C.c4), b3: diamond(r, C.c3), b4: `<path d="M0 ${-r * 1.1}L${r * 1.12} ${r * .85}H${-r * 1.12}z" fill="${C.c2}"/>`, b5: [-1, 1].map((s) => `<circle cx="${r * .56 * s}" r="${r * .54}" fill="${C.c4}"/>`).join('') };
  const beads = [...net.beads.values()].map((b) => at(...p(b), b.pin ? circle(6, C.ink) : b.id === 'h' ? hub(layouts.wide.hubR) : shapes[b.id])).join('');
  return sheet(draw(regular, site.name, 214, 136, 92, C.ink) + draw(regular, 'I study how AI systems fail,', 216, 214, 58, C.ink) + draw(regular, 'and how to deploy them safely.', 216, 280, 58, C.ink) + threads + beads);
}

// ---- Every published note, then the page that shows them.
const notes = readdirSync('content').filter((f) => f.endsWith('.md')).map((f) => {
  const raw = readFileSync(`content/${f}`, 'utf8'), [, head, body] = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)!;
  const get = (k: string) => head.match(new RegExp(`^${k}:\\s*"?(.*?)"?\\s*$`, 'm'))?.[1];
  const file = f.slice(0, -3), title = get('title') ?? file;
  const id = get('slug') ?? file.toLowerCase().replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-');
  const words = stripComments(stripDiagramSource(body)).split(/\s+/).filter(Boolean).length;
  return { id, title: curl(title), series: get('series'), draft: get('draft') === 'true', time: `${Math.ceil(words / 150)} min read` };
}).filter((n) => !n.draft).sort((a, b) => b.title.length - a.title.length);
const series = rankSeries(notes.map((n) => n.series));
mkdirSync(`${HERE}/pictures`, { recursive: true });
const save = (id: string, svg: string) => sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(`${HERE}/pictures/${id}.png`);
await save('site', siteCard());
const rows: string[] = [];
for (const n of notes) {
  const card = noteCard(n.title, `${n.series ?? 'Note'} · ${n.time}`, series.slot(n.series), noteCover(n.id));
  await save(n.id, card.svg);
  rows.push(`${n.id}\t${card.size}\t${card.lines.join(' / ')}`);
}
// Titles no note has yet: one word, too long, and one word wider than the box.
const tests = { 'test-short': 'Hubs', 'test-long': 'What Happens When Every Agent in the Organization Quietly Routes Its Requests Through a Single Vendor Gateway Nobody Audits', 'test-wide': 'Supercalifragilisticexpialidociousness tokens' };
for (const [id, title] of Object.entries(tests)) { const c = noteCard(title, 'Note · 1 min read', undefined, noteCover('small-world-networks-and-hubs')); await save(id, c.svg); rows.push(`${id}\t${c.size}\t${c.lines.join(' / ')}`); }
console.log(`${notes.length} notes\n${rows.join('\n')}`);

const small = (id: string, alt: string) => `<figure><img src="pictures/${id}.png" width="300" height="158" alt="${alt}"><figcaption>${alt}</figcaption></figure>`;
const full = (id: string, alt: string) => `<div class="full"><img src="pictures/${id}.png" width="1200" height="630" alt="${alt}"></div>`;
writeFileSync(`${HERE}/index.html`, `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Share images (prototype)</title>
<style>
@font-face{font-family:Podkova;src:url(../the-net-site/podkova.woff2) format("woff2");font-weight:400 800}
:root{color-scheme:light dark;--bg:#fff;--ink:#241a2e;--muted:#665b70;--thread:#8d8298;--focus:#7a47c9}
@media(prefers-color-scheme:dark){:root{--bg:#1d1426;--ink:#f6eefb;--muted:#bfb0cb;--thread:#87769a;--focus:#ffb347}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:400 18px/1.45 Podkova,Rockwell,serif}main{max-width:1248px;margin:auto;padding:40px 24px 80px}
h1{font-size:clamp(38px,5vw,52px);font-weight:400;line-height:1.06;margin:0 0 12px}h2{font-size:25px;font-weight:400;margin:56px 0 16px;padding-top:24px;border-top:1.6px solid var(--thread)}p{max-width:640px;margin:0 0 16px;color:var(--muted)}
img{display:block;max-width:100%;height:auto;outline:1px solid var(--thread)}.full{position:relative;margin:0 0 24px;width:fit-content;max-width:100%}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(272px,100%),300px));gap:28px 24px}figure{margin:0}figcaption{margin-top:8px;font-size:16px;line-height:1.35;color:var(--muted)}
label{display:inline-flex;align-items:center;gap:10px;min-height:44px;cursor:pointer}input{width:20px;height:20px;accent-color:var(--focus)}input:focus-visible{outline:2px solid var(--focus);outline-offset:4px}
main:has(#crop:checked) .full::after{content:"";position:absolute;inset:7.62% 4%;border:2px dashed #7a47c9}
</style></head><body><main><h1>Share images</h1><p>Prototype for SUH-21. Every picture is drawn from the site’s real titles, covers and net. The rules are in share-images.md.</p>
<label><input type="checkbox" id="crop"> Show the safe area (48px on every side)</label>
<h2>The site</h2>${full('site', 'Site image')}
<h2>At 300px wide, as in a chat</h2><div class="grid">${small('site', 'Site image')}${notes.map((n) => small(n.id, n.title)).join('')}</div>
<h2>Notes, full size, longest title first</h2>${notes.map((n) => full(n.id, n.title)).join('')}
<h2>Titles no note has yet</h2><p>One word, a title too long for four lines, and a word wider than the box.</p><div class="grid">${small('test-short', 'One word')}${small('test-long', 'Too long')}${small('test-wide', 'Too wide')}</div>
</main></body></html>`);
