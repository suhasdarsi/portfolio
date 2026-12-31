import { badge, drawWorld, route, world } from './lib/playable.js';
const figure = document.querySelector('.opening[data-play]');
const drawings = figure ? [...figure.querySelectorAll('svg')] : [];
const rest = drawings[0]?.getAttribute('aria-label') ?? '';
const describe = (words) => { for (const svg of drawings)
    svg.setAttribute('aria-label', words); };
const button = (label, look = '') => Object.assign(document.createElement('button'), { type: 'button', className: `btn${look}`, textContent: label });
const status = Object.assign(document.createElement('p'), { className: 'status' });
status.setAttribute('role', 'status');
const controls = (...parts) => {
    const row = Object.assign(document.createElement('div'), { className: 'play-row' });
    row.append(...parts, status);
    figure.querySelector('figcaption').before(row);
};
// Small worlds: move one of two beads round the ring, and cut or tie the hub's threads.
if (figure?.dataset.play === 'world') {
    const { count, from } = world, FAR = 11; // where the drawing has the bead at rest
    const slide = Object.assign(document.createElement('label'), { className: 'slide', textContent: 'Move a bead ' });
    const input = Object.assign(document.createElement('input'), { type: 'range', min: '1', max: String(count - 1), value: String(FAR) });
    slide.append(input);
    const cut = button('Cut the shortcuts');
    let tied = true;
    const steps = (n) => `${n} ${n === 1 ? 'step' : 'steps'}`;
    const far = () => (from + Number(input.value)) % count;
    const say = () => {
        const now = route(from, far(), tied).length - 1, other = route(from, far(), !tied).length - 1;
        status.textContent = `${steps(now)} apart. ${tied
            ? other > now ? `Without the hub it would be ${other}.` : 'The hub saves nothing here.'
            : now > other ? `Through the hub it was ${other}.` : 'The hub saved nothing here.'}`;
        input.setAttribute('aria-valuetext', `${steps(now)} apart`);
        return now;
    };
    const draw = (cutting = false) => {
        for (const svg of drawings) {
            svg.innerHTML = drawWorld(svg.classList.contains('open-tall'), far(), tied);
            if (cutting)
                for (const thread of svg.querySelectorAll('.gone'))
                    thread.classList.add('now');
        }
        const now = say();
        describe(tied && Number(input.value) === FAR ? rest
            : `A ring of twenty beads and a hub${tied ? ' tied to five of them' : ' with its threads cut'}. The two marked beads are ${steps(now)} apart.`);
    };
    input.addEventListener('input', () => draw());
    cut.addEventListener('click', () => {
        tied = !tied;
        cut.textContent = tied ? 'Cut the shortcuts' : 'Tie them back';
        draw(!tied);
    });
    say();
    controls(slide, cut);
    // A browser can bring back the slider's last place when the page is opened again.
    if (Number(input.value) !== FAR)
        draw();
}
// The badge: cut six credentials one at a time, with the button or by clicking one.
if (figure?.dataset.play === 'badge') {
    const revoke = button('Revoke one', ' dark'), again = button('Start again');
    const gone = new Set();
    const paint = (cut) => {
        for (const credential of figure.querySelectorAll('.cred')) {
            const i = Number(credential.dataset.cred), off = gone.has(i);
            const [name, state] = credential.querySelectorAll('text');
            credential.querySelector('line').setAttribute('class', off ? `gone${i === cut ? ' now' : ''}` : 'bad');
            credential.querySelector('.n').setAttribute('class', `n ${off ? 'off' : 'bad'}`);
            name.setAttribute('class', off ? 'm' : '');
            if (state) {
                state.setAttribute('class', off ? 'e m' : 'e w');
                state.textContent = off ? 'revoked' : 'still works';
            }
        }
        const left = badge.length - gone.size, works = `still ${left === 1 ? 'works' : 'work'}`;
        status.textContent = left ? `${left} of ${badge.length} ${works}.` : 'All six revoked, each on its own. Now test that they fail.';
        describe(gone.size ? `A deleted agent and the six credentials it held. ${left ? `${left} ${works}.` : 'All are revoked.'}` : rest);
        revoke.disabled = !left;
        again.disabled = !gone.size;
    };
    const cut = (i) => {
        if (i < 0 || gone.has(i))
            return;
        // The last cut turns the button off, so focus goes on to the one that still works.
        const move = document.activeElement === revoke && gone.size === badge.length - 1;
        gone.add(i);
        paint(i);
        if (move)
            again.focus();
    };
    revoke.addEventListener('click', () => { revoke.focus(); cut(badge.findIndex((_, i) => !gone.has(i))); });
    again.addEventListener('click', () => { gone.clear(); paint(); revoke.focus(); });
    figure.classList.add('live');
    for (const credential of figure.querySelectorAll('.cred'))
        credential.addEventListener('click', () => cut(Number(credential.dataset.cred)));
    paint();
    controls(revoke, again);
}
