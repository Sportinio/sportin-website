// Part 2 (How) card faces, light redraws of the real iOS app (testing-ios). Markup only; shots/how.js moves them.
// Units are tagged data-unit="km" or "mi" so the check can prove the two never share a frame.

// Two more neutral team marks for the second match row (same 46 pt tile as part 1's marks).
const MARK_D = '<svg viewBox="0 0 46 46"><rect width="46" height="46" fill="#F2F4F8"/><rect x="12" y="12" width="22" height="22" rx="3" fill="#5A2E0E"/><rect x="19" y="19" width="8" height="8" fill="#F2F4F8"/></svg>';
const MARK_E = '<svg viewBox="0 0 46 46"><rect width="46" height="46" fill="#F2F4F8"/><path d="M11 14h24v5H11zM11 21h24v5H11zM11 28h24v5H11z" fill="#2B3A55"/></svg>';
// SF Symbol stand-ins: chevron.up 11 pt, checkmark and clock 10 pt bold, rosette 20 pt.
const HSYM = {
  // fix round 2026-12-08: the League card's team-count icon. The app draws SF Symbol person.3
  // (CompeteCardStrip.swift:97); a people glyph is off-brand here, so a neutral shield outline stands in.
  shield: '<svg viewBox="0 0 16 16"><path d="M8 1.6 13.4 3.6v4.1c0 3.2-2.3 5.5-5.4 6.7-3.1-1.2-5.4-3.5-5.4-6.7V3.6z" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg>',
  chevUp: '<svg class="dh__chev" viewBox="0 0 11 7"><path d="M1 6 5.5 1.5 10 6"/></svg>',
  check: '<svg viewBox="0 0 10 10"><path d="M1.6 5.4 4 7.8 8.6 2.4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  clock: '<svg viewBox="0 0 10 10"><circle cx="5" cy="5" r="4" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M5 2.8V5l1.6 1" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
  rosette: '<svg viewBox="0 0 20 20"><circle cx="10" cy="7.6" r="5.6" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M6.6 12.2 5.2 18.4 10 16.2l4.8 2.2-1.4-6.2" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>',
};

// S8 front: ShareCardTemplate9 (Views/Share/ShareCardTemplate9.swift), white, no photo, template layout.
function hRunFace() {
  return `<div class="app sc">
      <div class="sc__stats">
        <div class="sc__it"><b>DISTANCE</b><span data-unit="km" class="hr-d">0.00 km</span></div>
        <div class="sc__it hr-pace"><b>PACE</b><span data-unit="km">5:24 /km</span></div>
        <div class="sc__it"><b>TIME</b><span class="hr-t">00:00</span></div>
      </div>
      <svg class="sc__route" viewBox="0 0 220 220"><path d="${S4_ROUTE}" pathLength="1"/></svg>
      <img class="sc__logo" src="assets/sportin-mark.svg" alt="">
    </div>`;
}

// S9 back: one day group of the Matches pane, head-to-head layout. Day header (DetailMatchesPane.swift:397-446)
// with the status pill on its right (415-419, 988-1029), then LeagueMatchVersusRow (DetailVersusMatchRow.swift).
function hDayGroup(live, home, away, hs, as) {
  const side = (mark, flag, trailing) => {
    const logo = `<span class="vr__logo">${mark}<img src="assets/app/flag_${flag}.png" alt=""></span>`;
    const info = `<span class="vr__info"><i class="gbar vr__nm"></i><i class="gbar vr__st"></i></span>`;
    return `<span class="vr__side ${trailing ? 'a' : 'h'}">${trailing ? info + logo : logo + info}</span>`;
  };
  return `<div class="mpg ${live ? 'g-live' : 'g-fin'}">
      <div class="dh ${live ? 'today' : 'past'}"><i class="dh__d"></i><span class="dh__n">1</span><span class="dh__sp"></span>
        <span class="mchip ${live ? 'live' : 'fin'}">${live ? 'LIVE' : 'FINISHED'}</span>${HSYM.chevUp}</div>
      <div class="vr">${side(home[0], home[1], false)}
        <span class="vr__sc" data-unit="mi"><b class="${live ? 'hm-h' : ''}">${hs}</b><span>-</span><b>${as}</b></span>
        ${side(away[0], away[1], true)}</div>
    </div>`;
}
function hMatchPane() {
  return `<div class="app mp">${hDayGroup(false, [MARK_E, 'es'], [MARK_A, 'fr'], '6.1', '5.8')}${hDayGroup(true, [MARK_H, 'ro'], [MARK_D, 'ca'], '5.4', '5.5')}</div>`;
}

