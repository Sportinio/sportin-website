---
scope: feature
applies_to: [sportin-website]
feature: audience-pages-gamification-money
status: PASS (Eowyn) for Adrian
date: 2026-12-09
author: Meera (copywriter)
source_brief: docs/requirements/audience-pages-gamification-money.md
---

# Audience pages: the four game blocks, draft copy

**DRAFT. Eowyn PASS (2026-12-09). Every line below is a draft for Adrian. Adrian edits the words.**

Scope: the four game blocks (Engagement, Trust, Reach, Rewards) on the employees, fans, followers and gyms pages.
Desktop light, one version. No other section and no HTML file is touched.

Every block follows Adrian's money chain: game mechanic, then people come back every week, then money (they keep
paying, they stay, or sponsors pay to reach them).

**Marks used in the copy (not part of the words, not counted)**

- `[data-ph: ...]` a number or amount slot with no dated source. It is built with `data-ph` until a source exists.
- `[needs proof: ...]` the line states an aim that has no documented result yet.
- `[confirm: ...]` a product fact or money route nobody has confirmed.
- `(example)` a sample reward or name, not a real offer.

**Counting rule:** a hyphenated word, a contraction, a distance such as "3K" and a placeholder such as "€1" each
count as one word. "vs" counts as one word. Marks in square brackets are not counted.

---

## Employees (`proto/pages/employees`), buyer: Head of People / HR

**DRAFT.** HR's money is retention, participation and hiring. This page never says "revenue" or "monetize", and never
"pro league", "grand tours" or "championships".

| Block | Heading | Line | Demo labels |
|---|---|---|---|
| Engagement | People who keep playing all year, and stay `[needs proof: retention, see employees-page.md section 5]` | A new season every quarter keeps teams playing long after January. Office against office, team against team: colleagues who never share a meeting share a score, and something to talk about. `[confirm: quarterly seasons]` | Office vs office · Team vs team · New season |
| Trust | Your beginners keep playing, not just your runners `[needs proof: participation]` | Levels match people with others like them, so a new walker has as much to play for as your keenest runner. More of your people take part, all year. | Walking level · Running level · Your level |
| Reach | Your team's wins become posts that help you hire `[needs proof: hiring effect]` | Every win turns into a ready-made post with your company logo. Colleagues share it, and candidates see a team that moves together before they ever apply. | Share card · Company logo · Team win |
| Rewards | Get more from the perks you already pay for | Tie the benefits you already fund to the season: a day off, a team lunch, a donation to a cause your people choose. Same budget. Now people move to earn it. `[confirm: company-set rewards]` | Day off · Team lunch · Cause donation |

**Word counts**

| Block | Heading | Line |
|---|---|---|
| Engagement | 8 | 31 |
| Trust | 8 | 29 |
| Reach | 9 | 26 |
| Rewards | 9 | 31 |

Notes:
- No sick-day or turnover figure appears. Any later figure needs a dated source or pilot data.
- The brief's Trust demo names "steps and walking levels". The brand guard bars step-counting visuals, so the labels
  name walking and running levels only.

---

## Fans (`proto/pages/fans`), buyer: club commercial / fan-engagement director

**DRAFT.** New headlines say "supporters", not "fans" (brand guard; `fans-page.md` question 11 still open). Game days are
any sport's. Nothing here claims SportIn raises spend.

