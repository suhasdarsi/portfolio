import { describe, expect, it } from 'vitest';
import { catchNet, cutHub, layouts, makeNet, settleNet, STILL, stepNet, tieHub, type LayoutName, type Net } from '../src/home/net';

// Steps are 1/120 of a second. The page waits at most four seconds for the net to be still.
const LIMIT = 4 * 120;

function stepsToRest(net: Net) {
  let calm = 0;
  for (let i = 1; i <= LIMIT * 3; i++) {
    calm = stepNet(net) < STILL ? calm + 1 : 0;
    if (calm > 40) return i;
  }
  return Infinity;
}
const places = (net: Net) => [...net.beads.values()].map(({ id, x, y }) => ({ id, x: Math.round(x), y: Math.round(y) }));

function expectInside(net: Net) {
  for (const bead of net.beads.values()) {
    expect(bead.x, bead.id).toBeGreaterThanOrEqual(0);
    expect(bead.x, bead.id).toBeLessThanOrEqual(net.layout.width);
    expect(bead.y, bead.id).toBeLessThanOrEqual(net.layout.height);
  }
}

describe.each(Object.keys(layouts) as LayoutName[])('the %s net', (name) => {
  it('comes to rest in the same place however often the hub is cut and tied', () => {
    const net = makeNet(name);
    settleNet(net);
    const loose: ReturnType<typeof places>[] = [], tied: ReturnType<typeof places>[] = [];
    for (let round = 0; round < 5; round++) {
      cutHub(net);
      for (let i = 0; i < 114; i++) stepNet(net); // the 950ms with nothing holding it
      catchNet(net);
      expect(stepsToRest(net), `cut ${round}`).toBeLessThan(LIMIT);
      expectInside(net);
      loose.push(places(net));
      tieHub(net);
      expect(stepsToRest(net), `tie ${round}`).toBeLessThan(LIMIT);
      expectInside(net);
      tied.push(places(net));
    }
    const apart = (a: typeof loose[0], b: typeof loose[0]) => Math.max(...a.map((bead, i) => Math.hypot(bead.x - b[i].x, bead.y - b[i].y)));
    expect(apart(loose[0], loose[4])).toBeLessThan(3);
    expect(apart(tied[0], tied[4])).toBeLessThan(3);
  });

  it('springs back from a pull on any bead', () => {
    const net = makeNet(name);
    cutHub(net);
    catchNet(net);
    settleNet(net);
    const before = places(net);
    for (const bead of net.beads.values()) {
      if (bead.pin) continue;
      net.held = bead;
      for (let i = 0; i < 40; i++) { bead.x += 3; bead.y -= 4; stepNet(net); }
      net.held = undefined;
      expect(stepsToRest(net), bead.id).toBeLessThan(Infinity);
      expectInside(net);
    }
    // Every bead is back where it was; the loose hub may lie somewhere else on the floor.
    const after = places(net);
    before.forEach((bead, i) => {
      if (bead.id !== 'h') expect(Math.hypot(bead.x - after[i].x, bead.y - after[i].y), bead.id).toBeLessThan(4);
    });
  });
});
