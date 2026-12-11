// Part 3, S13 to S20, 24.04 to 41.01: the rest of How on the same band, then the pull-back to the three rings.
// Built inside the 'how' shot (shots/how.js calls hEndBuild, hEndPre before items are placed, hEndPost after).
// Word onsets measured from assets/voice.mp3 (= voice-take7-bryan-even.mp3; 10 ms energy envelope, broadband
// and a first-difference high-pass for sibilants; est. = run-on word, no gap of its own):
// levels 24.62, put 25.14, members 25.26, up 25.69, against 25.84, people 26.21, like 26.58 (est.), them 26.90 (est.);
// sentry 27.35, checks 27.89, every 28.32, result 28.60 (est.); every 29.54, win 29.82 (est.), is 30.03 (est.),
// earned 30.47; wins 31.71, become 32.12, posts 32.47; every 33.27, share 33.62, carries 34.10, your 34.58, logo 34.72;
// rewards 35.71, come 36.28, from 36.38 (est.), your 36.52, sponsors 36.74 (s onset), and 37.20, local 37.44,
// shops 37.88; movement 38.71, that 39.25, pays 39.46, back 39.87.
const H3 = {
  ang: { lb: 290, mp: 322, fx: 350, rw: 384 },
  click: 26.18, tap: 26.21, live: 28.32, earned: 30.47, flip: [31.71, 0.30], posts: 32.47, logo: 34.58,
  sponsors: 36.74, shops: 37.44, ready: 38.95, pays: 39.46, pull: 40.24,
};
// Camera phi (in-out per segment), the spec's table: whips in the voice gaps 26.99-27.36, 33.04-33.27, 35.21-35.71.
HB_PHI.push([24.04, 24.40, 251, 288], [24.40, 27.00, 288, 291], [27.00, 27.34, 291, 322], [27.34, 31.71, 322, 324],
  [31.71, 33.04, 324, 325], [33.04, 33.27, 325, 342], [33.27, 35.25, 342, 352], [35.25, 35.65, 352, 384],
  [35.65, 38.71, 384, 386], [38.71, 40.24, 386, 387], [40.24, 41.20, 387, 387]);
// Crane: band top 820 to 960 inside the first whip (cards up to 700 px tall under the type at y 135), back to the
// ring geometry (0) during the pull-back, so k = 1 lands exactly on S7's frame.
HB_DY.push([24.04, 24.40, -80, 60], [40.24, 40.60, 60, 0]);
const H3_PANE = { w: 395 * 2.25, h: 278 * 2.25, p: 2.25 }, H3_SHARE = { w: LBS.w * LBS.p, h: LBS.cut * LBS.p };
const HB_P3 = 24.04;
const H3_APP = bez(0.22, 1, 0.36, 1);   // RewardRowView.advanceProgress: timingCurve(0.22, 1, 0.36, 1), 1.05 s

