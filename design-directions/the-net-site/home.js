(() => {
  // home/net.ts
  var layouts = {
    wide: { width: 1200, height: 304, pegs: [[34, 16], [214, 40], [986, 40], [1166, 16]], hub: [600, 160], r: 12, hubR: 25, beads: [[124, 176], [286, 146], [436, 240], [764, 240], [914, 146], [1076, 176]] },
    phone: { width: 390, height: 252, pegs: [[14, 16], [122, 8], [268, 8], [376, 16]], hub: [195, 108], r: 10, hubR: 20, beads: [[46, 92], [112, 70], [118, 176], [272, 176], [278, 70], [344, 92]] }
  };
  var ties = ["p0 b0", "p1 b0", "p1 b1", "p2 b4", "p2 b5", "p3 b5", "b0 b1", "b0 b2", "b1 b2", "b2 b3", "b3 b4", "b3 b5", "b4 b5"];
  var spokes = ["h b1", "h b2", "h b3", "h b4"];
  var catches = ["b1 b4", "b1 b3", "b2 b4"];
  var distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  function makeNet(name) {
    const layout = layouts[name];
    const beads = /* @__PURE__ */ new Map();
    const add = (id, [x, y], pin = false) => beads.set(id, { id, x, y, px: x, py: y, pin });
    layout.pegs.forEach((point2, i) => add(`p${i}`, point2, true));
    layout.beads.forEach((point2, i) => add(`b${i}`, point2));
    add("h", layout.hub);
    const thread = (kind) => (ends) => {
      const [a, b] = ends.split(" ").map((id) => beads.get(id));
      const goal = distance(a, b) * (kind === "spoke" && (b.id === "b1" || b.id === "b4") ? 0.97 : 1);
      return { a, b, kind, len: goal, goal, on: kind !== "catch" };
    };
    return { layout, beads, threads: [...ties.map(thread("tie")), ...spokes.map(thread("spoke")), ...catches.map(thread("catch"))] };
  }
  function stepNet(net) {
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
        if (d < len) continue;
        const pull = (d - len) / d * 0.5;
        const aFixed = a.pin || a === held, bFixed = b.pin || b === held;
        const forA = aFixed ? 0 : bFixed ? 2 : 1, forB = bFixed ? 0 : aFixed ? 2 : 1;
        a.x += dx * pull * forA;
        a.y += dy * pull * forA;
        b.x -= dx * pull * forB;
        b.y -= dy * pull * forB;
      }
      for (const bead of beads.values()) {
        if (bead.pin) continue;
        const r = bead.id === "h" ? layout.hubR : layout.r, floor = layout.height - r - 5;
        if (bead.y > floor) {
          bead.y = floor;
          bead.px += (bead.x - bead.px) * 0.2;
        }
        bead.x = Math.max(r, Math.min(layout.width - r, bead.x));
      }
    }
    return motion;
  }
  var STILL = 4e-3;
  function settleNet(net) {
    for (let i = 0; i < 1500; i++) stepNet(net);
  }
  function switchOn(thread) {
    thread.on = true;
    thread.len = Math.max(thread.goal, distance(thread.a, thread.b));
  }
  function cutHub(net) {
    for (const thread of net.threads) if (thread.kind === "spoke") thread.on = false;
    const hub = net.beads.get("h");
    hub.px = hub.x - net.layout.width * 45e-4;
    hub.py = hub.y + 3;
  }
  function catchNet(net) {
    for (const thread of net.threads) if (thread.kind === "catch") switchOn(thread);
  }
  function tieHub(net) {
    for (const thread of net.threads) {
      if (thread.kind === "catch") thread.on = false;
      if (thread.kind === "spoke") switchOn(thread);
    }
  }

  // home/page.ts
  var all = (selector, root = document) => [...root.querySelectorAll(selector)];
  var one = (selector, root = document) => root.querySelector(selector);
  var { body } = document;
  var letter = one(".letter");
  var links = all("a.l", letter);
  var button = one("[data-hub-toggle]");
  var status = one("[data-net-status]");
  var reduced = matchMedia("(prefers-reduced-motion: reduce)");
  var phone = matchMedia("(max-width: 760px)");
  var words = [];
  function split(parent) {
    for (const child of [...parent.childNodes]) {
      if (child instanceof Text) {
        const parts = child.data.split(/([ \n]+)/).map((part) => {
          if (!part.trim()) return part;
          const word = document.createElement("span");
          word.className = "w";
          word.textContent = part;
          words.push(word);
          return word;
        });
        child.replaceWith(...parts);
      } else if (child instanceof SVGElement) {
        child.classList.add("w");
        words.push(child);
      } else if (child instanceof Element && !child.matches("[popover]")) split(child);
    }
  }
  split(letter);
  function sag() {
    const box = letter.getBoundingClientRect();
    const places = words.map((word) => word.getBoundingClientRect());
    letter.classList.add("sag");
    words.forEach((word, i) => {
      const across = Math.min(1, Math.max(0, (places[i].left + places[i].width / 2 - box.left) / box.width));
      word.style.transitionDelay = `${Math.abs(across - 0.5) * 160}ms`;
      word.style.top = `${(4 * across * (1 - across) * (word.closest(".l") ? 15 : 10)).toFixed(1)}px`;
    });
  }
  function straighten() {
    letter.classList.remove("sag");
    for (const word of words) word.style.top = "";
  }
  var views = all(".net").map((svg) => ({
    svg,
    net: makeNet(svg.dataset.net),
    lines: all("line", svg),
    beads: all(".bead", svg)
  }));
  var shown = () => views.find(({ svg }) => svg.dataset.net === (phone.matches ? "phone" : "wide"));
  var each = (change) => views.forEach(({ net }) => change(net));
  function draw({ net, lines, beads }) {
    net.threads.forEach(({ a, b, on }, i) => {
      const line = lines[i];
      line.classList.toggle("gone", !on);
      line.setAttribute("x1", a.x.toFixed(1));
      line.setAttribute("y1", a.y.toFixed(1));
      line.setAttribute("x2", b.x.toFixed(1));
      line.setAttribute("y2", b.y.toFixed(1));
    });
    for (const el of beads) {
      const { x, y } = net.beads.get(el.dataset.bead);
      el.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
    }
  }
  var settle = (view) => {
    settleNet(view.net);
    draw(view);
  };
  var STEP = 1e3 / 120;
  var frame = 0;
  var last = 0;
  var owed = 0;
  var calm = 0;
  var whenStill;
  function tick(now) {
    const view = shown();
    owed += Math.min(50, now - last);
    last = now;
    while (owed >= STEP) {
      calm = stepNet(view.net) < STILL && !view.net.held ? calm + 1 : 0;
      owed -= STEP;
    }
    draw(view);
    frame = calm > 40 ? 0 : requestAnimationFrame(tick);
    if (!frame) whenStill?.();
  }
  function wake() {
    calm = 0;
    if (frame) return;
    last = performance.now();
    owed = 0;
    frame = requestAnimationFrame(tick);
  }
  var hurry = false;
  var endWait;
  function wait(ms, start2) {
    if (hurry || reduced.matches) return Promise.resolve();
    return new Promise((resolve) => {
      const done = () => {
        clearTimeout(timer);
        endWait = whenStill = void 0;
        resolve();
      };
      const timer = setTimeout(done, ms);
      endWait = done;
      start2?.(done);
    });
  }
  var stillness = () => wait(4e3, (done) => {
    whenStill = done;
    wake();
  });
  var busy = false;
  var loose = true;
  var label = () => {
    button.textContent = loose ? "Tie the hub back" : "Cut the hub loose";
  };
  var say = (text) => {
    status.textContent = text;
    status.style.visibility = "";
  };
  async function sequence(steps) {
    busy = true;
    button.setAttribute("aria-disabled", "true");
    await steps();
    for (const view of views) if (!view.net.held && !view.net.lift) settle(view);
    hurry = busy = false;
    button.setAttribute("aria-disabled", "false");
  }
  async function cut() {
    loose = true;
    label();
    each(cutHub);
    if (!hurry && !reduced.matches) {
      sag();
      wake();
    }
    await wait(950);
    each(catchNet);
    straighten();
    await stillness();
    say("The hub came loose. Its neighbours hold every link.");
  }
  async function tie() {
    loose = false;
    label();
    each(tieHub);
    await stillness();
    say("The hub is back and holds the middle again.");
  }
  async function opening() {
    if (reduced.matches) {
      await cut();
      return;
    }
    status.style.visibility = "hidden";
    loose = false;
    label();
    each((net) => {
      for (let i = 0; i < 400; i++) stepNet(net);
    });
    for (const view of views) {
      draw(view);
      view.lines.forEach((line, i) => {
        line.classList.add("draw");
        line.style.animationDelay = `${i * 28}ms`;
      });
      view.beads.forEach((bead, i) => {
        bead.classList.add("pop");
        one(".in", bead).style.animationDelay = `${200 + i * 70}ms`;
      });
    }
    await wait(1750);
    for (const { lines, beads } of views) {
      for (const line of lines) {
        line.classList.remove("draw");
        line.style.animationDelay = "";
      }
      for (const bead of beads) {
        bead.classList.remove("pop");
        one(".in", bead).style.animationDelay = "";
      }
    }
    await cut();
  }
  button.addEventListener("click", () => {
    if (busy) return;
    status.setAttribute("aria-live", "polite");
    void sequence(loose ? tie : cut);
  });
  function release(view) {
    view.net.held = void 0;
    for (const bead of view.beads) bead.classList.remove("held");
  }
  function finish() {
    closePreview();
    views.forEach(release);
    if (busy) {
      hurry = true;
      endWait?.();
    } else views.forEach(settle);
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) finish();
  });
  phone.addEventListener("change", finish);
  reduced.addEventListener("change", () => {
    if (reduced.matches) finish();
  });
  for (const view of views) {
    for (const el of view.beads) {
      let pointer;
      el.addEventListener("pointerdown", (event) => {
        if (reduced.matches || event.button !== 0 || view.net.held) return;
        event.preventDefault();
        el.setPointerCapture(event.pointerId);
        pointer = event.pointerId;
        view.net.held = view.net.beads.get(el.dataset.bead);
        el.classList.add("held");
        wake();
      });
      el.addEventListener("pointermove", (event) => {
        const bead = view.net.held;
        if (!bead || event.pointerId !== pointer || !el.classList.contains("held")) return;
        const to = new DOMPoint(event.clientX, event.clientY).matrixTransform(view.svg.getScreenCTM().inverse());
        const near = (distance2) => Math.max(-26, Math.min(26, distance2));
        bead.px = bead.x;
        bead.py = bead.y;
        bead.x += near(to.x - bead.x);
        bead.y += near(to.y - bead.y);
        wake();
      });
      el.addEventListener("lostpointercapture", (event) => {
        if (event.pointerId !== pointer) return;
        pointer = void 0;
        if (!el.classList.contains("held")) return;
        release(view);
        wake();
      });
    }
  }
  var preview = one("#preview");
  var mouse = matchMedia("(hover: hover) and (pointer: fine)");
  var WIDTH = 264;
  var current;
  var closing;
  function point(key) {
    for (const { net, beads } of views) {
      for (const bead2 of beads) bead2.classList.toggle("on", Boolean(key) && bead2.dataset.link === key);
      const id = beads.find((bead2) => key && bead2.dataset.link === key)?.dataset.bead;
      const bead = id && !reduced.matches ? net.beads.get(id) : void 0;
      net.lift = bead && { bead, y: bead.y - 30 };
    }
    if (!reduced.matches) wake();
  }
  function openPreview(link) {
    clearTimeout(closing);
    if (current === link) return;
    closePreview();
    current = link;
    if (row.matches(":popover-open")) row.hidePopover();
    body.classList.add("pointing");
    link.classList.add("on");
    point(link.dataset.link);
    if (innerWidth < 560) return;
    preview.replaceChildren(one(`template[data-preview="${link.dataset.link}"]`).content.cloneNode(true));
    preview.hidden = false;
    const line = link.getClientRects()[0], height = preview.offsetHeight;
    const left = Math.max(16, Math.min(document.documentElement.clientWidth - WIDTH - 16, line.left + line.width / 2 - WIDTH / 2));
    const above = line.top - height - 14;
    const top = above > 8 ? above : link.getBoundingClientRect().bottom + 24;
    preview.style.translate = `${left + scrollX}px ${top + scrollY}px`;
  }
  function closePreview() {
    clearTimeout(closing);
    if (!current) return;
    current.classList.remove("on");
    current = void 0;
    body.classList.remove("pointing");
    preview.hidden = true;
    point(void 0);
  }
  var closeSoon = () => {
    clearTimeout(closing);
    closing = setTimeout(closePreview, 140);
  };
  for (const link of links) {
    link.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "mouse" && mouse.matches) openPreview(link);
    });
    link.addEventListener("pointerleave", closeSoon);
    link.addEventListener("focus", () => {
      if (link.matches(":focus-visible")) openPreview(link);
    });
    link.addEventListener("blur", closeSoon);
  }
  preview.addEventListener("pointerenter", () => clearTimeout(closing));
  preview.addEventListener("pointerleave", closeSoon);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closePreview();
  });
  addEventListener("resize", closePreview);
  addEventListener("pagehide", closePreview);
  var phrase = one('[data-link="internet"]', letter);
  var row = one("#profiles");
  var byMouse = false;
  var rowClosing;
  var rowOpen = () => row.matches(":popover-open");
  var rowCloseSoon = () => {
    clearTimeout(rowClosing);
    if (byMouse) rowClosing = setTimeout(() => {
      if (rowOpen()) row.hidePopover();
    }, 140);
  };
  function placeRow() {
    const at = phrase.getBoundingClientRect(), width = row.offsetWidth, height = row.offsetHeight;
    const above = at.bottom + height > innerHeight - 8 && at.top - height > 8;
    row.classList.toggle("above", above);
    row.style.left = `${Math.max(8, Math.min(document.documentElement.clientWidth - width - 8, at.left + at.width / 2 - width / 2))}px`;
    row.style.top = `${above ? at.top - height : at.bottom}px`;
  }
  row.addEventListener("toggle", (event) => {
    const open = event.newState === "open";
    if (open) {
      closePreview();
      placeRow();
    } else byMouse = false;
    body.classList.toggle("pointing", open || Boolean(current));
    phrase.classList.toggle("on", open);
    if (open || !current) point(open ? "internet" : void 0);
  });
  phrase.addEventListener("pointerenter", (event) => {
    if (event.pointerType !== "mouse" || !mouse.matches) return;
    clearTimeout(rowClosing);
    if (!rowOpen()) {
      byMouse = true;
      row.showPopover();
    }
  });
  phrase.addEventListener("pointerleave", rowCloseSoon);
  row.addEventListener("pointerenter", () => clearTimeout(rowClosing));
  row.addEventListener("pointerleave", rowCloseSoon);
  phrase.addEventListener("click", (event) => {
    if (byMouse) {
      event.preventDefault();
      byMouse = false;
    }
  });
  for (const el of [phrase, row]) el.addEventListener("focusout", (event) => {
    const to = event.relatedTarget;
    if (to instanceof Node && !row.contains(to) && !phrase.contains(to) && rowOpen()) row.hidePopover();
  });
  addEventListener("scroll", () => {
    if (rowOpen()) placeRow();
  }, { passive: true });
  addEventListener("resize", () => {
    if (rowOpen()) row.hidePopover();
  });
  async function start() {
    if (document.hidden) await new Promise((resolve) => document.addEventListener("visibilitychange", resolve, { once: true }));
    const opened = sequence(opening);
    document.documentElement.classList.add("net-on");
    await opened;
  }
  void start();
})();
