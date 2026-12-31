# The site in Blood

The whole site again in [Blood](https://blood-lang.org/): the static build, the feeds, the share cards, the form
endpoint and the command-line tools. It reads the same `content/` and `public/` as the Astro version
beside it, and makes the same pages. This is the build that Cloudflare serves; the TypeScript Worker in `worker/` still
answers the form endpoint there.

## Commands

Install Blood 0.0.21 (see blood-lang.org) and Clang 16 or newer. Then, from this folder, run `blood pkg fetch` once and:

| Command | What it does |
|---|---|
| `blood run -- build` | make the site in `dist/` |
| `blood run -- serve [--port 8080] [--public]` | serve `dist/` and the form endpoint |
| `blood run -- notes` | list every note: live, changed, new, removed or still a draft |
| `blood run -- notes publish` | check the site builds, commit the changed notes and push them |
| `blood run -- wallet pass [--contact f] [--output f]` | sign your own contact card |
| `blood run -- wallet preview` | serve on port 4324, signing real passes with the local credentials |
| `blood run -- pocket-art` | redraw `public/wallet/` |
| `blood check` · `blood test` · `blood lint` | the checks |
| `blood build` | compile everything into one program, `./portfolio`, which takes the same commands |

Wallet passes are signed by the `openssl` command, so that has to be installed. `notes` needs `git`.

## Settings

All are environment variables, with the names the Cloudflare Worker uses.

- `CI`: when set, `build` refuses a published note that has no date.
- `WALLET_SIGNER_CERT`, `WALLET_SIGNER_KEY`, `WALLET_WWDR_CERT`: PEM text. Without them `/api/wallet` answers 503.
- `CLIENT_IP_HEADER`: the header your proxy puts the visitor's address in, such as `CF-Connecting-IP`. Set it only when
  the proxy always overwrites that header. Without it, all visitors share one rate limit.
- `WALLET_CREDENTIAL_DIR`: the folder with your own signing files; `~/.wallet-contact` if unset.

## Hosting

`wrangler.jsonc` in the folder above points Cloudflare at `dist/`, with the TypeScript Worker behind `/api/`. From there,
`bun run deploy` builds and publishes, and the GitHub workflow does the same after its checks pass. To run `serve` instead, put it behind a proxy that ends TLS and passes the `Host` header on, and under a supervisor that restarts it:
in Blood a failed runtime check ends the process.

Blood is pre-alpha. On Cloudflare it only runs while the site is being built; `serve` makes no outbound connections.

## Layout

- `main` commands · `build` puts the files together · `server` and `api` answer requests · `publish` the notes command
- `notes`, `markdown`, `diagrams`, `netfig`, `graph`, `force`, `cover`: from the vault to HTML and drawings
- `pages`, `openings`, `graph_view`, `printables`, `frame`, `feeds`: the pages
- `share_card`, `font`: the share pictures, set with the fonts in `fonts/`. Podkova there is made from `public/fonts/podkova.woff2`:
  `uvx --from 'fonttools[woff]' fonttools varLib.instancer podkova.woff2 wght=400`, then saved without its `woff2` flavour
- `contact`, `web_address`, `wallet`: checking the form, and Wallet passes
- `html`, `css`, `assets`, `text`, `site`: shared parts
- `styles/`, `scripts/`: the CSS and the browser's JavaScript. `data/`: Swatchbook's list and the notes' opening
  drawings

The form checks values in the browser too: `scripts/lib/contact.js` repeats the rules in `contact.blood`. Change both
together. `data/`, `styles/` and `scripts/` are copies of what the Astro
version keeps in `src/`, so a change to one has to be made in the other while both exist: the stylesheets as they are, the
scripts as TypeScript compiles them. The two builds give the same HTML, tag for tag. The same goes for a new note's cover: draw it in `cover.blood` and in `src/notes/cover.ts`, or the build stops. Its opening drawing
is drawn once, in `src/notes/openings.ts`; `bun scripts/build-openings.ts` writes the copy in `data/`.

## Differences from the Astro version

- Images in notes keep their format instead of becoming WebP.
- Dates on pages are in UTC.
- `notes publish` keeps back Markdown in hidden folders other than `_templates`, such as `_drafts`.
- A misspelled `draft` value, or a `%%comment%%` that is never closed, stops the build.
