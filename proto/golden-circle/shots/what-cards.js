// Part 4 (What, 41.01 to 53.00) card wrappers. No new faces: every card is a part 2 or part 3 builder
// (shots/how-cards.js, how-end-cards.js), re-scaled to its part 4 size and set to one still state.
// Units stay tagged data-unit by those builders, so the per-frame check can prove MI and km never meet.
// Sizes: px per pt (p) chosen so labels read at full frame (see the shot list's card-size note).

// One wrapper: a box at its rest centre; shots/what.js moves it radially. inner = the builder's HTML.
function wCard(layer, html, W, H, extra) {
  const el = h('div', 'wc ' + (extra || ''), html); layer.appendChild(el);
  Object.assign(el.style, { width: `${W}px`, height: `${H}px` });
  return el;
}
const wq = (el, s) => $(s, el), wqa = (el, s) => [...el.querySelectorAll(s)];

// Leaderboard (hLeaderboard): "Individuals | Legends", tier strip, rows from the top; the card edge cuts what
// does not fit. rowsShown: how many 78 pt row pitches fit before the cut.
function wLeaderboard(layer, W, rowsShown) {
  const p = W / 521.7, hpt = 204 + rowsShown * S1_ROW_H;
  const el = wCard(layer, hLeaderboard(), W, hpt * p, 'wlb');
  const app = wq(el, '.hlb .app');
  Object.assign(app.style, { transform: `scale(${p.toFixed(4)})`, height: `${hpt}px` });
  wq(el, '.hlb').style.borderRadius = `${f2(27.6 * p)}px`;
  wqa(el, '.row').forEach((r, i) => { r.style.transform = `translateY(${i * S1_ROW_H}px)`; r.style.opacity = 1; });
  return { el, W, H: hpt * p };
}

// Matches pane (h3MatchPane, S14 and S15's drawing): two day groups. fin: the second day finished (S15's end).
// oneDay (fix 2026-12-08): only the live day, as S14 and S15's close-up draw it (144 pt).
function wMatchPane(layer, W, fin, oneDay) {
  const p = W / 395, H = (oneDay ? 144 : 278) * p;
  const el = wCard(layer, `<div class="hcard wpane">${h3MatchPane()}</div>`, W, H);
  wq(el, '.wpane').style.borderRadius = `${f2(20 * p)}px`;
  wq(el, '.app').style.transform = `scale(${p.toFixed(4)})`;
  wq(el, '.p3-fin').style.transform = 'translateY(12px)';
  const live = wq(el, '.p3-live'); live.style.transform = `translateY(${oneDay ? 12 : 146}px)`; live.style.opacity = 1;
  if (oneDay) wq(el, '.p3-fin').style.display = 'none';
  const dhs = wqa(el, '.dhw .dh'); dhs[0].style.opacity = fin ? 0 : 1; dhs[1].style.opacity = fin ? 1 : 0;
  const hs = wq(el, '.p3-hs'); hs.textContent = fin ? '6.4' : '6.0';
  wq(el, '.app').style.height = `${H / p}px`;
  return { el, W, H, hs };
}

// NEXT REWARD card (hReward), S12's end state: 3.3 of 3.7 MI, 89 %.
function wReward(layer, W) {
  const p = W / 361, H = 118 * p;
  const el = wCard(layer, hReward(), W, H);
  const c = wq(el, '.hnr');
  c.style.setProperty('--r', `${f2(18 * p)}px`); c.style.setProperty('--ring', `${f2(1.5 * p)}px`);
  wq(el, '.nrc').style.transform = `scale(${p.toFixed(4)})`;
  const v = 3.3 / 3.7;
  wq(el, '.nrc__pc').textContent = `${Math.floor(Math.round(v * 1e4) / 100)}%`;
  wq(el, '.nrc__mi b').textContent = '3.3';
  wq(el, '.nrc__bar i').style.transform = `translateX(${((v - 1) * 100).toFixed(3)}%)`;
  return { el, W, H };
}

// League of Brands share card (h3Share): Scoreboard (fixture false, WINNER shown) or Fixture, cut at 240 pt.
function wShare(layer, W, fixture) {
  const p = W / LBS.w, H = LBS.cut * p;
  const el = wCard(layer, `<div class="hcard hfx3">${h3Share(fixture)}</div>`, W, H);
  wq(el, '.lbs').style.transform = `scale(${p.toFixed(4)})`;
  return { el, W, H };
}

// Compete card (hCompete). custom: the joined state of S11 ("Joined", 1.240); league: as built.
function wCompete(layer, W, kind) {
  const p = W / 343, H = 210 * p;
  const el = wCard(layer, hCompete(kind, 'active', kind === 'custom' ? '1,239' : '8'), W, H);
  wq(el, '.hcc').style.borderRadius = `${f2(14 * p)}px`;
  wq(el, '.cc').style.transform = `scale(${p.toFixed(4)})`;
  if (kind === 'custom') {
    const [o, n] = wqa(el, '.cc__cnt span');
    o.style.opacity = 0; n.style.opacity = 1;
  }
  return { el, W, H };
}

// Rewards hub (h3Rewards), S19's ready state before the claim dock: row 1 full blue ring and five pips,
// row 2 at 40 % with two pips, both partner tiles in. Row 2 is cut by the panel's foot.
// hpt: the panel's height in pt (the spec's 2:1 crop: the wheel, row 1, and the top of row 2 at the panel's foot).
function wRewards(layer, W, hpt = RW.h) {
  const p = W / RW.w, H = hpt * p;
  const el = wCard(layer, h3Rewards(), W, H);
  wq(el, '.hrw3').style.borderRadius = `${f2(10.77 * p)}px`;
  wq(el, '.rwp').style.transform = `scale(${p.toFixed(4)})`;
  const rows = wqa(el, '.rw');
  const a0 = wq(rows[0], '.rw__arc'), a1 = wq(rows[1], '.rw__arc');
  a0.setAttribute('stroke-dasharray', '1 1'); a0.style.stroke = '#0751FB';
  a1.setAttribute('stroke-dasharray', '0.4000 1');
  wqa(rows[0], '.pip i').forEach((i) => { i.style.opacity = 1; });
  wqa(rows[1], '.pip i').slice(0, 2).forEach((i) => { i.style.opacity = 1; });
  rows.forEach((r) => { wq(r, '.rw__tile').style.opacity = 1; });
  return { el, W, H };
}

// Run share card (hRunFace, S8's white face): the finished run; the route draws in shots/what.js.
function wRun(layer, W) {
  const p = W / 360, H = 640 * p;
  const el = wCard(layer, `<div class="hcard hrun wrun">${hRunFace()}</div>`, W, H);
  wq(el, '.wrun').style.borderRadius = `${f2(18 * p)}px`;
  wq(el, '.sc').style.transform = `scale(${p.toFixed(4)})`;
  wq(el, '.hr-d').textContent = '8.10 km';
  wq(el, '.hr-t').textContent = '43:44';
  return { el, W, H, route: wq(el, '.sc__route path') };
}
