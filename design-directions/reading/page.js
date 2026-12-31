(() => {
  // ../worktree/design-directions/reading/openings.mjs
  var n1 = (v) => Math.round(v * 10) / 10;
  var dot = (x, y, r = 9, cls = "") => `<circle class="n ${cls}" cx="${n1(x)}" cy="${n1(y)}" r="${r}"/>`;
  var line = (x1, y1, x2, y2, cls = "") => `<line class="${cls}" x1="${n1(x1)}" y1="${n1(y1)}" x2="${n1(x2)}" y2="${n1(y2)}"/>`;
  var path = (d, cls = "") => `<path class="t ${cls}" d="${d}"/>`;
  var gate = (x, y, s = 10) => `<rect class="gate" x="${x - s}" y="${y - s}" width="${2 * s}" height="${2 * s}" transform="rotate(45 ${x} ${y})"/>`;
  var box = (x, y, w, h, cls = "zone") => `<rect class="${cls}" x="${x}" y="${y}" width="${w}" height="${h}" rx="5"/>`;
  var text = (x, y, words, cls = "") => [words].flat().map((w, i) => `<text class="${cls}" x="${x}" y="${y + i * 21}">${w}</text>`).join("");
  var ring = (cx, cy, rx, ry, count, turn = 0) => Array.from({ length: count }, (_, i) => {
    const a = turn + i / count * Math.PI * 2;
    return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)];
  });
  var each = (list, draw) => list.map(draw).join("");
  var world = { count: 20, ties: [1, 5, 8, 12, 17], from: 13 };
  function route(from, to, tied) {
    const { count, ties } = world, next = (i) => i === count ? ties : [(i + 1) % count, (i + count - 1) % count, ...tied && ties.includes(i) ? [count] : []];
    const seen = new Map([[from, -1]]), queue = [from];
    while (queue.length) {
      const at = queue.shift();
      if (at === to)
        break;
      for (const i of next(at))
        if (!seen.has(i)) {
          seen.set(i, at);
          queue.push(i);
        }
    }
    const steps = [];
    for (let at = to;at !== -1; at = seen.get(at))
      steps.unshift(at);
    return steps;
  }
  function drawWorld(tall, to = 4, tied = true) {
    const { count, ties, from } = world;
    const [cx, cy, rx, ry] = tall ? [144, 165, 122, 142] : [340, 180, 300, 146];
    const p = [...ring(cx, cy, rx, ry, count, -Math.PI / 2), [cx, cy]], steps = route(from, to, tied);
    const lit = new Set(steps.slice(1).map((b, i) => [steps[i], b].sort((x, y) => x - y).join()));
    const link = (a, b, off) => line(...p[a], ...p[b], off ? "gone" : lit.has([a, b].sort((x, y) => x - y).join()) ? "lit" : "");
    return each(p.slice(0, count), (_, i) => link(i, (i + 1) % count)) + each(ties, (i) => link(i, count, !tied)) + each(p.slice(0, count), (q, i) => i === from || i === to ? dot(...q, tall ? 11 : 13, "end") : dot(...q, tall ? 6 : 8, steps.includes(i) ? "" : "quiet")) + dot(cx, cy, tall ? 19 : 24, `hub${tied ? "" : " off"}`);
  }
  var badge = ["API key", "API key", "API key", "OAuth grant", "OAuth grant", "Cached session"];
  function drawBadge(tall, revoked = 0) {
    const [ax, ay, cx, top, step] = tall ? [52, 165, 150, 30, 54] : [130, 180, 400, 40, 56];
    return each(badge, (name, i) => {
      const y = top + i * step, gone = i < revoked;
      return `<g class="cred" data-cred="${i}">` + line(ax, ay, cx, y, gone ? "gone" : "bad") + dot(cx, y, 10, gone ? "off" : "bad") + text(cx + 22, y + 6, name, gone ? "m" : "") + (tall ? "" : text(660, y + 6, gone ? "revoked" : "still works", gone ? "e m" : "e w")) + "</g>";
    }) + dot(ax, ay, tall ? 22 : 30, "off") + (tall ? text(8, 240, ["The agent,", "deleted"], "m") : text(ax, 240, ["The agent,", "deleted"], "c m"));
  }
  var hubAnd = ([x, y], points, cls = "", r = 9) => each(points, (q) => line(x, y, ...q, cls)) + each(points, (q) => dot(...q, r, cls));
  var lanesWide = (y, title, sub, open) => text(20, y - 34, title, "h") + text(660, y - 34, sub, "e m") + line(20, y, 660, y) + (open ? line(420, y - 34, 420, y - 12, "lit") + line(420, y + 12, 420, y + 34, "lit") + dot(600, y, 13) + text(420, y + 62, "got through", "c m") : line(420, y - 30, 420, y + 30, "shut") + dot(394, y, 13, "bad") + text(420, y + 58, "refused", "c w"));
  var lanesTall = (y, title, sub, open) => text(8, y - 58, title, "h") + text(8, y - 36, sub, "m") + line(8, y, 280, y) + (open ? line(180, y - 24, 180, y - 9, "lit") + line(180, y + 9, 180, y + 24, "lit") + dot(250, y, 10) + text(180, y + 46, "got through", "c m") : line(180, y - 24, 180, y + 24, "shut") + dot(160, y, 10, "bad") + text(180, y + 46, "refused", "c w"));
  var openings = {
    "small-world-networks-and-hubs": {
      play: "world",
      caption: "Two beads far apart on a ring, and one hub that brings them close.",
      alt: "A ring of twenty beads with one hub in the middle, tied to five of them. The shortest route between two far beads runs through the hub.",
      wide: drawWorld(false),
      tall: drawWorld(true)
    },
    "ai-as-the-ultimate-hub": {
      caption: "AI becomes the point every system converges on.",
      alt: "Emails, documents, calendars, financial records, health information and social connections, each tied to one AI hub in the middle.",
      wide: (() => {
        const l = [["Emails", 60], ["Documents", 180], ["Calendars", 300]], r = [["Financial records", 60], ["Health information", 180], ["Social connections", 300]];
        return each(l, ([, y]) => path(`M190 ${y}Q270 ${y} 340 180`)) + each(r, ([, y]) => path(`M490 ${y}Q410 ${y} 340 180`)) + each(l, ([w, y]) => dot(190, y, 11) + text(168, y + 6, w, "e")) + each(r, ([w, y]) => dot(490, y, 11) + text(512, y + 6, w)) + dot(340, 180, 44, "hub") + text(340, 186, "AI", "c in");
      })(),
      tall: (() => {
        const l = [[["Emails"], 40], [["Documents"], 150], [["Calendars"], 260]], r = [[["Financial", "records"], 40], [["Health", "information"], 150], [["Social", "connections"], 260]];
        return each(l, ([, y]) => path(`M46 ${y}Q100 ${y} 144 150`)) + each(r, ([, y]) => path(`M242 ${y}Q188 ${y} 144 150`)) + each(l, ([w, y]) => dot(46, y, 9) + text(46, y + 32, w, "c")) + each(r, ([w, y]) => dot(242, y, 9) + text(242, y + 32, w, "c")) + dot(144, 150, 32, "hub") + text(144, 156, "AI", "c in");
      })()
    },
    "the-cascade-risk-of-hub-to-hub-ai-networks": {
      caption: "One compromised hub reaches every hub it talks to, and everything those hubs reach.",
      alt: "Three AI hubs in a row: your assistant, your company’s AI and your bank’s AI. The first has failed, and the failure has spread to the second and is on its way to the third.",
      ...(() => {
        const names = ["Your assistant", "Your company’s AI", "Your bank’s AI"];
        const hub = ([x, y], r, i, big) => {
          const p = ring(x, y, r, r, 8, Math.PI / 8);
          return each(p, (q, k) => line(x, y, ...q, i === 0 || i === 1 && k > 1 && k < 6 ? "bad" : "")) + each(p, (q, k) => dot(...q, big ? 7 : 5, i === 0 || i === 1 && k > 1 && k < 6 ? "bad" : "")) + dot(x, y, big ? 20 : 14, i < 2 ? "bad" : "hub");
        };
        const W = [[110, 155], [340, 155], [570, 155]], T = [[58, 58], [58, 165], [58, 272]];
        return {
          wide: line(...W[0], ...W[1], "bad") + line(...W[1], ...W[2], "bad") + each(W, (c, i) => hub(c, 82, i, true)) + each(names, (w, i) => text(W[i][0], 290, w, "c")),
          tall: line(...T[0], ...T[1], "bad") + line(...T[1], ...T[2], "bad") + each(T, (c, i) => hub(c, 45, i, false)) + each(names, (w, i) => text(126, T[i][1] + 6, w))
        };
      })()
    },
    "why-ai-security-is-fundamentally-different": {
      caption: "Security builds walls between systems. An AI hub is built to go through them.",
      alt: "Six systems, each in its own walled cell. One AI hub outside is linked through the walls to every one of them.",
      ...(() => {
        const make = (cells, w, h, hub, r) => each(cells, ([x, y]) => box(x, y, w, h)) + each(cells, ([x, y]) => line(...hub, x + w / 2, y + h / 2, "bad")) + each(cells, ([x, y]) => dot(x + w / 2, y + h / 2, 9)) + dot(...hub, r, "hub");
        return {
          wide: make([[20, 60], [140, 60], [260, 60], [20, 180], [140, 180], [260, 180]], 104, 104, [560, 172], 26) + text(20, 38, "Kept apart by default", "h") + text(560, 232, "The AI hub", "c h") + text(560, 256, "has to connect them all", "c m"),
          tall: make([[8, 40], [102, 40], [196, 40], [8, 130], [102, 130], [196, 130]], 84, 80, [144, 264], 18) + text(8, 24, "Kept apart by default", "h") + text(144, 306, "The AI hub", "c h")
        };
      })()
    },
    "rethinking-ai-safety-through-network-science": {
      caption: "A circuit breaker cuts off the failed hub, and the network routes around it.",
      alt: "A grid of linked beads. One has failed and its links are cut. A route in ink goes around it.",
      ...(() => {
        const make = (cols, rows, X, Y, bad, way, r) => {
          const is = (c, w) => c[0] === bad[0] && c[1] === bad[1] ? "cut" : w, on = new Set(way.slice(1).map((c, i) => `${way[i]}|${c}`)), lit = (a, b) => on.has(`${a}|${b}`) || on.has(`${b}|${a}`) ? "lit" : "";
          let l = "", d = "";
          for (let y = 0;y < rows; y++)
            for (let x = 0;x < cols; x++) {
              const a = [x, y];
              for (const b of [[x + 1, y], [x, y + 1]])
                if (b[0] < cols && b[1] < rows)
                  l += line(X(x), Y(y), X(b[0]), Y(b[1]), is(a, is(b, lit(a, b))));
              d += dot(X(x), Y(y), r, a.join() === bad.join() ? "bad" : "");
            }
          return l + d + `<circle class="zone" cx="${X(bad[0])}" cy="${Y(bad[1])}" r="${r * 3}"/>`;
        };
        return {
          wide: make(6, 3, (x) => 40 + x * 120, (y) => 60 + y * 105, [2, 1], [[0, 1], [1, 1], [1, 0], [2, 0], [3, 0], [3, 1], [4, 1], [5, 1]], 10) + text(280, 222, "cut off", "c w halo") + text(280, 36, "the way round", "c halo"),
          tall: make(4, 4, (x) => 30 + x * 76, (y) => 40 + y * 80, [1, 1], [[0, 1], [0, 0], [1, 0], [2, 0], [2, 1], [3, 1]], 8) + text(106, 170, "cut off", "c w halo") + text(106, 18, "the way round", "c halo")
        };
      })()
    },
    "design-with-an-artifact-ship-with-a-verifier": {
      caption: "Every change goes back through the verifiers until they pass. A human looks last.",
      alt: "Four steps on a thread: the artifact, the agents who build it, the verifiers, and a human who looks last. A dashed thread runs from the verifiers back to the agents.",
      wide: line(70, 140, 610, 140) + path("M430 156C430 270 250 270 250 156", "bad cut") + text(340, 270, "not right yet", "c w") + dot(70, 140, 16) + dot(250, 140, 16) + gate(430, 140, 16) + dot(610, 140, 22, "hub") + text(70, 96, "The artifact", "c") + text(250, 96, "Agents build", "c") + text(430, 96, "Verifiers check", "c") + text(610, 96, "A human looks", "c"),
      tall: line(90, 30, 90, 300) + path("M76 210C0 210 0 120 76 120", "bad cut") + dot(90, 30, 12) + dot(90, 120, 12) + gate(90, 210, 12) + dot(90, 300, 16, "hub") + text(122, 36, "The artifact") + text(122, 126, "Agents build") + text(122, 171, "not right yet", "w") + text(122, 216, "Verifiers check") + text(122, 306, "A human looks")
    },
    "next-foundation-model-lab-should-come-from-cybersecurity": {
      caption: "The models that broke in got through. The models the defenders asked for help refused.",
      alt: "Two lanes. Models in an evaluation, with cyber refusals turned down, got through an open gate. Responders asking for help, with safeguards on, were stopped at a closed one.",
      wide: lanesWide(80, "Models in an evaluation", "cyber refusals turned down", true) + lanesWide(262, "Responders asking for help", "safeguards on", false),
      tall: lanesTall(82, "Models in an evaluation", "cyber refusals turned down", true) + lanesTall(256, "Responders asking for help", "safeguards on", false)
    },
    "your-prompt-has-more-hops-than-your-contract": {
      caption: "Your contract covers one stop. Your prompt can make three more.",
      alt: "A prompt leaves your app, which is in your contract, then passes a router, a reseller and a host, which are not. Each of those three can keep a copy.",
      wide: (() => {
        const xs = [90, 257, 423, 590], names = ["Your app", "Router", "Reseller", "Host"];
        return line(90, 130, 590, 130) + each(xs, (x, i) => box(x - 66, 84, 132, 92, i ? "hop" : "own") + text(x, 120, names[i], "c") + (i ? dot(x, 148, 6, "hub") : "")) + path("M24 206v10h132v-10M191 206v10h465v-10") + text(90, 246, "in your contract", "c m") + text(423, 246, "not in your contract", "c w") + text(423, 270, "each can keep a copy", "c m");
      })(),
      tall: (() => {
        const ys = [34, 120, 206, 292], names = ["Your app", "Router", "Reseller", "Host"];
        return line(80, 34, 80, 292) + each(ys, (y, i) => box(8, y - 26, 144, 52, i ? "hop" : "own") + text(24, y + 6, names[i]) + (i ? dot(130, y, 5, "hub") : "")) + path("M164 10h8v48h-8M164 96h8v220h-8") + text(184, 30, ["in your", "contract"], "m") + text(184, 172, ["not in your", "contract"], "w") + text(184, 224, ["can keep", "a copy"], "m");
      })()
    },
    "questions-boards-should-ask-ai-agent-security": {
      caption: "Five questions, and what a good answer to any of them holds.",
      alt: "Five questions for a board, each on a thread to the same place: a number, a date and a named owner.",
      ...(() => {
        const q = ["How many agents, and who owns each?", "What can each one reach?", "What happens in the first ten minutes?", "Can we stop just one, and how fast?", "When did we last practise this?"];
        return {
          wide: each(q, (_, i) => path(`M322 ${44 + i * 66}Q440 ${44 + i * 66} 520 176`)) + each(q, (w, i) => dot(322, 44 + i * 66, 9) + text(302, 50 + i * 66, w, "e")) + dot(520, 176, 24, "hub") + text(560, 160, ["A number,", "a date,", "a named owner"]),
          tall: each(q, (w, i) => line(14, 20 + i * 44, 14, 20 + (i + 1) * 44) + dot(14, 20 + i * 44, 7)) + line(14, 240, 14, 284) + each(["How many agents, and whose?", "What can each one reach?", "What happens in ten minutes?", "Can we stop just one?", "When did we last practise?"], (w, i) => text(36, 26 + i * 44, w)) + dot(16, 280, 14, "hub") + text(44, 276, ["A number, a date,", "a named owner"])
        };
      })()
    },
    "you-can-only-ask-for-what-you-can-name": {
      caption: "Twenty-one words from four fields, all feeding one request.",
      alt: "Four groups of beads, one for each field: three words from game feel, seven from interface design, seven from systems and security, four from logic and testing. All lead to one request in the middle.",
      ...(() => {
        const fan = (cx, cy, count, r, hub, b) => {
          const away = Math.atan2(cy - hub[1], cx - hub[0]), spread = count > 4 ? 3.3 : 2.1;
          const p = Array.from({ length: count }, (_, i) => {
            const a = away - spread / 2 + i * spread / (count - 1);
            return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
          });
          return line(...hub, cx, cy) + each(p, (q) => line(cx, cy, ...q)) + each(p, (q) => dot(...q, b)) + dot(cx, cy, b + 3);
        };
        const W = [340, 180], T = [144, 165];
        return {
          wide: fan(150, 92, 3, 50, W, 7) + fan(530, 92, 7, 50, W, 7) + fan(150, 268, 4, 50, W, 7) + fan(530, 268, 7, 50, W, 7) + dot(...W, 26, "hub") + text(150, 180, "Game feel, 3", "e") + text(530, 158, "Interface design, 7", "c halo") + text(150, 344, "Logic and testing, 4", "c halo") + text(530, 350, "Systems and security, 7", "c halo") + text(340, 232, "Your request", "c halo"),
          tall: fan(68, 74, 3, 32, T, 5) + fan(220, 74, 7, 32, T, 5) + fan(68, 252, 4, 32, T, 5) + fan(220, 252, 7, 32, T, 5) + dot(...T, 18, "hub") + text(68, 20, "Game feel", "c") + text(220, 20, "Interface", "c") + text(68, 318, "Logic, testing", "c") + text(220, 318, "Systems, security", "c") + text(170, 171, "Your request", "halo")
        };
      })()
    },
    "cybersecurity-built-for-human-speed": {
      caption: "The attacker’s clock runs in minutes. The approval queue runs in hours.",
      alt: "Two paths. The attacker’s is short and red. The response has to pass a queue, an analyst and a manager before anything happens.",
      wide: text(20, 60, "The attack", "h") + line(20, 96, 150, 96, "bad") + dot(20, 96, 9) + dot(150, 96, 13, "bad") + text(178, 102, "minutes", "w") + text(20, 214, "The response", "h") + line(20, 250, 640, 250) + dot(20, 250, 9) + gate(180, 250) + gate(330, 250) + gate(480, 250) + dot(640, 250, 13, "hub") + text(180, 290, "a queue", "c m") + text(330, 290, "an analyst", "c m") + text(480, 290, "a manager", "c m") + text(653, 290, "hours", "e"),
      tall: text(48, 22, "The attack", "c h") + line(48, 46, 48, 96, "bad") + dot(48, 46, 7) + dot(48, 96, 10, "bad") + text(48, 130, "minutes", "c w") + text(172, 22, "The response", "c h") + line(150, 46, 150, 300) + dot(150, 46, 7) + gate(150, 110, 8) + gate(150, 174, 8) + gate(150, 238, 8) + dot(150, 300, 11, "hub") + text(176, 116, "a queue", "m") + text(176, 180, "an analyst", "m") + text(176, 244, "a manager", "m") + text(176, 306, "hours")
    },
    "you-rated-the-answer-you-sent-the-conversation": {
      caption: "The thumb sits under one answer. The conversation goes with it.",
      alt: "Five messages in a chat. Only the last one is rated, but a thread runs from every message to the company behind the model.",
      ...(() => {
        const make = (ys, xs, w, h, far) => each(ys, (y, i) => line(xs[i % 2] + w, y + h / 2, ...far, "bad")) + each(ys, (y, i) => box(xs[i % 2], y, w, h, "own"));
        return {
          wide: make([20, 78, 136, 194, 252], [40, 90], 210, 40, [570, 156]) + dot(570, 156, 20, "bad") + text(570, 206, ["The whole", "conversation"], "c") + dot(56, 320, 10, "hub") + text(76, 326, "You rated this one answer"),
          tall: make([10, 56, 102, 148, 194], [8, 32], 120, 32, [240, 118]) + dot(240, 118, 14, "bad") + text(284, 188, ["The whole", "conversation"], "e") + dot(18, 252, 8, "hub") + text(36, 258, ["You rated this", "one answer"])
        };
      })()
    },
    "your-ai-vendor-is-your-biggest-hub": {
      caption: "When many companies depend on the same hub, one failure reaches all of them at once.",
      alt: "One shared AI provider has failed. The failure runs down a thread to each of the nine companies that depend on it.",
      wide: hubAnd([340, 90], Array.from({ length: 9 }, (_, i) => [40 + i * 75, 260 + 22 * Math.sin(i / 8 * Math.PI)]), "bad", 10) + dot(340, 90, 30, "bad") + text(340, 40, "One shared provider", "c") + text(340, 328, "Every company that depends on it", "c"),
      tall: hubAnd([144, 90], Array.from({ length: 6 }, (_, i) => [16 + i * 51, 236 + 16 * Math.sin(i / 5 * Math.PI)]), "bad", 8) + dot(144, 90, 22, "bad") + text(144, 48, "One shared provider", "c") + text(144, 300, "Everyone who depends on it", "c")
    },
    "the-eu-can-now-ask-your-ai-vendor-questions": {
      caption: "The Commission asks the model provider. The answer matters to everyone downstream.",
      alt: "The European Commission asks a model provider for records through one gate. The provider is tied to six businesses that depend on it.",
      wide: line(90, 180, 330, 180) + gate(210, 180, 12) + each([40, 96, 152, 208, 264, 320], (y) => line(330, 180, 520, y)) + each([40, 96, 152, 208, 264, 320], (y) => dot(520, y, 9)) + dot(90, 180, 20, "hub") + dot(330, 180, 24) + text(90, 130, ["The European", "Commission"], "c") + text(210, 222, "asks for records", "c m") + text(330, 118, ["The model", "provider"], "c halo") + text(544, 176, ["Businesses that", "depend on it"]),
      tall: line(56, 36, 56, 172) + gate(56, 104, 9) + each([0, 1, 2, 3, 4, 5], (i) => line(56, 172, 16 + i * 51, 268)) + each([0, 1, 2, 3, 4, 5], (i) => dot(16 + i * 51, 268, 7)) + dot(56, 36, 14, "hub") + dot(56, 172, 17) + text(84, 34, ["The European", "Commission"]) + text(84, 110, "asks for records", "m") + text(84, 178, "The model provider", "halo") + text(144, 308, "Businesses that depend on it", "c")
    },
    "the-attacker-doesnt-sleep-anymore": {
      caption: "Let small, reversible actions fire at once. Keep people for the big calls.",
      alt: "One attacker runs many tasks at once. Below, the response contains it at once with a pre-approved action, and only then stops for a person to make the big call.",
      wide: (() => {
        const p = [[230, 16], [400, 18], [560, 26], [330, 52], [490, 60], [640, 72], [390, 92], [580, 112], [470, 126], [300, 122], [200, 128]];
        return each(p, (q) => line(60, 80, ...q, "bad")) + each(p, (q) => dot(...q, 7, "bad")) + dot(60, 80, 18, "bad") + text(20, 130, "One attacker", "halo") + line(60, 260, 620, 260) + dot(60, 260, 13) + line(250, 232, 250, 250, "lit") + line(250, 270, 250, 288, "lit") + gate(460, 260, 13) + dot(620, 260, 18, "hub") + text(20, 306, "The response") + text(250, 312, ["pre-approved,", "fires at once"], "c m") + text(460, 312, ["a person", "decides"], "c m") + text(660, 306, "The big call", "e");
      })(),
      tall: (() => {
        const p = [[120, 12], [210, 14], [160, 40], [272, 46], [200, 68], [262, 92], [150, 92]];
        return each(p, (q) => line(30, 52, ...q, "bad")) + each(p, (q) => dot(...q, 5, "bad")) + dot(30, 52, 13, "bad") + text(8, 100, "One attacker", "halo") + line(24, 140, 24, 308) + dot(24, 140, 9) + line(2, 192, 16, 192, "lit") + line(32, 192, 46, 192, "lit") + gate(24, 250, 9) + dot(24, 308, 13, "hub") + text(60, 146, "The response") + text(60, 188, ["pre-approved,", "fires at once"], "m") + text(60, 256, "a person decides", "m") + text(60, 314, "The big call");
      })()
    },
    "the-hubs-went-down-in-the-same-week": {
      caption: "One chain was clear and one link was likely. The rest only shared a week.",
      alt: "Microsoft 365 fails, and Anthropic’s connector fails with it. OpenAI’s connector is joined by a dashed thread, because its link is likely but not proven. AWS, Workday and JPMorgan Chase also failed that week, with no thread between them.",
      wide: line(220, 90, 110, 220, "bad") + line(220, 90, 330, 220, "bad cut") + dot(220, 90, 26, "bad") + dot(110, 220, 13, "bad") + dot(330, 220, 13, "bad") + text(220, 42, "Microsoft 365", "c") + text(110, 258, ["Anthropic’s", "connector"], "c") + text(330, 258, ["OpenAI’s connector,", "likely"], "c") + each([["AWS", 90], ["Workday", 155], ["JPMorgan Chase", 220]], ([w, y]) => dot(500, y, 13, "bad") + text(526, y + 6, w)) + text(488, 278, "the same week, no link", "m"),
      tall: line(144, 54, 66, 128, "bad") + line(144, 54, 222, 128, "bad cut") + dot(144, 54, 18, "bad") + dot(66, 128, 10, "bad") + dot(222, 128, 10, "bad") + text(144, 22, "Microsoft 365", "c") + text(66, 160, ["Anthropic’s", "connector"], "c") + text(222, 160, ["OpenAI’s", "connector, likely"], "c") + text(8, 222, "The same week, no link", "m") + each([["AWS", 250], ["Workday", 282], ["JPMorgan Chase", 314]], ([w, y]) => dot(18, y - 5, 8, "bad") + text(38, y, w))
    },
    "your-ai-agent-has-a-badge-who-takes-it-back": {
      play: "badge",
      caption: "The agent is gone from the console. What it was given is not.",
      alt: "A deleted agent, still tied to three API keys, two OAuth grants and a cached session. All six still work.",
      wide: drawBadge(false),
      tall: drawBadge(true)
    },
    "the-sandbox-held-the-badge-still-left": {
      caption: "The sandbox did its job. It still handed over the badge.",
      alt: "An agent inside a sandbox asks a proxy for a key. The proxy sends the key to the provider, and then to an attacker’s host.",
      wide: box(20, 70, 250, 210) + text(36, 100, "The sandbox", "m") + line(140, 180, 350, 180) + line(350, 180, 560, 90) + line(350, 180, 560, 270, "bad") + dot(140, 180, 16) + gate(350, 180, 15) + dot(560, 90, 20, "hub") + dot(560, 270, 20, "bad") + text(140, 222, "The agent", "c") + text(350, 226, ["The proxy", "holds the key"], "c") + text(560, 50, "The provider", "c") + text(560, 316, "The attacker’s host", "c w"),
      tall: box(8, 8, 272, 106) + text(20, 34, "The sandbox", "m") + line(144, 72, 144, 186) + line(144, 186, 60, 268) + line(144, 186, 228, 268, "bad") + dot(144, 72, 12) + gate(144, 186, 11) + dot(60, 268, 13, "hub") + dot(228, 268, 13, "bad") + text(166, 78, "The agent") + text(168, 182, ["The proxy", "holds the key"]) + text(60, 306, "The provider", "c") + text(222, 306, "The attacker", "c w")
    },
    "your-agent-takes-orders-from-strangers": {
      caption: "You did not write those words, but your agent follows them.",
      alt: "Names, descriptions, replies and web pages all feed one agent. One web page carries an attacker’s orders.",
      ...(() => {
        const w = ["A tool’s name", "Its description", "Its replies", "A web page"];
        return {
          wide: each(w, (_, i) => path(`M230 ${60 + i * 78}Q370 ${60 + i * 78} 480 177`, i === 3 ? "bad" : "")) + each(w, (t, i) => dot(230, 60 + i * 78, 11, i === 3 ? "bad" : "") + text(206, 66 + i * 78, t, i === 3 ? "e w" : "e")) + dot(480, 177, 32, "hub") + text(532, 183, "Your agent"),
          tall: each(w, (_, i) => path(`M150 ${30 + i * 64}Q200 ${30 + i * 64} 236 126`, i === 3 ? "bad" : "")) + each(w, (t, i) => dot(150, 30 + i * 64, 8, i === 3 ? "bad" : "") + text(134, 36 + i * 64, t, i === 3 ? "e w" : "e")) + dot(236, 126, 22, "hub") + text(236, 176, "Your agent", "c halo")
        };
      })()
    }
  };

  // ../worktree/design-directions/reading/reading.js
  var html = document.documentElement;
  var all = (s, r = document) => [...r.querySelectorAll(s)];
  for (const b of all("[data-theme-toggle]"))
    b.addEventListener("click", () => {
      const dark = html.classList.toggle("dark");
      try {
        localStorage.setItem("theme", dark ? "dark" : "light");
      } catch {}
    });
  for (const b of all("[data-copy-email]"))
    b.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(b.dataset.copyEmail);
      } catch {
        location.href = `mailto:${b.dataset.copyEmail}`;
        return;
      }
      const note = b.querySelector(".copied");
      note.hidden = false;
      setTimeout(() => {
        note.hidden = true;
      }, 1600);
    });
  for (const b of all(".copy-code"))
    b.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(b.parentElement.querySelector("pre").innerText);
        b.textContent = "Copied";
      } catch {
        b.textContent = "Copy failed";
      }
      setTimeout(() => {
        b.textContent = "Copy";
      }, 1600);
    });
  var guides = all(".guide").map((g) => all("a[data-section]", g));
  if (guides.length) {
    const heads = guides[0].map((a) => document.getElementById(a.dataset.section)), now = document.querySelector(".contents .now");
    let queued = false;
    const mark = () => {
      queued = false;
      let at = -1;
      heads.forEach((h, i) => {
        if (h && h.getBoundingClientRect().top <= innerHeight / 3)
          at = i;
      });
      for (const links of guides)
        links.forEach((a, i) => {
          a.classList.toggle("on", i === at);
          a.classList.toggle("past", i < at);
          if (i === at)
            a.setAttribute("aria-current", "true");
          else
            a.removeAttribute("aria-current");
        });
      if (now)
        now.textContent = at < 0 ? "" : guides[0][at].textContent.trim();
    };
    addEventListener("scroll", () => {
      if (!queued) {
        queued = true;
        requestAnimationFrame(mark);
      }
    }, { passive: true });
    mark();
    for (const a of all(".contents a"))
      a.addEventListener("click", () => {
        a.closest("details").open = false;
      });
    const thread = document.querySelector(".thread");
    addEventListener("keydown", (e) => {
      if (e.key !== "Escape")
        return;
      thread?.classList.add("shut");
      const row = document.querySelector(".contents[open]");
      if (row) {
        row.open = false;
        row.querySelector("summary").focus();
      }
    });
    for (const type of ["pointerleave", "focusout"])
      thread?.addEventListener(type, () => thread.classList.remove("shut"));
  }
  var el = (markup) => {
    const t = document.createElement("template");
    t.innerHTML = markup.trim();
    return t.content.firstElementChild;
  };
  var figure = document.querySelector(".opening[data-play]");
  var drawings = figure ? all("svg", figure) : [];
  var row = (...parts) => {
    const r = el('<div class="play-row"></div>');
    r.append(...parts);
    figure.insertBefore(r, figure.querySelector("figcaption"));
  };
  var status = el('<p class="status" role="status"></p>');
  var steps = (n) => `${n} ${n === 1 ? "step" : "steps"}`;
  if (figure?.dataset.play === "world") {
    const { count, from } = world, slide = el(`<label class="slide">Move a bead <input type="range" min="1" max="${count - 1}" value="11"></label>`), input = slide.firstElementChild;
    const button = el('<button type="button" class="btn">Cut the shortcuts</button>');
    let tied = true;
    const draw = (cutting) => {
      const to = (from + Number(input.value)) % count;
      drawings.forEach((svg) => {
        svg.innerHTML = drawWorld(svg.classList.contains("open-tall"), to, tied);
        if (cutting)
          all(".gone", svg).forEach((l) => l.classList.add("now"));
      });
      const n = route(from, to, tied).length - 1, other = route(from, to, !tied).length - 1;
      const words = tied ? `${steps(n)} apart.${other > n ? ` Without the hub it would be ${other}.` : " The hub saves nothing here."}` : `${steps(n)} apart.${n > other ? ` Through the hub it was ${other}.` : " The hub saved nothing here."}`;
      status.textContent = words;
      input.setAttribute("aria-valuetext", `${steps(n)} apart`);
      const label = `A ring of twenty beads and a hub${tied ? " tied to five of them" : " with its threads cut"}. The two marked beads are ${steps(n)} apart.`;
      drawings.forEach((svg) => svg.setAttribute("aria-label", label));
    };
    input.addEventListener("input", () => draw(false));
    button.addEventListener("click", () => {
      tied = !tied;
      button.textContent = tied ? "Cut the shortcuts" : "Tie them back";
      draw(!tied);
    });
    row(slide, button, status);
    draw(false);
  }
  if (figure?.dataset.play === "badge") {
    const button = el('<button type="button" class="btn dark">Revoke one</button>'), again = el('<button type="button" class="btn">Start again</button>');
    let gone = new Set;
    const paint = (cut2) => {
      for (const svg of drawings)
        for (const g of all(".cred", svg)) {
          const i = Number(g.dataset.cred), off = gone.has(i), [name, state] = all("text", g), thread = g.querySelector("line"), bead = g.querySelector(".n");
          thread.setAttribute("class", off ? `gone${i === cut2 ? " now" : ""}` : "bad");
          bead.setAttribute("class", `n ${off ? "off" : "bad"}`);
          name.setAttribute("class", off ? "m" : "");
          if (state) {
            state.setAttribute("class", off ? "e m" : "e w");
            state.textContent = off ? "revoked" : "still works";
          }
        }
      const left = badge.length - gone.size;
      status.textContent = left ? `${left} of ${badge.length} still ${left === 1 ? "works" : "work"}.` : "All six revoked, each on its own. Now test that they fail.";
      drawings.forEach((svg) => svg.setAttribute("aria-label", `A deleted agent and the six credentials it held. ${left ? `${left} still ${left === 1 ? "works" : "work"}.` : "All are revoked."}`));
      button.disabled = !left;
      again.disabled = left === badge.length;
    };
    const cut = (i) => {
      if (!gone.has(i)) {
        gone.add(i);
        paint(i);
      }
    };
    button.addEventListener("click", () => {
      cut(badge.findIndex((_, i) => !gone.has(i)));
      if (button.disabled)
        again.focus();
    });
    again.addEventListener("click", () => {
      gone = new Set;
      paint();
      button.focus();
    });
    for (const g of all(".cred", figure)) {
      g.style.cursor = "pointer";
      g.addEventListener("click", () => cut(Number(g.dataset.cred)));
    }
    row(button, again, status);
    paint();
  }
  var sheets = new Map(all(".sheet > div").map((s) => [s.dataset.for, s]));
  if (sheets.size) {
    const show = (id) => {
      for (const [key, s] of sheets)
        s.hidden = key !== id;
    };
    for (const item of all("[data-note-id]")) {
      item.addEventListener("pointerenter", (e) => {
        if (e.pointerType === "mouse")
          show(item.dataset.noteId);
      });
      item.addEventListener("focusin", () => show(item.dataset.noteId));
    }
    if (location.hash === "#net" || matchMedia("(hover: none)").matches)
      document.querySelector('[value="net"]').checked = true;
  }
  for (const fig of all(".prose .fig")) {
    if (!fig.querySelector("animate, animateMotion, .ill-bar, .ill-ring, .ill-dot, .ill-gap"))
      continue;
    const svgs = all("svg", fig), button = el('<button type="button" class="btn play"></button>');
    let timer;
    const run = (on) => {
      clearTimeout(timer);
      fig.classList.toggle("playing", on);
      button.innerHTML = `<svg viewBox="0 0 12 12" aria-hidden="true">${on ? '<path d="M2 2h8v8H2z"/>' : '<path d="M2 1l9 5-9 5z"/>'}</svg>${on ? "Stop" : "Play the drawing"}`;
      for (const s of svgs) {
        if (on) {
          s.setCurrentTime(0);
          s.unpauseAnimations();
        } else
          s.pauseAnimations();
      }
      if (on)
        timer = setTimeout(() => run(false), 9000);
    };
    button.addEventListener("click", () => run(!fig.classList.contains("playing")));
    run(false);
    fig.append(button);
  }
})();
