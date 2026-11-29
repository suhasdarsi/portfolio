// Design exploration only (the /lab pages): every published note with what the three directions need.
import { noteCover } from '../../notes/cover';
import { getNoteLinks, getNotes, noteHref, readingTime } from '../../notes/notes';
import { formatDate } from '../../site/format';

export async function labNotes() {
  const posts = await getNotes();
  const links = getNoteLinks(posts);
  // Series take colours by size, biggest first, the same way the graph does.
  const counts = new Map<string, number>();
  for (const post of posts) if (post.data.series) counts.set(post.data.series, (counts.get(post.data.series) ?? 0) + 1);
  const seriesNames = [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([name]) => name);
  const slot = (name?: string) => (name && seriesNames.indexOf(name) < 3 ? seriesNames.indexOf(name) + 1 : undefined);
  const short = new Map(posts.map((post) => [post.id, post.data.short || post.data.title.split(':')[0]]));
  const notes = posts.map((post) => {
    const { linksTo, linkedFrom } = links.get(post.id)!;
    const linked = [...new Set([...linksTo, ...linkedFrom])].sort();
    return {
      id: post.id,
      href: noteHref(post.id),
      title: post.data.title,
      short: short.get(post.id)!,
      desc: post.data.description,
      date: formatDate(post.data.pubDate, { year: true }),
      day: formatDate(post.data.pubDate),
      month: post.data.pubDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
      datetime: post.data.pubDate.toISOString(),
      readingTime: readingTime(post),
      minutes: readingTime(post).replace(' read', ''),
      series: post.data.series,
      slot: slot(post.data.series),
      cover: noteCover(post.id, links.get(post.id)!),
      linked: linked.map((id) => ({ id, short: short.get(id)!, href: noteHref(id), slot: slot(posts.find((p) => p.id === id)?.data.series) })),
    };
  });
  const series = seriesNames.map((name) => {
    const members = notes.filter((note) => note.series === name).reverse(); // oldest first: reading order
    return { name, slot: slot(name), notes: members, from: members[0].month, to: members[members.length - 1].month };
  });
  return { notes, series };
}
export type LabNote = Awaited<ReturnType<typeof labNotes>>['notes'][number];
