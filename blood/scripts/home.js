// The home page's behaviour: the net moves, the letter's lines sag with it, links show previews, and "the internet" opens
// on pointing as well as by pressing. The page is complete without any of this.
//
// The net's states: opening (once per load) → loose ⇄ tied. Going from one to the next is a sequence of waits, and the
// button is unavailable until the net is still again. A sequence always runs to its end: when the page is hidden, the
// layout changes or reduced motion is switched on, `finish` cuts its waits short and the net goes straight to rest.
import { catchNet, cutHub, makeNet, settleNet, STILL, stepNet, tieHub } from './lib/net.js';
const all = (selector, root = document) => [...root.querySelectorAll(selector)];
const one = (selector, root = document) => root.querySelector(selector);
const { body } = document;
const letter = one('.letter');
const links = all('a.l', letter);
const button = one('[data-hub-toggle]');
const status = one('[data-net-status]');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const phone = matchMedia('(max-width: 760px)');
// ---- The letter's words -------------------------------------------------------------------------------------------
// Each word gets its own span, so lines can sag. The layout does not change.
const words = [];
function split(parent) {
    for (const child of [...parent.childNodes]) {
        if (child instanceof Text) {
            const parts = child.data.split(/([ \n]+)/).map((part) => {
                if (!part.trim())
                    return part;
                const word = document.createElement('span');
                word.className = 'w';
                word.textContent = part;
                words.push(word);
                return word;
            });
            child.replaceWith(...parts);
        }
        else if (child instanceof SVGElement) {
            child.classList.add('w');
            words.push(child);
        }
        else if (child instanceof Element && !child.matches('[popover]'))
            split(child);
    }
}
split(letter);
// Lines of text sag like slack thread, deepest in the middle, then pull tight.
function sag() {
    const box = letter.getBoundingClientRect();
    const places = words.map((word) => word.getBoundingClientRect());
    letter.classList.add('sag');
    words.forEach((word, i) => {
        const across = Math.min(1, Math.max(0, (places[i].left + places[i].width / 2 - box.left) / box.width));
        word.style.transitionDelay = `${Math.abs(across - 0.5) * 160}ms`;
        word.style.top = `${(4 * across * (1 - across) * (word.closest('.l') ? 15 : 10)).toFixed(1)}px`;
    });
}
function straighten() {
    letter.classList.remove('sag');
    for (const word of words)
        word.style.top = '';
}
const views = all('.net').map((svg) => ({
    svg,
    net: makeNet(svg.dataset.net),
    lines: all('line', svg),
    beads: all('.bead', svg),
}));
const shown = () => views.find(({ svg }) => svg.dataset.net === (phone.matches ? 'phone' : 'wide'));
const each = (change) => views.forEach(({ net }) => change(net));
function draw({ net, lines, beads }) {
    net.threads.forEach(({ a, b, on }, i) => {
        const line = lines[i];
        line.classList.toggle('gone', !on);
        line.setAttribute('x1', a.x.toFixed(1));
        line.setAttribute('y1', a.y.toFixed(1));
        line.setAttribute('x2', b.x.toFixed(1));
        line.setAttribute('y2', b.y.toFixed(1));
    });
    for (const el of beads) {
        const { x, y } = net.beads.get(el.dataset.bead);
        el.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
    }
}
const settle = (view) => { settleNet(view.net); draw(view); };
const STEP = 1000 / 120;
let frame = 0, last = 0, owed = 0, calm = 0;
let whenStill;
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
    if (!frame)
        whenStill?.();
}
function wake() {
    calm = 0;
    if (frame)
        return;
    last = performance.now();
    owed = 0;
    frame = requestAnimationFrame(tick);
}
// Waits inside a sequence. `finish` ends the current one early and makes the rest of them pass at once.
let hurry = false;
let endWait;
function wait(ms, start) {
    if (hurry || reduced.matches)
        return Promise.resolve();
    return new Promise((resolve) => {
        const done = () => { clearTimeout(timer); endWait = whenStill = undefined; resolve(); };
        const timer = setTimeout(done, ms);
        endWait = done;
        start?.(done);
    });
}
/** Until the net is still. The limit is for a visitor who keeps hold of a bead meanwhile. */
const stillness = () => wait(4000, (done) => { whenStill = done; wake(); });
let busy = false;
let loose = true;
const label = () => { button.textContent = loose ? 'Tie the hub back' : 'Cut the hub loose'; };
const say = (text) => { status.textContent = text; status.style.visibility = ''; };
/** Runs one sequence with the button unavailable, and leaves both drawings at rest. */
async function sequence(steps) {
    busy = true;
    button.setAttribute('aria-disabled', 'true');
    await steps();
    // The drawing for the other layout has not been stepped; a bead in use is left to the visitor.
    for (const view of views)
        if (!view.net.held && !view.net.lift)
            settle(view);
    hurry = busy = false;
    button.setAttribute('aria-disabled', 'false');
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
    say('The hub came loose. Its neighbours hold every link.');
}
async function tie() {
    loose = false;
    label();
    each(tieHub);
    await stillness();
    say('The hub is back and holds the middle again.');
}
// Threads draw, the hub drops, the text sags, the neighbours catch it. Once per load, and not announced.
async function opening() {
    if (reduced.matches) {
        await cut();
        return;
    }
    status.style.visibility = 'hidden';
    loose = false;
    label();
    each((net) => { for (let i = 0; i < 400; i++)
        stepNet(net); });
    for (const view of views) {
        draw(view);
        view.lines.forEach((line, i) => { line.classList.add('draw'); line.style.animationDelay = `${i * 28}ms`; });
        view.beads.forEach((bead, i) => { bead.classList.add('pop'); one('.in', bead).style.animationDelay = `${200 + i * 70}ms`; });
    }
    await wait(1750);
    for (const { lines, beads } of views) {
        for (const line of lines) {
            line.classList.remove('draw');
            line.style.animationDelay = '';
        }
        for (const bead of beads) {
            bead.classList.remove('pop');
            one('.in', bead).style.animationDelay = '';
        }
    }
    await cut();
}
button.addEventListener('click', () => {
    if (busy)
        return;
    status.setAttribute('aria-live', 'polite'); // from here on the visitor is asking
    void sequence(loose ? tie : cut);
});
function release(view) {
    view.net.held = undefined;
    for (const bead of view.beads)
        bead.classList.remove('held');
}
function finish() {
    closePreview();
    closeRow();
    views.forEach(release);
    if (busy) {
        hurry = true;
        endWait?.();
    }
    else
        views.forEach(settle);
}
document.addEventListener('visibilitychange', () => { if (document.hidden)
    finish(); });
