// S2, 3.06 to 5.22 (zoom-through in from S1's "You" tint, whip-pan out to S3 4.98 to 5.22). A brand.
// The real iOS Next reward card, light theme: ios/SportInIo/Views/Rewards/Milestones/NextRewardHeroCard.swift
// (testing-ios). Laid out in pt at the Milestones tab width (393 - 2 x 16 = 361 pt) and scaled 2.4.
//   - Tile 44 pt, corner 12, tier colour at 12% under the milestone's SF Symbol at 22 pt (lines 30-35).
//   - "NEXT REWARD" 10 pt semibold, tracking 0.8, tier colour (38-41); title 15 pt medium (42-44): a grey bar,
//     the title is database data.
//   - Percentage 18 pt bold, tier colour, Int(progress * 100) (25, 47-50).
//   - "x.x" 12 pt medium ink 70%, "/" 12 pt ink 40%, "y.y MI" 12 pt medium ink 70% (53-64).
//   - Capsule 4 pt: ink 8% track, tier colour fill (68-76). The app's fill is a tier-to-70% gradient; drawn flat.
//   - Padding 16, corner 18, material fill (white in light), 1.5 pt stroke tier colour at 40% (78-86).
// Milestone: a "building" tier one, so the tier colour is TierColor.lightBlue = Brand tierMid, light #1B93C7
// (Utilities/TierColor.swift:27,36; Theme/SportInBrand+Data.swift:68-73). Target 3.7 MI with star.fill, as the
// building-tier catalog entries at 3.7 (Views/Rewards/HealthMilestoneCatalog.swift:54). The card carries no
// reward image, so no picture is added.
const S2 = {
  t0: 3.06, t1: 5.22, whip: [4.98, 0.24],
  K: 2.4, W: 361, target: 3.7, mi: 3.1,     // 3.1 / 3.7 = 83 %
  tier: '#1B93C7',
  fill: [3.34, 1.06],                       // bar fills 3.34 to 4.40, done just before "brand" (4.46)
  card: { cx: 1150, cy: 660 },
};
const STAR = '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M12 2.2l2.95 6.2 6.8.86-4.98 4.7 1.26 6.74L12 17.4l-6.03 3.3 1.26-6.74-4.98-4.7 6.8-.86z" fill="currentColor"/></svg>';

defineShot({
  id: 's2', t0: S2.t0, t1: S2.t1,
  build(el) {
    const pan = h('div', 'push'); el.appendChild(pan);       // whip-pan layer: everything leaves together
    const zoom = h('div', 'push'); pan.appendChild(zoom);    // zoom-through settle
    const gl = ghostLayer(zoom, 1500, [
      { kind: 'ch', x: -170, y: 560, w: 600, h: 420, s: 0.8, rx: 14, ry: 14, rz: -2 },
      { kind: 'lb', x: 1560, y: -120, w: 640, h: 1000, s: 0.6, rx: 18, rz: 4 }]);
    const persp = h('div', 'persp'); persp.style.perspective = '1600px'; persp.style.perspectiveOrigin = '1180px 600px';
    const plane = h('div', 'plane'); persp.appendChild(plane); zoom.appendChild(persp);
    const card = h('div', 'card nr');
    card.innerHTML = `<div class="app nrc">
        <div class="nrc__top">
          <span class="nrc__tile">${STAR}</span>
          <span class="nrc__lbl"><b>NEXT REWARD</b><i class="gbar"></i></span>
          <span class="nrc__pc num">0%</span>
        </div>
        <div class="nrc__mi"><b class="num">0.0</b><span>/</span><b class="num">${S2.target.toFixed(1)} MI</b></div>
        <div class="nrc__bar"><i></i></div>
      </div>`;
    plane.appendChild(card);
    const L = makeLineLeft(zoom, [['It', 3.21], ['doesn’t', 3.29], ['matter', 3.50], ['if', 3.77], ['you', 4.02], ['are', 4.15], ['a', 4.27],
      ['brand', 4.46, 'pill'], [',', 4.46, 'p']], 232, 160);
    const wash = h('div', 'wash'); el.appendChild(wash);
    return { pan, zoom, gl, card, L, wash, pc: $('.nrc__pc', card), cur: $('.nrc__mi b', card), fill: $('.nrc__bar i', card) };
  },
  draw(S, lt, t) {
    // whip-pan out with S3's whip-in: same curve, same window, the frame moves x -1920
    const whip = -1920 * E.inOut(prog(t, S2.whip[0], S2.whip[1]));
    // zoom-through: the scene arrives at 1.4x and settles (expo-out) while S1's tint clears
    const z = lerp(1.4, 1, E.out(prog(t, S2.t0, 0.34)));
    const drift = -30 * E.inOut(prog(t, 3.6, 1.38));
    CAM.x = whip + drift;
    S.pan.style.transform = `translateX(${whip}px)`;
    S.zoom.style.transformOrigin = '960px 640px';
    S.zoom.style.transform = `scale(${z})`;
    S.wash.style.opacity = 1 - E.out(prog(t, S2.t0, 0.12));
    CAM.x = drift; drawGhosts(S.gl, t); CAM.x = whip + drift;     // ghosts ride the pan layer; parallax on the drift only

    // card: slides in from x +400 with rotateY -40 to -16 (expo-out, 3.06 to 3.60), then drifts 30 px left
    const ck = E.out(prog(t, S2.t0, 0.54));
    const w = S2.W * S2.K;
    S.card.style.left = `${S2.card.cx - w / 2}px`;
    S.card.style.top = `${S2.card.cy - 59 * S2.K}px`;
    S.card.style.transform = `translateX(${400 * (1 - ck) + drift}px) rotateX(${lerp(10, 6, ck)}deg) rotateY(${lerp(-40, -16, ck)}deg)`;

    // one progress value drives the bar, the percentage and the MI figure, as the app derives them
    const p = (S2.mi / S2.target) * E.out(prog(t, S2.fill[0], S2.fill[1]));
    const mi = S2.target * p;
    const pct = `${Math.floor(Math.round(p * 1e4) / 100)}%`;
    if (S.pc.textContent !== pct) S.pc.textContent = pct;
    const mis = mi.toFixed(1);
    if (S.cur.textContent !== mis) S.cur.textContent = mis;
    S.fill.style.transform = `translateX(${(p - 1) * 100}%)`;   // slides, so the capsule's round end keeps its shape

    drawLine(S.L, t);
  },
});
