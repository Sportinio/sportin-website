---
scope: repo
applies_to: [sportin-website]
---

# Golden Circle video: shot list, part 3 (How, end)
Written 2026-12-08 by the design lead (Galadriel). Rules: `docs/specs/golden-circle-reference-study.md`.

**Status:** this is a draft for Adrian. Nothing is built from it until he says yes. Card line: `no card`. It covers 24.04 to 41.01 s: the rest of How, the pull-back out of the band, and the hand-over to What.

**Sources read:**
- Specs: part 2 (`docs/specs/golden-circle-shot-list-part2.md`), part 1 (`docs/specs/golden-circle-shot-list-part1.md`), the reference study (`docs/specs/golden-circle-reference-study.md`) and the script (`docs/specs/golden-circle-video-script.md`).
- Built look: `proto/golden-circle/out/part1/sheet.jpg` and `proto/golden-circle/out/part2/sheet.jpg`.
- Built code: `proto/golden-circle/shots/how-band.js` and `proto/golden-circle/shots/how-cards.js`.
- App code: the Swift files cited below, in `/Users/apantir/dev/rork-sportin-io`.

**Size rule:** every hero card is 864 to 1120 px wide, which is 45 to 58% of the frame.

## Hard stops and checkout

- **sportin-website** has no `AGENTS.md`, `WEB.md` or `CLAUDE.md`. These are the product hard stops the brief asks for, and they are missing.
- **rork-sportin-io:** I read `AGENTS.md`. It is a routing file only and holds no design rule that applies here. I did not read `MOBILE.md`.
- **Checkout branch:** the rork checkout is a detached HEAD at `f9b05a7`. The local `testing-ios` is at `95182ae` and `origin/testing-ios` is at `f0bd122` in packed-refs. So every Swift citation below comes from a checkout that is **not confirmed to be testing-ios**.

## The device, continued

**Band and camera**
- Same band as part 2: centre (960, 2560), How radius 1800, top of the band at y 760.
- Items are placed with the same `hbPlace` formula: Rc = 1824 + H/2, rotateX 10°, rotateY -alpha/2, perspective 1600. An item unmounts past |alpha| 45°.
- The frame shows about ±27° of the band. Hero cards rest within 3° of the centre.

**Blue stroke: a mismatch to fix**
- The part 2 text says "276° by 24.04". The built formula `max(90, phi + 40)` gives **291° at phi 251**. I continue from the formula.
- Builder: clamp the stroke end at 360. It closes at phi 320, which is at 27.0 s, during the whip to S14.
- The tip of the stroke sits at alpha +40°, which is always off-frame. So the closed ring is first seen on the pull-back.

**Angles past 360°**
- Items continue past 360° and are not wrapped. `hbPlace` has no modulo, so theta 384 means alpha = 384 - phi.
- Part 2 items (theta 9, 52, 85…) get |alpha| over 300 and never mount again. Do not add a modulo.

**Corner index and fixed items**
- The middle ring of the corner index stays blue throughout.
- Wordmark at x 80, y 64.
- "Sample screens, illustrative figures" at 16 px, #5A6377, x 80, y 1040, on S13 to S19. It fades 40.24 to 40.40.

**Cursor and footage**
- One cursor use, in S13. It is the member pressing a real button (the tier card).
- No footage in this part.

**Item angles (theta)**

| Item | Theta |
|---|---|
| Leaderboard with tier strip | 290° |
| Match panel, flips to the Scoreboard share card | 322° |
| Fixture share card | 350° |
| Rewards panel | 384° |

**Camera phi** (in-out unless marked)

| Time (s) | Phi |
|---|---|
| 24.04–24.40 | whip 251 to 288 |
| 24.40–27.00 | 288 to 291 |
| 27.00–27.34 | whip 291 to 322 |
| 27.34–31.71 | 322 to 324 |
| 31.71–33.04 | 324 to 325 |
| 33.04–33.27 | whip 325 to 342 |
| 33.27–35.25 | 342 to 352 |
| 35.25–35.65 | whip 352 to 384 |
| 35.65–38.71 | 384 to 386 |
| 38.71–40.24 | 386 to 387 |
| 40.24–41.01 | hold 387 |

