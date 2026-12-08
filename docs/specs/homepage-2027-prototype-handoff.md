---
scope: repo
applies_to: [sportin-website]
---

# Homepage 2027 prototype: handoff

Written 2026-12-08, at the end of the chat that built versions H and "4". The card line for this work is `no card`.
Read this file first, then `docs/PRODUCT.md`.

## What this is

A static HTML prototype of a new SportIn homepage. It is not the live homepage (`index.html`).
The page Adrian is refining is **version 4**: `proto/hero-site-x-h-p4.html`.

View it:

```bash
python3 -m http.server 8765
```

then open `http://localhost:8765/proto/hero-site-x-h-p4.html` (run the server from the repo root).

## Files

| file | what |
|---|---|
| `proto/hero-site-x-g.html` | Source page from an earlier chat. **Never edit it.** The generator reads it. |
| `proto/build-variants-hij.py` | The generator. Every change goes here, then regenerate. |
| `proto/hero-site-x-h.html` | Version H: G with the middle section as three framed rows and the scroll-built reveal. |
| `proto/hero-site-x-h-p4.html` | **Version 4, the working page**: H plus glass logo tiles, colour logos, glass rows, per-tile build, quieter cubes with a stronger mouse light, and the full footer. |
| `proto/hero-site-x-h-p1.html`, `-p2`, `-p3` | Older partner-strip options (bare, framed, glass). Kept only because the version pill links to them. |
| `proto/hero-site-x-i.html`, `-j.html` | Two middle-section options Adrian did not pick. |
| `proto/footer-v4.css`, `footer-v4.html`, `footer-v4-old.txt` | Footer fragments the generator merges into version 4 (CSS to append, new footer element, the old element it replaces). |
| `proto/build-v4.css`, `build-v4.html` | Version 4's shared build (`spBuild()`: straight box, then corners pulled round) and the audience cards' glass captions. The footer script uses `spBuild()` too. |
| `proto/prep-partner-colour.py` | Makes the small colour logo copies in `proto/media/partners-colour/` from the repo's `partners/` folder. Needs Pillow. |
| `proto/media/`, `proto/app-assets/`, `proto/hero-squares*.jpg` | Assets the pages use. |

Regenerate after any change to the generator or the footer fragments:

```bash
python3 proto/build-variants-hij.py proto
```

It rewrites H, I, J and the four partner pages. Only version 4 should change from now on; check the others stay byte-identical (`md5`).

### How the generator works

- It edits by exact string replacement (`must_replace` asserts one match). If the source text moves, it fails loudly.
- `COMMON` is %-formatted: a literal `%` there must be written `%%`.
- `build()` rewrites breakpoints (1100 to 960 for desktop, 1099 to 959 for phone) and prefixes `.vX` selectors with `.plays`.
- `build_partners()` makes the partner pages from the finished H page. Everything that is version 4 only sits in its `n == "4"` branch:
  `GLASS` (glass tiles and rows, drop shadow, corner radius `--gl-r`), `colour_logos()`, `V4_CSS`, `V4_STRIP_JS` (per-tile build), `V4_FIELD` (retuned cube field script), then the footer fragments.

## Decisions Adrian made (all 2026-12-08)

1. The middle section is version H (framed rows). Improve it, do not redesign it.
2. Rows are built by scroll like a design tool: plus mark, line, rectangle, then content. No cursors. The size label stays.
3. The blue partner panel goes. Partner logos sit on individual glass tiles, in colour. The three rows get the same glass.
4. Tiles and rows have a small drop shadow and **straight corners**.
5. Each logo tile is built on its own (same build animation, one tile after the other).
6. Background cubes are less visible at rest and react to the mouse more strongly.
7. **One version only, desktop and light theme only, until he picks the final version.** No new variants, no dark or phone work.
8. The footer is a proper footer with the main page's footer content.

## State of version 4

Checked at 1440x900, light theme, Chromium: tile build frames, mouse light, footer look, no horizontal overflow, console clean, reduced motion shows everything with no build.

Not checked: dark theme, phone, Safari, Firefox, real hand feel of the mouse light. Dark and phone are *changed* by this work (unscoped footer CSS, dimmer cube field) and were left alone on purpose (decision 7).

Key values, each one edit in the generator:

