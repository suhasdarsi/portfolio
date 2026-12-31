# The net, across the whole site

Design for SUH-19. Nothing here is part of the live site. Open `the-net-site/home.html` and click through: the pages link to each other. They use the site's real pages and text, with one new stylesheet.

This builds on the approved home page (`home-net.html` and `home-network.md`, commit `a24d31a6`; built in `563e72de`, branch `home-the-net`). Where the two differ, this file wins.

| File | What it is |
| --- | --- |
| `the-net-site/net.css` | The look of every page. Same class names as the site, so it can be compared with `src/styles/site.css` and the page styles it replaces |
| `the-net-site/home.css`, `home.js` | The home page's letter, net and social link. `home.js` is built from an edited copy of `src/home/` |
| `the-net-site/net.js` | Prototype behaviour. What is new is marked `NEW` |
| `the-net-site/js/` | The site's own search, graph, Pocket Card and 404 scripts, unchanged. Do not port |
| `the-net-site/note-elements.html` | A sample page with everything a note can hold |
| `the-net-site/pictures/` | A picture of each page |

## The idea

On the home page the net moves. Everywhere else it is pulled tight and holds still. Three parts carry the look:

- **Thread:** a 1.6px line in `--thread`. It is the header line, the footer, the contents list, each month of notes, section dividers and link underlines.
- **Bead:** a small shape. A page or series always has the same shape and colour, so colour is never the only clue.
- **Hub:** the ink circle with a knot. It is the site's mark in the header and footer, and the piece that falls on the home page.

**Red means something failed, is under attack, or needs care. Nothing else.** SuperAlign's bead therefore changes from red to violet. On the home page red is only the emergency threads. The pin on cards changes from red to ink.

## Colour

Existing token names stay, because drawings in `content/illustrations` use them. `--c1` goes; use `--alert`.

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `--bg` | `#ffffff` | `#1d1426` | Page |
| `--card`, `--surface` | `#ffffff` | `#2a1e36` | Cards, fields, dialog |
| `--soft` | `#f6f2f8` | `#281c33` | Code, thumbnails, hovered search result |
| `--ink`, `--body` | `#241a2e` | `#f6eefb` | Text, solid buttons, hub |
| `--muted`, `--faint` | `#665b70` | `#bfb0cb` | Secondary text |
| `--thread`, `--line-strong`, `--control`, `--graph-line` | `#8d8298` | `#87769a` | Threads, field and chip borders. At least 3:1 on the page |
| `--line` | `#e4dee8` | `#3f324b` | Quiet row dividers, decoration only |
| `--c2` green | `#0f8a6d` | `#4fd0ac` | Beads |
| `--c3` violet, `--accent` | `#7a47c9` | `#b794ff` | Beads, main node in a drawing |
| `--c4` orange | `#d97a00` | `#ffb347` | Beads |
| `--c2-text` / `--c3-text` / `--c4-text` | `#0b7a60` / `#7a47c9` / `#9a5500` | same as the beads | The same colours for text. On white, the green and orange beads are too pale to read (4.3:1 and 3.1:1) |
| `--alert` | `#d92f55` | `#ff6f8d` | Failure: lines and shapes |
| `--alert-text` | `#c8264b` | `#ff6f8d` | Failure: words |
| `--focus` | `#7a47c9` | `#ffb347` | Focus outline |

Text on a violet, red or ink fill uses `--bg`. In dark mode that is dark text on a light fill.

### Beads

| Where | Shape |
| --- | --- |
| SuperAlign (home) | violet circle |
| Notes (home, header) | green square |
| Apps (home, header) | orange ring |
| About (home, header) | violet diamond |
| Email (home) | green triangle |
| The internet (home) | orange pair |
| Printables, Uses (header) | ink sheet, ink plus. Ink, because they have no bead on the home page |
| Series: Networks and hubs | violet circle (`--series-1`) |
| Series: Agents at machine speed | orange square (`--series-2`) |
| Series: Building with AI | green diamond (`--series-3`) |
| No series | ink ring |

Series still take their slot from `noteSeries`. A fourth series would need a new shape, not a reused one.

## Type

Podkova everywhere (400; 600 for strong words). Paper Mono for code only. Nothing readable is under 16px, except the home page's theme switch (15px, unchanged) and footnote numbers (14px).

| Role | Desktop | 760px and below | Line height |
| --- | --- | --- | --- |
| Home greeting | 60 | 42 | 1.05 |
| Page title | 52 | 38 | 1.06 |
| Note title | 48 | 38 | 1.08 |
| Home lead, About intro | 27 | home 23, About 22 | 1.35 |
| Page intro | 25 | 22 | 1.36 |
| Note intro (muted) | 24 | 22 | 1.36 |
| Heading in a note | 31 | 27 | 1.2 |
| Smaller heading in a note | 24 | 22 | 1.3 |
| Section heading, card title | 25 | 25 | 1.24 |
| Note text | 21 | 19 | 1.58, 1.55 on phones |
| Home and About text | 21 | 19 | 1.5 |
| Lists of links | 19 to 20 | 19 to 20 | 1.3 to 1.45 |
| Descriptions, captions, tables, references | 18 | 18 | 1.42 to 1.5 |
| Interface | 17 | 17; header links 16 at 360px and below | 1.45 |
| Code | 16 | 16 | 1.55 |

