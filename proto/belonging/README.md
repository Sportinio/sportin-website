# SportIn · Belonging

## Claude handoff

The desktop preview follows two friends from the same starting line through three races, isolation, individual goals, a team competition, a sponsor reward and the community fingerprint. The closing invitation is “A reason to come back.” The short on-screen phrases follow the emotional sequence in `Voiceover/SportIn-Eleven-v4.txt`. The prototype is silent. The voiceover draft is a copy reference only.

## Local preview

From the website root, run

```sh
python3 -m http.server 8765 --bind 127.0.0.1
```

Open [the introduction](http://127.0.0.1:8765/proto/belonging/) in a desktop browser with WebGL enabled. Serving the website root keeps the shared jersey artwork available. The editorial typography uses Google Fonts and requires a connection on first load.

Scroll in either direction over 18 viewport heights. Use the right-hand dots to jump between chapters. Hover or focus to see a chapter name. The footer cue, arrow keys and Page Up or Page Down move one beat at a time. Home and End go to the endpoints. Replay runs the full 70-second story. Space pauses motion outside focused controls. The three activity labels after the walking levels cycle through different goals by click, Enter or Space. Book a demo opens the live SportIn Calendly page.

| URL fragment | Scroll position | Scene |
| --- | ---: | --- |
| `#problem` or `#opportunity` | 1 | Isolated walker |
| `#cost` | 2.12 | Members who don’t renew |
| `#employees` | 2.26 | Employees who feel disconnected |
| `#followers` | 2.4 | Followers who never become customers |
| `#belonging` | 2.87 | Building belonging |
| `#intro` | 3.035 | SportIn introduction |
| `#levels` | 3.63 | Bronze, Silver and Gold walking challenges |
| `#community` | 5.005 | Community goal |
| `#team` | 5.3 | League of Brands |
| `#rewards` | 5.72 | Earned jersey |
| `#fingerprint` | 6.55 | Community identity |
| `#business` | 7 | Closing invitation and demo |

The community goal and distances for Team Blue and Team Amber are illustrative figures. They do not use live member data.

## Implementation

- `index.html` owns the copy, navigation, controls and timeline. Headlines use Inter 700 and 800 with selective Instrument Serif 400 italics. Body copy and controls use Instrument Sans 400 and 600. The local Inter Bold file in `../../ogfonts/` provides a fallback. Headline size adapts to the available column after fonts load.
- `scene.js` receives the full scroll position `s` from 0 to 7 and the original movement position `p`. The latter stays at 1 during the cost sequence, resumes at `s = 3` and stops at 2.8. Change timing in both files together.
- The scene uses `three.min.js`, `athletes.js`, `atlas.webp` and `cycle.js`. Keep the tier artwork, SportIn logos, `licenses/` and `THREE-LICENSE.txt` with the preview.
- `metrics.js` updates step counters, individual contributions and the live example standings.
- `reward.js` positions the shared `../../sportin-shirt.png` on the same timeline. The animation reverses with scroll.
