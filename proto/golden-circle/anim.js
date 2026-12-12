// Golden Circle video engine. seek(t) paints the frame at t seconds; nothing runs on its own.
// Shots register with defineShot(). A shot is shown only inside [t0, t1) and its draw() gets
// local time (t - t0) and global t. Hidden shots are display:none, so they leave no state on screen.
const DUR = 53, FPS = 30;
window.VIDEO = { w: 1920, h: 1080, fps: FPS, dur: DUR };
const $ = (s, r = document) => r.querySelector(s);
// Wide live mode (2026-12-09): index.html?wide=1&fw=<frame px>&from=0&to=53 plays the page in real time on a
// transparent background; &still=1 stops the loop (stills tools). Without ?wide the page is the frame-exact renderer,
// unchanged. In wide mode every shot is clipped to the 1920 x 1080 frame box (style.css .wide .shot), except:
// - the What card layer (shots/what.js): waves 1, 2 and 3 leave sideways past the frame line, and wave 3's card J
//   rests across it (the What type layer stays clipped);
// - WIDE_OPEN windows, where a shot's clip is lifted because a card rests across the frame line: S1's ghost cards
//   (their outside part fades 2.46 to 2.66, wideOut);
// - the How band (13.66 to 40.24, shots/how-band.js hbWideBox): arc and cards ride on past the frame line, clipped
//   to the frame's top and bottom; the type, HUD and close-ups stay in the frame.
// Outside the box a window-wide screen-space mask (wideLayout) dims what is there to `dim` and dissolves it at the
// window's left and right edges. Inside the box every pixel is the renderer's, except during the exits.
const WQ = new URLSearchParams(location.search);
const WIDE = WQ.get('wide') === '1' ? { fw: +WQ.get('fw') || 1920, from: +(WQ.get('from') || 0), to: +(WQ.get('to') || 53),
  still: WQ.get('still') === '1', k: 1, kDrawn: 1, dim: WQ.has('dim') ? +WQ.get('dim') : 0.32 } : null;
