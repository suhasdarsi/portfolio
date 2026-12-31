export function formatDate(date: Date, { year = false } = {}): string {
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', ...(year ? { year: 'numeric' } : {}) });
}

/** Curly apostrophes for a title on show. Notes are named with a straight one, as it is typed. */
export const curl = (text: string): string => text.replace(/(?<=[\p{L}\p{N}])'/gu, '’');

export function hostname(url: string): string {
  return new URL(url).hostname.replace(/^www\./, '');
}
