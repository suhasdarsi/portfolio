"use strict";
const links = [...document.querySelectorAll('.guide a[data-section]')];
const headings = links.map((link) => document.getElementById(link.dataset.section));
if (links.length) {
    let queued = false;
    const mark = () => {
        queued = false;
        // The section being read is the last one whose heading has passed the top third of the window.
        const line = window.innerHeight / 3;
        let current = -1;
        headings.forEach((heading, i) => { if (heading && heading.getBoundingClientRect().top <= line)
            current = i; });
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
}
