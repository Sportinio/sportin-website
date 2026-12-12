// Part 4, S21 to S24, 40.24 to 53.00: What. No rings (founder, 2026-12-09): during part 3's pull-back wave 1
// travels radially outward from the centre, then a second wave; both fill the area above the motto as one centred
// composition (no mark, no hole: founder, 2026-12-09); one headline line ("One app, for every kind of
// community.") under them, wave 3 as before, then the still end card.
// Spec: docs/specs/golden-circle-shot-list-part4.md (approved 2026-12-08 with the recommended choices).
// Word onsets measured from assets/voice.mp3 (10 ms energy envelope, broadband and a first-difference high-pass):
// That 41.00; is 41.60; SportIn 41.72 (s onset, 4 kHz high-pass; p burst 41.99); One 42.92; app 43.15; for 43.67;
// every 44.00; kind 44.34; Your 45.81; community 46.14; in 47.04; motion 47.16 (m onset); Book 48.28.
const W4 = {
  t0: 41.01, sportin: 41.72, every: 44.00, your: 45.81, inMotion: 47.04, motion: 47.16, book: 48.29,
  end: 48.85,   // from here every frame is the same picture
  pull: 40.24,  // part 3's pull-back (H3.pull): wave 1 arrives inside it, so this shot starts here
};
// Ring group geometry, from t. The rings are no longer drawn (2026-12-09); this still sets where the cards of wave
// 3 start (the old What rim), so its motion is unchanged. Waves 1 and 2 start nearer (W4_NEAR).
function wRing(t) {
  if (t < 41.50) { const k = E.inOut(prog(t, W4.t0, 0.49)); return { s: lerp(0.985, 0.56, k), cx: 960, cy: lerp(540, 340, k) }; }
  if (t < 45.22) return { s: 0.56 * lerp(1, 0.985, prog(t, 42.93, 2.29)), cx: 960, cy: 340 };
  // founder pick E (2026-12-08): the end card's rings sit at y 100 to 440 (What radius 170, centre 270), apart from
  // the wordmark; set from 45.80 like the line
  const k = E.inOut(prog(t, 45.22, 0.58));
  return { s: lerp(0.56 * 0.985, W4_END.s, k), cx: 960, cy: lerp(340, W4_END.cy, k) };
}
// Waves 1 and 2 (2026-12-09, no mark): each card enters from 40 % of its rest distance along its own radial line,
// so it moves outward from the centre into a composition that fills x 265 to 1655, y 125 to 645 above the motto.
const W4_NEAR = 0.4, W4_NEAR_DY = 40;
// End card (2026-12-09): wordmark, line, button and URL as one group, visual centre on 540 (was 748.5 below the
// rings): every item 208.5 px higher, spacing unchanged. The line holds at its part 4 place (cap top 653) through
// wave 3, fades out with wave 3's exit, and fades in with the group on "Book": never in two places at once.
const W4_END_DY = -208.5, W4_LINE_OUT = [47.80, 0.25];

