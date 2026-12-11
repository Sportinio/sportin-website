// Part 2, S8 to S12, 13.27 to 24.04: one shot, because the band is one object and cards cross the beats on it.
// S8 So we turn real-world movement / S9 into a game your people play together. / S10 Give them a season. /
// S11 Leagues. Conquer. Custom challenges. / S12 Something to play for, every week.
// Word onsets measured from assets/voice.mp3 (10 ms energy envelope, broadband and a 4 kHz high-pass for
// sibilants; est. = run-on word, no gap of its own): so 13.25, we 13.65, turn 13.86 (est.), real-world 14.05,
// movement 14.67, into 15.20, a 15.44 (est.), game 15.60, your 15.90 (est.), people 16.16, play 16.51,
// together 16.76; give 17.80, them 17.91, a 18.05 (est.), season 18.18 (s onset); leagues 19.02; conquer 19.80;
// custom 20.50, challenges 20.77; something 21.93, to 22.46, play 22.56 (est.), for 22.86, every 23.28, week 23.48.
// "So" is set at 13.30 and the type fades in from 13.27, so the first frame is S7's end frame.
const HW = { flip: [15.20, 0.30], push: [15.50, 1.72], rowIn: 16.40, tsm: 18.18, joined: 21.05, tick: 21.14 };
// Card boxes in px (fix round 2026-12-08: every card sized to be the picture). run 360 x 640 pt at 1.05;
// lb 521.7 x 452.2 pt at 1.45; cc 343 x 210 pt at 2.55; nr 361 x 118 pt at 3.3.
const HSZ = { run: [378, 672], lb: [756.5, 655.7], cc: [874.65, 535.5], nr: [1191.3, 389.4] };
// S9 Matches pane: 395 pt wide, the narrowest width the app draws head-to-head rows at
// (CompetitionDetailResponsive.compactWidthThreshold, DetailMatchesPane.swift:21). One day group (144 pt) at
// 3.95 px/pt, so the 16 pt score reads at 44 px cap height; when the finished day arrives the camera pulls back
// to 2.55 px/pt for both groups (278 pt), and the band cranes down to make room.
const HMP = { w: 395, h1: 144, h2: 278, p1: 3.95, p2: 2.55, r: 20, pull: [16.30, 0.40] };

