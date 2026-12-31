# Share images in the net's look

Design for SUH-21. Nothing here is part of the live site. It extends `the-net-site.md`.

| File | What it is |
| --- | --- |
| `share-images/index.html` | Every picture, full size and at 300px, with a switch for the safe area |
| `share-images/render.ts` | Draws them: `bun design-directions/share-images/render.ts`. Its numbers are the spec; where this file is silent, copy it |
| `share-images/pictures/` | The site image, the 17 published notes, and three test titles |

## Both cards

- 1200 × 630 PNG, light colours only, white ground, no panel or frame.
- Everything stays at least 48px from every edge. All words stay at least 72px from the sides.
- Podkova 400, and 600 for the name on a note. Text is drawn as outlines, with kerning on and ligatures off.
- Colours are the light theme's: ink `#241a2e`, muted `#665b70`, thread `#8d8298`, green `#0f8a6d`, violet `#7a47c9`, orange `#d97a00`, red `#d92f55`.

## The site image

The home page as a visitor first sees it: the hub has come loose and three red threads hold the net.

| Part | Where | Size |
| --- | --- | --- |
| `Suhas Darsi` | x 214, baseline 136 | 92 |
| `I study how AI systems fail,` | x 216, baseline 214 | 58 |
| `and how to deploy them safely.` | x 216, baseline 280 | 58 |
| Net | the wide net at rest, scaled .92, moved to 48,304 | |

Threads 3.5px, emergency threads 5px in red and on top. Beads radius 16, pegs 6, hub 25. Beads keep their home page shapes and colours. The words are `site.name` and `site.headline`; break the headline after its comma.

## A note's image

| Part | Where |
| --- | --- |
| Top thread | y 84, from x 72 to a 6px ink peg at x 1128, 3px. It breaks for the label, ending at x 112 and starting again 18px after it |
| Series bead | on the thread at x 88. Violet circle r 13, orange square r 14, green diamond r 13, or an ink ring (r 10.5, 5px line) for no series |
| Label | x 128, baseline 93, 28px, muted: `{series} · {n} min read`, or `Note · {n} min read` without a series. No reading time: leave out the dot too |
| Title | x 72, centred between y 144 and 486 |
| Name | hub r 22 at 94,540, then `Suhas Darsi` at x 130, baseline 551, 34px, weight 600 |
| Drawing | in the box 716,144, 412 × 414 |

**Title.** The largest even size from 92 down to 56 at which it fits 590px wide, 300px tall and four lines; leading 1.06. The height is `size × (.589 + 1.06 × (lines − 1))`. Then narrow the box in 8px steps while the line count holds, so lines are even. If 56 is still too big, keep four lines and end with an ellipsis; a word wider than the box is cut the same way. Use `curl` for apostrophes.

At 300px wide the smallest possible title is 14px. Today's titles run from 66 to 92, which is 16.5px to 23px.

**Drawing.** It is the note's own `noteCover`, so a new note gets its image with no extra step, and the build still stops if it has no cover. Scale the drawing's own bounds to fill the box, up to 2.3 times, and centre it. Bounds ignore line widths, bead minimums and the gates' rotation. Sizes below are final pixels, so divide by the scale.

| Class | Look |
| --- | --- |
| line | thread, 3.5px, round ends |
| line `bad` | red, 5px |
| line `cut` | as its colour, dashes 2 on, 10 off |
| `zone` | no fill, thread, 3px, dashes 8 on, 10 off |
| `n` / `hub` / `gate` / `bad` | filled ink / violet / orange / red, no outline. Circles are at least r 9 |

Red comes only from `bad`, which the covers use for what failed or is under attack.

## Addresses and descriptions

- Files stay at `/og/site.png` and `/og/<note>.png`. Pages point to them with **`?v=2`**, in `og:image`, `twitter:image` and the note's structured data. Keep the 2 in one constant per version of the site, and raise it whenever the look changes. The addresses without it keep working.
- Why: Facebook only replaces a picture when its address changes ([its guide](https://developers.facebook.com/docs/sharing/webmasters/images)), and X caches pictures by address too.
- `og:image:alt` and `twitter:image:alt` are the page title today, so About's says "About Suhas Darsi…" over the home page picture. New text:
  - Site image, on every page that uses it: `Suhas Darsi. I study how AI systems fail, and how to deploy them safely. Below, a net of threads and beads whose hub has come loose.`
  - Note image: `{title}, a note by Suhas Darsi, with a line drawing of a network.`

## For the build

- **Blood's fonts.** It needs still TrueType files. This makes one that has the tables `font.blood` reads (kerning type 2, character map format 4):
  `uvx --from 'fonttools[woff]' fonttools varLib.instancer public/fonts/podkova.woff2 wght=400`, then save it without its `woff2` flavour as `blood/fonts/Podkova-400.ttf`; the same for 600. Add the licence. The three Paper Mono files are used only by the share card, so they can go; Geist Serif stays for the Wallet pass.
- **Blood's drawing.** Its SVG package has no style sheets or dashes, so keep `colour_figure` and `dashes`. Dashes have round ends, which add the line's width to each dash.
- **The net.** `still_nets` in `home.blood` already holds the wide net at rest. Use it.
- **Same pictures.** Two programs draw the pixels, so compare the numbers (title size and lines, places, colours), then the pictures with a small tolerance. Do not expect equal files.
- **Tests that change:** `share-card.test.ts` (four lines, 300px tall), `publishing.test.ts` and `seo.test.ts` (both read the image address, now with `?v=2`), and Blood's `site_tests.blood`. Add: no `bad` in a cover means no red in its image, and the words above in the alt text.
- **Shared files:** the address and alt text live in `SiteHead.astro`, `notes/[slug].astro`, `frame.blood` and `pages.blood`, outside this issue's own list. Touch only those lines. The note pages issue may be editing the last two note files.
- `site.headline` and `HEADLINE` feed this picture; do not change them.

## When apps pick up the new picture

Nothing changes until the build is published. Links already posted or sent generally keep the old picture. New shares:

| App | What happens | To hurry it |
| --- | --- | --- |
| Facebook | Keeps its copy of a page | Paste the link in the [Sharing Debugger](https://developers.facebook.com/tools/debug/), press Scrape Again |
| LinkedIn | About 7 days by common report; LinkedIn's own figure not found | Paste the link in the [Post Inspector](https://www.linkedin.com/post-inspector/) |
| X | About every 7 days, by its guide | Wait |
| WhatsApp, iMessage, Slack | Unknown | Nothing found |

The owner needs to do nothing. Optional, after publishing: put the home page and any note about to be shared through the first two tools.

## Checked

- All 17 published notes and three test titles, looked at full size or at 300px. The longest (60 characters) and shortest (22) both fit whole.
- Contrast on white: ink 16.6, muted 6.4, thread 3.6, orange 3.1, green 4.3, violet 5.9, red 4.7. Words use only ink and muted.
- The preview page at 1440, 1024, 768, 390 and 320px, light and dark, in Chromium: no sideways scroll, missing pictures or script errors.
- **Not checked:** the pictures inside real apps, and Blood's drawing of them. Apps that crop to a square will cut the title; no wide picture avoids that.
