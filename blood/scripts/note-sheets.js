"use strict";
const sheets = new Map([...document.querySelectorAll('.sheet > div')].map((sheet) => [sheet.dataset.for, sheet]));
const show = (id) => { if (sheets.has(id))
    for (const [key, sheet] of sheets)
        sheet.hidden = key !== id; };
for (const item of document.querySelectorAll('[data-note-id]')) {
    item.addEventListener('pointerenter', (event) => { if (event.pointerType === 'mouse')
        show(item.dataset.noteId); });
    item.addEventListener('focusin', () => show(item.dataset.noteId));
}
// Without a mouse there is nothing to point with, so the net comes first. So it does from a note's "See every note as a net".
if (location.hash === '#net' || matchMedia('(hover: none)').matches)
    document.querySelector('.views [value="net"]').checked = true;
