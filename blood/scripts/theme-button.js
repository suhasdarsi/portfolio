const html = document.documentElement;
document.querySelectorAll('[data-theme-toggle]').forEach((button) => {
    button.addEventListener('click', () => {
        const next = html.classList.contains('dark') ? 'light' : 'dark';
        try {
            localStorage.setItem('theme', next);
        }
        catch { /* The theme still applies for this page. */ }
        html.classList.toggle('dark', next === 'dark');
    });
});
