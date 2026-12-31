// What the home page draws at build time: each link's shape, the net at rest, and the picture in each link's preview.
// blood/home.blood draws the same.
import { catchNet, cutHub, layouts, makeNet, settleNet, type LayoutName } from './net';

type Shape = 'circle' | 'square' | 'diamond' | 'ring' | 'triangle';

// The letter's nine links. Each owns one bead (its place in the net), matched by colour and shape, so colour is never
// the only clue.
const marks = {
  superalign: { bead: 'b2', shape: 'circle', colour: 1 },
  latest: { bead: 'b4', shape: 'square', colour: 2 },
  notes: { bead: 'b6', shape: 'diamond', colour: 3 },
  apps: { bead: 'b1', shape: 'ring', colour: 4 },
  printables: { bead: 'b7', shape: 'triangle', colour: 1 },
  about: { bead: 'b3', shape: 'circle', colour: 3 },
  email: { bead: 'b5', shape: 'square', colour: 4 },
  linkedin: { bead: 'b0', shape: 'diamond', colour: 2 },
  x: { bead: 'b8', shape: 'triangle', colour: 3 },
} as const satisfies Record<string, { bead: string; shape: Shape; colour: 1 | 2 | 3 | 4 }>;

export type LinkKey = keyof typeof marks;

const n = (value: number, places = 2) => String(Number(value.toFixed(places)));

function shape(kind: Shape, colour: number, r: number): string {
  const c = `class="s c${colour}"`;
  if (kind === 'circle') return `<circle ${c} r="${n(r)}"/>`;
  if (kind === 'ring') return `<circle class="s ring c${colour}" r="${n(r * 0.72)}" stroke-width="${n(r * 0.55)}"/>`;
  if (kind === 'square') return `<rect ${c} x="${n(r * -0.88)}" y="${n(r * -0.88)}" width="${n(r * 1.76)}" height="${n(r * 1.76)}" rx="${n(r * 0.2)}"/>`;
  if (kind === 'diamond') return `<path ${c} d="M0 ${n(r * -1.2)}L${n(r * 1.2)} 0 0 ${n(r * 1.2)} ${n(r * -1.2)} 0z"/>`;
  return `<path ${c} d="M0 ${n(r * -1.1)}L${n(r * 1.12)} ${n(r * 0.85)}H${n(r * -1.12)}z"/>`;
}

/** The small shape before a link's first word. */
export const linkMark = (key: LinkKey) => `<svg viewBox="-10 -10 20 20" aria-hidden="true">${shape(marks[key].shape, marks[key].colour, 8)}</svg>`;

/** The net at rest with its hub loose: what shows before the script runs, and all there is without it. */
export function stillNet(name: LayoutName): string {
  const net = makeNet(name);
  cutHub(net);
  catchNet(net);
  settleNet(net);
  const { width, height, r, hubR } = layouts[name];
  const threads = net.threads.map(({ a, b, kind, on }) => `<line class="${kind}${on ? '' : ' gone'}" x1="${n(a.x, 1)}" y1="${n(a.y, 1)}" x2="${n(b.x, 1)}" y2="${n(b.y, 1)}" pathLength="1"/>`);
  const pegs = [...net.beads.values()].filter((bead) => bead.pin).map((peg) => `<circle class="peg" cx="${peg.x}" cy="${peg.y}" r="4"/>`);
  const group = (id: string, link: string, hit: number, drawing: string) => {
    const { x, y } = net.beads.get(id)!;
    return `<g class="bead" data-bead="${id}"${link} transform="translate(${n(x, 1)} ${n(y, 1)})"><circle class="hit" r="${hit}"/><g class="in">${drawing}</g></g>`;
  };
  const beads = Object.entries(marks)
    .sort(([, a], [, b]) => a.bead.localeCompare(b.bead))
    .map(([key, mark]) => group(mark.bead, ` data-link="${key}"`, 24, shape(mark.shape, mark.colour, r)));
  const w = n(hubR * 0.55), h = n(hubR * 0.3);
  const hub = group('h', '', Math.max(24, hubR + 4), `<circle class="hub" r="${hubR}"/><path class="knot" d="M-${w} -${h}Q0 -${h} 0 0T${w} ${h}M-${w} ${h}Q0 ${h} 0 0T${w} -${h}"/>`);
  return `<svg class="net ${name}" data-net="${name}" viewBox="0 0 ${width} ${height}" aria-hidden="true">${[...threads, ...pegs, ...beads, hub].join('')}</svg>`;
}

type Point = [number, number];
const dot = ([x, y]: Point, r = 6, cls = '') => `<circle class="n${cls}" cx="${x}" cy="${y}" r="${r}"/>`;
const line = (a: Point, b: Point) => `<path d="M${a.join(' ')}L${b.join(' ')}"/>`;
const hub = ' hub';

function star(centre: Point, hubSize: number, ends: Point[]): string {
  return ends.map((end) => line(centre, end)).join('') + ends.map((end) => dot(end)).join('') + dot(centre, hubSize, hub);
}

// A ring of notes with a few long links through one of them.
function smallWorld(): string {
  const ring: Point[] = [[236, 110], [224, 151], [192, 179], [149, 185], [110, 167], [87, 131], [87, 89], [110, 53], [149, 35], [192, 41], [224, 69]];
  const across = [4, 6, 8].map((i) => line(ring[0], ring[i]));
  return ring.map((point, i) => line(point, ring[(i + 1) % ring.length])).join('') + across.join('') + ring.map((point, i) => (i ? dot(point) : dot(point, 13, hub))).join('');
}

/** The picture in each link's preview, for a 320x220 viewBox. The latest note brings its own cover. */
export const pictures: Record<Exclude<LinkKey, 'latest'>, string> = {
  superalign: `<rect class="box" x="78" y="38" width="164" height="144" rx="14"/>${star([160, 110], 13, [[210, 110], [185, 153], [135, 153], [110, 110], [135, 67], [185, 67]])}`,
  notes: smallWorld(),
  apps: `${line([82, 110], [238, 110])}${[56, 134, 212].map((x) => `<rect class="n${x === 134 ? hub : ''}" x="${x}" y="84" width="52" height="52" rx="13"/>`).join('')}`,
  printables: `<rect class="box" x="102" y="30" width="116" height="160" rx="6"/>${[66, 104, 142].map((y) => dot([126, y], y === 104 ? 11 : 7, y === 104 ? hub : '') + line([148, y], [198, y])).join('')}`,
  about: star([160, 84], 24, [[70, 160], [130, 178], [190, 178], [250, 160]]),
  email: `<rect class="box" x="80" y="56" width="160" height="108" rx="8"/><path d="M84 62l76 58 76-58"/>${dot([160, 120], 10, hub)}`,
  linkedin: line([100, 110], [220, 110]) + dot([100, 110], 20, hub) + dot([220, 110], 20),
  x: line([112, 62], [208, 158]) + line([208, 62], [112, 158]) + ([[112, 62], [208, 158], [208, 62], [112, 158]] as Point[]).map((point) => dot(point, 9)).join('') + dot([160, 110], 13, hub),
};
