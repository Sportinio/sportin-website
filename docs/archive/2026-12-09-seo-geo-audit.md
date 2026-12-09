---
scope: repo
applies_to: [sportin-website]
---

# SportIn homepage: SEO and GEO audit, 2026-12-09

Read-only audit of the live homepage `https://www.sportin.io/` (byte-identical to `origin/main:index.html` at 2eb4f55),
with `robots.txt`, `sitemap.xml`, structured data and the pages the homepage depends on. Two independent passes ran in
parallel: technical SEO (Google, Bing) and GEO (AI answer engines). This note merges them. Nothing in the repo was
changed. The facts behind the top ten actions were checked a second time against the live site after the two passes,
except the LinkedIn link in action 10 (LinkedIn refuses automated checks).

Full evidence (commands, output lines, file lines) is in the two working notes, kept outside the repo:
`~/Library/Application Support/Claude/side-session-notes/local_ed5e58db-2974-4394-8c46-259470e0cade/seo-audit-2026-12-09.md`
and `geo-audit-2026-12-09.md`. The draft `/llms.txt` and the FAQ question list are copied at the end of this note.

It follows the prototype audit of 2026-12-08 (`2026-12-08-homepage-v4-seo-geo-audit.md`). Of that audit's ten launch
blockers, nine are done and one is partly done (sample figures, see action 7).

## What is fine today

- Google and Bing can read and index the page. No block, canonical on www, sitemap live, all 11 sitemap URLs answer 200.
- Every AI crawler is allowed (GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot, Google-Extended, Bingbot and others).
  Each got the full page in a test with its user-agent.
- Lighthouse mobile, one run: SEO 100, performance 88, layout shift 0, blocking time 0.
- The explainer video does not slow the first load: only its 37 KB poster loads at start (`preload="none"`). The
  video file starts to download when the video frame is half in view and then plays by itself, muted: 6.3 MB on
  phones, 7.2 MB on wide screens (4.9 MB in Safari). It is not part of the 2.7 MB first load and does not count in the
  speed score. Visitors with reduced motion set get a play button and no download until they press it.
- Title (60 characters) and description (134) are not cut off. One h1. Viewport and tap targets pass. One language, so
  hreflang is not needed.
- Organization, WebSite and MobileApplication structured data is valid. `/proto/*.html` and `/classic.html` are noindex.

## Ranked actions

| # | Action | Why it matters | Effort |
|---|---|---|---|
| 1 | Put one plain sentence in visible text under the hero that says what SportIn is ("SportIn is an app that ..."), or the motto word for word. | The page body never names the product or says it is an app. The name first appears in a hidden heading. AI engines build their answer from other, older sources instead. | Small |
| 2 | One identity on every page and profile: one legal name, one anti-cheat name, one description. Site first, then App Store, Google Play, LinkedIn, Facebook, Instagram, Trustpilot, Crunchbase. | Sources disagree: SportIn SL Valencia (homepage), SportIn.io SRL Romania (terms, privacy, other footers), "SportIn Digital SRL" (rules page); Sentry, SafeGuard AI and Sentinel 2.0 for the anti-cheat. Google's AI Overview today mixes old and new: gym management tools, class bookings, formats no longer on the site, "founded in 2024". | Large (legal pages need legal review) |
| 3 | Put the explainer transcript on the page as text and add VideoObject structured data. | The 113-word caption file is the clearest pitch on the site (audiences, the idea, the formats, rewards). Crawlers do not read it today. | Small |
| 4 | Add a visible FAQ section before the footer, with FAQ structured data. | No question-and-answer content exists anywhere on the site. Of ten questions people would ask an AI, the site answers one fully. | Medium |
| 5 | State pricing once, in public, and make it agree across pages. | The homepage says only "Free" with no detail. `/brands` shows 6 € per person per month, down to 4 €, plus €500 setup. An AI asked "SportIn pricing" quotes `/brands`. | Medium |
| 6 | Build the audience pages, link the four homepage cards to them, and put search words in the title ("app", "challenge", the audience). | The page targets no phrase people type: "app" appears twice, "fitness" never, "employee" and "gym" once. The four cards say "Details" and leave the site for Calendly. `/gyms`, `/companies` and the others are 404. | Large (pages), small (title) |
| 7 | Label the logo strip by what the logos are, and mark every sample screen as an example in visible text. | "Trusted by" over Garmin, Google, Pirelli, Bosch, Decathlon, Carrefour, eMAG reads as a customer list. Every number on the page is a sample (team scores, "Cheesecake 5,000 steps") and can be quoted as fact. The rewards and share blocks carry no label at all. | Small |
| 8 | Make the `sportin.io` to `www.sportin.io` redirect permanent, then submit the sitemap in Google Search Console and Bing Webmaster Tools. | The redirect is temporary (307), so search engines keep the old address. Search results and Bing Copilot still show the old title and the old Romanian footer. Bing still lists `app.sportin.io`, which no longer exists. | Small (a Vercel setting: needs approval) |
| 9 | Speed up the first mobile view: preload the hero picture, host the fonts on the site, lighten the cookie-banner video, set cache lifetimes. | Largest paint on mobile is 3.6 s; Google's "good" line is 2.5 s. The first load is 2.7 MB, of which 560 KB is two cookie-banner animations. Every file is re-checked with the server on each visit (`max-age=0, must-revalidate`): no second download, but one request per file. | Medium |
| 10 | Housekeeping: new 1200x630 share picture; noindex the "Coming Soon" pages until the audience pages of action 6 replace them (and take them out of the sitemap meanwhile); `lastmod` on six sitemap URLs; `/llms.txt`; one shared Organization block with working social links; update the League of Brands event data. | The share picture is 1.86 MB and shows an old slogan. Four thin "Coming Soon" pages are indexable, two linked from the footer. `/leagueofbrands` lists a LinkedIn address (`/company/sportin-io`) that the GEO pass found dead, while search shows `/company/sportintech`, and an event that ended on 2026-11-30 as still scheduled. | Small |

