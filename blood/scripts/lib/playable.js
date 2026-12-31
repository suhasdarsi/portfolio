const n1 = (v) => Math.round(v * 10) / 10;
export const dot = (x, y, r = 9, cls = '') => `<circle class="n${cls && ` ${cls}`}" cx="${n1(x)}" cy="${n1(y)}" r="${r}"/>`;
export const line = (x1, y1, x2, y2, cls = '') => `<line${cls && ` class="${cls}"`} x1="${n1(x1)}" y1="${n1(y1)}" x2="${n1(x2)}" y2="${n1(y2)}"/>`;
/** Text; several lines when `words` is a list. `cls`: c = centred, e = right-aligned, m = muted, w = failure, h = strong. */
export const text = (x, y, words, cls = '') => [words].flat().map((w, i) => `<text${cls && ` class="${cls}"`} x="${x}" y="${y + i * 21}">${w}</text>`).join('');
export const ring = (cx, cy, rx, ry, count, turn = 0) => Array.from({ length: count }, (_, i) => { const a = turn + (i / count) * Math.PI * 2; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
export const each = (list, draw) => list.map(draw).join('');
// ---- Small worlds: a ring of 20, and one hub tied to five of them. PlayOpening.astro draws it again when the reader moves the far bead.
export const world = { count: 20, ties: [1, 5, 8, 12, 17], from: 13 };
/** The shortest route between two beads on the ring. The hub is number `count`. */
export function route(from, to, tied) {
    const { count, ties } = world;
    const next = (i) => i === count ? ties : [(i + 1) % count, (i + count - 1) % count, ...(tied && ties.includes(i) ? [count] : [])];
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
    for (let at = to; at !== -1; at = seen.get(at))
        steps.unshift(at);
    return steps;
}
export function drawWorld(tall, to = 4, tied = true) {
    const { count, ties, from } = world;
    const [cx, cy, rx, ry] = tall ? [144, 165, 122, 142] : [340, 180, 300, 146];
    const p = [...ring(cx, cy, rx, ry, count, -Math.PI / 2), [cx, cy]], steps = route(from, to, tied);
    const lit = new Set(steps.slice(1).map((b, i) => [steps[i], b].sort((x, y) => x - y).join()));
    const link = (a, b, off = false) => line(...p[a], ...p[b], off ? 'gone' : lit.has([a, b].sort((x, y) => x - y).join()) ? 'lit' : '');
    return each(p.slice(0, count), (_, i) => link(i, (i + 1) % count)) + each(ties, (i) => link(i, count, !tied))
        + each(p.slice(0, count), (q, i) => i === from || i === to ? dot(...q, tall ? 11 : 13, 'end') : dot(...q, tall ? 6 : 8, steps.includes(i) ? '' : 'quiet'))
        + dot(cx, cy, tall ? 19 : 24, `hub${tied ? '' : ' off'}`);
}
// ---- The badge: an agent already deleted, and six credentials that still work. PlayOpening.astro cuts them one at a time.
export const badge = ['API key', 'API key', 'API key', 'OAuth grant', 'OAuth grant', 'Cached session'];
export function drawBadge(tall) {
    const [ax, ay, cx, top, step] = tall ? [52, 165, 150, 30, 54] : [130, 180, 400, 40, 56];
    return each(badge, (name, i) => {
        const y = top + i * step;
        return `<g class="cred" data-cred="${i}">` + line(ax, ay, cx, y, 'bad') + dot(cx, y, 10, 'bad') + text(cx + 22, y + 6, name)
            + (tall ? '' : text(660, y + 6, 'still works', 'e w')) + '</g>';
    }) + dot(ax, ay, tall ? 22 : 30, 'off') + (tall ? text(8, 240, ['The agent,', 'deleted'], 'm') : text(ax, 240, ['The agent,', 'deleted'], 'c m'));
}