const WIDE_OPEN = { s1: [[0, 2.66]] };   // the How band has its own open box (shots/how-band.js hbWideBox)
if (WIDE) {
  document.documentElement.classList.add('wide');
  const clip = document.createElement('div'); clip.id = 'bgclip';
  const st = document.getElementById('stage'); st.insertBefore(clip, st.firstChild); clip.appendChild(document.getElementById('grid'));
  // one window-wide, untransformed wrapper carries the screen-space mask (wideLayout): alpha 1 in the frame box
  const m = document.createElement('div'); m.id = 'wmask'; st.parentNode.insertBefore(m, st); m.appendChild(st);
}
// A layout box in stage px. In wide mode the stage is offset and scaled (wideLayout), so window px are mapped back;
// without ?wide it is the plain getBoundingClientRect, so the renderer is unchanged.
function stageRect(el) {
  const r = el.getBoundingClientRect();
  if (!WIDE) return r;
  const sr = document.getElementById('stage').getBoundingClientRect(), s = sr.width / 1920;
  return { left: (r.left - sr.left) / s, top: (r.top - sr.top) / s, width: r.width / s, height: r.height / s };
}
// Wide mode: shots may fade everything outside the frame box by k (0 to 1) for this frame (wideOut), e.g. a resting
// card's outside part before its shot's clip returns. Applied to the screen-space mask (wideLayout), so nothing in
// the frame changes; only used where that shot is the only thing outside the box.
function wideOut(k) { WIDE.k = Math.min(WIDE.k, clamp(k)); }
// Half the window width in stage px: a card is past the window edge once its centre is this far plus its width from 960.
const wideHalf = () => (window.innerWidth / 2) / (WIDE.fw / 1920);
function wideLayout() {
  const st = document.getElementById('stage'), s = WIDE.fw / 1920, k = WIDE.k;
  WIDE.kDrawn = k;
  st.style.left = `${((window.innerWidth - WIDE.fw) / 2).toFixed(2)}px`;
  st.style.transform = `scale(${s.toFixed(5)})`;
  // mask, in screen px: 0 at the window edge, rising smoothly (held near dim over the inner half of each side) to
  // dim 32 px outside the frame line, a 32 px ramp to 1 at the line, 1 across the frame. Cards outside read dimmer
  // than the video and dissolve at the window edge instead of being cut.
  // With wideOut's k < 1 every outside stop is multiplied by k and a hard step sits on the frame line (k 0 = a clip).
  const W = window.innerWidth, L = (W - WIDE.fw) / 2, R = L + WIDE.fw, d = WIDE.dim, a = (v) => `rgba(0,0,0,${v.toFixed(3)})`;
  const o = (v) => a(v * k), Lp = L.toFixed(1), Rp = R.toFixed(1);
  const g = `linear-gradient(to right, ${a(0)} 0px, ${o(d * 0.55)} ${(L * 0.3).toFixed(1)}px, ${o(d * 0.9)} ${(L * 0.65).toFixed(1)}px, ` +
    `${o(d)} ${(L - 32).toFixed(1)}px, ${o(1)} ${Lp}px, ${a(1)} ${Lp}px, ${a(1)} ${Rp}px, ${o(1)} ${Rp}px, ${o(d)} ${(R + 32).toFixed(1)}px, ` +
    `${o(d * 0.9)} ${(W - L * 0.65).toFixed(1)}px, ${o(d * 0.55)} ${(W - L * 0.3).toFixed(1)}px, ${a(0)} ${W}px)`;
  const m = document.getElementById('wmask');
  m.style.maskImage = g; m.style.webkitMaskImage = g;
}
// Wall-clock loop from..to (frames are skipped, never slowed; at `to` it wraps to `from`). Reduced motion: the still
// at 44.5, no loop.
function wideStart() {
  wideLayout(); window.addEventListener('resize', wideLayout);
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { seek(44.5); return; }
  if (WIDE.still) return;
  const span = WIDE.to - WIDE.from; let t0 = null;
  const step = (now) => {
    if (t0 === null) t0 = now;
    seek(WIDE.from + (((now - t0) / 1000) % span));
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const prog = (t, a, d) => clamp((t - a) / d);
const lerp = (a, b, k) => a + (b - a) * k;
// Cubic-bezier easing, solved for x (spec curves: expo-out, in-out, ease-in).
function bez(x1, y1, x2, y2) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const X = (u) => ((ax * u + bx) * u + cx) * u, Y = (u) => ((ay * u + by) * u + cy) * u, dX = (u) => (3 * ax * u + 2 * bx) * u + cx;
  return (x) => {
    if (x <= 0) return 0; if (x >= 1) return 1;
    let u = x; for (let i = 0; i < 8; i++) { const e = X(u) - x; const d = dX(u); if (Math.abs(e) < 1e-6 || !d) break; u -= e / d; }
    return Y(clamp(u));
  };
}
const E = {
  out: bez(0.16, 1, 0.3, 1),       // expo-out
  inOut: bez(0.65, 0, 0.35, 1),
  in: bez(0.7, 0, 0.84, 0),
};
// Damped spring from 0 to 1, mass 1. Closed form, so any t paints the same.
function spring(t, k = 520, c = 28) {
  if (t <= 0) return 0;
  const w0 = Math.sqrt(k), z = c / (2 * w0);
  if (z >= 1) return 1 - Math.exp(-w0 * t) * (1 + w0 * t);
  const wd = w0 * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w0 * t) * (Math.cos(wd * t) + (z * w0 / wd) * Math.sin(wd * t));
}
// Piecewise-linear lookup through [time, value] pairs.
function track(t, pts) {
  if (t <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) return lerp(pts[i - 1][1], pts[i][1], (t - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0]));
  return pts[pts.length - 1][1];
}
function h(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

// ---------- headline type engine ----------
// words: [text, onset, kind]  kind: 0 ink, 1 blue accent, 'pill' filled capsule, 'p' punctuation (no onset of its own)
// A word shows faint grey just before it is spoken, then takes its colour on the onset.
function makeLine(parent, words, top) {
  const el = h('div', 'hl'); el.style.top = `${top}px`;
  const items = words.map(([text, at, kind]) => {
    if (kind === 'pill') {
      const p = h('span', 'pill'); const bg = h('i'); const s = h('span', '', text); p.append(bg, s); el.appendChild(p);
      return { el: p, bg, txt: s, at, kind };
    }
    // a full stop straight after a pill gets .pstop: it sits 4 px from the pill's round end (fix round 2026-12-08)
    const stop = kind === 'p' && text === '.' && el.lastChild && el.lastChild.classList.contains('pill');
    const s = h('span', 'w' + (kind === 'p' ? ' punct' : '') + (stop ? ' pstop' : ''), text); el.appendChild(s);
    return { el: s, at, kind };
  });
  parent.appendChild(el);
  return { el, items };
}
function drawLine(L, t, tOut = 1e9) {
  const out = E.inOut(prog(t, tOut, 0.22));
  L.el.style.opacity = 1 - out;
  L.el.style.transform = `translateY(${-14 * out}px)`;
  let lastPill = null;
  for (const it of L.items) {
    const pre = E.out(prog(t, it.at - 0.28, 0.24));
    const said = prog(t, it.at, 0.05) >= 1 || t >= it.at + 0.05;
    const k = prog(t, it.at, 0.05);
    if (it.kind === 'pill') {
      const s = spring(t - it.at, 520, 31);            // overshoot about 5.6 %
      it.el.style.opacity = pre;
      it.el.style.transform = `translateY(${(1 - pre) * 14}px)`;
      it.bg.style.opacity = clamp(s * 3);
      it.bg.style.transform = `scale(${lerp(0.88, 1, s)})`;
      it.txt.style.color = k > 0 ? '#FFFFFF' : '#8A93A6';
      it.txt.style.transform = `scale(${lerp(0.94, 1, clamp(s, 0, 1.06))})`;
      lastPill = { it, bs: lerp(0.88, 1, s), bo: clamp(s * 3) };
      continue;
    }
    // round 2 (2026-12-08): a full stop after a pill rides the pill's right edge while the pill scales in
    // (centre origin), so it never shows a gap during the draw; at rest the offset is 0
    let dx = 0, so = 1;
    if (lastPill && it.el.classList.contains('pstop')) {
      so = lastPill.bo;   // and it appears with the pill's fill, not with the grey word before it
      if (!lastPill.it.w) lastPill.it.w = lastPill.it.el.offsetWidth;
      dx = -(1 - lastPill.bs) * (lastPill.it.w || 0) / 2;
    }
    it.el.style.opacity = so * pre * (said ? 1 : lerp(0.35, 1, k));
    it.el.style.transform = dx ? `translate(${dx.toFixed(2)}px, ${(1 - pre) * 14}px)` : `translateY(${(1 - pre) * 14}px)`;
    it.el.style.color = k > 0 ? (it.kind === 1 ? '#0751FB' : '#0A1020') : '#8A93A6';
  }
}

// ---------- background ----------
// Flat Why tint (#stage background) under a 120 px grid. Ten cells fade in and out, 1.2 s per fade,
// staggered so 6 to 8 read at any time. The grid moves at 0.3x the camera; shots set CAM.x / CAM.y.
const CAM = { x: 0, y: 0, z: 1 };   // z: the How dive scales the grid (by z^0.3, about 960, 120)
const mixHex = (a, b, k) => '#' + [1, 3, 5].map((i) => Math.round(lerp(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), clamp(k))).toString(16).padStart(2, '0')).join('');
const BG_FREEZE = 48.29;   // part 4: the cell cross-fade stops on "Book", so the end card is truly still
const CELL_PERIOD = 4.8, CELL_FADE = 1.2, CELL_ON = 2.2;
const CELLS = [[2, 3], [5, 7], [8, 2], [11, 9], [13, 4], [16, 8], [3, 10], [15, 2], [9, 6], [6, 1]].map(([gx, gy], i) => {
  const r = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
  r.setAttribute('x', gx * 120 + 1); r.setAttribute('y', gy * 120 + 1); r.setAttribute('width', 119); r.setAttribute('height', 119);
  r.setAttribute('fill', '#F1F4FA'); $('#cells').appendChild(r); return { r, ph: (i * 0.37 % 1) * CELL_PERIOD };
});
// trapezoid: fade in 1.2 s, hold, fade out 1.2 s, rest
function cellOpacity(t, ph) {
  const u = ((t + ph) % CELL_PERIOD + CELL_PERIOD) % CELL_PERIOD;
  if (u < CELL_FADE) return E.inOut(u / CELL_FADE);
  if (u < CELL_FADE + CELL_ON) return 1;
  if (u < 2 * CELL_FADE + CELL_ON) return 1 - E.inOut((u - CELL_FADE - CELL_ON) / CELL_FADE);
  return 0;
}
function drawBg(t) {
  const g = $('#grid');
  const ox = ((CAM.x * 0.3) % 120 + 120) % 120, oy = ((CAM.y * 0.3) % 120 + 120) % 120;
  const gz = Math.pow(CAM.z, 0.3);
  g.style.transformOrigin = '1200px 360px';   // frame point (960, 120) in grid coordinates
  // the offset sits inside the scale, so a 120 px wrap is exactly one (scaled) grid period: no jump
  g.style.transform = (gz !== 1 ? `scale(${gz.toFixed(4)}) ` : '') + `translate(${ox - 120}px, ${oy - 120}px)`;
  // fix round 2026-12-08: on "Book" every cell tint fades to 0 (48.29 to 48.85, in-out), so the end card holds on
  // the bare grid; drawBg gets min(t, BG_FREEZE), so the fade reads the real t from BG.t
  const off = 1 - E.inOut(prog(BG.t, BG_FREEZE, 0.56));
  for (const c of CELLS) c.r.setAttribute('opacity', (cellOpacity(t, c.ph) * off).toFixed(3));
}
const BG = { t: 0 };

