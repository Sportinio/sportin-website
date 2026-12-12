---
scope: feature
applies_to: [sportin-website]
feature: audience-pages-gamification-money
status: BRIEF for the copywriter (Meera), then Eowyn. All lines below are drafts. Adrian edits the words.
date: 2026-12-09
pages: proto/pages/employees, proto/pages/fans, proto/pages/followers, proto/pages/gyms
---

# Audience pages: turn each game mechanic into money

## Why this brief exists

The homepage stays as it is. Each of the four audience cards (Employees, Fans, Followers, Clients) gets its own page.
On 2026-12-09, simulated buyers (Head of People, club director, gym owner, NGO manager, running creator and brand
partnership manager) read the live homepage. Only the running creator would act. Every other buyer asked the same
question: **"What do I win, in money?"**

The homepage's four blocks (Engagement, Trust, Reach and Rewards) are real game mechanics for every audience. But
they describe the game, not the gain. Each audience page must say, per block, what the buyer earns or saves.

## Adrian's value logic (the source for every line)

- It is all about money. Each benefit must translate into money for the buyer.
- Gyms are communities. Members know each other and train with friends. The gym earns from that community through
  the monthly membership.
- NGOs earn from their community. People donate once and then forget, because they don't feel close. Challenges keep
  them close, so they give a small amount every month (for example, €1).
- Activities of every kind count. These pages are about the game layer (gamification), not tracking.

## The money chain (every block follows it)

```
game mechanic  ->  people come back every week  ->  money
                                                    - they keep paying (membership, €1 a month, season ticket)
                                                    - they stay (employees: less turnover, fewer sick days)
                                                    - sponsors pay to reach them
```

Each block on an audience page needs three things:

- A **heading** that names the money result. It must not name the feature.
- A **line** that explains how the game gets there.
- A **demo** that uses that role's own game example. Never reuse the homepage example.

## Audit: does each block hold for each role?

| Block (game mechanic) | Employees | Fans (club) | Followers (NGO, run club) | Clients (gym) |
|---|---|---|---|---|
| Engagement: seasons, leagues | Real | Strongest | Real | Real |
| Trust: levels, Sentry anti-cheat | Real (levels) | Real (fan ladder) | Strongest | Weak: keep short |
| Reach: logo on every share | Real | Strongest | Real | Strongest |
| Rewards: prizes for moving | Rewrite (homepage wording is blah for HR) | Real | Half: flip for NGOs | Real |

## Per page: money line, demo and what to avoid

Headings are about 8 words and lines about 30 words, per the `sportin-web-design` limits. Numbers only come from a
dated source; until then, mark the slot `data-ph`.

### Employees (`proto/pages/employees`), buyer: Head of People / HR

The word "revenue" never appears on this page. HR's money is retention, attendance and hiring.

| Block | Money heading (draft) | How the game gets there | Demo |
|---|---|---|---|
| Engagement | People who take part all year, and stay | A new season every quarter keeps teams playing after January | Office vs office league, team vs team |
| Trust | Fair for every fitness level | Levels match people with others like them, so beginners keep playing | Steps and walking levels next to running; no 3K to 42K ladder in front |
| Reach | Your people become your employer brand | Wins turn into posts with the company logo, so candidates see a team that moves | A LinkedIn-style share card |
| Rewards | Perks you already pay for, earned by moving | Tie existing benefits to the season: a day off, a team lunch, a donation | Company perk cards (not coffee and cheesecake) |

Avoid: "pro league", "grand tours", "championships", "revenue", "monetize".
Confirm: any claim about sick days or turnover needs a source or pilot data before it carries a number.

### Fans (`proto/pages/fans`), buyer: club commercial / fan-engagement director

| Block | Money heading (draft) | How the game gets there | Demo |
|---|---|---|---|
| Engagement | Fans who play between game days | Club challenges fill the quiet weeks, so fans stay close until renewal | Stands vs stands, supporter groups league (already in the hero leaderboard) |
| Trust | Know your top fans | Bronze to Master shows who cares most; those are the fans who buy | Fan ladder with the club's top supporters |
| Reach | Sponsor space on every share | Every post carries the club and sponsor logos: space the club can sell | Share card with club and sponsor logo |
| Rewards | Sponsors fund the rewards | A sponsor pays for prizes and gets seen by every fan who earns one | Tickets, merchandise, meet the players |

Avoid: framing SportIn as football; coffee and cheesecake rewards.
Confirm: the "fans who care more spend more" figures (fans-page.md, "The 60% figure") must stay sourced.

### Followers (`proto/pages/followers`), buyers: NGO community manager and running creator

Two buyers, two money stories on one page. Keep them in their own blocks (the NGO block and the runner-creator block
already exist in followers-page.md).

| Block | NGO money heading (draft) | Creator money heading (draft) | Demo |
|---|---|---|---|
| Engagement | Supporters who give every month | Followers who run with you, and pay to join | km-for-the-cause goal next to the donation goal; Conquer your city |
| Trust | Sponsors trust every kilometre | Fair races keep beginners in your club | Sentry: a ride logged as a run is not counted |
| Reach | Every run recruits new supporters | Every share grows your audience and your deal value | Share card with the cause or creator logo |
| Rewards | Movement unlocks donations | Sponsors pay you to reward your runners | NGO: a sponsor gives €X per km. Creator: a sponsor-paid prize |

The NGO chain, word for word from Adrian: people donate and forget, because they don't feel close. Challenges keep
them close, so they give €1 every month.
Confirm: the creator income calculator assumptions (entry fee, share, runners who pay) need a source.

### Clients (`proto/pages/gyms`), buyer: gym owner / operator

| Block | Money heading (draft) | How the game gets there | Demo |
|---|---|---|---|
| Engagement | Members who keep paying every month | Friends compete in gym challenges, and nobody quits a team mid-season | Gym vs gym, location vs location, class challenge |
| Trust | (One line inside Engagement, not its own block) | Levels let new members compete with people like them | — |
| Reach | Every post brings a friend through the door | Member posts carry the gym logo to their friends: free ads, referrals | Share card with the gym logo |
| Rewards | Small rewards, long memberships | A free PT session or a smoothie discount costs little and keeps members | Gym-funded reward cards |

Avoid: "customers"; say "members" and "your community".
Open (Adrian): the Clients card also names brands and shops. They act more like reward partners than communities.
Does this page cover gyms only?

## Copywriter brief (send to Meera)

```
You are Meera, SportIn copywriter.
no card
Load the skills sportin-web-design, impeccable and ui-ux-pro-max before anything else.
Pages: employees, fans, followers, gyms. Sections: the four game blocks (Engagement, Trust, Reach, Rewards) on each.
Desktop light only. One version. Do not touch other sections.

Read docs/requirements/audience-pages-gamification-money.md. For each page and block, write: heading (about 8
words, names the money result, not the feature), line (about 30 words, how the game gets there), demo labels (1 to 3
words). Start from the draft headings; improve them, keep the meaning. Follow "Adrian's value logic" exactly.
No numbers without a dated source: mark those slots data-ph. Never frame SportIn as football. Mark everything a draft.
Return the words per page, per block, per slot. Then Eowyn checks them.
```

## After the words

1. Eowyn: PASS or BLOCK.
2. Adrian approves the words per page.
3. The words go into each page's `sections.html`, one section at a time, following the `sportin-web-design` flow.
4. Run the same simulated buyers again on each audience page, and compare with the 2026-12-09 homepage scores:
   HR 3, gym 4, club 4, NGO 4, creator 6 and brand 3 out of 10.
