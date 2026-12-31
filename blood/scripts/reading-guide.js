"use strict";
const lists = [...document.querySelectorAll('.guide')].map((guide) => [...guide.querySelectorAll('a[data-section]')]);
if (lists.length) {
    // Both lists hold the same sections in the same order.
    const headings = lists[0].map((link) => document.getElementById(link.dataset.section));
    const now = document.querySelector('.contents .now');
    let queued = false;
    const mark = () => {
        queued = false;
        // The section being read is the last one whose heading has passed the top third of the window.
        const line = window.innerHeight / 3;
        let current = -1;
        headings.forEach((heading, i) => { if (heading && heading.getBoundingClientRect().top <= line)
            current = i; });
        for (const links of lists)
            links.forEach((link, i) => {
                link.classList.toggle('on', i === current);
                link.classList.toggle('past', i < current);
                if (i === current)
                    link.setAttribute('aria-current', 'true');
                else
                    link.removeAttribute('aria-current');
            });
        if (now)
            now.textContent = lists[0][current]?.textContent.trim() ?? '';
    };
    window.addEventListener('scroll', () => { if (!queued) {
        queued = true;
        requestAnimationFrame(mark);
    } }, { passive: true });
    mark();
    // Choosing a section folds the row up again. That moves the text, so the row closes before the browser jumps.
    for (const link of document.querySelectorAll('.contents a'))
        link.addEventListener('click', () => { link.closest('details').open = false; });
    // Escape puts the names away without moving the pointer or the focus; leaving the beads lets them open again.
    const thread = document.querySelector('.thread');
    const row = document.querySelector('details.contents');
    window.addEventListener('keydown', (event) => {
        if (event.key !== 'Escape')
            return;
        if (thread?.matches(':hover, :focus-within'))
            thread.classList.add('shut');
        if (row?.open) {
            row.open = false;
            row.querySelector('summary').focus();
        }
    });
    for (const type of ['pointerleave', 'focusout'])
        thread?.addEventListener(type, () => thread.classList.remove('shut'));
}