defineShot({
  id: 'how', t0: HB.t0, t1: HB.t1,
  build(root) {
    const R = hbRings(root);
    const persp = h('div', 'persp hb-persp'); hbWideBox(root).appendChild(persp);
    const run = hbItem(persp, 'hrun', `<div class="hflip"><i class="hedge l"></i><i class="hedge r"></i>` +
      `<div class="hface front" style="border-radius:19px">${hRunFace()}</div>` +
      `<div class="hface back">${hMatchPane()}</div></div>`, ...HSZ.run);
    const lb = hbItem(persp, 'hlbi', hLeaderboard(), ...HSZ.lb);
    const league = hbItem(persp, 'hcci', hCompete('league', 'active', '8'), ...HSZ.cc);
    const custom = hbItem(persp, 'hcci', hCompete('custom', 'active', '1,239'), ...HSZ.cc);
    const reward = hbItem(persp, 'hnri', hReward(), ...HSZ.nr);
    const pending = hbItem(persp, 'hcci', hCompete('league', 'pending', '6'), ...HSZ.cc);
    // depth: ghost cards of other communities (grey bars only, part 1's ghost drawing) on the band between the
    // custom challenge and the reward, so the long whip (142 to 230) never crosses an empty frame
    const ghosts = [[160, 'fx'], [184, 'lb'], [208, 'ch']].map(([th, kind]) =>
      Object.assign(hbItem(persp, 'hgh', `<div class="ghost" style="inset:0;overflow:hidden">${ghostBody(kind)}</div>`, 600, kind === 'lb' ? 520 : 420), { theta: th }));
    Object.assign(lb, { theta: HB.ang.lb }); Object.assign(league, { theta: HB.ang.league }); Object.assign(custom, { theta: HB.ang.custom });
    Object.assign(reward, { theta: HB.ang.reward }); Object.assign(pending, { theta: HB.ang.pending });
    league.gx = custom.gx = true;      // round 2: the "Conquer." beat shows both half cards (hbPlace)
    reward.leave = [23.36, 0.24];      // round 2: NEXT REWARD fades out inside its 23.33 whip, gone by 23.60
    const L = {
      a: makeLineLeft(root, [['So', 13.30], ['we', 13.65], ['turn', 13.86]], 404, 160),
      b: makeLineLeft(root, [['real-world', 14.05, 1], ['movement', 14.67, 1]], 496, 160),
      s9: makeLine(root, [['into', 15.20], ['a', 15.44], ['game', 15.60, 'pill'], ['your', 15.90], ['people', 16.16], ['play', 16.51],
        ['together', 16.76], ['.', 16.76, 'p']], 135),
      s10: makeLineLeft(root, [['Give', 17.80], ['them', 17.91], ['a', 18.05], ['season', 18.18, 'pill'], ['.', 18.18, 'p']], 480, 160),
      s11: makeLine(root, [['Leagues', 19.02, 'pill'], ['.', 19.02, 'p'], ['Conquer.', 19.80], ['Custom challenges', 20.50, 'pill'], ['.', 20.50, 'p']], 135),
      s12: makeLine(root, [['Something', 21.93, 1], ['to', 22.46, 1], ['play', 22.56, 1], ['for,', 22.86, 1], ['every', 23.28], ['week.', 23.48]], 135),
    };
    const e3 = hEndBuild(root, persp);   // part 3 (shots/how-end.js)
    if (WIDE) for (const it of e3.items) it.wIn = HB_P3;   // wide: mounted at 24.04 mid-whip near alpha 39, so it fades in
    const q = (it, s) => $(s, it.el);
    return { R, run, lb, league, custom, reward, pending, items: [run, lb, league, custom, reward, pending, ...ghosts, ...e3.items], L, e3,
      flip: q(run, '.hflip'), edges: [...run.el.querySelectorAll('.hedge')], front: q(run, '.front'), back: q(run, '.back'), sc: q(run, '.sc'), mp: q(run, '.mp'),
      stats: q(run, '.sc__stats'), dist: q(run, '.hr-d'), time: q(run, '.hr-t'), pace: q(run, '.hr-pace'), route: q(run, '.sc__route path'),
      gLive: q(run, '.g-live'), gFin: q(run, '.g-fin'), homeSc: q(run, '.hm-h'),
      rows: [...lb.el.querySelectorAll('.row')], tsm: q(lb, '.tsm'),
      cActive: q(custom, '.cc__pill'), cJoined: q(custom, '.cc__glass'), cOld: q(custom, '.cc__cnt span'), cNew: q(custom, '.cc__cnt span + span'),
      nrPc: q(reward, '.nrc__pc'), nrMi: q(reward, '.nrc__mi b'), nrFill: q(reward, '.nrc__bar i'), jw: 0 };
  },
  draw(S, lt, t) {
    const k = hbZoom(t), phi = hbPhi(t);
    CAM.z = k; CAM.x = -phi * Math.PI / 180 * HB_R; CAM.y = hbDy(t);   // the grid follows the band at 0.3x
    const g = hbDrawRings(S.R, t, k, phi);
    HUD.idx = E.out(prog(t, HB.t0, 0.18)); HUD.lab = HUD.idx; HUD.how = prog(t, HB.t0, 0.18);
    drawRun(S, t);
    drawBoard(S, t);
    drawCompete(S, t);
    drawReward(S, t);
    for (const it of S.items) it.el.style.opacity = '';     // hEndPre sets its own; hbPlace multiplies in the edge gate
    if (WIDE) {   // close-up weight (H3_CAM: S15, S19), held at 1 from the 40.24 pull-back, so that part is the frame's own
      // the reward screen (38 to 40.24) is the frame's own: the band closes 37.60 to 38.00, before it
      HB.cam = t >= HB_WOPEN[1] ? 1 : E.inOut(prog(t, 37.60, 0.40));
      // in-out, not the push's own expo-out, so the outside dissolves over the push instead of in two frames
      for (const C of H3_CAM) HB.cam = Math.max(HB.cam, E.inOut(prog(t, ...C.in)) * (1 - E.inOut(prog(t, ...C.out))));
    }
    hEndPre(S, t, k);
    for (const it of S.items) hbPlace(it, g, phi, t);
    // wide mode: the band runs on past the frame line (hbWideBox). Outside it fades in after the dive (13.66 to 13.90)
    // and out with each close-up push (H3_CAM: S15) and before the reward screen (37.60 to 38.00), where the band is
    // not the subject; it stays at 0 until the 40.24 pull-back, where the box takes its hard frame clip (hbWideCut).
    if (WIDE) {
      hbWideCut(t);
      if (t < HB_WOPEN[1]) wideOut(E.inOut(prog(t, HB_WOPEN[0], 0.24)) * (1 - HB.cam));
    }
    CAM.z *= hEndCam(S, t);                                  // part 3 close-ups; the grid follows at z^0.3
    hEndPost(S, t);
    drawLine(S.L.a, t, 15.00); drawLine(S.L.b, t, 15.00);
    const tin = prog(t, HB.t0, 0.12);                       // type fades in after the join frame
    S.L.a.el.style.opacity *= tin; S.L.b.el.style.opacity *= tin;
    drawLine(S.L.s9, t, 17.22); drawLine(S.L.s10, t, 18.50); drawLine(S.L.s11, t, 21.52); drawLine(S.L.s12, t, HB_P3);
  },
});

