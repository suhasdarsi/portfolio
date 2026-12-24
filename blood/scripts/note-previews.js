"use strict";
const cards = new Map([...document.querySelectorAll('.peek')].map((card) => [card.dataset.peek, card]));
const canHover = window.matchMedia('(hover: hover)');
let open;
let shownAt = 0;
const cardFor = (target) => {
    const link = target instanceof Element ? target.closest('.prose a.wikilink, .graph a, .connected a') : null;
    if (!link)
        return {};
    return { link, card: cards.get((link.getAttribute('href') ?? '').split('#')[0]) };
};
function hide() {
    if (open)
        open.hidden = true;
    open = undefined;
}
// `pointerY` picks the line being pointed at when a link wraps over two lines.
function show(link, card, pointerY) {
    if (open !== card)
        hide();
    card.hidden = false;
    open = card;
    shownAt = performance.now();
    // Below the link when there is room, otherwise above; kept inside the window.
    const gap = 8, edge = 16;
    const lines = [...link.getClientRects()];
    const at = lines.find((line) => pointerY !== undefined && pointerY >= line.top && pointerY <= line.bottom) ?? lines[0] ?? link.getBoundingClientRect();
    const size = card.getBoundingClientRect();
    // A note in the graph: open beside the drawing, level with the note, so the card never covers the graph it explains.
    const drawing = link.closest('svg')?.getBoundingClientRect();
    if (drawing && link.closest('.graph')) {
        const besideLeft = drawing.left - gap - size.width, besideRight = drawing.right + gap;
        const left = besideLeft >= edge ? besideLeft : besideRight + size.width <= window.innerWidth - edge ? besideRight : undefined;
        const node = link.getBoundingClientRect();
        if (left !== undefined) {
            card.style.left = `${left}px`;
            card.style.top = `${Math.min(Math.max(edge, node.top + node.height / 2 - size.height / 2), window.innerHeight - size.height - edge)}px`;
            return;
        }
        // No room either side: below the drawing, or above it, lined up with the note.
        const top = drawing.bottom + gap + size.height <= window.innerHeight - edge ? drawing.bottom + gap : drawing.top - gap - size.height >= edge ? drawing.top - gap - size.height : undefined;
        if (top !== undefined) {
            card.style.left = `${Math.min(Math.max(edge, node.left + node.width / 2 - size.width / 2), window.innerWidth - size.width - edge)}px`;
            card.style.top = `${top}px`;
            return;
        }
        // Nowhere beside the drawing: no preview, rather than one over the graph. The note's name is on the drawing.
        hide();
        return;
    }
    const below = at.bottom + gap + size.height <= window.innerHeight - edge;
    const left = Math.min(Math.max(edge, at.left), window.innerWidth - size.width - edge);
    card.style.left = `${left}px`;
    card.style.top = `${below ? at.bottom + gap : Math.max(edge, at.top - gap - size.height)}px`;
}
if (cards.size) {
    // Pointer events, not mouse events: a tap on a hybrid laptop sends a mouseover too, and must not open a preview.
    document.addEventListener('pointerover', (event) => {
        if (!canHover.matches || event.pointerType !== 'mouse')
            return;
        const { link, card } = cardFor(event.target);
        if (link && card)
            show(link, card, event.clientY);
        else
            hide();
    });
    document.addEventListener('focusin', (event) => {
        const { link, card } = cardFor(event.target);
        if (link && card && link.matches(':focus-visible'))
            show(link, card);
        else
            hide();
    });
    document.addEventListener('keydown', (event) => { if (event.key === 'Escape')
        hide(); });
    // Tabbing to a link scrolls it into view just after the preview opens; that scroll must not close it.
    window.addEventListener('scroll', () => { if (performance.now() - shownAt > 200)
        hide(); }, { passive: true });
    document.documentElement.addEventListener('mouseleave', hide);
    window.addEventListener('blur', hide);
    window.addEventListener('pagehide', hide);
}
