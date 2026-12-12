---
scope: feature
applies_to: [sportin-website]
feature: followers-page
status: Stage 1 DRAFT (layout and text only). Waiting for Adrian's approval. Nothing is built.
date: 2026-12-08
---

# Followers page: stage 1, layout and draft text

The Followers card on the homepage ("Where does your community play?") will lead here. Today
it opens calendly.com/sportin.

**Who it is for**
1. NGOs whose supporters feel disconnected, so they do not help the NGO raise money.
2. Runner influencers and creators who have a community behind them and no way to earn from it.

**Job of the page.** Show both audiences how challenges, competitions and rewards turn followers
into an active team, then get the reader to book a demo.

**How this was made**
- Text: Meera (copywriter). Every word is a DRAFT for Adrian to edit.
- Layout: the designer (Galadriel) studied the live homepage.
- gojiberry.ai: read on 2026-12-08 for motion and element ideas.
- Brand check: Eowyn. Round 1 was BLOCK, with 2 blocking and 9 smaller findings. All are fixed.
  Round 2 is PASS, with notes applied.

**Placeholders**
- `[CONFIRM: …]` marks a product fact nobody could verify.
- `[FIGURE NEEDED: …]` marks a number we do not have.
- `[VISUAL NEEDED: …]` marks a picture that does not exist yet.
- The page claims no figure, partner, result or testimonial.

---

## Design rules for the whole page

**Background, flow and animation are 100% the homepage's** (Adrian's direction). The builder
reuses all three background layers unchanged:
1. `.wash` with `/proto/hero-squares.jpg`.
2. The seeded `.zf` blue cube field.
3. The pointer light, ripple and idle wave.

The cube-field script measures itself from `.plays` and ends 96px below it. So the page keeps
the homepage's structure: `main > .wash`, then `section.hero`, then `section.plays.v.vh.gl`.
Sections after that sit on plain `--bg`, as the homepage's `.where` does.

**Same language as the homepage**
- Same header and footer.
- Colours: bg #F7F9FC, ink #0A1020, blue #0751FB.
- Type: Fustat for titles, Instrument Sans for body.
- Buttons: `.btn` 48px, radius 8.
- Frames: 1px hairline frames with plus-mark corners.
- Glass: the `--gl-bg` glass cells, with the single small shadow `--gl-drop`.
- Draw-in: elements draw in with spBuild.

**Borrowed from gojiberry.ai.** These apply to elements and their motion only, never to the
background:
- headlines that reveal word by word;
- numbered steps (1/3, 01–03);
- a bento grid of labelled cards;
- numbered points where the visual changes with the active point.

Every motion has a still final state and respects reduced motion. Anything that plays by itself
gets a visible pause button (`.ppz`).

**Not borrowed from gojiberry:**
- its logo marquee, because we have no verified NGO or creator partners;
- its stat counters and testimonials, because we have no sourced figures or quotes.

**Out of scope:** desktop light at 1440px, one version only. No phone or dark work until Adrian
picks the final version. No gradient text and no glow. Never framed as football.

**Do not use**
- `screen-leaderboard.png`: dark mode, with real names and faces.
- `media/ugc/weekly.jpg`: unknown origin, and its "AVG STEPS" panel is the step-counter look.
- `media/faces/*`: unknown origin.
- `card-client.*` and `hv-client.*`: they belong to the Clients card.
- Any file of the separate gym/Clients page.

---

## Section list

### 0. Head (SEO)

- **Title (53 characters):** SportIn · Challenges for NGOs and running communities
- **Alternative title:** SportIn · Followers: give your community a season to play
- **Meta description (143 characters):** Run challenges and competitions for your supporters or
  your running community. Free to create. Your people move together, and you earn from it.
- **Fallback meta:** use this if the earning path is not confirmed by launch. "Run challenges and
  competitions for your supporters or your running community. Free to create. Give your people
  a reason to show up."
- **Motto:** Adrian decides whether this sub-page keeps its own meta, or carries the motto
  word for word as the homepage meta does.

### 1. Header

**Layout**
- The homepage header markup, unchanged: the mark on the left and `.btn.pri.sm` "Book a demo"
  on the right.
- When scrolled, it becomes the same floating frosted panel as on the homepage.
- Nav links point to homepage sections (`/#plays`, `/#where`), plus one page anchor, `#how`.

