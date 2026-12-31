"use strict";
for (const frame of document.querySelectorAll('.prose .code')) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'copy-code';
    button.setAttribute('aria-live', 'polite');
    button.textContent = 'Copy';
    let timer;
    button.addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(frame.querySelector('code')?.textContent ?? '');
            button.textContent = 'Copied';
        }
        catch {
            button.textContent = 'Copy failed';
        }
        clearTimeout(timer);
        timer = setTimeout(() => { button.textContent = 'Copy'; }, 1600);
    });
    frame.append(button);
}