- Cube rest strength: `--zf-k:.3` (was .6).
- Mouse light: `PEAK_L=.26`, attack `TIN=60`, release `TOUT=330`, radius `R=230` (grows with mouse speed). Faces behind the hero panel and the strip caption are capped at .16 (`CAP`) so grey text keeps 4.5:1. The idle wave keeps its old strength (.05).
- Tile build: `DUR=520` ms per tile, `STAG=95` ms between tiles, runs once by time (the strip is in the first screen), only at 1100 px and wider.
- Glass: `--gl-bg`, `--gl-rim`, `--gl-drop`, `--gl-r:0px`.

## Next steps, in order

### 1. Footer as a floating glass panel (done 2026-12-08, second chat)

The footer is one rounded panel (`.fpanel`, radius 32px) inset 24px from the page edges, 88px below the last row.
Behind it the footer's cube image (`.sband`) now sits the right way up, so the cubes rise behind the panel top; its
top edge fades in over 140px. The panel glass is the hero recipe (noise, white fill .46 to .62, blur 24px, white rim)
plus the glass tiles' small drop shadow. The small print is the panel's last row, on a hairline.
No extra line of text was added under the headline: the reference had one, but no approved line exists. Adrian to supply one if wanted.
Measured at 1440x900, light: grey text on the panel 5.8:1, headline 14.6:1, no horizontal overflow, console clean.

Later the same day (Adrian): the closing line and its Book a demo button were removed; the panel takes straight
corners (`--gl-r`) like the tiles and rows; the glass is more frosted (fill .58 to .72, blur 40px, saturate 115%, grain .06);
the panel is built like the rows and tiles (line, box, build layer with size label, then content), once, by time, when
the footer is a third on screen (`DUR=1100` ms, `LINE=.45`, in the script at the end of `footer-v4.html`).

Then (Adrian: full width was "too boxy"): the panel takes the rows' column (max 1240 px, same edges at 1440), their
hairline frame (rgba(7,81,251,.18)) and four corner plus marks; inner padding 56 px like the rows; shorter
(directory top 48 px, small print 56 px high).

Then (Adrian, second reference picture: "double the size and like this"): the panel is full width again (24 px from
the edges), 680 px tall, white, with the hero cubes inside it: once from the top masked to the top-left, once flipped
from the bottom masked to the bottom-right, blurred 2 px, under a white wash that keeps the middle calm. Two faint
upright guide lines and four corner marks frame the content; the content sits centred in height. The cube band behind
the footer (`.sband`) is gone; the page colour shows around the panel. Corners rounded, 24 px, as in the reference
(Adrian asked; the tiles and rows keep straight corners). The footer build draws the box with straight corners first (`DUR=1100`),
then, after `GAP=140` ms, pulls all four corners round from 0 to the panel radius over `RDUR=560` ms like a vector tool:
round radius dots slide out of the square handles along each arc, the label reads "Radius n". Footer small print:
"© 2026 SportIn SL · Valencia, Spain" only (Adrian, 2026-12-08; the live footer still names SportIn.io SRL). Small print over the bottom-right cubes measures about 4.95:1.

Audience cards (Adrian, 2026-12-08): the words and Details sit on a frosted glass caption (12 px from the card edges,
radius 10 px, ink text, blue button), apart from the video; the dark scrim is off. Each card is drawn like the footer
(straight box, then its 16 px corners pulled round; 170 ms between cards), then its caption is drawn inside it the same
way, then the words come in. Starts when the cards' top passes 70% of the screen, or once they are passed (a jump to
the page end still opens them). Caption sub line measured 7.3:1 or better. The background ruler is unchanged.

### 2. Footer content (done 2026-12-08, second chat)

The footer text now matches the live footer (`index.html` on `origin/main`): the line "Your fans, in motion.", sentence-case
headings and labels, the partner links in live order to `https://www.sportin.io/#pay`, `#ugc`, `#formats`, "© 2026",
"Trophies and rewards terms", `www.` on Health Signals. The contact rows keep their address sub line (prototype only).
LinkedIn and Instagram were removed: the live footer has neither.

### 2b. Rows 1 and 2 as sliders (done 2026-12-08)

