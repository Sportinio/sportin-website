---
scope: feature
applies_to: [sportin-website]
feature: fans-page
status: Stage 1 DRAFT, waiting for Adrian's approval (layout and text only, nothing built)
date: 2026-12-08
---

# Fans page (for sports clubs), Stage 1

Stage 1 is the section list, the layout of each section and its full draft text, plus the sources.
Nothing is built until Adrian approves this document. Stage 2 is a prototype at `proto/fans.html`,
desktop light first, checked at 1440px. It does not ship live without his go.

Who made what:
- Research: Edd. Full notes are in the side-session notes, file `edd-fan-spend-research.md`.
- Layout: Galadriel (designer).
- Text: Meera.
- Brand check: Eowyn, PASS on the 2026-12-08 re-check. Two non-blocking notes remain, listed under "Adrian decides".

**All text below is DRAFT. Adrian edits the words.**

## Story order (Adrian, 2026-12-08)

This order replaces the section list below. The built hero, tier climb and supporter pass keep their
look; only their place and job in the story change.

1. **Hero: the problem.** Fans are with the club on game day and quiet the rest of the week. The
   changing word in the headline carries it (for example, the days of the week). The scoreboard strip
   gives a first glimpse of the answer.
2. **Calendar: the problem made visible, then the answer.** One season as weeks: game days, quiet weeks
   between, and SportIn challenges filling those weeks.
3. **Tier climb: how the answer works.** Supporters move up from Bronze to Master all season.
4. **Proof: the benefit.** Fans who care more spend more (the three sourced figures in S3 below).
5. **Supporter pass: where the benefit lands.** Passes, memberships and season tickets: club revenue.
6. **Final call to action, then the footer.**

## The 60% figure

No sports study we found says engaged fans spend about 60% more. The figure comes from Rosetta
Consulting's 2014 Customer Engagement Study: 4,800 US consumers rating 83 brands in 15 non-sport
industries. Its wording is "60% more spent in each transaction", so it measures each purchase, not
yearly spend. The page does not use it. If Adrian wants it anyway, it must be labelled
"cross-industry customer research, US, 2014".

The page uses three sourced figures instead (S3). None of them shows that a club's challenges or
rewards *cause* fans to spend more, so the page never claims that SportIn raises spend.

## Design rules for the whole page

- **Background, flow and animation are the homepage's, reused unchanged** (Adrian's ruling):
  - the `.wash` hero band image `/proto/hero-squares.jpg` (`-m.jpg` on phones);
  - the `.zf` Facet Field and its pointer response;
  - the hero entrance;
  - the `.plays.vh` rows drawn on scroll;
  - `spBuild()`;
  - the `.where` band on `.bgx` mode c;
  - card videos that play only while on screen;
  - the `.sfoot` panel with cubes;
  - header glass on scroll.

  The page keeps the homepage skeleton: hero, then `.plays` rows (the Facet Field needs a
  `.plays` section), then the `.where` band, then the footer. The values for these blocks are at
  `index.html:45-55` (tokens), `:113-115` (wash), `:718-793` (rows), `:903-917` (field and build
  layer), `:1383-1531` (where band and build) and `:1861-` (field script).
- **Gojiberry-style elements** (from gojiberry.ai, as Adrian asked):
  - G1: hairline frames with + corner marks;
  - G2: numbered steps 01, 02, 03;
  - G3: visuals that fill their cell;
  - G4: frames drawn in by the design-tool build layer;
  - G5: rulers and measure marks as the background grammar.
- **Tokens:**
  - colours: `--bg #F7F9FC`, `--ink #0A1020`, `--ink3 #5A6377`, `--blue #0751FB`, frame line `rgba(7,81,251,.18)`;
  - type: titles Fustat 400, body Instrument Sans;
  - sizes: h1 48/56, section title 48/56, row h3 40/48, row body 18/28;
  - eyebrow: `.chip`;
  - widths: content 1180, rows 1240 at 1440px, band 1640 max.
- **One small neutral shadow:** `--gl-drop` only. No glow, no gradient text, no illustrated
  people, no step counters.
- **Main button:** "Book a demo", linking to
  `https://calendly.com/sportin?utm_source=fans-page&utm_content=<section>`.
- **Nav:** links go to `/#plays` and `/#where`. The header button stays "Book a demo".

## Page meta