// Cards. c: rest centre; size W (px); rz, ry: tilt; tin: arrival; out: [start, duration, distance]; drift px.
// Sizes: landscape cards 27 to 31 % of the frame width, so their labels read at full frame (the spec's 12 to 26 %
// did not). At those sizes D, H and K no longer fit clear of the rings, the type and each other, so each wave
// drops one card, as the brief allows. Wave 2's left pair stays at the spec's sizes: two stacked cards fill the
// height between the frame top and the motto's 40 px margin.
const W4_DUR = 0.40;
const W4_END = { s: 170 / 470, cy: 270 };
// Fix round 2026-12-08: wave 1 cards larger and bleeding off the edges (bottoms <= 650, tops >= 110, 50 px drift);
// the leaderboard starts outside the What rim (out: the start distance clears the rim by the card's half width), so
// it never passes under the ring strokes. B is one day group: at 620 px wide the two-day pane (436 px tall) cannot
// fit between NEXT REWARD and the motto. Wave 2 adds the Fixture share card H behind the run card G. Wave 3's
// League card J is replaced by the Fixture share card, bottom right, a diagonal against I.
function wDefs() {
  return [
    // S21, wave 1: MI family plus the no-unit leaderboard, round the What ring at scale 0.56, centre (960, 340)
    // 2026-12-09: wave 1 arrives during the pull-back (was 41.30, 41.33, 41.41; same 0.40 s, same stagger). No mark:
    // the leaderboard (rows to 2.3, so its turned edge stays clear of the motto) left of centre, NEXT REWARD over the
    // match pane right of it, 60 px apart, the whole group centred on x 960, y 385, nothing cut by the frame
    { id: 'A', mk: (L) => wLeaderboard(L, 680, 2.3), c: [620, 385], rz: -2, ry: 12, tin: 40.45, out: [42.63, 0.30, 700], drift: 50, C: [960, 340], near: true },
    { id: 'C', mk: (L) => wReward(L, 620), c: [1330, 254], rz: 2, ry: -12, tin: 40.48, out: [42.63, 0.30, 700], drift: 50, C: [960, 300], near: true },
    { id: 'B', mk: (L) => wMatchPane(L, 620, true, true), c: [1330, 505], rz: -2, ry: -12, tin: 40.56, out: [42.63, 0.30, 700], drift: 50, C: [960, 340], near: true },
    // S22, wave 2: E over F left, the run card G in the middle (it rises from below the centre and leaves upward, so
    // it never crosses the motto), the Fixture share card H (520, was 440 behind G) right; same order and timing
    { id: 'E', mk: (L) => wCompete(L, 420, 'custom'), c: [495, 255], rz: -2, ry: 12, tin: 42.93, out: [45.22, 0.25, 800], drift: 12, C: [960, 340], near: true },
    { id: 'F', mk: (L) => wRewards(L, 460, 194), c: [495, 527], rz: 2, ry: 12, tin: 43.01, out: [45.26, 0.25, 800], drift: 12, C: [960, 340], near: true },
    { id: 'H', mk: (L) => wShare(L, 520, true), c: [1365, 385], rz: -4, ry: -12, tin: 43.09, out: [45.34, 0.25, 800], drift: 12, C: [960, 340], near: true },
    { id: 'G', mk: (L) => wRun(L, 290), c: [925, 388], rz: 3, ry: -12, tin: W4.every, out: [45.30, 0.25, 800], drift: 12, C: [925, 640], near: true },
    // S23, wave 3: MI family plus no-unit cards, outside the rings' end-card place (960, 270)
    { id: 'I', mk: (L) => wMatchPane(L, 560, false), c: [410, 330], rz: -3, ry: 12, tin: W4.your, out: [47.70, 0.39, 800], drift: 30, C: [960, 270] },
    { id: 'J', mk: (L) => wShare(L, 520, true), c: [1670, 830], rz: 3, ry: -12, tin: W4.your + 0.08, out: [47.78, 0.39, 800], drift: 30, C: [960, 270] },
  ];
}