### 2. Hero

**Layout**
- The homepage `.copy` glass panel, centred, max-width 880.
- It sits over the wash and the cube field, exactly as on the homepage.

**Motion**
- Gojiberry borrowing: the headline reveals word by word, once, on load. Its still state is the
  full line.
- The cube field, pointer light and wave are unchanged.

**Text (DRAFT)**
- **Eyebrow:** For NGOs and runners
- **Headline, options (Meera's pick first):**
  1. People who run with you, not just watch.
  2. Give your followers something to play for.
  3. Your followers, moving together.
- **Subline (21 words):** Challenges and competitions for NGO supporters and running
  communities. A reason to show up every week, and new income behind it.
- **Fallback subline** (if the earning path is not confirmed by launch): Challenges and competitions
  for NGO supporters and running communities. A reason to show up every week, all season long.
- **Primary button:** `.btn.pri` "Book a demo" (calendly.com/sportin)
- **Secondary:** a text link under the button, "Create your community, free"

**Why option 1:** it is the line already on the Followers card. The click lands on the promise
the card made, and it works for both audiences.

**Differs from the homepage (Adrian to decide):**
- The homepage hero leads with "Create your community". This page leads with the demo.
- The site has no secondary button style, so "Create your community, free" becomes a text link.

### 3. The two problems

**Layout**
- One hairline frame, 1240 wide, with plus corners.
- It sits in the slot where the homepage has its partner strip (`.boards`).
- Two glass cells side by side:
  - left cell: NGOs;
  - right cell: runners and creators.
- Each cell ends with a "See how" link that jumps to its block (sections 5 and 6).

**Motion**
- Gojiberry borrowing: the framed cells.
- The frame draws in, then the two cells draw one after the other, using the timing of the
  homepage logo tiles.
- Still state: the finished frame.
- This is a new component. Adrian to decide.

**Text (DRAFT)**
- **Eyebrow:** Two kinds of followers
- **Headline:** They care about you. They need something to do.
- **Cell A**
  - Label: For NGOs
  - Title: Supporters who care, between appeals
  - Body: Your supporters believe in the cause. Then the campaign ends, and their care has
    nowhere to go until the next appeal.
- **Cell B**
  - Label: For runners and creators
  - Title: A community that follows, but does not pay
  - Body: People run because of you. They read your posts and copy your routes. You have built
    a community, and so far it earns you nothing.

### 4. How it works (`section.plays.v.vh.gl`, id `how`)

**Layout**
- The homepage framed rows, reused: three rows, each a text cell beside a visual cell.
- Rows alternate sides, as on the homepage.
- Each row has a numbered chip: "1/3", "2/3", "3/3".
- This section must stay here, because the cube field measures itself from it.

**Visuals**
- **Row 1:** the homepage Custom challenge panel (`.ch`, slider panel `slP3`). Any sample text
  is marked `data-ph`.
- **Row 2:** `[VISUAL NEEDED: invite screen, captured light with sample data from the
  rork-sportin-io app]`
- **Row 3:** the homepage League / Conquer / Custom slider, verbatim, with its `.ppz` pause.

**Motion**
- The homepage rows draw in on scroll (JS_H), unchanged.
- Gojiberry borrowing: the numbered steps (its "1/4" pattern).

**Text (DRAFT)**
- **Eyebrow:** How it works
- **Headline:** Three steps from followers to a team.
- **1/3 Create your community.** Free. Add your name and your logo. `[CONFIRM: what the owner
  sets up at this step]`
- **2/3 Invite your people.** Send one link to your supporters or your running group.
  `[CONFIRM: invite is a link or code]`
- **3/3 Run a challenge or a competition.** Pick a format and play. Every result is checked by
  Sentry before it counts.
- **Button under the rows:** Book a demo

### 5. NGO block (plain `--bg`, `.wrap` 1180)

**Layout**
- A two-column frame.
- **Left (5/12):** one card in the homepage card style (`.wcard`), 4:5 and radius 16.
  - Video: `card-member.mp4`, real footage of runners on a bridge.
  - Glass caption: `.wt`.
  - Pill: `.wfor`, reading "For NGOs".
- **Right (7/12):** the eyebrow, headline and body, then three numbered points (01, 02, 03)
  separated by hairlines.
- **Under the points:** two share templates, `media/ugc/card-t10.jpg` and `card-t12.jpg`.

**Motion**
- The card and its caption build with spBuild, using the homepage card values.
- Gojiberry borrowing: as you scroll, one point at a time becomes active (ink colour, the others
  ink3).
- The video plays only while on screen, with a `.ppz` pause.

**Text (DRAFT)**
- **Eyebrow:** For NGOs
- **Headline:** Turn supporters into a team for your cause.
- **Body:** Give your supporters a whole season. They join your team, move every week and see
  the total grow together. Each round gives them a reason to come back, and something to tell
  their friends.
- **01 A reason to show up.** Challenges and competitions run all year, so your supporters have
  something to do between campaigns.
- **02 Every share carries your logo.** Supporters turn their runs and wins into posts with
  ready-made templates. Your cause goes out to their friends with each one.
- **03 A sponsor behind your season.** Bring a sponsor to back your season, or local shops near
  your supporters as reward partners.
  - `[CONFIRM: how the money reaches the NGO]`
  - Options to check: a sponsor pays the NGO for the season, or a donation link inside the
    challenge.
  - Until confirmed, this point names sponsors and partners only and promises no donation
    feature.
- **Proof line:** `[FIGURE NEEDED: one documented result from an NGO season, with source]`.
  Leave it out until we have one.
- **Button:** Book a demo for your NGO

### 6. Runner-creator block

**Layout**
- The mirror of section 5: the points on the left, the card on the right.
- **Card:** `media/ugc/runcam-magazine.mp4` with poster `runcam-magazine.jpg`, a real race clip
  under the magazine template.
- **Next to point 02:** the runner ladder from 3K to 42K (`.ladr`, `app-assets/race_*.png`).

**Motion:** the same as section 5.

**Text (DRAFT)**
- **Eyebrow:** For runners and creators
- **Headline:** Your community runs with you. Now it can earn for you.
- **Body:** You already set the pace for people who follow you. Now run your own challenges and
  competitions for them, under your name, with rewards worth chasing.
- **01 Your own season.** Leagues, cups, Conquer and Custom challenges. Something for your people
  to play for, every week.
- **02 A board for every runner.** Runner levels from 3K to 42K give each distance its own
  leaderboard, so a first 5K and a marathon both count.
- **03 Earn from what you built.** Bring your own sponsors, or turn local shops near your runners
  into partners.
  - `[CONFIRM: every way a creator earns on SportIn]`
  - Is it only sponsors and partners? Is there also paid entry from members, or a share of
    revenue?
  - Write only what exists.
- **Proof line:** `[FIGURE NEEDED: one documented creator result, with source]`. Leave it out
  until we have one.
- **Button:** Book a demo

### 7. Formats and rewards (bento grid)

**Layout**
- A bento grid, 1180 wide, inside one hairline frame with plus corners. Five cells:
  - **row 1:** a large League cell (span 2), a Conquer cell, and a Custom challenge cell;
  - **row 2:** a wide "Fair to every level" cell and a wide "Movement that pays back" cell.
- Each cell has a small uppercase label, a title, one line of text, and a visual that fills the
  cell.

**Visuals**
- League, Conquer and Custom: stills from the homepage slider panels.
- Fair to every level: the level ladder.
- Movement that pays back: the reward cards, `.rwg` (`media/rewards/*.png`).

**Motion**
- Gojiberry borrowing: the bento grid of labelled cards.
- The cells draw in with spBuild one after the other. Still state: all cells drawn.

**Text (DRAFT)**
- **Eyebrow:** What you can run
- **Headline:** Something to play for, all year.
- **LEAGUE.** Teams play each other every round, scored on the Movement Index.
- **CONQUER.** Teams claim landmarks in their city by running.
- **CUSTOM CHALLENGE.** Set your own goal for running, walking or cycling, and fill it together.
- **FAIR TO EVERY LEVEL.** Levels put people up against others like them. Sentry reviews every
  result before it counts.
- **MOVEMENT THAT PAYS BACK.** Members earn rewards by moving. Rewards come from your sponsors
  and local partner shops.

**Word choice:** the homepage sample screens say "weekly matches". This page says "round",
following the NGO rule.

### 8. Pricing line

**Layout**
- One framed strip, 1180 wide, with plus corners, sitting on a hairline.
- The line on the left, the button on the right.
- No prices and no figures.

**Text (DRAFT)**
- **Line:** Creating your community is free. You pay when you run challenges and competitions.
- **Small print:** `[CONFIRM: link to prices, or "We share prices in the demo."]`
- **Button:** Create your community, free (destination still open, see decision 4)

### 9. FAQ

**Layout**
- 1180 wide. The title on the left (4/12).
- On the right, six numbered `<details>` rows (01–06), separated by hairlines, with chevrons.
- Full keyboard support.
- This is a new component. Adrian to decide.

**Text (DRAFT)**
- **01 Is SportIn free?** Creating your community is free. You pay for the challenges and
  competitions you run. `[CONFIRM: where prices are shown]`
- **02 Do my supporters have to be runners?** No. Custom challenges work for running, walking and
  cycling. Levels put people up against others like them, so everyone has a fair place to start.
- **03 How does this help an NGO raise money?** It gives supporters a reason to stay active with
  you all year, and every post they share carries your name. Sponsors can back your season, and
  local partner shops can fund rewards for your members. `[CONFIRM: the money path to the NGO]`
- **04 How do I earn as a runner or creator?** You run challenges and competitions for your
  community and bring sponsors or local partners in. `[CONFIRM: the full list of ways a creator
  earns]`
- **05 How do you stop people cheating?** Sentry, our anti-cheat check, reviews every result
  before it counts. A ride logged as a run does not count.
- **06 What can members win?** Rewards from your sponsors and local partner shops, earned by
  moving. The full rules are in our rewards terms (/trophies-terms).

### 10. Closing call to action and footer

**Layout**
- The homepage `.copy` glass panel, centred.
- It sits directly above the homepage footer `.sfoot`, which is reused verbatim.
- The footer already draws `hero-squares.jpg`, so the page ends on the same image it opens with,
  as gojiberry's last band does. No new background.
- Footer anchors become `/#…`. The footer's relative image URL must resolve to `/proto/`.

**Motion:** the panel builds once with spBuild.

**Text (DRAFT)**
- **Headline, options (Meera's pick first):**
  1. Give your followers a season to play.
  2. Your followers are ready to move.
- **Body:** Book a demo with us. We will show you a challenge built for your community.
- **Primary button:** Book a demo
- **Secondary:** a text link, "Create your community, free"

---

## Decisions for Adrian before stage 2

1. **NGO money path.** How does money reach the NGO: a sponsor paying the NGO, a donation link,
   or something else? Sections 5 and 9 promise only sponsors and partners until this is
   answered.
2. **How creators earn.** Is it only sponsors and partners, or also paid entry or a revenue
   share?
   - Creators pay for challenges, yet the page says they earn.
   - That only holds if sponsor or partner money covers the cost.
   - The hero subline, the meta and section 6 depend on this answer.
3. **Pricing wording.** "Creating your community is free. You pay when you run challenges and
   competitions." Is this your wording to publish?
4. **"Create your community, free".** The link has no destination yet (`data-todo="start-page"`
   on the homepage).
5. **Page URL** (for example `/followers`), and whether the homepage Followers card should link
   here instead of Calendly.
6. **Hero headline.** Which of the three options?
7. **Departures from the homepage.**
   - Demo-first hero.
   - Framed problem pair.
   - Split audience blocks.
   - Bento grid.
   - FAQ accordion.
   - Pause buttons on the videos.

## Stage 2 (only after Adrian's go)

- Build `proto/followers.html` with its own `proto/followers-v1.css`.
- Reuse the homepage background, header, footer, frames and scripts unchanged.
- Build desktop light first.
- Check locally at 1440px: a screenshot and no console errors.
- Do not ship it live without Adrian's go.

## Brand check log

- **Eowyn, round 1 (2026-12-08): BLOCK.**
  - Blocking: an undocumented "commentary" claim, and an unsourced "30 minutes" demo length.
  - 9 smaller findings: three wrong count annotations, an ellipsis, "set the dates", Conquer
    wording, two lines that sounded written by AI, and the NGO money sentence.
  - All fixed using her suggested wording.
- **Eowyn, round 2 (2026-12-08): PASS.** 6 FIX notes. Three applied here: a fallback subline,
  the NGO point 03 title, and the creator headline. The other three were already fixed (the
  Card A repetition, the stray characters, and the draft status line).
- Eowyn's note: once Adrian confirms the pricing wording, record the pricing model in
  `docs/PRODUCT.md` so later checks have a source.

## As built (stage 2 prototype, 2026-12-08)

Adrian's go on 2026-12-08 said not to copy the homepage, but to take inspiration from gojiberry.ai and make new
elements in the same animation and design language. So the build departs from the stage 1 layout above where the
stage 1 plan reused homepage pieces.

**Files** (untracked, not committed)
- `proto/followers.html` is the built page. Rebuild it with `python3 proto/build-followers.py`.
- `proto/followers/body.html` holds the sections.
- `proto/followers/followers.css` holds the styles.
- `proto/followers/followers.js` holds the motion.

**Taken from `index.html` unchanged**
- all of its CSS;
- the header, which turns to glass on scroll;
- the wash and the blue cube field, with its pointer light and wave. The field now ends 96px below `#how` instead of
  `.plays`.
- spBuild;
- the footer.

**Sections as built**
1. **Hero:** the homepage glass with a bracket badge, a headline that reveals word by word, "Book a demo", and a
   text link to create a community.
2. **Two problems:** one framed pair with a drawing in each cell.
   - NGO cell: a year with two appeals and quiet months between them.
   - Creator cell: followers on one side, "Your income: Nothing yet" on the other.
3. **How it works:** three tabs (01, 02, 03) with an underline that fills, a pause button, and one stage that swaps.
   - Tab 1: a community card with a slot for the logo.
   - Tab 2: an invite link, with people joining.
   - Tab 3: a format picker, with results that Sentry checks.
4. **NGO block:** numbered points. The active point (on scroll or click) swaps the visual in a sticky frame.
   - Point 1: a season strip.
   - Point 2: real footage with a slot for the cause's logo.
   - Point 3: a slot for the sponsor and slots for local shops.
5. **Creator block:** the mirror of the NGO block.
   - Point 1: a season card under the creator's name.
   - Point 2: the real race medals, 3K to 42K.
   - Point 3: sponsors and shops feeding the rewards.
6. **Bento:** League, Conquer, Custom, Fair to every level, and Movement that pays back. Each cell has a bracketed tag
   and its own drawing.
7. **Pricing:** a framed pair.
8. **FAQ:** numbered rows that open and close.
9. **Closing:** a glass panel.
10. **Footer.**

**Notes**
- The drawn visuals are illustrations made for the website. They are not app screens.
- Sample names and figures carry a dashed outline.
- Open founder questions are shown on the page as "Draft note" boxes.
- Share templates that show a STEPS figure or a club name were left out (`card-t10`, `card-t12`, `runcam-*`).

## As built v2 (2026-12-08, after Adrian's review)

Adrian's feedback on v1: too much text, and the design skills were not used. v2 is a visual-first redesign made with
the frontend-design skill. v1 is replaced, not kept as a variant.

**What changed**
- Seven sections became five, plus the close. The FAQ is cut. Pricing is merged into the close.
- Each idea now has one line. Paragraphs became pill tags.
- The draft notes moved off the page. The "Draft copy" badge is now a button that opens the open questions.
- Signature moment: "From followers to a team." On scroll, 36 grey default avatars, scattered on the left, gather
  into one blue team grid on the right. The "Team total" bar fills as they gather. No number is shown. With reduced
  motion, the page shows the finished team.
- Two large audience cards replace the two long audience blocks:
  - NGOs: real running footage and a dashed logo slot.
  - Runners and creators: the six race medals, 3K to 42K.
- How it works: three tabs, one line each, with the same drawn visuals as v1.
- Formats: a bento with one line per cell (League, Conquer, Custom, Levels, Rewards).

**Unchanged**
- The background, facet field, header, footer and frame draw-in all come from the homepage.

**Checks (1440px)**
- No console errors and no horizontal overflow.
- After a scroll, no frame is left held.
- The draft drawer opens, and Escape closes it.
- A full-page screenshot was taken with reduced motion.

## Shell rebuild: section approvals (2026-12-08)

- Hero template (an immersive map with a route and a raised-so-far box at the current km): approved.
- Section 2 template (an earnings slider for creators): on hold. Adrian must first say who brings the creator's
  money. The research is in `followers-creator-research.md`.
- Section 3 template (an NGO goal bar to a finish flag, `#ngo`): approved by Adrian, 2026-12-08.
