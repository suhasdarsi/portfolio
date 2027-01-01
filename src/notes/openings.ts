// The drawing at the top of each note, in two layouts: `wide` (680 x 360) beside the text column, `tall` (288 x 330) for phones and
// for the side of the notes list. Text is 17px in both, so each layout is shown near its own size.
// Labels use the note's own words. The small covers in cover.ts stay as they are: share images and link previews use them.
// After a change here, run `bun scripts/build-openings.ts`: it writes the copy the Blood build reads.
import { dot, drawBadge, drawWorld, each, line, ring, text, type Point } from './playable';

export interface Opening {
  /** The kind of controls PlayOpening.astro adds, for a drawing the reader can play with. */
  play?: 'world' | 'badge';
  /** The line under the drawing. */
  caption: string;
  /** What the drawing shows, for a reader who can't see it. */
  alt: string;
  wide: string;
  tall: string;
}

const path = (d: string, cls = '') => `<path class="t${cls && ` ${cls}`}" d="${d}"/>`;
const gate = (x: number, y: number, s = 10) => `<rect class="gate" x="${x - s}" y="${y - s}" width="${2 * s}" height="${2 * s}" transform="rotate(45 ${x} ${y})"/>`;
const box = (x: number, y: number, w: number, h: number, cls = 'zone') => `<rect class="${cls}" x="${x}" y="${y}" width="${w}" height="${h}" rx="5"/>`;

const hubAnd = ([x, y]: Point, points: Point[], cls = '', r = 9) => each(points, (q) => line(x, y, ...q, cls)) + each(points, (q) => dot(...q, r, cls));

const lanesWide = (y: number, title: string, sub: string, open: boolean) => text(20, y - 34, title, 'h') + text(660, y - 34, sub, 'e m') + line(20, y, 660, y)
  + (open ? line(420, y - 34, 420, y - 12, 'lit') + line(420, y + 12, 420, y + 34, 'lit') + dot(600, y, 13) + text(420, y + 62, 'got through', 'c m')
    : line(420, y - 30, 420, y + 30, 'shut') + dot(394, y, 13, 'bad') + text(420, y + 58, 'refused', 'c w'));
const lanesTall = (y: number, title: string, sub: string, open: boolean) => text(8, y - 58, title, 'h') + text(8, y - 36, sub, 'm') + line(8, y, 280, y)
  + (open ? line(180, y - 24, 180, y - 9, 'lit') + line(180, y + 9, 180, y + 24, 'lit') + dot(250, y, 10) + text(180, y + 46, 'got through', 'c m')
    : line(180, y - 24, 180, y + 24, 'shut') + dot(160, y, 10, 'bad') + text(180, y + 46, 'refused', 'c w'));

