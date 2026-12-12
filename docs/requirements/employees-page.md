---
scope: feature
applies_to: [sportin-website]
feature: employees-page
stage: 1 (layout and text only)
status: DRAFT for Adrian. Nothing is built. Adrian edits the words.
date: 2026-12-08
brand_check: Eowyn PASS 2026-12-08 (product facts still to confirm)
---

# Employees page: stage 1 (layout and text)

**DRAFT.** This is the plan for a new page for companies (HR, people and wellbeing teams). It covers the section
order, the layout of each section and the full draft text. Nothing is built or styled until Adrian approves this
stage. Stage 2 builds a prototype at `proto/employees.html`, desktop light first, and checks it at 1440px.

Who made what:

- Research by Edd (SportIn market researcher).
- Layout by Galadriel (design lead).
- Text by Meera (copywriter).
- Brand check by Eowyn. Her first check was a BLOCK with 10 findings, all fixed. Recheck: PASS.

Working files, kept outside the repo in the shared notes folder
`~/Library/Application Support/Claude/side-session-notes/local_f714b2a0-6cec-453b-acb0-979e28e68e38/`:

- `employees-edd-research.md`: the full evidence audit, the competitor table, 37 buyer quotes and 8 founder questions.
- `employees-meera-copy.md`: the text, with every source line.
- `employees-gojiberry-notes.md`: notes on gojiberry.ai.

## 1. Direction

- **Background, flow and animation are 100% the homepage's.** Adrian's words: "We 100% use the same background image,
  flow, and animation as we have it on the main page." The page reuses these, unchanged:
  - the `.wash` hero background, `/proto/hero-squares.jpg` (phone: `hero-squares-m.jpg`);
  - the `.zf` face field, which fades in on scroll, follows the pointer, ripples on click and moves in a slow wave when
    idle;
  - the section background `.bgx`, mode c (frame, "+" marks, ruler);
  - the footer `.fcube`;
  - the hero entrance, the glass header on scroll, the tile-by-tile build, `spBuild`, the row reveal on scroll and the
    card videos.
  The `.zf` field is anchored to `.plays`, so a `.plays` section must come right after the hero.
- **Gojiberry.ai for motion and elements.** Seen on 2026-12-08 as stills in an 800px-wide pane, about the top two thirds of
  the page, with no motion recorded. The designer did not see the site. Stage 2 starts with one full pass at 1440px:
  - L-bracket corner marks on small badges and cells;
  - numbered steps ("1/4") under a large framed visual that animates as you scroll;
  - a visual that grows over time ("Week 1, Week 3…");
  - tabs with a progress line that fills.
  We borrow these patterns only. No avatars, no 3D glass objects, no shine. The homepage already has its own version
  of most of them (hairline frames, "+" corners, tile build, tabs with a 7-second fill).
- **The homepage design language stays.** It sets:
  - fonts: Fustat 400 for titles, Instrument Sans for body, Inter 800 for numbers in app plates;
  - colours: `--bg #F7F9FC`, `--ink #0A1020`, `--blue #0751FB`;
  - frames: hairline `--fl` frames with blue "+" corners;
  - shadow: the one small neutral shadow `0 10px 14px -12px rgba(10,16,32,.26)`;
  - easing: `--E cubic-bezier(.22,1,.28,1)`.
- The page is more creative in one place only: **S3, The year**, a 12-month timeline. It is the page's signature
  visual.
- **Note from the sibling page:** on the gyms page Adrian said: "We used exactly the same elements from the homepage,
  so I want more than that. I want creativity." That draft keeps the homepage frame (fonts, tokens, header, glass hero,
  face field, footer, `spBuild`), but every section between the hero and the footer is new. This plan reuses more of
  the homepage's middle sections (S2, S4, S6, S7). If Adrian wants the gyms approach here too, S2, S4 and S5 are the
  sections to redesign. See decision 9.
- The pricing wording matches the followers and fans drafts: "Creating your community is free. You pay for the
  challenges and competitions you run."

## 2. Decisions for Adrian

Each line below marks Meera's pick or the designer's suggestion. Nothing is decided until Adrian says so.

