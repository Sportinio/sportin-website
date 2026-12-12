---
scope: repo
applies_to: [sportin-website]
---

# Golden Circle video: shot list, part 2 (How opening)

Written 2026-12-08 by the design lead (Galadriel) for Adrian's approval. Card line: `no card`.
Covers 13.27 to 24.04 s. Nothing is built from this until Adrian approves it.
Rules: `docs/specs/golden-circle-reference-study.md`. Look: the approved first 10 s
(`proto/golden-circle/out/part1/sheet.jpg`). App UI comes from the real iOS app, light theme only.

Voice segments (take 7): 13.27–17.22 "So we turn real-world movement into a game your people play
together." 17.82–18.65 "Give them a season." 19.02–19.61 "Leagues." 19.80–20.28 "Conquer."
20.52–21.61 "Custom challenges." 21.93–24.04 "Something to play for, every week."

## The device: the band

How moves along the ring. At 13.27 the camera dives into the How ring of the S7 end frame.

- Zoom about the point (960, 120), scale 5.806 by the end, in-out, 13.27 to 13.72. The How ring
  (centre 960, 540, radius 310) becomes a band: centre C = (960, 2560), radius 1800, top at y 760.
  The Why disc leaves below the frame, the What ring above. Strokes stay 2 px.
- The world rotates by -phi about C. An item at ring angle theta sits at alpha = theta - phi:
  x = 960 + Rc sin(alpha), y = 2560 - Rc cos(alpha), rotateZ alpha, rotateX 10°, rotateY -0.5 alpha,
  perspective 1600, Rc = 1824 + H/2 (card bottom 24 px above the band). Items unmount past |alpha| 45°.
- The blue How stroke runs from 0° to max(90°, phi + 40°). It reaches 276° by 24.04.
- Corner index: the middle ring turns blue from 13.27 to 13.45.
- No cursor in this stretch. No footage.

Item angles: run card then match card 9°; leaderboard and Time Scope card 52°; League Compete card 85°;
Custom Compete card 141°; NEXT REWARD card 230°; Pending Compete card 264°.

Camera phi (in-out unless marked): 13.27–14.15 at 0; 14.15–15.20 0 to 1; 15.20–15.50 1 to 9;
15.50–17.22 9 to 10; 17.22–17.50 whip 10 to 45; 17.50–18.70 45 to 46; 18.70–19.02 whip 46 to 85;
19.02–19.61 85 to 86; 19.61–19.80 86 to 112; 19.80–20.28 112 to 114; 20.28–20.52 114 to 141;
20.52–21.61 141 to 142; 21.61–21.93 whip 142 to 230; 21.93–23.20 230 to 231; 23.20–23.70 231 to 250;
23.70–24.04 250 to 251. Word onsets are estimates until the builder measures them from the audio.

## Shots

### S8. 13.27 to 15.20. "So we turn real-world movement"

- Opens on the S7 end frame, then the dive. The "Why", "How", "What" labels fade 13.27 to 13.42.
- Picture: the run share card from S4 (ShareCardTemplate9), 324 x 576 px, white face, no photo.
  DISTANCE "8.10 km", PACE "5:24 /km", TIME "43:44" (the same run as S4), route line 4 pt in #0751FB,
  blue SportIn mark. Rests at 9°: centre about (1290, 474).
- Type: left-aligned at x 160, two lines, cap tops y 404 and 496: "So we turn" / "real-world movement"
  (second line blue).
- Motion: 13.60–14.20 the card travels the band from 40° to 9° (expo-out). 13.95–14.85 the route draws
  while DISTANCE counts 0.00 to 8.10 and TIME 00:00 to 43:44. 14.20 PACE fades in. 14.95–15.20 the
  three stats fade out, so no km is on screen at the flip.
- Out: the flip.

### S9. 15.20 to 17.22. "into a game your people play together."

- Flip 15.20–15.50, rotateY 0° to 180°; edge-on, the box morphs from 324 x 576 to 707 x 349. Card ends
  centred at (960, 562).
- Back face: a panel in #F2F3F7, radius 28, with two League match rows (white, 1 px border black 9%,
  radius 16): home logo tile and name bar, score "x.x - y.y" with small "MI", name bar and away logo,
  status chip above left. Row 1 "LIVE", "5.4 - 5.5". Row 2 "FINISHED", "6.1 - 5.8", arrives 16.40.
