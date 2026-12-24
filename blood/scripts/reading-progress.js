"use strict";
function updateReadingProgress() {
    const progressBar = document.getElementById('reading-progress');
    if (!progressBar)
        return;
    const article = document.querySelector('article');
    if (!article)
        return;
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const articleTop = article.getBoundingClientRect().top + scrollTop;
    const articleHeight = article.offsetHeight;
    const windowHeight = window.innerHeight;
    const scrollableDistance = articleHeight - windowHeight;
    const progress = scrollableDistance <= 0
        ? 100
        : Math.min(100, Math.max(0, ((scrollTop - articleTop) / scrollableDistance) * 100));
    progressBar.style.width = `${progress}%`;
}
let progressScheduled = false;
function scheduleReadingProgress() {
    if (progressScheduled)
        return;
    progressScheduled = true;
    const frame = typeof requestAnimationFrame === 'function'
        ? requestAnimationFrame
        : (callback) => { callback(0); return 0; };
    frame(() => {
        progressScheduled = false;
        updateReadingProgress();
    });
}
window.addEventListener('scroll', scheduleReadingProgress, { passive: true });
window.addEventListener('resize', scheduleReadingProgress, { passive: true });
document.addEventListener('DOMContentLoaded', updateReadingProgress);
