// S5, 9.05 to 9.94 (the iris out, 9.94 to 10.30, is drawn by shots/s6.js, which owns the ring). "We believe" on solid #0751FB, white 120/700, centred.
// Title cards stay still (Adrian, 2026-12-08): each word only fades in on its measured onset, no movement.
// No grid, logo or index.
defineShot({
  id: 's5', t0: 9.05, t1: 9.94, hud: { mark: false, index: false, label: false },
  build(el) {
    const bg = h('div', 's5'); el.appendChild(bg);
    const line = h('div', 's5__t'); bg.appendChild(line);
    const words = [['We', 9.25], ['believe', 9.53]].map(([w, at]) => { const s = h('span', '', w); line.appendChild(s); return { s, at }; });
    return { words };
  },
  draw(S, lt, t) {
    for (const w of S.words) w.s.style.opacity = E.out(prog(t, w.at, 0.16));
  },
});
