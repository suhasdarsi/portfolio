import { toDataURL } from './lib/qrcode.js';
import { cardRoleLine, contactFields, generateVCard, validateContact } from './lib/contact.js';
const $ = (selector) => document.querySelector(selector);
const status = $('#contact-status');
const image = $('#contact-qr');
const placeholder = $('#qr-placeholder');
const form = $('#contact-form');
const actions = ['#save-wallet', '#save-qr', '#save-contact'].map((selector) => $(selector));
const inputs = Object.fromEntries(contactFields.map(({ name }) => [name, $(`#${name}`)]));
const read = () => validateContact(Object.fromEntries(contactFields.map(({ name }) => [name, inputs[name].value])));
const message = (error, tone = error instanceof Error ? 'error' : 'info') => {
    status.textContent = error instanceof Error ? error.message : String(error);
    status.dataset.tone = tone;
};
function flash(button, text, ms = 1600) {
    const label = button.dataset.label ??= button.textContent.trim();
    button.textContent = text;
    clearTimeout(Number(button.dataset.timer));
    button.dataset.timer = String(setTimeout(() => { button.textContent = label; }, ms));
}
function download(data, name) {
    const url = typeof data === 'string' ? data : URL.createObjectURL(data);
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    document.body.append(link);
    link.click();
    link.remove();
    if (typeof data !== 'string')
        setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
// Text on the card mirrors the raw inputs instantly; the QR only follows valid details.
let busy = false;
function render() {
    const value = (name) => inputs[name].value.trim();
    $('#preview-name').textContent = value('name') || 'Your name';
    $('#preview-role').textContent = cardRoleLine({ title: value('title'), company: value('company') }).value || 'Role';
    $('#preview-phone').textContent = value('phone') || '—';
    $('#preview-email').textContent = value('email') || '—';
    for (const button of actions)
        button.disabled = busy || !value('name');
}
let generation = 0;
async function preview() {
    const ticket = ++generation;
    const d = read();
    const src = await toDataURL(generateVCard(d), { width: 720, margin: 2, errorCorrectionLevel: 'M', color: { dark: '#16171a', light: '#ffffff' } });
    if (ticket !== generation)
        return;
    image.src = src;
    image.hidden = false;
    placeholder.hidden = true;
}
async function refresh(announce) {
    render();
    try {
        await preview();
        if (status.dataset.tone === 'error')
            message('');
    }
    catch (error) {
        generation++;
        image.hidden = true;
        placeholder.hidden = false;
        placeholder.textContent = inputs.name.value.trim() ? 'Check the highlighted details to update your QR.' : 'Add your name to create your QR.';
        if (announce && inputs.name.value.trim())
            message(error);
    }
}
let timer;
form.addEventListener('input', () => { render(); clearTimeout(timer); timer = setTimeout(() => void refresh(false), 200); });
form.addEventListener('change', () => { clearTimeout(timer); void refresh(true); });
form.addEventListener('submit', (event) => event.preventDefault());
const on = (selector, fn) => $(selector).addEventListener('click', () => Promise.resolve().then(fn).catch((error) => message(error)));
on('#save-qr', async () => { await preview(); download(image.src, 'contact-qr.png'); flash($('#save-qr'), 'Saved ✓'); });
on('#save-contact', () => { download(new Blob([generateVCard(read())], { type: 'text/vcard;charset=utf-8' }), 'contact.vcf'); flash($('#save-contact'), 'Saved ✓'); });
on('#save-wallet', async () => {
    // Every download is a fresh card; the ID only exists to identify this pass.
    const payload = { version: 1, id: crypto.randomUUID(), contact: read() };
    const label = $('#save-wallet .btn-label');
    const idle = label.textContent;
    busy = true;
    render();
    label.textContent = 'Creating your card…';
    message('Creating your Wallet card…');
    try {
        const response = await fetch('/api/wallet', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
        if (!response.ok) {
            const error = await response.json().catch(() => null);
            throw new Error(error?.error ?? 'Wallet service unavailable. QR and contact downloads still work.');
        }
        if (!response.headers.get('content-type')?.includes('application/vnd.apple.pkpass'))
            throw new Error('Wallet generation is not activated yet.');
        download(await response.blob(), 'contact.pkpass');
        message('Downloaded. Open it on your iPhone and choose Add to Wallet.');
    }
    finally {
        busy = false;
        render();
        label.textContent = idle;
    }
});
render();