| Block | Heading | Line | Demo labels |
|---|---|---|---|
| Engagement | Supporters who stay close until they renew `[needs proof: link to renewals]` | Club challenges fill the quiet weeks between game days. Supporters run, walk and cycle for their stand or supporters' group, so the club is part of every week, right up to renewal. `[confirm: stand league, supporters' clubs]` | Stand vs stand · Supporters' groups · Quiet week |
| Trust | Sell memberships first to the groups who move most | Bronze to Master shows, group by group, who moves for the club all season. Those supporters are your first audience for memberships and club-shop offers. Sentry checks every result before it counts. `[confirm: club-shop offers; club view of levels by group, fans-page.md decision 6; offers reach only supporters who opt in to club messages]` | Bronze to Master · Top groups · Verified by Sentry |
| Reach | Every supporter post is sponsor space you can sell `[confirm: sponsor logo on share templates]` | Every result a supporter shares carries the club and sponsor logos. That is new inventory for your partners: real people, moving for the club, seen by their friends. `[confirm: sponsor logo on share templates]` | Share card · Club logo · Sponsor logo |
| Rewards | Rewards your sponsors pay for, not the club | A partner funds the prizes and is seen by every supporter who earns one. The club gives supporters something worth moving for, and the reward budget comes from the sponsor deal. `[confirm: sponsor-funded rewards]` | Tickets `[confirm]` · Club merchandise · Meet the players `[confirm]` |

**Word counts**

| Block | Heading | Line |
|---|---|---|
| Engagement | 7 | 32 |
| Trust | 9 | 32 |
| Reach | 9 | 28 |
| Rewards | 8 | 31 |

Notes:
- The brief's draft Trust line "those are the fans who buy" is a causal claim `fans-page.md` says the sources do not
  support. The draft says who to reach first instead.
- The demo labels carry no score.

---

## Followers (`proto/pages/followers`), buyers: NGO community manager and running creator

**DRAFT.** Two buyers, two money stories, one row each per block. NGO copy says "round", never "match". The creator
copy avoids income figures and "monetize".

| Block | Heading | Line | Demo labels |
|---|---|---|---|
| Engagement · NGO | Supporters who give every month, not just once | People donate once, then forget, because they don't feel close. Challenges keep them close: they move for your cause every week, so they give a small amount every month, like €1. `[data-ph: €1 is Adrian's example amount]` `[confirm: monthly giving route]` `[needs proof: monthly giving result]` | Kilometre goal · Donation goal |
| Engagement · Creator | Followers who run with you, and pay to join `[confirm: paid entry]` | Run your own season under your name: leagues, cups and city challenges for your runners. Something to train for every week, and a season worth paying to join. | Conquer your city · Your season |
| Trust · NGO | Donors and sponsors trust every kilometre you report | Sentry checks every result before it counts, so a ride logged as a run is not counted. When a sponsor backs your cause per kilometre, they back kilometres Sentry has checked. `[confirm: per-kilometre sponsor route]` | Ride not counted · Verified km |
| Trust · Creator | Beginners who stay are runners sponsors pay for `[needs proof: retention]` | Levels give every distance its own board, from 3K to 42K, so a first 5K counts as much as a marathon. Every runner has a board to climb, so beginners stay all season. `[needs proof: retention]` | 3K to 42K · Your level |
| Reach · NGO | Every shared run shows your cause to new donors | Supporters turn their runs and wins into posts with ready-made templates. Your cause and logo go out to their friends with each one: people who may give next. | Share card · Cause logo |
| Reach · Creator | Every share grows your reach, and your sponsor deal | Your runners post their results with your name on them. Your reach grows with each one, and you can show a sponsor real people moving with you, week after week. `[confirm: sponsor report]` `[needs proof: effect on sponsor deals]` | Share card · Creator logo |
| Rewards · NGO | Sponsors give to your cause for every kilometre | A sponsor pledges €X for every kilometre your supporters move. Supporters see their effort turn into money for the cause, and the sponsor is seen backing it all season. `[data-ph: €X per km]` `[confirm: per-kilometre pledge route]` | €X per km `[data-ph]` · Sponsor pledge |
| Rewards · Creator | Sponsors pay you to reward your runners `[confirm: sponsor pays the creator]` | A brand or local shop funds the prizes your runners chase all season. Your runners pay nothing extra, the sponsor meets people who move, and the deal runs through you. `[confirm: runners pay nothing extra]` | Sponsor-paid prize · Local partner |

**Word counts**

| Block | Heading | Line |
|---|---|---|
| Engagement · NGO | 8 | 31 |
| Engagement · Creator | 9 | 28 |
| Trust · NGO | 8 | 31 |
| Trust · Creator | 8 | 33 |
| Reach · NGO | 9 | 28 |
| Reach · Creator | 9 | 30 |
| Rewards · NGO | 8 | 29 |
| Rewards · Creator | 7 | 30 |

Notes:
- The NGO Engagement line follows Adrian's chain word for word in meaning: donate once, forget, not close; challenges
  keep them close; a small amount every month.
- It promises no in-app donation feature. The money path to the NGO is still open (`followers-page.md` decision 1).
- The brief's NGO Rewards heading "Movement unlocks donations" used "unlock", a banned hype word. The draft keeps the
  meaning: movement turns into sponsor money for the cause.
- Edd's research (`followers-creator-research.md`) puts personal income last for most run-club founders, and no paid
  entry or sponsor-pays-creator route is confirmed. The creator rows keep the brief's meaning and carry `[confirm]`.

---

## Gyms (`proto/pages/gyms`), buyer: gym owner / operator

**DRAFT.** "Members" and "your community", never "customers". Trust is one sentence inside Engagement, not its own
block. No health claims.

| Block | Heading | Line | Demo labels |
|---|---|---|---|
| Engagement (with Trust) | Members who keep paying, month after month `[needs proof: churn]` | Friends team up, class against class. A team counts on every member, so people keep their membership. **Trust sentence:** Levels pair new members with people like them, so they can compete from week one. | Gym vs gym · Class challenge · Location vs location |
| Reach | Every post invites a friend through the door `[needs proof: referrals]` | Members share their wins with your gym logo on every post. Their friends see people they know training at your gym: free ads, and a referral from someone they trust. | Share card · Gym logo |
| Rewards | Small rewards, long memberships `[needs proof: churn]` | A free PT session (example) or a smoothie discount (example) costs you little. Members earn it by moving with their team, and a reason to come back is a reason to stay. `[confirm: gym-funded rewards]` | Free PT session · Smoothie discount · Gym-funded |

**Word counts**

| Block | Heading | Line |
|---|---|---|
| Engagement | 7 | 17, plus 15 for the Trust sentence (32 in all) |
| Reach | 8 | 30 |
| Rewards | 4 | 30 |

Notes:
- The brief's "nobody quits a team mid-season" is an absolute with no proof. The draft says people keep their
  membership, marked `[needs proof]`.
- Open (Adrian, from the brief): does this page cover gyms only, or also the brands and shops on the Clients card?
  This copy covers gyms only.

---

## For Eowyn

- Check against `sportin-brand-guard`: locked text, framing, claims, numbers, voice.
- No figure appears without a mark. The only amounts are €1 (Adrian's example) and €X, both `data-ph`.
- Distances 3K, 5K and 42K are product race levels, not results. Source: `followers-creator-research.md:224` (the
  3K–42K boards are live).
