// Prototype behaviour. NEW marks what the site does not have yet; the rest copies what it does today.
import { badge, drawWorld, route, world } from './openings.mjs';
const html = document.documentElement, all = (s, r = document) => [...r.querySelectorAll(s)];

for (const b of all('[data-theme-toggle]')) b.addEventListener('click', () => { const dark = html.classList.toggle('dark'); try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch { /* this page only */ } });
for (const b of all('[data-copy-email]')) b.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(b.dataset.copyEmail); } catch { location.href = `mailto:${b.dataset.copyEmail}`; return; }
  const note = b.querySelector('.copied'); note.hidden = false; setTimeout(() => { note.hidden = true; }, 1600);
});
for (const b of all('.copy-code')) b.addEventListener('click', async () => { try { await navigator.clipboard.writeText(b.parentElement.querySelector('pre').innerText); b.textContent = 'Copied'; } catch { b.textContent = 'Copy failed'; } setTimeout(() => { b.textContent = 'Copy'; }, 1600); });

// Contents: the same marking as today, for both lists. NEW: the row on phones also names the section being read.
const guides = all('.guide').map((g) => all('a[data-section]', g));
if (guides.length) {
  const heads = guides[0].map((a) => document.getElementById(a.dataset.section)), now = document.querySelector('.contents .now');
  let queued = false;
  const mark = () => {
    queued = false;
    let at = -1; heads.forEach((h, i) => { if (h && h.getBoundingClientRect().top <= innerHeight / 3) at = i; });
    for (const links of guides) links.forEach((a, i) => { a.classList.toggle('on', i === at); a.classList.toggle('past', i < at); if (i === at) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    if (now) now.textContent = at < 0 ? '' : guides[0][at].textContent.trim();
  };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(mark); } }, { passive: true }); mark();
  for (const a of all('.contents a')) a.addEventListener('click', () => { a.closest('details').open = false; });
  // NEW: Escape closes the names without moving the pointer or the focus.
  const thread = document.querySelector('.thread');
  addEventListener('keydown', (e) => { if (e.key !== 'Escape') return; thread?.classList.add('shut'); const row = document.querySelector('.contents[open]'); if (row) { row.open = false; row.querySelector('summary').focus(); } });
  for (const type of ['pointerleave', 'focusout']) thread?.addEventListener(type, () => thread.classList.remove('shut'));
}

// NEW: the two opening drawings a reader can play with. Nothing changes until a control is used.
const el = (markup) => { const t = document.createElement('template'); t.innerHTML = markup.trim(); return t.content.firstElementChild; };
const figure = document.querySelector('.opening[data-play]'), drawings = figure ? all('svg', figure) : [];
const row = (...parts) => { const r = el('<div class="play-row"></div>'); r.append(...parts); figure.insertBefore(r, figure.querySelector('figcaption')); };
const status = el('<p class="status" role="status"></p>');
const steps = (n) => `${n} ${n === 1 ? 'step' : 'steps'}`;

if (figure?.dataset.play === 'world') {
  const { count, from } = world, slide = el(`<label class="slide">Move a bead <input type="range" min="1" max="${count - 1}" value="11"></label>`), input = slide.firstElementChild;
  const button = el('<button type="button" class="btn">Cut the shortcuts</button>');
  let tied = true;
  const draw = (cutting) => {
    const to = (from + Number(input.value)) % count;
    drawings.forEach((svg) => { svg.innerHTML = drawWorld(svg.classList.contains('open-tall'), to, tied); if (cutting) all('.gone', svg).forEach((l) => l.classList.add('now')); });
    const n = route(from, to, tied).length - 1, other = route(from, to, !tied).length - 1;
    const words = tied ? `${steps(n)} apart.${other > n ? ` Without the hub it would be ${other}.` : ' The hub saves nothing here.'}` : `${steps(n)} apart.${n > other ? ` Through the hub it was ${other}.` : ' The hub saved nothing here.'}`;
    status.textContent = words;
    input.setAttribute('aria-valuetext', `${steps(n)} apart`);
    const label = `A ring of twenty beads and a hub${tied ? ' tied to five of them' : ' with its threads cut'}. The two marked beads are ${steps(n)} apart.`;
    drawings.forEach((svg) => svg.setAttribute('aria-label', label));
  };
  input.addEventListener('input', () => draw(false));
  button.addEventListener('click', () => { tied = !tied; button.textContent = tied ? 'Cut the shortcuts' : 'Tie them back'; draw(!tied); });
  row(slide, button, status); draw(false);
}

