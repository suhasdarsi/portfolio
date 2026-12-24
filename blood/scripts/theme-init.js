// Sets the theme before the page paints: the reader's choice, or the system's.
(function () {
    var theme;
    try {
        theme = localStorage.getItem('theme');
    }
    catch { }
    if (theme !== 'dark' && theme !== 'light') {
        theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    document.documentElement.classList.toggle('dark', theme === 'dark');
})();