- Type: centred, "into a [game] your people play together.", "game" a filled pill.
- Motion: 15.70–16.30 the home score counts 5.4 to 5.7, taking the lead at about 15.85.
  16.40–16.70 row 2 drops in. Slow push 1.00 to 1.06 over the shot.
- Out: whip along the band at 17.22, in the silence.

### S10. 17.22 to 19.02. "Give them a season."

- Picture: the S1 leaderboard card, clipped to 600 x 520: "Individuals | Legends", tier strip, rows 1
  to 3 with values as grey bars, row 4 cut by the card edge. Rests at 52°: centre (1214, 492).
- Time Scope card (Adrian's decision 3): floating white card, 420 x 150, radius 20: header "Time Scope",
  a rosette symbol, "This Season", subtitle as a grey bar.
- Type: left-aligned at x 160, cap top y 480: "Give them a [season].", "season" a pill.
- Motion: 17.50–18.10 rows drop in 150 ms apart. On "season" (about 18.35) the Time Scope card springs in.
- Out: whip 18.70–19.02, so the next card lands on "Leagues".

### S11. 19.02 to 21.61. "Leagues. Conquer. Custom challenges."

One shot travelling along the band.

- League Compete card (competition kind), 600 x 368: "Active" pill, title as two grey bars, strip with
  calendar bar, clock "30 days", team count "8". No target, no unit.
- Custom Compete card, the approved S3 face: "Run 100 km together this month", "Active", strip with
  calendar bar, "30 days", people count "1.239", target "100 km".
- Type: centred, one line built word by word: "[Leagues]." at 19.02, "Conquer." at 19.80 in plain ink
  with no pill, "[Custom challenges]." at 20.52.
- Motion: follows the phi table. During "Conquer" the camera drifts between the two cards, each about
  half visible at a frame edge. There is no Conquer card. At about 21.05 a "Joined" pill springs in on
  the Custom card and the count ticks 1.239 to 1.240.
- Out: whip 21.61–21.93. The km card and the MI card are 89° apart and never share a frame.

### S12. 21.93 to 24.04. "Something to play for, every week."

- Picture: the NEXT REWARD card from S2, 794 x 260, centre (960, 606): "NEXT REWARD", title bar,
  percentage, "x.x / 3.7 MI", bar.
- Type: centred. "Something to play for," in blue, "every week." in ink.
- Motion: 22.10–23.20 the bar fills 62% to 89% and the figure counts 2.3 to 3.3 MI. From 23.20 the band
  moves on: the reward card goes left and the next League Compete card enters at the right with a
  "Pending" pill. That card has no unit.
- Out at 24.04: handed to part 3 ("Levels"), continuing along the band.

## Labels and their app source

- DISTANCE, PACE, TIME, km, /km: share card (ShareCardTemplate9).
- LIVE, FINISHED, "x.x - y.y", MI: League match row.
- Individuals, Legends: leaderboard entity wheel.
- Time Scope, This Season: leaderboard quick filter menu, Medals metric only
  (`LeaderboardQuickFilterMenu.swift`), read on a branch that was not verified as testing-ios.
- Active, Pending, Joined, "30 days": Compete card pills and strip.
- NEXT REWARD, %, "x.x / y.y MI": rewards card.
- Sample content, not app labels: "Run 100 km together this month", every score, count and percentage.

## Decisions for Adrian

1. "Conquer". The voice names a format the app does not have yet. Recommended: the word in plain ink,
   no pill, no picture of its own. Other choices: a pill like the other formats, or no word on screen.
2. "every week". No weekly cycle was found in the app. Recommended: keep the line, do not colour
   "every week", show only the next card arriving.
3. "This Season". A real label, but only under the Medals metric and on an unverified branch.
   Recommended by the creative director: draw the Time Scope card only if the builder finds the label
   on testing-ios; otherwise the leaderboard alone, with "season" carried by the type.

## Departures from the app

- Light redraws of surfaces the app pins dark: share card face, Joined and Pending pills, Compete strip.
- Counting distance, time and scores; the app shows them static.
- Match rows on a page-colour panel; the Time Scope section drawn without the rest of its menu.
- Drawn stand-ins for SF Symbols. Edge cards tilt up to about 30°.

## Not checked

- Swift citations against testing-ios. The match row's exact layout: the builder reads the real view first.
- Word onsets. The unit of the Medals board. No still is rendered for S8 to S12.