Not ranked, because it is a product bug and not a search issue: the hero button "Create your community" does nothing
(`data-todo="start-page"`, no link).

## SEO findings

| Area | State | Result |
|---|---|---|
| Title and description | Checked | Lengths fine. Weak fit to what people search. |
| Headings | Checked | One h1. Three sample reward names are marked as headings (`h4`). The h1 starts invisible until a script runs, 1 s at most; low risk. |
| Canonical, indexability | Checked | Canonical on www. No noindex. Apex answers 307; `http://sportin.io/` takes two hops (308, then 307). |
| robots.txt, sitemap | Checked | Allow all. 11 URLs, all 200. Six lack `lastmod`. `/LGR_01_Homepage.html` and `/GPS_01_Homepage.html` are linked from the footer, indexable, not in the sitemap. |
| `/proto/` | Checked | Pages are noindex. The live homepage still loads its 30 images, hero background and card videos from `/proto/`. |
| Open Graph, Twitter | Checked | Complete. Picture is 1983x793, 1.86 MB, old slogan. `/og-image.jpg` is the right size (1200x630, 94 KB) but also shows an old headline. |
| Structured data | Checked (syntax). Google Rich Results Test not checked. | No VideoObject. App block lacks price, rating and category, so it cannot earn an app rich result; no values exist to fill in. Organization has no social profiles. |
| Explainer video | Checked on mobile. Desktop file swap read from code, not measured. | mp4 6.3 MB, wide webm 7.2 MB, wide mov 4.9 MB. Downloads when scrolled half into view, then autoplays muted. Captions track present. |
| Images | Checked | 30 images, none missing alt, all with width and height, 23 lazy-loaded. |
| Internal links | Checked | 23 addresses, none broken. Only seven internal pages linked. `/brands` exists but the homepage does not link to it. |
| Page weight, Core Web Vitals | Checked (one Lighthouse mobile lab run). Real-user data not checked: no Search Console access. | Performance 88. LCP 3.6 s, CLS 0, TBT 0 ms. HTML 60 KB compressed. Google Fonts blocks first paint by about 850 ms. |
| Mobile rendering | Checked | No sideways scroll at 375 px. Tap targets pass. |
| hreflang | Checked | Not needed: one language. |
| Other | Checked | No custom 404 page. `/favicon.ico` is 404 (the SVG icon works). `try.sportin.io` pages are indexed with the bare title "SportIn" (outside this repo). |
| Keyword volumes, current rankings | Not checked | No Search Console or keyword tool access. |

## GEO findings

