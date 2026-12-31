"use strict";
const lists = [...document.querySelectorAll('.guide')].map((guide) => [...guide.querySelectorAll('a[data-section]')]);
if (lists.length) {
    // Both lists hold the same sections in the same order.
    const headings = lists[0].map((link) => document.getElementById(link.dataset.section));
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
    };
    window.addEventListener('scroll', () => { if (!queued) {
        queued = true;
        requestAnimationFrame(mark);
    } }, { passive: true });
    mark();
    // Choosing a section folds the row up again. That moves the text, so the row closes before the browser jumps.
    for (const link of document.querySelectorAll('.contents a'))
        link.addEventListener('click', () => { link.closest('details').open = false; });
}