function hEndBuild(root, persp) {
  const lb = Object.assign(hbItem(persp, 'hlbi3', h3Leaderboard(), H3_LB.w * H3_LB.p, H3_LB.h * H3_LB.p), { theta: H3.ang.lb });
  const mp = Object.assign(hbItem(persp, 'hmpi3', `<div class="hflip"><i class="hedge l"></i><i class="hedge r"></i>` +
    `<div class="hface p3front">${h3MatchPane()}</div><div class="hface p3back">${h3Share(false)}</div></div>`, H3_PANE.w, H3_PANE.h), { theta: H3.ang.mp });
  const fx = Object.assign(hbItem(persp, 'hfxi3', `<div class="hcard hfx3">${h3Share(true)}</div>`, H3_SHARE.w, H3_SHARE.h), { theta: H3.ang.fx });
  const rw = Object.assign(hbItem(persp, 'hrwi3', h3Rewards(), RW.w * RW.p, RW.h * RW.p), { theta: H3.ang.rw });
  mp.leave = [33.07, 0.20];   // round 2: the scoreboard fades out inside the 33.04 whip, gone by 33.27 (hbPlace)
  const ln = (words, top, tIn, tOut) => Object.assign(makeLine(root, words, top), { tIn, tOut });
  const L = [
    ln([['Levels', 24.62], ['put', 25.14], ['members', 25.26], ['up', 25.69], ['against', 25.84], ['people like them', 26.21, 'pill'], ['.', 26.21, 'p']], 135, 24.26, 27.00),
    ln([['Sentry', 27.35], ['checks', 27.89], ['every', 28.32], ['result.', 28.60]], 135, 27.22, 29.04),
    ln([['Every', 29.54], ['win', 29.82], ['is', 30.03], ['earned', 30.47, 'pill'], ['.', 30.47, 'p']], 135, 29.26, 31.20),
    ln([['Wins', 31.71], ['become', 32.12], ['posts', 32.47, 'pill'], ['.', 32.47, 'p']], 135, 31.42, 33.04),
    ln([['Every', 33.27], ['share', 33.62], ['carries', 34.10], ['your logo', 34.58, 'pill'], ['.', 34.58, 'p']], 135, 33.26, 35.21),
    ln([['Rewards', 35.71], ['come', 36.28], ['from', 36.38], ['your', 36.52], ['sponsors', 36.74, 'pill'], ['and', 37.20],
      ['local shops', 37.44, 'pill'], ['.', 37.44, 'p']], 135, 35.43, 38.43),
    ln([['Movement', 38.71], ['that', 39.25], ['pays', 39.46, 1], ['back.', 39.87, 1]], 135, 38.65, 1e9),
  ];
  L[5].el.classList.add('hl--s18');
  const tap = h('div', 'tap', '<svg width="80" height="80" viewBox="-40 -40 80 80"><circle r="28" fill="none" stroke="#0751FB" stroke-width="1.5"/></svg>');
  const cur = h('div', 'cursor', CURSOR_SVG); root.append(tap, cur);
  const q = (it, s) => $(s, it.el), qa = (it, s) => [...it.el.querySelectorAll(s)];
  const [r1, r2] = qa(rw, '.rw');
  return { root, lb, mp, fx, rw, items: [lb, mp, fx, rw], L, tap, ring: $('circle', tap), cur,
    all: qa(lb, '.r-all'), sil: qa(lb, '.r-sil'), silTile: q(lb, '.tc3.sil'), silSel: q(lb, '.tc__sel'), silName: q(lb, '.tc3.sil b'), silCnt: q(lb, '.tc3.sil .tc__n'),
    flip: q(mp, '.hflip'), edges: qa(mp, '.hedge'), front: q(mp, '.p3front .app'), back: q(mp, '.p3back .app'),
    live: q(mp, '.p3-live'), fin: q(mp, '.p3-fin'), hs: q(mp, '.p3-hs'), dhs: qa(mp, '.dhw .dh'), chips: qa(mp, '.dhw .mchip'),
    sbCrests: qa(mp, '.lbs__crest'), win: q(mp, '.lbs__win'), fxCrest: q(fx, '.lbs__crest.you'),
    rows: [r1, r2].map((r) => ({ arc: $('.rw__arc', r), tile: $('.rw__tile', r), pips: [...r.querySelectorAll('.pip i')] })),
    list: q(rw, '.rw__list'), dock: q(rw, '.rw__dock'), cta: q(rw, '.rw__cta'), rowEls: [r1, r2], rwWheel: q(rw, '.wh'), liveSc: q(mp, '.p3-live .vr__sc') };
}

