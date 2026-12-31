// Shared behaviour for the prototypes. On the real site most of this already exists; what is new is marked NEW.
(() => {
  const html = document.documentElement, all = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  // Light and dark
  const label = () => all('[data-theme-toggle][aria-label]').forEach((b) => b.setAttribute('aria-label', html.classList.contains('dark') ? 'Switch to light mode' : 'Switch to dark mode'));
  for (const button of all('[data-theme-toggle]')) button.addEventListener('click', () => {
    const dark = html.classList.toggle('dark');
    try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch { /* this page only */ }
    label();
  });
  label();

  // Copy the address, or a block of code
  const copyText = async (text) => { try { await navigator.clipboard.writeText(text); return true; } catch { return false; } };
  for (const button of all('[data-copy-email]')) button.addEventListener('click', async () => {
    if (!await copyText(button.dataset.copyEmail)) { location.href = `mailto:${button.dataset.copyEmail}`; return; }
    const note = button.querySelector('.copied'); note.hidden = false; setTimeout(() => { note.hidden = true; }, 1600);
  });
  for (const button of all('.copy-code')) button.addEventListener('click', async () => {
    button.textContent = await copyText(button.parentElement.querySelector('pre').innerText) ? 'Copied' : 'Copy failed';
    setTimeout(() => { button.textContent = 'Copy'; }, 1600);
  });

  // The section being read. The beads change in place; nothing slides. The same list is in the rail and, NEW, in "On this page" on phones.
  const guides = all('.guide').map((guide) => all('a', guide));
  if (guides.length) {
    const heads = guides[0].map((a) => document.getElementById(a.dataset.section));
    const mark = () => {
      let now = -1;
      heads.forEach((h, i) => { if (h && h.getBoundingClientRect().top <= 140) now = i; });
      for (const links of guides) links.forEach((a, i) => { a.classList.toggle('on', i === now); a.classList.toggle('past', i < now); if (i === now) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    };
    addEventListener('scroll', mark, { passive: true }); mark();
    for (const a of all('.contents a')) a.addEventListener('click', () => { a.closest('details').open = false; });
  }

  // NEW: figures rest finished. Play runs the drawing for up to 9 seconds, then it rests again.
  for (const svg of all('.fig svg')) {
    if (!svg.querySelector('animate, animateMotion, .ill-bar, .ill-ring, .ill-dot, .ill-gap')) continue;
    svg.pauseAnimations?.();
    const fig = svg.closest('.fig');
    if (fig.querySelector('.play')) continue;
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'btn play';
    const icon = { play: '<path d="M2 1l9 5-9 5z"/>', stop: '<path d="M2 2h8v8H2z"/>' };
    const set = (on) => {
      button.innerHTML = `<svg viewBox="0 0 12 12" aria-hidden="true">${on ? icon.stop : icon.play}</svg>${on ? 'Stop' : 'Play the drawing'}`;
      fig.classList.toggle('playing', on);
      for (const s of all('svg:not(.play svg)', fig)) { if (on) { s.setCurrentTime?.(0); s.unpauseAnimations?.(); } else s.pauseAnimations?.(); }
    };
    let timer;
    button.addEventListener('click', () => { const on = !fig.classList.contains('playing'); clearTimeout(timer); set(on); if (on) timer = setTimeout(() => set(false), 9000); });
    reduced.addEventListener('change', () => { clearTimeout(timer); set(false); });
    set(false);
    fig.append(button);
  }
})();
