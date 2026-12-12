// Part 3 (How, end, 24.04 to 41.01) card faces: light redraws of the real iOS app on branch testing-ios.
// Markup only; shots/how-end.js moves them. Units are tagged data-unit so the per-frame check can prove
// MI and km never share a frame. Every label below is cited to its Swift source in that file's header.

const YOUR_LOGO = '<img src="assets/your-logo.svg" alt="">';
// Light tier marks (LeaderboardTierMarks.swift:66-74): the rank stroke and the selected card use them.
const TIER_MARK = { bronze: '#A0622D', silver: '#737B87', gold: '#977200', platinum: '#24829C', diamond: '#5468E0' };

// S13: the main leaderboard at 682 pt (six level cards in one row: 16 + 6 x 100 + 5 x 10 + 16), 1.4 px/pt.
// Rows: [tier, flag, name bar pt, rank change, rank progress]. Before the tap no level is selected, so the
// board is mixed; after the Silver tap the app filters locally and re-ranks from 1
// (LeaderboardViewModel+DisplayState.swift:26-38).
const H3_ROWS_ALL = [['gold', 'ro', 112, 1, 0.94], ['platinum', 'fr', 86, 1, 0.89], ['bronze', 'ca', 128, -1, 0.84], ['diamond', 'us', 98, 1, 0.79]];
const H3_ROWS_SIL = [['silver', 'es', 94, 1, 0.92], ['silver', 'ro', 120, -1, 0.86], ['silver', 'us', 78, 1, 0.81], ['silver', 'fr', 108, 1, 0.76]];
const H3_LB = { w: 682, h: 470, p: 1.4 };
function h3Row([tier, flag, nw, dir, p], i, cls) {
  const rk = rkSvg(p.toFixed(2)).replace('class="rk__pg"', `class="rk__pg" style="stroke:${TIER_MARK[tier]}"`);
  return `<div class="row ${cls}"><span class="rk">${rk}<span class="rk__in"><b class="rk__n">${i + 1}</b>${chev(dir)}</span></span>` +
    `<img class="av" src="assets/app/tier_${tier}.png" alt="">` +
    `<span class="pi"><img class="flag" src="assets/app/flag_${flag}.png" alt=""><i class="gbar nm" style="width:${nw}px"></i></span>` +
    '<i class="gbar hval"></i></div>';
}
function h3Leaderboard() {
  const tiers = ['Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond', 'Master'];
  return `<div class="hcard hlb3"><div class="app" style="width:${H3_LB.w}px;height:${H3_LB.h}px;transform:scale(${H3_LB.p})">
      <div class="wh">${RAIL}<div class="wh__lbl">${wheelHTML(H3_LB.w)}</div>${RAIL}</div>
      <div class="lb__tiers">${tiers.map((n, i) => `<div class="tc tc3${i === 1 ? ' sil' : ''}" style="left:${16 + i * 110}px">` +
        `${i === 1 ? '<i class="tc__sel"></i>' : ''}<b>${n}</b><img src="assets/app/tier_${n.toLowerCase()}.png" alt="">` +
        '<span class="tc__n"><i class="gbar"></i>users</span></div>').join('')}</div>
      <div class="lb__rows">${H3_ROWS_ALL.map((r, i) => h3Row(r, i, 'r-all')).join('')}${H3_ROWS_SIL.map((r, i) => h3Row(r, i, 'r-sil')).join('')}</div>
    </div></div>`;
}

// S14, S15: the Matches pane (DetailMatchesPane.swift day header, DetailVersusMatchRow.swift row; S9's drawing).
// The row draws no unit beside the score (DetailVersusMatchRow.swift:104-130), so neither does this.
function h3Side(mark, flag, trailing) {
  const logo = `<span class="vr__logo">${mark}<img src="assets/app/flag_${flag}.png" alt=""></span>`;
  const info = '<span class="vr__info"><i class="gbar vr__nm"></i><i class="gbar vr__st"></i></span>';
  return `<span class="vr__side ${trailing ? 'a' : 'h'}">${trailing ? info + logo : logo + info}</span>`;
}
const h3Head = (live, n) => `<div class="dh ${live ? 'today' : 'past'}"><i class="dh__d"></i><span class="dh__n">${n}</span><span class="dh__sp"></span>` +
  `<span class="mchip ${live ? 'live' : 'fin'}">${live ? 'LIVE' : 'FINISHED'}</span>${HSYM.chevUp}</div>`;
function h3MatchPane() {
  const fin = `<div class="mpg p3-fin">${h3Head(false, 1)}<div class="vr">${h3Side(MARK_E, 'es', false)}` +
    `<span class="vr__sc" data-unit="mi"><b>5.2</b><span>-</span><b>5.7</b></span>${h3Side(MARK_A, 'fr', true)}</div></div>`;
  const live = `<div class="mpg p3-live"><div class="dhw">${h3Head(true, 2)}${h3Head(false, 2)}</div><div class="vr">` +
    `${h3Side(`<span class="yl">${YOUR_LOGO}</span>`, 'ro', false)}` +
    `<span class="vr__sc" data-unit="mi"><b class="p3-hs">6.0</b><span>-</span><b>6.1</b></span>${h3Side(MARK_D, 'ca', true)}</div></div>`;
  return `<div class="app mp p3mp">${fin}${live}</div>`;
}

