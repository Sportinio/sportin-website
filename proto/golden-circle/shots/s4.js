// S4, 7.00 to 9.05. Or even a running influencer. One element owns the card from S3's resting pose at 7.00:
// the Compete card flips on Y (7.00 to 7.30) and its back is the share card, which grows from the Compete
// card's landscape box to 9:16 while it is edge-on. 8.69 to 9.05 the card turns to face the camera, fills
// with #0751FB and scales up until the frame is solid blue.
// Share card: ios/SportInIo/Views/Share/ShareCardTemplate9.swift (testing-ios), 360 x 640 pt
// (ShareCardSlot.flexibleTemplateSize, ShareCardSlot.swift:48):
//   - the member's own photo full bleed (lines 57-61): here 1.4 s of assets/site/media/clip-run1.mp4
//   - stat trio, Spacer 64 from the top (42), VStack spacing 26 (84): label 11 pt bold, tracking 2 (93);
//     value ShareCardDisplayFont.display(32, .heavy) = Big Shoulders Display ExtraBold (95,
//     Utilities/ShareCardDisplayFont.swift:33-37); "DISTANCE" "%.2f km", "PACE" "m:ss /km", "TIME" mm:ss (85-87,
//     RunCardData.formattedDuration, ShareCardTemplate5.swift:25-28)
//   - route silhouette 220 x 220, 4 pt round stroke (107-112), 20 pt under the stats (44)
//   - sportin_logo_s, 24 pt high at 70%, 40 pt from the bottom (47-48, 116-118)
// Light-token drawing (founder rule, white theme only): no dark scrim or gradient (65-66), no text shadows;
// labels ink 66%, values ink #11131A, route brand #0751FB, logo the blue SportIn mark file (the app's asset
// is a white PNG). Location caption off (it is optional, 39-41).
const S4 = {
  t0: 7.00, t1: 9.05, flip: [7.00, 0.30], push: [8.69, 0.36],
  // S3's pose at 7.00 (s3.js): box 600 x 367.5 at (700, 256) on a plane moved -60 px, rotateX 10, rotateY -8, scale 1.4
  from: { cx: 1000, cy: 439.75, w: 600, h: 367.5, r: 24.5, rx: 10, ry: -8 },
  to: { cx: 1300, cy: 520, w: 460 / 1.4, h: 818 / 1.4, r: 20, rx: 5, ry: -10 },
  clip: { at: 7.42, n: 42 },   // footage frame 0 shows until 7.42, then 42 frames at 30 fps (clip 0.00 to 1.40 s)
};
// A plausible lakeside loop, drawn once in a 220 pt box (the template fits any recorded line to it).
const S4_ROUTE = 'M58 200L66 168 60 140 78 112 84 84 104 58 132 36 162 34 186 54 190 84 174 108 146 118 124 112 104 126 90 154 80 182 66 202';

