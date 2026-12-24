"use strict";
// Pointing at (with a mouse) or tabbing to a note marks it, its links and the notes at the other end; the stylesheet
// fades the rest and runs the lit links outward. A link to a note beside the graph (a card on the home page, a line
// on the notes list, marked data-graph-link) and its node light each other.
// Touch is left alone: lighting on touch would make Safari treat the first tap as a hover and not open the note.
const svgs = [...document.querySelectorAll('.graph svg.art')];
const cards = [...document.querySelectorAll('.g-card[href], a[data-graph-link]')];
const clear = () => {
    for (const el of document.querySelectorAll('.graph .lit, .g-card.lit, a[data-graph-link].lit'))
        el.classList.remove('lit');
    for (const el of document.querySelectorAll('.graph .name.show'))
        el.classList.remove('show');
    for (const svg of svgs)
        svg.classList.remove('focused');
};
const focus = (id) => {
    clear();
    if (!id)
        return;
    for (const svg of svgs) {
        const near = new Set([id]);
        for (const edge of svg.querySelectorAll('path.edge')) {
            if (edge.dataset.a !== id && edge.dataset.b !== id)
                continue;
            edge.classList.add('lit');
            // The flow runs away from the note being pointed at.
            edge.classList.toggle('back', edge.dataset.b === id);
            near.add(edge.dataset.a).add(edge.dataset.b);
        }
        for (const node of svg.querySelectorAll('.node-group'))
            if (near.has(node.dataset.id))
                node.classList.add('lit');
        svg.querySelector(`.name[data-for="${id}"]`)?.classList.add('show');
        svg.classList.add('focused');
    }
    const href = svgs[0]?.querySelector(`a[data-id="${id}"]`)?.getAttribute('href');
    for (const card of cards)
        if (href && card.getAttribute('href') === href)
            card.classList.add('lit');
};
const idOf = (target) => (target instanceof Element ? target.closest('a.node-group')?.dataset.id : undefined);
// The note tabbed to, if any. When the mouse leaves, its light comes back instead of everything clearing.
let keyboard;
const settle = () => (keyboard ? focus(keyboard) : clear());
for (const svg of svgs) {
    // Off any note (the space between them), the tabbed-to note's light comes back.
    svg.addEventListener('pointerover', (event) => { if (event.pointerType !== 'mouse')
        return; const id = idOf(event.target); if (id)
        focus(id);
    else
        settle(); });
    svg.addEventListener('pointerleave', (event) => { if (event.pointerType === 'mouse')
        settle(); });
    // Only keyboard focus lights the graph: a tap focuses the link too, and must just open the note.
    svg.addEventListener('focusin', (event) => {
        if (!(event.target instanceof Element) || !event.target.matches(':focus-visible'))
            return;
        keyboard = idOf(event.target);
        focus(keyboard);
        if (keyboard)
            reveal(svg, keyboard);
    });
    svg.addEventListener('focusout', () => { keyboard = undefined; clear(); });
}
const MAX = 4;
const MAJOR = 1.5; // the most-linked notes are named from here
const ALL = 2.2; // every note is named from here
const views = new WeakMap();
const zoomable = svgs.filter((svg) => svg.classList.contains('zoomable'));
const controls = document.querySelector('.graph .zoom');
const view = (svg) => views.get(svg) ?? { k: 1, x: 0, y: 0 };
const shown = () => zoomable.find((svg) => svg.getBoundingClientRect().width > 0);
const syncButtons = () => {
    if (!controls)
        return;
    const svg = shown();
    const { k } = svg ? view(svg) : { k: 1 };
    for (const button of controls.querySelectorAll('button')) {
        button.disabled = button.dataset.zoom === 'in' ? k >= MAX - 0.001 : k <= 1.001;
    }
};
const apply = (svg, next) => {
    const { width, height } = svg.viewBox.baseVal;
    const k = Math.min(MAX, Math.max(1, next.k));
    // The drawing always fills its frame: no panning past its edges.
    const v = { k, x: Math.min(0, Math.max(width - k * width, next.x)), y: Math.min(0, Math.max(height - k * height, next.y)) };
    views.set(svg, v);
    const zoomed = k > 1.001;
    const world = svg.querySelector('.world');
    if (zoomed)
        world.setAttribute('transform', `translate(${v.x} ${v.y}) scale(${k})`);
    else
        world.removeAttribute('transform');
    for (const pin of svg.querySelectorAll('.pin')) {
        const x = Number(pin.dataset.x), y = Number(pin.dataset.y);
        if (zoomed)
            pin.setAttribute('transform', `translate(${x} ${y}) scale(${1 / k}) translate(${-x} ${-y})`);
        else
            pin.removeAttribute('transform');
    }
    svg.classList.toggle('zoomed', zoomed);
    svg.classList.toggle('names-major', k >= MAJOR);
    svg.classList.toggle('names-all', k >= ALL);
    placeNames(svg, v);
    syncButtons();
};
const names = new WeakMap();
const LINE = 22.5, ASCENT = 16, GAP = 6;
const nameList = (svg) => {
    let list = names.get(svg);
    if (list)
        return list;
    list = [...svg.querySelectorAll('.name')].map((el) => {
        const nx = Number(el.dataset.x), ny = Number(el.dataset.y);
        const r = Number(svg.querySelector(`.node-group[data-id="${el.dataset.for}"] .node`)?.getAttribute('r') ?? 6);
        const box = el.getBBox();
        return { el, nx, ny, r, w: box.width, h: el.querySelectorAll('tspan').length * LINE, x: Number(el.getAttribute('x')), y: Number(el.getAttribute('y')), anchor: el.getAttribute('text-anchor') ?? 'start', major: el.classList.contains('major') };
    });
    // Most-linked first, then by name, so the same names win every time.
    list.sort((a, b) => b.r - a.r || (a.el.dataset.for < b.el.dataset.for ? -1 : 1));
    names.set(svg, list);
    return list;
};
const overlaps = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
const setName = (name, x, y, anchor) => {
    name.el.setAttribute('x', String(x));
    name.el.setAttribute('y', String(y));
    name.el.setAttribute('text-anchor', anchor);
    for (const tspan of name.el.querySelectorAll('tspan'))
        tspan.setAttribute('x', String(x));
};
function placeNames(svg, v) {
    const list = nameList(svg);
    if (v.k <= 1.001) {
        for (const name of list) {
            setName(name, name.x, name.y, name.anchor);
            name.el.classList.remove('crowded');
        }
        return;
    }
    const { width, height } = svg.viewBox.baseVal;
    // Where a point pinned to a note at (nx, ny) lands on screen, in drawing units.
    const screen = (nx, ny) => [nx * v.k + v.x, ny * v.k + v.y];
    const taken = [];
    for (const node of svg.querySelectorAll('.node-group')) {
        const circle = node.querySelector('.node');
        const [sx, sy] = screen(Number(node.dataset.x), Number(node.dataset.y));
        const r = Number(circle.getAttribute('r')) + 2;
        taken.push({ left: sx - r, top: sy - r, right: sx + r, bottom: sy + r });
    }
    const hub = svg.querySelector('.node-group.hub');
    const pill = hub?.querySelector('.pill');
    if (hub && pill) {
        const [sx, sy] = screen(Number(hub.dataset.x), Number(hub.dataset.y));
        const left = Number(pill.getAttribute('x')) - Number(hub.dataset.x) + sx, top = Number(pill.getAttribute('y')) - Number(hub.dataset.y) + sy;
        taken.push({ left, top, right: left + Number(pill.getAttribute('width')), bottom: top + Number(pill.getAttribute('height')) });
    }
    // The zoom buttons sit over the drawing: no name goes under them.
    if (controls) {
        const box = svg.getBoundingClientRect(), own = controls.getBoundingClientRect(), u = width / box.width;
        taken.push({ left: (own.left - box.left) * u - GAP, top: (own.top - box.top) * u - GAP, right: (own.right - box.left) * u + GAP, bottom: (own.bottom - box.top) * u + GAP });
    }
    const showing = (name) => v.k >= ALL || (name.major && v.k >= MAJOR);
    for (const name of list) {
        const [sx, sy] = screen(name.nx, name.ny);
        const g = name.r + GAP;
        // Each spot is a screen position for the first baseline and an anchor.
        const spots = [
            [sx + name.x - name.nx, sy + name.y - name.ny, name.anchor],
            [sx + g, sy - name.h / 2 + ASCENT, 'start'],
            [sx - g, sy - name.h / 2 + ASCENT, 'end'],
            [sx, sy + g + ASCENT, 'middle'],
            [sx, sy - g - name.h + ASCENT, 'middle'],
        ];
        const boxOf = ([x, y, anchor]) => {
            const left = anchor === 'start' ? x : anchor === 'end' ? x - name.w : x - name.w / 2;
            return { left, top: y - ASCENT, right: left + name.w, bottom: y - ASCENT + name.h };
        };
        const inside = (b) => b.left >= 2 && b.top >= 2 && b.right <= width - 2 && b.bottom <= height - 2;
        const free = spots.find((spot) => { const b = boxOf(spot); return inside(b) && !taken.some((t) => overlaps(b, t)); });
        // With no free spot, the name still gets the best place inside the frame, for when its note is pointed at.
        const spot = free ?? spots.find((s) => inside(boxOf(s))) ?? spots[0];
        // Back from screen to the name's own units, which are scaled about its note.
        setName(name, spot[0] - sx + name.nx, spot[1] - sy + name.ny, spot[2]);
        name.el.classList.toggle('crowded', !free);
        if (free && showing(name))
            taken.push(boxOf(free));
    }
}
// A point on screen, in the drawing's own units.
const units = (svg, clientX, clientY) => {
    const box = svg.getBoundingClientRect();
    const { width, height } = svg.viewBox.baseVal;
    return [(clientX - box.left) * (width / box.width), (clientY - box.top) * (height / box.height)];
};
// Zoom to `k`, keeping the point under (px, py) where it is.
const zoomTo = (svg, k, px, py) => {
    const v = view(svg);
    const next = Math.min(MAX, Math.max(1, k));
    apply(svg, { k: next, x: px - ((px - v.x) / v.k) * next, y: py - ((py - v.y) / v.k) * next });
};
// Tabbing to a note that is off the zoomed drawing brings it to the middle.
function reveal(svg, id) {
    const v = view(svg);
    if (v.k <= 1.001 || !svg.classList.contains('zoomable'))
        return;
    const pin = svg.querySelector(`.node-group[data-id="${id}"]`);
    if (!pin)
        return;
    const { width, height } = svg.viewBox.baseVal;
    const x = Number(pin.dataset.x) * v.k + v.x, y = Number(pin.dataset.y) * v.k + v.y;
    if (x > 24 && x < width - 24 && y > 24 && y < height - 24)
        return;
    apply(svg, { k: v.k, x: width / 2 - Number(pin.dataset.x) * v.k, y: height / 2 - Number(pin.dataset.y) * v.k });
}
for (const svg of zoomable) {
    // Pinching a trackpad arrives as a wheel event with Ctrl held, in Chrome and Firefox; ⌘ or Ctrl and scroll does the
    // same. A plain scroll is left to the page.
    svg.addEventListener('wheel', (event) => {
        if (!event.ctrlKey && !event.metaKey)
            return;
        event.preventDefault();
        const [px, py] = units(svg, event.clientX, event.clientY);
        zoomTo(svg, view(svg).k * Math.exp(-event.deltaY * 0.01), px, py);
    }, { passive: false });
    // Touch: two fingers pinch; one finger pans once zoomed (at rest it scrolls the page, see touch-action).
    // A mouse drags to pan once zoomed. A drag never opens the note it started on.
    const pointers = new Map();
    let pinch;
    let drag;
    let swallow = false;
    // Safari pinches with its own gesture events, on a trackpad and on touch; touch pinches are handled below.
    let gesture = 1;
    svg.addEventListener('gesturestart', (event) => { event.preventDefault(); gesture = view(svg).k; });
    svg.addEventListener('gesturechange', (event) => {
        event.preventDefault();
        if (pointers.size)
            return;
        const e = event;
        const [px, py] = units(svg, e.clientX, e.clientY);
        zoomTo(svg, gesture * e.scale, px, py);
    });
    svg.addEventListener('pointerdown', (event) => {
        if (event.pointerType === 'mouse' && event.button !== 0)
            return;
        if (!pointers.size)
            swallow = false;
        pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
        const v = view(svg);
        if (pointers.size === 2) {
            const [a, b] = [...pointers.values()];
            pinch = { distance: Math.hypot(a.x - b.x, a.y - b.y) || 1, k: v.k };
            drag = undefined;
        }
        else if (pointers.size === 1)
            drag = { x: event.clientX, y: event.clientY, vx: v.x, vy: v.y, moved: false };
    });
    svg.addEventListener('pointermove', (event) => {
        if (!pointers.has(event.pointerId))
            return;
        pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
        if (pinch && pointers.size >= 2) {
            const [a, b] = [...pointers.values()];
            const [px, py] = units(svg, (a.x + b.x) / 2, (a.y + b.y) / 2);
            zoomTo(svg, pinch.k * (Math.hypot(a.x - b.x, a.y - b.y) / pinch.distance), px, py);
            swallow = true;
            return;
        }
        const v = view(svg);
        if (!drag || v.k <= 1.001)
            return;
        const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
        if (!drag.moved && Math.hypot(dx, dy) < 5)
            return;
        if (!drag.moved) {
            drag.moved = true;
            swallow = true;
            svg.setPointerCapture(event.pointerId);
            svg.classList.add('dragging');
        }
        const scale = svg.viewBox.baseVal.width / svg.getBoundingClientRect().width;
        apply(svg, { k: v.k, x: drag.vx + dx * scale, y: drag.vy + dy * scale });
    });
    const end = (event) => {
        pointers.delete(event.pointerId);
        if (pointers.size < 2)
            pinch = undefined;
        if (!pointers.size) {
            drag = undefined;
            svg.classList.remove('dragging');
        }
    };
    svg.addEventListener('pointerup', end);
    svg.addEventListener('pointercancel', end);
    svg.addEventListener('click', (event) => { if (swallow) {
        event.preventDefault();
        event.stopPropagation();
        swallow = false;
    } }, true);
}
controls?.addEventListener('click', (event) => {
    const button = event.target instanceof Element ? event.target.closest('button[data-zoom]') : null;
    const svg = shown();
    if (!button || !svg)
        return;
    const { width, height } = svg.viewBox.baseVal;
    const { k } = view(svg);
    if (button.dataset.zoom === 'reset')
        apply(svg, { k: 1, x: 0, y: 0 });
    else
        zoomTo(svg, button.dataset.zoom === 'in' ? k * 1.5 : k / 1.5, width / 2, height / 2);
    // A button that just turned itself off hands focus to the one that still works, so the keyboard isn't dropped.
    if (button.disabled)
        controls.querySelector('button:not(:disabled)')?.focus();
});
// The layout (and so the drawing shown) changes with the window: each drawing keeps its own zoom.
addEventListener('resize', syncButtons);
for (const card of cards) {
    const id = svgs[0]?.querySelector(`a[href="${card.getAttribute('href')}"]`)?.getAttribute('data-id') ?? undefined;
    if (!id)
        continue;
    card.addEventListener('pointerenter', (event) => { if (event.pointerType === 'mouse')
        focus(id); });
    card.addEventListener('pointerleave', (event) => { if (event.pointerType === 'mouse')
        settle(); });
    // Tabbing through the links lights each note too; a tap's focus is left alone, as on the graph.
    card.addEventListener('focus', () => { if (card.matches(':focus-visible'))
        focus(id); });
    card.addEventListener('blur', () => settle());
}