1. **First hero tile.** "Belonging" (Meera's pick) or "Retention". The evidence does not show that wellbeing programmes
   cause retention (see section 5), so "Retention" alone reads as a promise.
2. **Is the Season league free or paid per run?** The lane tag stays open until you decide. The pricing model says
   communities pay for competitions.
3. **The year timeline.** May it be the page's one new component? May its ruler read Jan to Dec where the homepage reads
   0K to 5K?
4. **Hero halo.** The homepage's "Create your community" button has a soft moving blue halo (`.cgl` / `cglow`). The
   no-glow rule forbids it. Copy it here unchanged, or drop it here and on the homepage?
5. **Proof and logos.** Which partner logos may this page show? Today's logos would suggest those brands use SportIn
   for their employees. Is there any SportIn company pilot data, figure or customer quote? Who is in the S6 footage,
   and are the releases signed?
6. **S7 question 6** cites a trial that found no effect on how long people stayed. Keep it, or use the spare question
   "What counts as activity?"
7. **Row 04.** "Every level" (matches the tier-ladder visual, Meera's pick) or "All year" (text in S2 below).
8. **Smaller choices:**
   - Meta description: the motto word for word, or a line written for this page.
   - Figures: lead with global and US figures (Gallup) or UK ones (CIPD, Deloitte UK).
   - "Department against department, every week" in place of "matches": OK?
   - Footer line: "Your teams, in motion." (Meera's pick), "Your people, in motion." or keep "Your fans, in motion."
9. **How much to reuse from the homepage.** Keep the reused middle sections as planned, or make them new, as on the
   gyms page? The background, flow and animation stay the homepage's either way.

## 3. Sections, layout and draft text

Everything below is at 1440px, desktop light. Text marked **[Product to confirm]** must not go live until someone
confirms it or cuts it. **(example)** marks a placeholder name.

### Page title and meta

- Title: `SportIn for employees · Wellbeing that runs all year`
- Meta description, two options:
  1. The motto, word for word: "SportIn turns fan communities into active ecosystems that generate new revenue and
     measurable impact by gamifying real-world movement."
  2. "A free company community where teams move together all year, with challenges and competitions you pay for only
     when you run them."

### Header (reused unchanged)

- **Layout:** the floating 64px glass bar with r16 corners, the same logo (the S links to `/`), and "Book a demo" going
  to Calendly. Only the anchor targets change.
- **Nav:** Why it works · The year · Pricing · Questions. "Questions" is optional; drop it if only three items fit.

### S1 Hero (reused: `.wash` + `.zf` field, `.copy` glass block, `.pstrip.pv4` tiles)

- **Layout:**
  - The background is the homepage's `.wash` with `hero-squares.jpg`, with the face field fading in on scroll.
  - Centred glass `.copy` block, max width 880.
  - h1 48/56, description 20/30, the 52px `.cc` button with its "Free" tag.
  - Below that, in place of the partner logos, the same `.pv4` row of four glass tiles, each holding one word.
  - The tiles have no sheen and no glow, and at most the one small neutral shadow.
- **Motion:** the hero entrance, then the tile-by-tile build, unchanged. On gojiberry, a small L-bracket badge sits
  above the headline. Optional, only if Adrian wants a badge; it has no text yet.
- **Text:**
  - H1: **Wellbeing that runs all year.**
    Alternative: *Keep your teams moving, all year, together.*
  - Description: Your company community is free. Teams move together all year, with challenges and competitions in
    your colours.
  - Button: **Create your community** · tag **Free**
  - Tiles: **Belonging · Mood · Focus · All year**

### S2 Why it works (reused: `.plays.vh.gl` rows; it must be `.plays`, because the face field is anchored to it)

- **Layout:**
  - Section title `.plh` 48/56, with one or two optional context lines under it.
  - Then 4 rows. Each row has a text cell (about 564px) and a visual cell (about 676px, min height 404), hairline
    frames and blue "+" corners.
  - The chips "01" to "04" are the numbered steps, gojiberry style.
  - One proof line per row at most: one number, a small unit and a quiet source line. Never a grid of stat tiles.
- **Motion:** the row reveal, drawn as you scroll. The plates use the homepage plate loops. A video plays only while it
  is on screen, and under reduced motion it shows its poster.
- **Text:**
  - Title: **Why moving together works**
  - Context line (optional): Only 20% of employees worldwide were engaged at work in 2025.
    *Source: Gallup, State of the Global Workplace 2026.*
  - Second context line (optional): 8% yearly turnover among employees who were thriving and engaged, against 24%
    among those who were neither. US workers. A link, not proof of cause. *Source: Gallup, 2021.*

**Row 01**
- Visual: department against department on the Movement Index plate (`.pv.mi`). Any sample score uses one decimal,
  for example "5.4 – 4.9", and is labelled illustrative.
- Chip: **01 Belonging**
- Title: **Finance against Sales, all season long.** (example department names)
- Body: Your season league puts departments head to head. People who never share a meeting now share a score, and
  something to talk about on Monday. [Product to confirm: weekly league rounds]

**Row 02**
- Visual: real office team video (`proto/media/hv-employee.mp4`), filling the cell.
- Chip: **02 Mood**
- Title: **Moving lifts mood and eases anxiety.**
- Body: A walk at lunch, a run after work, a ride at the weekend. Each one adds to the team total. Exercise reliably
  eases low mood and anxiety, and even half the recommended amount is linked to a lower risk of depression.
  [Product to confirm: which activities count]
- Source line: *Munro et al., British Journal of Sports Medicine, 2026; Pearce et al., JAMA Psychiatry, 2022.*
- Proof line: **1.49 fewer** days of poor mental health a month, reported by people who exercise compared with people
  who do not. An association. *Source: Chekroud et al., Lancet Psychiatry, 2018.*
- Spare proof line: **25% lower** risk of depression at the recommended activity level, and **18% lower** at half of
  it. Linked, not caused. *Source: Pearce et al., JAMA Psychiatry, 2022.*

**Row 03**
- Visual: the custom challenge plate (`.ch`), in kilometres. Never steps.
- Chip: **03 Focus**
- Title: **A short break that clears the head.**
- Body: Set your own challenges in kilometres or minutes: a lunchtime walk, a ride to the office, a run before the
  morning meeting. [Product to confirm: minutes as a challenge unit] Research finds attention is sharper for a while
  after a bout of exercise.
- Proof line: Attention and thinking improve in the short term after a single bout of exercise.
  *Source: Chang et al., Psychological Bulletin, 2025.*

**Row 04**
- Visual: the tier ladder (`.lad`), using `proto/app-assets/tier_*.png`.
- Chip: **04 Every level**
- Title: **Fair to the new joiner and the marathon runner.**
- Body: Levels put people up against others like them, so someone just starting has as much to play for as your
  keenest runner. Sentry, our anti-cheat check, reviews every result before it counts.
- Alternative row 04 ("All year"): **The lift from one challenge shrinks once it ends.** When a one-off challenge ends,
  people move less again. A season keeps something new on the calendar every month, so there is always a next reason
  to move. [Product to confirm: monthly cadence] *In a six-month workplace trial, activity fell in every group once the
  game stopped. Source: Patel et al., JAMA Internal Medicine, 2019.*

### S3 The year: the signature section (NEW component, needs Adrian's approval; sits on the `.bgx` frame)

- **Layout:**
  - A 1240px frame with "+" corners.
  - 12 month columns of about 100px each, separated by the homepage's dashed guides.
  - The ruler reads Jan to Dec where the homepage reads 0K to 5K. That swap is the only change to the shared
    background (decision 3).
  - Three lanes of about 72px each:
    - Season league: one bar across the whole year.
    - Challenges: 8 short monthly blocks.
    - Competitions: 4 events, with the `podium_*.png` or `race_*.png` icons.
  - Each block is a plain white cell with a 1px `--fl` line and r8 corners.
- **Motion** (gojiberry's "grows over time", built with homepage parts):
  - the frame draws as you scroll;
  - a line runs across the top from Jan to Dec;
  - then the blocks open in date order with `spBuild`, 95ms apart.
  - It runs once and does not loop, so it needs no pause control. The still version shows everything.
- **Accessibility:** one ordered list per lane. Each block has its full text label and can take keyboard focus. Its
  detail shows in one caption row under the frame.
- **Text:**
  - H2: **One year, three ways to play.**
  - Line: The lift from a one-off challenge shrinks once it ends. So keep a league running all year, and add something
    new every month. [Product to confirm: monthly cadence]
  - Source line: In a six-month workplace trial, activity fell in every group once the game stopped.
    *Source: Patel et al., JAMA Internal Medicine, 2019.*
    [To confirm: "workplace". The abstract describes 602 adults with a BMI of 25 or more from 40 US states, with
    Deloitte co-authors. Edd reports they were Deloitte employees, but the lead could not find that sentence. A safe
    wording is "In a six-month trial with 602 adults". The same applies to row 04's alternative.]
    (The research shows the lift shrinks after a one-off challenge. "So keep…" is our reasoning, not a finding.)

| lane | line | tag |
|---|---|---|
| Season league | All year. Department against department, every week. [Product to confirm: weekly rounds] | [Free or Paid per run: Adrian to decide] |
| Challenges | Short monthly goals for everyone, in kilometres or minutes. [Product to confirm: monthly cadence; minutes as a unit] | Paid per run |
| Competitions | Bigger moments a few times a year. | Paid per run |

Example blocks, all of them examples:

- **Challenges:**
  - Jan: Fresh Start
  - Feb: Lunchtime Walks
  - Apr: Ride to Work
  - May: Mind and Move
  - Jul: Summer Kilometres
  - Aug: Holiday Walks
  - Oct: Autumn Rides
  - Nov: Dark Evenings
- **Competitions:**
  - Mar: Spring Cup
  - Jun: Summer Grand Tour
  - Sep: Office Relay
  - Dec: Year-End Championship

### S4 Pricing (reused: a `.plays.vh` pair of cells with "+" corners)

- **Layout:** two cells side by side, no prices. **Motion:** the row reveal.
- **Left cell:**
  - Title: **Your community: free.**
  - Text: Create it, invite your people, and set up levels. It stays open all year at no cost.
    [Product to confirm: no time limit or seat limit on the free community]
  - Button: **Create your community** · tag **Free**
- **Right cell:**
  - Title: **Challenges and competitions: you pay for what you run.**
  - Text: Run one in spring, or one every month. You pay only for the ones you choose, with no yearly contract.
    [Product to confirm: no annual contract]
  - Button: **Book a demo**

### S5 How it starts (new layout made from reused parts: the `.pv4` cells and their build)

- **Layout:**
  - Four framed cells in a row, about 300px each, 12px apart, with "+" corners on the outer edge.
  - Each cell has a big number, a 26/32 title and one or two lines of text.
  - Cell 04's visual must be a real report screen from the app repo (rork-sportin-io, iOS light). Never drawn.
- **Motion:** the tile-by-tile build.
- **Text:**
  1. **01 Create your community.** Add your company name, logo and colours. It is free, and it stays yours.
     [Product to confirm: no time limit or seat limit on the free community]
  2. **02 Invite your people.** Share one link. Colleagues join from their phone and pick their team.
     [Product to confirm: join by link, choice of team or department]
  3. **03 Plan the year.** Choose the challenges and competitions you want, month by month. We help you build the
     calendar. [Product to confirm: SportIn helps plan]
  4. **04 See who takes part.** Follow how many people take part, by team and by month, and share it with your
     leadership. [Product to confirm: what HR sees, and that it is totals only]

### S6 Real teams (reused: `.where` / `.wcards`, mode c background)

- **Layout:**
  - Only one clip fits today: `card-employee.mp4`.
  - Until three more real office clips are sourced, the section runs as one wide card plus its caption.
  - The cards are drawn with `spBuild`, and the videos play only while on screen.
- **Caption (placeholder, not a fact yet):** Real colleagues, moving together. Filmed for SportIn.
  [Product to confirm: who is in the clip and that it was filmed for SportIn]
  - The caption must not suggest the footage shows a client.
  - [Product to confirm: who is in the footage, and that the releases are signed]

### S7 Questions HR asks (NEW: reuses the phone footer's expand button and its 56px rows)

- **Layout:** max width 760, rows separated by `--line`. **Motion:** only the existing chevron rotation.
- **Text:**
  1. **Who sees what?** Colleagues see team scores and rankings. [Product to confirm: that sentence; what HR and
     managers see; totals only, never one person's activity; where data is stored; GDPR; whether people can hide their
     place on a ranking]
  2. **Which phones and watches work?** SportIn runs on iPhone and Android. [Product to confirm: which watches,
     trackers and health apps sync, and which activities count]
  3. **What does it cost?** Your community is free to create and keep. [Product to confirm: no time limit or seat
     limit] You pay for the challenges and competitions you choose to run. [Product to confirm: no other fees] Book a
     demo and we will price the year you have in mind.
  4. **How long does it take to set up?** [Product to confirm: setup time, and what SportIn does during setup]
  5. **Which languages does it support?** [Product to confirm: app languages]
  6. **Will it help us keep people?** We will not promise that. A large workplace trial found a wellness programme had
     no measurable effect on how long people stayed after 18 months (Song and Baicker, JAMA, 2019). Gallup links
     thriving, engaged employees with lower turnover (Gallup, 2021). That is a link, not proof of cause.
  - Spare question: **What counts as activity?** [Product to confirm: running, walking and cycling are on the
    homepage; the full list, and how minutes are counted]

### S8 Closing (reused: the hero `.copy` glass block)

- **Layout:** h2, then the `.cc` button, then a text link. The text link is new: there is no secondary button style.
- **Text:**
  - H2: **Give your people a season.**
    Alternative: *Your community is free. Start the year here.*
  - Button: **Create your community** · tag **Free**
  - Text link: or book a demo

### Footer (reused unchanged, built with `spBuild`)

- Add an "Employees" link under "For partners".
- Footer line on this page, to pick:
  1. Your teams, in motion.
  2. Your people, in motion.
  3. Your fans, in motion. (the homepage line, kept unchanged)

### Media

- **Use:**
  - `proto/media/hv-employee.mp4` / `.jpg`
  - `proto/media/card-employee.mp4`
  - `proto/app-assets/tier_*.png`, `podium_*.png`, `race_*.png`
  - `proto/media/rewards/focus.png`, `latte.png`, relabelled so they don't say steps
  - `proto/media/gor/*`
- **Don't use:**
  - `features/screen-walking.jpg` (dark, "fans", steps)
  - `ugc/club-t1*.jpg` (club branding, a steps figure)
  - the homepage rewards text "5,000 steps"
  - `film/sportin-fan-film.mp4`
  - `faces/*` (looks drawn)
  - `proto/season.css` (football fixtures)

## 4. Product facts to confirm before going live

**Pricing model (Adrian, 2026-12-08, "I think", so still to confirm):** the leaderboard with levels is free for
the first 20 people, then charged per person. Challenges, rewards and competitions are paid. Still open: the price
per person above 20, and the unit and price for challenges, rewards and competitions (per run, per person or per
month). This differs from the live sportin.io/brands pricing (6 or 8 euro per person per month, 4 euro with
volume, 500 euro setup); which one the Employees page uses is Adrian's call. The section 4 template follows the
brands page layout (two cards, then an estimator) with this model and placeholder prices.

1. Which activities count, and which watches, trackers and health apps sync.
2. Whether challenges can be set in minutes, or in kilometres only.
3. League rounds every week, and new challenges every month.
4. What HR and managers see, totals only, where data is stored, GDPR, and whether people can hide their place on a
   ranking.
5. Joining by link, and choosing a team or department.
6. Whether SportIn helps plan the year.
7. The free community has no time or seat limit, there is no annual contract and there are no other fees.
8. Setup time and app languages.
9. Who is in the footage, and whether the releases are signed.

## 5. Evidence: what the research supports

Where the research disagrees with the brief:

- **Retention:** no study shows that a movement or wellness programme causes better retention.
  - In the strongest trial (Song & Baicker, JAMA 2019, 32,974 employees), a wellness programme had no effect on
    absence, job tenure or job performance after 18 months.
  - Gallup's 8% against 24% turnover figure is a correlation.
  - The page therefore uses retention only as context, never as a promise.
- **Endorphins:** the mood benefit is real, but the endorphin explanation is out of date. In Siebers 2021, blocking
  opioids did not stop the euphoria; endocannabinoids are now the leading candidate. The page says "lifts mood, eases
  anxiety" and never "endorphins".
- **Focus and work:** attention is sharper for a while after exercise (Chang 2025). This was measured on lab tasks, not
  work output, so the page never says "more productive employees".
- **All year:** partly supported. The lift from a one-off challenge shrinks after it ends but does not vanish (Patel
  2019; Mazeas 2022). That a year-round season keeps the lift going is our reasoning, untested.

Safe-to-use sources (each checked on the source page or the abstract by Edd on 2026-12-08). The lead re-checked the
six sources behind the on-page figures on 2026-12-08; all six match:

- Gallup 20% (2026 report);
- Gallup 8% against 24% (published Dec 2021);
- Chekroud 1.49 (43.2%);
- Pearce 25% and 18%;
- Munro (the DOI resolves to the 2026 BJSM umbrella review, anxiety SMD -0.47);
- Patel (activity fell in every arm during the 12-week follow-up).

The others rest on Edd's check only.

| # | claim | source | link |
|---|---|---|---|
| 1 | Exercise reduces depression (SMD -0.61) and anxiety (SMD -0.47) symptoms | Munro et al., BJSM, 2026 | https://doi.org/10.1136/bjsports-2025-110301 |
| 2 | Recommended activity linked to 25% lower depression risk; half of it, 18% lower | Pearce et al., JAMA Psychiatry, 2022 | https://pubmed.ncbi.nlm.nih.gov/35416941/ |
| 3 | 1.49 (43.2%) fewer poor-mental-health days a month (association) | Chekroud et al., Lancet Psychiatry, 2018 | https://doi.org/10.1016/S2215-0366(18)30227-X |
| 4 | Runner's high does not depend on endorphins | Siebers et al., Psychoneuroendocrinology, 2021 | https://doi.org/10.1016/j.psyneuen.2021.105173 |
| 5 | One bout of exercise improves attention (SMD 0.37) and executive function (0.36), short term | Chang et al., Psychological Bulletin, 2025 | https://doi.org/10.1037/bul0000460 |
| 6 | Activity programmes can reduce absence: 7 of 39 controlled studies | Grimani et al., BMC Public Health, 2019 | https://doi.org/10.1186/s12889-019-8033-1 |
| 7 | STEP UP, 602 employees: activity fell in every group once the game stopped | Patel et al., JAMA Intern Med, 2019 | https://pmc.ncbi.nlm.nih.gov/articles/PMC6735420/ |
| 8 | Gamified activity programmes g = 0.42, shrinking to 0.15 about 14 weeks after they end | Mazeas et al., JMIR, 2022 | https://www.jmir.org/2022/1/e26779 |
| 9 | Cash-incentive gains not sustained 6 months after incentives stopped | Finkelstein et al., Lancet Diabetes Endocrinol, 2016 | https://doi.org/10.1016/S2213-8587(16)30284-4 |
| 10 | Global engagement 20% in 2025 (Europe 12%); low engagement costs $10tn, 9% of global GDP | Gallup, State of the Global Workplace 2026 | https://www.gallup.com/workplace/349484/state-of-the-global-workplace.aspx |
| 11 | 8% turnover for thriving and engaged employees, against 24% (correlation) | Gallup, 2021 | https://www.gallup.com/workplace/358082/struggling-suffering-employees-twice-likely-leave.aspx |
| 12 | Replacing an employee costs one-half to two times annual salary (estimate) | Gallup, 2019 | https://www.gallup.com/workplace/247391/fixable-problem-costs-businesses-trillion.aspx |
| 13 | UK sickness absence 9.4 days a year (5.8 before the pandemic); action "still largely reactive" | CIPD, Sep 2025 | https://www.cipd.org/uk/about/press-releases/workplace-absence-soars-nearly-two-working-weeks-each-year/ |
| 14 | Poor mental health costs UK employers £51bn a year, £24bn of it presenteeism (estimate) | Deloitte UK, May 2024 | https://www.deloitte.com/uk/en/about/press-room/poor-mental-health-costs-uk-employers-51-billion-a-year-for-employees.html |
| 15 | 31% of adults (1.8bn) insufficiently active in 2022 | WHO, Jun 2024 | https://www.who.int/news/item/26-06-2024-nearly-1.8-billion-adults-at-risk-of-disease-from-not-doing-enough-physical-activity |
| 16 | Guardrail: wellness RCT found no effect on absence, tenure or performance after 18 months | Song & Baicker, JAMA, 2019 | https://doi.org/10.1001/jama.2019.3307 |

Dropped because they could not be checked at the source:

- "Exercise is 1.5x more effective than therapy";
- Gallup's "65% less likely to leave";
- "+1,609 steps";
- every vendor figure (Wellhub, GoJoe, YuMuuv, Champion Health).

## 6. Competitor notes (pages read 2026-12-08)

- **The market has two shapes.**
  - Challenges sold one at a time: Big Team Challenge, $780 for the first 100 people; Vantage Fit's single 4-week
    challenge; Charity Miles, 4 to 8 weeks.
  - Heavy enterprise suites where movement is one small module: Personify Health (formerly Virgin Pulse), GoJoe,
    Wellable, YuLife (bundled with insurance), and Wellhub, which is gym access with challenges added in 2025.
Links:

- [Vantage Fit pricing](https://www.vantagefit.io/pricing/)
- [YuMuuv pricing](https://www.yumuuv.com/pricing)
- [Big Team Challenge pricing](https://www.bigteamchallenge.com/step-challenge-pricing)
- [Charity Miles](https://charitymiles.org/corporate-step-challenge/)
- [Wellhub](https://wellhub.com/en-us/)
- [GoJoe](https://www.gojoe.com/)
- [Personify Health](https://personifyhealth.com/)
- [Wellable](https://www.wellable.co/)
- [YuLife](https://www.yulife.com/)
- [Strava bulk subscriptions](https://www.strava.com/bulk-subscriptions)
- [Buyer quotes (Capterra)](https://www.capterra.com/p/10015945/Connected-Corporate-Fitness/reviews/)

The full table and 37 quotes are in `employees-edd-research.md`.

- **Closest rival for "all year": Vantage Fit.**
  - Unlimited challenges for a year: $3,200 to $4,000 for 200 people.
  - It runs "wellness leagues" and its homepage says "designed for day 30, day 90, and the next challenge after that".
  - YuMuuv also prices plans up to "2+ years" and counts many activities.
  - So "only SportIn runs all year" would be false. Our difference is in how we frame and price it.
- **What SportIn can own** (positioning, not features):
  1. A company community moving together, not a step contest. This holds only if SportIn counts all movement.
  2. A season of changing formats, not one event. This holds only if new formats arrive regularly.
  3. Free to keep, pay per challenge. This answers two buyer complaints: "expensive ... for those that only host one
     or two events in a year" and licences sold "10 at a time". It also keeps the "no year-long commitment" that
     buyers like.
  4. Shared, social movement, not solo self-help. Fleming 2024 found individual wellbeing tools showed no benefit.
  5. Fair, inclusive competition. Buyers ask to "hide placement on leaderboard" and like a "consistency challenge".
- **Words buyers use:** participation, friendly competition, accountability, team connection, morale, "every quarter",
  "do another one", cost per employee, budget, easy to set up, sync.
- **The real incumbent is doing nothing, or doing it yourself:** a wellness month, a Slack channel, a spreadsheet
  leaderboard.
- **Not researched:**
  - StepChallenge;
  - MoveSpring (its site was unreachable);
  - Sweatcoin for Business (no current offer found);
  - Kahunas (coaching software, not a workplace tool).

## 7. Brand check (Eowyn)

- First check: **BLOCK**, 5 blocking findings and 5 fixes.
  - Season league tagged "Free" by default.
  - "Eases stress" had no source.
  - Feed, minutes and the free community's limits were unconfirmed but stated as fact.
  - "Even a little" was stronger than the source.
  - The Gallup turnover figure sat next to the league row.
  - Question 6 was worded too strongly.
  - The "X, not a week" contrast was used twice.
  - The gojiberry notes needed a guard against avatars and glass objects.
- Meera fixed all of these. The guard line was added to the gojiberry notes.
- Recheck: **PASS**, 2026-12-08. The PASS covers Meera's copy file. This assembled document adds the layout notes and
  the reviewer notes above, but no new page text.

## 8. Before stage 2

- The designer found no `AGENTS.md` or `WEB.md` in this repo; `docs/PRODUCT.md` is the only rule set used. Settle
  which rules govern the build before it starts.
- Do one full pass of gojiberry.ai at 1440px, and have the designer confirm which pattern each section borrows.
- Answer the product facts in section 4 and the decisions in section 2 before anything goes live.
