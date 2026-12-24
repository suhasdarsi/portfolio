"use strict";
document.querySelectorAll('[data-copy-email]').forEach((button) => {
    const address = button.dataset.copyEmail ?? '';
    const copied = button.querySelector('.copied');
    let timer;
    button.addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(address);
        }
        catch {
            window.location.href = `mailto:${address}`;
            return;
        }
        copied.hidden = false;
        clearTimeout(timer);
        timer = setTimeout(() => {
            copied.hidden = true;
        }, 1600);
    });
});