`podkova.woff2` covers every character on the site except arrows (← → ↓ ↗ ↩) and ⌘. Draw arrows as icons, as the prototype does. ⌘ falls back to the system font on Grove's page.

Straight apostrophes in note titles become curly wherever a title is shown (`curl`, already used on the home page).

## Shared parts

- **Frame:** 1180px of content, 24px side padding. A letter column of 676px, centred, for home, About and page-not-found.
- **Header:** 76px tall. A tight thread with a peg at each end. The current page's 14px bead sits on the thread under its name; its name is ink, the others muted. On phones the links are a second row, 46px tall. The header does not stick.
- **Footer:** a slack thread, about 42px deep, with the hub resting in it. Links: Home (new), Notes, About, Printables, Uses, Pocket Card, Grove, Swatchbook, RSS.
- **Site mark:** the hub replaces the blue flower in the header and in `favicon.svg`.
- **Links in text:** ink words on a 1.5px thread underline, 5px below. Hover: ink underline, 2.5px.
- **Buttons:** 46px tall pills, 1.5px ink border. The main one is filled. Hover swaps the two. Disabled: dashed border and muted words.
- **Fields:** 48px tall, 1.5px border, 4px corners. An error adds a 2px red border, and the message starts with a red triangle.
- **Pinned card:** 1.5px ink border, 4px corners, an 11px ink pin at the top centre. Used for link previews, the contact card, search and Grove's closing block.
- **Focus:** 2px outline in `--focus`, 4px away. Graph beads show it as a ring.

## Home page

Text, exactly (bold marks a link; the address is `site.email`):

> Hi, I’m Suhas.
>
> I study how AI systems fail, and how to deploy them safely.
>
> I co-founded **SuperAlign**, where we help security teams see, understand and control AI adoption.
>
> I write **notes** on how failures spread, and I make **tiny apps**. There is more **about me**, too.
>
> Email me at **{site.email}**, or find me on **the internet**.

Nine links become six, and nine sentences become six. Removed: the latest note, printables, "Copy address" (About and every note still have it) and the separate LinkedIn and X links.

- **Fit:** letter, net and button fit without scrolling at 1920 × 1080, 1440 × 900, 1280 × 720, 1024 × 768, 768 × 1024 and 390 × 844. At 320px the page scrolls.
- **Spacing:** letter padding 44px above and 10px below, gaps 18px. Phones: 52px, 6px and 14px. From 1280px the net moves up by 9vw (151px from 1681px).
- **Status line:** "The hub came loose. Its neighbours hold every link." and "The hub is back and holds the middle again."
- **Kept from SUH-18:** opening, sag, cut and tie, pulling beads, previews, interruption, reduced motion and no JavaScript. The latest note's preview goes.

### The net's new layout (`src/home/net.ts`)

| | wide | phone |
| --- | --- | --- |
| Size | 1200 × 304 | 390 × 252 |
| Pegs | 34,16 · 214,40 · 986,40 · 1166,16 | 14,16 · 122,8 · 268,8 · 376,16 |
| Hub | 600,160, radius 25 | 195,108, radius 20 |
| Beads b0 to b5 | 124,176 · 286,146 · 436,240 · 764,240 · 914,146 · 1076,176 | 46,92 · 112,70 · 118,176 · 272,176 · 278,70 · 344,92 |
| Bead radius | 12 | 10 |

- Ties: `p0 b0`, `p1 b0`, `p1 b1`, `p2 b4`, `p2 b5`, `p3 b5`, `b0 b1`, `b0 b2`, `b1 b2`, `b2 b3`, `b3 b4`, `b3 b5`, `b4 b5`
- Spokes: `h b1`, `h b2`, `h b3`, `h b4`. The ones to `b1` and `b4` are 3% short.
- Catches: `b1 b4`, `b1 b3`, `b2 b4`
- Beads run left to right in the order of the letter: SuperAlign, notes, apps, about, email, the internet.
- Pair shape: two circles of 0.54r, 0.56r either side of the centre.

### The internet

- "the internet" is a button that looks like the other links. Screen readers hear "the internet: LinkedIn and X".
- It opens two 48px circles, 14px apart, hanging from the phrase on a thread. They hang below it, because the letter ends there and no text is covered. With no room below, they open above.
- The rest of the letter turns muted, other beads fade to 35%, and the phrase's bead lifts.
- **Mouse:** opens on pointing and closes 140ms after leaving. Clicking keeps it open.
- **Touch:** a tap opens it. A tap elsewhere closes it.
- **Keyboard:** Enter or Space opens it, Tab moves to LinkedIn and then X. Escape closes it and returns to the phrase. Tabbing past X closes it.
- **Built with** the browser's own popover (`popovertarget`), so pressing it works without JavaScript. In browsers without popovers, both links show in the sentence.
- Entrance 350ms; none with reduced motion.

