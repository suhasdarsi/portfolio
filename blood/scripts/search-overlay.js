import { createSearchLoader, liveSearch, searchDocuments } from './lib/search.js';
import { curl } from './lib/curl.js';
const overlay = document.querySelector('[data-search-overlay]');
if (overlay) {
    const input = overlay.querySelector('#site-q');
    const results = overlay.querySelector('[data-search-results]');
    const empty = overlay.querySelector('[data-search-empty]');
    const status = overlay.querySelector('[data-search-status]');
    const entries = JSON.parse(overlay.querySelector('[data-search-index]')?.textContent ?? '[]');
    const loadSearch = createSearchLoader();
    let opener = null;
    let active = -1;
    const items = () => Array.from(results.querySelectorAll('.result'));
    function render(list, query) {
        results.replaceChildren(...list.slice(0, 8).map((entry) => {
            const link = document.createElement('a');
            link.className = 'result';
            link.href = entry.href;
            for (const [cls, text] of [['rk', entry.kind], ['rt', curl(entry.title)], ['rm', entry.meta]]) {
                const span = document.createElement('span');
                span.className = cls;
                span.textContent = text;
                link.append(span);
            }
            return link;
        }));
        active = -1;
        empty.hidden = list.length > 0;
        empty.textContent = list.length ? '' : `Nothing matches “${query}”. Try “hub” or “wallet”.`;
        status.textContent = query ? `${list.length} ${list.length === 1 ? 'result' : 'results'}` : '';
    }
    // Note bodies come from /search.json; until it loads (or if it can't), titles and keywords still match.
    liveSearch(input, async (query, isCurrent) => {
        if (!query) {
            render(entries, '');
            return;
        }
        let bodies = new Map();
        try {
            bodies = new Map((await loadSearch()).map((note) => [note.href, note.body]));
        }
        catch {
            // Search without note bodies.
        }
        if (!isCurrent())
            return;
        render(searchDocuments(entries.map((entry) => ({ ...entry, body: bodies.get(entry.href) })), query), query);
    });
    function setActive(index) {
        const list = items();
        if (!list.length)
            return;
        active = (index + list.length) % list.length;
        list.forEach((item, i) => item.classList.toggle('active', i === active));
        list[active].focus();
    }
    function open() {
        if (!overlay.hidden)
            return;
        opener = document.activeElement;
        overlay.hidden = false;
        document.querySelectorAll('[data-search-open]').forEach((b) => b.setAttribute('aria-expanded', 'true'));
        document.body.style.overflow = 'hidden';
        input.value = '';
        render(entries, '');
        input.focus();
        void loadSearch().catch(() => { });
    }
    function close() {
        if (overlay.hidden)
            return;
        overlay.hidden = true;
        document.querySelectorAll('[data-search-open]').forEach((b) => b.setAttribute('aria-expanded', 'false'));
        document.body.style.overflow = '';
        opener?.focus();
    }
    document.querySelectorAll('[data-search-open]').forEach((button) => {
        button.setAttribute('aria-expanded', 'false');
        button.addEventListener('click', open);
    });
    overlay.querySelector('[data-search-close]')?.addEventListener('click', close);
    overlay.addEventListener('click', (event) => { if (event.target === overlay)
        close(); });
    document.addEventListener('keydown', (event) => {
        if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
            event.preventDefault();
            if (overlay.hidden)
                open();
            else
                close();
            return;
        }
        if (overlay.hidden)
            return;
        if (event.key === 'Escape') {
            close();
            return;
        }
        // Coming back to the box from the results starts again at the first (or last) result.
        if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && document.activeElement === input)
            active = -1;
        if (event.key === 'ArrowDown') {
            event.preventDefault();
            setActive(active + 1);
            return;
        }
        if (event.key === 'ArrowUp') {
            event.preventDefault();
            setActive(active < 0 ? -1 : active - 1);
            return;
        }
        if (event.key === 'Enter' && document.activeElement === input) {
            const first = items()[0];
            if (first) {
                event.preventDefault();
                first.click();
            }
            return;
        }
        if (event.key === 'Tab') {
            const focusable = Array.from(overlay.querySelectorAll('input, button, a[href]'));
            const first = focusable[0], last = focusable[focusable.length - 1];
            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            }
            else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        }
    });
}
