# Home page: three takes on the failing network

**The owner chose The net on 31 December 2026.** Two hubs and Six hops are kept for reference only. They still contain a booking link that no longer works, so do not copy their closing paragraph.

Design only. Nothing here is part of the live site. Each prototype is one self-contained HTML file: open it in a browser and reload to replay the opening.

The shared story: a small network draws itself, one hub fails, the page's own words react, and the page settles into a calm letter with every link working. The takes differ in how the network survives.

| File | How it survives | What the words do | Look |
| --- | --- | --- | --- |
| `home-two-hubs.html` | A backup takes over | Shake loose and grey out, then return as the wires reach them | Paper Mono, today's cream and blue |
| `home-net.html` (recommended) | The neighbours catch the load | Every line sags like slack thread, then pulls tight | Podkova, white and four thread colours |
| `home-six-hops.html` | The message goes the long way round | The ink fades until the letter arrives | Alegreya, airmail blue and pillar-box red |

**Why the net.** The failure happens to the text itself, so the idea is clear without reading an explanation. It has the warmth and playfulness of the reference, and beads can be pulled by finger, so the phone version loses little. It costs a new typeface and a small rope simulation (no library).

## Shared rules

- **Content:** one letter, nine links: SuperAlign, latest note, all notes, tiny apps, printables, About, email, LinkedIn, X. The invitation to get in touch is "Email me at" with `site.email`; there is no booking link. The latest note's title, date and drawing should come from the notes data when built.
- **Opening:** plays once per load and takes about 4 seconds. Text is there from the first frame and links work throughout.
- **Reduced motion:** the finished page shows at once. Buttons still work and change state without movement.
- **No JavaScript:** the letter and all nine links work. The net and the mailboxes show as still drawings; the hubs and all controls are left out.
- **Link preview:** mouse hover or keyboard focus, 264px wide, 14px above the link (24px below when there is no room above). It stays while pointed at, leaves after 140ms, and closes with Escape.
- **Phone:** no previews. One tap opens the link. Below 560px previews never show, even with a keyboard.
- **Focus:** 2px solid outline, 4px offset. Order follows the letter, then the drawing's controls.
- **Copy address:** changes to "Copied" for 1.8 seconds. If the browser refuses, the address is selected and the button says "Selected, now copy".
- **Status line:** one sentence under the drawing says what happened. Screen readers hear it only after the visitor presses something, not during the opening.

## Two hubs

- **Layout:** 600px letter on the left, hubs on the right, 7vw side padding. Below 1100px the hubs sit under the letter and the wires run down a 34px gutter on its right.
- **Type:** Paper Mono. Greeting 56px (38px phone), lead 22px (19px), text 18px (17px).
- **Colour:** existing tokens. Failure uses `--alert`.
- **Controls:** each hub turns on or off. If both are off, the other hub restarts by itself after about 2 seconds.
- **Link hover:** the link's own wire thickens, a pulse runs along it, the other wires fade.

## The net

- **Layout:** 676px letter in the centre. From 1280px the net hangs from both sides and cradles the letter; below that it sits underneath. Phones get their own net, not a scaled one.
- **Type:** Podkova 400. Greeting 60px (44px phone), lead 27px (23px), text 21px (19px).
- **Colour, light / dark:** background `#ffffff` / `#1d1426`, ink `#241a2e` / `#f6eefb`, muted `#665b70` / `#bfb0cb`, thread `#8d8298` / `#87769a`, red `#d92f55` / `#ff6f8d`, green `#0f8a6d` / `#4fd0ac`, violet `#7a47c9` / `#b794ff`, orange `#d97a00` / `#ffb347`.
- **Beads:** nine, one per link. Each link owns one bead, matched by colour and shape, so colour is never the only clue.
- **Controls:** "Cut the hub loose" and "Tie the hub back". While the net is moving on its own, the button is faded and marked `aria-disabled`, and presses do nothing.
- **Pulling beads:** by mouse in any direction, or by finger starting sideways. A swipe up or down that starts on a bead scrolls the page. Pulling is decoration, so it has no keyboard version.
- **Link hover:** its bead lifts and grows, the rest of the letter goes quieter, and a card swings from a pin.

## Six hops

- **Layout:** letter and stamp in a 900px sheet, network of mailboxes below, airmail edge along the top. Phones get their own map.
- **Type:** Alegreya 400. Greeting 62px (46px phone), lead 28px (24px), text 22px (20px).
- **Colour, light / dark:** background `#dbe9f4` / `#10203b`, ink `#14284b` / `#eaf2fb`, muted `#435a7b` / `#adc0da`, faded ink `#4a6080` / `#93a8c6`, card `#f7fbfe` / `#29466c`, red `#d4293a` / `#f0566a`, yellow `#f2b418` / `#f5c246`, green `#23906a` / `#48b98d`.
- **Controls:** any mailbox or the sorting office can be closed. The letter then really finds the shortest way left. If there is none, the page says so and asks for a box to be opened.
- **Link hover:** wavy underline like a postmark, and a stamp as the preview.
- **Placeholder:** `[your city]` is for the owner to fill in, or remove.

## Carrying the style to other pages

- **Note pages:** keep the 640px reading column and sticky rail. Body text and headings take the chosen typeface at 20 to 21px. The existing note graph is redrawn as wires, threads or postal routes. No opening animation: a note is for reading.
- **Notes list:** keep one line per note, grouped by month. The hover link between a line and its dot in the graph becomes the chosen hover (wire, lifted bead or stamp).
- **About:** the same letter layout, with roles as a short list beneath it.
- **Header:** the home page has none. Other pages keep it. Uses, search and RSS leave the home page, so About and the footer must link to them. Printables stays in the letter and should be in the footer too.

## Rules in `design.md` that would change

| Rule today | Two hubs | The net | Six hops |
| --- | --- | --- | --- |
| Paper Mono is the only typeface | Stays | Podkova for reading and headings; Paper Mono for code | Alegreya for reading and headings; Paper Mono for code |
| Colour tokens | Stay | All replaced | All replaced |
| Nothing over 300ms | Exception for the home opening, hub changes and hover pulse | Exception for the opening, the net and the card swing | Exception for the opening and letter flights |
| Home pairs headline, orbit and note cards | Replaced by the letter | Replaced by the letter | Replaced by the letter |

`tests/browser/type-roles.ts`, the motion test and the `blood/` copy of the site would need matching changes in any direction.

## Fonts and artwork

- Paper Mono: SIL Open Font License, already in `public/fonts`.
- Podkova and Alegreya: SIL Open Font License, from Google Fonts, embedded as Latin subsets.
- All drawings were made for this work. The latest note's preview is based on its existing cover in `src/notes/cover.ts`. Nothing is taken from the reference site.
