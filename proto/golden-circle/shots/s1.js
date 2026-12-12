// S1, 0.00 to 3.06. A member joins. The real iOS Leaderboard (testing-ios, light theme) on a tilted
// plane, laid out at phone width (393 pt) and scaled 1.3 about its top centre: entity scrub wheel (Individuals), level cards (Bronze selected, so the
// board shows Bronze members), ranking rows on the Movement Index board ("mi"). The cursor presses the
// app's capsule Join button at 2.02 and a "You" row springs in at rank 5, landing on "care" (2.26). Out: push x5 into
// its tint; S2 comes out of the tint (zoom-through).
// App sources: ios/SportInIo/Views/Explore/ (LeaderboardEntityWheel, ScrubWheel, LeaderboardTierCard,
// LeaderboardTierMarks, LeaderboardRowView, +Value, RankBadgeView), Utilities/RowSurface.swift,
// Utilities/ButtonStyles.swift (CapsulePrimaryButtonStyle), LeaderboardCommunityJoinSheet.swift.
const S1_JOIN = true;

// Bronze is the selected level, and a selected level filters the board, so every row is Bronze.
// [MI value, name bar width (pt), rank change: 1 up, -1 down]. Values descend; nobody is shown last.
const S1_ROWS = [
  [9.8, 112, 1], [9.5, 86, 1], [9.1, 128, -1], [8.8, 98, 1], [8.5, 120, -1], [8.2, 80, 1], [7.9, 106, -1],
];
const S1_YOU_MI = 8.7;
const S1_FLAGS = ['ro', 'fr', 'ca', 'us', 'es', 'ca', 'fr'];
const S1_SLOT = 4;          // the "You" row lands at index 4, rank 5
const S1_ROW_H = 78;        // 70 pt row (46 pt rank box + 12 pt padding top and bottom, LeaderboardRowView.swift:137) + 8 pt spacing
const S1_ROWS_TOP = 204;    // wheel 76, gap 8, level cards 110, gap 10
const S1_W = 393, S1_K = 1.3; // phone width in pt, and the card's scale about its top centre
const S1_GEO = { top: 140, ory: 983 }; // ory is in scaled units: the tilt pivots at the card's lower edge (716 pt x 1.3 ≈ 931) and below
// Word onsets measured from voice.mp3 (2026-12-08): care 2.26. The click cluster sits so the "You" row lands on it.
const S1_CLICK = 2.02, S1_YOU = 2.12, S1_RELEASE = 2.32;
const S1_DOCK_H = 80;       // the Join sheet's lower edge: the 48 pt capsule plus 16 pt padding, white (flat stand-in for its material)

// RankBadgeView: 32 x 46, corner 8, ink 4% fill, 2 pt ink 10% track, the progress drawn on the same
// path from top centre clockwise (TopStartRoundedRect) in the level's light mark (Bronze #A0622D).
const RK_PATH = 'M16 0H24A8 8 0 0 1 32 8V38A8 8 0 0 1 24 46H8A8 8 0 0 1 0 38V8A8 8 0 0 1 8 0Z';
const rkSvg = (p) => `<svg viewBox="0 0 32 46"><path class="rk__bg" d="${RK_PATH}"/><path class="rk__tr" d="${RK_PATH}"/>` +
  `<path class="rk__pg" d="${RK_PATH}" pathLength="1" stroke-dasharray="${p} 1"/></svg>`;
