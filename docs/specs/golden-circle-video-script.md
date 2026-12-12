---
scope: repo
applies_to: [sportin-website]
---

# Golden Circle video: script and production plan

Draft written 2026-12-08 for Adrian's approval. Nothing is generated or rendered yet.
Card line: `no card`.

## What this is

A motion video that explains SportIn with the Golden Circle (Why, then How, then What), built
from the app's own elements. It goes on the homepage, below the partner logo strip, as an MP4
with an ElevenLabs voice.

Theme: every app element is shown in the app's white (light) theme, not the dark one. Adrian
confirmed this on 2026-12-08. The app screens in `proto/app-screens.html` are dark, so they are
redrawn in the light theme, matching the light plates on the homepage.

## Reference: the Gojiberry video

Vimeo 1200663002, 70.8 seconds, 1920x1080. What we take from it:

- Light background with a faint grid of squares.
- One short line of type on screen at a time, with one word in the brand colour.
- Product elements float as cards on the canvas. No phone frame.
- The brand logo arrives about a third of the way in, and again at the end with the button.

What we do not take: its story order. Gojiberry tells problem, product, number. We tell Why,
How, What. We also have no "3-5x" number beat, because SportIn has no sourced number to show.

## Length

Recommended: 60 seconds, 113 spoken words. That is under two words a second, which leaves
room for the ring changes and for the viewer to read the motto. A 30 second cut-down follows.

## The visual idea

Three hairline rings, drawn in the site's own frame style with corner marks.

- The centre ring is Why. The video starts inside it.
- The camera pulls back to the second ring, How. Four app elements sit on that ring, one per spoken line.
- The camera pulls back again to the outer ring, What. The elements gather into one app view.
- At the end the three rings close, and the real SportIn logo file takes their place.

A small three-ring marker stays in the top right corner and fills ring by ring, so a viewer
always knows which ring the video is in.

## Script, 60 seconds (version 2)

Version 2 follows Meera's audit in Apple's style and Eowyn's brand check, both on 2026-12-08.

| Time | Ring | Voice | Type on screen | Picture |
|---|---|---|---|---|
| 0 to 5 | Why | Every community starts with people who care. | people who care | Real footage of a group running (`assets/site/media/clip-rungroup.mp4`), inside the centre ring. |
| 5 to 10 | Why | It doesn't matter if you are a brand, a sports club, an NGO, or even a running influencer. | Six, one word at a time: Brand. Sports club. NGO. Influencer. Company. City. The voice says the first four; the last two appear in the pause after it. | The same footage widens. No drawn people. |
| 10 to 15 | Why | We believe every member deserves a part to play. | a part to play ("part" in brand blue) | Ring label "Why". |
| 15 to 21 | How | So we turn real-world movement into a game your people play together. | Movement, made a game | Pull back to the second ring. Label "How". The League fixture from the Engagement plate: two sample communities, score "5.4 – 4.9", each side labelled MI. |
| 21 to 27 | How | Give them a season. Leagues. Conquer. Custom challenges. Something to play for, every week. | A season to play | The three formats from the Engagement plate in turn: League, Conquer, Custom. The Custom challenge card fills toward its community target in km. |
| 27 to 34 | How | Levels put members up against people like them. Sentry checks every result. Every win is earned. | Fair to every level | Tier cards Bronze to Master (`proto/media/app/tier_*.png`). A result row near the top of a sample board; the Sentry check lands on it. Invented sample names only. The last place is never shown. |
| 34 to 38 | How | Wins become posts. Every share carries your logo. | Carries your logo | Three share templates, redrawn flat: distance, pace and time only. A neutral placeholder logo file that reads "Your logo". No invented community name. |
| 38 to 43 | How | Rewards come from your sponsors and local shops. Movement that pays back. | Movement that pays back | Reward cards with a progress bar and the label "Next", then "Earned". No unit target. Generic product pictures only. |
| 43 to 47 | What | That is SportIn. | (none) | Pull back to the outer ring. Label "What". The real SportIn logo files come in. |
| 47 to 55 | What | One app, for every kind of community. | The motto, word for word: "SportIn turns fan communities into active ecosystems that generate new revenue and measurable impact by gamifying real-world movement." | The four elements from the How ring settle into one app view. |
| 55 to 60 | Close | Your community, in motion. Book a demo. | Your community, in motion | The rings close. The real logo file, the button "Book a demo", the address sportin.io. |

Word count: Why 34, How 62, What 10, Close 7. Total 113.

Voice: approved by Adrian on 2026-12-08. File `proto/golden-circle/assets/voice-take7-bryan-even.mp3`,
49.1 seconds, ElevenLabs voice "Bryan - Charismatic & Professional", model `eleven_v4`. The video
length follows the voice: about 53 seconds with the end card. The time column above is the plan;
the build uses the real word timings.