Row 1 ("Give your people a season to play") is a slider of three screens, named by game type (Adrian): League (the
Brightline vs Kestrel Movement Index card, moved up from row 2), Conquer (latest claim with the House crest, territory
table that re-ranks; claims and teams from `gor.js`) and Custom (one custom challenge for any activity: Running, Walking,
Cycling switch in turn and the title, count and bar follow; the old "Then compete as a" format chips are gone).
Row 2 ("Fair to every level") is a slider too: First steps (tiers Bronze to Master as a stair), Runner levels (the app's
round medals 3K to 42K, distance only, no level names, `app-assets/race_*`; Adrian pointed at these, not the square `levels/` art) and
Sentry (three results scanned in turn: two verified, a ride logged as a run not counted). Every number, run and
challenge in these screens is a placeholder (`data-ph`).

Behaviour: tabs (click, arrow keys, Home, End); each screen plays 7 s with its tab line filling, then the next; picking a
tab stops the auto-advance, the row's play control starts it again. It waits while the row is being drawn (`.hhold`) and
follows the section pause (`.plays.paused`). Reduced motion: no auto-advance, no motion, tabs still switch. The old
formats diagrams and their loop are gone from version 4. Fragments: `rows-v4-p1.html`, `rows-v4-p2.html`, `rows-v4.css`,
`rows-v4.html` (script); the generator copies the Movement Index markup from row 2 into `{{MI}}`.

### 3. Questions waiting on Adrian

- Footer links that point at sections of the live homepage (`#signals`, `#pay`, `#ugc`, `#formats`): keep, repoint or drop on the new page?
- "The four runs" group: still wanted on the new page?
- Media kit: keep as an email link, keep the year?
- WhatsApp and app store links in the footer?
- Mouse light under the glass rows looks soft (the glass blurs it). The brand rule says no light blobs. Keep it or turn it down? Text contrast under row glass with the light on is an estimate (about 4.6:1), not a measurement.

### 4. Review findings on version H (not acted on)

Two reviews ran on the blue version H, before version 4: a design critique and a measured UI/UX audit. Design health score 24/40. Suggestions only; nothing was changed. Ranked:

P1
1. The product is never shown and the revenue promise is never explained. Row visuals are abstract. Fix: real app elements in the cells; show all four formats at once.
2. "Details" on the four audience cards opens Calendly. Fix: label it "Book a demo" until segment pages exist; add the visible sub line to the link name (WCAG 2.5.3).
3. Card titles over video fail contrast on phone widths and at 1100 to 1190 px (minimum 1.4:1 to 2.4:1). Fix: start the scrim higher.
4. The four card videos and the background idle wave move by themselves with no pause control. This conflicts with Adrian's earlier "remove pause videos button". His call.

P2
5. A row stays an empty frame until the whole row is in view (400 to 500 px of scroll). Fix: open when about a third is in view. The critique also says the build repeats too often; the tile build adds a fourth.
6. The row size label reads "1240 × 0" while it fades. A focused pause button is invisible for 0.6 to 0.8 s.
7. Format chips look like tabs and do nothing.
8. Three left edges at 1440 (158, 100, 28 px) and three h2 styles.
9. Header focus rings are 2.3:1 to 2.95:1 over the hero image in light theme at the page top.

P3: nothing says what a demo is; "1/3, 2/3, 3/3" chips sit on features, not ordered steps; the 0K to 5K ruler carries no information; Inter is loaded only for the row 2 numerals; four video posters load eagerly.

## Rules for this work

- Brand: no glow of any kind, at most one very small neutral shadow, no gradient text, real logo files only, no invented numbers, community framing, the motto word for word. See `docs/PRODUCT.md`.
- Adrian expects the `impeccable` and `ui-ux-pro-max` skills to be used for design work.
- Switch theme only with the page's own button, and switch back to light.
- Motion tests need a real browser with a visible page (Playwright). Put screenshots in a scratch folder and delete them afterwards.

## Known quirks

- A logo tile's glass smears anything blue that overlaps it while the tile is clipped. That is why the tile size label sits under the tile, not on the box edge.
- The old dead zone that kept the mouse light away from the whole partner strip is removed in version 4. The rows' text blocks (`.stx`) are still protected.
- `proto/` is served by the live site after a merge, like the other prototypes in that folder. The pages carry `noindex`. `docs/` would be served too.
