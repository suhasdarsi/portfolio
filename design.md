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

- Paper Mono is the only typeface on every page but the home page (see below). The reading variant in
  `public/fonts/paper-mono-reading.woff2` builds on the bundled Paper Mono with its
  single-storey a and narrow space. See `public/fonts/OFL.txt` for the licence.
- Headings and prose use four widths inspired by iA Writer Quattro. Paper Mono’s
  `ss02` provides wide M and W forms (758 units). The new `ss05` narrows i, j, l, I
  and punctuation to 303 units and f, r and t to 454 units. Most letters keep their
  606-unit advance. Code, diagrams and controls retain their original spacing.
- Article paragraphs use 18px type, 1.6 line height and 20px gaps. Emphasis goes
  from weight 400 to 500. Page titles use 48px on desktop and 34px on phones.
- The full set of roles is in `tests/browser/type-roles.ts`. The browser typography
  tests measure the actual character widths for headings, prose and navigation.

## Layout

- The page frame is centred at a maximum width of 1180px with 24px minimum side padding.
- Articles use a 640px reading column with a 320px sticky rail. At 1000px and below the
  reading column is centred and the linked notes follow the article.

## The home page: The net

The home page is a short letter from Suhas, held by a small net. It is the one page with its own look
(`src/pages/index.astro`, `src/home/`; in Blood `home.blood`, `styles/home.css`, `scripts/home.js`,
`scripts/lib/net.js`). The approved prototype and spec are `design-directions/home-net.html` and `home-network.md`.
None of it applies to other pages.

- **Story:** the net draws itself, its hub comes loose, every line of text sags like slack thread, then the
  neighbours tie new threads and pull it tight. It plays once per load, in about 4 seconds. The text is readable and
  every link works throughout.
- **Exceptions to the site's rules:** no top bar, footer or search (the pages it links to have them); Podkova
  instead of Paper Mono; its own colours; movement longer than 300ms, for the net, the words that sag with it, the
  shape beside a link (500ms) and the preview card (800ms).
- **Type:** Podkova 400, Latin letters only, from `public/fonts/podkova.woff2` with `Podkova-OFL.txt` beside it.
  Greeting 60px (44px on phones), lead 27px (23px), letter 21px (19px), button and status 17px, theme switch 15px.
- **Layout:** a 676px letter. From 1280px the net hangs from both sides and cradles it; below that it sits underneath.
  At 760px and below the net is a different drawing, not a smaller one.
- **Links and beads:** nine links, nine beads. Each link shares its bead's colour and shape (circle, square, diamond,
  ring, triangle), so colour is never the only clue.
- **Colour**, light / dark: `--bg` `#ffffff` / `#1d1426`, `--card` `#ffffff` / `#2a1e36`, `--ink` `#241a2e` / `#f6eefb`,
  `--muted` `#665b70` / `#bfb0cb`, `--thread` `#8d8298` / `#87769a`, `--c1` red `#d92f55` / `#ff6f8d`, `--c2` green
  `#0f8a6d` / `#4fd0ac`, `--c3` violet `#7a47c9` / `#b794ff`, `--c4` orange `#d97a00` / `#ffb347`.
- **Controls:** the button cuts the hub loose or ties it back, and is unavailable until the net is still again.
  Beads can be pulled by mouse, or by finger starting sideways. Previews open for mouse and keyboard, from 560px.
- **Interrupted:** when the tab is hidden, the layout changes or reduced motion is switched on, the net goes
  straight to rest. With reduced motion nothing moves. Without JavaScript the letter and a still net show, no controls.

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

- A dotted background, fine border and rounded corners frame the diagrams. The article
  banner is 8/3 on desktop and 16/9 on phones. Custom diagrams have their own aspect ratios.
- Hover previews use a compact 15px title and description.

## Motion

- Hover/press responses only, apart from the home page (above); no response runs longer than 300ms (`site.css:290-291`). Two
  curves: `--ease-out: cubic-bezier(.23,1,.32,1)`, `--ease-spring: cubic-bezier(.34,1.36,.64,1)`
  (`site.css:293`). The limit is not site-wide: note figures run continuous loops
  (`.hf-link` 1.3s, `.hf-pulse` 2.4s, `.ill-ring` 3.6s, `.ill-walk` / `.ill-atk` 9s) plus
  scroll-driven rises (`.hf-rise`, `.gf-n`).
- Links and buttons animate colour/background/border/shadow/`translate`/`scale` globally, so a
  component only sets its hover or pressed value; pressed is `scale:.98` (`site.css:294-296`).
  Nothing changes size: header links draw a 1px underline via `scale`, icons grow to 1.12, rows shift `translate: 4px 0` (`site.css:299-309`).
- `@media (prefers-reduced-motion: reduce)` turns off every animation and transition on `.sd *`
  with `!important`, plus hides the travelling dots in figures (`site.css:316`, `201`, `235`,
  `262`).

## Dark mode

- A `.dark` class on `<html>`, toggled by the header's theme button, stored in `localStorage`
  under `theme` (`src/site/theme.ts`, `src/components/site/ThemeButton.astro:19-20`). With nothing stored,
  `ThemeInit.astro:9-12` follows `prefers-color-scheme` on first visit and applies it before
  first paint. CSS re-declares the token block and sets `color-scheme: dark` (`site.css:15`).
