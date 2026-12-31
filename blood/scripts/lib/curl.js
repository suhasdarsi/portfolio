/** Curly apostrophes for a title on show. Notes are named with a straight one, as it is typed. */
export const curl = (text) => text.replace(/(?<=[\p{L}\p{N}])'/gu, '’');
