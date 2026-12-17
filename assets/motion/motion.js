// Homepage motion: magnetic buttons, card spotlight and tilt, heading fade-in,
// shrinking menu, hero parallax, back to top. Mouse effects run on fine pointers only;
// everything is off when the device asks for reduced motion.
(() => {
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  const FX = ['fx-magnet', 'fx-spotlight', 'fx-tilt', 'fx-reveal', 'fx-shrink', 'fx-parallax', 'fx-totop'];
  root.classList.add(...FX);
  const on = (k) => root.classList.contains(k);

  // 1 Magnetic buttons
  if (fine && !reduced) {
    $$('.btn.pri').forEach((b) => {
      b.classList.add('fx-mag');
      const R = 80; // pull radius beyond the button edge, px
      const move = (e) => {
        if (!on('fx-magnet')) return;
        const r = b.getBoundingClientRect();
        const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        const dx = e.clientX - cx, dy = e.clientY - cy;
        const near = Math.abs(dx) < r.width / 2 + R && Math.abs(dy) < r.height / 2 + R;
        if (near) {
          b.classList.add('fx-on');
          b.style.setProperty('--fx-mx', (dx * 0.25).toFixed(1) + 'px');
          b.style.setProperty('--fx-my', (dy * 0.3).toFixed(1) + 'px');
        } else if (b.classList.contains('fx-on')) {
          b.classList.remove('fx-on');
          b.style.setProperty('--fx-mx', '0px');
          b.style.setProperty('--fx-my', '0px');
        }
      };
      addEventListener('pointermove', move, { passive: true });
    });
  }

  // 2 Spotlight and 3 Tilt on the four audience cards (homepage) and the three Why cells (League of Clubs)
  if (fine && !reduced) {
    $$('.wcard, .lg-why .step').forEach((c) => {
      c.classList.add('fx-host');
      const s = document.createElement('span');
      s.className = 'fx-spot';
      c.appendChild(s);
      c.addEventListener('pointermove', (e) => {
        const r = c.getBoundingClientRect();
        const x = e.clientX - r.left, y = e.clientY - r.top;
        c.style.setProperty('--fx-sx', x + 'px');
        c.style.setProperty('--fx-sy', y + 'px');
        if (on('fx-tilt')) {
          c.classList.add('fx-on');
          c.style.setProperty('--fx-ry', ((x / r.width - 0.5) * 8).toFixed(2) + 'deg');
          c.style.setProperty('--fx-rx', ((0.5 - y / r.height) * 8).toFixed(2) + 'deg');
        }
      });
      c.addEventListener('pointerleave', () => {
        c.classList.remove('fx-on');
        c.style.setProperty('--fx-rx', '0deg');
        c.style.setProperty('--fx-ry', '0deg');
      });
    });
  }

  // 4 Fade in on scroll: section titles, the audience cards, the footer.
  if (!reduced) {
    // Cards and footer keep their own draw-in animations; only headings and intro text fade in.
    const targets = $$('#explainer h2, #plays h2, #plays .sec-hd p, #where h2, #where .sec-hd p, '
      // League of Clubs headings and intro text
      + '#how .plh, #why .plh, #enrol h2, #enrol .desc, #sponsors h2, #sponsors .lg-ptn-tx p');
    const groups = new Map();
    targets.forEach((el) => {
      el.classList.add('fx-rv');
      const p = el.parentElement;
      const i = groups.get(p) || 0;
      groups.set(p, i + 1);
      el.style.setProperty('--fx-d', Math.min(i, 5) * 80 + 'ms');
    });
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('fx-in'); io.unobserve(e.target); } });
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
    targets.forEach((el) => {
      // Anything already on screen at load shows at once.
      if (el.getBoundingClientRect().top < innerHeight) el.classList.add('fx-in');
      else io.observe(el);
    });
  }

  // 6 Parallax and 7 Back to top share one scroll handler.
  const hbg = () => document.querySelector('#hero .rmap');
  const top = document.createElement('button');
  top.className = 'fx-top';
  top.type = 'button';
  top.setAttribute('aria-label', 'Back to top');
  top.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
  top.addEventListener('click', () => scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }));
  document.body.appendChild(top);
  let ticking = false;
  const onScroll = () => {
    ticking = false;
    const y = scrollY;
    const m = hbg(), hero = document.getElementById('hero');
    // Capped at the hero's height so the map never drifts into the next section.
    if (m && hero && !reduced) m.style.setProperty('--fx-py', on('fx-parallax') ? (Math.min(y, hero.offsetHeight) * 0.3).toFixed(1) + 'px' : '0px');
    top.classList.toggle('fx-show', y > innerHeight * 1.2);
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

})();