- Every whip falls in a voice gap: 26.99–27.36, 33.04–33.27 and 35.21–35.71.
- Word onsets marked "est." are estimates. The builder measures them from `voice-take7-bryan-even.mp3`.

**Push-in rule**
- A push-in scales the item (`it.s`) about its bottom centre (transform-origin 50% 100%).
- This keeps the card's bottom on the band line at y 736. The band is never scaled.

## Shots

### S13. 24.04 to 27.00. "Levels put members up against people like them."

**Picture**
- The leaderboard card: 1000 x 500, white, radius 28, 1 px border black 9%. It rests at 290°.
  - At phi 288 to 291, alpha runs +2 to -1. The centre moves from about (1032, 486) to (924, 486). Top at y 236, bottom at y 736.
- Content is drawn at 1.4x the app's points:
  - The wheel "Individuals | Legends", 56 px.
  - The tier strip: all six tier cards in one row (LeaderboardSubviews.swift:124-167).
    - Each card is 140 x 154: white, radius 20, 1 px border black 9%.
    - Name 18/500, tier PNG at 67 px, count as a grey bar plus "users" 15 px.
    - Left edge at x 22, gap 14 px: 6 × 140 + 5 × 14 = 910 px.
  - Rows 1 to 3 at 78 px each, from y 250 inside the card. Row 4 is cut by the card's bottom edge.
  - Each row: rank box (part 1 `rkSvg`), tier badge PNG 40 px, flag, name as a grey bar, value as a grey bar.
- **Before the tap:** no tier is selected. Tier names are secondary ink at 66%. The rows show mixed badges: 1 Gold, 2 Platinum, 3 Bronze, 4 Diamond.

**Type**
- Centred, cap top y 120, 64/600, one line: "Levels put members up against [people like them]."
- "people like them" is the filled blue pill. Words follow the voice with the grey pre-word.

**Motion**
- 24.40–24.85: rows 1 to 4 drop in from -24 px, 150 ms apart, expo-out.
- 25.30–25.85: the cursor travels from (1760, 700) to the centre of the Silver tier card, in-out.
- 25.90: click.
  - The cursor scales 1, 0.86, 1 over 180 ms.
  - A 1.5 px blue hairline ring grows to 56 px.
  - The Silver card gains its selected look: a 2 px #0751FB border (LeaderboardSubviews.swift:166), and its name turns ink.
- 25.95–26.40: the board filters.
  - The old rows slide out left 40 px and fade over 200 ms.
  - Four new rows drop in, 120 ms apart. Every row carries `tier_silver.png`, with different flags and bar widths.
  - Ranks show 1 to 4.
  - The tap lands on "people", about 25.95 est.
- 26.40–27.00: the cursor fades out over 200 ms. The phi drift continues.

**Out:** whip 27.00–27.34, in the silence.

### S14. 27.34 to 29.54. "Sentry checks every result."

**Picture**
- The match panel at 322°: S9's `hMatchPane` scaled by 1.414 to 1000 x 494.
  - Panel #F2F3F7, radius 28. Rows are white with a 1 px border black 9%, radius 23.
  - Top at y 242.
- Two day groups:
  - **Top:** "FINISHED", score "5.2 - 5.7", small "MI". Marks: MARK_E vs MARK_A, flags es and fr.
  - **Bottom:** "LIVE", score "6.0 - 6.1", small "MI". Home tile is the neutral "Your logo" placeholder with flag ro. Away is MARK_D with flag ca.
- These scores differ from S9's 6.1 - 5.8 and 5.4 - 5.5.

**Type**
- Centred, cap top y 120, 64/600: "Sentry checks every result."
- All plain ink, no pill, no blue accent. Same treatment as "Conquer." in part 2.

**Motion**
- Lands with the whip.
- The bottom group drops in at 28.45, on "every" (est.), 300 ms, expo-out.
- The phi drift continues.
- **No tick, lock, sweep, highlight or badge timed to "checks".** No new mark of any kind. See decision 1.

**Out:** cut on the voice edge at 29.54 into the push-in.

### S15. 29.54 to 31.71. "Every win is earned."

