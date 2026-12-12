// S3, 4.98 to 7.30 (whip in from the right 4.98 to 5.22, together with S2's whip out). Sports club and NGO.
// From 7.00 S4 owns the Compete card and the ghosts (it flips the card into the share card); S3 keeps only its
// headline, which fades out 7.00 to 7.22.
// Two cards, each tilted on its own axis under one perspective, drawn from the real iOS app (testing-ios)
// in its light theme. Inside each card the app is laid out in pt (.app) and scaled to the card.
// Card 1, the League match detail (Views/Competitions/Detail/LeagueBrandMatchDetailView.swift score hero
// only, LeagueBrandMatchDetailPieces.swift, LeagueBrandMatchCenterColumn.swift, MatchTeamLogo.swift).
// Card 2, the Compete card (Views/Competitions/CompeteCard/). The app forces the Compete card dark; the
// founder's rule for this video is white theme only (2026-12-08), so it is drawn with the light tokens.
// Brand check: MI scores and km are never on screen together, so the challenge stays at opacity 0 until
// the League card has gone.
// Team marks: the two neutral sample marks from the homepage League plate (index.html, .pv.mi .mk), on the
// app's 46 pt logo tile (corner 6) with the round flag on its bottom edge.
const MARK_H = '<svg viewBox="0 0 46 46"><rect width="46" height="46" fill="#F2F4F8"/><path d="M11 30 23 12l12 18h-7l-5-7.5-5 7.5z" fill="#0A2A6B"/><rect x="11" y="32" width="24" height="3" fill="#0A2A6B"/></svg>';
// The Custom challenge's community: a third neutral sample mark, same 46 pt tile (brand check 2026-12-08:
// it must not share the League home team's mark).
const MARK_C = '<svg viewBox="0 0 46 46"><rect width="46" height="46" fill="#F2F4F8"/><path d="M23 9 37 23 23 37 9 23z" fill="#1F4D3A"/><path d="M23 17.5 28.5 23 23 28.5 17.5 23z" fill="#F2F4F8"/></svg>';
const MARK_A = '<svg viewBox="0 0 46 46"><rect width="46" height="46" fill="#F2F4F8"/><circle cx="23" cy="23" r="11" fill="none" stroke="#1B1F27" stroke-width="3"/><path d="M23 12v22M12 23h22" stroke="#1B1F27" stroke-width="3"/></svg>';
const S3 = {
  // word onsets measured from voice.mp3: a 5.15, sports 5.23, club 5.72, an 6.21, NGO 6.32 (est.)
  hold1: [5.22, 5.98],   // League holds
  out1: [5.98, 6.21],    // League exits, ease-in, gone on "an"
  in2: [6.21, 6.66],     // Compete card rises on "an NGO", expo-out
  hold2: [6.21, 7.00],   // Compete angle settles while it rises and holds
  handoff: 7.00,         // from here S4 owns the card (the flip into the share card)
  rx: 16, rx2: 10, ry: 12, scale: 1.4,   // rx2: the Compete card's own tilt, so its title does not read italic
  home: 5.4, away: 4.9,
};
// Drawn stand-ins for the SF Symbols the Compete strip uses (14 pt, text2).
const SYM = {
  calendar: '<svg viewBox="0 0 16 16"><rect x="1.5" y="2.8" width="13" height="11.7" rx="2.6" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M1.5 6.4h13M5 1.2v3M11 1.2v3" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>',
  clock: '<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="6.6" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M8 4.2V8l2.6 1.6" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>',
  target: '<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="6.6" fill="none" stroke="currentColor" stroke-width="1.3"/><circle cx="8" cy="8" r="3.8" fill="none" stroke="currentColor" stroke-width="1.3"/><circle cx="8" cy="8" r="1.2" fill="currentColor"/></svg>',
};

function teamBlock(home) {
  const logo = `<span class="mlogo">${home ? MARK_H : MARK_A}<img src="assets/app/flag_${home ? 'ro' : 'fr'}.png" alt=""></span>`;
  const names = `<span class="mnames"><i class="gbar mname"></i><span class="mmeta"><i class="gbar"></i><i class="gbar"></i></span></span>`;
  const score = `<span class="mscore ${home ? 'h' : 'a'}"><b>${(home ? S3.home : S3.away).toFixed(1)}</b><small>mi</small></span>`;
  return `<div class="mteam ${home ? 'h' : 'a'}"><div class="mteam__top">${home ? logo + names : names + logo}</div>${score}</div>`;
}

// Depth cards, shared with S4, which carries them on from 7.00 so they do not pop.
const S3_GHOSTS = [
  { kind: 'fx', x: -180, y: 90, w: 600, h: 420, s: 0.84, rx: 16, ry: 12, rz: -2 },
  { kind: 'ch', x: 1500, y: 430, w: 600, h: 420, s: 0.84, rx: 16, ry: -12, rz: 2 }];
// The Compete card's face, shared with S4, which flips it from 7.00.
const S3_CC_HTML = `<div class="app cc">
    <div class="cc__top"><span class="cc__logo">${MARK_C}</span><span class="cc__pill"><i></i>Active</span></div>
    <div class="cc__text"><div class="cc__title">Run 10,000 km together this month</div><i class="gbar cc__desc"></i></div>
    <div class="cc__strip">
      <span class="cc__box">${SYM.calendar}<i class="gbar" style="width:40px"></i></span>
      <span class="cc__box">${SYM.clock}<b>30 days</b></span>
      <span class="cc__box"><i class="gbar" style="width:44px"></i></span>
      <span class="cc__box">${SYM.target}<b class="fit">10,000<small>km</small></b></span>
    </div></div>`;