// ---------- depth layer: ghost "other community" cards ----------
// Grey bars and one hairline only. No text, no shadow, no blur. Opacity 0.55, about 0.6 scale,
// drifting at 0.6x the camera. Kinds: 'lb' leaderboard, 'fx' fixture, 'ch' challenge.
function ghostBody(kind) {
  const b = (x, y, w, hh = 14, c = '#E3E7EF', r = 999) => `<i style="left:${x}px;top:${y}px;width:${w}px;height:${hh}px;background:${c};border-radius:${r}px"></i>`;
  if (kind === 'lb') {
    let s = b(28, 32, 220, 22) + b(28, 84, 584, 40, '#EEF1F5') + [0, 1, 2, 3].map((i) => b(28 + i * 150, 140, 136, 100, '#F2F4F8', 16)).join('');
    for (let i = 0; i < 11; i++) s += b(28, 270 + i * 64, 32, 44, '#EEF1F5', 8) + b(76, 278 + i * 64, 28, 28, '#EEF1F5') + b(120, 286 + i * 64, 140 + (i * 47) % 160, 12) + b(540, 286 + i * 64, 72, 12, '#EEF1F5');
    return s;
  }
  if (kind === 'fx') return b(32, 32, 120, 22) + b(32, 92, 52, 52, '#EEF1F5', 12) + b(100, 112, 120, 14) + b(380, 112, 104, 14) + b(516, 92, 52, 52, '#EEF1F5', 12) +
    b(32, 170, 150, 80, '#EEF1F5', 14) + b(418, 170, 150, 80, '#EEF1F5', 14) + b(32, 340, 536, 12, '#E3E7EF');
  return b(32, 28, 104, 40, '#E3E7EF') + b(146, 28, 100, 40, '#EEF1F5') + b(256, 28, 100, 40, '#EEF1F5') + b(32, 132, 420, 26) +
    b(32, 206, 130, 90, '#EEF1F5', 14) + b(32, 354, 380, 12, '#E3E7EF') + b(412, 354, 156, 12, '#EEF1F5');
}
function ghostLayer(parent, persp, defs) {
  const layer = h('div', 'persp ghosts'); layer.style.perspective = `${persp}px`; parent.appendChild(layer);
  const cards = defs.map((d) => {
    const c = h('div', 'ghost', ghostBody(d.kind));
    Object.assign(c.style, { left: `${d.x}px`, top: `${d.y}px`, width: `${d.w}px`, height: `${d.h}px` });
    layer.appendChild(c); return { el: c, d };
  });
  return { layer, cards };
}
function drawGhosts(G, t, dy = 0) {
  for (const { el, d } of G.cards) {
    el.style.transform = `translate(${CAM.x * 0.6}px, ${CAM.y * 0.6 + dy * 0.6}px) rotateX(${d.rx || 0}deg) rotateY(${d.ry || 0}deg) rotateZ(${d.rz || 0}deg) scale(${d.s})`;
  }
}