phone.addEventListener('change', finish);
reduced.addEventListener('change', () => { if (reduced.matches)
    finish(); });
// Pull any bead with a finger or mouse; let go and the net springs back. A swipe up or down that starts on a bead still
// scrolls the page (touch-action in the styles), and the browser then takes the bead out of the finger's hold.
for (const view of views) {
    for (const el of view.beads) {
        let pointer;
        el.addEventListener('pointerdown', (event) => {
            if (reduced.matches || event.button !== 0 || view.net.held)
                return;
            event.preventDefault();
            el.setPointerCapture(event.pointerId);
            pointer = event.pointerId;
            view.net.held = view.net.beads.get(el.dataset.bead);
            el.classList.add('held');
            wake();
        });
        el.addEventListener('pointermove', (event) => {
            const bead = view.net.held;
            if (!bead || event.pointerId !== pointer || !el.classList.contains('held'))
                return;
            const to = new DOMPoint(event.clientX, event.clientY).matrixTransform(view.svg.getScreenCTM().inverse());
            const near = (distance) => Math.max(-26, Math.min(26, distance));
            bead.px = bead.x;
            bead.py = bead.y;
            bead.x += near(to.x - bead.x);
            bead.y += near(to.y - bead.y);
            wake();
        });
        // Comes after a release, a cancelled touch, or anything else that ends the hold.
        el.addEventListener('lostpointercapture', (event) => {
            if (event.pointerId !== pointer)
                return;
            pointer = undefined;
            if (!el.classList.contains('held'))
                return;
            release(view);
            wake();
        });
    }
}
// ---- Link previews ------------------------------------------------------------------------------------------------
// Mouse and keyboard only: a tap on a phone just opens the link.
const preview = one('#preview');
const mouse = matchMedia('(hover: hover) and (pointer: fine)');
const WIDTH = 264;
let current;
let closing;
// The link's bead lifts and grows while the link is pointed at.
function point(key) {
    for (const { net, beads } of views) {
        for (const bead of beads)
            bead.classList.toggle('on', Boolean(key) && bead.dataset.link === key);
        const id = beads.find((bead) => key && bead.dataset.link === key)?.dataset.bead;
        const bead = id && !reduced.matches ? net.beads.get(id) : undefined;
        net.lift = bead && { bead, y: bead.y - 30 };
    }
    if (!reduced.matches)
        wake();
}
function openPreview(link) {
    clearTimeout(closing);
    if (current === link)
        return;
    closePreview();
    closeRow();
    current = link;
    body.classList.add('pointing');
    link.classList.add('on');
    point(link.dataset.link);
    if (innerWidth < 560)
        return;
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
    if (!current)
        return;
    current.classList.remove('on');
    current = undefined;
    body.classList.remove('pointing');
    preview.hidden = true;
    point(undefined);
}
const closeSoon = () => { clearTimeout(closing); closing = setTimeout(closePreview, 140); };
for (const link of links) {
    link.addEventListener('pointerenter', (event) => { if (event.pointerType === 'mouse' && mouse.matches)
        openPreview(link); });
    link.addEventListener('pointerleave', closeSoon);
    link.addEventListener('focus', () => { if (link.matches(':focus-visible'))
        openPreview(link); });
    link.addEventListener('blur', closeSoon);
}
preview.addEventListener('pointerenter', () => clearTimeout(closing));
preview.addEventListener('pointerleave', closeSoon);
document.addEventListener('keydown', (event) => { if (event.key === 'Escape')
    closePreview(); });