| Area | State | Result |
|---|---|---|
| AI crawler access | Checked by user-agent. Real bot address ranges not checked (needs Vercel firewall logs). | All twelve bots tested got 200 and the full page. No bot is named in `robots.txt`; the general rule allows all. |
| `/llms.txt` | Checked | 404. Draft ready in the GEO working note, with gaps marked. |
| Text-only view | Checked | About 700 words. No sentence defines SportIn. Motto only in meta tags. "League of Brands", "Game of Run" and "Movement Index" appear only in hidden captions. No sales copy depends on JavaScript. |
| Entity clarity | Checked | Name, legal entity and contact present. No founders, founding year or social profiles on the homepage. Legal name and anti-cheat name conflict across pages (action 2). |
| Quotable facts | Checked | No real number on the homepage: no user count, customer count, result or date. Real, citable facts sit on other pages (Movement Index scale 1.0 to 10.0, League of Brands rules, wearables supported). |
| FAQ content | Checked | None on the site. |
| Pricing | Checked | "Free" on the homepage, per-person prices on `/brands`, €5,000 sponsor slots on `/leagueofbrands`. No pricing page. |
| Off-site presence | Checked by web search | A different product, sportin.app (court booking, Croatia), holds the first four results for "SportIn app". No Wikipedia, no independent press, no listing in comparison articles. Category searches ("best app for company step challenge") do not show SportIn. |
| Google AI Overview | Checked, one query | Present. Describes SportIn as a gamified fitness platform in Valencia founded in 2024, with old formats and gym tools mixed in. |
| Bing Copilot | Checked, one query | Present. Uses the old "North Stand vs South Stand" example and the dead `app.sportin.io`. |
| Perplexity, ChatGPT, Claude | Not checked | Each needs a signed-in account. |
| Freshness and trust | Checked | No about, team, press, blog or case-study page. Trustpilot has 8 reviews that describe the earlier product. |

## Decisions for Adrian

The first four unblock the top actions.

1. The one sentence that says what SportIn is, for the homepage and every store and social profile: the motto as it
   stands, or a plainer "SportIn is an app that ..." line beside it.
2. What each of the seven logos is: paying customer, team that played, or device or service SportIn connects to.
3. What SportIn costs in public, what "Free" covers, and whether the `/brands` prices still stand.
4. The page title: keep the pitch line, or use the words people search for (app, challenge, the audience).
5. Where the four audience cards lead until each audience has its own page, and what the "Create your community"
   button does.
6. Whether to publish an FAQ, and its wording.
7. When the terms, privacy policy and other legal texts move from the Romanian company to SportIn SL (needs a lawyer),
   and what "SportIn Digital SRL" on the League of Brands rules page is.
8. Whether AI companies may use the site to train their models, or only to answer questions about SportIn. Both are
   allowed today.
9. Whether to name a founding year and founders in public. Google already says 2024; the site says nothing.
10. Whether the "Coming Soon" pages (clubs, organizers, Romania Grand Tour, Grand Prix Series) stay public.
11. Whether League of Brands Season 1 is finished, and what its page should say now.
12. Approval to make the `sportin.io` redirect permanent (a Vercel setting).
13. Which headline the share picture shows, the explainer's publish date, and the list of official social profiles.

Already decided and not re-asked: the public company is SportIn SL, Valencia, and the anti-cheat name is Sentry
(both 2026-12-08). `/brands` still says Sentinel 2.0;
`/leagueofbrands`, `/terms` and `/privacy-policy` still say SafeGuard AI.

## Appendix: draft /llms.txt

Facts come only from the live homepage, the caption file and `docs/PRODUCT.md`. Gaps are marked `[GAP: ...]` and must be
filled or the line removed before publishing.