/** Every drawing, by note id. blood/data/openings.json is this list (scripts/build-openings.ts writes it). */
export const openings: Record<string, Opening> = {
  'small-world-networks-and-hubs': {
    play: 'world', caption: 'Two beads far apart on a ring, and one hub that brings them close.',
    alt: 'A ring of twenty beads with one hub in the middle, tied to five of them. The shortest route between two far beads runs through the hub.',
    wide: drawWorld(false), tall: drawWorld(true),
  },
  'ai-as-the-ultimate-hub': {
    caption: 'AI becomes the point every system converges on.',
    alt: 'Emails, documents, calendars, financial records, health information and social connections, each tied to one AI hub in the middle.',
    wide: (() => {
      const l: [string, number][] = [['Emails', 60], ['Documents', 180], ['Calendars', 300]], r: [string, number][] = [['Financial records', 60], ['Health information', 180], ['Social connections', 300]];
      return each(l, ([, y]) => path(`M190 ${y}Q270 ${y} 340 180`)) + each(r, ([, y]) => path(`M490 ${y}Q410 ${y} 340 180`))
        + each(l, ([w, y]) => dot(190, y, 11) + text(168, y + 6, w, 'e')) + each(r, ([w, y]) => dot(490, y, 11) + text(512, y + 6, w))
        + dot(340, 180, 44, 'hub') + text(340, 186, 'AI', 'c in');
    })(),
    tall: (() => {
      const l: [string[], number][] = [[['Emails'], 40], [['Documents'], 150], [['Calendars'], 260]], r: [string[], number][] = [[['Financial', 'records'], 40], [['Health', 'information'], 150], [['Social', 'connections'], 260]];
      return each(l, ([, y]) => path(`M46 ${y}Q100 ${y} 144 150`)) + each(r, ([, y]) => path(`M242 ${y}Q188 ${y} 144 150`))
        + each(l, ([w, y]) => dot(46, y, 9) + text(46, y + 32, w, 'c')) + each(r, ([w, y]) => dot(242, y, 9) + text(242, y + 32, w, 'c'))
        + dot(144, 150, 32, 'hub') + text(144, 156, 'AI', 'c in');
    })(),
  },
  'the-cascade-risk-of-hub-to-hub-ai-networks': {
    caption: 'One compromised hub reaches every hub it talks to, and everything those hubs reach.',
    alt: 'Three AI hubs in a row: your assistant, your company’s AI and your bank’s AI. The first has failed, and the failure has spread to the second and is on its way to the third.',
    ...(() => {
      const names = ['Your assistant', 'Your company’s AI', 'Your bank’s AI'];
      const hub = ([x, y]: Point, r: number, i: number, big: boolean) => { const p = ring(x, y, r, r, 8, Math.PI / 8); return each(p, (q, k) => line(x, y, ...q, i === 0 || (i === 1 && k > 1 && k < 6) ? 'bad' : '')) + each(p, (q, k) => dot(...q, big ? 7 : 5, i === 0 || (i === 1 && k > 1 && k < 6) ? 'bad' : '')) + dot(x, y, big ? 20 : 14, i < 2 ? 'bad' : 'hub'); };
      const W: Point[] = [[110, 155], [340, 155], [570, 155]], T: Point[] = [[58, 58], [58, 165], [58, 272]];
      return {
        wide: line(...W[0], ...W[1], 'bad') + line(...W[1], ...W[2], 'bad') + each(W, (c, i) => hub(c, 82, i, true)) + each(names, (w, i) => text(W[i][0], 290, w, 'c')),
        tall: line(...T[0], ...T[1], 'bad') + line(...T[1], ...T[2], 'bad') + each(T, (c, i) => hub(c, 45, i, false)) + each(names, (w, i) => text(126, T[i][1] + 6, w)),
      };
    })(),
  },
  'why-ai-security-is-fundamentally-different': {
    caption: 'Security builds walls between systems. An AI hub is built to go through them.',
    alt: 'Six systems, each in its own walled cell. One AI hub outside is linked through the walls to every one of them.',
    ...(() => {
      const make = (cells: Point[], w: number, h: number, hub: Point, r: number) => each(cells, ([x, y]) => box(x, y, w, h)) + each(cells, ([x, y]) => line(...hub, x + w / 2, y + h / 2, 'bad')) + each(cells, ([x, y]) => dot(x + w / 2, y + h / 2, 9)) + dot(...hub, r, 'hub');
      return {
        wide: make([[20, 60], [140, 60], [260, 60], [20, 180], [140, 180], [260, 180]], 104, 104, [560, 172], 26) + text(20, 38, 'Kept apart by default', 'h') + text(560, 232, 'The AI hub', 'c h') + text(560, 256, 'has to connect them all', 'c m'),
        tall: make([[8, 40], [102, 40], [196, 40], [8, 130], [102, 130], [196, 130]], 84, 80, [144, 264], 18) + text(8, 24, 'Kept apart by default', 'h') + text(144, 306, 'The AI hub', 'c h'),
      };
    })(),
  },
  'rethinking-ai-safety-through-network-science': {
    caption: 'A circuit breaker cuts off the failed hub, and the network routes around it.',
    alt: 'A grid of linked beads. One has failed and its links are cut. A route in ink goes around it.',
    ...(() => {
      const make = (cols: number, rows: number, X: (x: number) => number, Y: (y: number) => number, bad: Point, way: Point[], r: number) => {
        const is = (c: Point, w: string) => c[0] === bad[0] && c[1] === bad[1] ? 'cut' : w, on = new Set(way.slice(1).map((c, i) => `${way[i]}|${c}`)), lit = (a: Point, b: Point) => on.has(`${a}|${b}`) || on.has(`${b}|${a}`) ? 'lit' : '';
        let l = '', d = '';
        for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
          const a: Point = [x, y];
          for (const b of [[x + 1, y], [x, y + 1]] as Point[]) if (b[0] < cols && b[1] < rows) l += line(X(x), Y(y), X(b[0]), Y(b[1]), is(a, is(b, lit(a, b))));
          d += dot(X(x), Y(y), r, a.join() === bad.join() ? 'bad' : '');
        }
        return l + d + `<circle class="zone" cx="${X(bad[0])}" cy="${Y(bad[1])}" r="${r * 3}"/>`;
      };
      return {
        wide: make(6, 3, (x) => 40 + x * 120, (y) => 60 + y * 105, [2, 1], [[0, 1], [1, 1], [1, 0], [2, 0], [3, 0], [3, 1], [4, 1], [5, 1]], 10) + text(280, 222, 'cut off', 'c w halo') + text(280, 36, 'the way round', 'c halo'),
        tall: make(4, 4, (x) => 30 + x * 76, (y) => 40 + y * 80, [1, 1], [[0, 1], [0, 0], [1, 0], [2, 0], [2, 1], [3, 1]], 8) + text(106, 170, 'cut off', 'c w halo') + text(106, 18, 'the way round', 'c halo'),
      };
    })(),
  },
  'design-with-an-artifact-ship-with-a-verifier': {
    caption: 'Every change goes back through the verifiers until they pass. A human looks last.',
    alt: 'Four steps on a thread: the artifact, the agents who build it, the verifiers, and a human who looks last. A dashed thread runs from the verifiers back to the agents.',
    wide: line(70, 140, 610, 140) + path('M430 156C430 270 250 270 250 156', 'bad cut') + text(340, 270, 'not right yet', 'c w')
      + dot(70, 140, 16) + dot(250, 140, 16) + gate(430, 140, 16) + dot(610, 140, 22, 'hub')
      + text(70, 96, 'The artifact', 'c') + text(250, 96, 'Agents build', 'c') + text(430, 96, 'Verifiers check', 'c') + text(610, 96, 'A human looks', 'c'),
    tall: line(90, 30, 90, 300) + path('M76 210C0 210 0 120 76 120', 'bad cut')
      + dot(90, 30, 12) + dot(90, 120, 12) + gate(90, 210, 12) + dot(90, 300, 16, 'hub')
      + text(122, 36, 'The artifact') + text(122, 126, 'Agents build') + text(122, 171, 'not right yet', 'w') + text(122, 216, 'Verifiers check') + text(122, 306, 'A human looks'),
  },
  'next-foundation-model-lab-should-come-from-cybersecurity': {
    caption: 'The models that broke in got through. The models the defenders asked for help refused.',
    alt: 'Two lanes. Models in an evaluation, with cyber refusals turned down, got through an open gate. Responders asking for help, with safeguards on, were stopped at a closed one.',
    wide: lanesWide(80, 'Models in an evaluation', 'cyber refusals turned down', true) + lanesWide(262, 'Responders asking for help', 'safeguards on', false),
    tall: lanesTall(82, 'Models in an evaluation', 'cyber refusals turned down', true) + lanesTall(256, 'Responders asking for help', 'safeguards on', false),
  },
  'your-prompt-has-more-hops-than-your-contract': {
    caption: 'Your contract covers one stop. Your prompt can make three more.',
    alt: 'A prompt leaves your app, which is in your contract, then passes a router, a reseller and a host, which are not. Each of those three can keep a copy.',
    wide: (() => {
      const xs = [90, 257, 423, 590], names = ['Your app', 'Router', 'Reseller', 'Host'];
      return line(90, 130, 590, 130) + each(xs, (x, i) => box(x - 66, 84, 132, 92, i ? 'hop' : 'own') + text(x, 120, names[i], 'c') + (i ? dot(x, 148, 6, 'hub') : ''))
        + path('M24 206v10h132v-10M191 206v10h465v-10') + text(90, 246, 'in your contract', 'c m') + text(423, 246, 'not in your contract', 'c w') + text(423, 270, 'each can keep a copy', 'c m');
    })(),
    tall: (() => {
      const ys = [34, 120, 206, 292], names = ['Your app', 'Router', 'Reseller', 'Host'];
      return line(80, 34, 80, 292) + each(ys, (y, i) => box(8, y - 26, 144, 52, i ? 'hop' : 'own') + text(24, y + 6, names[i]) + (i ? dot(130, y, 5, 'hub') : ''))
        + path('M164 10h8v48h-8M164 96h8v220h-8') + text(184, 30, ['in your', 'contract'], 'm') + text(184, 172, ['not in your', 'contract'], 'w') + text(184, 224, ['can keep', 'a copy'], 'm');
    })(),
  },
  'questions-boards-should-ask-ai-agent-security': {
    caption: 'Five questions, and what a good answer to any of them holds.',
    alt: 'Five questions for a board, each on a thread to the same place: a number, a date and a named owner.',
    ...(() => {
      const q = ['How many agents, and who owns each?', 'What can each one reach?', 'What happens in the first ten minutes?', 'Can we stop just one, and how fast?', 'When did we last practise this?'];
      return {
        wide: each(q, (_, i) => path(`M322 ${44 + i * 66}Q440 ${44 + i * 66} 520 176`)) + each(q, (w, i) => dot(322, 44 + i * 66, 9) + text(302, 50 + i * 66, w, 'e'))
          + dot(520, 176, 24, 'hub') + text(560, 160, ['A number,', 'a date,', 'a named owner']),
        tall: each(q, (_, i) => line(14, 20 + i * 44, 14, 20 + (i + 1) * 44) + dot(14, 20 + i * 44, 7)) + line(14, 240, 14, 284)
          + each(['How many agents, and whose?', 'What can each one reach?', 'What happens in ten minutes?', 'Can we stop just one?', 'When did we last practise?'], (w, i) => text(36, 26 + i * 44, w))
          + dot(16, 280, 14, 'hub') + text(44, 276, ['A number, a date,', 'a named owner']),
      };
    })(),
  },
  'you-can-only-ask-for-what-you-can-name': {
    caption: 'Twenty-one words from four fields, all feeding one request.',
    alt: 'Four groups of beads, one for each field: three words from game feel, seven from interface design, seven from systems and security, four from logic and testing. All lead to one request in the middle.',
    ...(() => {
      const fan = (cx: number, cy: number, count: number, r: number, hub: Point, b: number) => {
        const away = Math.atan2(cy - hub[1], cx - hub[0]), spread = count > 4 ? 3.3 : 2.1;
        const p = Array.from({ length: count }, (_, i): Point => { const a = away - spread / 2 + (i * spread) / (count - 1); return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
        return line(...hub, cx, cy) + each(p, (q) => line(cx, cy, ...q)) + each(p, (q) => dot(...q, b)) + dot(cx, cy, b + 3);
      };
      const W: Point = [340, 180], T: Point = [144, 165];
      return {
        wide: fan(150, 92, 3, 50, W, 7) + fan(530, 92, 7, 50, W, 7) + fan(150, 268, 4, 50, W, 7) + fan(530, 268, 7, 50, W, 7) + dot(...W, 26, 'hub')
          + text(150, 180, 'Game feel, 3', 'e') + text(530, 158, 'Interface design, 7', 'c halo') + text(150, 344, 'Logic and testing, 4', 'c halo') + text(530, 350, 'Systems and security, 7', 'c halo') + text(340, 232, 'Your request', 'c halo'),
        tall: fan(68, 74, 3, 32, T, 5) + fan(220, 74, 7, 32, T, 5) + fan(68, 252, 4, 32, T, 5) + fan(220, 252, 7, 32, T, 5) + dot(...T, 18, 'hub')
          + text(68, 20, 'Game feel', 'c') + text(220, 20, 'Interface', 'c') + text(68, 318, 'Logic, testing', 'c') + text(220, 318, 'Systems, security', 'c') + text(170, 171, 'Your request', 'halo'),
      };
    })(),
  },
  'cybersecurity-built-for-human-speed': {
    caption: 'The attacker’s clock runs in minutes. The approval queue runs in hours.',
    alt: 'Two paths. The attacker’s is short and red. The response has to pass a queue, an analyst and a manager before anything happens.',
    wide: text(20, 60, 'The attack', 'h') + line(20, 96, 150, 96, 'bad') + dot(20, 96, 9) + dot(150, 96, 13, 'bad') + text(178, 102, 'minutes', 'w')
      + text(20, 214, 'The response', 'h') + line(20, 250, 640, 250) + dot(20, 250, 9) + gate(180, 250) + gate(330, 250) + gate(480, 250) + dot(640, 250, 13, 'hub')
      + text(180, 290, 'a queue', 'c m') + text(330, 290, 'an analyst', 'c m') + text(480, 290, 'a manager', 'c m') + text(653, 290, 'hours', 'e'),
    tall: text(48, 22, 'The attack', 'c h') + line(48, 46, 48, 96, 'bad') + dot(48, 46, 7) + dot(48, 96, 10, 'bad') + text(48, 130, 'minutes', 'c w')
      + text(172, 22, 'The response', 'c h') + line(150, 46, 150, 300) + dot(150, 46, 7) + gate(150, 110, 8) + gate(150, 174, 8) + gate(150, 238, 8) + dot(150, 300, 11, 'hub')
      + text(176, 116, 'a queue', 'm') + text(176, 180, 'an analyst', 'm') + text(176, 244, 'a manager', 'm') + text(176, 306, 'hours'),
  },
  'you-rated-the-answer-you-sent-the-conversation': {
    caption: 'The thumb sits under one answer. The conversation goes with it.',
    alt: 'Five messages in a chat. Only the last one is rated, but a thread runs from every message to the company behind the model.',
    ...(() => {
      const make = (ys: number[], xs: number[], w: number, h: number, far: Point) => each(ys, (y, i) => line(xs[i % 2] + w, y + h / 2, ...far, 'bad')) + each(ys, (y, i) => box(xs[i % 2], y, w, h, 'own'));
      return {
        wide: make([20, 78, 136, 194, 252], [40, 90], 210, 40, [570, 156]) + dot(570, 156, 20, 'bad') + text(570, 206, ['The whole', 'conversation'], 'c') + dot(56, 320, 10, 'hub') + text(76, 326, 'You rated this one answer'),
        tall: make([10, 56, 102, 148, 194], [8, 32], 120, 32, [240, 118]) + dot(240, 118, 14, 'bad') + text(284, 188, ['The whole', 'conversation'], 'e') + dot(18, 252, 8, 'hub') + text(36, 258, ['You rated this', 'one answer']),
      };
    })(),
  },
  'your-ai-vendor-is-your-biggest-hub': {
    caption: 'When many companies depend on the same hub, one failure reaches all of them at once.',
    alt: 'One shared AI provider has failed. The failure runs down a thread to each of the nine companies that depend on it.',
    wide: hubAnd([340, 90], Array.from({ length: 9 }, (_, i): Point => [40 + i * 75, 260 + 22 * Math.sin((i / 8) * Math.PI)]), 'bad', 10) + dot(340, 90, 30, 'bad') + text(340, 40, 'One shared provider', 'c') + text(340, 328, 'Every company that depends on it', 'c'),
    tall: hubAnd([144, 90], Array.from({ length: 6 }, (_, i): Point => [16 + i * 51, 236 + 16 * Math.sin((i / 5) * Math.PI)]), 'bad', 8) + dot(144, 90, 22, 'bad') + text(144, 48, 'One shared provider', 'c') + text(144, 300, 'Everyone who depends on it', 'c'),
  },
  'the-eu-can-now-ask-your-ai-vendor-questions': {
    caption: 'The Commission asks the model provider. The answer matters to everyone downstream.',
    alt: 'The European Commission asks a model provider for records through one gate. The provider is tied to six businesses that depend on it.',
    wide: line(90, 180, 330, 180) + gate(210, 180, 12) + each([40, 96, 152, 208, 264, 320], (y) => line(330, 180, 520, y)) + each([40, 96, 152, 208, 264, 320], (y) => dot(520, y, 9))
      + dot(90, 180, 20, 'hub') + dot(330, 180, 24) + text(90, 130, ['The European', 'Commission'], 'c') + text(210, 222, 'asks for records', 'c m') + text(330, 118, ['The model', 'provider'], 'c halo') + text(544, 176, ['Businesses that', 'depend on it']),
    tall: line(56, 36, 56, 172) + gate(56, 104, 9) + each([0, 1, 2, 3, 4, 5], (i) => line(56, 172, 16 + i * 51, 268)) + each([0, 1, 2, 3, 4, 5], (i) => dot(16 + i * 51, 268, 7))
      + dot(56, 36, 14, 'hub') + dot(56, 172, 17) + text(84, 34, ['The European', 'Commission']) + text(84, 110, 'asks for records', 'm') + text(84, 178, 'The model provider', 'halo') + text(144, 308, 'Businesses that depend on it', 'c'),
  },
  'the-attacker-doesnt-sleep-anymore': {
    caption: 'Let small, reversible actions fire at once. Keep people for the big calls.',
    alt: 'One attacker runs many tasks at once. Below, the response contains it at once with a pre-approved action, and only then stops for a person to make the big call.',
    wide: (() => {
      const p: Point[] = [[230, 16], [400, 18], [560, 26], [330, 52], [490, 60], [640, 72], [390, 92], [580, 112], [470, 126], [300, 122], [200, 128]];
      return each(p, (q) => line(60, 80, ...q, 'bad')) + each(p, (q) => dot(...q, 7, 'bad')) + dot(60, 80, 18, 'bad') + text(20, 130, 'One attacker', 'halo')
        + line(60, 260, 620, 260) + dot(60, 260, 13) + line(250, 232, 250, 250, 'lit') + line(250, 270, 250, 288, 'lit') + gate(460, 260, 13) + dot(620, 260, 18, 'hub')
        + text(20, 306, 'The response') + text(250, 312, ['pre-approved,', 'fires at once'], 'c m') + text(460, 312, ['a person', 'decides'], 'c m') + text(660, 306, 'The big call', 'e');
    })(),
    tall: (() => {
      const p: Point[] = [[120, 12], [210, 14], [160, 40], [272, 46], [200, 68], [262, 92], [150, 92]];
      return each(p, (q) => line(30, 52, ...q, 'bad')) + each(p, (q) => dot(...q, 5, 'bad')) + dot(30, 52, 13, 'bad') + text(8, 100, 'One attacker', 'halo')
        + line(24, 140, 24, 308) + dot(24, 140, 9) + line(2, 192, 16, 192, 'lit') + line(32, 192, 46, 192, 'lit') + gate(24, 250, 9) + dot(24, 308, 13, 'hub')
        + text(60, 146, 'The response') + text(60, 188, ['pre-approved,', 'fires at once'], 'm') + text(60, 256, 'a person decides', 'm') + text(60, 314, 'The big call');
    })(),
  },
  'the-hubs-went-down-in-the-same-week': {
    caption: 'One chain was clear and one link was likely. The rest only shared a week.',
    alt: 'Microsoft 365 fails, and Anthropic’s connector fails with it. OpenAI’s connector is joined by a dashed thread, because its link is likely but not proven. AWS, Workday and JPMorgan Chase also failed that week, with no thread between them.',
    wide: line(220, 90, 110, 220, 'bad') + line(220, 90, 330, 220, 'bad cut') + dot(220, 90, 26, 'bad') + dot(110, 220, 13, 'bad') + dot(330, 220, 13, 'bad')
      + text(220, 42, 'Microsoft 365', 'c') + text(110, 258, ['Anthropic’s', 'connector'], 'c') + text(330, 258, ['OpenAI’s connector,', 'likely'], 'c')
      + each<[string, number]>([['AWS', 90], ['Workday', 155], ['JPMorgan Chase', 220]], ([w, y]) => dot(500, y, 13, 'bad') + text(526, y + 6, w)) + text(488, 278, 'the same week, no link', 'm'),
    tall: line(144, 54, 66, 128, 'bad') + line(144, 54, 222, 128, 'bad cut') + dot(144, 54, 18, 'bad') + dot(66, 128, 10, 'bad') + dot(222, 128, 10, 'bad')
      + text(144, 22, 'Microsoft 365', 'c') + text(66, 160, ['Anthropic’s', 'connector'], 'c') + text(222, 160, ['OpenAI’s', 'connector, likely'], 'c')
      + text(8, 222, 'The same week, no link', 'm') + each<[string, number]>([['AWS', 250], ['Workday', 282], ['JPMorgan Chase', 314]], ([w, y]) => dot(18, y - 5, 8, 'bad') + text(38, y, w)),
  },
  'your-ai-agent-has-a-badge-who-takes-it-back': {
    play: 'badge', caption: 'The agent is gone from the console. What it was given is not.',
    alt: 'A deleted agent, still tied to three API keys, two OAuth grants and a cached session. All six still work.',
    wide: drawBadge(false), tall: drawBadge(true),
  },
  'give-the-agent-its-own-computer-not-your-keys': {
    caption: 'Give the agents the whole machine. Put the locks outside it.',
    alt: 'Three agents share a computer of their own. Each way out of it passes a lock outside the box: its own accounts, limits on sending data, and a person’s approval. Beyond the locks is everything else.',
    ...(() => {
      const make = (ys: number[], x: number, lock: number, rest: Point, [bead, s, hub]: number[]) => line(x, ys[0], x, ys[2]) + each(ys, (y) => line(x, y, lock, y) + line(lock, y, ...rest))
        + each(ys, (y) => dot(x, y, bead) + gate(lock, y, s)) + dot(...rest, hub, 'hub');
      const W = [110, 190, 270];
      return {
        wide: box(20, 40, 210, 290) + make(W, 180, 380, [590, 190], [13, 13, 22]) + text(36, 70, 'Its own computer', 'm') + each(W, (y, i) => text(154, y + 6, `Agent ${i + 1}`, 'e'))
          + text(380, 80, 'Its own accounts', 'c') + text(380, 164, 'Limits on sending data', 'c') + text(380, 310, 'A person’s approval', 'c') + text(590, 242, 'Everything else', 'c'),
        tall: box(8, 34, 84, 262) + make([96, 171, 246], 50, 140, [254, 171], [10, 9, 15]) + text(8, 22, 'Its own computer', 'm') + text(50, 64, 'Agents', 'c')
          + text(140, 74, 'Accounts', 'c') + text(140, 150, 'Sending', 'c') + text(140, 282, 'Approval', 'c') + text(284, 224, ['Everything', 'else'], 'e'),
      };
    })(),
  },
  'is-your-anthropic-zero-data-retention-really-zero': {
    caption: 'Zero retention has exceptions, and each one can keep a copy.',
    alt: 'A prompt on its way into a sealed, empty box marked zero retention. Three exceptions on the way can each keep a copy: Opus 5.6 or Fable, 30 days by default; batch jobs, 29 days; flagged chats, up to 2 years.',
    ...(() => {
      const kept: [string, string][] = [['Opus 5.6 or Fable', '30 days by default'], ['Batch jobs', '29 days'], ['Flagged chats', 'up to 2 years']];
      const X = [170, 330, 490], Y = [84, 154, 224];
      return {
        wide: line(34, 120, 570, 120) + box(570, 75, 90, 90) + each(X, (x) => line(x, 120, x, 232)) + each(X, (x) => gate(x, 120, 13) + dot(x, 232, 13, 'hub'))
          + dot(34, 120, 14) + text(20, 84, 'Your prompt') + text(660, 54, 'Zero retention', 'e') + each(kept, ([w, t], i) => text(X[i], 276, w, 'c') + text(X[i], 300, t, 'c m')),
        tall: line(38, 22, 38, 268) + box(8, 268, 60, 54) + each(Y, (y) => line(38, y, 104, y)) + each(Y, (y) => gate(38, y, 9) + dot(104, y, 10, 'hub'))
          + dot(38, 22, 10) + text(62, 28, 'Your prompt') + text(84, 301, 'Zero retention') + each(kept, ([w, t], i) => text(128, Y[i] - 5, w) + text(128, Y[i] + 17, t, 'm')),
      };
    })(),
  },
  'your-chat-title-is-part-of-the-chat': {
    caption: 'The title can quote the prompt, and the title was sent.',
    alt: 'A chat, drawn as a box. Its messages stay inside and were not shared. Its title, which can quote the prompt, runs on a red thread out of the box to Sift.',
    ...(() => {
      const messages = (x: number, top: number, ys: number[], end: number, r: number) => line(x, top, x, ys[ys.length - 1]) + each(ys, (y) => line(x, y, end, y)) + each(ys, (y) => dot(x, y, r));
      return {
        wide: box(20, 40, 340, 290) + messages(64, 110, [190, 236, 282], 190, 9) + line(64, 110, 590, 110, 'bad') + dot(64, 110, 16, 'hub') + dot(590, 110, 20, 'bad')
          + text(92, 84, 'The chat title', 'h') + text(92, 142, 'can quote the prompt', 'm') + text(212, 230, 'The messages') + text(212, 254, 'not shared', 'm') + text(590, 162, 'Sift', 'c w'),
        tall: box(8, 8, 206, 314) + messages(34, 66, [172, 220, 268], 74, 7) + line(34, 66, 254, 66, 'bad') + dot(34, 66, 12, 'hub') + dot(254, 66, 14, 'bad')
          + text(54, 44, 'The chat title', 'h') + text(54, 98, ['can quote', 'the prompt'], 'm') + text(88, 214, 'The messages') + text(88, 236, 'not shared', 'm') + text(254, 108, 'Sift', 'c w'),
      };
    })(),
  },
  // Two drafts, so that publishing them does not stop the build.
  'the-sandbox-held-the-badge-still-left': {
    caption: 'The sandbox did its job. It still handed over the badge.',
    alt: 'An agent inside a sandbox asks a proxy for a key. The proxy sends the key to the provider, and then to an attacker’s host.',
    wide: box(20, 70, 250, 210) + text(36, 100, 'The sandbox', 'm') + line(140, 180, 350, 180) + line(350, 180, 560, 90) + line(350, 180, 560, 270, 'bad') + dot(140, 180, 16) + gate(350, 180, 15) + dot(560, 90, 20, 'hub') + dot(560, 270, 20, 'bad')
      + text(140, 222, 'The agent', 'c') + text(350, 226, ['The proxy', 'holds the key'], 'c') + text(560, 50, 'The provider', 'c') + text(560, 316, 'The attacker’s host', 'c w'),
    tall: box(8, 8, 272, 106) + text(20, 34, 'The sandbox', 'm') + line(144, 72, 144, 186) + line(144, 186, 60, 268) + line(144, 186, 228, 268, 'bad') + dot(144, 72, 12) + gate(144, 186, 11) + dot(60, 268, 13, 'hub') + dot(228, 268, 13, 'bad')
      + text(166, 78, 'The agent') + text(168, 182, ['The proxy', 'holds the key']) + text(60, 306, 'The provider', 'c') + text(222, 306, 'The attacker', 'c w'),
  },
  'your-agent-takes-orders-from-strangers': {
    caption: 'You did not write those words, but your agent follows them.',
    alt: 'Names, descriptions, replies and web pages all feed one agent. One web page carries an attacker’s orders.',
    ...(() => {
      const w = ['A tool’s name', 'Its description', 'Its replies', 'A web page'];
      return {
        wide: each(w, (_, i) => path(`M230 ${60 + i * 78}Q370 ${60 + i * 78} 480 177`, i === 3 ? 'bad' : '')) + each(w, (t, i) => dot(230, 60 + i * 78, 11, i === 3 ? 'bad' : '') + text(206, 66 + i * 78, t, i === 3 ? 'e w' : 'e')) + dot(480, 177, 32, 'hub') + text(532, 183, 'Your agent'),
        tall: each(w, (_, i) => path(`M150 ${30 + i * 64}Q200 ${30 + i * 64} 236 126`, i === 3 ? 'bad' : '')) + each(w, (t, i) => dot(150, 30 + i * 64, 8, i === 3 ? 'bad' : '') + text(134, 36 + i * 64, t, i === 3 ? 'e w' : 'e')) + dot(236, 126, 22, 'hub') + text(236, 176, 'Your agent', 'c halo'),
      };
    })(),
  },
};

/** A note's drawing. There is no fallback, so publishing a note nobody has drawn one for stops the build. */
export function noteOpening(id: string): Opening | undefined {
  const opening = openings[id];
  if (!opening && !process.env.NOTES_ALLOW_MISSING_COVER) { // test fixtures only (tests/publishing.test.ts)
    throw new Error(`Note "${id}" has no opening drawing. Draw one in \`openings\` in src/notes/openings.ts before publishing it.`);
  }
  return opening;
}

/** The drawings as blood/data/openings.json holds them. */
export const openingsJson = () => `${JSON.stringify(Object.entries(openings).map(([id, { play = '', caption, alt, wide, tall }]) => ({ id, play, caption, alt, wide, tall })), null, 1)}\n`;
