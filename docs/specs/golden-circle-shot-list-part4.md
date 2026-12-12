---
scope: repo
applies_to: [sportin-website]
---

# Golden Circle video: shot list, part 4 (What and the close)

Written 2026-12-08 by the design lead (Galadriel). Card line: `no card`.

**Status:** a draft for Adrian. Nothing is built from it until he says yes. It covers 41.01 to 53.00 s:
the What ring, the motto, "Your community, in motion." and the end card.

**Sources read:**
- Specs: `docs/specs/golden-circle-reference-study.md`, `-shot-list-part1.md`, `-part2.md`, `-part3.md`,
  `docs/specs/golden-circle-video-script.md`.
- Built look: `proto/golden-circle/out/part1/sheet.jpg`, `proto/golden-circle/out/part2/sheet.jpg`.
- Built code, by function name only: `proto/golden-circle/shots/how-cards.js`, `how-band.js`, `s6.js`.
- Logo files: `proto/golden-circle/assets/sportin-mark.svg` (the blue S) and `sportin-wordmark-black.svg`
  (viewBox 208 x 25, ink #0A1020). No other logo file exists in `assets/`.
- Homepage: `index.html:105` and `:108` (button), `:1249` ("Book a demo"), `:1548` (footer line);
  `docs/PRODUCT.md:58` (a still final state under reduced motion).

## Voice (take 7)

| Edge (s) | Words |
|---|---|
| 41.01 to 42.33 | That is SportIn. |
| 42.93 to 45.22 | One app, for every kind of community. |
| 45.82 to 47.66 | Your community, in motion. |
| 48.29 to 49.12 | Book a demo. |
| 49.12 to 53.00 | silence, picture holds |

The script file (`golden-circle-video-script.md`) has the same words as these segments, and the same
motto word for word. Word onsets marked "est." are estimates. The builder measures them from
`proto/golden-circle/assets/voice.mp3`.

## The device: What expands outward

- **Opening state.** Part 3's S20 ends at 41.01 on three rings centred at (960, 540), under a camera
  scale of 0.985: the Why disc is solid blue, the How ring is fully blue with "How" in ink, and the
  What ring is a 2 px #E3E7EF hairline with "What" in #5A6377.
- **What turns blue.** A blue ring is born on the How ring and grows outward until it lies on the What
  ring. From then on, all three rings are filled: a solid Why disc and full blue How and What strokes.
  They stay filled to the last frame.
- **Cards move outward.** In this part every card enters by travelling radially outward from behind
  the What ring, and leaves by travelling further outward off the frame. No card travels along a ring.
  That belongs to How.
- **Corner index.** The outer ring turns blue from 41.01 to 41.20, so all three are filled. It fades
  out at 48.29.
- **No cursor and no footage** in this part.

### Ring geometry

Ring units are the S7 sizes: Why disc 300 across, How 620, What 940.

| Time | Ring group scale | Centre | What diameter on screen |
|---|---|---|---|
| 41.01 | 0.985 (end of S20) | (960, 540) | 926 |
| 41.50 to 45.22 | 0.56 | (960, 340) | 526 |
| 45.80 to 53.00 | 0.404 | (960, 310) | 380 (How 250, Why disc 121) |

- Strokes stay 2 px at every scale.
- From 45.80 the rings never move again: they are part of the end card.

### Unit families: never mix MI and km in one frame

Every card is sorted before it is placed. The MI family and the km family never share a frame, and
that includes transition frames.

| Family | Cards |
|---|---|
| MI | League match panel (`hMatchPane`); NEXT REWARD card (`hReward`); Scoreboard share card (part 3 S16) |
| km | run share card, white face, no photo (`hRunFace`); Custom Compete card (`hCompete`, the "Run 100 km together this month" face) |
| No unit | leaderboard with tier strip and grey-bar values (`hLeaderboard`); League Compete card (`hCompete`, league kind); Fixture share card (part 3 S17); reward rows panel (part 3 S18) |

- **Leaderboard source.** Use `hLeaderboard`, not part 1's S1 board. The built S1 shows values with a
  unit and a "Join" button.
- **Builder check.** Add a check to the render that fails if a frame mounts any MI-family card and any
  km-family card together.

### Fixed items

| Item | Shots | Fades out |
|---|---|---|
| Wordmark at x 80, y 64; corner index at (1800, 52) | S21 to S23 | 48.29 to 48.45 |
| "Sample screens, illustrative figures", 16 px, #5A6377, at x 80, y 1040 | S21 to S23 | 48.29 to 48.45 |
| Ring labels "Why", "How", "What" | S21, S22 | 45.22 to 45.45 |

- The background grid's cell cross-fade freezes at 48.29, so the last frame is truly still.

## Where this part breaks a rule, and why

1. **The motto is a three-line block, not one line.**
   - It is 18 words and about 136 characters. On one line it would need about 22 px type, which no one
     can read.
   - Shown one line at a time, each line would get about 1.2 s and the sentence would never be seen
     whole.
   - So it is set as three lines at once, 56/600, centred. It is the only multi-line type in the video.
   - It holds still across two picture changes (42.63 to 42.93 and about 44.0) so it can be read.
   - It is not spoken, so it does not follow the voice word by word.
2. **The end card holds still for 4.71 s, from 48.29 to 53.00, with no app UI.**
   - This breaks rule 2 (app UI in every shot), the 2 to 3 s pace and "the camera never stops".
   - Why: the brief requires the hold, and Adrian's standing rule keeps logo and title cards still,
     fades only. The reference ends the same way (64 to 70 s: logo, tagline, button).
   - Everything before 48.29 keeps app cards moving, so the still part is as short as the voice allows.
3. **41.01 to about 41.25 has rings only, no app UI.** This continues S20's hand-over and lasts 0.24 s.
4. **Stills at 50, 51, 52 and 53 are identical.** This breaks test 1 by design (the hold).

## Shots

### S21. 41.01 to 42.93. "That is SportIn."

**Picture**
- The What ring turns blue: the blue ring grows from the How radius to the What radius, 41.01 to 41.35,
  expo-out. It replaces the hairline. "What" turns ink at 41.30.
- Pull-back: the ring group goes from 0.985 at (960, 540) to 0.56 at (960, 340), 41.01 to 41.50, in-out.
- Wave 1 is the MI family plus one no-unit card: the How cards gathered round the What ring.

| Card | Size | Width | Centre | Tilt | State |
|---|---|---|---|---|---|
| A. Leaderboard (`hLeaderboard`) | 480 x 240 | 25% | (370, 230) | rotateZ -4°, rotateY 12° | "Individuals \| Legends", tier strip, rows 1 to 3 with grey-bar values, row 4 cut by the card edge |
| B. League match panel (`hMatchPane`) | 480 x 237 | 25% | (370, 520) | rotateZ 3°, rotateY 12° | as at the end of S15: both groups "FINISHED", scores in MI, the "Your logo" home tile |
| C. NEXT REWARD card (`hReward`) | 500 x 164 | 26% | (1550, 230) | rotateZ 4°, rotateY -12° | "89%", "3.3 / 3.7 MI", bar at 89% |
| D. Scoreboard share card (part 3 S16) | 420 x 280 | 22% | (1550, 510) | rotateZ -3°, rotateY -12° | clipped above the Movement Index block, so the steps section is never in frame; score in mi; "WINNER"; "Your logo" home crest |

**Type: the motto**
- Exact words, three lines, centred on x 960, 56/600, tracking -1.5%:
  - Line 1, cap top y 700, ink #0A1020: "SportIn turns fan communities into active ecosystems"
  - Line 2, cap top y 776, ink #0A1020: "that generate new revenue and measurable impact"
  - Line 3, cap top y 852, blue #0751FB: "by gamifying real-world movement."
- **Width.** Line 1 is about 1540 px. If the measured line is wider than 1600 px, all three lines drop
  to 52.
- **Pills and accent.** No pills. Only line 3 is blue: the last words take the accent, and it echoes
  "real-world movement" from S8.

**Motion**
- 41.25 to 41.70: cards A, C, B and D, 80 ms apart, travel radially outward from the What ring's rim
  to rest. They go from scale 0.6 and opacity 0 to 1, expo-out.
- After that, each card drifts a further 12 px outward, linear.
- Motto, fades only, no rise:
  - line 1 fades in 41.45 to 41.70, landing on "SportIn" (about 41.6 est.);
  - line 2 fades in 41.65 to 41.90;
  - line 3 fades in 41.85 to 42.10.
- The motto is fully on screen from 42.10.
- No counter, spring or highlight anywhere near the motto while it holds.

**Out:** 42.63 to 42.93, in the voice gap. Wave 1 travels outward off the frame (radial, +700 px,
ease-in) and is gone by 42.93. The motto stays.

### S22. 42.93 to 45.82. "One app, for every kind of community."

**Picture:** wave 2 is the km family plus no-unit cards, one card per kind of community from part 1.

| Card | Size | Width | Centre | Tilt | State | Arrives |
|---|---|---|---|---|---|---|
| E. Custom Compete card (`hCompete`), the "NGO" card | 440 x 270 | 23% | (380, 250) | rotateZ -3°, rotateY 12° | "Run 100 km together this month", "Active", "Joined", "30 days", "1.240", "100 km" | on "One app" |
| F. Reward rows panel (part 3 S18), the "brand" card | 460 x 230 | 24% | (380, 530) | rotateZ 3°, rotateY 12° | as built in part 3; row 2 cut by the panel edge | on "One app" |
| G. Run share card (`hRunFace`), the "running influencer" card | 230 x 409, portrait | 12% | (1420, 390) | rotateZ 4°, rotateY -12° | white face, no photo; "8.10 km", "5:24 /km", "43:44"; blue S mark | on "every" |
| H. Fixture share card (part 3 S17), the "sports club" card | 360 x 240 | 19% | (1700, 480), behind G | rotateZ -4°, rotateY -12° | "LEAGUE OF BRANDS", "VS", "Your logo" home crest, names as grey bars, same clip line | on "every" |

**Type:** the motto holds unchanged, still, not in the camera layer.

**Motion**
- 42.93 to 43.35: cards E and F travel radially outward from the rim, 80 ms apart, expo-out.
- On "every" (about 44.0 est.): cards G and H do the same, 44.0 to 44.40.
- 44.40 to 45.10: the run card's route line draws (as in S8). It stays at the card, away from the
  motto. The stats are static, with no counting.
- Rings: drift 1.000 to 0.985 about their centre, linear, 42.93 to 45.22.
- The motto has been fully on screen since 42.10. It starts to fade at 45.45, so it is fully readable
  for 3.35 s and on screen in total for 4.25 s (41.45 to 45.70).

**Out:** 45.22 to 45.82, in the voice gap.
- 45.22 to 45.55: wave 2 travels outward off the frame (radial, +800 px, ease-in), 60 ms apart. It is
  gone by 45.55.
- 45.22 to 45.45: the ring labels fade.
- 45.45 to 45.70: the motto fades.
- 45.22 to 45.80: the rings scale from 0.56 at (960, 340) to 0.404 at (960, 310), in-out. They stop
  for good at 45.80.

### S23. 45.82 to 48.29. "Your community, in motion."

**Picture:** the rings are already at their end-card place and stay still. App cards orbit outside
them, MI family plus no-unit cards only. None sits in the centre column or over the sample label.

| Card | Size | Width | Centre | Tilt | State |
|---|---|---|---|---|---|
| I. League match panel (`hMatchPane`) | 500 x 247 | 26% | (360, 300) | rotateZ -3°, rotateY 12° | top group "FINISHED"; bottom group "LIVE" "6.0 - 6.1" MI, "Your logo" home tile |
| J. League Compete card (`hCompete`, league kind) | 460 x 282 | 24% | (1560, 300) | rotateZ 3°, rotateY -12° | "Active", calendar bar, "30 days", "8"; no unit |
| K. Leaderboard (`hLeaderboard`) | 480 x 240 | 25% | (1600, 900) | rotateZ -3°, rotateY -12° | rows 1 to 3, cut by the frame bottom; never the bottom of a ranking |

**Type**
- One line, centred, cap top y 670, 72/600, tracking -1.5%: "Your community, in motion."
  - "Your community," in ink #0A1020.
  - "in motion." in blue #0751FB.
- No pill.
- This line is already in its end-card place and size. It never moves, so it carries straight into the
  still end card.

**Motion**
- 45.82 to 46.25: cards I, J and K travel radially outward from the rim to rest, 80 ms apart, expo-out.
  Then each drifts 30 px further outward, linear.
- "Your community," fades in on its onset (45.82). "in motion." fades in on its onset (about 46.75 est.),
  200 ms, no movement.
- 46.10 to 46.90: card I's LIVE home score counts 6.0 to 6.4, in-out, and takes the lead over 6.1 at
  about 46.75, on "motion". The card is at the left edge, away from the type.

**Out:** 47.70 to 48.25, in the voice gap. Cards I, J and K travel outward off the frame (ease-in) and
are gone by 48.25. Only the rings and the line remain.

### S24. 48.29 to 53.00. "Book a demo." and the end card (still)

**Layout:** one centred column, all items centred on x 960.

| Item | Position | Spec |
|---|---|---|
| Rings | y 120 to 500 | Why disc solid #0751FB, 121 across; How ring 250 across; What ring 380 across. Strokes 2 px #0751FB. No labels. |
| Logo | top y 560 | `assets/sportin-wordmark-black.svg`, 48 px high (about 400 px wide), ink. One file only: no lockup is built, and the S never sits in the Why disc. |
| Line | cap top y 670 | "Your community, in motion." as in S23 |
| Button | y 800 to 880 | "Book a demo": the homepage's real button (`index.html:105`, `:108`, `:1249`) drawn at 1.67x. 80 px high, radius 13, padding 0 40, fill #0751FB, white 27/600, sentence case. One small shadow at most (kit shadow). |
| Address | cap top y 930 | "sportin.io", 36/500, #5A6377 |

The background is the kit's white with the 120 px grid, frozen.

**Motion: fades only**
- 48.29 to 48.55: the logo fades in, and so does the button, on "Book".
- 48.29 to 48.45: the corner wordmark, corner index and sample label fade out.
- 48.55 to 48.85: "sportin.io" fades in.
- 48.85 to 53.00: nothing moves. No zoom, drift or cell cross-fade.

**Cursor:** not used. A cursor would add movement to the end card, and a cursor parked in the
last frame would make the poster look like a broken button on the homepage.

**Last frame (53.00):**
- It is the poster image and the reduced-motion still (`docs/PRODUCT.md:58`).
- It shows no figures, so no sample label is needed.
- Sizes are set for a small embed: at a 390 px wide phone the line is about 15 px and the button text
  about 5.5 px. The homepage's own link carries the action on phones.

## Labels and their source

| On screen | Source |
|---|---|
| Motto, word for word | `golden-circle-video-script.md`; brief |
| "Your community, in motion." | voice line. The homepage footer reads "Your fans, in motion." (`index.html:1548`), see decision 3 |
| "Book a demo" | homepage button, `index.html:1249` |
| "sportin.io" | the site address |
| Individuals, Legends, tier names | leaderboard entity wheel and tier strip (`hLeaderboard`) |
| LIVE, FINISHED, "x.x - y.y", MI | League match row (`hMatchPane`) |
| NEXT REWARD, %, "x.x / 3.7 MI" | rewards card (`hReward`) |
| Active, Joined, "30 days", counts, "100 km" | Compete card (`hCompete`) |
| DISTANCE, PACE, TIME, km, /km | run share card (ShareCardTemplate9) |
| LEAGUE OF BRANDS, WINNER, VS, score, mi | League match share card (part 3 S16, S17) |
| Reward row labels | as verified and built in part 3 |
| Sample content, not app labels | every score, count, percentage, distance, pace and time; "Run 100 km together this month" |

## Departures from the app and the kit

- **End-card button.** It follows the homepage button (radius 8, scaled to 13), not the kit's 64 px
  capsule. Reason: it is the site's own "Book a demo", and the viewer's next click is that exact
  button on the page.
- **Type sizes.** The motto is 56/600 and the end line 72/600, not the 64/600 headline, for a
  three-line block and for a small embed.
- **Motion the app does not have.** Cards flying radially, the score counting, the route drawing.
- **Light redraws.** All of part 2's and part 3's light redraws carry over.
- **Dependency.** S21 and S22 reuse part 3's cards exactly as part 3 builds them.

## Decisions for Adrian (plain words)

1. **Reading time for the motto.** The voice leaves about 3.4 s with the whole motto on screen. Enough
   to read once, not twice. Recommended: as planned. Other choices: also show the motto small on the
   last frame, or a new voice take with a longer pause (costs ElevenLabs credits).
2. **Which logo on the last frame.** Recommended: the SportIn wordmark. Other choice: the blue S alone.
3. **The closing line.** The video says "Your community, in motion." The homepage footer says "Your
   fans, in motion." Recommended: keep the video as voiced; decide the footer separately.
4. **Cursor on "Book a demo".** Recommended: no cursor.
5. **The end card has no app screen** for 4.7 s. Recommended: accept it, as the reference does.
6. **The button in the video cannot be clicked.** Recommended: on the homepage, a real link over the
   button area when the video ends. That is embed work, not part of this shot list.

## Not checked

- Word onsets marked est. ("SportIn" about 41.6, "every" about 44.0, "motion" about 46.75).
- Line widths of the motto at 56 px. The builder measures them; the fallback is 52.
- Any still for S21 to S24: none is rendered.
- How the reference frames compare at 41 to 53 s (test 3).
- Creative director's note: the cards in S21 to S23 are 12 to 26% of the frame width, smaller than the
  45% hero minimum used in parts 1 to 3. They are a ring of supporting cards with the motto as the
  hero. If the first stills read as too small, the builder scales them up and drops one card per wave.
