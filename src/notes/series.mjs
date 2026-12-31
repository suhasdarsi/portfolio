// Series: the `series` line in a note groups it with others. Shared by the pages (notes.ts) and the build-time wikilink
// plugin, so a note has the same bead in the list, the graph and the text.

/**
 * Biggest series first; ties go by name. Three beads are defined (`.sdot` in site.css), each with its own shape and
 * colour: `slot` gives a series its bead, and nothing for a fourth series or none.
 * @param {(string | undefined)[]} series one entry per published note
 */
export function rankSeries(series) {
  /** @type {Map<string, number>} */
  const counts = new Map();
  for (const name of series) if (name) counts.set(name, (counts.get(name) ?? 0) + 1);
  const names = [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([name]) => name);
  /** @param {string | undefined} name */
  const slot = (name) => {
    const index = name ? names.indexOf(name) : -1;
    return index < 0 || index > 2 ? undefined : index + 1;
  };
  return { names, slot };
}

/** The bead before a link to a note, as HTML. @param {number | undefined} slot */
export const seriesBead = (slot) => `<i class="sdot"${slot ? ` data-series="${slot}"` : ''}></i>`;
