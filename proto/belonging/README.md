# SportIn · Belonging

## Claude handoff

This checkpoint preserves the V14 desktop prototype and narration drafts before the next design pass. The only HTML changes relocate dependencies. Keep this checkpoint available for comparison.

## Local preview

Place this directory at `proto/belonging/` in the website. Run the following from the website root to serve the preview and shared fonts.

```sh
python3 -m http.server 8765 --bind 127.0.0.1
```

Open [the introduction](http://127.0.0.1:8765/proto/belonging/) in a desktop browser with WebGL enabled. Jump to [the isolated walker](http://127.0.0.1:8765/proto/belonging/#opportunity) or [the walking levels](http://127.0.0.1:8765/proto/belonging/#levels).

Scroll in either direction or use the arrow keys to step through the story. Home and End jump to the endpoints. Replay runs the full 48-second sequence. At the end, activate each in-track activity label to cycle its goals. Book a demo opens the external SportIn Calendly page.

## Files and next work

- `index.html` owns the typography, controls, scroll timing and goal selections. The shared Inter Medium and Bold files in `../../ogfonts/` match the prototype byte for byte.
- `scene.js` renders the animation with `three.min.js`, `athletes.js`, `atlas.webp` and `cycle.js`. Keep the artwork, `licenses/` and `THREE-LICENSE.txt` with the scene.
- `Voiceover/SportIn-Eleven-v4.txt` is the full script. `Voiceover/Clips/` contains individual passages. `Voiceover/Scroll-cues.txt` describes intended choreography. The script extends beyond this prototype. The cues are creative direction for future work.
- After the checkpoint, align the narration with the available scenes, implement scroll-linked voice playback and match the live website fonts. This version has no audio playback.