defineShot({
  id: 's4', t0: S4.t0, t1: S4.t1,
  build(el) {
    const push = h('div', 'push'); el.appendChild(push);
    const gl = ghostLayer(push, 1400, S3_GHOSTS);
    const persp = h('div', 'persp'); persp.style.perspective = '1400px';
    const plane = h('div', 'plane'); plane.style.transform = 'translateX(-60px)'; persp.appendChild(plane); push.appendChild(persp);
    const card = h('div', 'card chl s4c');
    card.innerHTML = `<div class="face front">${S3_CC_HTML}</div>
      <div class="face back">
        <div class="app sc">
          <canvas class="sc__photo" width="540" height="960"></canvas><i class="sc__veil"></i><i class="sc__veil2"></i>
          <div class="sc__stats">
            <div class="sc__it"><b>DISTANCE</b><span>8.10 km</span></div>
            <div class="sc__it"><b>PACE</b><span>5:24 /km</span></div>
            <div class="sc__it"><b>TIME</b><span>43:44</span></div>
          </div>
          <svg class="sc__route" viewBox="0 0 220 220"><path d="${S4_ROUTE}" pathLength="1"/></svg>
          <img class="sc__logo" src="assets/sportin-mark.svg" alt="">
        </div>
        <div class="s4blue"></div>
      </div>`;
    plane.appendChild(card);
    const L1 = makeLineLeft(push, [['or', 7.21], ['even', 7.38], ['a', 7.57]], 404, 160);
    const L2 = makeLineLeft(push, [['running influencer', 7.67, 'pill'], ['.', 7.67, 'p']], 496, 160);
    const blue = h('div', 's4full'); el.appendChild(blue);
    // footage: 42 JPEG frames, decoded before the page reports ready, painted into one canvas per seek
    const frames = [];
    for (let i = 0; i < S4.clip.n; i++) {
      const im = new Image(); im.src = `assets/run1/r${String(i).padStart(2, '0')}.jpg`;
      frames.push(im); PRELOAD.push(im.decode().catch(() => {}));
    }
    return { push, gl, persp, card, L1, L2, blue, frames, last: -1,
      front: $('.front', card), back: $('.back', card), cc: $('.front .app', card), sc: $('.sc', card),
      ctx: $('canvas', card).getContext('2d'), route: $('.sc__route path', card), cblue: $('.s4blue', card) };
  },
  draw(S, lt, t) {
    const F = S4.from, T = S4.to;
    const fk = E.inOut(prog(t, S4.flip[0], S4.flip[1]));                 // pose and travel
    const sk = E.inOut(clamp((fk - 0.3) / 0.4));                         // box size: changes around edge-on
    const pk = E.inOut(prog(t, S4.push[0], 0.33));                       // push out: the card reaches the frame by 9.02
    const face = E.inOut(prog(t, S4.push[0], S4.push[1]));               // turns to face the camera
    const hold = E.inOut(prog(t, 7.30, 1.39));                            // slow drift while it holds

    const w = lerp(F.w, T.w, sk), hh = lerp(F.h, T.h, sk);
    const cx = lerp(F.cx, T.cx, fk), cy = lerp(F.cy, T.cy, fk) - 16 * hold;
    Object.assign(S.card.style, { left: `${cx - w / 2}px`, top: `${cy - hh / 2}px`, width: `${w}px`, height: `${hh}px` });
    const r = `${lerp(F.r, T.r, sk)}px`;
    S.front.style.borderRadius = r; S.back.style.borderRadius = r;
    S.cc.style.left = `${(w - F.w) / 2}px`; S.cc.style.top = `${(hh - F.h) / 2}px`;
    S.sc.style.left = `${(w - T.w) / 2}px`; S.sc.style.top = `${(hh - T.h) / 2}px`;
    CAM.x = -60 - 30 * hold; drawGhosts(S.gl, t);              // S3's ghosts and grid at S3's last camera, drifting on
    S.persp.style.perspectiveOrigin = `${lerp(600, 1240, fk)}px ${lerp(540, 520, fk)}px`;

    const rx = lerp(lerp(F.rx, T.rx, fk), 0, face);
    const ry = lerp(lerp(F.ry, T.ry, fk) - 3 * hold, 0, face);
    const rz = lerp(3 * fk, 0, face);
    S.card.style.transform = `rotateX(${rx}deg) rotateY(${ry + 180 * fk}deg) rotateZ(${rz}deg) scale(1.4)`;

    // footage frame for this moment; repaint only when the frame index changes
    const fi = clamp(Math.round((t - S4.clip.at) * 30), 0, S4.clip.n - 1);
    if (fi !== S.last) { S.ctx.drawImage(S.frames[fi], 0, 0, 540, 960); S.last = fi; }
    // the route draws itself on right after the flip, in the clear sky right of the stats (brand check: never over the runner)
    S.route.style.strokeDasharray = `${E.inOut(prog(t, 7.32, 0.46))} 1`;   // done by 7.78, before the runner enters

    // out: the card fills blue, then scales from its own centre until it covers the frame
    S.cblue.style.opacity = E.out(prog(t, S4.push[0], 0.2));
    S.push.style.transform = 'none';
    if (pk > 0) {
      const b = stageRect(S.card);
      S.push.style.transformOrigin = `${b.left + b.width / 2}px ${b.top + b.height / 2}px`;
      // exponential zoom reads as constant speed; the card's centre travels to the frame centre so 5x covers it
      const ox = b.left + b.width / 2, oy = b.top + b.height / 2;
      S.push.style.transform = `translate(${(960 - ox) * pk}px, ${(540 - oy) * pk}px) scale(${Math.pow(5, pk)})`;
    }
    S.blue.style.opacity = prog(t, 8.97, 0.08);
    HUD.op = 1 - E.out(prog(t, 8.72, 0.2));

    drawLine(S.L1, t, S4.push[0]);
    drawLine(S.L2, t, S4.push[0]);
  },
});