// Before the items are placed: every value of every part-3 card, from t.
function hEndPre(S, t, k) {
  const X = S.e3;
  // S13: rows drop in while the whip brings the card in (fix 2026-12-08: from 24.12, so the card is never empty), 150 ms apart; on the tap the old rows leave left (200 ms) and the
  // Silver rows drop in from -24 px, 40 ms apart, ranked 1 to 4.
  X.all.forEach((r, i) => {
    const kin = E.out(prog(t, 24.12 + i * 0.15, 0.36)), ko = E.out(prog(t, H3.tap + 0.03, 0.2));
    r.style.opacity = (clamp(kin * 1.6) * (1 - ko)).toFixed(3);
    r.style.transform = `translate(${f2(-40 * ko)}px, ${f2(i * S1_ROW_H - 24 * (1 - kin))}px)`;
  });
  X.sil.forEach((r, i) => {
    const kn = E.out(prog(t, H3.tap + 0.05 + i * 0.04, 0.32));   // fix 2026-12-08: 40 ms apart, so the 4th row (cut by the card edge) is in by 26.4: no empty band
    r.style.opacity = clamp(kn * 1.6).toFixed(3);
    r.style.transform = `translateY(${f2(i * S1_ROW_H - 24 * (1 - kn))}px)`;
  });
  const sk = E.out(prog(t, H3.tap, 0.2));              // the app's .snappy toggle, about 0.2 s
  X.silSel.style.opacity = sk.toFixed(3);
  X.silName.style.color = `rgba(17,19,26,${lerp(0.66, 1, sk).toFixed(3)})`;
  X.silCnt.style.color = `rgba(17,19,26,${lerp(0.60, 0.66, sk).toFixed(3)})`;

  // S14, S15, S16: the match pane, the second day on "every", the push, the count, FINISHED on "earned", the flip.
  const fk = E.inOut(prog(t, ...H3.flip)), sp = 1 + 0.12 * E.out(prog(t, 29.54, 0.56));
  const mp = X.mp;
  // fix 2026-12-08: the pane is as tall as its content (one day, 144 pt, S9's height), and grows to both days
  // (278 pt) as the second day arrives on "every". Its foot stays on the band; it grows away from it.
  // fix 2026-12-08: for the S15 close-up the finished day fades on "every" and the pane closes back to one day
  // from the top (its foot, with the live row, stays on the band, so the locked camera sees no move)
  const kd = E.out(prog(t, 29.54, 0.26));
  const kl = E.out(prog(t, H3.live, 0.3)), paneH = (lerp(144, 278, kl) - 134 * kd) * H3_PANE.p;
  // round 2: the one-day pane is the picture at 1.25 (its foot on the band, so it grows up, away from it) and
  // eases to 1 as the second day arrives on "every", so the S14 frame has no empty middle
  const s14 = lerp(1.25, 1, kl);
  mp.W = lerp(H3_PANE.w, H3_SHARE.w, fk); mp.H = lerp(paneH, H3_SHARE.h, fk); mp.s = lerp(sp * s14, 1, fk);
  X.flip.style.transform = `rotateY(${(180 * fk).toFixed(3)}deg)`;
  const turning = fk > 0 && fk < 1, ins = `${f2(lerp(45, 0, fk))}px`;
  for (const e of X.edges) { e.style.display = turning ? 'block' : 'none'; e.style.top = ins; e.style.bottom = ins; }
  X.front.style.left = `${f2((mp.W - H3_PANE.w) / 2)}px`; X.front.style.top = `${f2((mp.H - paneH) / 2)}px`;
  X.front.style.transform = `scale(${H3_PANE.p})`;
  X.back.style.left = `${f2((mp.W - H3_SHARE.w) / 2)}px`; X.back.style.top = `${f2((mp.H - H3_SHARE.h) / 2)}px`;
  X.fin.style.transform = 'translateY(12px)';
  X.fin.style.opacity = (1 - kd).toFixed(3);
  X.live.style.opacity = kl.toFixed(3); X.live.style.transform = `translateY(${f2(146 - 24 * (1 - kl) - 134 * kd)}px)`;
  const hs = (Math.floor((6.0 + 0.4 * E.inOut(prog(t, 29.70, 0.70))) * 10 + 1e-6) / 10).toFixed(1);
  if (X.hs.textContent !== hs) X.hs.textContent = hs;
  // round 2: the day header's tint cross-fades over 0.2 s, but the chip labels never overlap: LIVE fades out
  // fully (0.1 s), then FINISHED fades in (0.1 s)
  const kh = E.inOut(prog(t, H3.earned, 0.2));
  X.dhs[0].style.opacity = (1 - kh).toFixed(3); X.dhs[1].style.opacity = kh.toFixed(3);
  const c0 = 1 - E.out(prog(t, H3.earned, 0.1)), c1 = E.out(prog(t, H3.earned + 0.1, 0.1));
  X.chips[0].style.opacity = (kh < 1 ? c0 / Math.max(1 - kh, 1e-3) : 0).toFixed(3);   // net LIVE = c0
  X.chips[1].style.opacity = (kh > 0 ? Math.min(1, c1 / kh) : 0).toFixed(3);          // net FINISHED = c1
  mp.lift = 110 * E.inOut(prog(t, 33.04, 0.23));   // fix 2026-12-08: raised path in the 33.04 whip
  const cs = lerp(0.9, 1, spring(t - 32.05, 500, 26));
  for (const c of X.sbCrests) c.style.transform = `scale(${cs.toFixed(4)})`;
  X.win.style.opacity = E.out(prog(t, H3.posts, 0.2)).toFixed(3);
  // S17: the crest emphasis on "your logo", a spring up and a spring back (no ring, no glow)
  const bump = spring(t - H3.logo, 520, 24) - spring(t - H3.logo - 0.16, 520, 24);
  X.fxCrest.style.transform = `scale(${(1 + 0.06 * bump).toFixed(4)})`;

  // S18, S19: rewards. Arcs enter with the app's own curve; a live run is neutral, ready is the full blue ring.
  const sw = H3_APP(prog(t, 35.80, 1.05)), rk = H3_APP(prog(t, H3.ready, 1.05)), bl = prog(t, H3.ready, 0.15);
  const a1 = t < H3.ready ? 0.72 * sw : lerp(0.72, 1, rk);
  X.rows[0].arc.setAttribute('stroke-dasharray', `${a1.toFixed(4)} 1`);
  X.rows[0].arc.style.stroke = mixHex('#88898D', '#0751FB', bl);
  X.rows[1].arc.setAttribute('stroke-dasharray', `${(0.40 * sw).toFixed(4)} 1`);
  [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1]].forEach(([r, i]) => { X.rows[r].pips[i].style.opacity = 1; X.rows[r].pips[i].style.transform = ''; });
  [[3, 38.85], [4, H3.ready]].forEach(([i, at]) => {
    const pk = E.out(prog(t, at, 0.12)), p = X.rows[0].pips[i];
    p.style.opacity = pk.toFixed(3); p.style.transform = `scale(${lerp(0.6, 1, pk).toFixed(3)})`;
  });
  [[0, H3.sponsors], [1, H3.shops]].forEach(([r, at]) => {
    const tl = X.rows[r].tile;
    tl.style.opacity = E.out(prog(t, at, 0.1)).toFixed(3);
    tl.style.transform = `scale(${lerp(0.6, 1, spring(t - at, 480, 24)).toFixed(4)})`;
  });
  const scr = 17 * (E.inOut(prog(t, 37.40, 0.5)) - E.inOut(prog(t, 38.71, 0.39)));   // fix 2026-12-08: 17 pt (was 34.6), title stays 8 pt clear of the header
  X.list.style.transform = `translateY(${f2(-scr)}px)`;
  X.rw.s = 1;   // fix 2026-12-08: the S19 push is a camera move now (hEndCam), not a card scale
  X.rowEls[1].style.opacity = (1 - E.out(prog(t, 38.71, 0.24))).toFixed(3);
  X.rwWheel.style.opacity = X.rowEls[1].style.opacity;
  const ds = spring(t - H3.pays, 520, 34);
  X.dock.style.opacity = E.out(prog(t, H3.pays, 0.1)).toFixed(3);
  X.dock.style.transform = `translateY(${f2(72 * (1 - ds))}px)`;
  X.cta.style.transform = `scale(${lerp(0.96, 1, ds).toFixed(4)})`;

  // S20: the cards leave with the pull-back (40.24 to 40.40); the rewards panel shrinks with the zoom.
  // No rings (founder, 2026-12-09): the rewards panel stays a little longer, so it reads as settling back into the
  // centre while part 4's wave 1 arrives outward from there (fade in-out 40.24 to 40.56, the zoom's own span less 0.04)
  const out = 1 - prog(t, H3.pull, 0.16), outRw = 1 - E.inOut(prog(t, H3.pull, 0.32));
  // a card leaving on the left fades from alpha -27 to -33, so its swinging corner never sits under the sample label
  // wide mode: no early fade, the card rides on past the frame line (hbPlace's wide gate takes it out by -44), except
  // in a close-up (HB.cam), where the frame's own fade returns
  const phi = hbPhi(t), side0 = (it) => 1 - prog(it.theta - phi, -27, -6);
  const side = (it) => (WIDE ? lerp(1, side0(it), HB.cam) : side0(it));
  for (const it of X.items) it.el.style.opacity = ((it === X.rw ? outRw : out) * side(it)).toFixed(3);
  // part 2's last cards leave during the first whip (24.10 to 24.35) for the same reason
  const p2 = t < HB_P3 ? '' : (1 - E.out(prog(t, 24.10, 0.25))).toFixed(3);
  S.pending.el.style.opacity = p2; S.reward.el.style.opacity = p2;
  X.rw.s *= t > H3.pull ? k / HB.K : 1;
  for (const it of X.items) it.hide = (it === X.rw ? outRw : out) <= 0 || t < HB_P3;   // nothing of part 3 exists before 24.04
}

