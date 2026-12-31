# Design: The net

The look of every page, as built in `src/styles/site.css` (tokens and every shared rule), `src/pages/index.astro`
(the home page's own rules) and `src/home/`. `blood/styles/` holds the same two stylesheets. The approved spec and
prototypes are `design-directions/the-net-site.md` and `design-directions/the-net-site/`.

## The idea

On the home page the net moves. Everywhere else it is pulled tight and holds still. Three parts carry the look:

- **Thread:** a 1.6px line in `--thread`: the slash in the line, the footer, the contents list, each month of notes, section
  dividers and link underlines.
- **Bead:** a small shape. A page or series always has the same shape and colour, so colour is never the only clue.
- **Hub:** the ink circle with a knot. It is the site's mark in the footer and `favicon.svg`, and the piece
  that falls on the home page.

**Red means something failed, is under attack, or needs care. Nothing else.**

## Colour

Defined on `.sd`, with the dark values on `.dark .sd`. Drawings in `content/illustrations` use these names, so keep them.

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `--bg` | `#ffffff` | `#1d1426` | Page |
| `--card`, `--surface` | `#ffffff` | `#2a1e36` | Cards, fields, dialog |
| `--soft` | `#f6f2f8` | `#281c33` | Code, thumbnails, hovered search result |
| `--ink`, `--body` | `#241a2e` | `#f6eefb` | Text, solid buttons, hub |
| `--muted`, `--faint` | `#665b70` | `#bfb0cb` | Secondary text |
| `--thread`, `--line-strong`, `--control`, `--graph-line` | `#8d8298` | `#87769a` | Threads, field and chip borders (3:1 on the page) |
| `--line` | `#e4dee8` | `#3f324b` | Quiet row dividers, decoration only |
| `--c2` / `--c3` / `--c4` | `#0f8a6d` / `#7a47c9` / `#d97a00` | `#4fd0ac` / `#b794ff` / `#ffb347` | Green, violet and orange beads |
| `--c2-text` / `--c3-text` / `--c4-text` | `#0b7a60` / `#7a47c9` / `#9a5500` | same as the beads | The same colours for text |
| `--alert` / `--alert-text` | `#d92f55` / `#c8264b` | `#ff6f8d` | Failure: shapes / words |
| `--focus` | `#7a47c9` | `#ffb347` | Focus outline |

`--accent` is `--c3`. Text on a violet, red or ink fill uses `--bg`. Text is at least 4.5:1 and shapes and threads 3:1;
`tests/quality/styling.test.ts` works out the pairs. Colours outside the tokens are only for drawings of other things (a
printed sheet, a QR code, GOV.UK's blue).

### Beads

| Where | Shape |
| --- | --- |
| SuperAlign · Notes · Apps · About · Email · The internet (home) | violet circle · green square · orange ring · violet diamond · green triangle · orange pair |
| Notes, Apps, About (the line) | the same as on the home page |
| Printables, Uses (the line) | ink sheet, ink plus |
| Series, biggest first: 1 · 2 · 3 · none | violet circle · orange square · green diamond · ink ring |

A note takes its series' bead in the notes list, its key, the graph, the linked notes and links in the text. The order comes
from `src/notes/series.mjs`. A fourth series would need a new shape, not a reused one.

## Type

Podkova everywhere (400, and 600 for strong words), from `public/fonts/podkova.woff2` with its licence beside it. Paper Mono is
for code only. Nothing readable is under 16px, except search and the light/dark switch (15px) and footnote numbers (14px). Every
role, with its sizes, is in `tests/browser/type-roles.ts`; the main ones:

| Role | Desktop | 760px and below | Line height |
| --- | --- | --- | --- |
| Home greeting | 60 | 42 | 1.05 |
| Page title / note title | 52 / 48 | 38 | 1.06 / 1.08 |
| Page intro / note intro | 25 / 23 | 22 / 21 | 1.36 / 1.4 |
| Heading / smaller heading in a note | 31 / 24 | 27 / 22 | 1.2 / 1.3 |
| Section heading, card title | 25 | 25 | 1.24 |
| Note text | 21 | 19 | 1.58, 1.55 on phones |
| Home and About text | 21 | 19 | 1.5 |
| Descriptions, captions, tables | 18 | 18 | 1.42 |
| Interface | 17 | 17 | 1.45 |

Podkova has no arrows, so arrows are drawn as icons. Titles show curly apostrophes (`curl` in `src/site/format.ts`); they are
typed, searched and published in feeds with straight ones.

## Shared parts

- **Frame:** one left edge on every page (`--edge`): the line, title, intro, content and footer all start where the home page's
  centred 676px letter does. Text keeps that column's width. Wide content (the notes list with its drawing, cards, columns,
  pictures) grows to the right only, up to 928px. Two things may sit left of the edge: the contents beads in a note's margin, which
  are navigation, and a note graph on a 320px phone, which is as wide as the screen. Titles start 56px below the line, 36px at 760px and below.
- **The line:** in place of a menu, every page but home opens with "Suhas / notes": home, then the section, marked up as
  breadcrumbs. 17px, muted, 44px targets, its middle 34px down. The slash is a short thread with the section's bead on it. On the
  section's own page the second part is ink and not a link. Pointing at or focusing a part turns it ink with a thread under it,
  and its bead grows and turns. It does not stick.
- **Search and light/dark:** quiet words in the top right corner, where home has its switch. Below 380px they are icons. They drop
  below the line when large text leaves no room, and are hidden without JavaScript.
- **Footer:** a slack thread with the hub resting in it, then every page: Home, Notes, Apps, About and Email in ink, the rest muted.
- **Links in text:** ink words on a thread underline; hover makes the underline ink and thicker.
- **Buttons:** 46px pills with an ink border; the main one is filled, and hover swaps the two. **Fields:** 48px tall.
- **Pinned card:** ink border, 4px corners, an ink pin at the top centre: link previews, the contact card, search and
  Grove's closing block.
- **Focus:** a 2px outline, 4px away. Beads in the graph show it as a ring.

## The home page

A short letter held by a small net. No header, footer or search. It is the only page that moves by itself.

- **Story:** the net draws itself, its hub comes loose, the letter's lines sag, then the neighbours tie new threads and pull
  it tight. It plays once per load, in about 4 seconds; the text is readable and every link works throughout.
- **Links and beads:** six of each, in the same order. Beads can be pulled by mouse, or by finger starting sideways.
- **The internet** opens LinkedIn and X on two circles hung from the phrase. It is the browser's own popover, so pressing it
  works without JavaScript. A mouse opens it by pointing and a click keeps it open; Escape, a press elsewhere, or tabbing past
  X closes it. Where popovers are missing, both links show in the sentence.
- **Layout:** letter, net and button fit without scrolling from 390 × 844 to 1920 × 1080. From 1280px the net hangs from both
  sides of the letter. At 760px and below the net is a different drawing, not a smaller one.
- **Interrupted:** when the tab is hidden, the layout changes or reduced motion is switched on, the net goes straight to rest.
  With reduced motion nothing moves. Without JavaScript the letter and a still net show, and no controls.

## A note

- One centred 676px column, as wide as the home page's letter: title, summary with the date, opening drawing, text, linked notes,
  email card, small print. The drawing, figures and tables start where the text does and reach up to
  120px past it on the right (`--out`).
- **Opening drawing:** labelled, in two layouts: 680 × 360, and 288 × 330 for phones and the notes list. Labels are 17px. Every
  published note needs one. Two can be played with (the badge, small worlds); nothing in them changes until a control is used.
- **Nothing moves by itself.** A figure rests in its finished state. "Play the drawing" runs it for up to 9 seconds, "Stop"
  ends it.
- **Contents:** beads on a thread: hollow ahead, filled behind, larger and ink for the section being read. With a mouse, from
  1001px, they sit in the left margin and pointing or tabbing opens the names. Otherwise a closed "On this page" row comes before
  the text; with five sections or more it stays at the top of the screen, as wide as the figures that scroll under it.
- **Linked notes:** their graph and a list, at the end, on every screen.
- **Tables and code** scroll inside a frame the keyboard can reach. Code has a Copy button that is always in view.
- **Callouts:** a bead on a thread; a red triangle on a red thread for warnings.
- **Diagrams:** between two threads. Plain nodes ink, the main one violet, failed ones red with a heavier line.
- **Graph:** threads and beads. The main note has a ring round it; lit threads turn ink.

## The notes list

- Rows by month: bead, title, date, and one line (`line` in the note, or its description).
- The months, thread and beads start on the title's left edge.
- Beside them, from 1001px, the drawing of the note last pointed at, or every note as a net. Below that, only the net, after the list.

## Movement

Colour, underline and border take 180ms, a press (`scale: .98`) 120ms, and a bead growing under the pointer 240ms. Nothing else on a
page moves or changes size, and nothing takes over 300ms except on the home page. With reduced motion there is none, and the
Play button is hidden.

## Dark mode

A `dark` class on `<html>`, set before first paint by `ThemeInit.astro` from storage or the system setting, and switched by
`ThemeButton.astro`. The Wallet card and the printable sheets have their own fixed look.

## Share images

The pictures apps show for a link (`/og/…`) use the light theme's colours, Podkova, threads and beads, whatever the reader's theme.
The spec is `design-directions/share-images.md`. Raise `LOOK` (`src/site/share-image.ts`) and `SHARE_LOOK` (`blood/site.blood`) when
their look changes, so apps fetch them again.
