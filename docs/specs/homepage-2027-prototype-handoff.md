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

### 1. Footer as a floating glass panel (asked, not started)

Adrian's last design request, with a reference picture: the footer should stand in a placeholder, a rounded panel inset from the page edges that hovers over the background, with a glass effect so the cubes show behind it. The reference showed one large rounded panel with a soft cube pattern behind it, a centred headline, one line of text and one action. Starting points: the hero panel's glass (`.copy::before` and `::after` in G) and the cube image the footer already has (`.sband`).

### 2. Footer content came from a stale copy of the main page

The footer agent read `index.html` from a local `main` that was 38 commits behind `origin/main`. The live footer (`index.html` on `origin/main`, `<footer class="foot block">`) differs. Bring the fragment in line with it:

| item | prototype footer now | live footer |
|---|---|---|
| Line under the logo | the locked motto | "Your fans, in motion." |
| Group headings | The Four Runs, For Partners, Book a Call | The four runs, For partners, Book a call |
| Partner links | Brand Managers, Heads of Community, Pro Club Directors, all to `#why` | Pro club directors `#pay`, Brand managers `#ugc`, Heads of community `#formats` |
| Media kit | 2026 Media Kit | 2026 media kit |
| Copyright | © SportIn.io SRL · Romania | © 2026 SportIn.io SRL · Romania |
| Legal label | Trophies Rewards Terms | Trophies and rewards terms |
| Health Signals link | `https://sportin.io/#signals` | `https://www.sportin.io/#signals` |

LinkedIn and Instagram links in the prototype footer came from the old page's structured data. The live `index.html` on `origin/main` has neither link (checked 2026-12-08), so they need Adrian's yes or they go.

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
