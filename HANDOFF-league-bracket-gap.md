---
scope: repo
applies_to: [sportin-website]
date: 2026-12-12
---

# Handoff: League of Clubs page, bracket gap fix

## Where things are

| What | Where | State |
|---|---|---|
| League of Clubs page | `proto/pages/league-of-gyms.html` (title "League of Clubs · SportIn · Draft"), sources in `proto/pages/league-of-gyms/` | on `main` since PR #59 (merged 2026-12-11) |
| Motion on every page, this page included | PR #64, branch `feat/motion-all-pages`, checkout `~/dev/sportin-website-motion-fx` | open, not merged |
| Bracket gap fix | PR #65, branch `fix/league-bracket-gap`, checkout `~/dev/sportin-website-league-gap` | open, not merged |
| Snapshot of the main checkout's uncommitted work | branch `wip/website-checkout-snapshot-1212` (pushed) | not for merge, see below |

## The fix (PR #65)

Problem (Adrian, 2026-12-12): on his screen the bracket groups (Group A to H) sat right
under the hero's match card, with no gap.

Cause: the season section only pins when the window is at least 1100px wide and 640px
tall (`wide` media query in `page.js`). Otherwise `.lg-pinned` is not set, the pin loses
its `padding-top` (header + 24px), and the bracket starts at the card's bottom edge.

Fix: one rule, in `page.css` and in the built page:
`.lg-scrolly:not(.lg-pinned) .lg-pin{padding-top:104px}`. The pinned layout is unchanged.

Measured, card bottom to "Group A", on a local server:

| Viewport | Before | After |
|---|---|---|
| 1257 x 600 | 0px | 104px |
| 375 x 812 | 0px | 104px |
| 1257 x 800 (pinned) | 104px | 104px, rule not applied |

Not done: Adrian has not looked at it yet. No Galadriel design review. PR #65 not merged.

## Open problems

1. **Built page out of step with its sources on `main`.** `python3 proto/build-page.py league-of-gyms`
   on `main` rewrites about 770 lines of `league-of-gyms.html`. So the fix was patched into the
   built file by hand. Whoever rebuilds the page next can undo recent edits. Needs its own card.
2. **PR #64 and PR #65 touch the same built file**, in different places (two motion lines vs one
   CSS line). Whichever merges second should merge cleanly; check anyway.
3. **Main checkout `~/dev/sportin-website` is dirty** on `feat/home-explainer-in-background`:
   edits to `index.html`, `proto/hero-site-x-h-p4.html`, partner logo files, and about 3,000
   untracked files (docs/requirements, docs/specs, page sources, golden-circle assets). It is
   other chats' work. It is saved, as is, on `wip/website-checkout-snapshot-1212`, except
   `.playwright-mcp/` (browser logs) and `proto/golden-circle/out/` (484 MB of video renders,
   still only on disk). The checkout itself was not changed. Someone should sort which parts
   belong in which PR.

## To view locally

`.claude/launch.json` in rork-sportin-io (gitignored, local only):
- `website-league-gyms`, port 8800, serves `~/dev/sportin-website-league-gap` (the fix, no motion)
- `website-motion-branch`, port 8797, serves `~/dev/sportin-website-motion-fx` (motion, no fix)

Open `/proto/pages/league-of-gyms.html` on either. It needs a server: the motion files load
from `/assets/...` paths, which do not work as a plain file.