if (figure?.dataset.play === 'badge') {
  const button = el('<button type="button" class="btn dark">Revoke one</button>'), again = el('<button type="button" class="btn">Start again</button>');
  let gone = new Set();
  const paint = (cut) => {
    for (const svg of drawings) for (const g of all('.cred', svg)) {
      const i = Number(g.dataset.cred), off = gone.has(i), [name, state] = all('text', g), thread = g.querySelector('line'), bead = g.querySelector('.n');
      thread.setAttribute('class', off ? `gone${i === cut ? ' now' : ''}` : 'bad'); bead.setAttribute('class', `n ${off ? 'off' : 'bad'}`);
      name.setAttribute('class', off ? 'm' : ''); if (state) { state.setAttribute('class', off ? 'e m' : 'e w'); state.textContent = off ? 'revoked' : 'still works'; }
    }
    const left = badge.length - gone.size;
    status.textContent = left ? `${left} of ${badge.length} still ${left === 1 ? 'works' : 'work'}.` : 'All six revoked, each on its own. Now test that they fail.';
    drawings.forEach((svg) => svg.setAttribute('aria-label', `A deleted agent and the six credentials it held. ${left ? `${left} still ${left === 1 ? 'works' : 'work'}.` : 'All are revoked.'}`));
    button.disabled = !left; again.disabled = left === badge.length;
  };
  const cut = (i) => { if (!gone.has(i)) { gone.add(i); paint(i); } };
  button.addEventListener('click', () => { cut(badge.findIndex((_, i) => !gone.has(i))); if (button.disabled) again.focus(); });
  again.addEventListener('click', () => { gone = new Set(); paint(); button.focus(); });
  // A credential can also be clicked. The button does the same, so nothing depends on it.
  for (const g of all('.cred', figure)) { g.style.cursor = 'pointer'; g.addEventListener('click', () => cut(Number(g.dataset.cred))); }
  row(button, again, status); paint();
}

// NEW, on the notes list: the side shows the drawing of the note being pointed at or tabbed to, and keeps the last one.
const sheets = new Map(all('.sheet > div').map((s) => [s.dataset.for, s]));
if (sheets.size) {
  const show = (id) => { for (const [key, s] of sheets) s.hidden = key !== id; };
  for (const item of all('[data-note-id]')) { item.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') show(item.dataset.noteId); }); item.addEventListener('focusin', () => show(item.dataset.noteId)); }
  // Without a mouse there is nothing to point with, so the net comes first; so it does from a note's "See every note as a net".
  if (location.hash === '#net' || matchMedia('(hover: none)').matches) document.querySelector('[value="net"]').checked = true;
}

// Figures in the text: as today.
for (const fig of all('.prose .fig')) {
  if (!fig.querySelector('animate, animateMotion, .ill-bar, .ill-ring, .ill-dot, .ill-gap')) continue;
  const svgs = all('svg', fig), button = el('<button type="button" class="btn play"></button>'); let timer;
  const run = (on) => { clearTimeout(timer); fig.classList.toggle('playing', on); button.innerHTML = `<svg viewBox="0 0 12 12" aria-hidden="true">${on ? '<path d="M2 2h8v8H2z"/>' : '<path d="M2 1l9 5-9 5z"/>'}</svg>${on ? 'Stop' : 'Play the drawing'}`; for (const s of svgs) { if (on) { s.setCurrentTime(0); s.unpauseAnimations(); } else s.pauseAnimations(); } if (on) timer = setTimeout(() => run(false), 9000); };
  button.addEventListener('click', () => run(!fig.classList.contains('playing'))); run(false); fig.append(button);
}