// S16, S17: the League of Brands match share card (Views/Share/LeagueBrandMatchShareCardView.swift), 360 pt
// wide, cut at 240 pt: just under "WINNER" (ends 233 pt), above the Movement Index box (starts 249 pt, its
// "MOVEMENT INDEX · TOTAL STEPS" text at 262 pt) and, on the Fixture layout, above the kickoff box (263 pt).
const LBS = { w: 360, cut: 240, p: 2.5 };
function h3Team(fixture, home) {
  const side = fixture ? 66 : 52, top = fixture ? 118 : 111;
  const mark = home ? YOUR_LOGO : MARK_D, flag = home ? 'ro' : 'ca';
  const nameTop = top + side + 11 + 12;
  return `<div class="lbs__team ${home ? 'h' : 'a'}">
      <span class="lbs__crest${home ? ' you' : ''}" style="top:${top}px;width:${side}px;height:${side}px;margin-left:${-side / 2}px">${mark}</span>
      <img class="lbs__flag" src="assets/app/flag_${flag}.png" alt="" style="top:${top + side - 11}px">
      <i class="gbar lbs__nm" style="top:${nameTop + 3.5}px"></i><i class="gbar lbs__meta" style="top:${nameTop + 19 + 3.25}px"></i>
      ${!fixture && home ? `<b class="lbs__win" style="top:${nameTop + 19 + 13 + 5}px">WINNER</b>` : ''}</div>`;
}
function h3Share(fixture) {
  const mid = fixture ? '<div class="lbs__dp"><i></i></div>' : '<div class="lbs__st">FINISHED</div>';
  const centre = fixture ? '<b class="lbs__vs">VS</b>'
    : '<div class="lbs__sc" data-unit="mi"><b class="h">6.4</b><small>MI</small><span>:</span><b class="a">6.1</b><small>MI</small></div>';
  return `<div class="app lbs" style="width:${LBS.w}px;height:${LBS.cut}px;transform:scale(${LBS.p})">
      <img class="lbs__s" src="assets/sportin-mark.svg" alt=""><img class="lbs__wm" src="assets/sportin-wordmark-black.svg" alt="">
      <div class="lbs__lg">LEAGUE OF BRANDS</div>${mid}
      ${h3Team(fixture, true)}${h3Team(fixture, false)}<div class="lbs__mid${fixture ? ' fx' : ''}">${centre}</div></div>`;
}

// S18, S19: the Rewards hub (RewardsHubView.swift): the "Rewards | Target" scrub wheel (RewardsWheel.swift:49),
// then RewardRowView rows. Row: padding 13, spacing 13, 64 pt leading slot (photo, corner 12), copy column
// (title 14 bold, line 12, line 3 = pips 10 pt, spacing 6), 37 pt partner tile (corner 6), min height 90,
// corner 18, 2 pt ink 6% stroke, 2 pt perimeter progress arc inset 1 (corner 17) from the top centre, clockwise.
// Title is the offer's own fallback copy: "Free reward" or "N% off" (RewardPresentation.swift:170-172).
const RW = { w: 385, h: 250, p: 2.6, rowW: 361, rowH: 90, listTop: 80 };
function rwWheel(width) {
  const ctx = document.createElement('canvas').getContext('2d');
  ctx.font = '500 17px -apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif';
  const opts = ['Rewards', 'Target'], w = opts.map((s) => Math.ceil(ctx.measureText(s).width));
  const c1 = (w[0] * 0.82) / 2 + 48 + (w[1] * 0.82) / 2;
  return opts.map((s, i) => `<span style="left:${width / 2 + (i ? c1 : 0) - w[i] / 2}px;width:${w[i]}px;opacity:${i ? 0.3 : 1};` +
    `transform:scale(${i ? 0.82 : 1});filter:${i ? 'blur(1.2px)' : 'none'}">${s}</span>`).join('');
}
function rwRingPath() {   // PerimeterRingShape.swift: top centre, clockwise, on the row inset by 1 pt
  const w = RW.rowW - 2, h = RW.rowH - 2, r = 17, cx = w / 2;
  return `M${cx} 0H${w - r}A${r} ${r} 0 0 1 ${w} ${r}V${h - r}A${r} ${r} 0 0 1 ${w - r} ${h}H${r}A${r} ${r} 0 0 1 0 ${h - r}V${r}A${r} ${r} 0 0 1 ${r} 0Z`;
}
function rwRow(title, art, need, filled, mark, top) {
  const pips = Array.from({ length: need }, (_, i) => `<i class="pip${i < filled ? ' on' : ''}"><i></i></i>`).join('');
  return `<div class="rw" style="top:${top}px"><svg class="rw__ring" viewBox="0 0 ${RW.rowW - 2} ${RW.rowH - 2}">` +
    `<path class="rw__arc" d="${rwRingPath()}" pathLength="1" stroke-dasharray="0 1"/></svg>` +
    `<span class="rw__lead">${art ? `<img src="${art}" alt="">` : ''}</span>` +
    `<span class="rw__copy"><b>${title}</b><i class="gbar rw__line"></i><span class="rw__pips">${pips}</span></span>` +
    `<span class="rw__sp"></span><span class="rw__tile"><img src="assets/${mark}" alt=""></span></div>`;
}
function h3Rewards() {
  return `<div class="hcard hrw3"><div class="app rwp" style="width:${RW.w}px;height:${RW.h}px;transform:scale(${RW.p})">
      <div class="wh">${RAIL}<div class="wh__lbl">${rwWheel(RW.w)}</div>${RAIL}</div>
      <div class="rw__view"><div class="rw__list">${rwRow('Free reward', '../media/rewards/cheesecake.png', 5, 3, 'sponsor-mark.svg', 4)}` +
        `${rwRow('20% off', '', 5, 2, 'shop-mark.svg', 104)}</div></div>
      <div class="rw__dock"><span class="rw__cta">Get my code</span></div></div></div>`;
}