defineShot({
  id: 's3', t0: 4.98, t1: 7.30,
  build(root) {
    const el = h('div', 'push'); root.appendChild(el);   // whip-pan layer: cards, ghosts and the headline arrive together
    const gl = ghostLayer(el, 1400, S3_GHOSTS);
    // vanishing point near the cards' left edges, so with rotateZ 0 those edges stand upright (rotateX alone
    // leans any vertical edge away from the vanishing point)
    const persp = h('div', 'persp'); persp.style.perspective = '1400px'; persp.style.perspectiveOrigin = '600px 540px';
    const plane = h('div', 'plane'); persp.appendChild(plane); el.appendChild(persp);
    const fx = h('div', 'card fx');
    fx.innerHTML = `<div class="app mx">
      <div class="mhero">
        <div class="mhero__teams">${teamBlock(true)}
          <div class="mcol"><i class="mcol__ln"></i><span class="mvs">VS</span><i class="mcol__ln"></i><span class="mcd">05:42:17</span><i class="mcol__ln"></i></div>
          ${teamBlock(false)}</div>
        <div class="mmom">
          <div class="mmom__hd"><b>Real-time momentum</b><span>${Math.abs(S3.home - S3.away).toFixed(1)} MI gap</span></div>
          <div class="mmom__bar"><span class="mmom__trk"><i class="h"></i><i class="a"></i></span><i class="mmom__mk"></i></div>
          <div class="mmom__pc"><b class="h">50%</b><b class="a">50%</b></div>
        </div></div></div>`;
    const ch = h('div', 'card chl');
    ch.innerHTML = `<div class="face front">${S3_CC_HTML}</div>`;
    plane.append(fx, ch);
    const L = makeLine(el, [['a', 5.15], ['sports club', 5.23, 'pill'], [',', 5.23, 'p'], ['an', 6.21], ['NGO', 6.32, 'pill'], [',', 6.32, 'p']], 825);
    return { el, gl, plane, fx, ch, L, trkH: $('.mmom__trk .h', fx), trkA: $('.mmom__trk .a', fx), mk: $('.mmom__mk', fx),
      pcH: $('.mmom__pc .h', fx), pcA: $('.mmom__pc .a', fx), front: $('.front', ch) };
  },
  draw(S, lt, t) {
    const span = (a) => prog(t, a[0], a[1] - a[0]);
    // camera: whip in from the right, then -30 px in x while each card holds
    const whip = 1920 * (1 - E.inOut(prog(t, 4.98, 0.24)));
    const x = whip - 30 * E.inOut(span(S3.hold1)) - 30 * E.inOut(span(S3.hold2));
    CAM.x = x;
    S.el.style.transform = `translateX(${whip}px)`;                 // the whole shot pans in; the hold drift is the plane's
    S.plane.style.transform = `translateX(${x - whip}px)`;
    CAM.x = x - whip; drawGhosts(S.gl, t); CAM.x = x;            // ghosts ride the pan layer; parallax on the hold drift only
    S.gl.layer.style.visibility = t >= S3.handoff ? 'hidden' : 'visible';   // S4 draws the same ghosts from 7.00

    // League: left edge nearer, rotateY eases 12 to 8 deg while it holds, no rotateZ
    const ry1 = S3.ry - 4 * E.inOut(span(S3.hold1));
    // momentum settles from 50/50 to the real split, home / (home + away) (MatchDetailFactory.momentum)
    const share = S3.home / (S3.home + S3.away);
    const m = lerp(0.5, share, E.inOut(prog(t, 5.4, 0.6)));
    S.trkH.style.transform = `scaleX(${m})`;
    S.trkA.style.transform = `scaleX(${1 - m})`;
    S.mk.style.transform = `translateX(${m * 426 - 2.5}px)`;          // 426 pt track, 5 pt marker
    const ph = Math.round(m * 100);
    if (S.pcH.textContent !== `${ph}%`) { S.pcH.textContent = `${ph}%`; S.pcA.textContent = `${100 - ph}%`; }
    const fo = E.in(span(S3.out1));                               // exit: ease-in, tips back, drops, fades
    S.fx.style.opacity = 1 - fo;
    S.fx.style.visibility = fo >= 1 ? 'hidden' : 'visible';
    S.fx.style.transform = `translateY(${120 * fo}px) rotateX(${lerp(S3.rx, 60, fo)}deg) rotateY(${ry1}deg) scale(${S3.scale})`;

    // Challenge: mirrored angle, rises from +160 with rotateX 30 to 10, no rotateZ; flips out on Y at 7.00
    const ck = E.out(span(S3.in2));
    const ry2 = -(S3.ry - 4 * E.inOut(span(S3.hold2)));
    S.ch.style.visibility = t < S3.in2[0] || t >= S3.handoff ? 'hidden' : 'visible';
    S.front.style.opacity = prog(t, S3.in2[0], 0.12);              // on the face, so the flip keeps its 3D
    S.ch.style.transform = `translateY(${160 * (1 - ck)}px) rotateX(${lerp(30, S3.rx2, ck)}deg) rotateY(${ry2}deg) scale(${S3.scale})`;

    drawLine(S.L, t, 7.0);
  },
});