// S10: the S1 leaderboard (Views/Explore/), values drawn as grey bars, and the Time Scope section of the Quick
// Filters menu (Views/Explore/LeaderboardQuickFilterMenu.swift:203-204, "Time Scope", "This Season", rosette).
const HLB_ROWS = [[112, 1], [86, 1], [128, -1], [98, 1]];
function hLeaderboard() {
  const tiers = ['Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond', 'Master'];
  const rows = HLB_ROWS.map(([nw, dir], i) => `<div class="row">
      <span class="rk">${rkSvg((0.94 - i * 0.05).toFixed(2))}<span class="rk__in"><b class="rk__n">${i + 1}</b>${chev(dir)}</span></span>
      <img class="av" src="assets/app/tier_bronze.png" alt="">
      <span class="pi"><img class="flag" src="assets/app/flag_${S1_FLAGS[i]}.png" alt=""><i class="gbar nm" style="width:${nw}px"></i></span>
      <i class="gbar hval"></i></div>`).join('');
  return `<div class="hcard hlb"><div class="app">
      <div class="wh">${RAIL}<div class="wh__lbl">${wheelHTML(521.7)}</div>${RAIL}</div>
      <div class="lb__tiers">${tiers.map((n, i) => `<div class="tc${i === 0 ? ' on' : ''}" style="left:${16 + i * 110}px"><b>${n}</b>` +
        `<img src="assets/app/tier_${n.toLowerCase()}.png" alt=""><span class="tc__n"><i class="gbar"></i>users</span></div>`).join('')}</div>
      <div class="lb__rows">${rows}</div></div></div>
    <div class="tsm"><div class="app"><div class="tsm__hd">Time Scope</div>
      <div class="tsm__row"><span class="tsm__txt"><b>This Season</b><i class="gbar"></i></span>${HSYM.rosette}</div></div></div>`;
}

// S11, S12: the Compete card (Views/Competitions/CompeteCard/). Competition kind: three strip boxes (calendar,
// clock, team count; CompeteCardStrip.swift:92-99), no target. The people and team glyphs are left out.
// Logo: the creator's community; SportIn creates the leagues, so the real SportIn mark on the neutral tile.
function hCompete(kind, status, count) {
  const pill = status === 'pending' ? `<span class="cc__pill pend">${HSYM.clock}Pending</span>` : '<span class="cc__pill"><i></i>Active</span>';
  const logo = kind === 'league' ? '<img src="assets/sportin-mark.svg" alt="">' : MARK_C;
  const body = kind === 'league'
    ? '<div class="cc__text"><i class="gbar cc__tb" style="width:236px"></i><i class="gbar cc__tb" style="width:150px"></i></div>'
    : '<div class="cc__text"><div class="cc__title" data-unit="km">Run 10,000 km together this month</div><i class="gbar cc__desc"></i></div>';
  // fix round 2026-12-08 (founder pick D): the custom count reads 1,239 ticking to 1,240, with a comma
  const cnt = `<span class="cc__box">${kind === 'league' ? HSYM.shield : ''}<b class="cc__cnt"><span>${count}</span>${kind === 'custom' ? '<span>1,240</span>' : ''}</b></span>`;
  const strip = kind === 'league'
    ? `<div class="cc__strip c3"><span class="cc__box">${SYM.calendar}<i class="gbar" style="width:40px"></i></span><span class="cc__box">${SYM.clock}<b>30 days</b></span>${cnt}</div>`
    : `<div class="cc__strip"><span class="cc__box">${SYM.calendar}<i class="gbar" style="width:40px"></i></span><span class="cc__box">${SYM.clock}<b>30 days</b></span>${cnt}` +
      `<span class="cc__box" data-unit="km">${SYM.target}<b class="fit">10,000<small>km</small></b></span></div>`;
  const joined = kind === 'custom' ? `<span class="cc__glass">${HSYM.check}Joined</span>` : '';
  return `<div class="hcard hcc"><div class="app cc">
      <div class="cc__top"><span class="cc__logo">${logo}</span><span class="cc__pills">${pill}${joined}</span></div>
      ${body}${strip}</div></div>`;
}

// S12: the Next reward card (Views/Rewards/Milestones/NextRewardHeroCard.swift), S2's drawing at 2.2. Title stays a bar.
function hReward() {
  return `<div class="card nr hnr"><div class="app nrc">
      <div class="nrc__top"><span class="nrc__tile">${STAR}</span><span class="nrc__lbl"><b>NEXT REWARD</b><i class="gbar"></i></span>
        <span class="nrc__pc num">62%</span></div>
      <div class="nrc__mi" data-unit="mi"><b class="num">2.3</b><span>/</span><b class="num">3.7 MI</b></div>
      <div class="nrc__bar"><i></i></div></div></div>`;
}