**Picture:** the same panel, pushed in. Scale 1.00 to 1.12 about the bottom centre, 29.54–30.10, expo-out.
- Width 1120 (58%), top y 183.
- The LIVE group is the focus.

**Type**
- Centred, cap top y 120: "Every win is [earned]."
- "earned" is a pill, about 30.65 est.

**Motion**
- 29.70–30.55: the home score counts 6.0 to 6.4, in-out. It takes the lead over 6.1 at about 30.30.
- On "earned" (about 30.65 est.):
  - The status chip changes "LIVE" to "FINISHED" with a 200 ms crossfade.
  - The day header switches from the today style to the past style (classes `today` to `past`).
- This is a real state change of the row. Nothing is invented.

**Out:** the flip at 31.71.

### S16. 31.71 to 33.04. "Wins become posts."

**Flip**
- 31.71–32.01: the panel flips 0° to 180° on Y, in-out.
- Edge-on, the box morphs from 1120 x 553 to 864 x 576.
- At rest: centre about (850, 448), top y 160, bottom y 736.

**Back face:** the League of Brands match share card, Scoreboard layout (LeagueBrandMatchShareCardView.swift), drawn at 2.4x the app's 360 pt width = 864 px.
- **Clip:** the card is cut just below the "WINNER" line, before the Movement Index block. That is about 240 pt, or 576 px.
  - The builder measures the real cut point.
  - "MOVEMENT INDEX · TOTAL STEPS" (line 514) must never be in frame.
- **Corners:** straight, radius 0, as in the app (line 183). Light redraw: white with a 1 px border black 9%.
- **Header (lines 228-241):**
  - The bare blue S mark (`assets/sportin-mark.svg`) at 62 px in place of the app-icon tile.
  - The wordmark (`assets/sportin-wordmark-black.svg`) 36 px high, top right.
- "LEAGUE OF BRANDS" (line 245) in #0751FB, 22 px heavy, tracking 3.
- **Status pill "FULL TIME"** (line 301): secondary ink 66% on a capsule filled black 3.5%.
- **Crests** (lines 397-411): 52 pt = 125 px, white tile, radius 24, 1 px border black 9%, no shadow.
  - Home: the "Your logo" placeholder.
  - Away: the neutral sample mark MARK_A.
  - Round flag badges, 53 px, sit across the bottom of each crest.
- **Names:** grey bars. The meta row is one grey bar each.
- **Centre score:** "6.4 : 6.1" at 43 px semibold, with a small "mi" (lines 438-467).
  - Home in #0751FB. Away in part 1 S3's red.
- **"WINNER"** (line 355) under the home crest, #0751FB, 19 px heavy.

**Type**
- Centred **below the band**, cap top y 860, 64/600: "Wins become [posts]."
- "posts" is a pill, about 32.55 est.
- The type moves below the band from here to S17, for a new composition and because the share card is tall.

**Motion**
- 32.05–32.40: the crests settle on a spring (stiffness 500, damping 26). They scale 0.9 to 1.
- On "posts" the "WINNER" label fades in, 200 ms.

**Out:** whip 33.04–33.27.

### S17. 33.27 to 35.25. "Every share carries your logo."

**Picture:** two clipped share cards of the same match on the band, both 864 x 576.
- The Scoreboard card from S16 at 322°.
- The Fixture layout at 350° (lines 255-259, 426-433):
  - Header and "LEAGUE OF BRANDS".
  - The date pill: a capsule with a grey bar inside.
  - Crests at 66 pt = 158 px, with the "Your logo" placeholder at home.
  - "VS" at 67 px heavy in secondary ink.
  - Names as grey bars.
  - The same clip line.
- Positions over the phi drift 342 to 352:
  - The Scoreboard card goes from alpha -20 (centre x about 239) to -30 (out at the left).
  - The Fixture card goes from alpha +8 (x about 1253) to -2 (x about 886).
- "Your logo" sits in the same place on both cards. That is the picture of "every share".
- No units on the Fixture card. The Scoreboard card's "mi" leaves the frame on the left.

**Type**
- Centred below the band, cap top y 860: "Every share carries [your logo]."
- "your logo" is a pill, about 34.55 est.

