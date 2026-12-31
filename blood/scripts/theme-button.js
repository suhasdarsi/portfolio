const html = document.documentElement;
const label = () => (html.classList.contains('dark') ? 'Switch to light mode' : 'Switch to dark mode');
document.querySelectorAll('[data-theme-toggle]').forEach((button) => {
    // The switch in words has no label: its words are its name.
    if (button.hasAttribute('aria-label')) button.setAttribute('aria-label', label());
    button.addEventListener('click', () => {
        const next = html.classList.contains('dark') ? 'light' : 'dark';
        try {
            localStorage.setItem('theme', next);
        }
        catch { /* The theme still applies for this page. */ }
        html.classList.toggle('dark', next === 'dark');
        document.querySelectorAll('[data-theme-toggle][aria-label]').forEach((b) => b.setAttribute('aria-label', label()));
    });
});
