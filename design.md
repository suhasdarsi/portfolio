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

- Paper Mono is the site's only typeface. The reading variant in
  `public/fonts/paper-mono-reading.woff2` builds on the bundled Paper Mono with its
  single-storey a and narrow space. See `public/fonts/OFL.txt` for the licence.
- Headings and prose use four widths inspired by iA Writer Quattro. Paper Mono’s
  `ss02` provides wide M and W forms (758 units). The new `ss05` narrows i, j, l, I
  and punctuation to 303 units and f, r and t to 454 units. Most letters keep their
  606-unit advance. Code, diagrams and controls retain their original spacing.
- Article paragraphs use 18px type, 1.6 line height and 20px gaps. Emphasis goes
  from weight 400 to 500. Page titles use 48px on desktop and 34px on phones.
  The home headline ranges from 36px to 56px.
- The full set of roles is in `tests/browser/type-roles.ts`. The browser typography
  tests measure the actual character widths for headings, prose and navigation.

## Layout

- The page frame is centred at a maximum width of 1180px with 24px minimum side padding.
- The homepage pairs the opening statement with the orbit illustration above a featured note.
  The recent notes and graph sit side by side above 900px.
- Articles use a 640px reading column with a 320px sticky rail. At 1000px and below the
  reading column is centred and the linked notes follow the article.

## Colour

Defined on `.sd` (`site.css:13`), overridden by `.sd.dark` / `.dark .sd` (`site.css:15`):

| Token | Light | Dark | Purpose |
| --- | --- | --- | --- |
| `--bg` | `#faf9f6` | `#131417` | Page background: warm cream paper |
| `--surface` | `#fffefa` | `#1a1c20` | Raised surfaces: fields, cards, callouts, dialog |
| `--soft` | `#f0efeb` | `#22242a` | Hover washes, covers, avatar, chips |
| `--ink` | `#191a1d` | `#f3f2ec` | Headings, primary text, solid buttons |
| `--body` | `#424348` | `#d0d1d4` | Reading text, ledes |
| `--muted` | `#5a5b60` | `#b2b3bc` | Secondary text, nav, descriptions |
| `--faint` | `#68696e` | `#9c9da7` | Meta, labels, captions |
| `--line` | `#e2e1dc` | `#303238` | Hairline borders and dividers |
| `--line-strong` | `#cccbc7` | `#494b54` | Emphasised borders, link underlines |
| `--accent` | `#244bd5` | (same) | Raw accent; marks and hub fills |
| `--accent-text` | `var(--accent)` | `#91acff` | Accent as *text*: links, stages, hover |
| `--focus` | `var(--accent)` | `var(--accent-text)` | 2px focus outline, selection, caret |
| `--alert` | `#b42318` | `#ff7b6b` | Warnings, failed / attacked nodes, alert waves |
| `--control` | `#747883` | `#7d818c` | Form field border |
| `--graph-line` | `#868a94` | `#747883` | Note-graph links |
| `--series-1/2/3` | `var(--accent-text)` / `#95560a` / `#2b6e4f` | same / `#e0a35a` / `#6fc49b` | Note series dot colours |

`--accent` is not lifted in dark mode; only the *text* variant brightens.

## Cards

- Recent notes use borderless rows with a square cover diagram beside the summary.
  On narrow phones, text wraps around the diagram.
- A dotted background, fine border and rounded corners frame the diagrams. The article
  banner is 8/3 on desktop and 16/9 on phones. Custom diagrams have their own aspect ratios.
- The title uses the accent colour on hover. Stage and date sit below the summary.
  Hover previews use a compact 15px title and description.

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
