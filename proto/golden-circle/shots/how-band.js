// Part 2 (How) device: the band (docs/specs/golden-circle-shot-list-part2.md). At 13.27 the camera dives into
// S7's How ring, zooming about (960, 118.33) by 7, so the ring becomes a band: centre (960, 3070), radius 2170,
// top at y 900 (fix round 2026-12-08: a wider, lower band so the cards can be the picture; the spec's first
// geometry was radius 1800, top 760). Strokes stay 2 px (radii are recomputed each frame, nothing is CSS-scaled).
// Then the world turns by -phi about the centre; an item at ring angle theta sits at alpha = theta - phi.
// The camera also cranes: hbDy(t) lowers the band for S9's two-row panel and lifts it for S12.
const HB = {
  t0: 13.27, t1: 41.01, dive: [13.27, 0.45], K: 7, px: 960, py: 118.333,
  ang: { run: 9, lb: 52, league: 85, custom: 131, reward: 230, pending: 264 },
};
// Camera phi, in-out on every segment. The whips land on the measured word onsets.
const HB_PHI = [[13.27, 14.15, 0, 0], [14.15, 15.20, 0, 1], [15.20, 15.50, 1, 9], [15.50, 17.22, 9, 10], [17.22, 17.50, 10, 45],
  [17.50, 18.70, 45, 46], [18.70, 19.02, 46, 85], [19.02, 19.61, 85, 86], [19.61, 19.80, 86, 107], [19.80, 20.28, 107, 109],
  [20.28, 20.52, 109, 131], [20.52, 21.61, 131, 134], [21.61, 21.93, 134, 230], [21.93, 23.20, 230, 231], [23.20, 23.70, 231, 250],
  [23.70, 24.04, 250, 251]];
function hbPhi(t) {
  for (const [a, b, p0, p1] of HB_PHI) if (t < b) return lerp(p0, p1, E.inOut(prog(t, a, b - a)));
  return HB_PHI[HB_PHI.length - 1][3];   // part 3 extends the table (shots/how-end.js)
}
// Zoom factor of the dive: exponential in the eased progress, so the push reads at an even speed.
// From 40.24 the inverse: the pull-back to the three rings (S20), zoom 7 to 1 about the same point, 0.36 s.
const hbZoom = (t) => Math.pow(HB.K, t < 40 ? E.inOut(prog(t, ...HB.dive)) : 1 - E.inOut(prog(t, 40.24, 0.36)));
// Band geometry at zoom k: centre, and the How, What and Why radii (S7: 310, 470, disc 150 about (960, 540)).
const hbGeo = (k, dy = 0) => ({ cx: HB.px, cy: HB.py + (540 - HB.py) * k + dy, how: 310 * k, what: 470 * k });
const HB_R = 310 * HB.K;
// Crane: band top 900 (S8, S10, S11), 1010 while S9 holds both match days, 820 for S12. In-out, on the pull-back
// and inside the whips, so it never moves on its own.
const HB_DY = [[16.30, 16.70, 0, 110], [17.22, 17.50, 110, 0], [21.61, 21.93, 0, -80]];
function hbDy(t) {
  let v = 0;
  for (const [a, b, d0, d1] of HB_DY) { if (t < a) return v; v = lerp(d0, d1, E.inOut(prog(t, a, b - a))); }
  return v;
}