Notes on the copy:

- The motto is on screen only, word for word. It is not spoken: 18 abstract words do not work
  for the ear, and the short voice line gives the viewer time to read it.
- "We believe every member deserves a part to play" is a new line. It follows the approved
  public line "Give every member a part to play". Adrian approves it or picks another Why:
  "We believe a community is made by what its people do together."
- Section endings use the homepage's own titles: "Fair to every level", "Every share carries
  your logo", "Movement that pays back".
- No numbers are claimed. Figures inside app elements are sample data. Every frame with sample
  figures shows the label "Sample screens, illustrative figures".
- Alternative closing lines: "Start your first season. Book a demo." or "Give every member a
  part to play. Book a demo." (the second only if the Why line changes).

## Script, 30 second cut-down (52 words)

| Time | Ring | Voice | Picture |
|---|---|---|---|
| 0 to 7 | Why | Every community starts with people who care. We believe every member deserves a part to play. | Running footage in the centre ring, then the ring label "Why". |
| 7 to 20 | How | So we turn real-world movement into a game. A season to play. Fair to every level. Every share carries your logo. And movement that pays back. | One element per phrase. Game: League fixture. Season: the three formats. Level: tier cards. Logo: share template. Pays back: reward card. |
| 20 to 30 | What | That is SportIn. Your community, in motion. Book a demo. | Real logo files, the motto word for word as on-screen text, then the button and sportin.io. |

The cut-down uses the same labels and notes as the 60 second script, including "Sample screens, illustrative figures".

## Changes from version 1, and why

- Why ring: the line about members going quiet is cut. It was a problem statement, used an
  unsourced "most", and told the buyer their own people are passive.
- Avatars removed. They are illustrated people of unknown origin.
- The "season calendar strip" is removed. It does not exist in the app. The League fixture replaces it.
- Team km bars no longer sit beside a fixture score, so km cannot be read as the score.
- "Every run becomes a post" is replaced. It sounded automatic and narrowed the product to runners.
- Share templates are redrawn without step counts, the footprint icon and the "NORTHSIDE FC" branding.
- Reward cards show no unit. The terms say rewards are earned on steps, so km would invent a rule,
  and step counters are not allowed on screen. The "Focus Coffee" can picture is not used.
- The rings resolve into the real logo file, not a shape drawn in code.

## How it gets built

Two engines exist in our code.

1. The `explainer-video` kit (skill `explainer-video`, files in `~/.claude/skills/explainer-video/kit/`).
   One HTML page paints any moment through `seek(t)`. Headless Chrome captures every frame.
   ffmpeg encodes. It syncs type to the voice word by word and has sound effects, mix and
   loudness scripts. Recommended.
2. `proto/tools/render-fan-film.js` in this repo. Playwright steps `renderAt(t)` at 1920x1080
   and encodes with ffmpeg. Simpler, with no voice sync.

Plan: use the kit, at 1920x1080 and 30 frames per second, on the light site background. This
is a change from the kit's earlier 3:4 dark format; the taste rules stay (no glow, no gradient
text, real logo files, no music bed).

Steps, in order:

1. Adrian approves the script and the length.
2. Voice. Pick an ElevenLabs voice (calm, plain, professional), generate the voiceover from the
   approved script. This spends ElevenLabs credits, so Adrian approves the spend before any generation.
3. Word timings from the voice file, to place every cut on a spoken word.
4. Build the page. App elements are copied from the code that already draws them
   (`index.html` plates, `proto/app-screens.html`), in the white theme.
5. Contact sheet of stills for review before the full render.
6. Render, add effects (whoosh on ring changes, low hit on the logo), mix to about -14 LUFS, encode MP4.
7. Brand check by Eowyn on the stills and the final file.
8. Embed below the partner strip on a feature branch with a pull request: poster image, pause
   control, captions file, and a still final frame under reduced motion, as `docs/PRODUCT.md` requires.
   It goes live only with Adrian's approval.

## Tools: what each one does here

- ElevenLabs: the voice. Used.
- Higgsfield: not used for people. The brand rules do not allow generated people, and the app
  elements must be the real ones, so they are drawn in code. The only people in the video are
  those in the real running footage already on the site.
- Our render kit: everything on screen.

## Open points

- The earlier explainer project folder (`~/dev/.dr-scratch/sportin-explainer/`) and its
  speech-to-text model are no longer on this machine. The kit code is intact. Word timings need
  either the ElevenLabs transcription tool or a new download of the model file
  (`ggml-base.en.bin`, about 148 MB). Any download is asked for first.
- The reference video's voice track could not be read from here; pacing was taken from its frames.
