import { createSearchLoader, liveSearch, searchDocuments } from './lib/search.js';
import { curl } from './lib/curl.js';
const input = document.getElementById('error-search-input');
const results = document.getElementById('error-search-results');
const status = document.getElementById('error-search-status');
const loadSearch = createSearchLoader();
liveSearch(input, async (query, isCurrent) => {
    results.replaceChildren();
    status.textContent = '';
    if (!query)
        return;
    try {
        const notes = await loadSearch();
        if (!isCurrent())
            return;
        const hits = searchDocuments(notes, query).slice(0, 5);
        status.textContent = hits.length ? '' : 'No notes match that yet.';
        results.replaceChildren(...hits.map((hit) => {
            const link = document.createElement('a');
            link.className = 'mrow error-search-result';
            link.href = hit.href;
            const title = document.createElement('span');
            title.textContent = curl(hit.title);
            const date = document.createElement('span');
            date.className = 'l';
            date.textContent = hit.meta;
            link.append(title, date);
            return link;
        }));
    }
    catch {
        if (isCurrent())
            status.textContent = 'Search is unavailable. Type again to retry.';
    }
});