// The rings: S7's end frame at k = 1, drawn with S6's own path builders so the join is exact.
// Wide mode (2026-12-09): the band layers (rings, cards) sit in a .wband box that is open sideways and clipped to the
// frame's top and bottom, with a soft fade at the bottom outside the frame columns (style.css). Outside the frame the
// window mask (anim.js wideLayout) dims them to `dim`. Without ?wide the layer goes straight into the shot, as before.
function hbWideBox(el) {
  if (!WIDE) return el;
  const o = h('div', 'wband'), i = h('div', 'wband__in'); o.appendChild(i); el.appendChild(o);
  (HB.wb || (HB.wb = [])).push(o);
  return i;
}
// The band is open outside the frame only from 13.66 (after the dive) to 40.24 (the pull-back); the outside fades in
// 13.66 to 13.90 and out with each close-up push (how.js), so the switch to a hard frame clip always lands at alpha 0.
const HB_WOPEN = [13.66, 40.24];
HB.cam = 0;   // wide mode: close-up camera weight, 0 to 1 (how.js); 1 from the pull-back on
function hbWideCut(t) { for (const o of HB.wb || []) o.classList.toggle('wcut', t < HB_WOPEN[0] || t >= HB_WOPEN[1]); }
function hbRings(el) {
  const svg = sv('svg', { class: 'hb-svg', width: 1920, height: 1080, viewBox: '0 0 1920 1080' });
  hbWideBox(el).appendChild(svg);
  const mk = (stroke) => sv('path', { fill: 'none', stroke, 'stroke-width': 2, pathLength: 1, 'stroke-dasharray': '1.0000 1' }, svg);
  const what = mk('#C9CFDA'), how = mk('#C9CFDA'), blue = mk('#0751FB');
  const disc = sv('path', { fill: '#0751FB', 'fill-rule': 'evenodd', d: sector(0, 360, R6.R, 0) }, svg);
  const labs = ['How', 'What'].map((n) => { const l = h('div', 's7lab', n); el.appendChild(l); return l; });
  const why = h('div', 'hb-why', 'Why'); el.appendChild(why);
  return { svg, what, how, blue, disc, labs, why, half: [0, 0] };
}
function hbDrawRings(R, t, k, phi) {
  const g = hbGeo(k, hbDy(t));
  if (!R.half[0]) R.half = R.labs.map((l, i) => measureHalf({ label: l, r: i ? S7C.what : S7C.how }));
  // labels and their gaps go 13.27 to 13.42; on the pull-back they reopen 40.45 to 40.60
  const lab = t < 40 ? 1 - E.inOut(prog(t, HB.t0, 0.15)) : E.inOut(prog(t, 40.45, 0.15));
  const hh = R.half[0] * lab, hw = R.half[1] * lab;
  R.how.setAttribute('d', arcPath(g.cx, g.cy, g.how, hh, 360 - hh));
  R.what.setAttribute('d', arcPath(g.cx, g.cy, g.what, hw, 360 - hw));
  R.what.style.opacity = t < 40 ? 1 - E.inOut(prog(t, 13.42, 0.3)) : E.inOut(prog(t, 40.30, 0.25));   // leaves above the frame; back on the pull-back
  // the blue How stroke: world angles from the label gap (0 once it closes) to max(90, phi + 40)
  // clamped at 360 (closes at phi 320, off-frame); once closed it is drawn in screen angles, gap to gap
  const end = Math.min(360, Math.max(90, phi + 40));
  R.blue.setAttribute('d', end >= 360 ? arcPath(g.cx, g.cy, g.how, hh, 360 - hh) : arcPath(g.cx, g.cy, g.how, hh - phi, end - phi));
  const s = (150 / 260) * k;
  R.disc.setAttribute('transform', `translate(${f2(g.cx)} ${f2(g.cy)}) scale(${s.toFixed(4)}) translate(${-R6.cx} ${-R6.cy})`);
  R.disc.style.display = g.cy - 150 * k > 1100 ? 'none' : 'inline';
  R.labs.forEach((l, i) => { l.style.top = `${g.cy - (i ? g.what : g.how)}px`; l.style.opacity = lab; l.style.color = '#0A1020'; });   // fix round 2026-12-08: 30/600 ink labels
  R.why.style.opacity = lab;
  R.why.style.transform = k === 1 ? '' : `translateY(${f2(g.cy - 540)}px) scale(${k.toFixed(4)})`;
  return g;
}

// Items ride the band: centre at radius Rc = how + 24 + H*s/2 (bottom 24 px above the band, pushes included), rotateZ alpha,
// rotateX 10, rotateY -alpha/2, perspective 1600. Past |alpha| 45 an item is unmounted.
function hbItem(layer, cls, html, W, H) {
  const el = h('div', 'hitem ' + cls, html); layer.appendChild(el);
  return { el, W, H, theta: 0, s: 1 };
}
function hbPlace(it, g, phi, t) {
  const a = it.theta - phi;
  const on = Math.abs(a) <= 45 && !it.hide;
  it.el.style.display = on ? 'block' : 'none';
  if (!on) return;
  const q = a * Math.PI / 180, rc = g.how + 24 + it.H * it.s / 2 + (it.lift || 0);   // a push grows the card away from the band, never into it; lift raises a leaving card's path
  const x = g.cx + rc * Math.sin(q), y = g.cy - rc * Math.cos(q);
  Object.assign(it.el.style, { left: `${f2(x - it.W / 2)}px`, top: `${f2(y - it.H / 2)}px`, width: `${f2(it.W)}px`, height: `${f2(it.H)}px` });
  it.el.style.transform = `rotateZ(${a.toFixed(3)}deg) rotateX(10deg) rotateY(${(-a / 2).toFixed(3)}deg) scale(${it.s.toFixed(4)})`;
  // edge gate (fix round 2026-12-08): a card is whole at |alpha| <= 16 and gone at |alpha| >= 22, linear between,
  // so the next card never peeks in at the frame edge while a shot holds
  let gate = 1 - clamp((Math.abs(a) - 16) / 6);
  // wide mode: whole to the frame line (about 23) and past it, riding out dim; gone by 44, before the 45 unmount. In a
  // close-up (HB.cam, how.js) it eases back to the frame gate, so the camera push never pulls a neighbour into the frame.
  if (WIDE) {
    // a leaving card (left side) dissolves sooner, -27 to -33, once it has crossed the line: the left neighbours rest
    // near -33 to -36, where only a corner would sit in the frame, under the sample label
    const gw = a < 0 ? 1 - E.inOut(prog(a, -27, -6)) : 1 - E.inOut(clamp((a - 34) / 10));
    gate = lerp(gw, gate, HB.cam);
    if (it.wIn) gate *= E.inOut(prog(t, it.wIn, 0.2));   // a card mounted mid-whip (part 3 at 24.04) fades in
  }
  // round 2 (2026-12-08): the "Conquer." beat keeps its built look, both half cards at the frame edges; the
  // exception eases in 19.64 to 19.74 and out 20.50 to 20.60. it.gx marks the two flanking cards.
  if (it.gx) gate = lerp(gate, 1, E.inOut(prog(t, 19.64, 0.10)) * (1 - E.inOut(prog(t, 20.50, 0.10))));
  // a leaving card finishes its fade inside its whip, so it never rests half-faded at the edge
  if (it.leave) gate *= 1 - E.inOut(prog(t, ...it.leave));
  if (gate < 1) { const o = it.el.style.opacity; it.el.style.opacity = ((o === '' ? 1 : +o) * gate).toFixed(3); }
}