- `<title>`: SportIn for sports clubs: challenges and rewards for fans
- Meta description: Challenges, competitions and rewards for basketball, handball, volleyball, cycling, rugby and football clubs. Your supporters move together, all season.

---

## S1 Hero

**Layout:**
- The homepage `.hero` / `.copy` is reused unchanged: centred glass copy box, 880px max, on the
  wash and Facet Field.
- Under the copy, a **new sport strip**: five 16:9 frames, 220px wide, gap 12, centred.
  - Each frame holds a muted looping clip of real supporters from a different sport: basketball,
    handball, cycling, volleyball, football.
  - The frames are drawn in one by one by `spBuild` (G4), like the partner tiles on the homepage.
  - Clips play only while on screen. Under reduced motion, still posters show.

**Text:**
- Chip: For sports clubs
- H1: Keep your supporters moving between game days.
- Description: Your supporters run, walk and cycle in club challenges all season, and earn rewards from your partners.
- Main button: Book a demo
- Note under the button: Or create your community, free
- Quiet link: See how it works (to `#how`)

## S2 Why: a season is more than game day

**Layout:**
- The first `.plays.v.vh.gl` row (`id="plays"`): text cell on the left, visual on the right.
- The visual is a **new season ruler** (G5):
  - 52 week ticks;
  - game days as short blue ticks;
  - the weeks between left empty;
  - the same ruler grammar as `.bgx` mode c.
- The ruler is static. The only motion is the row drawing in.

**Text:**
- Chip: Why
- H3: A season is more than game day
- Body: Basketball, handball, rugby or football, the calendar looks the same. Supporters show up on game day. Then the weeks in between go quiet. SportIn gives them a reason to stay involved.
- Ruler labels: Season starts / Game day / Quiet week / Season ends

## S3 Proof (signature moment 1: "measured and sourced")

**Layout:**
- A full-width framed band at the row width (1240) with + marks on all four corners (G1) and a
  centred section title.
- A **new stat ledger**:
  - The lead stat sits on the left, about 7 of 12 columns: Fustat 120/112, solid ink, with the
    unit raised and small in blue.
  - Two more stats are stacked on the right, divided by hairlines: number 48/56, line 15/22,
    source 13/18.
- On scroll, each number's frame is drawn by `spBuild`. Its size label shows the source's name
  instead of the pixel size, then fades. This needs one small option added to `spBuild`.
- Numbers do not count up.

**Text:**
- Section heading: Fans who care more spend more and attend more.
- Lead stat:
  - **$1.88** for every $1 other sports fans spend on following sport
  - Line: Fans who started following a sport by age 14. Seven markets. They more often call themselves highly passionate.
  - Source: Two Circles, 2023
- Stat 2:
  - **0.22 to 0.57** more games a season
  - Line: US fans who play NFL fantasy football, a game built on the sport, against fans who don't (2010).
  - Source: Nesbit & King, Atlantic Economic Journal, 2010
- Stat 3:
  - **27%** more spent on streaming
  - Line: US fans of any kind, sport to music, spend $71 a month on streaming. Non-fans: $56.
  - Source: Deloitte, Digital Media Trends, 2026
- Footnote: Sources: Two Circles, Fan Insight Series, 2023. Nesbit & King, Atlantic Economic Journal, 2010. Deloitte, Digital Media Trends, 2026. These studies compare fans who already care more with others. They do not measure SportIn.

## S4 How it works for clubs (`id="how"`): three numbered steps

**Layout:**
- Three `.plays.vh` rows, exactly as on the homepage. The chip carries the step number (G2).
- Visuals fill their cell (G3):
  - **01:** a real light-mode iOS screen of creating a community, inside `proto/media/frames/phone-frame.png`.
    The capture is needed from rork-sportin-io (testing-ios). The "Northside FC" assets are invented, so they are not used.
  - **02:** the homepage tabbed plate `.plate.sl` (League, Conquer, Custom), with its pause control.
    The drawn "Brightline / Kestrel" marks are replaced by neutral initials or real approved logos.
  - **03:** the homepage rewards trio `.rwg`, with new club-relevant reward images and unlock
    labels in place of step counts.

**Text:**