// chevron.up / chevron.down, 8 pt bold, success #187534 / danger #C0392B (drawn stand-ins for SF Symbols)
const chev = (d) => !d ? '' : `<svg class="chev ${d > 0 ? 'up' : 'dn'}" viewBox="-4 -3 8 6"><path d="${d > 0 ? 'M-3 1.6 0-1.4 3 1.6' : 'M-3-1.6 0 1.4 3-1.6'}"/></svg>`;
const CURSOR_SVG = '<svg viewBox="0 0 36 36" width="36" height="36"><path d="M4 2.5V29.5L10.6 23.4L14.9 33.2L19.6 31.1L15.4 21.6H24.6Z" fill="#0A1020" stroke="#FFFFFF" stroke-width="2" stroke-linejoin="round"/></svg>';
// plus.circle at 17 pt semibold (drawn stand-in for the SF Symbol)
const PLUS_CIRCLE = '<svg viewBox="0 0 20 20" width="20" height="20"><circle cx="10" cy="10" r="8.6" fill="none" stroke="#fff" stroke-width="1.7"/><path d="M10 5.6v8.8M5.6 10h8.8" stroke="#fff" stroke-width="1.7" stroke-linecap="round"/></svg>';

// ScrubWheel geometry: labels 17 pt medium, laid out at 0.82 of their width with a 48 pt gap.
const WHEEL = ['Individuals', 'Legends', 'Teams', 'Countries', 'Entrepreneurs', 'Referrals', 'Target', 'Medals'];
function wheelHTML(width) {
  const ctx = document.createElement('canvas').getContext('2d');
  ctx.font = '500 17px -apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif';
  const w = WHEEL.map((s) => Math.ceil(ctx.measureText(s).width));
  const c = [0]; for (let i = 1; i < w.length; i++) c.push(c[i - 1] + (w[i - 1] * 0.82) / 2 + 48 + (w[i] * 0.82) / 2);
  return WHEEL.map((s, i) => {
    const n = Math.min(i, 2.5);                                   // selected: index 0
    const op = Math.max(0, 1 - n * 0.7);
    if (op <= 0) return '';
    return `<span style="left:${width / 2 + c[i] - w[i] / 2}px;width:${w[i]}px;opacity:${op};transform:scale(${1 - n * 0.18});` +
      `filter:${n ? `blur(${Math.min(n * 1.2, 2)}px)` : 'none'}">${s}</span>`;
  }).join('');
}
// Knurled rail: a 6 pt repeat of a 2 pt bar at 32% and a 1 pt bar at 12% of the wheel ink (textPrimarySoft, ink 92%), 5 pt high.
const RAIL = '<svg class="rail" width="100%" height="5"><defs><pattern id="knurl" width="6" height="5" patternUnits="userSpaceOnUse">' +
  '<rect width="2" height="5" fill="rgba(17,19,26,.294)"/><rect x="3" width="1" height="5" fill="rgba(17,19,26,.11)"/></pattern></defs>' +
  '<rect width="100%" height="5" fill="url(#knurl)"/></svg>';

