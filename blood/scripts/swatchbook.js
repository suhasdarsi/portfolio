"use strict";
const input = document.querySelector('#system-search');
const buttons = Array.from(document.querySelectorAll('.chips button'));
const items = Array.from(document.querySelectorAll('[data-system]'));
const count = document.getElementById('system-count');
const empty = document.getElementById('system-empty');
let category = 'All';
function filterSystems() {
    const query = input.value.trim().toLowerCase();
    let visible = 0;
    for (const item of items) {
        const matches = (category === 'All' || item.dataset.category === category) && (item.dataset.search ?? '').includes(query);
        item.hidden = !matches;
        if (matches)
            visible++;
    }
    count.textContent = `${visible} ${visible === 1 ? 'system' : 'systems'}`;
    empty.hidden = visible > 0;
    empty.textContent = query ? `No systems match “${input.value.trim()}”.` : 'No systems in this category.';
}
input.addEventListener('input', filterSystems);
document.getElementById('system-search-form').addEventListener('submit', (event) => event.preventDefault());
for (const button of buttons) {
    button.addEventListener('click', () => {
        category = button.dataset.category ?? 'All';
        for (const candidate of buttons) {
            candidate.setAttribute('aria-pressed', String(candidate === button));
            candidate.classList.toggle('on', candidate === button);
        }
        filterSystems();
    });
}