defineShot({
  id: 'what', t0: W4.pull, t1: 1e9,
  build(root) {
    const cards = h('div', 'persp w-persp'); root.appendChild(cards);
    // 2026-12-09: with one headline line (cap 773 to 819) under them, waves 1 and 2 sit 40 px lower than in the
    // motto layout, so the gap above the line is not wider than the space below it
    const items = wDefs().map((d) => {
      if (d.near) { d.c = [d.c[0], d.c[1] + W4_NEAR_DY]; d.C = [d.C[0], d.C[1] + W4_NEAR_DY]; }
      const o = d.mk(cards);
      o.el.dataset.id = d.id;
      o.el.style.left = `${f2(d.c[0] - o.W / 2)}px`; o.el.style.top = `${f2(d.c[1] - o.H / 2)}px`;
      const dx = d.c[0] - d.C[0], dy = d.c[1] - d.C[1], dist = Math.hypot(dx, dy);
      return Object.assign(o, d, { ux: dx / dist, uy: dy / dist, dist });
    });
    // type: fades only
    const type = h('div', 'w-type'); root.appendChild(type);
    // 2026-12-09 (founder): no motto block. One headline line, the words the voice says, built like every other
    // headline (makeLine: 64/600, word by word on the onsets), its cap centred on the old block's middle (y 796).
    // Onsets: One 42.92, app 43.15, for 43.67, every 44.00, kind 44.34; of 44.56, community 44.71 (k burst), measured
    // from assets/voice.mp3 (10 ms envelope).
    const one = makeLine(type, [['One', 42.92], ['app,', 43.15], ['for', 43.67], ['every', 44.00, 1], ['kind', 44.34, 1],
      ['of', 44.56, 1], ['community.', 44.71, 1]], 757);
    const end = h('div', 'w-end', '<span class="a">Your community,</span> <span class="b">in motion.</span>');
    type.appendChild(end);   // top per frame: cap top 653 (part 4), then 653 + W4_END_DY on the end card
    const logo = h('img', 'w-logo'); logo.src = 'assets/sportin-wordmark-black.svg'; logo.alt = ''; type.appendChild(logo);
    logo.style.top = `${f2(545 + W4_END_DY)}px`;
    const btn = h('div', 'w-btn', 'Book a demo'); type.appendChild(btn);
    btn.style.top = `${f2(801 + W4_END_DY)}px`;
    const url = h('div', 'w-url', 'sportin.io'); url.style.top = `${f2(929 + W4_END_DY - W4_CAP(32))}px`; type.appendChild(url);
    return { items, one, end, endA: $('.a', end), endB: $('.b', end), logo, btn, url, wHalf: 0 };
  },
  draw(S, lt, t) {
    // the grid keeps part 3's last camera position, so it does not jump at the join; nothing moves it after.
    // Before 41.01 part 3's shot is still on (the pull-back) and owns the camera.
    if (t >= W4.t0) { CAM.x = -387 * Math.PI / 180 * HB_R; CAM.y = 0; CAM.z = 1; }
    // HUD: the index's outer ring turns blue; the sample label stays (cards are on from the pull-back); all three
    // leave on "Book"
    HUD.how = 1; HUD.what = prog(t, W4.t0, 0.19);
    HUD.lab = 1;
    HUD.op = 1 - E.inOut(prog(t, W4.book, 0.16));
    for (const it of S.items) drawWCard(S, it, t);
    // the run card's route draws once the card has landed (S8's curve), away from the motto
    const G = S.items.find((i) => i.id === 'G');
    const rk = E.out(prog(t, 44.40, 0.70));
  G.route.style.strokeDasharray = `${rk.toFixed(4)} 1`;
  G.route.style.visibility = rk > 0 ? 'visible' : 'hidden';   // no round-cap dot before it starts
    // S23's live score: 6.0 to 6.4, in-out, through the lead (6.2) on "motion"
    const I = S.items.find((i) => i.id === 'I');
    const hs = (Math.floor((6.0 + 0.4 * E.inOut(prog(t, W4.motion - 0.40, 0.80))) * 10 + 1e-6) / 10).toFixed(1);
    if (I.hs.textContent !== hs) I.hs.textContent = hs;
    // the line: nothing before 42.86 (the voice's "That is SportIn." has no caption), out at 45.45 as the motto was
    const fade = (a, d) => E.inOut(prog(t, a, d));
    const L = S.one;
    L.el.style.display = t < 42.86 || t > 45.75 ? 'none' : '';
    drawLine(L, t, 45.45);
    L.el.style.opacity *= prog(t, 42.86, 0.06);
    // the line: part 4's place until "Book" (out with wave 3's exit), the end card's place from "Book" (in with the group)
    const onEnd = t >= W4.book, lo = 1 - fade(...W4_LINE_OUT);
    S.end.style.top = `${f2(653 + (onEnd ? W4_END_DY : 0) - W4_CAP(72))}px`;
    S.endA.style.opacity = (onEnd ? fade(W4.book, 0.26) : fade(W4.your, 0.20) * lo).toFixed(3);
    S.endB.style.opacity = (onEnd ? fade(W4.book, 0.26) : fade(W4.inMotion, 0.20) * lo).toFixed(3);
    const lb = fade(W4.book, 0.26).toFixed(3);
    S.logo.style.opacity = lb; S.btn.style.opacity = lb;
    S.url.style.opacity = fade(48.55, 0.30).toFixed(3);
  },
});
// Cap top of SF Pro at font size fs with line-height fs: half-leading (fs - 1.193 fs) / 2 plus (ascender - cap) 0.264 fs.
function W4_CAP(fs) { return fs * (0.264 - 0.0965); }