defineShot({
  id: 's1', t0: 0, t1: 3.06,
  build(el) {
    const push = h('div', 'push'); el.appendChild(push);
    const gl = ghostLayer(push, 1600, [
      { kind: 'lb', x: -150, y: 170, w: 640, h: 1000, s: 0.6, rx: 18, rz: -4 },
      { kind: 'lb', x: 1640, y: 300, w: 640, h: 1000, s: 0.6, rx: 18, rz: -4 }]);
    const persp = h('div', 'persp'); persp.style.perspective = '1600px'; const plane = h('div', 'plane'); persp.appendChild(plane); push.appendChild(persp);
    const card = h('div', 'card lb'); plane.appendChild(card);
    const tiers = ['Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond', 'Master'];
    card.innerHTML = `<div class="lb__clip">
        <div class="wh">${RAIL}<div class="wh__lbl">${wheelHTML(S1_W)}</div>${RAIL}</div>
        <div class="lb__tiers">${tiers.map((n, i) =>
          `<div class="tc${i === 0 ? ' on' : ''}" style="left:${16 + i * 110}px"><b>${n}</b><img src="assets/app/tier_${n.toLowerCase()}.png" alt="">` +
          `<span class="tc__n"><i class="gbar"></i>users</span></div>`).join('')}</div></div>`;
    // rows and the Join dock live inside the card's clip, so the card's lower edge cuts them (flat, no 3D)
    const clip = $('.lb__clip', card);
    const rowsEl = h('div', 'lb__rows'); rowsEl.style.top = `${S1_ROWS_TOP}px`; clip.appendChild(rowsEl);
    const rowHTML = (rank, mi, flag, name, dir, p) =>
      `<span class="rk">${rkSvg(p)}<span class="rk__in"><b class="rk__n">${rank}</b>${chev(dir)}</span></span>` +
      `<img class="av" src="assets/app/tier_bronze.png" alt="">` +
      `<span class="pi"><img class="flag" src="assets/app/flag_${flag}.png" alt="">${name}</span>` +
      `<span class="val"><b>${mi.toFixed(1)}</b><small>mi</small></span>`;
    const rows = S1_ROWS.map(([mi, nw, dir], i) => {
      const r = h('div', 'row', rowHTML(i + 1, mi, S1_FLAGS[i], `<i class="gbar nm" style="width:${nw}px"></i>`, dir, (0.94 - i * 0.05).toFixed(2)));
      rowsEl.appendChild(r);
      return { el: r, n: $('.rk__n', r), i };
    });
    const you = h('div', 'row you', rowHTML(S1_SLOT + 1, S1_YOU_MI, 'ro', '<span class="you-t">You</span>', 0, '0.58'));   // 0: no rank arrow, the member just joined
    you.style.transformOrigin = '45% 50%';
    rowsEl.appendChild(you);
    let join = null;
    let dock = null;
    if (S1_JOIN) {
      dock = h('div', 'jdock'); dock.style.height = `${S1_DOCK_H}px`; clip.appendChild(dock);
      join = h('div', 'join', `${PLUS_CIRCLE}<span>Join</span>`); dock.appendChild(join);
    }
    const L = makeLine(el, [['Every', 0.04], ['community', 0.42], ['starts', 1.00], ['with', 1.49], ['people', 1.67, 1], ['who', 2.07, 1], ['care.', 2.26, 1]], 135);
    const wash = h('div', 'wash'); el.appendChild(wash);
    const tap = h('div', 'tap', '<svg width="80" height="80" viewBox="-40 -40 80 80"><circle r="28" fill="none" stroke="#0751FB" stroke-width="1.5"/></svg>'); el.appendChild(tap);
    const cur = h('div', 'cursor', CURSOR_SVG); el.appendChild(cur);
    return { push, gl, plane, card, rows, you, dock, join, L, wash, tap, ring: $('circle', tap), cur };
  },
  draw(S, t) {
    // camera: card rises in, tilt eases 22 to 16 degrees over the shot, slow lateral drift
    const rise = 260 * (1 - E.out(prog(t, 0, 0.7)));
    const rx = lerp(22, 16, E.inOut(prog(t, 0, 2.66)));
    const dx = lerp(14, -14, prog(t, 0, 3.06));
    CAM.x = dx; CAM.y = -rise * 0.4;
    S.card.style.top = `${S1_GEO.top}px`;
    S.card.style.transformOrigin = `50% ${S1_GEO.ory}px`;
    // scale 1.3 about the top centre, inside the tilt (the tilt keeps its pivot at ory)
    S.card.style.transform = `translate(${dx}px, ${rise}px) rotateX(${rx}deg) rotateZ(-4deg) ` +
      `translateY(${-S1_GEO.ory}px) scale(${S1_K}) translateY(${S1_GEO.ory}px)`;
    drawGhosts(S.gl, t, rise);
    // wide mode: the ghosts' parts outside the frame box fade 2.46 to 2.66, so the push starts clipped (anim.js WIDE_OPEN)
    if (WIDE) wideOut(1 - E.inOut(prog(t, 2.46, 0.2)));

    // rows drop in from -24 px, one every 130 ms; after the join, rows below the slot move down one place
    const ys = spring(t - S1_YOU, 520, 28);
    for (const r of S.rows) {
      const k = E.out(prog(t, 0.35 + r.i * 0.13, 0.42));
      const down = r.i >= S1_SLOT ? ys * S1_ROW_H : 0;
      r.el.style.opacity = clamp(k * 1.6);
      r.el.style.transform = `translateY(${r.i * S1_ROW_H - 24 * (1 - k) + down}px)`;
      const rank = r.i + 1 + (r.i >= S1_SLOT && t >= S1_YOU ? 1 : 0);
      if (r.n.textContent !== String(rank)) r.n.textContent = rank;
    }
    // "You" springs in at the slot; after the spring it sits proud of the board at scale 1.04
    // fades in once the gap is half open (45 to 70 % of the spring), so it never sits see-through over the row below
    S.you.style.opacity = clamp((ys - 0.45) / 0.25);
    S.you.style.transform = `translateY(${S1_SLOT * S1_ROW_H}px) scale(${lerp(0.9, 1.04, ys)})`;
    if (S.join) {
      // CapsulePrimaryButtonStyle press: 0.97 on touch down (100 ms ease-out), no-bounce spring back
      // (response 0.3, damping 1.0) on release. Fades in with the board's last row, before the cursor.
      const down = E.out(prog(t, S1_CLICK, 0.1));
      const up = t < S1_RELEASE ? 0 : spring(t - S1_RELEASE, 438.6, 41.9);
      const din = E.out(prog(t, 1.15, 0.3));
      S.dock.style.opacity = din;
      S.dock.style.transform = `translateY(${16 * (1 - din)}px)`;
      S.join.style.transform = `scale(${1 - 0.03 * down * (1 - up)})`;
    }

    // push: x5 into the "You" row tint, eased in, then the tint fills the frame
    const pk = E.in(prog(t, 2.66, 0.4));
    S.push.style.transform = 'none';
    let px = 960, py = 540;
    if (pk > 0) { const r = stageRect(S.you); px = r.left + r.width / 2; py = r.top + r.height / 2; }
    S.push.style.transformOrigin = `${px}px ${py}px`;
    S.push.style.transform = pk > 0 ? `scale(${lerp(1, 5, pk)})` : 'none';
    S.wash.style.opacity = prog(t, 2.86, 0.18);

    // cursor: in at 1.30, travels 1.42 to 1.97, clicks the Join button at 2.02
    // the press lands right of the label, so the arrow never covers "Join"
    const target = stageRect(S.join || S.you);
    const tx = target.left + target.width * (S.join ? 0.64 : 0.5), ty = target.top + target.height / 2;
    const mk = E.inOut(prog(t, 1.42, 0.55));
    const cx = lerp(1480, tx, mk), cy = lerp(1010, ty, mk) + Math.sin(mk * Math.PI) * -40;
    const cs = track(t, [[S1_CLICK, 1], [S1_CLICK + 0.09, 0.86], [S1_CLICK + 0.18, 1]]);
    S.cur.style.opacity = prog(t, 1.30, 0.14) * (1 - prog(t, 2.56, 0.1));
    S.cur.style.transform = `translate(${cx - 4}px, ${cy - 3}px) scale(${cs})`;
    // tap ring: 1.5 px hairline growing from the click point, no soft pulse. On the blue Join capsule it is
    // white and stops at 40 px, so it stays inside the 48 pt button instead of reading as a stray arc.
    const tk = E.out(prog(t, S1_CLICK, 0.45));
    S.ring.setAttribute('r', (lerp(7, S.join ? 20 : 28, tk)).toFixed(2));
    S.ring.setAttribute('stroke', S.join ? '#FFFFFF' : '#0751FB');
    S.tap.style.opacity = t < S1_CLICK ? 0 : 1 - prog(t, 2.24, 0.28);
    S.tap.style.transform = `translate(${tx - 40}px, ${ty - 40}px)`;

    drawLine(S.L, t, 2.66);
  },
});
