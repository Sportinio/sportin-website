---
scope: feature
applies_to: [sportin-website]
status: draft, waiting for Adrian's go (2026-12-09)
---

# League explainer: script and storyboard (draft 1)

One film, about 48 seconds, 1920x1080, white theme. The league name is one variable.
Only the opening (0 to 4 s) changes per variant. The body (4 to 48 s) is shared and never
says "clubs", "brands", "gyms" or "teams of a company".

## Sources read

- `https://www.sportin.io/leagueofbrands` (live League of Brands page)
- `https://try.sportin.io` and `https://try.sportin.io/arena/leagues/league-of-brands-26`
- `proto/pages/league-of-gyms.html` (League of Clubs draft page)
- App repo `rork-sportin-io`, branch `testing-ios`, read-only: league match room, team rows,
  standings (played, won, drawn, lost, points), AI commentary, momentum bar.
- Same app repo, `ios/SportInIo/Views/Share/LoBShareTemplatePickerSheet.swift`: League of
  Brands share templates (Fixture before the match, Scoreboard, Player of the Game) with team
  logos. The film assumes League of Clubs gets the same cards; Adrian to confirm.
- Current voice script: `voice-draft5.md` (explainer). The script table below is draft 2 and
  is superseded.

## What the sources agree on (safe for the shared body)

- A team is the organisation's own people. Everyone who moves counts.
- A phone is enough; wearables connect too.
- A match lasts 24 hours, one team against another, live.
- The winner takes 3 points. Standings move after every match.
- AI commentary tells the story of the match.
- The season ends with one team lifting the cup.

## Where the sources disagree (kept out of the shared body)

| Topic | League of Brands (live) | League of Clubs (draft page, Adrian 2026-12-09) |
|---|---|---|
| Format | One league table, every team plays every team | Groups of four, knockouts, final |
| Smallest team | 10 people | 20 people |
| Score | Page says "most distance" and "the bigger your team, the harder you are to beat"; the app and organiser posts use Movement Index | Movement Index, average per person, so size does not matter |
| Price | 4.90 euro per person per month | not stated |
| Team count | 12, 13 and 16 on different pages | not stated |

Not stated anywhere: Clubs season dates, group count, prizes. Sub-teams by location come
from Adrian's note only. None of these are in the film.

## Script (draft 2: emotion first)

Adrian, 2026-12-09: the film must make the viewer feel something, so they join with their
organisation. Draft 1 explained the rules; draft 2 tells one match as a story. The viewer is
the owner. The feeling: pride in your own people, a rival, a late comeback, one cup.
Rules appear only as part of the story (24 hours, 3 points, standings, cup).

Voice: same ElevenLabs voice as the Golden Circle film (Bryan), slower and warmer, with
pauses. Opening line is its own take per variant; the body is recorded once.

| # | Time | Voice | On-screen text | Picture |
|---|---|---|---|---|
| 0 SWAP | 0.0 to 4.0 | "The League of Clubs." | League of Clubs | Still title card. SportIn mark above, league name below. Fades only. |
| 1 | 4.0 to 10.0 | "Your people already move. Every morning. Every evening. Each one alone." | (none) | Small avatars far apart on the grid, each with its own quiet step count. No link between them. Soft, slow. |
| 2 | 10.0 to 16.5 | "Give them something to move for. Your name." | Your name | One crest appears in the centre. The avatars turn and pull in around it. Their counts join into one. Pop per arrival, rising in pitch. |
| 3 | 16.5 to 24.0 | "Match day. Twenty-four hours. Your team against another." | 24 hours | The crest slides left into the app match room (redrawn from the real app). A rival crest enters right. Clock sweeps. Momentum bar swings to the rival. Your team falls behind. |
| 4 | 24.0 to 33.0 | "It is late. You are behind. Then someone goes out for one more walk." (pause) "And another." | 23:41 | Clock near the end. One person's row lights up, then a second, then many. The momentum bar creeps back. One AI commentary line pops in. At the last second the score flips. Hit sound. |
| 5 | 33.0 to 39.0 | "Full time. Three points. Won together." | +3 | "+3" lands on your crest. The match room shrinks into a standings row; the row climbs. |
| 6 | 39.0 to 44.5 | "One season. One cup. Lifted by your people." | (none) | Standings fold to the top row. The cup rises, the avatars gather under it. Chime. |
| 7 | 44.5 to 48.0 | "Bring your team." | Bring your team. sportin.io | Still end card. SportIn wordmark. Fades only. |

The film never says how the score is counted (average or total), so it is true for every
league. One late walk flipping a close match is true under both.

Sample teams only (plain crests, "Your team" against a sample rival). No real brand logos.
Label "Sample screens, illustrative figures" stays on, as in the Golden Circle film.

## Storyboard links (how each shot hands over to the next)

1. Title card fades out to the empty grid.
2. Lonely avatars appear, far apart.
3. The crest appears; the avatars gather. The crest stays on screen from here to the end.
4. The crest slides left and becomes the home team of the match room; the rival enters right.
5. Same match room, later on the clock: rows light up, bar comes back, score flips.
6. The match room shrinks into one standings row; the row climbs.
7. The standings fold to the top row; the cup rises; the same avatars gather under it.
8. Cup fades to the end card.

## Swappable opening

- Name is one variable (`?name=Clubs`, default Clubs). The card prints "League of <name>".
- The opening is always exactly 4.0 s, so body timing and sound cues never move.
- Opening voice: one short take per variant. Cut on silence at 4.0 s.
- Proof: render League of Clubs and League of Brands; frames from 4.0 s on must be identical.

## Working choices (Adrian can overrule)

- Same film body for every league name; only the opening changes. Format details (groups,
  knockouts, table, smallest team) stay on each league's own page.
- Length about 48 s, 1920x1080 MP4. Wide web version only if Adrian asks for it on a page.
