# Notes and the notes list, as one calm column

Design for SUH-23. Nothing here is part of the live site. It changes `the-net-site.md` only where this file says so.

Open these in `reading/` (a double-click works):

| File | What it is |
| --- | --- |
| `note-long.html` | A long note: 9 sections, a table, 2 figures, footnotes. Its drawing can be played with |
| `note-short.html` | A short note: 3 sections. Its drawing can be played with |
| `notes.html` | The notes list |
| `elements.html` | Every other element a note can hold: callouts, code, quote, picture, sheet |
| `openings.html` | All the opening drawings, wide and tall |

To build from:

| File | What it is |
| --- | --- |
| `reading.css` | Everything that changes. It loads after `site.css`, a copy of `src/styles/site.css` at `768bbf03` with only the font addresses changed |
| `openings.mjs` | The drawings. Port it as `src/notes/openings.ts` and in `blood/` |
| `reading.js` | Behaviour. New parts are marked `NEW` |
| `page.js`, `notegraph.js` | Bundled scripts, so the pages open as files. Do not port |

The "Suhas / notes" line, the theme button and the footer are placeholders. The navigation issue owns them.

## Where everything went

| Part | Before | Now | Why |
| --- | --- | --- | --- |
| Contents, with a mouse, from 1001px | Names always shown in a 320px rail | Beads on a thread in the left margin, beside the text only. Pointing or tabbing shows the names | You can still see how far you are and jump anywhere, with no words beside the text |
| Contents, narrower or touch | A closed row above the text | The same row. With 5 or more sections it stays at the top of the screen and names the current section | A long note had no way back to its contents on a phone |
| Graph of linked notes | Rail; hidden at 1000px and below | End of the note, beside the linked notes, at every width | It helps you choose what to read next, so it belongs where you choose |
| Linked notes | Rail | Same place as the graph, each with its one line | As above |
| Graph of all notes | Right of the list; hidden at 900px and below | Second view on the right of the list; below the list on phones | The drawing says more about one note; the net says more about all of them |
| Date and reading time | Date at the end, reading time at the top | Both after the summary, in grey. "Planted" stays at the end | One line answers when and how long |

## A note

Top to bottom: title, summary with date, drawing, sheet hint if any, text, linked notes, email card, small print.

- **Column:** 680px, centred.
- **Reaching out:** the drawing, figures and tables start on the text's left edge and extend past it on the right by up to 120px: `--out: clamp(0px, calc(50vw - 362px), 120px)`. (The prototype has 60px on each side; changed so that every page keeps one left edge.) Text, code, callouts, quotes and pictures stay in the column.
- **Title:** 48px, 38px on phones. Unchanged.
- **Summary:** the note's description, word for word, in ink. 23px / 1.4, 21px on phones. Then the date and reading time in `--muted`: "Nov 29, 2026, 9 min read".
- **Tables:** on phones they run to the right edge of the screen and scroll sideways.
- **Linked notes:** 31px heading. A 300px graph, then a list with bead, 20px title and 18px line. One column on phones. Ends with "See every note as a net", which opens the list on its second view (`#net`).
- **Email card:** unchanged in words and look.
- **Small print:** stage, dates, share links, older and newer, byline. Same content as today.

### Contents

- **Beads:** 28px rows. Hollow is ahead, filled is read, large and ink is current.
- **Open:** a card with a 1.5px ink border, up to 440px wide. It lies over the text and moves nothing. Escape closes it.
- **Row:** 48px tall. Choosing a section closes it. Anchors stop below it (`scroll-padding-top: 60px`).
- Both hold the same links, so nothing depends on a script except marking the current section.

## Opening drawings

The covers were unlabelled dots, so a larger copy would only have been larger. Each note now has a drawing with labels taken from that note, plus one line underneath.

- **Two layouts.** Wide, 680 × 360, from 761px. Tall, 288 × 330, on phones (up to 400px wide) and beside the notes list (330px). Text is 17px in both and never shows below 16px.
- **Same language as the rest:** ink bead, violet for the main one, orange diamond for a checkpoint, red only for failure or care, dashed for cut or unproven.
- **The small covers in `cover.ts` stay.** Share images and link previews use them. The two animated banners there (`noteBanner`) are no longer needed on the page.
- **Every published note needs one**, or the build should stop, as with covers. Two drafts already have theirs.
- **Accessibility:** each drawing is one image with a written description (`alt` in the file).

### The two that can be played with

