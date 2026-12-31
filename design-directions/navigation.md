# Navigation: a line instead of a menu bar

Design for SUH-22, on top of `768bbf03`. Nothing here is part of the live site.

| File | What it is |
| --- | --- |
| `navigation/navigation.html` | Prototype. Every page, with both options and today's site, five widths, light and dark. Links, search and the light/dark button work |
| `navigation/compare.png` | Both options on desktop and phone |
| `navigation/line.css` | Option A, to port |
| `navigation/menu.css` | Option B, for comparison only |

The prototype holds one note, and leaves out most of Grove's screenshots. Its note layout is a stand-in: SUH-23 designs the real one.

## Recommendation: A, the line

| | A. The line | B. Shared menu |
| --- | --- | --- |
| Inner pages | `Suhas / notes` | Hub, then notes, apps, about |
| Home page | Unchanged | Gains the same row, so notes, apps and about are each linked twice in the first screen |
| Fits the home window without scrolling | As today | 6px too tall at 1280 × 720 and 9px at 1024 × 768, as drawn |
| Reaching another section | One tap further, through home or the footer | One tap |

A keeps the home page as the only menu. B's one advantage is that extra tap.

## The line

```html
<header class="crumbs">
  <nav aria-label="Breadcrumb"><ol>
    <li><a href="/"><span class="word">Suhas</span><span class="vh"> Darsi, home</span></a></li>
    <li><a href="/notes"><svg class="slash" viewBox="0 0 18 30" aria-hidden="true">
      <path class="t" d="M3 28L15 2"/><!-- bead --></svg><span class="word">notes</span></a></li>
  </ol></nav>
  <div class="corner"><!-- Search, then light/dark --></div>
</header>
```

- The slash is a short thread with the section's bead strung on it. The beads are the ones on the home page.
- On a section's own page the second part is not a link: `<span class="here" aria-current="page">`, in ink. Everything else is `--muted`.
- 17px type. Each part is at least 44 × 44px. The row's middle is 34px from the top, level with home's light/dark button.
- It scrolls away with the page.
- **Pointing at a part:** the word turns ink with a thread under it. The bead grows to 1.35 and turns 20 degrees in 240ms. Reduced motion: no bead movement.

| Page | Line | Bead, inside the 18 × 30 slash |
| --- | --- | --- |
| Notes, every note | Suhas / notes | green: `rect x=4 y=10 w=10 h=10 rx=1.2` |
| Apps, Grove, Pocket Card, Swatchbook | Suhas / apps | orange ring: `circle 9,15 r=4.6`, 3px line, `--bg` inside |
| About | Suhas / about | violet: `M9 8.2L15.8 15 9 21.8 2.2 15z` |
| Printables | Suhas / printables | ink: `rect x=4.6 y=9 w=8.8 h=12 rx=1.2` |
| Uses | Suhas / uses | ink: `M7 9h4v4h4v4h-4v4H7v-4H3v-4h4z` |
| Page not found | Suhas / not found | none. The second part is not a link |

## Search and light/dark

- Words in the top right corner, "Search" and "Dark mode" or "Light mode": 15px, `--muted`, in the same place and style as home's button.
- Below 380px they become the existing icons, because "Suhas / printables" needs the room. The words stay as the buttons' names (visually hidden, not `display: none`).
- `⌘K` and the search box do not change. Without JavaScript both buttons are hidden, because neither works.
- The script that runs the light/dark button sits inside today's header. Keep it when the header goes.

## One left edge

Today home and About start at 382px on a 1440px screen, and every other page at 130px. Removing the bar alone would leave that jump. Now every page's line, title and intro start on the home letter's edge:

`--edge: max(0px, (100% - 676px) / 2)`

- Wider content (cards, lists, screenshots) still uses the 1180px frame below the intro.
- Uses: the gap beside its labels becomes 52px, so its lists meet the edge from 1228px. Printables: the single sheet starts on the edge.
- Titles sit 133px from the top on desktop. Home's greeting is at 134px in a 1440 × 900 window.
- On phones titles are at 93px. Home's greeting moves with the height of the window, for example 66px at 390 × 844.

## Footer

The slack thread and hub stay. Below them, on the same left edge:

1. In ink: Home, Notes, Apps, About, Email
2. Muted: Grove, Pocket Card, Swatchbook, Printables, Uses, RSS
3. © 2026 Suhas Darsi

Apps and Email are new. Email is a plain `mailto:` link to `site.email`. The home page does not link Printables, Uses or RSS itself, so the footer and search are how people find them.

## For the build

- Make every change in `src/` and `blood/`.
- `SiteHeader.astro` and `blood/frame.blood`: new header. Remove the `.topbar`, `.brand`, `.nav*` and `.top-*` styles, including their phone and print rules. Keep `.brand-mark`: the footer uses it.
- Do not name a class `.tools`: Swatchbook already has one.
- Breadcrumb data does not change. Notes already send Home, Notes and the note's title; no other page sends any.
- `nav` in `sections.ts` becomes the section names for the line. Search and `llms.txt` still use `apps` and `pages`.
- Tests to change: `navigation.spec.ts` expects a "Main" menu. Type sizes, `design.md` and `REPO_MAP.md` describe the old header.

### With SUH-23 (note pages)

- The note's own "← Notes" link repeats the line, so it should go. The reading time can stay.
- The note's column should start at `--edge`, with 56px above its first line (36px on phones).

## Checked

In Chromium, 11 pages in both options at 1440, 1024, 768, 390, 380, 379, 360 and 320px, light and dark (352 views): no sideways scroll, no script errors, nothing in the header overlaps, every header and footer control is at least 44 × 44px, text contrast is at least 6.3:1, and every title is on the shared edge. On one note at 320px: Tab order, a visible focus outline, and names for screen readers. With JavaScript off, the notes list keeps its line.

Not checked: Safari, Firefox, real phones, or a screen reader.
