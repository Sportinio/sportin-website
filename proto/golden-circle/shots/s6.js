// S5 out (iris), S6 and S7, 9.94 to 13.27. One shot, because the ring is one object all the way through.
// Iris 9.94 to 10.30: the blue frame closes to a ring (outer 520 px, 40 px band) centred (960, 450) with a
// 30° gap at 1:30. S6 10.30 to 12.12: the ring is made of members; the last piece (S1's Bronze member) is
// dragged in and snaps on "part". S7 12.12 to 13.27: the ring fills to the Why disc, How and What rings draw.
// Shapes are filled SVG paths (even-odd annulus sectors), so seams are real gaps and the fill has no pinhole.
// Word onsets measured from assets/voice.mp3 (energy envelope; 5 ms steps for every, part, to, play; 20 ms for
// deserves and a): every 10.07, member 10.30 (est., no gap before it), deserves 10.84, a 11.34 (est., runs on
// from deserves), part 11.475 (p burst), to 11.75, play 11.89. Badges start on member: at 10.07 the iris is still closing.
const R6 = {
  cx: 960, cy: 450,                // ring centre
  R: 260, r: 220, mid: 240,        // outer, inner, centre line (px)
  gap: 45,                         // gap centre angle, clockwise from 12 o'clock (1:30)
  iris: [9.94, 0.32],              // outer edge closes to 520 px, in-out (slow first frames: seamless join)
  hole: [10.04, 0.26],             // then the centre hollows, in-out
  gapOpen: [10.10, 0.14],    // the gap opens late, in the thinning band; open by 10.24, when the seams take over
  seamOpen: [10.24, 0.2], seamClose: [11.56, 0.32], seamW: 4,
  badge0: 10.30, badgeStep: 0.06,  // first pop on "member", clockwise from the gap
  pieceIn: [10.56, 0.5], loose: [1500, 450], pieceRot: 22,
  curIn: [10.74, 0.28], press: 11.02, drag0: 11.08, seat: 11.50, curOut: [11.62, 0.38],
  out: 12.12,
};
// Spring k 600, c 30 (overshoot 8.8 %, so 22° of residual rotation overshoots 1.9°). Release so that the
// first crossing lands exactly on R6.seat, the first frame (f345) at or after the "part" burst (11.475).
R6.cross = (() => { let a = 0.05, b = 0.25; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; (spring(m, 600, 30) >= 1 ? (b = m) : (a = m)); } return b; })();
R6.rel = R6.seat - R6.cross;
const S7C = { cx: 960, cy: 540, scale: 150 / 260, how: 310, what: 470 };
const TIERS6 = ['silver', 'gold', 'bronze', 'platinum', 'master', 'silver', 'diamond', 'gold', 'bronze', 'platinum', 'silver'];

const pt = (a, r, cx = R6.cx, cy = R6.cy) => { const q = a * Math.PI / 180; return [cx + r * Math.sin(q), cy - r * Math.cos(q)]; };
const f2 = (v) => v.toFixed(2);
// Annulus sector from angle a1 to a2 (clockwise, degrees), outer R, inner r. Full ring when the span is 360.
function sector(a1, a2, R, r) {
  const span = a2 - a1;
  if (span >= 359.99) {
    const c = (rr) => `M${f2(R6.cx - rr)} ${R6.cy}A${f2(rr)} ${f2(rr)} 0 1 1 ${f2(R6.cx + rr)} ${R6.cy}A${f2(rr)} ${f2(rr)} 0 1 1 ${f2(R6.cx - rr)} ${R6.cy}Z`;
    return c(R) + (r > 0.05 ? c(r) : '');
  }
  const lg = span > 180 ? 1 : 0;
  const [o1x, o1y] = pt(a1, R), [o2x, o2y] = pt(a2, R);
  let d = `M${f2(o1x)} ${f2(o1y)}A${f2(R)} ${f2(R)} 0 ${lg} 1 ${f2(o2x)} ${f2(o2y)}`;
  if (r > 0.05) { const [i2x, i2y] = pt(a2, r), [i1x, i1y] = pt(a1, r); d += `L${f2(i2x)} ${f2(i2y)}A${f2(r)} ${f2(r)} 0 ${lg} 0 ${f2(i1x)} ${f2(i1y)}Z`; }
  else d += `L${R6.cx} ${R6.cy}Z`;
  return d;
}
// Open arc path along a circle (for the hairline rings), clockwise from a1 to a2.
function arcPath(cx, cy, r, a1, a2) {
  const p = (a) => pt(a, r, cx, cy), m = (a1 + a2) / 2;
  const [x1, y1] = p(a1), [xm, ym] = p(m), [x2, y2] = p(a2);
  return `M${f2(x1)} ${f2(y1)}A${r} ${r} 0 0 1 ${f2(xm)} ${f2(ym)}A${r} ${r} 0 0 1 ${f2(x2)} ${f2(y2)}`;
}
const NS = 'http://www.w3.org/2000/svg';
const sv = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };

defineShot({
  id: 's6', t0: 9.94, t1: 13.27, hud: { mark: true, index: true, label: false },   // the How band shot takes over at 13.27
  build(el) {
    // Headline sits under the ring layer, so the closing iris uncovers it.
    const L = makeLine(el, [['We', 9.25], ['believe', 9.53], ['every', 10.07], ['member', 10.30], ['deserves', 10.84],
      ['a', 11.34, 1], ['part', 11.475, 1], ['to', 11.75, 1], ['play.', 11.89, 1]], 837);
    L.el.classList.add('hl--s6');

    const svg = sv('svg', { class: 'ringsvg', width: 1920, height: 1080, viewBox: '0 0 1920 1080' }); el.appendChild(svg);
    // S7 hairline rings, drawn under the disc.
    const hairs = [['How', S7C.how, 12.30, 12.30], ['What', S7C.what, 12.38, 12.38]].map(([name, r, at, lab]) => {
      const label = h('div', 's7lab', name); label.style.top = `${S7C.cy - r}px`; el.appendChild(label);
      return { name, r, at, lab, label, half: 0, path: sv('path', { fill: 'none', stroke: '#C9CFDA', 'stroke-width': 2, pathLength: 1 }, svg) };
    });
    const howBlue = sv('path', { fill: 'none', stroke: '#0751FB', 'stroke-width': 2, pathLength: 1 }, svg);
    const ring = sv('g', {}, svg);
    const body = sv('path', { fill: '#0751FB', 'fill-rule': 'evenodd' }, ring);
    const segs = TIERS6.map(() => sv('path', { fill: '#0751FB' }, ring));
    const badges = TIERS6.map((tier, i) => {
      const a = R6.gap + 30 + 30 * i;       // segment centres 75, 105, ... 375, clockwise from the gap
      const [x, y] = pt(a, R6.mid);
      const im = sv('image', { href: `assets/app/tier_${tier}.png`, width: 52, height: 52, x: -26, y: -26 }, ring);
      return { im, x, y, at: R6.badge0 + R6.badgeStep * i };
    });
    const piece = sv('g', {}, ring);
    const pieceArc = sv('path', { fill: '#0751FB' }, piece);
    const T = pt(R6.gap, R6.mid);
    sv('image', { href: 'assets/app/tier_bronze.png', width: 52, height: 52, x: f2(T[0] - 26), y: f2(T[1] - 26) }, piece);

    // "We believe" from S5, over the blue, shrinking into the ring.
    const wb = h('div', 's6wb'); const wt = h('div', 's5__t'); wb.appendChild(wt);
    ['We', 'believe'].forEach((w) => wt.appendChild(h('span', '', w))); el.appendChild(wb);
    const why = h('div', 's7why', 'Why'); el.appendChild(why);
    const cur = h('div', 'cursor', CURSOR_SVG); el.appendChild(cur);
    return { L, svg, ring, body, segs, badges, piece, pieceArc, T, wb, why, cur, hairs, howBlue };
  },
  draw(S, lt, t) {
    // ---- iris: outer edge closes, then the centre hollows and the gap opens ----
    const ki = E.inOut(prog(t, ...R6.iris));
    const R = lerp(1180, R6.R, ki);
    const r = R6.r * E.inOut(prog(t, ...R6.hole));
    const g = 30 * E.inOut(prog(t, ...R6.gapOpen));
    HUD.op = clamp((770 - R) / 150);             // mark and index fade in only once the blue is well clear of them

    S.wb.style.opacity = 1 - E.inOut(prog(t, 9.94, 0.18));
    S.wb.style.transform = `scale(${lerp(1, 0.6, E.inOut(prog(t, 9.94, 0.3)))})`;
    S.wb.style.display = t < 10.16 ? 'flex' : 'none';

    // ---- seams (S6): real gaps, width from t ----
    const sw = R6.seamW * E.inOut(prog(t, ...R6.seamOpen)) * (1 - E.inOut(prog(t, ...R6.seamClose)));
    const d = (sw / 2) / R6.mid * 180 / Math.PI;  // half a seam, in degrees at the centre line

    // ---- the loose piece: slides in, is dragged, springs into the gap ----
    const kin = E.out(prog(t, ...R6.pieceIn));
    const loose = [lerp(2200, R6.loose[0], kin), R6.loose[1]];
    const pre = pt(R6.gap, R6.mid + 34);          // where the drag lets go: 34 px outside the gap
    const kd = E.inOut(prog(t, R6.drag0, R6.rel - R6.drag0));
    let px = lerp(loose[0], pre[0], kd), py = lerp(loose[1], pre[1], kd), rot = R6.pieceRot;
    if (t >= R6.rel) { const s = spring(t - R6.rel, 600, 30); px = lerp(pre[0], S.T[0], s); py = lerp(pre[1], S.T[1], s); rot = R6.pieceRot * (1 - s); }
    const seated = t >= R6.seat;
    const whole = seated && sw < 0.05;            // one solid ring once the seams have closed, so no cracks
    S.piece.setAttribute('transform', `translate(${f2(px)} ${f2(py)}) rotate(${rot.toFixed(3)}) translate(${f2(-S.T[0])} ${f2(-S.T[1])})`);
    S.piece.style.display = t >= R6.pieceIn[0] ? 'inline' : 'none';
    S.piece.style.filter = t < R6.seat ? 'drop-shadow(0 2px 8px rgba(10,16,32,0.06))' : 'none';
    S.pieceArc.setAttribute('d', sector(R6.gap - 15 + d, R6.gap + 15 - d, R6.R, R6.r));
    S.pieceArc.style.display = whole ? 'none' : 'inline';

    // ---- S7: fill to a disc, scale 520 to 300 px, move to (960, 540) ----
    const kf = E.inOut(prog(t, R6.out, 0.26));
    const km = E.inOut(prog(t, R6.out, 0.5));
    const rr = t >= R6.out ? R6.r * (1 - kf) : r;
    const sc = lerp(1, S7C.scale, km), ox = lerp(R6.cx, S7C.cx, km), oy = lerp(R6.cy, S7C.cy, km);
    S.ring.setAttribute('transform', km > 0 ? `translate(${f2(ox)} ${f2(oy)}) scale(${sc.toFixed(4)}) translate(${-R6.cx} ${-R6.cy})` : '');

    if (sw >= 0.05) {
      // segments mode: 11 members with seams, the gap (and the piece) at 30 to 60
      S.body.setAttribute('d', '');
      S.segs.forEach((p, i) => { const a = R6.gap + 15 + 30 * i; p.setAttribute('d', sector(a + d, a + 30 - d, R, r)); p.style.display = 'inline'; });
    } else {
      S.segs.forEach((p) => { p.style.display = 'none'; });
      const gg = whole ? 0 : g;
      S.body.setAttribute('d', gg < 0.01 ? sector(0, 360, R, rr) : sector(R6.gap + gg / 2, R6.gap - gg / 2 + 360, R, rr));
    }

    // ---- badges: pop clockwise on "member", fade with the type in S7 ----
    const fadeOut = 1 - E.out(prog(t, R6.out, 0.18));
    for (const b of S.badges) {
      const s = spring(t - b.at, 520, 28);
      b.im.setAttribute('transform', `translate(${f2(b.x)} ${f2(b.y)}) scale(${lerp(0.6, 1, s).toFixed(4)})`);
      b.im.setAttribute('opacity', (E.out(prog(t, b.at, 0.08)) * fadeOut).toFixed(3));
    }
    S.piece.lastChild.setAttribute('opacity', fadeOut.toFixed(3));   // its badge; the arc is part of the ring by then

    // ---- cursor: in from the bottom right, grabs, drags, lets go, leaves ----
    const grab = [12, 14];                        // arrow tip relative to the piece centre
    const kc = E.inOut(prog(t, ...R6.curIn));
    let cx = lerp(1990, R6.loose[0] + grab[0], kc), cy = lerp(1130, R6.loose[1] + grab[1], kc) + Math.sin(kc * Math.PI) * 30;
    if (t >= R6.drag0) {
      const kd2 = E.inOut(prog(t, R6.drag0, R6.rel - R6.drag0));
      cx = lerp(R6.loose[0], pre[0], kd2) + grab[0]; cy = lerp(R6.loose[1], pre[1], kd2) + grab[1];
    }
    const ko = E.inOut(prog(t, ...R6.curOut));
    cx = lerp(cx, 2000, ko); cy = lerp(cy, 1150, ko);
    const cs = track(t, [[R6.press, 1], [R6.press + 0.09, 0.86], [R6.rel, 0.86], [R6.rel + 0.09, 1]]);
    S.cur.style.opacity = prog(t, R6.curIn[0], 0.1);
    S.cur.style.display = t >= R6.curIn[0] && t < R6.curOut[0] + R6.curOut[1] ? 'block' : 'none';
    S.cur.style.transform = `translate(${f2(cx - 4)}px, ${f2(cy - 3)}px) scale(${cs})`;

    // ---- headline: words on the voice; in S7 it fades in place, no lift ----
    drawLine(S.L, t);
    S.L.el.style.opacity = fadeOut;
    S.L.el.style.transform = 'none';

    // ---- S7: Why, hairline rings, How turns blue ----
    S.why.style.opacity = E.out(prog(t, 12.46, 0.2));   // once the disc is nearly centred under it; the word never moves
    HUD.idx = 1 - E.out(prog(t, R6.out, 0.18));
    for (const hr of S.hairs) {
      if (!hr.half) hr.half = (hr.label.firstChild ? measureHalf(hr) : 0);
      const k = E.inOut(prog(t, hr.at, 0.45));
      hr.path.setAttribute('d', arcPath(S7C.cx, S7C.cy, hr.r, hr.half, 360 - hr.half));
      hr.path.setAttribute('stroke-dasharray', `${k.toFixed(4)} 1`);
      hr.path.style.display = k > 0 ? 'inline' : 'none';
      hr.label.style.opacity = E.out(prog(t, hr.lab, 0.18));
    }
    const how = S.hairs[0];
    const kb = E.inOut(prog(t, 13.00, 0.27));
    S.howBlue.setAttribute('d', arcPath(S7C.cx, S7C.cy, how.r, how.half, 90));
    S.howBlue.setAttribute('stroke-dasharray', `${kb.toFixed(4)} 1`);
    S.howBlue.style.display = kb > 0 ? 'inline' : 'none';
    how.label.style.color = '#0A1020';   // fix round 2026-12-08: both labels ink from the start
  },
});
// Half the label gap, in degrees: text width plus 12 px a side, at that ring's radius (fix round 2026-12-08: 30/600 ink labels).
function measureHalf(hr) {
  const range = document.createRange(); range.selectNodeContents(hr.label);
  const w = stageRect(range).width;
  return w > 0 ? ((w / 2 + 12) / hr.r) * 180 / Math.PI : 0;
}
