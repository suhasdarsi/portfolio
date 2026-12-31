export function formatDate(date: Date, { year = false } = {}): string {
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', ...(year ? { year: 'numeric' } : {}) });
}

/** "16 December 2026", for a date inside a sentence. */
export function formatFullDate(date: Date): string {
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
}

export function hostname(url: string): string {
  return new URL(url).hostname.replace(/^www\./, '');
}