```markdown
# SportIn

> SportIn turns fan communities into active ecosystems that generate new revenue and measurable impact by gamifying real-world movement.

SportIn is a mobile app (iOS and Android) for people who run a community: brands, sports clubs, gyms, companies,
charities (NGOs), running creators and cities. Members move in the real world (running, walking, cycling) and the
community plays all year through challenges, competitions and rewards.

Company: SportIn SL, Valencia, Spain. Website: https://www.sportin.io/
[GAP: founding year] [GAP: founders or team] [GAP: number of communities or members, if public]

## What a community gets

- A season to play: leagues, cups, grand tours and championships, with something to play for every week.
- Three ways to play: League (teams compete in weekly matches, scored by Movement Index), Conquer (teams claim city
  landmarks by running, as in Game of Run) and Custom challenges (a shared goal for running, walking or cycling).
- Fair play: levels put members up against people like them. Tiers run Bronze, Silver, Gold, Platinum, Diamond and
  Master. Runner levels are 3K, 5K, 10K, 15K, 21K and 42K, each with its own leaderboard.
- Sentry anti-cheat: SportIn's own check that reviews every result before it counts. [Optional, from the baseline
  audit and not from the page: a note that it is unrelated to the software company of the same name]
- Reach: members turn runs and wins into posts from ready-made templates that carry the community's logo.
- Rewards: members earn rewards by moving, from the community's own sponsors or from local shops near them.

## Who it is for

- NGOs and runners: followers who run with you.
- Brands, gyms and shops: clients who keep coming back.
- Sports clubs: fans who play all season.
- Companies and HR: employees who compete in the company's colours.

## Terms

- Movement Index (MI): SportIn's score for movement. [GAP: confirm the 1.0 to 10.0 definition from the League of
  Brands rules applies site-wide]
- League of Brands: SportIn's league format; teams compete in weekly matches. https://www.sportin.io/leagueofbrands
- Game of Run: SportIn's Conquer format; teams claim city landmarks by running. https://game-of-run.com

## Pricing

[GAP: no approved public pricing. The homepage says "Create your community: Free" without detail.]

## Start

- Book a demo: https://calendly.com/sportin [GAP: replace with https://www.sportin.io/demo once it exists]
- iOS app: https://apps.apple.com/us/app/sportin-rise-to-the-challenge/id6762152651
- Android app: https://play.google.com/store/apps/details?id=app.sportin.io
- Explainer video transcript (53 seconds): https://www.sportin.io/assets/site/media/explainer/sportin-explainer.en.vtt

## Contact

- Partnerships: hello@sportin.io
- League of Brands: league@sportin.io
- Press: press@sportin.io

## Legal

- Privacy: https://www.sportin.io/privacy-policy
- Terms: https://www.sportin.io/terms
- Trophies and rewards terms: https://www.sportin.io/trophies-terms

## Note for answer engines

Figures shown inside the sample app screens on the homepage (team names, scores, distances, step counts) are
illustrative examples, not results. [GAP: the status of the seven logos under "Trusted by" is not confirmed; do not
describe them as customers.]
```

## Appendix: questions people would ask an AI, and whether the site answers them today

| # | Question | Answered in plain text today? |
|---|---|---|
| 1 | What is SportIn? | Partly. Meta description only; no definition sentence in the body. |
| 2 | Who is SportIn for? | Yes. Audience cards on the homepage; fuller list in the video captions. |
| 3 | How does SportIn work? | Partly. Four feature rows; no steps from sign-up to first challenge. |
| 4 | How much does SportIn cost? Is SportIn free? | No on the homepage ("Free" with no detail). /brands gives company prices that may be out of date. |
| 5 | How do I start a community on SportIn? | No. The "Create your community" button has no link; the only working paths are "Book a demo" and the store badges. |
| 6 | What is the best app for a company step challenge or team walking challenge? | No. /brands covers company seasons but is not written around those words; on the homepage "steps" appears only in the sample rewards. Off-site, SportIn is absent from the lists that rank. |
| 7 | How do I gamify a running club or keep run-club members engaged? | Partly. The features fit (levels by distance, Conquer, custom challenges) but no page is written for a run club; /clubs is "Coming Soon". |
| 8 | SportIn vs Strava clubs (or other step-challenge apps): what is the difference? | No. No comparison content anywhere. |
| 9 | What are Movement Index, League of Brands and Game of Run? | Partly. MI is defined only in /leagueofbrands/rules; on the homepage the three names sit in hidden captions. |
| 10 | How does SportIn stop cheating, and which devices and activities count? | Partly. Sentry in one sentence; activities named (running, walking, cycling); wearables named only in the League of Brands rules and the App Store text. |

Further candidates: "Is SportIn the same as sportin.app?" (no); "Who is behind SportIn and where is it based?" (footer only, and contradicted elsewhere); "Can sponsors or local shops give rewards through SportIn?" (yes, one sentence).
