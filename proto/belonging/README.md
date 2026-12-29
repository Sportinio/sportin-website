# SportIn · Belonging

## Claude handoff

The desktop preview follows one walker from a shared start through isolation, individual goals, a team competition, a sponsor reward and the community fingerprint. It closes with four ways a business can use SportIn. This is a silent, scroll-driven prototype. The text files in `Voiceover/` are archived drafts. Voice playback has been dropped.

## Local preview

From the website root, run

```sh
python3 -m http.server 8765 --bind 127.0.0.1
```

Open [the introduction](http://127.0.0.1:8765/proto/belonging/) in a desktop browser with WebGL enabled. Serving the website root keeps the shared jersey artwork available. The live typography uses Google Fonts and requires a connection on first load.

Scroll in either direction. The footer cue, arrow keys and Page Up or Page Down move one beat at a time. Home and End go to the endpoints. Replay runs the full 105-second story. Space pauses motion outside focused controls. The three activity labels after the walking levels cycle through different goals by click, Enter or Space. Book a demo opens the live SportIn Calendly page.

| URL fragment | Scroll position | Scene |
| --- | ---: | --- |
| `#problem` or `#opportunity` | 1 | Isolated walker |
| `#cost` | 2.26 | Cost of disengagement |
| `#belonging` | 2.87 | Building belonging |
| `#levels` | 3.63 | Bronze, Silver and Gold walking challenges |
| `#team` | 5.3 | League of Brands |
| `#rewards` | 5.72 | Earned jersey |
| `#fingerprint` | 6.55 | Community identity |
| `#business` | 7 | Benefits and demo |

The community goal and distances for Team Blue and Team Amber are illustrative figures. They do not use live member data.

## Implementation

- `index.html` owns the copy, navigation, controls and timeline. It imports the same Google Fonts stylesheet as the homepage, using Fustat 400 for headlines and Instrument Sans 400 and 600 for body text and controls.
- `scene.js` receives the full scroll position `s` from 0 to 7 and the original movement position `p`. The latter stays at 1 during the cost sequence, resumes at `s = 3` and stops at 2.8. Change timing in both files together.
- The scene uses `three.min.js`, `athletes.js`, `atlas.webp` and `cycle.js`. Keep the tier artwork, SportIn logos, `licenses/` and `THREE-LICENSE.txt` with the preview.
- `reward.js` positions the shared `../../sportin-shirt.png` on the same timeline. The animation reverses with scroll.