**Motion**
- The phi drift.
- On "your logo": the Fixture card's home crest scales 1, 1.06, 1 on a spring (stiffness 520, damping 24). No ring, no glow.

**Out:** whip 35.25–35.65.

### S18. 35.65 to 38.71. "Rewards come from your sponsors and local shops."

**Panel**
- The rewards panel at 384°: 1000 x 500, page fill #F2F3F7, radius 28, 1 px border black 9%.
- Header "Rewards" (the hub category label), 34/700 ink, at x 32, y 28.
- Top y 236.

**Reward rows** (the brief's row)
- Drawn at 2.6x: 939 x 239, white, radius 47 (18 pt), with a perimeter progress ring stroke 3 px in #0751FB on a black 6% track.
- **Row 1**, at panel y 88:
  - Leading tile 166 x 166 holding `proto/media/rewards/cheesecake.png`.
  - Title as a grey bar.
  - The string "Free reward", 34/600 ink.
  - Five progress pips at 16 px: three filled #0751FB, two black 9%.
  - Trailing partner tile 88 x 88, white with a 1 px border, holding the neutral `assets/sponsor-mark.svg`.
- **Row 2**, at panel y 351 and cut by the panel's bottom edge:
  - Leading tile as a grey block, #EEF1F5.
  - The string "20% off".
  - Two pips filled.
  - Partner tile holding a second neutral shape, `assets/shop-mark.svg`.
- No steps number anywhere. No partner name. "Free at …" is not used, because it needs a partner name.

**Type**
- Centred, cap top y 120, **56/600**, one line: "Rewards come from your [sponsors] and [local shops]."
- Two pills, as in part 1's "a [sports club], an [NGO]". It is 56 rather than 64 so the line fits.

**Motion**
- 35.80–36.40: the row 1 ring draws 0 to 0.72, in-out.
- On "sponsors" (about 36.85 est.): the row 1 partner tile springs in, scale 0.6 to 1 (stiffness 480, damping 24).
- 37.40–37.90: the panel content scrolls up 150 px, in-out, a real list scroll. Row 2 comes fully into view, and row 1's top leaves under the header.
- On "local shops" (about 37.70 est.): the row 2 partner tile springs in, same spring.
- The scroll gives a new composition, so the shot does not hold one picture for more than 3 s.

**Out:** the push at 38.71.

### S19. 38.71 to 40.24. "Movement that pays back."

**Picture:** push-in on the rewards panel. Scale 1.00 to 1.10 about the bottom centre, 38.71–39.30, expo-out. Width 1100 (57%), top y 186. The content scrolls back down 150 px over 38.71–39.10, so row 1 is the focus.

**Type**
- Centred, cap top y 120, 64/600: "Movement that pays back."
- "pays back" in blue text, no pill. It is the homepage section title.

**Motion**
- 38.80–39.50: the row 1 ring completes 0.72 to 1.0, and pips 4 and 5 fill, 100 ms apart.
- On "pays back" (about 39.55 est.): the "Get my code" button springs in on row 1.
  - Full capsule, 64 px, #0751FB, white 24/600.
  - Placed under the "Free reward" line, unless the real row view puts it elsewhere. The builder reads the real view first.
- No cursor and no tap.

**Out:** the pull-back at 40.24.

### S20. 40.24 to 41.01. Pull-back, hand-over to What

- **40.24–40.60:** the inverse of the part 2 dive. Zoom 5.806 to 1 about (960, 120), in-out, 0.36 s. The radii are recomputed each frame and strokes stay 2 px.
- **Rewards panel:** scales with the ring (k / 5.806) and fades 40.24–40.40. The type and the sample label fade 40.24–40.36.
- **Rings and labels:**
  - The Why disc returns from below.
  - The What ring fades in 40.30–40.55.
  - The label gaps reopen 40.45–40.60. "How" in ink, "What" in #5A6377.
- **Blue How ring:** drawn full, from the label gap round to 360 minus the gap, in screen angles. Phi is ignored once the stroke has reached 360.
- **40.60–41.01:** hold the three rings. The camera drifts 1.000 to 0.985 about (960, 540), linear, so the frame is never still. "That is SportIn." at 41.01 opens part 4, whose motion expands outward.

## Labels and their app source

| On screen | App element |
|---|---|
| Individuals, Legends | leaderboard entity wheel (as in S10) |
| Bronze to Master, "users" | tier cards, LeaderboardSubviews.swift:141-167 |
| Tap a tier to filter | `toggleTierSelection`, LeaderboardViewModel+SelectionState.swift:16-22 |
| LIVE, FINISHED, "x.x - y.y", MI | League match row (S9, how-cards.js:28-46) |
| LEAGUE OF BRANDS | LeagueBrandMatchShareCardView.swift:245 |
| FULL TIME | same file, :301 |
| WINNER | same file, :355 |
| VS | same file, :429 |
| "x.x : y.y", mi | same file, :438-467 |
| Rewards | rewards hub category (brief) |
| Free reward, "20% off", Get my code | reward row (brief; **not found in this checkout**) |
| Sample content, not app labels | every score, count, rank value, and both reward rows' progress |

## Decisions for Adrian (plain words)

**1. "Sentry checks every result."**
- The app has no Sentry screen, badge or label.
- **Recommended:** the words as plain type, no pill, over the real match results, with nothing drawn to show a check.
- Choices:
  - (a) as recommended;
  - (b) no words on screen for this line;
  - (c) record a new voice line.
- Before the video goes live, please confirm that results really are checked somewhere. If they are not, the line claims something the product does not do, and only (c) fixes it.

**2. "Every share carries your logo."**
- The app's run share cards carry the SportIn logo, not the community's.
- The cards that do carry the community's logo are the League of Brands match share cards (Fixture and Scoreboard). **Recommended:** show those, with the neutral "Your logo" placeholder.
- I rejected the player card because it is built on a photo of a person. I rejected the invitation card because it is not a post of a win.
- Choices:
  - (a) as recommended, accepting that "every" is broader than the app today;
  - (b) add the community logo to the run share cards in the app first;
  - (c) record a new voice line.

**3. The cursor in S13.**
- **Recommended:** keep it. It stands for a member pressing the real tier filter.
- The other choice is no cursor, with the Silver card selecting itself.

## Departures from the app

- **Light redraws of surfaces the app pins dark:**
  - tier cards (liquid glass in the app, :165);
  - the match share card (navy gradient and glow circles at :188-224 dropped; crest shadows dropped);
  - the reward rows.
- **Share card details changed:**
  - accent blue #6EA8FF, the winner blue #2F8DFF and the "FULL TIME" grey are swapped for #0751FB and secondary ink, for contrast on white;
  - the app-icon tile in the card header is drawn as the bare S, because the mark never sits on a tile;
  - the person glyph and the heart counts become grey bars (precedent how-cards.js:68).
- **Clipping:** both share cards are cut above their Movement Index sections, so no steps label is shown. The rewards panel cuts row 2.
- **Motion the app does not have:** the score counting, the LIVE to FINISHED change on cue, the flip from the match panel to the share card, and the crest emphasis spring.
- **Skipped control:** S16 skips the real share button (a square.and.arrow.up circle, :260-281) and the "CHOOSE TEMPLATE" picker. A tap would need the match detail screen, which is not in the video.
- **Stand-ins:** drawn shapes for SF Symbols. The new neutral files `assets/your-logo.svg`, `assets/sponsor-mark.svg` and `assets/shop-mark.svg` do not exist yet.

## Not checked

- **Branch:** whether the rork checkout matches testing-ios; HEAD is `f9b05a7` (see Hard stops).
- **Reward row strings:** "Free reward", "Get my code", "Claim", "Free at", "EARNED" and "Download leaderboard card" are taken from the brief. Grep found none of them in this checkout's Swift. The row's real layout, button placement and pips are not read.
- **Filtered ranks:** whether ranks renumber from 1 under a tier filter.
- **Share card clip:** the exact y of the clip line (about 240 pt).
- **Word onsets:** every time marked est.
- **Part 2's 276° text:** whether it was meant to change the formula.
- **Stills:** none rendered for S13 to S20.
- `MOBILE.md` not read. sportin-website has no `AGENTS.md` or `WEB.md`.