// ---------- shot registry ----------
const SHOTS = [];
// hud: which fixed items show { mark, index, label }
function defineShot({ id, t0, t1, hud, build, draw }) {
  const el = h('div', 'shot'); el.id = id; $('#shots').appendChild(el);
  const s = { id, t0, t1, hud: Object.assign({ mark: true, index: true, label: true }, hud), el, draw, state: null };
  s.state = build(el);
  SHOTS.push(s);
  return s;
}
const HUD_DEFAULT = { mark: true, index: true, label: true };
// HUD.op: a shot may fade the fixed items (S4's push into the blue). Reset to 1 on every seek.
// idx: the corner index alone (S7 fades it at 12.12); lab: the sample-figures label alone; how: the index's
// middle ring, 0 grey to 1 blue (the How part)
const HUD = { op: 1, idx: 1, lab: 1, how: 0, what: 0 };   // what: the index's outer ring, grey to blue (part 4)

// Left-aligned headline line at x (S2, S4). Same engine as makeLine, only the box changes.
function makeLineLeft(parent, words, top, x) {
  const L = makeLine(parent, words, top);
  Object.assign(L.el.style, { left: `${x}px`, right: 'auto', textAlign: 'left' });
  return L;
}

async function seek(t) {
  CAM.x = 0; CAM.y = 0; CAM.z = 1; HUD.op = 1; HUD.idx = 1; HUD.lab = 1; HUD.how = 0; HUD.what = 0;
  let hud = HUD_DEFAULT;
  if (WIDE) WIDE.k = 1;
  for (const s of SHOTS) {
    const on = t >= s.t0 && t < s.t1;
    s.el.style.display = on ? 'block' : 'none';
    if (WIDE) s.el.classList.toggle('wopen', on && (WIDE_OPEN[s.id] || []).some(([a, b]) => t >= a && t < b));
    if (on) { s.draw(s.state, t - s.t0, t); hud = s.hud; }
  }
  $('#hudmark').style.display = hud.mark ? 'block' : 'none';
  $('#hudindex').style.display = hud.index ? 'block' : 'none';
  $('#hudlabel').style.display = hud.label ? 'block' : 'none';
  $('#hud').style.opacity = HUD.op;
  $('#hudindex').style.opacity = HUD.idx;
  $('#hudlabel').style.opacity = HUD.lab;
  $('#hudindex circle:nth-child(2)').setAttribute('stroke', HUD.how > 0 ? mixHex('#C9CFDA', '#0751FB', HUD.how) : '#C9CFDA');
  $('#hudindex circle:nth-child(1)').setAttribute('stroke', HUD.what > 0 ? mixHex('#C9CFDA', '#0751FB', HUD.what) : '#C9CFDA');
  BG.t = t; drawBg(Math.min(t, BG_FREEZE));
  if (WIDE && WIDE.k !== WIDE.kDrawn && document.getElementById('wmask').style.maskImage) wideLayout();
}
window.seek = seek;

// Shots can register async work (footage frame decoding) that must finish before __ready.
const PRELOAD = [];
async function boot() {
  await Promise.all([...document.images].map((im) => (im.complete ? 0 : new Promise((r) => { im.onload = im.onerror = r; }))));
  await Promise.all(PRELOAD);
  if (document.fonts) { await document.fonts.load('800 32px "Big Shoulders Display"'); await document.fonts.ready; }
  await seek(WIDE ? WIDE.from : 0);
  window.__ready = true;
  if (WIDE) wideStart();
}
