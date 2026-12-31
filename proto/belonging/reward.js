// The reward follows the scroll position in both directions. No independent clock.
(() => {
  const stage = document.querySelector('.stage');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.createElement('figure');
  root.id = 'jersey-reward';
  root.hidden = true;
  root.innerHTML = `
    <style>
      #jersey-reward {
        position:absolute; z-index:2; top:50%; margin:0;
        /* Match the camera’s 14 × 7.875 view and the team ring’s +0.42 offset. */
        --unit:min(calc(100vw / 14),calc(100vh / 7.875));
        left:calc(69% + .42 * var(--unit));
        width:calc(4.2 * var(--unit)); height:calc(3.2 * var(--unit)); transform:translate(-50%,-50%);
        pointer-events:none; isolation:isolate; color:white;
      }
      #jersey-reward .pool {
        position:absolute; inset:-6%; border-radius:50%;
        background:radial-gradient(ellipse at 50% 42%,#688eff94 0%,#284bff47 21%,transparent 48%),
                   radial-gradient(ellipse at center,#04091ffa 0%,#040c23ea 34%,transparent 70%);
      }
      #jersey-reward .floor {
        position:absolute; width:56%; height:10%; left:22%; top:65%;
        background:radial-gradient(ellipse,#ffe7856e 0%,#fdb33322 28%,#2d6dff21 44%,transparent 70%);
      }
      #jersey-reward .wave {
        position:absolute; inset:24% 14%; border-radius:50%;
        border:1px solid #ffdf97; box-shadow:0 0 12px #f7bc4e7a,inset 0 0 12px #ffdf872e;
      }
      #jersey-reward .kit {
        position:absolute; height:63%; aspect-ratio:2/3; top:9%; left:34%;
        filter:drop-shadow(0 1.4vh 1.4vh #0009) drop-shadow(0 0 1.8vh #407cff69);
      }
      #jersey-reward img {display:block;width:100%;height:100%}
      #jersey-reward .glint {
        position:absolute; inset:0; mask:url(../../sportin-shirt.png) center / contain no-repeat;
        background:linear-gradient(112deg,transparent 37%,#ffffff15 42%,#ffffffe3 49%,#ffffff30 52%,transparent 60%) 100% 0 / 310% 100%;
        mix-blend-mode:screen;
      }
      #jersey-reward figcaption {
        position:absolute; top:76%; width:100%; display:flex; align-items:center;
        justify-content:center; gap:.52em; letter-spacing:-.03em; font-weight:500;
        font-size:clamp(13px,calc(.19 * var(--unit)),32px);
      }
      #jersey-reward svg {width:1.28em;height:1.28em;filter:drop-shadow(0 0 8px #ffc24155)}
      #jersey-reward .target, #jersey-reward .redeem {
        position:absolute; width:100%; text-align:center; top:2%; color:#c0d7fa; white-space:nowrap;
        font-size:clamp(11px,calc(.15 * var(--unit)),26px); font-variant-numeric:tabular-nums;
        text-shadow:0 2px 6px #000; letter-spacing:-.012em;
      }
      #jersey-reward .target b {color:#fff;font-weight:600}
      #jersey-reward .redeem {top:86%;color:#e2ebff}
    </style>
    <div class="pool"></div><div class="floor"><div class="wave"></div></div>
    <div class="kit"><img alt="" src="../../sportin-shirt.png"><div class="glint"></div></div>
    <div class="target">Sponsor challenge &nbsp;·&nbsp; <b></b> / 10.000 steps</div>
    <div class="redeem">Collect at the club shop.</div>
    <figcaption>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="11" fill="#ffda67"/>
        <path d="M7 12.5l3.3 3.2L17.6 8" stroke="#151936" fill="none" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1"/>
      </svg>
      SportIn jersey unlocked
    </figcaption>`;
  stage.append(root);
  const el = selector => root.querySelector(selector);
  const kit = el('.kit'), glint = el('.glint'), wave = el('.wave');
  const caption = el('figcaption'), check = el('path');
  const steps = el('.target b'), redeem = el('.redeem');
  const ease = (s, a, b) => {
    const t = Math.max(0, Math.min(1, (s-a)/(b-a)));
    return t*t*(3-2*t);
  };
  window.showReward = s => {
    if (s <= 5.41 || s >= 6.07) {
      if (!root.hidden) root.hidden = true;
      return;
    }
    root.hidden = false;
    const enter = ease(s,5.41,5.54), exit = ease(s,5.83,6.07);
    const reveal = ease(s,5.602,5.66), pulse = ease(s,5.58,5.82);
    const still = reduced.matches;
    const remaining = Math.ceil(1754*(1-ease(s,5.505,5.602)));
    const value = String(10000-remaining).replace(/(\d+)(\d{3})$/, '$1.$2');
    if(steps.textContent!==value)steps.textContent=value;
    redeem.style.opacity=ease(s,5.657,5.714);
    kit.style.opacity=.49+.51*reveal;
    root.style.opacity = enter*(1-exit);
    kit.style.transform = still ? 'none' :
      'translateY('+((1-enter)*10-exit*6-1.6*Math.sin(Math.PI*pulse))+'%) scale('+
      (.79+.21*enter-.14*exit)+')';
    glint.style.opacity = still ? 0 : .49*Math.sin(Math.PI*pulse);
    glint.style.backgroundPosition = (100-100*pulse)+'% 0';
    wave.style.opacity = still ? 0 : .72*Math.sin(Math.PI*pulse);
    wave.style.transform = 'scale('+(.62+.99*pulse)+')';
    caption.style.opacity = reveal;
    caption.style.transform = still ? 'none' : 'translateY('+(45*(1-reveal))+'%)';
    check.style.strokeDashoffset = still ? 0 : 1-ease(s,5.602,5.66);
  };
})();
