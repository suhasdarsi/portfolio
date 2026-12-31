// Where a page's share image (og:image) lives and how it is described. The pictures are drawn in notes/share-card.ts.
import { site } from './site';

/** Raise this whenever the look of the pictures changes: some apps only fetch a picture again when its address is new. */
const LOOK = 2;

/** `name` is a note's id, or 'site' for the picture every other page shares. */
export const shareImage = (name = 'site') => `${site.url}/og/${name}.png?v=${LOOK}`;

export const siteImageAlt = `${site.name}. ${site.headline} Below, a net of threads and beads whose hub has come loose.`;
export const noteImageAlt = (title: string) => `${title}, a note by ${site.name}, with a line drawing of a network.`;
