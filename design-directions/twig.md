# Twig's page

Design for SUH-27: the Grove page becomes Twig's, true of Twig 0.34.0. Made on top of `68c5aba0`.

Built in `src/pages/twig.astro` and `twig_page` in `blood/pages.blood`. The pictures are in `public/twig/`; `twig/make-pictures.sh` draws
them again.

The page keeps its structure, sizes and tokens. Only what is below changes.

## Address

`/twig`, with `/grove`, `/grove/` and `/grove.html` sent to it by a 301 in `public/_redirects`. This was a suggestion in the issue, not the owner's
decision. To keep `/grove` instead, leave out the redirects and the new address; nothing else depends on it.

## Words

| Where | Copy |
| --- | --- |
| Title | Twig — A Fast Outliner for Mac on Plain Markdown |
| Description | Twig is a free, open-source outliner for Mac: blocks, links and daily notes kept as plain Markdown files on your own computer. |
| Heading | Twig |
| Under the buttons | Formerly Grove. Free, MIT licensed. Needs Apple silicon and macOS 13 or later. macOS blocks the first launch: [how to open it](#first-launch). |
| Plain files | Every page is a Markdown file in a folder you choose. Twig changes only the lines you edit and never rewrites a file you didn’t touch. |
| Links, Search | As now |
| Set it up your way | Follow the system’s light or dark, or keep one. Choose a font and size for your notes, and change the keyboard shortcuts. |
| Fast on large graphs | Twig is written in [Blood](https://github.com/anomalyco/blood). Both figures are for a graph of 100,000 blocks, in pages of 50, on an Apple M4. They were measured without a window, and each is the median of three runs. |
| Figures | **70 ms** to load 100,000 blocks and lay out the first page · **1.6 ms** for a keystroke and the frame it draws |
| Start your own outline | Open a folder of Markdown, or an existing Logseq graph, and write. |
| The first launch | Twig is not signed with an Apple developer certificate, so macOS blocks the first launch. 1. Download the file that starts with **twig-**, open it and drag Twig to Applications. 2. Open Twig. macOS blocks it. 3. Go to System Settings, Privacy & Security, and click “Open Anyway”. |
| Apps, home page | "Grove" becomes "Twig"; the rest stays |
| Search, footer, `llms.txt` | Title "Twig". Keywords keep "grove". Summary ends "Formerly Grove." |

Alt text is in the page itself. The share image is the site's own and names no app, so it does not change.

Taken out because the README at `v0.34.0` does not say it: Go, GPU drawing, "no browser inside", "laid out the way Logseq reads it",
"nothing leaves your Mac except an update check", the save time, four themes, a separate interface font.

The release page offers two files, `twig-…` and `grove-…`. The second is for updating old copies, so step 1 names the first.

## Layout

- **Figures:** two columns, not three; one column at 760px and below, as now.
- **The first launch** (`#first-launch`): inside the closing card, below the buttons, full width, 24px under a 1.6px `--thread` line.
  Heading `h3`, 18px, 600, `--ink`. Text and numbered list 18px, 1.42, `--muted`, at most 34em wide. 10px between parts, 6px between steps.
- **Pictures:** each has a light and a dark version, shown with the site's theme. Before, only the large one did. Borders stay.
- **Links in text** use `.tlink`.
- Same left edge as every page: 382px at 1440, 174px at 1024, 24px at 390.

## States

The page is static: no loading, empty or error state, and no permissions. Pictures keep their space while they load (width and height set)
and have alt text if they fail. Buttons and links use the site's hover, pressed and focus styles.

## Pictures

Drawn by the released app itself (`twig-0.34.0-arm64.dmg`) without a window, using the demo notes at the same tag. The pictures in the
`grove` repository were not used: they were last drawn on 24 and 25 December 2026, before the Go version was removed.

| Name (and `-dark`) | Shows | Window |
| --- | --- | --- |
| `page` | Garden plan | 1120 × 700 |
| `today` | The journal for 4 December 2026 | 800 × 500 |
| `references` | Garden plan, scrolled to its linked references | 800 × 500 |
| `search` | ⌘K with "garden" typed | 800 × 500 |
| `settings` | Settings, Appearance | 800 × 500 |

All are 1600 × 1000 WebP. To take them again for a new release, from its disk image and its tag:

```sh
make-pictures.sh /path/to/Twig.app /path/to/grove/docs/demo public/twig
```

It uses a throwaway home folder and a copy of the notes, so your own notes and settings are not touched. The names do not mention a theme
or version, so new pictures drop in without a change to the page. Look at each one: alt text may need a new word.
