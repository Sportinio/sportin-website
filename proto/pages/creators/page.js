// Title highlight: corners frame "followers", travel to "community", then the wash and blue fill in.
(function () {
  var h = document.getElementById('crH1'); if (!h) return;
  var f = h.querySelector('.cr-frame'), w1 = document.getElementById('crW1'), w2 = document.getElementById('crW2');
  function place(w) { var a = h.getBoundingClientRect(), b = w.getBoundingClientRect(), p = 8;
    f.style.left = (b.left - a.left - p) + 'px'; f.style.top = (b.top - a.top - p + 4) + 'px';
    f.style.width = (b.width + 2 * p) + 'px'; f.style.height = (b.height + 2 * p - 6) + 'px'; }
  function snap() { f.classList.remove('snap'); void f.offsetWidth; f.classList.add('snap'); }
  var target = w1;
  addEventListener('resize', function () { f.style.transition = 'none'; place(target); void f.offsetWidth; f.style.transition = ''; });
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { target = w2; place(w2); f.classList.add('on'); h.classList.add('done'); return; }
  place(w1);
  setTimeout(function () { f.classList.add('on'); snap(); }, 400);
  setTimeout(function () { target = w2; place(w2); }, 1500);
  setTimeout(function () { snap(); h.classList.add('done'); }, 2300);
})();
// Creators hero v4, alive: the match ticks live, the chat plays out, the Garmin switch connects and syncs.
// Reduced motion: everything shows its final state and nothing loops.
(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (id) { return document.getElementById(id); };
  function set(el, txt) { if (!el || el.textContent === txt) return; el.textContent = txt; if (!reduce) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); } }
  function dots(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }

  // Match: time left counts down; scores, steps, likes and momentum move.
  var sc = [7.4, 6.6], st = [9120, 8240], lk = [126, 98], left = 4 * 3600 + 12 * 60 + 37;
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function drawMatch() {
    set($('mhS0'), sc[0].toFixed(1)); set($('mhS1'), sc[1].toFixed(1));
    set($('mhT0'), dots(st[0])); set($('mhT1'), dots(st[1]));
    var p = Math.round(sc[0] / (sc[0] + sc[1]) * 100);
    set($('mhP0'), p + '%'); set($('mhP1'), (100 - p) + '%');
    set($('mhGap'), Math.abs(sc[0] - sc[1]).toFixed(1) + ' MI gap');
    $('mhMk').style.left = p + '%';
  }
  function tick() { left--; $('mhTime').textContent = pad(left / 3600 | 0) + ':' + pad((left % 3600) / 60 | 0) + ':' + pad(left % 60); }
  function move() {
    if (document.hidden) return;
    var i = Math.random() < 0.55 ? 1 : 0; // the trailing team catches up a little, then the lead swings back
    sc[i] = Math.round((sc[i] + 0.1 + Math.random() * 0.2) * 10) / 10;
    st[i] += 120 + (Math.random() * 260 | 0); st[1 - i] += 40 + (Math.random() * 80 | 0);
    if (sc[0] > 9.4 || sc[1] > 9.4) { sc = [7.4, 6.6]; st = [9120, 8240]; }
    drawMatch();
    if (Math.random() < 0.5) {
      var j = Math.random() < 0.5 ? 0 : 1; lk[j]++; set($('mhL' + j), String(lk[j]));
      var h = document.querySelectorAll('.mh-meta .hrt')[j]; h.classList.remove('pop'); void h.getBoundingClientRect(); h.classList.add('pop');
    }
  }

  // Chat: messages arrive one by one, reactions count up, "You" types and replies, seen count grows.
  var chat = document.querySelector('.fl-chat'), steps = chat.querySelectorAll('.cs'), me = chat.querySelector('.ch-m.me'),
      seen = chat.querySelector('.seen'), r1 = chat.querySelector('.rx1'), r2 = chat.querySelector('.rx2'), timers = [];
  function at(ms, f) { timers.push(setTimeout(f, ms)); }
  function showStep(n) { steps.forEach(function (e) { if (+e.dataset.s === n) e.classList.add('in'); }); }
  function count(el, from, to, every) { var v = from; el.textContent = v; (function go() { if (v >= to) return; at(every, function () { v++; set(el, String(v)); el.parentNode.classList.remove('pop'); void el.offsetWidth; el.parentNode.classList.add('pop'); go(); }); })(); }
  function playChat() {
    timers.forEach(clearTimeout); timers = [];
    steps.forEach(function (e) { e.classList.remove('in'); }); me.classList.add('typing'); seen.textContent = '1';
    at(300, function () { showStep(1); });
    at(1200, function () { showStep(2); });
    at(2000, function () { showStep(3); count(r1, 9, 12, 380); count(r2, 4, 7, 450); });
    at(3600, function () { showStep(4); });
    at(5200, function () { me.classList.remove('typing'); });
    at(5900, function () { count(seen, 1, 4, 500); });
    at(11000, playChat);
  }

  // Wearables: Garmin off, switch flips on, "Syncing", then Active.
  var row = document.querySelectorAll('.fl-wear .wr-row')[1], tg = row.querySelector('.wr-tg'), stt = row.querySelector('.wr-st');
  function playWear() {
    row.classList.remove('is-on'); tg.classList.remove('on'); stt.textContent = 'Inactive';
    setTimeout(function () { tg.classList.add('on'); }, 1200);
    setTimeout(function () { row.classList.add('is-on'); stt.innerHTML = '<i class="wr-spin"></i>Syncing'; }, 1600);
    setTimeout(function () { stt.textContent = 'Active'; }, 3400);
  }

  drawMatch();
  if (reduce) { steps.forEach(function (e) { e.classList.add('in'); }); seen.textContent = '4'; return; }
  document.documentElement.classList.add('js-alive');
  setInterval(tick, 1000); setInterval(move, 2600);
  playChat();
  playWear(); setInterval(function () { if (!document.hidden) playWear(); }, 8000);
})();