## Notes

### A note

- 640px column, 320px rail. At 1000px and below the rail goes, and the linked notes follow the note.
- **Nothing moves by itself.** The reading progress bar is removed; the contents list already marks the place. Diagrams rest in the finished state that reduced motion shows today. "Play the drawing" runs one for up to 9 seconds, "Stop" ends it, and then it rests. The button is hidden with reduced motion. Cover drawings never move.
- **Contents list:** beads on a thread. Ahead: hollow. Read: filled. Current: larger, in ink. No sliding. New at 1000px and below: a closed "On this page" row before the text.
- **Cover:** threads and beads on the page, with no frame or dots. 8:3, or 16:9 on phones.
- **Links to notes** start with that note's series bead. Links elsewhere do not.
- **Footnotes:** the number sits in a 25px ring, so shape marks it as a link. The way back is an arrow icon.
- **Callouts:** a bead on a thread at the left. Quiet kinds: violet circle. Warning, danger, caution, bug and failure: red triangle on a red thread. The title always shows.
- **Code:** `--soft` block with a Copy button that is always visible. Long lines scroll inside.
- **Tables:** 18px, ink line under the header, thread at the end. Wrap each in a focusable, labelled region that scrolls sideways.
- **Diagrams:** between two threads. Plain node: ink. Main: violet. Failed: red with a heavier line. Labels are 17px Podkova and fit the existing boxes, so `netfig.mjs` measurements can stay.
- **Highlight:** orange at 26%.

### Notes list

- A key of the series under the intro.
- Each month is a thread and each note a bead on it. Date on the right; on phones above the title, with the description below.
- Pointing at a line enlarges its bead and lights its note in the graph, and the reverse.
- **Graph:** same positions, zoom and links. No dotted ground, frame, halos or label pill. Nodes take their series shape; the main note has a ring round it. Lit threads turn ink; the running dashes go. Below 901px it stays hidden, as today.

## Other pages

| Page | What changes |
| --- | --- |
| About | Letter layout. Roles are beads on a thread: filled for current, hollow for previous |
| Apps | Three across, one column at 940px and below. Thumbnails have a thread border. The Pocket Card and GOV.UK drawings use their own colours |
| Printables | The sheet beside its text while there is only one; the three-column grid when there are more. The drawn sheet keeps its paper colours |
| Uses | Two sections divided by threads. Two columns, one at 640px and below |
| Swatchbook | New field and 44px chips. The chosen chip is filled. Three, two, then one column |
| Pocket Card | New fields, buttons and headings. The card preview keeps `pocketCardColors` |
| Grove | Screenshots keep their own colours, in a thread or ink border. Closing block is a pinned card |
| Page not found | A snapped net with the hub between the loose ends. Same words, buttons and search |
| Search | Pinned card, 600px wide. The page behind fades; no blur. Results, empty text and keys unchanged |

The printable sheet itself (`/printables/board-scorecard`) is a print document and stays as it is. Page addresses and wording are unchanged, apart from the copy listed here.

New copy outside the home page: "Home" in the footer; "No series" and the series names in the key; "Play the drawing" and "Stop"; "Copy", "Copied" and "Copy failed" on code; "On this page" on phones.

## Movement

| What | Time |
| --- | --- |
| Colour, underline and border | 180ms |
| Press (scale .98) | 120ms |
| Bead growing under the pointer | 240ms, `cubic-bezier(.34, 1.56, .64, 1)` |
| Home page | As in SUH-18, plus the social row at 350ms |
| Reduced motion | None of it |

## Rules in `design.md` that are replaced

| Rule today | New rule |
| --- | --- |
| Paper Mono is the only typeface outside home; four reading widths | Podkova everywhere, Paper Mono for code. `ss02` and `ss05` are no longer used |
| Article text 18px / 1.6; titles 48px and 34px | The type table above |
| The home page has its own look, and none of it applies elsewhere | One look. Only the home page moves by itself |
| Nine links, nine beads | Six and six |
| The whole colour table | The colour table above |
| Dotted ground, fine border and rounded corners round diagrams | Threads and beads, no frame |
| Icons grow and rows shift on hover | Underlines and beads respond; nothing shifts |
| Note figures loop | Figures rest; Play runs them |

These tests will need matching changes: `type-roles.ts`, the `fonts`, `typography`, `styling`, `home` and `navigation` specs, `home-net.test.ts` and `tests/quality/styling.test.ts`. The `blood/` copy is the one visitors see, so it needs the same work.

## Checked

- **Chromium:** every prototype plus the other 16 published notes, at 1440, 1024, 768, 390 and 320px, light and dark. No sideways scroll and no script errors. Buttons and block links are at least 24px. Text contrast is at least 4.5:1.
- **Safari's engine (WebKit):** the social link by mouse, touch and keyboard, plus a note, the notes list and the sample page. By default Safari's Tab key skips links; Option-Tab reaches them.
- **Not checked:** Firefox, real phones, or a screen reader.

## Not covered

- Share images (`/og/…`) keep their current look.
- The Apple Wallet card's artwork is unchanged.
