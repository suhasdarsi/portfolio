"use strict";
const button = document.querySelector('#copy-note-link');
const status = document.getElementById('copy-link-status');
const label = button?.querySelector('span');
let timer;
button?.addEventListener('click', async () => {
    try {
        await navigator.clipboard.writeText(button.dataset.url ?? location.href);
        if (status)
            status.textContent = 'Link copied.';
        if (label) {
            label.textContent = 'Link copied';
            label.classList.add('copied');
            clearTimeout(timer);
            timer = setTimeout(() => {
                label.textContent = 'Copy link';
                label.classList.remove('copied');
            }, 1600);
        }
    }
    catch {
        if (status)
            status.textContent = 'Copy the address from your browser instead.';
    }
});