// Header options (review only): ?h=1|2|3 picks one; the dark pill at the bottom switches between them.
(function () {
  var m = /[?&]h=([123])/.exec(location.search), v = m ? m[1] : '1', root = document.documentElement;
  root.classList.add('hv' + v);
  var hdr = document.getElementById('hdr'); if (!hdr) return;
  var logo = hdr.querySelector('.logo'), wm = document.createElement('img');
  wm.className = 'hv-wm'; wm.alt = ''; wm.src = '../../assets/site/logo/sportin-wordmark-' + (v === '3' ? 'blue' : 'black') + '.svg';
  logo.appendChild(wm);
  var nav = hdr.querySelector('.nav'), ink = nav.querySelector('.nav-ink'), pr = document.createElement('a');
  pr.href = 'pricing.html'; pr.textContent = 'Pricing'; nav.insertBefore(pr, ink);
  nav.querySelectorAll('a').forEach(function (a, i) { var n = document.createElement('sup'); n.className = 'hv-n'; n.textContent = '0' + (i + 1); a.appendChild(n); });
  var demo = hdr.querySelector('.hs .btn.pri'), x = document.createElement('span'); x.className = 'hv-x'; demo.appendChild(x);
  var go = document.createElement('a'); go.className = 'hv-cta2'; go.href = '#'; go.innerHTML = 'Start free<i aria-hidden="true">&rarr;</i>';
  demo.parentNode.appendChild(go);
  var bar = document.createElement('span'); bar.className = 'hv-bar'; bar.innerHTML = '<i></i>'; hdr.appendChild(bar);
  function onScroll() {
    root.classList.toggle('hv-sc', scrollY > 8);
    var max = document.documentElement.scrollHeight - innerHeight; bar.style.setProperty('--p', max > 0 ? (scrollY / max).toFixed(4) : 0);
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  var sw = document.createElement('nav'); sw.className = 'hv-switch'; sw.setAttribute('aria-label', 'Header options');
  sw.innerHTML = '<span>Header</span>' + ['1', '2', '3'].map(function (k) { return '<a href="?h=' + k + '"' + (k === v ? ' class="on"' : '') + '>' + k + '</a>'; }).join('');
  document.body.appendChild(sw);
})();
