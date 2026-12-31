import type { APIRoute } from 'astro';
import sharp from 'sharp';
import { noteCover } from '../../notes/cover';
import { getNotes, noteSeries, readingTime } from '../../notes/notes';
import { noteImageSvg, siteImageSvg, type NoteImage } from '../../notes/share-card';
import { curl } from '../../site/format';

interface Props {
  /** Nothing for 'site', the image of every page that is not a note. */
  note?: NoteImage;
}

export async function getStaticPaths() {
  const posts = await getNotes();
  const series = noteSeries(posts);
  const notes = posts.map((post) => ({
    params: { slug: post.id },
    props: {
      note: { title: curl(post.data.title), series: post.data.series, slot: series.slot(post.data.series), readingTime: readingTime(post), cover: noteCover(post.id) },
    } satisfies Props,
  }));
  return [...notes, { params: { slug: 'site' }, props: {} }];
}

export const GET: APIRoute<Props> = async ({ props: { note } }) => {
  const png = await sharp(Buffer.from(note ? noteImageSvg(note) : siteImageSvg())).png().toBuffer();
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
