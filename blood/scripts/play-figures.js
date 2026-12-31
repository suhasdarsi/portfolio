"use strict";
const PLAY = '<path d="M2 1l9 5-9 5z"/>', STOP = '<path d="M2 2h8v8H2z"/>';
const LENGTH = 9000;
let captions = 0;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
for (const figure of document.querySelectorAll('.prose .fig')) {
    if (!figure.querySelector('animate, animateMotion, .ill-bar, .ill-ring, .ill-dot, .ill-gap'))
        continue;
    const drawings = [...figure.querySelectorAll('svg')];
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'btn play';
    let timer;
    const run = (on) => {
        clearTimeout(timer);
        figure.classList.toggle('playing', on);
        button.innerHTML = `<svg viewBox="0 0 12 12" aria-hidden="true">${on ? STOP : PLAY}</svg>${on ? 'Stop' : 'Play the drawing'}`;
        for (const svg of drawings) {
            if (on) {
                svg.setCurrentTime(0);
                svg.unpauseAnimations();
            }
            else
                svg.pauseAnimations();
        }
        if (on)
            timer = setTimeout(() => run(false), LENGTH);
    };
    button.addEventListener('click', () => run(!figure.classList.contains('playing')));
    reduced.addEventListener('change', () => run(false));
    run(false);
    // Two buttons on a page have the same name, so each is described by its caption, or its drawing's title.
    const caption = figure.querySelector('figcaption, svg > title');
    if (caption) {
        caption.id ||= `drawing-${++captions}`;
        button.setAttribute('aria-describedby', caption.id);
    }
    figure.append(button);
}