Nothing changes until a control is used. The controls come from the script. Without it, the drawing rests.

**Your AI Agent Has a Badge.** The agent is already deleted, and six credentials still work: three API keys, two OAuth grants and a cached session, as in the note's first paragraph.

| Control | Result |
| --- | --- |
| "Revoke one" | Cuts the next thread. Clicking a credential cuts that one |
| "Start again" | Restores all six. Disabled until something is cut |
| Status | "6 of 6 still work." … "1 of 6 still works." … "All six revoked, each on its own. Now test that they fail." |

After the last cut, focus moves to "Start again".

**Small World Networks.** Twenty beads in a ring, and a hub tied to five of them. The step counts are worked out from the drawing, not taken from research.

| Control | Result |
| --- | --- |
| "Move a bead" slider | Moves one of the two orange beads round the ring |
| "Cut the shortcuts" / "Tie them back" | Removes or restores the hub's threads |
| Status | "4 steps apart. Without the hub it would be 9." and "9 steps apart. Through the hub it was 4." When equal: "The hub saves nothing here." |

A cut thread springs back in 280ms. With reduced motion it is simply gone.

## Notes list

- **Rows:** still grouped by month, newest first. Bead, 21px title, date in grey beside it, then one line at 18px. The same on phones.
- **Right side, from 901px:** 420px wide, stays in place while the list scrolls. Two radio buttons: "Drawing" and "Every note as a net".
- **Drawing:** shows the note being pointed at or tabbed to, and keeps the last one. Starts with the newest. No fade.
- **Net:** the graph as it is today, with zoom. On touch screens it comes first, as there is nothing to point with.
- **Phones:** the net follows the list under "Every note as a net". It needs one more layout in `NoteGraph`: `{ name: 'small', width: 320, height: 400 }`, shown at 480px and below. The `wide` layout is no longer used.
- **Without a script:** the newest drawing shows, and the radio buttons still switch.

### The one-line descriptions

Descriptions run to about 150 characters, which is two or three lines. These shorter ones are cut from them. Add them as an optional `line` in each note, falling back to the description. Search results, RSS and the note's own page keep the full description.

**The owner has not approved these words.**

| Note | Line |
| --- | --- |
| The Attacker Doesn’t Sleep Anymore | Rehearse fast, limited containment, and keep people for the big calls. |
| The EU Can Now Ask Your AI Vendor Questions | What buyers can ask for, and what providers have to share. |
| The Hubs Went Down in the Same Week | What the November outages shared, and the 48-hour plan boards need. |
| You Can Only Ask for What You Can Name | Twenty-one words that turn a vague request into a precise one. |
| Your AI Agent Has a Badge | Deleting an agent does not revoke its keys, grants or sessions. |
| Questions Boards Should Ask | Five questions, what a strong answer sounds like, and what should worry you. |
| Your Prompt Has More Hops | It can pass a router, a reseller and a host before it is answered. |
| The Next Foundation Model Lab | Why security needs its own model, at 30B. |
| You Rated the Answer | A thumbs-down can send a whole AI chat. |
| Cybersecurity Was Built for Human Speed | Attacks move in minutes while security still runs on human approvals. |
| Your AI Vendor Is Your Biggest Hub | What do you share with everyone, and what if it breaks? |
| Design With an Artifact | The artifact set the target. Verifiers made the result reliable. |
| Designing Resilient AI Systems | How redundancy, circuit breakers and friction can contain failures. |
| The Cascade Risk | The danger isn’t just AI hubs failing. It’s what happens when they talk. |
| Why AI Security Is Fundamentally Different | Traditional security assumes boundaries. AI is designed to break them. |
| AI as the Ultimate Hub | AI is a new type of hub, one that compresses complexity. |
| Small World Networks | Hubs make AI systems efficient, and concentrate the security risk. |

The drawings' captions and labels are also new words. They are in `openings.mjs`, and `openings.html` shows them all.

## Checked

- All 17 published notes in this layout, plus the five pages here, at 1440, 1024, 768, 390 and 320px, light and dark (Chromium). No sideways scroll, no script errors, nothing moving on load. HTML text and drawing labels on the page background have at least 4.5:1 contrast. No label in a drawing touches another label or a bead.
- Both drawings, the contents, the list and its two views, in Chromium and WebKit: mouse, reduced motion and no JavaScript, plus the main keyboard controls. The phone contents row by touch.
- **Not checked:** Firefox, real phones, a screen reader, printing.
