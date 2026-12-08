---
scope: repo
applies_to: [sportin-website]
---

# Homepage 2027 prototype, version 4: design and UI/UX audit

Date: 2026-12-08. Page: `proto/hero-site-x-h-p4.html` at commit `aadf2fa`. Audit only: nothing was changed.
Adrian likes this version; every fix below keeps the look.

Scope: desktop, light theme (Adrian's decision 7). Measured in Chromium with Playwright at 1440x900 and 1100x800,
plus reduced motion. Dark theme and phone were not audited.

## Health score (impeccable audit)

| # | Dimension | Score | Key finding |
|---|---|---|---|
| 1 | Accessibility | 3 | Markup clean; the card link says "Details" but opens a booking page; footer headings sit under the cards' heading |
| 2 | Performance | 3 | Four backdrop blurs over four playing videos; frame rate not measurable in the test browser (capped at 30 fps everywhere) |
| 3 | Responsive (desktop range) | 2 | Below about 1340 px the footer content spills outside its guide lines and corner marks; captions cover 58% of the card at 1100 |
| 4 | Theming | 2 | New footer, cards and build use hard-coded colours, not tokens (dark theme already out of scope) |
| 5 | Anti-patterns | 3 | Glass is now on five surfaces; still purposeful, but it is the page's main texture |
| | **Total** | **13/20** | **Acceptable**: fixes are small, none change the look |

## What works

- Landmarks, one h1, no duplicate IDs, no broken `aria-labelledby`, every link has a name, every new-tab link says so.
- Reduced motion: every build is skipped, every element is visible, videos stay paused. Verified.
- Keyboard focus on a held card or footer opens the build at once. The card focus ring is clear (2 px blue, 3 px offset).
- Build layers are `aria-hidden` and never catch clicks; a jump past the cards (End key) still opens them.
- Text contrast passes everywhere measured: card caption line 7.3:1 or better, footer grey 4.9:1 and up.

## Findings

Sources: my measured run in the browser, and an independent code read by Galadriel (design lead, read-only). "Verified"
means seen in the code or measured; "suspected" means reasoned, not rendered.

### P1, fix before this version is shown to anyone outside

1. **Card captions lose their fill under reduced transparency (verified).** `build-v4.css` uses `var(--gl-solid)`,
   which is only declared on `.pstrip.pv4,.plays.vh.gl`. On the cards it does not resolve, so ink text sits straight on
   video for anyone with reduced transparency on. Fix: use `light-dark(#fff,#101626)` there, or add `.wcards` to that
   selector.
2. **Row build: label reads "1240 × 0" and a focused pause button stays invisible (verified, known H item 6).** Fix in the
   `n == "4"` branch of the generator: unbuild before build when a row is done; set `row.p=1` on focus.
3. **"Details" on the cards opens Calendly, and the visible sub line is missing from the link name (verified, known
   items 2).** The card videos still have no pause control (known item 4). Both are Adrian's call.

### P2

4. **Footer content spills outside its own frame below about 1340 px (measured).** The guide lines and corner marks use
   a fixed `min(1244px, 100% - 96px)` and a -60 px inset, while the content follows `.wrap`. At 1100 the content starts
   at 52 px, the guide at 71 px, and the corner marks sit outside the panel. Fix: tie the guides and marks to the
   content box (same width calc as `.wrap`).
5. **Captions cover 58% of the card at 1100 px (measured; 38% at 1440).** The video, the part Adrian likes, is mostly
   hidden at the narrow end of desktop. Fix: smaller title (24 to 28 px) and tighter padding below about 1280 px.
6. **Footer group headings have no h2 above them (verified).** Screen readers file "The four runs", "For partners" and
   "Book a call" under "Where does your community play?". Fix: a visually hidden `<h2 class="sr">` at the start of the
   footer nav. Nothing visible changes.
7. **Store badges change shape on focus (verified).** `.sfoot a:focus-visible{border-radius:4px}` beats the badge's
   10 px. Fix: `.sfoot .fstore:focus-visible{border-radius:10px}`.
8. **Store badges are redrawn, not the official files (suspected brand breach, PRODUCT.md "real logo files only").** The
   wording is in the site font and the Google Play mark is hand-drawn. Apple and Google both require their official
   badge artwork. Fix: the official badge SVGs at 48 px high. Note: these badges were added by another session, not
   in this chat; they entered commit `aadf2fa` with the card work.
9. **Focusing a held card can flash a stray build layer (verified in code, effect suspected).** The card's `finish()`
   starts the caption build before the caption is finished. Fix: finish the caption first.
10. **The logo tile build listens for scroll only (verified).** A resize with no scroll leaves tiles clipped. Fix: also
    listen for `resize`, as the cards and footer do.
11. **Content waits long once a build starts (computed).** The fourth card's words are readable after about 3.8 s; the
    footer links, legal row included, after about 2.8 s. Rows open late (known item 5). Timing is Adrian's call;
    recorded, not proposed.

### P3

12. **Left edges at 1440 (measured; known item 8, now more of them):** cards 28, footer panel 24, footer guides 98, rows
    100, header logo and footer content 158. Smallest fix: footer guides at 1240 to meet the rows.
13. **Glass and frame values drift.** The caption writes the rim by hand; the footer writes the drop shadow by hand;
    frame rings are blue .12 (footer), ink .06 (tiles), blue .18 (rows); handle fills differ (`var(--bg)` and `#fff`).
    Fix: one set of tokens in scope for every glass surface.
14. **Caption radius is not concentric (measured).** Card 16 px, caption 12 px in, caption 10 px: concentric would be 4.
    Adrian may prefer 10; noted only.
15. **Footer build guides are cut at the bottom (suspected):** they run 40 px past a panel with 24 px below it inside an
    `overflow:hidden` footer.
16. **Invalid markup:** `h3` and `p` inside `span.wt` inside the link. Make `.wt` a `div`; looks the same.
17. **Print:** a page printed before the cards build prints empty captions (`.wt.hhold>*` stays at opacity 0).
18. **Dead CSS and stale comments:** `.fbrand p span`, `li a svg`, the old `.sband`, `.sfoot-in` and `.fcta` rules;
    comments that still mention the dark gradient and a pause control.
19. **Row 2 figures (5.4, 4.9, 52%, "0.5 MI gap") have no `data-ph` placeholder mark**, while labels next to them do
    (PRODUCT principle 3: verified or absent).
20. **Footer copy kept from the live site, for Adrian:** "The four runs" lists five links (the fifth is Health Signals);
    "Book a call" heads email links while every action says "Book a demo"; links mix `sportin.io` and `www.sportin.io`.

### Not checked

Safari, Firefox, phone and dark theme (out of scope; the new captions and footer are hard-coded white, so dark is
broken there). Real frame rate: the test browser ran at about 30 fps on every part of the page, so the cost of four
backdrop blurs over four playing videos could not be measured. The new floating header, which another session was
building during this audit, was not reviewed.

## Fixed the same day (Adrian: "yes, apply them")

Fixed with no visible change, each checked in the browser: 1 (caption fill under reduced transparency), 2 (rows fade
with their full size label; a focused pause button opens its row at once, measured 10 ms), 6 (hidden footer h2),
7 (store badge keeps 10 px corners on focus), 9 (focusing a held card leaves no stray build layer), 10 (tiles also
start on resize). The rest stays open.

## Recommended order

1. P1 items 1 and 2, then P2 items 4, 6, 7, 9 and 10: code fixes, nothing visible changes except the footer frame
   lining up at narrower widths (`$impeccable harden`, `$impeccable adapt`).
2. P2 item 8: swap in the official store badges.
3. P2 item 5: caption size at 1100 to 1280 px (`$impeccable adapt`).
4. Adrian's calls: items 3, 11, 14 and 20.
5. P3 clean-up and tokens (`$impeccable polish`).