// After the items are placed (the cursor reads the Silver card where it is this frame), the type, the HUD, the drift.
function hEndPost(S, t) {
  const X = S.e3;
  const on = t >= 25.40 && t < 26.85;
  X.cur.style.display = on ? 'block' : 'none'; X.tap.style.display = on ? 'block' : 'none';
  if (on) {
    const r = stageRect(X.silTile), tx = r.left + r.width / 2, ty = r.top + r.height / 2;
    const mk = E.inOut(prog(t, 25.55, 0.55));
    const cx = lerp(1760, tx, mk), cy = lerp(700, ty, mk) + Math.sin(mk * Math.PI) * -40;
    const cs = track(t, [[H3.click, 1], [H3.click + 0.09, 0.86], [H3.click + 0.18, 1]]);
    X.cur.style.opacity = (prog(t, 25.40, 0.14) * (1 - prog(t, 26.62, 0.2))).toFixed(3);
    X.cur.style.transform = `translate(${f2(cx - 4)}px, ${f2(cy - 3)}px) scale(${cs})`;
    X.ring.setAttribute('r', lerp(7, 28, E.out(prog(t, H3.click, 0.45))).toFixed(2));
    X.tap.style.opacity = t < H3.click ? 0 : (1 - prog(t, 26.40, 0.28)).toFixed(3);
    X.tap.style.transform = `translate(${f2(tx - 40)}px, ${f2(ty - 40)}px)`;
  }
  for (const L of X.L) {
    // out of the render tree when not showing, so nothing of part 3 touches a frame before 24.04
    L.el.style.display = t < L.tIn || t > L.tOut + 0.3 ? 'none' : '';
    drawLine(L, t, L.tOut);
    L.el.style.opacity *= prog(t, L.tIn, 0.12);   // the next line starts only once the last one has gone
  }
  X.L[6].el.style.opacity *= 1 - prog(t, H3.pull, 0.12);
  // No rings at the end (founder, 2026-12-09): from the pull-back the band (the How ring, its blue stroke) fades
  // with the cards (40.24 to 40.40) and the What ring, disc and labels never return. The sample label stays: part 4's
  // cards arrive during the pull-back. Written on every seek, so nothing leaks between seeks.
  const ro = 1 - prog(t, H3.pull, 0.16), R = S.R;
  R.svg.style.opacity = t < H3.pull ? '' : ro.toFixed(3);
  R.svg.style.display = ro > 0 ? '' : 'none';
  for (const l of [...R.labs, R.why]) if (t >= H3.pull) l.style.opacity = 0;
  // 40.60 on: hold the three rings, the camera drifts 1.000 to 0.985 about the frame centre
  const d = prog(t, 40.60, 0.41);
  X.root.style.transformOrigin = '960px 540px';
  X.root.style.transform = d > 0 ? `scale(${(1 - 0.015 * d).toFixed(5)})` : '';
}