// S8 and S9: the share card travels in on the band, counts its run, drops the stats, flips into the Matches pane.
// The card has an 18 px edge (flat fill), so the frame nearest edge-on still shows a solid card side.
function drawRun(S, t) {
  const it = S.run;
  it.theta = t < 13.60 ? 40 : lerp(40, HB.ang.run, E.out(prog(t, 13.60, 0.60)));
  it.hide = t < 13.60;                                        // off the band until it travels in (keeps the join frame clean)
  const fk = E.inOut(prog(t, ...HW.flip));
  const sk = fk;                                                // the box changes shape through the whole turn, no jump at edge-on
  // the pane: one day group close, then the pull-back as the finished day drops in above
  const r = E.inOut(prog(t, ...HMP.pull));
  const p = lerp(HMP.p1, HMP.p2, r), hpt = lerp(HMP.h1, HMP.h2, r);
  const mw = HMP.w * p, mh = hpt * p;
  it.W = lerp(HSZ.run[0], mw, sk); it.H = lerp(HSZ.run[1], mh, sk);
  it.s = 1 + 0.03 * E.inOut(prog(t, 15.50, 0.90)) * (1 - r);   // a slow push on the live row, released by the pull-back
  S.flip.style.transform = `rotateY(${(180 * fk).toFixed(3)}deg)`;
  // the edge exists only while the card turns, inset by the corner radius so it never shows past a rounded corner
  const turning = fk > 0 && fk < 1, ins = `${f2(lerp(19, HMP.r * p, fk))}px`;
  for (const e of S.edges) { e.style.display = turning ? 'block' : 'none'; e.style.top = ins; e.style.bottom = ins; }
  S.back.style.borderRadius = `${f2(HMP.r * p)}px`;
  S.sc.style.left = `${f2((it.W - HSZ.run[0]) / 2)}px`; S.sc.style.top = `${f2((it.H - HSZ.run[1]) / 2)}px`;
  S.mp.style.left = `${f2((it.W - mw) / 2)}px`; S.mp.style.top = `${f2((it.H - mh) / 2)}px`;
  S.mp.style.height = `${f2(hpt)}px`; S.mp.style.transform = `scale(${p.toFixed(4)})`;
  // the run: distance and time count together while the route draws; pace arrives at 14.20
  const c = E.out(prog(t, 13.95, 0.90));
  const d = `${(8.10 * c).toFixed(2)} km`, sec = Math.round(2624 * c);
  const tm = `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
  if (S.dist.textContent !== d) S.dist.textContent = d;
  if (S.time.textContent !== tm) S.time.textContent = tm;
  S.pace.style.opacity = E.out(prog(t, 14.20, 0.20));
  S.route.style.strokeDasharray = `${c.toFixed(4)} 1`;       // one progress for route, distance and time
  S.stats.style.opacity = 1 - E.inOut(prog(t, 14.95, 0.25));  // gone at 15.20: no km on screen at the flip
  // the match: the live home score climbs 5.4 to 5.7 (5.6, the lead, at about 15.82); the finished day drops in
  // above from 16.30 (history sits above today in the app), pushing the live day down to its place
  const hs = (Math.floor((5.4 + 0.3 * E.out(prog(t, 15.70, 0.60))) * 10 + 1e-6) / 10).toFixed(1);
  if (S.homeSc.textContent !== hs) S.homeSc.textContent = hs;
  // the two days move as one stack (the app inserts history from the top edge): no frame overlaps them
  S.gLive.style.transform = `translateY(${f2(lerp(12, 146, r))}px)`;
  S.gFin.style.transform = `translateY(${f2(12 - 134 * (1 - r))}px)`;
  S.gFin.style.opacity = clamp(r * 2);
}

// S10: rows drop in 90 ms apart, the first already arriving as the whip lands (17.28 to 17.50); the Time Scope section springs from the filter corner on "season".
function drawBoard(S, t) {
  S.rows.forEach((row, i) => {
    const k = E.out(prog(t, 17.28 + i * 0.09, 0.36));
    row.style.opacity = clamp(k * 1.6);
    row.style.transform = `translateY(${f2(i * S1_ROW_H - 24 * (1 - k))}px)`;
  });
  const s = spring(t - HW.tsm, 520, 34);
  S.tsm.style.opacity = E.out(prog(t, HW.tsm, 0.10));
  S.tsm.style.transform = `translateZ(40px) scale(${lerp(0.9, 1, s).toFixed(4)})`;
  S.tsm.style.visibility = t < HW.tsm ? 'hidden' : 'visible';
}

// S11: the member joins the custom challenge; Active makes room, Joined springs in, the count ticks up by one.
function drawCompete(S, t) {
  S.custom.s = 1 + 0.15 * E.inOut(prog(t, 20.52, 1.09));     // slow push while it holds, 1.00 to 1.15 (fix 2026-12-08)
  if (!S.jw) {   // Joined's width in pt, measured without layout (the shot may be hidden): text + check + gap + sides, then the 8 pt gap
    const ctx = document.createElement('canvas').getContext('2d');
    ctx.font = '600 12px -apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif';
    S.jw = ctx.measureText('Joined').width + 10 + 5 + 20 + 8;
  }
  const s = spring(t - HW.joined, 520, 34);
  S.cJoined.style.opacity = E.out(prog(t, HW.joined, 0.10));
  S.cJoined.style.transform = `scale(${lerp(0.8, 1, s).toFixed(4)})`;
  S.cActive.style.transform = `translateX(${f2(S.jw * (1 - clamp(s)))}px)`;
  const k = E.out(prog(t, HW.tick, 0.16));
  S.cOld.style.opacity = 1 - k; S.cOld.style.transform = `translateY(${f2(-5 * k)}px)`;
  S.cNew.style.opacity = k; S.cNew.style.transform = `translateY(${f2(5 * (1 - k))}px)`;
}

// S12: one progress value drives the bar, the percentage and the MI figure, as in S2.
function drawReward(S, t) {
  const mi = lerp(2.3, 3.3, E.out(prog(t, 22.10, 1.10))), p = mi / 3.7;
  const pct = `${Math.floor(Math.round(p * 1e4) / 100)}%`, ms = mi.toFixed(1);
  if (S.nrPc.textContent !== pct) S.nrPc.textContent = pct;
  if (S.nrMi.textContent !== ms) S.nrMi.textContent = ms;
  S.nrFill.style.transform = `translateX(${((p - 1) * 100).toFixed(3)}%)`;
}
