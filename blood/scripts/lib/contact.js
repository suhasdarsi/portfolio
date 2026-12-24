// Contact details on a Pocket Card: the fields, how they're validated, and the vCard the QR and pass carry.
// contact.blood holds the server's copy of these rules; change both together.
/** Each field with its label on the back of the pass and its longest allowed value. */
export const contactFields = [
    { name: 'name', label: 'Name', max: 160 },
    { name: 'title', label: 'Role', max: 160 },
    { name: 'company', label: 'Company', max: 160 },
    { name: 'phone', label: 'Phone', max: 160 },
    { name: 'email', label: 'Email', max: 160 },
    { name: 'website', label: 'Website', max: 160 },
    { name: 'linkedin', label: 'LinkedIn', max: 160 },
    { name: 'twitter', label: 'X', max: 160 },
    { name: 'note', label: 'Notes', max: 240 },
];
export function normalizePhone(value) {
    const phone = value.trim();
    if (!phone)
        return '';
    if (!/^\+[\d ()-]+$/.test(phone))
        throw new Error('Use an international number beginning with + and your country code.');
    const normalized = phone.replace(/[ ()-]/g, '');
    if (!/^\+[1-9]\d{6,14}$/.test(normalized))
        throw new Error('Enter a valid international number (7–15 digits).');
    return normalized;
}
export function validateContact(input) {
    if (!input || typeof input !== 'object')
        throw new Error('Enter your contact details.');
    const data = input;
    const result = {};
    for (const { name, max } of contactFields) {
        if (data[name] !== undefined && typeof data[name] !== 'string')
            throw new Error('Invalid contact details.');
        const value = String(data[name] ?? '').trim();
        if (value.length > max || /[\r\n\x00-\x1f]/.test(value))
            throw new Error('Keep each field short and on one line.');
        result[name] = value;
    }
    if (!result.name)
        throw new Error('Enter your name.');
    result.phone = normalizePhone(result.phone);
    if (result.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(result.email))
        throw new Error('Enter a valid email address.');
    for (const field of ['website', 'linkedin', 'twitter']) {
        if (!result[field])
            continue;
        let url;
        try {
            url = new URL(result[field]);
        }
        catch {
            // Reported below.
        }
        if (!url || !['https:', 'http:'].includes(url.protocol) || url.username || url.password)
            throw new Error('Use a full http:// or https:// address for links.');
    }
    return result;
}
export function generateVCard(input) {
    const d = validateContact(input);
    const escape = (v) => v.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,');
    const rows = ['BEGIN:VCARD', 'VERSION:3.0', `FN:${escape(d.name)}`, `N:${escape(d.name)};;;;`];
    for (const [key, value] of [['TEL;TYPE=CELL', d.phone], ['EMAIL;TYPE=INTERNET', d.email], ['ORG', d.company], ['TITLE', d.title], ['URL', d.website], ['URL;TYPE=LinkedIn', d.linkedin], ['URL;TYPE=X', d.twitter], ['NOTE', d.note]]) {
        if (value)
            rows.push(`${key}:${escape(value)}`);
    }
    rows.push('END:VCARD', '');
    return rows.join('\r\n');
}
// The single line under the name on the front of a Pocket Card: "Role · Company".
// Email, phone and links stay in the QR and on the back of the pass.
export function cardRoleLine({ title = '', company = '' }) {
    return { label: title ? 'Role' : 'Company', value: [title, company].filter(Boolean).join(' · ') };
}
