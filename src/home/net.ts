// The net under the home page's letter: threads and beads, moved by a small rope simulation. The build runs it once to
// draw the net at rest; the page runs it live (page.ts). No library.
//
// The net is `tied` (the hub holds most threads) or `loose` (the hub lies on the floor and the neighbours hold each
// other with threads of their own). Between the two there is a moment with neither, when everything sags.

interface Bead {
  id: string;
  x: number;
  y: number;
  /** Where it was one step ago; the difference is its speed. */
  px: number;
  py: number;
  /** A peg: it never moves. */
  pin: boolean;
}

type Kind = 'tie' | 'spoke' | 'catch';

export interface Thread {
  a: Bead;
  b: Bead;
  kind: Kind;
  /** How long it is now, and the length it is pulling back to. */
  len: number;
  goal: number;
  on: boolean;
}

export type LayoutName = 'wide' | 'phone';
type Point = [number, number];

interface Layout {
  width: number;
  height: number;
  pegs: Point[];
  hub: Point;
  beads: Point[];
  /** Bead and hub radius. */
  r: number;
  hubR: number;
}

export const layouts: Record<LayoutName, Layout> = {
  wide: { width: 1200, height: 366, pegs: [[34, 20], [232, 46], [968, 46], [1166, 20]], hub: [600, 196], r: 12, hubR: 25, beads: [[122, 146], [232, 236], [290, 184], [436, 276], [600, 300], [764, 276], [910, 184], [968, 236], [1078, 146]] },
  phone: { width: 390, height: 340, pegs: [[14, 22], [128, 8], [262, 8], [376, 22]], hub: [195, 128], r: 10, hubR: 20, beads: [[48, 96], [62, 186], [122, 74], [112, 240], [195, 266], [280, 236], [270, 72], [330, 182], [344, 92]] },
};

// Which beads each thread joins: p = peg, b = bead, h = hub.
const ties = ['p0 b0', 'p1 b0', 'p1 b2', 'p2 b6', 'p2 b8', 'p3 b8', 'b0 b1', 'b1 b3', 'b3 b4', 'b4 b5', 'b5 b7', 'b7 b8', 'b0 b2', 'b6 b8'];
const spokes = ['h b1', 'h b2', 'h b3', 'h b4', 'h b5', 'h b6', 'h b7'];
const catches = ['b2 b3', 'b2 b6', 'b5 b6', 'b2 b4', 'b4 b6', 'b1 b2', 'b6 b7'];

export interface Net {
  layout: Layout;
  beads: Map<string, Bead>;
  threads: Thread[];
  /** The bead a visitor is pulling. */
  held?: Bead;
  /** The bead of the link being pointed at, and the height it is drawn up to. */
  lift?: { bead: Bead; y: number };
}

const distance = (a: Bead, b: Bead) => Math.hypot(a.x - b.x, a.y - b.y);

/** A tied net, not yet settled. */
export function makeNet(name: LayoutName): Net {
  const layout = layouts[name];
  const beads = new Map<string, Bead>();
  const add = (id: string, [x, y]: Point, pin = false) => beads.set(id, { id, x, y, px: x, py: y, pin });
  layout.pegs.forEach((point, i) => add(`p${i}`, point, true));
  layout.beads.forEach((point, i) => add(`b${i}`, point));
  add('h', layout.hub);
  const thread = (kind: Kind) => (ends: string): Thread => {
    const [a, b] = ends.split(' ').map((id) => beads.get(id)!);
    // The two spokes at the top are a touch short, so the hub hangs from them.
    const goal = distance(a, b) * (kind === 'spoke' && (b.id === 'b2' || b.id === 'b6') ? 0.97 : 1);
    return { a, b, kind, len: goal, goal, on: kind !== 'catch' };
  };
  return { layout, beads, threads: [...ties.map(thread('tie')), ...spokes.map(thread('spoke')), ...catches.map(thread('catch'))] };
}

/** Moves the net on by 1/120 of a second and returns how much it is still moving. */
export function stepNet(net: Net): number {
  const { layout, beads, threads, held, lift } = net;
  let motion = 0;
  for (const bead of beads.values()) {
    if (bead.pin || bead === held) continue;
    const vx = (bead.x - bead.px) * 0.965, vy = (bead.y - bead.py) * 0.965;
    bead.px = bead.x;
    bead.py = bead.y;
    bead.x += vx;
    bead.y += vy + (lift?.bead === bead ? (lift.y - bead.y) * 0.03 : 0.16);
    motion += vx * vx + vy * vy;
  }
  const taut = threads.filter((thread) => thread.on);
  for (const thread of taut) thread.len += (thread.goal - thread.len) * 0.045;
  for (let pass = 0; pass < 9; pass++) {
    for (const { a, b, len } of taut) {
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
      if (d < len) continue; // a thread pulls, never pushes
      const pull = ((d - len) / d) * 0.5;
      const aFixed = a.pin || a === held, bFixed = b.pin || b === held;
      const forA = aFixed ? 0 : bFixed ? 2 : 1, forB = bFixed ? 0 : aFixed ? 2 : 1;
      a.x += dx * pull * forA;
      a.y += dy * pull * forA;
      b.x -= dx * pull * forB;
      b.y -= dy * pull * forB;
    }
    for (const bead of beads.values()) {
      if (bead.pin) continue;
      const r = bead.id === 'h' ? layout.hubR : layout.r, floor = layout.height - r - 5;
      if (bead.y > floor) {
        bead.y = floor;
        bead.px += (bead.x - bead.px) * 0.2;
      }
      bead.x = Math.max(r, Math.min(layout.width - r, bead.x));
    }
  }
  return motion;
}

/** Below this much motion nothing can be seen to move. */
export const STILL = 0.004;

/** Runs the net to rest at once. */
export function settleNet(net: Net) {
  for (let i = 0; i < 1500; i++) stepNet(net);
}

function switchOn(thread: Thread) {
  thread.on = true;
  // It starts as long as the gap it spans, then pulls in.
  thread.len = Math.max(thread.goal, distance(thread.a, thread.b));
}

/** The hub comes loose and drops. */
export function cutHub(net: Net) {
  for (const thread of net.threads) if (thread.kind === 'spoke') thread.on = false;
  const hub = net.beads.get('h')!;
  hub.px = hub.x - net.layout.width * 0.0045;
  hub.py = hub.y + 3;
}

/** The neighbours tie threads to each other. */
export function catchNet(net: Net) {
  for (const thread of net.threads) if (thread.kind === 'catch') switchOn(thread);
}

/** The hub is tied back and the neighbours let go of each other. */
export function tieHub(net: Net) {
  for (const thread of net.threads) {
    if (thread.kind === 'catch') thread.on = false;
    if (thread.kind === 'spoke') switchOn(thread);
  }
}
