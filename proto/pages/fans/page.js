/* Fans hero motion (Syrio's spec 2026-12-09, reworked after the design reviews of 2026-12-09).
   One beat every 3s: the headline's weekday swaps, and as it lands (340ms) that day's result lights its team's cell:
   +points appear, the score ticks, and the moment it passes the team above, the cell overtakes with a firm spring
   while the rank digits change as the cells cross. 8 beats, 3 loops of the words, then it stops for good on the
   HTML's final state, holding the last overtake (Juniors to 1st). Pause per WCAG 2.2.2.
   Gate: desktop and no reduced motion; otherwise the static final state stays as written in the HTML. */
(() => {
  const hero = document.querySelector('.fn-hero');
  if (!hero) return;
  const M = matchMedia('(min-width:1100px) and (prefers-reduced-motion:no-preference)');
  const word = hero.querySelector('.fn-word'), words = [...word.children];
  const ol = hero.querySelector('.fn-teams'), pz = hero.querySelector('.fn-pz');
  const E = 'cubic-bezier(.22,1,.28,1)', S = 'cubic-bezier(.4,0,.2,1)';
  // overtake spring: true damped step response, damping .85, period .5s, 720ms, ~1% overshoot, settles to ~0
  const MOVE = 720;
  const ROW = (() => { const n = 48, z = .85, w = 2 * Math.PI / .5, wd = w * Math.sqrt(1 - z * z), pts = [];
    for (let i = 0; i <= n; i++) { const t = i / n * MOVE / 1000;
      const v = 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + z / Math.sqrt(1 - z * z) * Math.sin(wd * t));
      pts.push((i === n ? 1 : v).toFixed(4)); }
    return 'linear(' + pts.join(',') + ')'; })();
  const rowEase = CSS.supports('animation-timing-function', 'linear(0,1)') ? ROW : E;

  // start standings; the HTML holds the final ones
  const START = { 'West End': 2140, 'Juniors': 1985, 'East Stand': 1870, 'Old Town': 1760, 'Over 50s': 1655, 'Early Birds': 1540 };
  // one result per beat, for the day the headline has just landed on (example data)
  const SCRIPT = [
    ['Early Birds', 60], ['Over 50s', 140], ['Juniors', 90], ['East Stand', 40],
    ['Early Birds', 230], ['West End', 50], ['Juniors', 80], ['Juniors', 60]];
  const P = 3000, LAND = 340;
  const lis = () => [...ol.children];
  const byName = n => lis().find(li => li.dataset.team === n);
  const pts = li => li.querySelector('.fn-pt');
  const val = li => +pts(li).textContent;
  const rank = li => li.querySelector('b');

  let wi = words.findIndex(w => w.classList.contains('on')), beat = 0, timer = 0, busy = false,
      paused = false, inView = true, done = false, anims = [];

  const sorted = () => lis().sort((a, b) => val(b) - val(a));
  const setRank = (li, r) => { const b = rank(li); b.textContent = r; b.classList.toggle('lead', String(r) === '1'); };
  function order(writeRanks = true) { sorted().forEach((li, i) => { if (writeRanks) setRank(li, i + 1); ol.appendChild(li); }); }
  // the HTML's final state, kept so any stop (narrow window, reduced motion turned on) restores it exactly
  const FINAL = lis().map(li => [li, pts(li).textContent]);
  function clearCell(li) { li.classList.remove('hl'); li.querySelector('.fn-dl').textContent = ''; li.style.zIndex = ''; li.style.background = ''; }
  function setStart() {
    lis().forEach(li => { pts(li).textContent = START[li.dataset.team]; });
    order();
    words.forEach((w, i) => { w.classList.toggle('on', i === 0); w.style.visibility = i === 0 ? '' : 'hidden'; });
    wi = 0;
  }
  function cancelAll() {
    anims.forEach(a => { try { a.cancel(); } catch (e) {} }); anims = [];
    [...words, ...lis(), ...lis().map(rank)].forEach(el => el.getAnimations().forEach(a => a.cancel()));
  }
  function finalState() {
    clearTimeout(timer); timer = 0; done = true;
    cancelAll();
    FINAL.forEach(([li, p], i) => { pts(li).textContent = p; setRank(li, i + 1); ol.appendChild(li); });
    words.forEach(w => { w.classList.remove('on'); w.style.visibility = 'hidden'; });
    const last = words[words.length - 1]; last.classList.add('on'); last.style.visibility = '';
    lis().forEach(clearCell);
    retire();
  }
  function retire() {
    if (!pz || pz.hidden) return;
    const go = () => { pz.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, easing: S }).finished.then(() => { pz.hidden = true; }); };
    if (document.activeElement === pz) pz.addEventListener('blur', go, { once: true }); else go();
  }
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const run = a => { anims.push(a); return a.finished.catch(() => {}); };
  const until = t => sleep(Math.max(0, t - performance.now()));

  function swapWord(next) { // old out 0-200ms, new in 120-480ms; resolves when the new word is in
    const a = words[wi], b = words[next];
    run(a.animate([{ opacity: 1, transform: 'none', filter: 'blur(0)' }, { opacity: 0, transform: 'translateY(-12px)', filter: 'blur(3px)' }], { duration: 200, easing: S, fill: 'forwards' }))
      .then(() => { if (done) return; a.classList.remove('on'); a.style.visibility = 'hidden'; a.getAnimations().forEach(x => x.cancel()); });
    return sleep(120).then(() => {
      if (done) return;
      b.style.visibility = ''; b.classList.add('on'); wi = next;
      return run(b.animate([{ opacity: 0, transform: 'translateY(12px)', filter: 'blur(3px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 360, easing: E }));
    });
  }
  // ease-out cubic count; onPass fires once when the shown value reaches passAt
  function count(el, from, to, ms, passAt, onPass) {
    return new Promise(res => { const t0 = performance.now(); let fired = passAt == null;
      const f = now => { if (done) return res();
        const k = Math.min(1, (now - t0) / ms), v = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3)));
        el.textContent = v;
        if (!fired && v > passAt) { fired = true; onPass(); }
        if (k < 1) requestAnimationFrame(f); else res(); };
      requestAnimationFrame(f); });
  }
  // FLIP the new order; the mover lifts, rank digits change as the cells cross (45% of the move)
  async function overtake(li) {
    const before = new Map(lis().map(x => [x, x.getBoundingClientRect().left]));
    const oldRank = new Map(lis().map(x => [x, rank(x).textContent]));
    order(false);
    const newRank = new Map(lis().map((x, i) => [x, String(i + 1)]));
    li.style.zIndex = 2; li.style.background = 'var(--ink)';
    run(li.animate([{ boxShadow: '0 0 0 1px rgba(127,163,255,0), 0 4px 16px rgba(0,0,0,0)' }, { boxShadow: '0 0 0 1px rgba(127,163,255,.35), 0 4px 16px rgba(0,0,0,.4)' }], { duration: 120, easing: E, fill: 'forwards' }));
    const moves = lis().map(x => { const dx = before.get(x) - x.getBoundingClientRect().left;
      if (!dx) return null; if (x !== li) x.style.zIndex = 1;
      return run(x.animate([{ transform: `translateX(${dx}px)` }, { transform: 'none' }], { duration: MOVE, easing: rowEase })); });
    sleep(110).then(() => { // ~45% of the distance on this spring: digits change as the cells cross
      if (done) return;
      lis().forEach(x => { const b = rank(x); if (oldRank.get(x) === newRank.get(x)) return;
        run(b.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-4px)' }], { duration: 120, easing: S, fill: 'forwards' }))
          .then(() => { if (done) return; setRank(x, newRank.get(x)); b.getAnimations().forEach(a => a.cancel());
            run(b.animate([{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }], { duration: 160, easing: E })); });
      });
    });
    await Promise.all(moves);
    if (done) return;
    await sleep(300); // let the rank digits land
    if (done) return;
    lis().forEach(x => { if (x !== li) x.style.zIndex = ''; setRank(x, newRank.get(x)); });
    li.getAnimations().forEach(a => a.cancel());
    run(li.animate([{ boxShadow: '0 0 0 1px rgba(127,163,255,.35), 0 4px 16px rgba(0,0,0,.4)' }, { boxShadow: '0 0 0 1px rgba(127,163,255,0), 0 4px 16px rgba(0,0,0,0)' }], { duration: 200, easing: S }));
  }
  async function doBeat() {
    busy = true; const t0 = performance.now();
    const next = (wi + 1) % words.length;
    const [team, add] = SCRIPT[beat++], li = byName(team), el = pts(li), from = val(li), to = from + add;
    swapWord(next);
    await until(t0 + LAND); // the result lands as the word settles
    if (done) return;
    li.querySelector('.fn-dl').textContent = '+' + add;
    li.classList.add('hl');
    // the last team this score passes: the cell overtakes the moment the ticking number goes past it
    const passed = lis().filter(x => x !== li && val(x) >= from && val(x) < to);
    const passAt = passed.length ? Math.max(...passed.map(val)) : null;
    let move = null;
    await count(el, from, to, Math.min(750, Math.max(450, 350 + add * 1.6)), passAt,
      () => { if (paused) return; move = overtake(li); });
    if (done) return;
    if (move) await move; else if (passAt != null) order(); // paused mid-beat: settle to the new order, no motion
    if (done) return;
    const last = beat >= SCRIPT.length;
    await sleep(last ? 1200 : 300);
    if (done) return;
    if (last) li.style.setProperty('--hlout', '1');
    li.classList.remove('hl');
    await sleep(last ? 600 : 400);
    clearCell(li); li.style.removeProperty('--hlout');
    anims = []; busy = false;
    if (last) { done = true; retire(); return; }
    queue(P - (performance.now() - t0));
  }
  function queue(ms) {
    clearTimeout(timer);
    timer = setTimeout(() => { timer = 0; if (done || busy) return; if (paused || !inView || document.hidden) return; doBeat(); }, Math.max(ms, 0));
  }
  function resume() { if (!done && !busy && !timer && !paused && inView && !document.hidden) queue(900); }

  if (!M.matches) return; // static final state from the HTML
  setStart();
  if (pz) {
    pz.hidden = false;
    const PZ = 'M2.5 1.5h2.5v9H2.5zM7 1.5h2.5v9H7z', PL = 'M3 1.5l7 4.5-7 4.5z', path = pz.querySelector('path');
    pz.addEventListener('click', () => {
      paused = !paused;
      pz.setAttribute('aria-label', (paused ? 'Play' : 'Pause') + ' animation');
      path.setAttribute('d', paused ? PL : PZ);
      if (paused) { clearTimeout(timer); timer = 0; } else resume();
    });
  }
  new IntersectionObserver(es => { inView = es[0].isIntersecting; if (!inView) { clearTimeout(timer); timer = 0; } else resume(); }, { threshold: .15 }).observe(hero);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { clearTimeout(timer); timer = 0; } else resume(); });
  M.addEventListener('change', () => { if (!M.matches) finalState(); });
  // first beat 3s after the shell's show() lifts .pre
  const start = () => queue(3000);
  const root = document.documentElement;
  if (!root.classList.contains('pre')) start();
  else new MutationObserver((_, o) => { if (!root.classList.contains('pre')) { o.disconnect(); start(); } }).observe(root, { attributes: true, attributeFilter: ['class'] });
})();
