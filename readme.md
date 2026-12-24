# Suhas Darsi — AI Security Notes

A focused collection of practical writing about AI security, agent systems, and network risk, written twice over: an Astro version, and the [Blood](https://blood-lang.org/) version in `blood/` that is published.

## 🚀 Project Structure

See [REPO_MAP.md](REPO_MAP.md) for the layout, commands and conventions. In short: `src/pages` holds the routes,
and the code behind them is grouped by feature — `src/site` (identity, URLs, sections), `src/notes`, `src/search`,
`src/pocket-card` and `src/swatchbook` — with the Cloudflare Worker for the form endpoints in `worker/`.

## 🛠️ Technologies Used

- [Blood](https://blood-lang.org/) — Builds the published site (see [blood/README.md](blood/README.md))
- [Astro](https://astro.build) — Static site builder for the reference version and local development
- [Bun](https://bun.sh) — Fast JavaScript runtime & package manager
- [TypeScript](https://www.typescriptlang.org) — Type safety
- [Vite](https://vitejs.dev) — Build tool (via Astro)
- [Obsidian](https://obsidian.md) — Local Markdown authoring and linked-note graph

## 🧞 Commands

Use Node `^22.23.4 || ^24.0.0 || >=26.0.0` and Bun. Install browser binaries with `bunx playwright install chromium` before running browser tests.

All commands run from the project root:

| Command          | Action                                         |
| :--------------- | :--------------------------------------------- |
| `bun install`    | Install dependencies                           |
| `bun dev`        | Start dev server at `localhost:4321`           |
| `bun build`      | Build production site to `./dist/`             |
| `bun run build:blood` | Build the published site to `./blood/dist/` (needs Blood 0.0.21) |
| `bun run deploy` | Build it and publish to Cloudflare |
| `bun preview`    | Preview production build locally               |
| `bun astro`      | Run Astro CLI commands                         |
| `bun run test`   | Run unit and build tests                       |
| `bun test:watch` | Run tests in watch mode                        |
| `bun run check`  | Run lint, typechecking, unit and browser tests |
| `bun audit`      | Check dependency vulnerabilities               |

See [dependency maintenance](docs/dependency-maintenance.md) for upgrade notes and compatibility exceptions.

## 📝 Writing in Obsidian

Open `content/` as a vault in Obsidian using **Open folder as vault**. The vault is configured to create new files at its top level, use shortest-path wikilinks, and update links when files are renamed.

### New notes

1. Create a note in Obsidian. New files default to `content/`.
2. The file name is the note's title and its address (`My Note.md` → `/notes/my-note`). No `title`, `author` or date is needed: `bun run notes publish` writes the date the day a note first goes live.
3. Run **Templates: Insert template** and select `_templates/note`, then fill in `description` and `topics`.
4. Write the note using normal Markdown and wikilinks.
5. Set `draft: false` when the note is ready to publish.

### Linked notes

- Link by the note's name: `[[AI as the Ultimate Hub]]`
- Add display text: `[[AI as the Ultimate Hub|AI as a hub]]`
- Link to a heading: `[[AI as the Ultimate Hub#The Implications|hub risks]]`
- A link to a note that is missing or still a draft shows as plain text. Builds fail only when a target is ambiguous.
- Obsidian block references such as `[[note#^block-id]]` are not supported.

### Draft notes

Set `draft: true` to exclude a note from generated pages, listings, search, and RSS. A draft with a past `dueDate` is published on the next build.

## 🌐 Deployment

This static site is deployed with [Cloudflare Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/). The GitHub workflow builds it with Blood, tests it and publishes it (see [Quality checks and publishing](#quality-checks-and-publishing)); `bun run deploy` does the same by hand, without the tests.

Cloudflare's own Git build can't build this version, because its image has neither Blood nor Clang. Keep it disconnected.

`wrangler.jsonc` declares `blood/dist` as static assets, with the Worker in `worker/` answering `/api/*`. Keep Astro in static mode; the Cloudflare Astro adapter is only needed for server-rendered routes.

Can also be deployed to any static host: Vercel, Netlify, GitHub Pages, etc.

## 🎯 Features

- **Digital garden structure** — Notes with wiki-style linking
- **Global search** — Local ranked search across all notes (title, description, body)
- **Dark/light mode** — System-aware with manual toggle, persisted in localStorage
- **Reading time** — Calculated from word count, displayed on note pages
- **Last updated timestamps** — Optional `updatedDate` field shows when a note was revised
- **RSS feed** — Available at `/rss.xml`
- **Responsive design** — Mobile-first, works across all screen sizes
- **SEO-friendly** — Open Graph, Twitter cards, sitemap, structured data
- **Build tests** — Validates build output, canonical URLs and the search index

---

_Built with ❤️ by Suhas Darsi_

## Quality checks and publishing

- `bun run lint` checks source and tests.
- `bun run test` runs unit and generated-site checks.
- `bunx playwright install chromium` installs the browser once.
- `bun run test:browser` builds the site and tests desktop and mobile Chromium, keyboard search, URL history, storage failures, preview images, viewport overflow, and accessibility in light and dark themes.
- `bun run check` runs the complete suite. Automated accessibility checks supplement manual keyboard and screen-reader review.

The `Quality and publishing` GitHub Actions workflow checks pull requests and main-branch pushes. After checks pass on main, it deploys the exact tested `blood/dist` artifact to Cloudflare. It also rebuilds and publishes daily at 00:17 UTC (05:47 India time), so due drafts are published on the next successful run. GitHub schedules can run late; they are not exact-time publishing guarantees.

To activate publishing, commit the workflow to the default branch and configure repository secrets `CLOUDFLARE_API_TOKEN` (scoped to deploying this Worker) and `CLOUDFLARE_ACCOUNT_ID`. Avoid a second automatic production deploy in Cloudflare that bypasses these checks. In GitHub branch protection, require the workflow's `checks` job before merging. Manual runs are available through Actions → Quality and publishing → Run workflow.

## Search links and previews

Search (the header button or Cmd/Ctrl+K) ranks notes by title, description and full text from `/search.json`, alongside the apps and pages. `/notes?topic=AI+Security` opens a shareable topic filter.

Each published note receives a generated 1200×630 PNG at `/og/<note-id>.png`, referenced by Open Graph and Twitter metadata. Published notes are included in the sitemap; unpublished notes and their preview images are omitted.

## Article revisions

Add factual changes to a note's frontmatter when you revise it:

```yaml
revisions:
  - date: '2026-09-05'
    summary: 'Describe the substantive change you actually made.'
```

The article displays these entries in a collapsible revision history, newest first. Its updated date and structured metadata use the latest revision or explicit `updatedDate`. Leave `revisions` out when there is no recorded history.
