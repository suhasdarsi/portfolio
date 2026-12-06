# Design note — suhas-darsi-portfolio

How this site is built and the visual rules it actually follows, quoted from
`src/styles/site.css`, `src/pages/notes/[slug].astro`, `src/pages/index.astro`,
`src/layouts/SiteLayout.astro`, `src/components/ThemeInit.astro` + `ThemeButton.astro`.

## Stack

- Astro, static output (`output: 'static'`, `trailingSlash: 'never'`,
  `build: { format: 'file' }` — `astro.config.mjs`) + TypeScript + Bun. One plain stylesheet,
  `src/styles/site.css`; no Tailwind or CSS framework. Custom properties live on `.sd`
  (`site.css:13`); component rules are global class selectors (`.page`, `.g-card`, ...), so a
  component style must not rely on `.sd` ancestry — it inherits the tokens and the body's base
  typography (15px Paper Mono, line-height 1.5, `--ink`; `site.css:14`).

## Type

- One family for everything: **Paper Mono** (`@font-face`, weights `100 800`, `site.css:8`).
  The file ships with its `cv01` (single-storey a) and `ss03` (narrow space) alternates made
  the default glyphs. `.serif`, `.title` and `h1/h2/h3` all resolve to Paper Mono too
  (`site.css:334`); the serif class names are kept only so roles keep their names.
- One size per role, from the stylesheet header (`site.css:1-5`):
  - 15px — all interface text: nav, labels, descriptions, meta, captions, eyebrows.
  - 22px — reading text and intros (`.lede` 44, `.g-title` 113, section headings 58,
    `.prose h2` 95); `.lede` and the home sub drop to 18px ≤760px (`site.css:319`,
    `index.astro:110`). `.prose h2` and `.g-title` stay 22px on phones.
  - 28px — note body `h2` (`.article .prose h2`, `[slug].astro:202`; 22px ≤760, `:233`).
  - 44px — page titles (`.title`, `site.css:42`) and the home headline (`.g-hero h1`,
    `index.astro:87`); titles drop to 28px ≤760px (`site.css:318`).
  - 16px — form fields only, so phones do not zoom on focus (`site.css:330-331`).
- Note bodies are 18px/1.6 in the 680px column (`[slug].astro:198`). Line height 1.5 for
  interface text, 1.6 for running text. Bold is `600`, not 700 (`site.css:49`). Mono word gaps
  are closed from 22px up (`word-spacing: -.1em`), a little more on titles (`-.14em`);
  `site.css:336-337`.

## Layout

- Page frame: `.page` — `max-width:1180px`, centred, side padding `max(24px,
  env(safe-area-inset-*))` (`site.css:26`). Every page uses it (`SiteLayout.astro:23`).
- Page header: `.page-head` — `display:grid; gap:16px; padding-block:64px 48px`
  (`site.css:354`).
- Notes: `.reading` grid — `minmax(0,680px)` reading column + `320px` sticky rail, 48px gap
  (`[slug].astro:191`). Under 1000px the rail collapses to one column and only the linked-notes
  list stays (`[slug].astro:222-226`).

## Colour

Defined on `.sd` (`site.css:13`), overridden by `.sd.dark` / `.dark .sd` (`site.css:15`):

| Token | Light | Dark | Purpose |
| --- | --- | --- | --- |
| `--bg` | `#f1ece2` | `#1b1f2a` | Page background: warm cream paper |
| `--surface` | `#f9f6f0` | `#232836` | Raised surfaces: fields, cards, callouts, dialog |
| `--soft` | `#e2d8c7` | `#2f3441` | Hover washes, covers, avatar, chips |
| `--ink` | `#232836` | `#ece5d8` | Headings, primary text, solid buttons |
| `--body` | `#3a404e` | `#cfc8bb` | Reading text, ledes |
| `--muted` | `#565a66` | `#b0aca6` | Secondary text, nav, descriptions |
| `--faint` | `#585c68` | `#a3a09b` | Meta, labels, captions |
| `--line` | `#ddd4c4` | `#2f3441` | Hairline borders and dividers |
| `--line-strong` | `#bfb6a7` | `#4c5261` | Emphasised borders, link underlines |
| `--accent` | `#2f3e9e` | (same) | Raw accent; marks and hub fills |
| `--accent-text` | `var(--accent)` | `#93a1ff` | Accent as *text*: links, stages, hover |
| `--focus` | `var(--accent)` | `var(--accent-text)` | 2px focus outline, selection, caret |
| `--alert` | `#b42318` | `#ff7b6b` | Warnings, failed / attacked nodes, alert waves |
| `--control` | `#747883` | `#7d818c` | Form field border |
| `--graph-line` | `#868a94` | `#747883` | Note-graph links |
| `--series-1/2/3` | `var(--accent-text)` / `#95560a` / `#2b6e4f` | same / `#e0a35a` / `#6fc49b` | Note series dot colours |

`--accent` is not lifted in dark mode; only the *text* variant brightens.

## Cards

- `.g-card` — `display:flex; flex-direction:column`; no box, the cover is the frame and the text
  sits on the page beneath it (`site.css:112`).
- `.g-cover` — `aspect-ratio:16/11`, `background:var(--soft)`, 1px `--line` border, 12px radius,
  16px bottom margin, `overflow:hidden`; inlined diagram SVG fills it (`site.css:123`).
  `.banner` variant is 16/7 (16/9 ≤760px).
- `.g-title` — 22px/1.3, `--ink` (`site.css:113`); 22px only on cards that add the `serif`
  class (`index.astro:47,66`); NotePreviews reuses it at 15px (`NotePreviews.astro:108`). Turns
  `--accent-text` on card hover. `.g-desc` — 15px/1.5, `--muted`, 8px top margin.
  `.g-meta` — 15px, `--faint`, flex-wrap, `gap:4px 12px`, 12px top margin inside a card.

## Motion

- Hover/press responses only; no response runs longer than 300ms (`site.css:290-291`). Two
  curves: `--ease-out: cubic-bezier(.23,1,.32,1)`, `--ease-spring: cubic-bezier(.34,1.36,.64,1)`
  (`site.css:293`). The limit is not site-wide: note figures run continuous loops
  (`.hf-link` 1.3s, `.hf-pulse` 2.4s, `.ill-ring` 3.6s, `.ill-walk` / `.ill-atk` 9s) plus
  scroll-driven rises (`.hf-rise`, `.gf-n`).
- Links and buttons animate colour/background/border/shadow/`translate`/`scale` globally, so a
  component only sets its hover or pressed value; pressed is `scale:.98` (`site.css:294-296`).
  Nothing changes size: header links draw a 1px underline via `scale`, icons grow to 1.12, card
  covers scale to 1.04 inside a clipped frame, rows shift `translate: 4px 0` (`site.css:299-309`).
- `@media (prefers-reduced-motion: reduce)` turns off every animation and transition on `.sd *`
  with `!important`, plus hides the travelling dots in figures (`site.css:316`, `201`, `235`,
  `262`).

## Dark mode

- A `.dark` class on `<html>`, toggled by the header's theme button, stored in `localStorage`
  under `theme` (`src/site/theme.ts`, `src/components/site/ThemeButton.astro:19-20`). With nothing stored,
  `ThemeInit.astro:9-12` follows `prefers-color-scheme` on first visit and applies it before
  first paint. CSS re-declares the token block and sets `color-scheme: dark` (`site.css:15`).