// A card travels radially outward from the What ring's rim to rest (expo-out, scale 0.6 to 1, opacity 0 to 1),
// drifts on outward (linear), then leaves outward off the frame (ease-in). All from t.
function drawWCard(S, it, t) {
  if (WIDE) return drawWCardWide(it, t);
  const tEnd = it.out[0] + it.out[1];
  const on = t >= it.tin && t < tEnd;
  it.el.style.display = on ? 'block' : 'none';
  if (!on) return;
  const rim = 470 * wRing(t).s;
  const k = E.out(prog(t, it.tin, W4_DUR));
  const dr = it.drift * prog(t, it.tin + W4_DUR, it.out[0] - it.tin - W4_DUR);
  const ko = E.in(prog(t, it.out[0], it.out[1]));
  const d0 = it.near ? W4_NEAR * it.dist : it.startOut ? rim + 0.6 * it.W / 2 + 40 : rim;   // 40: the turned card's near edge reaches about 30 px past its box
  const d = lerp(d0, it.dist, k) + dr + it.out[2] * ko;
  const x = it.C[0] + it.ux * d - it.c[0], y = it.C[1] + it.uy * d - it.c[1];
  it.el.style.opacity = k.toFixed(3);
  it.el.style.transform = `translate(${f2(x)}px, ${f2(y)}px) rotateZ(${it.rz}deg) rotateY(${it.ry}deg) scale(${lerp(0.6, 1, k).toFixed(4)})`;
}

// Wide live mode (anim.js WIDE): the same entry; the exit is one glide sideways to the nearer window edge (the
// middle run card to the right), 1.0 s, a long ease-out that starts from rest: about its fastest at the frame line,
// slowing toward the window edge, where the screen-space mask (anim.js wideLayout) dissolves it. 3 degrees of extra
// turn settle in with it. No fade of its own, no bounce; it may overlap the next wave's entry.
// Wave 3 (I left, J right) has to be gone by "Book" (48.29), so the end card arrives on a clear screen: the same
// glide in 0.52 s over half the distance, with its own in-out fade over the last 70 % of the glide.
const W4_GLIDE = bez(0.4, 0, 0.1, 1), W4_GLIDE_DUR = 1.0, W4_W3 = { dur: 0.52, reach: 0.5, fade: 0.3 };
function drawWCardWide(it, t) {
  const W4_REST_D = it.dist + it.drift;
  const cx0 = it.C[0] + it.ux * W4_REST_D, cy0 = it.C[1] + it.uy * W4_REST_D;   // rest centre once the drift is done
  const sx = it.c[0] >= 900 ? 1 : -1;
  const w3 = !it.near;
  const dx = (960 + sx * (wideHalf() + it.W) - cx0) * (w3 ? W4_W3.reach : 1);
  const dur = w3 ? W4_W3.dur : W4_GLIDE_DUR;
  const on = t >= it.tin && t < it.out[0] + dur;
  it.el.style.display = on ? 'block' : 'none';
  if (!on) return;
  let x, y;
  if (t < it.out[0]) {
    const rim = 470 * wRing(t).s, k = E.out(prog(t, it.tin, W4_DUR));
    const dr = it.drift * prog(t, it.tin + W4_DUR, it.out[0] - it.tin - W4_DUR);
    const d0 = it.near ? W4_NEAR * it.dist : it.startOut ? rim + 0.6 * it.W / 2 + 40 : rim;
    const d = lerp(d0, it.dist, k) + dr;
    x = it.C[0] + it.ux * d - it.c[0]; y = it.C[1] + it.uy * d - it.c[1];
    it.el.style.opacity = k.toFixed(3);
    it.el.style.transform = `translate(${f2(x)}px, ${f2(y)}px) rotateZ(${it.rz}deg) rotateY(${it.ry}deg) scale(${lerp(0.6, 1, k).toFixed(4)})`;
    return;
  }
  const p = prog(t, it.out[0], dur), ko = W4_GLIDE(p);
  x = cx0 + dx * ko - it.c[0]; y = cy0 - it.c[1];
  const rz = it.rz + sx * 3 * E.out(p);
  it.el.style.opacity = w3 ? (1 - E.inOut(prog(p, W4_W3.fade, 1 - W4_W3.fade))).toFixed(3) : '1';
  it.el.style.transform = `translate(${f2(x)}px, ${f2(y)}px) rotateZ(${rz.toFixed(3)}deg) rotateY(${it.ry}deg) scale(1)`;
}