addEventListener('resize', closePreview);
addEventListener('pagehide', closePreview);
// ---- The internet ---------------------------------------------------------------------------------------------------
// One phrase that opens two profiles. It is a native popover, so pressing it, Escape and a press elsewhere work without
// this script. Here: opening on pointing, the row's place under the phrase, the net's answer, and closing when the
// keyboard moves past the second profile. In a browser without popovers both links stand in the sentence instead.
const phrase = one('[data-link="internet"]', letter);
const row = one('#profiles');
const canOpen = typeof row.showPopover === 'function';
/** Opened by pointing, so leaving closes it. A press keeps it open. */
let byMouse = false;
let rowClosing;
const rowOpen = () => canOpen && row.matches(':popover-open');
function closeRow() {
    clearTimeout(rowClosing);
    if (rowOpen())
        row.hidePopover();
}
const closeRowSoon = () => { clearTimeout(rowClosing); if (byMouse)
    rowClosing = setTimeout(closeRow, 140); };
// Under the phrase, where the letter ends and no text is covered; above it when there is no room below.
function placeRow() {
    const at = phrase.getBoundingClientRect(), width = row.offsetWidth, height = row.offsetHeight;
    const above = at.bottom + height > innerHeight - 8 && at.top - height > 8;
    row.classList.toggle('above', above);
    row.style.left = `${Math.max(8, Math.min(document.documentElement.clientWidth - width - 8, at.left + at.width / 2 - width / 2))}px`;
    row.style.top = `${above ? at.top - height : at.bottom}px`;
}
if (canOpen) {
    // Before the first paint of the open row, so it never shows in the wrong place.
    row.addEventListener('beforetoggle', (event) => {
        if (event.newState === 'open') {
            closePreview();
            requestAnimationFrame(() => { if (rowOpen())
                placeRow(); });
        }
    });
    row.addEventListener('toggle', (event) => {
        const open = event.newState === 'open';
        if (open)
            placeRow();
        else
            byMouse = false;
        phrase.classList.toggle('on', open);
        body.classList.toggle('pointing', open || Boolean(current));
        if (open || !current)
            point(open ? 'internet' : undefined);
    });
    phrase.addEventListener('pointerenter', (event) => {
        if (event.pointerType !== 'mouse' || !mouse.matches)
            return;
        clearTimeout(rowClosing);
        if (!rowOpen()) {
            byMouse = true;
            row.showPopover();
        }
    });
    phrase.addEventListener('pointerleave', closeRowSoon);
    row.addEventListener('pointerenter', () => clearTimeout(rowClosing));
    row.addEventListener('pointerleave', closeRowSoon);
    // The first press after pointing keeps the row; without this it would close what pointing had just opened.
    phrase.addEventListener('click', (event) => { if (byMouse && rowOpen()) {
        event.preventDefault();
        byMouse = false;
    } });
    for (const el of [phrase, row])
        el.addEventListener('focusout', (event) => {
            const to = event.relatedTarget;
            if (to instanceof Node && !row.contains(to) && !phrase.contains(to))
                closeRow();
        });
    const follow = () => { if (rowOpen())
        placeRow(); };
    addEventListener('scroll', follow, { passive: true });
    addEventListener('resize', follow);
    addEventListener('pagehide', closeRow);
}
// ---- Start --------------------------------------------------------------------------------------------------------
async function start() {
    // A page opened in a background tab waits to be looked at.
    if (document.hidden)
        await new Promise((resolve) => document.addEventListener('visibilitychange', resolve, { once: true }));
    const opened = sequence(opening);
    // The net has been hidden until now, so its still drawing doesn't flash before the opening.
    document.documentElement.classList.add('net-on');
    await opened;
}
void start();
