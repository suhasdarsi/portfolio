<!-- commit: 68c5aba0 -->
# suhas-darsi-portfolio — personal site: AI-security notes plus tiny apps (Pocket Card, Swatchbook) and Twig's landing page

## Stack
Astro 7 (static, `build.format: 'file'`), TypeScript, Bun, plain CSS, Cloudflare Workers static assets + a small Worker for
`/api/*`. Markdown via `@astrojs/markdown-satteri` with local plugins. Vitest (unit + build) and Playwright (desktop + Pixel 7).

## Commands
- install: `bun install` (sets the pre-commit hook: lint + typecheck; browsers once: `bunx playwright install chromium`)
- dev: `bun run dev` · build: `bun run build` · preview: `bun run preview`
- typecheck / lint / dead code: `bun run typecheck` · `bun run lint` · `bun run deadcode`
- test: `bun run test` (Vitest; builds the site twice) · browser: `bun run test:browser` (builds, serves on 4322) · all: `bun run check`
- notes: `bun run notes` (what's live, changed, draft) · `bun run notes publish` (checks, commits, pushes on `main`)
- Blood version, the one published (Blood 0.0.21; `blood pkg fetch` in `blood/` once): `bun run build:blood` → `blood/dist/` · in
  `blood/`: `blood check`, `blood test` · test its output: `SITE_DIST=blood/dist bun run test` / `test:browser` · publish: `bun run deploy`
- Wallet: `bun scripts/build-pocket-art.ts` · `bun scripts/build-wallet-pass.ts` · `bun scripts/preview-wallet.ts`

## Layout
- `src/styles/site.css` — the look of every page; rules in `design.md`, spec in `design-directions/the-net-site.md`. Only the home page
  (`src/pages/index.astro`) and `CopyLink.astro` have styles of their own.
- `src/pages/` — routes only. Home is a letter held by a moving net, with no header, footer or search.
- `src/home/` — `net.ts` (rope simulation, build and browser), `drawings.ts` (beads, the still net, preview pictures), `page.ts`
  (the net's states, previews, "the internet" popover).
- `src/site/` — `site.ts` (name, URL, profiles, `roles`, `absoluteUrl`, `isIndexed`), `sections.ts` (the sections in the line at the
  top of a page; footer, search and llms.txt links), `structured-data.ts`, `format.ts` (`curl`, dates), `theme.ts`.
- `src/notes/` — `publishing.mjs` (`noteHref`, draft rule), `notes.ts` (`getNotes`, links, reading time), `series.mjs` (which bead a series
  has), `openings.ts` + `playable.ts` (the labelled drawing at the top of each note and beside the notes list; `playable.ts` is the
  part the browser uses), `cover.ts` (small covers, for previews and share images), `graph.ts` (layout of the note graph),
  `share-card.ts` (og:image; its address and alt text are in `src/site/share-image.ts`). Markdown plugins: `wikilinks.mjs`,
  `obsidian.mjs` (callouts, highlights, comments, embeds, inlined `.svg`), `frames.mjs` (scrolling frames for tables and code),
  `diagrams.mjs` + `netfig.mjs` (mermaid → figures; `%% animate` makes one that can play).
- `src/components/` — note page parts: `Opening`, `PlayOpening`, `ReadingGuide`, `NoteGraph`, `NoteSheets` (beside the notes list),
  `NotePreviews`, `PlayFigures`, `CopyCode`, `ContactCta`; `site/` has `SiteHeader` (the line "Suhas / notes", no menu), footer,
  search, theme button and `HubMark` (the site's mark).
- `src/search/`, `src/pocket-card/`, `src/swatchbook/`, `src/printables/` — each feature's data and logic.
- `content/` — the Obsidian vault: every `.md` is a note, except in folders starting with `_` or `.`.
- `blood/` — the same site in Blood, and the one visitors see (own README and tests). Its `styles/`, `scripts/`, `data/` are copies.
- `worker/` — `/api/wallet` behind a shared same-origin/JSON/rate-limit gate. `scripts/` — `notes` command, Wallet tooling, git hook.
- `tests/` — unit/build; `tests/browser/` Playwright; `tests/quality/` SEO/readability/styling verifiers over `dist/`.

## Entry points & data flow
- `content/*.md` → `getNotes()` (published, newest first) → pages, `/rss.xml`, `/llms.txt`, `/search.json`, `/og/<id>.png`.
- `SiteHead` owns the `<head>`; canonical, robots and sitemap all come from `absoluteUrl` / `isIndexed`.
- Pocket Card → `POST /api/wallet` (signs a pkpass).

## Conventions & gotchas
- **A change to `src/` has to be made in `blood/` too.** `styles/site.css` and `styles/home.css` are copies, `scripts/*.js` are the page
  scripts run through TypeScript, and markup is written again in `*.blood`. The two builds give the same HTML, tag for tag.
- After changing the note schema, a Markdown plugin or an inlined SVG, delete `.astro/data-store.json` and
  `node_modules/.astro/data-store.json`: both builds and the dev server reuse old note HTML.
- Every published note needs a cover in `src/notes/cover.ts` and `blood/cover.blood`, and an opening drawing in
  `src/notes/openings.ts` (then `bun scripts/build-openings.ts` writes Blood's copy, `blood/data/openings.json`), or the build throws.
- A note's file name is its title and address (`title` / `slug` override); `line` is its one-line description for
  lists. `notes publish` writes `pubDate`. A `[[link]]` to a draft is
  plain text. Titles are curled (`curl`) wherever they show, but stay straight in search, feeds and structured data.
- Every direct child of `main` starts on `--edge` (`.page > main > *` in `site.css`; tested on every page): don't give a page its own left margin.
- Series, shapes and colours: a series keeps one bead everywhere; three are defined. Red is only for failure.
- Nothing in a note moves until "Play the drawing"; nothing outside the home page takes over 300ms (tested).
- Every text must fit a role in `tests/browser/type-roles.ts` (`bun run fonts`); mark drawings of other things `data-type-drawing`.
  Colour literals go in the tokens, or the allowlist in `tests/quality/styling.test.ts`.
- Share images: spec in `design-directions/share-images.md`. `share-card.ts` reads `public/fonts/podkova.woff2`; `share_card.blood` reads
  still copies in `blood/fonts/`. With `SITE_DIST` set, `tests/share-card.test.ts` compares the two builds' pictures. When the look
  changes, raise `LOOK` and `SHARE_LOOK` (the `?v=` in the address). A cover may only hold lines, circles and rectangles.
- The graph's focus listeners are on `.stage`, not the `<svg>`: Chromium makes an svg that listens for focus a Tab stop. Its layout keeps
  a corner clear for the zoom buttons (`reserve`), so change both together.
- `touch-action` goes on an `<svg>`, never a shape inside it: Chromium ignores it there.
- Never build URLs by hand: `noteHref`, `absoluteUrl`. New page or app: add it to `sections.ts` (and `blood/site.blood`).
- The one call to action is an email button (`ContactButton.astro`, `contact_button` in `blood/frame.blood`).
- Twig (formerly Grove; its repository is still `suhasdarsi/grove`) has its page at `/twig`; `public/_redirects` sends `/grove` there. Copy,
  and how to retake the pictures in `public/twig/`: `design-directions/twig.md`. Claims must match the README at the released tag.
- Dependency pins are explained in `docs/dependency-maintenance.md`. Unit tests run one file at a time because two build the site.
