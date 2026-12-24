"use strict";
function initCopyButtons() {
    const codeBlocks = document.querySelectorAll('.prose pre');
    codeBlocks.forEach((pre) => {
        if (pre.querySelector('.copy-code-button'))
            return;
        const code = pre.querySelector('code');
        const langClass = code?.className || '';
        const lang = langClass.replace(/^language-/, '');
        if (lang) {
            const label = document.createElement('span');
            label.className = 'copy-code-lang';
            label.textContent = lang;
            pre.prepend(label);
        }
        const button = document.createElement('button');
        button.className = 'copy-code-button';
        button.setAttribute('aria-label', 'Copy code to clipboard');
        button.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <rect width="14" height="14" x="8" y="8" rx="2" ry="2"/>
        <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>
      </svg>
      <span class="copy-code-tooltip">Copy</span>
    `;
        const showToast = (message) => {
            const toast = document.getElementById('copy-toast');
            if (!toast)
                return;
            toast.textContent = message;
            toast.classList.add('show');
            setTimeout(() => {
                toast.classList.remove('show');
                toast.textContent = '';
            }, 2000);
        };
        const flashTooltip = (message) => {
            const tooltip = button.querySelector('.copy-code-tooltip');
            if (!tooltip)
                return;
            tooltip.textContent = message;
            setTimeout(() => {
                tooltip.textContent = 'Copy';
            }, 2000);
        };
        button.addEventListener('click', async () => {
            const code = pre.querySelector('code');
            if (!code)
                return;
            try {
                await navigator.clipboard.writeText(code.textContent || '');
                button.classList.add('copied');
                flashTooltip('Copied!');
                showToast('Copied!');
                setTimeout(() => button.classList.remove('copied'), 2000);
            }
            catch {
                flashTooltip('Copy failed');
                showToast('Copy failed');
            }
        });
        pre.style.position = 'relative';
        pre.appendChild(button);
    });
}
document.addEventListener('DOMContentLoaded', initCopyButtons);