// Close-ups (fix round 2026-12-08): a camera push on the band layer (cards and rings), never on the headline.
// S15: 1.0 to 1.6 about the live row's score, which lands at (960, 600), eased back 31.30 to 31.71 so the S16 flip
// starts from the built framing; S19: 1.0 to 1.5 about reward row 1 (to (960, 520): the dock's capsule rests whole
// above the sample label), the wheel fading with row 2 since it would sit under the headline.
// The camera is solved each frame from where the anchor is now (measured with the camera off), so it locks on
// the anchor while the band drifts and eases back to 1 from wherever it is: on the S16 flip and on the pull-back.
const H3_CAM = [
  { z: 1.6, in: [29.54, 0.56], out: [31.30, 0.41], to: [960, 600], anchor: (X) => X.liveSc },   // back at 1 as the flip starts
  { z: 1.5, in: [38.71, 0.49], out: [40.24, 0.16], to: [960, 520], anchor: (X) => X.rowEls[0] },   // back at 1 as the card fade ends (40.40)
];
function hEndCam(S, t) {
  const X = S.e3, layers = [S.run.el.parentElement, S.R.svg];
  let w = 0, c = null;
  for (const C of H3_CAM) {
    const v = E.out(prog(t, ...C.in)) * (1 - E.inOut(prog(t, ...C.out)));
    if (v > 0) { w = v; c = C; }
  }
  for (const l of layers) { l.style.transformOrigin = '0 0'; l.style.transform = ''; }
  if (!c) return 1;
  X.root.style.transform = '';   // measure free of any earlier seek's 40.60 drift scale (hEndPost sets it again)
  const r = stageRect(c.anchor(X)), px = r.left + r.width / 2, py = r.top + r.height / 2;
  if (!r.width) return 1;
  const z = 1 + (c.z - 1) * w, qx = lerp(px, c.to[0], w), qy = lerp(py, c.to[1], w);
  const tf = `translate(${f2(qx - px * z)}px, ${f2(qy - py * z)}px) scale(${z.toFixed(4)})`;
  for (const l of layers) l.style.transform = tf;
  return z;
}