| | Chip | H3 | Body |
|---|---|---|---|
| 01 | 01 · Start free | Create your club's community | Add your club's logo, then invite supporters through the channels you already use: your website, newsletter and socials. Creating the community is free. **[confirm: invite links work outside the app]** |
| 02 | 02 · Play the season | Run a season of challenges | Weekly leagues, cups and custom challenges. Supporters run, walk or cycle wherever they live, and compete with each other inside your club, never against another club. |
| 03 | 03 · Reward supporters | Rewards from your own partners | Bring your sponsors, or turn local shops near your supporters into club partners. Supporters earn rewards by moving, and your partners meet people who are active. |

- Unlock labels for the step 03 visual: Win a challenge / Finish the season / Play every week
- Reward names for the visual (examples only): Club shop discount / Early ticket access / Coffee from a partner café **[confirm: ticket access can be a reward]**

## S5 Formats for supporters

**Layout:**
- One `.plays.vh` row with a wider visual.
- The visual is a tabbed `.plate.sl` with four tabs. Tabs advance by themselves every 7s, with a
  visible pause.
- Panels reuse the homepage `.mi` (Movement Index), `.gr` (Conquer) and `.ch` (Custom) panels.
- "Supporters' clubs" is a new rows panel built from the existing leaderboard row style.

**Text:**
- Chip: Formats
- H3: Ways for supporters to play
- Body: Stands and supporters' clubs form teams inside your club, or the whole club takes on a challenge together. Everyone has a side, and the opponent is never another club.

| Tab | Screen-reader description |
|---|---|
| Stand league | Supporters team up by the stand they support from and meet the other stands head to head each week, scored by Movement Index. **[confirm feature]** |
| Supporters' clubs | Your supporters' clubs enter as teams and play each other across the season. **[confirm feature]** |
| Conquer | Teams of supporters claim landmarks in their city by running, and every claim adds to their team's count. |
| Custom challenge | Set your own challenge for running, walking or cycling, and watch the club total fill up. |

## S6 Every part of your club (signature moment 2: four sports, one band)

**Layout:**
- The homepage `.sec.where` band, reused unchanged: `.bgx` frame with + corners and ruler, a
  4-column `.wcards` grid, and each card drawn by `spBuild`.
- Each card's video shows a **different sport's** supporters, so the many-sports promise lands
  in the band the homepage uses for audiences.

**Text:**
- H2: One season, every part of your club

| Tag (club area) | H3 | Line | Button |
|---|---|---|---|
| Season ticket holders | Season leagues | Something to play for every week, not only game day. | Book a demo |
| Members | Member rewards **[confirm: rewards limited to members]** | Rewards that members earn by moving all season. | Book a demo |
| Subscribers | Weekly challenges | A fresh challenge to come back to every week. | Book a demo |
| Club shop | Shop rewards **[confirm: club-shop discounts as rewards]** | Discounts in your club shop, earned by moving. | Book a demo |

No card claims that a feature raises a revenue stream. The sources do not support that.

## S7 For your club: the club view

**Layout:**
- One `.plays.vh` row.
- The text cell holds three lines divided by hairlines (a new small variant).
- The visual is a real club dashboard capture filling the cell. If no web dashboard exists, use
  the real iOS admin screen in the phone frame. Never a drawn mock.

**Text:**
- Chip: For your club
- H3: See your most active supporters **[confirm: club participation view]**
- Lines:
  - See who joins and who keeps playing, week by week. **[confirm]**
  - Every result checked by Sentry before it counts.
  - Every post supporters share carries your club's logo.

## S8 Pricing strip

**Layout:**
- A **new** framed strip, 1240 wide, with two columns divided by a hairline and + marks on the
  outer corners.
- Glass background with `--gl-drop`, drawn once by `spBuild`.
- No prices.

**Text:**
- Left: **Free**. Create your club's community and invite your supporters.
- Right: **Challenges**. You pay for the challenges and competitions you run. **[CONFIRM with Adrian: OK to state publicly]**

## S9 Final call to action and footer

**Layout:**
- A centred action block in the homepage `.fcta` pattern.
- Below it, the homepage `.sfoot` footer reused exactly. Its line "Your fans, in motion." fits
  this page.

**Text:**
- H2: Give your supporters a season to play
- Line: See how a season of challenges would run at your club. You talk to the team that builds SportIn.
- Button: Book a demo

---

## Assets

**Usable now:**
- the hero background image;
- `phone-frame.png`;
- the homepage plate panels;
- tier medals;
- real partner logo files, only where the partner relates to clubs.

**Not usable:**
- `hv-fan.jpg`, `card-fan.mp4` and the fan film: football only, flags, a portrait, a typed wordmark;
- `formats/league.*`: a real club kit with its sponsor;
- every "Northside FC" asset: an invented club with step counts;
- the retail reward images.

**Needed before Stage 2 can look finished:**
- 5 hero clips and 4 card clips of real supporters across at least four sports, with no flags or crests;
- 3 light-mode iOS captures (create community, admin, a reward screen);
- 1 club dashboard capture;
- 3 club-relevant reward images.

Until these arrive, Stage 2 uses marked placeholders.

## Adrian decides

1. **Approve Stage 1:** this section order, layout and draft text.
2. **The 60% figure:** drop it, as the page does now? Or cite it openly as 2014 non-sport research?
3. **Lead stat:** Two Circles $1.88 (sport, seven countries), as drafted?
4. **SportIn data:** is there any pilot club data linking app activity to purchases? It would beat
   every source here.
5. **Pricing line:** OK to state publicly that clubs pay for the challenges and competitions they run?
6. **Features to confirm or cut:**
   - invite links outside the app;
   - Stand league;
   - Supporters' clubs;
   - member-only rewards;
   - club-shop rewards;
   - ticket access as a reward;
   - the club participation view.
7. **Main button:** "Book a demo", with "create your community, free" as a note under it (drafted).
   Or should "Create your community, free" lead?
8. **Hero glow:** the homepage hero button has a moving blue glow, which the brand rules forbid.
   Keep it, since this page copies the homepage animation, or drop it here?
9. **Card washes:** keep the homepage's four colour washes on the S6 cards, or use the blue wash on all four?
10. **New pieces:** may we add the sport strip, stat ledger, pricing strip and hairline list?
11. **The word "fans":** it stays in the page title and the proof section, where the sources
    measure fans. Everywhere else the page says "supporters". OK?

## Sources

Used on the page:

1. Two Circles, "5 Foundations for Fan Origination", Fan Insight Series, 8 Nov 2023.
   - Sample: surveys in the UK, US, France, Switzerland, Germany, India and Australia, all sports.
   - Wording: fans who started by age 14 "spend $1.88 for every $1 spent by other sports fans".
   - https://twocircles.com/gb/articles/report-5-foundations-for-fan-origination-2/
2. Nesbit, T. & King, K., "The Impact of Fantasy Football Participation on NFL Attendance",
   Atlantic Economic Journal 38(1), 2010, pp. 95-108.
   - Wording: fantasy players "attend between 0.22 and 0.57 more games per season".
   - https://ideas.repec.org/a/kap/atlecj/v38y2010i1p95-108.html
3. Deloitte US, Digital Media Trends (20th edition) press release, 25 Mar 2026.
   - Sample: 3,575 US consumers.
   - Wording: fans "spend $71 per month, or 27% more, on streaming services" than non-fans ($56).
   - "Fan" covers music, sport, TV, gaming and creators.
   - https://www.deloitte.com/us/en/about/press-room/deloitte-survey-digital-media-trends-consumption-habits.html

Found but not used on the page (background for Adrian):

4. Rosetta Consulting, "Customer Engagement from the Consumer's Perspective", 2014.
   - "60% more spent in each transaction".
   - Not sport; read from a copy hosted elsewhere, not Rosetta's own site.
5. Two Circles, "Nurturing Lifelong Fandoms", Nov 2024.
   - "66% of all sports consumption comes from just 20%" of fans. This is time, not money.
   - https://www.sportspro.com/wp-content/uploads/2024/11/Two-Circles-Fan-Nurturing-Report.pdf
6. Kwon, Pyun & Lim, Frontiers in Psychology, 2022, a meta-analysis of 22 studies.
   - Team identification correlates 0.42 with intention to buy merchandise and 0.39 with intention to attend.
   - https://pmc.ncbi.nlm.nih.gov/articles/PMC9136392/
7. Gallup Business Journal, 2006, cross-industry.
   - "Fully engaged customers deliver a 23% premium" in share of wallet.
   - https://news.gallup.com/businessjournal/24475/engaging-customers-all-day-every-day.aspx
8. Deloitte Football Money League 2026 (22 Jan 2026), top 20 clubs, 2024/25.
   - Commercial 43% of revenue, broadcast 38%, matchday 19%.
   - Football only.
