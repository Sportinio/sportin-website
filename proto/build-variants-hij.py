#!/usr/bin/env python3
"""Build middle-section variants H, I, J from hero-site-x-g.html.

Only section.plays changes: its layout CSS, a little markup, one small script.
Header, hero, partners strip, the four cards and the footer are untouched.
Usage: build_variants.py <proto dir>
"""
import json
import re
import sys
from pathlib import Path

proto = Path(sys.argv[1])
src = (proto / "hero-site-x-g.html").read_text()

PLUS_L = ("url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='13' height='13'%3E"
          "%3Cpath d='M6.5 0v13M0 6.5h13' stroke='%230751FB' stroke-opacity='.55'/%3E%3C/svg%3E\")")
PLUS_D = ("url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='13' height='13'%3E"
          "%3Cpath d='M6.5 0v13M0 6.5h13' stroke='%236E9BFF' stroke-opacity='.65'/%3E%3C/svg%3E\")")

COMMON = """
/* ===== middle-section variants (H, I, J): shared ===== */
.plays.v{--fl:light-dark(rgba(7,81,251,.18),rgba(110,155,255,.22));--cell:light-dark(rgba(255,255,255,.82),rgba(13,18,32,.8));
  --tint:light-dark(rgba(7,81,251,.05),rgba(110,155,255,.07));--plus:%(PLUS_L)s}
:root[data-theme=dark] .plays.v{--plus:%(PLUS_D)s}
/* the scroll-driven plate swap is off in every variant */
.plays.v .plg{timeline-scope:none}
.plays.v .slot{position:relative;top:auto;height:auto;animation:none!important;opacity:1;visibility:visible;transform:none}
.plays.v .step{min-height:0;position:relative}
.plays.v .step h3{animation:none!important;color:var(--ink);font-weight:400}
.plays.v .stx{width:auto;max-width:none;margin:0}
.plays.v .stx::before{display:none}
@media(min-width:1100px){.plays.v .step,.plays.v .slot{margin-top:0}.plays.v .stx{max-width:none}}
.vnav{position:fixed;left:50%%;transform:translateX(-50%%);bottom:12px;white-space:nowrap;z-index:70;display:flex;gap:2px;padding:4px;border-radius:999px;font:600 12px/1 "Instrument Sans",sans-serif;
  background:light-dark(rgba(10,16,32,.86),rgba(238,241,247,.92));box-shadow:0 8px 24px -8px rgba(10,16,32,.4)}
.vnav a{padding:8px 11px;border-radius:999px;text-decoration:none;color:light-dark(rgba(255,255,255,.72),rgba(10,16,32,.7))}
.vnav a[aria-current]{background:var(--blue);color:#fff}
.vnav a:focus-visible{outline:2px solid #fff;outline-offset:1px}
""" % {"PLUS_L": PLUS_L, "PLUS_D": PLUS_D}

CSS_H = """
/* ===== H, framed rows: one hairline frame per step, text cell left, the visual fills the right cell ===== */
.vh .plg{row-gap:24px;column-gap:0;margin-top:64px}
.vh .step{align-items:stretch;border:1px solid var(--fl);background:var(--cell);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px)}
.vh .slot{display:grid;place-items:stretch;border:1px solid var(--fl);background:linear-gradient(var(--tint),var(--tint)),var(--cell);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px)}
.vh .stx{display:flex;flex-direction:column;width:100%}
.vh .chip{align-self:flex-start;margin-bottom:auto}
.vh .plate{max-width:none;border-radius:0;background:none;box-shadow:none;-webkit-backdrop-filter:none;backdrop-filter:none;display:flex;flex-direction:column;justify-content:center}
.vh .step::before,.vh .slot::before{content:"";position:absolute;inset:-7.5px;pointer-events:none;z-index:1}
@media(min-width:1100px){
 .vh .plg{grid-template-columns:minmax(0,1fr) minmax(0,1.2fr)}
 .vh .step{grid-column:1;padding:40px 48px 44px;border-right:0}
 .vh .slot{grid-column:2;min-height:404px}
 .vh .s1,.vh .p1{grid-row:1}.vh .s2,.vh .p2{grid-row:2}.vh .s3,.vh .p3{grid-row:3}
 .vh .step h3{margin-top:56px;font-size:40px;line-height:48px;letter-spacing:-1px}
 .vh .step p{max-width:42ch}
 .vh .plate{padding:36px 56px 60px}
 @media(prefers-reduced-motion:no-preference){.vh .fstage{height:240px}}
 .vh .step::before{background:var(--plus) left top/13px no-repeat,var(--plus) left bottom/13px no-repeat}
 .vh .slot::before{background:var(--plus) right top/13px no-repeat,var(--plus) right bottom/13px no-repeat}
}
@media(max-width:1099px){
 .vh .plg{row-gap:0;margin-top:40px}
 .vh .step{grid-column:1;grid-row:auto;margin-top:20px;padding:20px 20px 28px;border-bottom:0}
 .vh .s1{margin-top:0}
 .vh .slot{grid-column:1;grid-row:auto;margin-top:0}
 .vh .step h3{margin-top:28px;font-size:28px;line-height:36px;letter-spacing:-.6px}
 .vh .plate{padding:24px 20px 72px}
 .vh .step::before{background:var(--plus) left top/13px no-repeat,var(--plus) right top/13px no-repeat}
 .vh .slot::before{background:var(--plus) left bottom/13px no-repeat,var(--plus) right bottom/13px no-repeat}
}
"""

CSS_H += """
@media(min-width:1100px) and (max-width:1199px){
 .vh .step{padding:32px 32px 36px}
 .vh .step h3{margin-top:40px;font-size:32px;line-height:40px;letter-spacing:-.6px}
 .vh .plate{padding:28px 32px 60px}
}
"""

CSS_H += """
/* H reveal, drawn by scroll: each row starts as its top-left plus mark. As the row scrolls in, a line runs from that
   mark along the top edge to the far corner, then the rectangle opens downward to the bottom marks. The script below
   does the drawing (a clip on each cell, set from the scroll position). When a cell is fully open its content comes
   in once, on a timer, never tied to scroll, so text is never left half-faded. A drawn row stays drawn.
   While a cell is being drawn its hairline is a clearer blue, and it settles back to the frame colour afterwards.
   The finished section is the default: without the script, or under reduced motion, nothing is held back.
   Content is held with opacity only, so the words stay in the page for search and screen readers. */
@media(prefers-reduced-motion:no-preference){
 .vh .step,.vh .slot{transition:border-color .6s var(--S)}
 .vh .hhold{--fl:light-dark(rgba(7,81,251,.5),rgba(110,155,255,.55))}
 .vh .hhold>.stx,.vh .hhold>.plate{opacity:0}
 .vh .step.hin .chip{animation:hrise .6s var(--E) .15s backwards}
 .vh .step.hin h3{animation:hrise .6s var(--E) .23s backwards!important}
 .vh .step.hin .stx>p{animation:hrise .6s var(--E) .31s backwards}
 .vh .slot.hin .pv{animation:hsettle .55s var(--E) .27s backwards}
 .vh .slot.hin .ppz{animation:hfade .4s linear .4s backwards}
}
/* Build layer: while a row's placeholder is being drawn it is shown the way a design tool shows a shape being
   dragged out: dashed guides through the edges in play, a selection outline with square corner handles, and a
   size label that counts with the shape. No cursors. It covers the placeholder only and fades out as the content
   comes in. Added by the script, hidden from assistive tech, never in the way of clicks. */
.vh .plg{position:relative}
.vh .hbx{position:absolute;left:0;top:0;width:0;height:0;pointer-events:none;z-index:3;transition:opacity .2s linear}
.vh .hbx.hbo{opacity:0!important}
.vh .hbx>*{position:absolute;left:0;top:0;display:block;box-sizing:border-box}
.vh .hbg{border:0 dashed light-dark(rgba(7,81,251,.42),rgba(110,155,255,.5))}
.vh .hbg.gh{border-top-width:1px}
.vh .hbg.gv{top:-40px;border-left-width:1px}
.vh .hbs{border:1px solid var(--rot)}
.vh .hbh{width:7px;height:7px;margin:-3.5px 0 0 -3.5px;background:var(--bg);border:1px solid var(--rot)}
.vh .hbd{padding:2px 6px;border-radius:4px;background:var(--rot);color:light-dark(#fff,#0A1020);font:600 11px/16px "Instrument Sans",sans-serif;
  letter-spacing:0;font-variant-numeric:tabular-nums;white-space:nowrap}
@media print{.vh .step,.vh .slot{clip-path:none!important}.vh .hhold>.stx,.vh .hhold>.plate{opacity:1}.vh .hbx{display:none}}
@keyframes hrise{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}
@keyframes hsettle{from{opacity:0;transform:scale(.97)}to{opacity:1;transform:none}}
@keyframes hfade{from{opacity:0}to{opacity:1}}
"""

JS_H = """<script>
/* H reveal, drawn by scroll. A row is a text cell and its visual cell (side by side on desktop, stacked on phones).
   Progress p runs 0 to 1 while the row's top travels up from near the bottom of the screen:
     p = 0          only the top-left plus mark shows
     p 0 to LINE    a line runs along the row's top edge to the far corner (the far plus mark appears on arrival)
     p LINE to 1    the rectangle opens downward to the bottom marks
   A build layer rides on top while the row is drawn: guides, a selection outline with handles, a size label.
   Each cell is clipped to its share of that shape. When a cell is fully open the clip is removed and its content
   plays in once. Open cells never close again. Rows already fully on screen at load are left alone; a row partly on
   screen at load starts from its plus mark and draws up to where the scroll position puts it.
   Keyboard focus landing inside a held cell opens its row straight away. Reduced motion: none of this runs. */
(function(){
  var sec=document.querySelector('.plays.vh');
  if(!sec||!window.requestAnimationFrame||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  var LINE=.4,rows=[],raf=0,grid=sec.querySelector('.plg');
  if(!grid)return;
  function clamp(v){return v<0?0:v>1?1:v}
  function measure(row){
    var a=row.cells[0].getBoundingClientRect(),b=row.cells[1].getBoundingClientRect();
    row.r=[a,b];row.x0=Math.min(a.left,b.left);row.y0=Math.min(a.top,b.top);
    row.W=Math.max(a.right,b.right)-row.x0;row.H=Math.max(a.bottom,b.bottom)-row.y0;
    var g=grid.getBoundingClientRect();row.gx=row.x0-g.left;row.gy=row.y0-g.top;
    return row.force?1:clamp((innerHeight*.95-row.y0)/Math.min(row.H,innerHeight*.6));
  }
  function open(row,i){
    var c=row.cells[i];row.open[i]=true;
    c.style.clipPath='';c.classList.remove('hhold');c.classList.add('hin');
  }
  function draw(row){
    var a=clamp(row.p/LINE),b=clamp((row.p-LINE)/(1-LINE));
    var X=Math.max(6,a*row.W),Y=b*row.H+1; /* the clip edge sits on the selection outline of the build layer */
    row.cells.forEach(function(c,i){
      if(row.open[i])return;
      var rc=row.r[i],cx=rc.left-row.x0,cy=rc.top-row.y0,w=rc.width,h=rc.height;
      var top=cy<1,r=Math.min(X-cx,w+8),bt=Math.min(Y-cy,h+8);
      if(row.p>=1||(X-cx>=w-.5&&Y-cy>=h+.5)){open(row,i);return;}
      var ln=top&&cx<1,rn=top&&cx+w>row.W-1&&X-cx>=w-.5,pts;
      if(rn)r=w+8;
      if(bt<=(top?-8:0)||(r<=0&&!ln)){c.style.clipPath='inset(50%)';return;}
      if(bt>=6||(!ln&&!rn))pts=[[-8,-8],[r,-8],[r,bt],[-8,bt]];
      else{
        pts=[[-8,-8],[r,-8]];
        if(rn)pts.push([r,6],[w-6,6],[w-6,bt]);else pts.push([r,bt]);
        if(ln)pts.push([6,bt],[6,6],[-8,6]);else pts.push([-8,bt]);
      }
      c.style.clipPath='polygon('+pts.map(function(q){return q[0].toFixed(1)+'px '+q[1].toFixed(1)+'px'}).join(',')+')';
    });
  }
  function px(v){return v.toFixed(1)+'px'}
  function layer(row){
    var el=document.createElement('div'),k=row.k={};
    el.className='hbx';el.setAttribute('aria-hidden','true');
    function add(tag,cls){var n=document.createElement(tag);n.className=cls;el.appendChild(n);return n}
    k.el=el;k.gt=add('i','hbg gh');k.gb=add('i','hbg gh');k.gl=add('i','hbg gv');k.gr=add('i','hbg gv');
    k.sel=add('i','hbs');k.h=[add('i','hbh'),add('i','hbh'),add('i','hbh'),add('i','hbh')];k.dim=add('b','hbd');
    grid.appendChild(el);
  }
  function build(row){
    var k=row.k;if(!k)return;
    var a=clamp(row.p/LINE),b=clamp((row.p-LINE)/(1-LINE)),sx=a*row.W,sy=b*row.H,vw=document.documentElement.clientWidth;
    /* on phones the text cell opens first: the box then starts under it, so it never frames finished content */
    var oy=0;row.open.forEach(function(o,i){if(o)oy=Math.max(oy,row.r[i].bottom-row.y0)});
    var hy=Math.max(0,sy-oy);
    var e=k.el.style;e.left=px(row.gx);e.top=px(row.gy);e.opacity=clamp(row.p/.05).toFixed(2);
    [k.gt,k.gb].forEach(function(n){n.style.left=px(-row.x0);n.style.width=px(vw)});
    [k.gl,k.gr].forEach(function(n){n.style.height=px(row.H+80)});
    k.gt.style.transform='translateY('+px(oy)+')';
    k.gb.style.transform='translateY('+px(oy+hy)+')';k.gb.style.opacity=b>0?1:0;
    k.gr.style.transform='translateX('+px(sx)+')';
    var s=k.sel.style;s.transform='translateY('+px(oy)+')';s.width=px(sx);s.height=px(hy);s.borderWidth=hy<2?'1px 0 0 0':'1px';
    [[0,oy],[sx,oy],[0,oy+hy],[sx,oy+hy]].forEach(function(q,i){
      k.h[i].style.transform='translate('+px(q[0])+','+px(q[1])+')';k.h[i].style.opacity=i>1&&hy<4?0:1;
    });
    k.dim.style.transform='translate('+px(sx/2)+','+px(oy+hy+10)+') translateX(-50%)';
    var t=Math.round(sx)+' \u00d7 '+Math.round(hy);if(k.t!==t){k.t=t;k.dim.textContent=t;}
  }
  function unbuild(row){
    var k=row.k;if(!k)return;row.k=null;
    k.el.classList.add('hbo');setTimeout(function(){if(k.el.parentNode)k.el.parentNode.removeChild(k.el)},260);
  }
  function done(row){return row.open[0]&&row.open[1]}
  function tick(){
    raf=0;var more=false;
    rows.forEach(function(row){
      var t=measure(row),d=t-row.p;
      row.p=Math.abs(d)<.002?t:row.p+d*.2;
      if(row.p!==t)more=true;
      draw(row);build(row);
      if(done(row))unbuild(row);
    });
    rows=rows.filter(function(row){return !done(row)});
    if(!rows.length){removeEventListener('scroll',kick);removeEventListener('resize',kick);sec.removeEventListener('focusin',focus);}
    else if(more)kick();
  }
  function kick(){if(!raf)raf=requestAnimationFrame(tick)}
  function focus(e){
    rows.forEach(function(row){
      if(row.cells[0].contains(e.target)||row.cells[1].contains(e.target)){row.force=true;kick();}
    });
  }
  [1,2,3].forEach(function(n){
    var cells=[sec.querySelector('.s'+n),sec.querySelector('.p'+n)];
    if(!cells[0]||!cells[1])return;
    var row={cells:cells,open:[false,false],p:0,force:false};
    row.p=measure(row);
    if(row.p>=1)return;
    cells.forEach(function(c){c.classList.add('hhold')});
    row.p=0;rows.push(row);layer(row);draw(row);build(row);
  });
  if(!rows.length)return;
  addEventListener('scroll',kick,{passive:true});addEventListener('resize',kick);
  sec.addEventListener('focusin',focus);
  kick();
})();
</script>
"""

CSS_I = """
/* ===== I, sticky rail: the heading and a three-item rail stay put on the left; the steps scroll past on the right ===== */
.vi .rnav{display:none}
.vi .step{scroll-margin-top:calc(var(--hh) + 24px)}
@media(min-width:1100px){
 .vi .plg{grid-template-columns:280px minmax(0,1.05fr) minmax(0,1.1fr);column-gap:0;row-gap:0;margin-top:0}
 .vi .rail{grid-column:1;grid-row:1/4;position:sticky;top:calc(var(--hh) + 40px);align-self:start;padding:64px 40px 64px 0}
 .vi .plh{margin:0;text-align:left;font-size:34px;line-height:42px;letter-spacing:-.8px}
 .vi .rnav{display:flex;flex-direction:column;margin-top:40px}
 .vi .rnav a{position:relative;display:flex;align-items:baseline;gap:14px;padding:14px 0;text-decoration:none;font:400 20px/28px var(--title);letter-spacing:-.2px;
   color:var(--ink3);border-bottom:1px dashed var(--fl);transition:color .3s var(--E)}
 .vi .rnav a i{font:600 12px/16px "Instrument Sans",sans-serif;font-style:normal;letter-spacing:0;color:var(--ink3);transition:color .3s var(--E)}
 .vi .rnav a::after{content:"";position:absolute;left:0;right:0;bottom:-1px;height:2px;background:var(--rot);transform:scaleX(0);transform-origin:left;transition:transform .45s var(--E)}
 .vi .rnav a:hover,.vi .rnav a.on{color:var(--ink)}
 .vi .rnav a.on i{color:var(--rot)}
 .vi .rnav a.on::after{transform:none}
 .vi .rnav a:focus-visible{outline:2px solid var(--rot);outline-offset:4px;border-radius:4px}
 .vi .step{grid-column:2;padding:72px 40px 72px 48px;border-left:1px dashed var(--fl);align-items:center}
 .vi .slot{grid-column:3;padding:56px 0;display:grid;place-items:center}
 .vi .s1,.vi .p1{grid-row:1}.vi .s2,.vi .p2{grid-row:2}.vi .s3,.vi .p3{grid-row:3}
 .vi .s2,.vi .s3,.vi .p2,.vi .p3{border-top:1px solid var(--fl)}
 /* the marker on the rail line, one per step */
 .vi .step::before{content:"";position:absolute;left:-5.5px;top:50%;width:10px;height:10px;margin-top:-5px;border-radius:50%;background:var(--bg);box-shadow:inset 0 0 0 2px var(--fl);transition:background-color .3s var(--E),box-shadow .3s var(--E)}
 .vi .step.on::before{background:var(--rot);box-shadow:0 0 0 5px light-dark(rgba(7,81,251,.14),rgba(110,155,255,.2))}
 .vi .step h3{font-size:34px;line-height:42px;letter-spacing:-.8px}
 .vi .step p{max-width:38ch}
 .vi .plate{max-width:none;border-radius:20px;padding:28px 28px 72px}
 @media(prefers-reduced-motion:no-preference){.vi .fstage{height:230px}}
}
@media(max-width:1099px){.vi .plg{margin-top:0}.vi .rail{grid-column:1;margin-bottom:40px}}
"""

CSS_I += """
@media(min-width:1100px) and (max-width:1199px){
 .vi .plg{grid-template-columns:220px minmax(0,1fr) minmax(0,1.1fr)}
 .vi .rail{padding-right:24px}
 .vi .plh{font-size:28px;line-height:36px;letter-spacing:-.6px}
 .vi .rnav a{font-size:17px;line-height:24px}
 .vi .step{padding:56px 28px 56px 32px}
 .vi .step h3{font-size:28px;line-height:36px;letter-spacing:-.6px}
 .vi .step p{font-size:16px;line-height:24px}
 .vi .plate{padding:20px 20px 68px}
}
"""

CSS_J = """
/* ===== J, one stage: three tabs on the left, one large stage on the right; the whole section fits one screen ===== */
.vj .tabhit{display:none}
@media(min-width:1100px){
 .vj .plg{position:relative;display:grid;grid-template-columns:minmax(0,2fr) minmax(0,3fr);grid-template-rows:auto auto 1fr;column-gap:0;row-gap:0;
   min-height:520px;margin-top:56px;border:1px solid var(--fl);
   background:linear-gradient(to right,transparent calc(40% - .5px),var(--fl) calc(40% - .5px) calc(40% + .5px),transparent calc(40% + .5px)),
     linear-gradient(to right,transparent 40%,var(--tint) 40%),var(--cell);
   -webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px)}
 .vj .plg::before{content:"";position:absolute;inset:-8.5px;pointer-events:none;z-index:1;
   background:var(--plus) left top/13px no-repeat,var(--plus) right top/13px no-repeat,var(--plus) left bottom/13px no-repeat,var(--plus) right bottom/13px no-repeat}
 .vj .step{grid-column:1;display:block;padding:36px 40px 36px 36px;border-bottom:1px solid var(--fl)}
 .vj .s3{border-bottom:0}
 .vj .s1{grid-row:1}.vj .s2{grid-row:2}.vj .s3{grid-row:3}
 .vj .stx{display:grid;grid-template-columns:auto minmax(0,1fr);column-gap:16px;align-items:start}
 .vj .chip{margin-top:6px}
 .vj .step h3{grid-column:2;margin:0;font-size:28px;line-height:36px;letter-spacing:-.5px;color:var(--ink3);transition:color .3s var(--E)}
 .vj .step.on h3,.vj .step:hover h3{color:var(--ink)}
 .vj .pw{grid-column:2;display:grid;grid-template-rows:0fr;transition:grid-template-rows .5s var(--E)}
 .vj .pwi{overflow:hidden;min-height:0;opacity:0;transition:opacity .3s var(--E)}
 .vj .step p{margin:12px 0 0;font-size:16px;line-height:24px;max-width:40ch}
 .vj .step.on .pw{grid-template-rows:1fr}
 .vj .step.on .pwi{opacity:1;transition-delay:.12s}
 /* the playhead: the frame's left edge fills down the active tab, then the next tab opens */
 .vj .step::before,.vj .step::after{content:"";position:absolute;left:-1px;top:0;bottom:0;width:3px;background:var(--rot);transform:scaleY(0);transform-origin:top}
 .vj .step::before{background:light-dark(rgba(7,81,251,.2),rgba(110,155,255,.28))}
 .vj .step.on::before{transform:none}
 .vj .step.on::after{transform:none}
 .vj.auto .step.on::after{animation:tabfill 7s linear both}
 .vj.paused .step.on::after,.vj .plg:hover .step.on::after,.vj .plg:focus-within .step.on::after{animation-play-state:paused}
 .vj .tabhit{display:block;position:absolute;inset:0;z-index:2;width:100%;border:0;padding:0;background:none;cursor:pointer;-webkit-tap-highlight-color:transparent}
 .vj .tabhit:focus-visible{outline:2px solid var(--rot);outline-offset:-4px}
 .vj .slot{position:absolute;grid-column:2;grid-row:1/4;left:0;right:0;top:0;bottom:0;padding:32px 56px;display:grid;grid-template-columns:minmax(0,1fr);place-items:center;
   opacity:0;visibility:hidden;transform:translateY(10px);transition:opacity .4s var(--E),transform .4s var(--E),visibility 0s .4s}
 .vj .slot.on{opacity:1;visibility:visible;transform:none;transition:opacity .5s var(--E) .08s,transform .5s var(--E) .08s}
 .vj .plate{max-width:620px;border-radius:20px}
 @media(prefers-reduced-motion:no-preference){.vj .fstage{height:250px}}
}
@keyframes tabfill{from{transform:scaleY(0)}to{transform:none}}
@media(prefers-reduced-motion:reduce){.vj.auto .step.on::after{animation:none}.vj .slot,.vj .slot.on,.vj .pw,.vj .pwi{transition:none}}
"""

CSS_J += """
@media(min-width:1100px) and (max-width:1199px){
 .vj .step{padding:28px 28px 28px 24px}
 .vj .step h3{font-size:24px;line-height:32px}
 .vj .slot{padding:24px 28px}
}
"""

JS_I = """
<script>
(()=>{
/* I: the rail marks the step in the middle of the screen */
const P=document.getElementById('plays');if(!P)return;
const steps=[...P.querySelectorAll('.step')],links=[...P.querySelectorAll('.rnav a')];
const mark=i=>{steps.forEach((s,j)=>s.classList.toggle('on',j===i));links.forEach((a,j)=>{a.classList.toggle('on',j===i);if(j===i)a.setAttribute('aria-current','step');else a.removeAttribute('aria-current')})};
mark(0);
new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)mark(steps.indexOf(e.target))}),{rootMargin:'-45% 0px -45% 0px'}).observe&&steps.forEach((s,_,a)=>{});
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)mark(steps.indexOf(e.target))}),{rootMargin:'-45% 0px -45% 0px'});steps.forEach(s=>io.observe(s));
})();
</script>
"""

JS_J = """
<script>
(()=>{
/* J: three tabs, one stage. The active tab's left edge fills in 7 s, then the next tab opens. The fill holds while the
   pointer or keyboard focus is inside the frame, while the section is off screen and while the plate motion is paused.
   Reduced motion: no fill and no auto-advance; the tabs still open on click. Below 1100 px the tabs are off and
   every step shows with its plate. */
const P=document.getElementById('plays');if(!P)return;
const steps=[...P.querySelectorAll('.step')],slots=[...P.querySelectorAll('.slot')];
const wide=matchMedia('(min-width:1100px)'),rm=matchMedia('(prefers-reduced-motion: reduce)');
let cur=0;
function open(i){cur=i;
 steps.forEach((s,j)=>{s.classList.toggle('on',j===i);s.querySelector('.tabhit').setAttribute('aria-expanded',String(j===i))});
 slots.forEach((s,j)=>s.classList.toggle('on',j===i));
 P.classList.remove('auto');void P.offsetWidth;if(!rm.matches)P.classList.add('auto')}
steps.forEach((s,i)=>{const b=document.createElement('button');b.type='button';b.className='tabhit';
 b.setAttribute('aria-labelledby',s.getAttribute('aria-labelledby'));b.setAttribute('aria-controls','pw'+(i+1));
 b.addEventListener('click',()=>open(i));s.prepend(b)});
P.addEventListener('animationend',e=>{if(e.animationName==='tabfill'&&wide.matches)open((cur+1)%steps.length)});
open(0);
})();
</script>
"""

# fix the accidental double observer in JS_I (kept simple: one observer)
JS_I = JS_I.replace(
    "new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)mark(steps.indexOf(e.target))}),{rootMargin:'-45% 0px -45% 0px'}).observe&&steps.forEach((s,_,a)=>{});\n",
    "")


def must_replace(text, old, new, count=1):
    assert text.count(old) == count, f"expected {count} of {old[:60]!r}, found {text.count(old)}"
    return text.replace(old, new)


def vnav(cur):
    items = [("g", "G now"), ("h", "H rows"), ("i", "I rail"), ("j", "J stage")]
    here = ' aria-current="page"'
    links = "".join(
        '<a href="hero-site-x-%s.html"%s>%s</a>' % (k, here if k == cur else "", label) for k, label in items)
    return f'<nav class="vnav" aria-label="Prototype versions">{links}</nav>\n'


def build(key, css, markup_fn, js, nav=True):
    t = src
    css = re.sub(r"\.v%s(?=[ .])" % key, ".plays.v%s" % key, css)
    t = must_replace(t, "<title>SportIn — 2027 version G (prototype)</title>",
                     f"<title>SportIn — 2027 version {key.upper()} (prototype)</title>")
    bp = lambda x: x.replace("max-width:1199px", "max-width:1099px").replace("min-width:1100px", "min-width:960px").replace("max-width:1099px){.plays.v", "max-width:959px){.plays.v").replace("@media(max-width:1099px){\n", "@media(max-width:959px){\n")
    css, js = bp(css), bp(js)
    t = must_replace(t, "</style>\n</head>", bp(COMMON) + css + "</style>\n</head>")
    t = must_replace(t, '<section class="plays" id="plays"', f'<section class="plays v v{key}" id="plays"')
    t = markup_fn(t)
    t = must_replace(t, "</body>\n</html>", js + (vnav(key) if nav else "") + "</body>\n</html>")
    (proto / f"hero-site-x-{key}.html").write_text(t)
    print("wrote", proto / f"hero-site-x-{key}.html", len(t))


def markup_h(t):
    return t


H2 = '<h2 class="plh" id="playsT">How your community becomes a season</h2>'


def markup_i(t):
    # the heading moves into the rail; the rail labels are the three feature names already used in the copy
    t = must_replace(t, "  " + H2 + "\n", "")
    rail = ('<div class="rail">' + H2 +
            '<nav class="rnav" aria-label="Steps">'
            '<a href="#st1"><i>1/3</i><span data-ph>Formats</span></a>'
            '<a href="#st2"><i>2/3</i><span data-ph>Movement Index</span></a>'
            '<a href="#st3"><i>3/3</i><span data-ph>AI Storytelling</span></a>'
            '</nav></div>\n    ')
    t = must_replace(t, '<div class="plg">\n    ', '<div class="plg">\n    ' + rail)
    for n in "123":
        t = must_replace(t, f'<article class="step s{n}" aria-labelledby="stT{n}">',
                         f'<article class="step s{n}" id="st{n}" aria-labelledby="stT{n}">')
    return t


def markup_j(t):
    # wrap each step paragraph so it can open and close without a layout jump
    for n in "123":
        pat = re.compile(r'(<article class="step s%s" aria-labelledby="stT%s"><div class="stx">.*?</h3>)(<p>.*?</p>)(</div></article>)' % (n, n))
        assert len(pat.findall(t)) == 1
        t = pat.sub(lambda m: f'{m.group(1)}<div class="pw" id="pw{n}"><div class="pwi">{m.group(2)}</div></div>{m.group(3)}', t)
    return t


build("h", CSS_H, markup_h, JS_H, nav=False)  # H is the chosen version: it stands alone, no version switcher
build("i", CSS_I, markup_i, JS_I)
build("j", CSS_J, markup_j, JS_J)


# ---------------------------------------------------------------------------------------------------------------
# Partner strip versions (Adrian, 2026-12-08: "3 versions for Trusted by brands, clubs & communities", "I don't like
# the blue placeholder"). Built on top of the finished H page; H itself is not changed. Same seven real logo files,
# one colour, still; only the surface under them changes. Each version is a class on .pstrip.
PLUS_L = re.search(r"\.plays\.v\{[^}]*--plus:(url\(\"[^\"]+\"\))", COMMON).group(1)
PLUS_D = re.search(r":root\[data-theme=dark\] \.plays\.v\{--plus:(url\(\"[^\"]+\"\))", COMMON).group(1)

CSS_P = """
/* ===== partner strip versions: shared reset of the blue glass panel ===== */
.boards .pstrip.pv{border-radius:0;padding:0}
.boards .pstrip.pv .pl{color:var(--ink3)}
.boards .pstrip.pv .plogo{background:light-dark(#0A1020,#EEF1F7);opacity:.68}
@media(forced-colors:active){.boards .pstrip.pv .plogo{background:CanvasText;opacity:1}}

/* 1, bare: no surface at all. The caption and the logos sit straight on the page, the way the reference does it. */
.boards .pstrip.pv1{padding:8px 0 4px}
.boards .pstrip.pv1::before,.boards .pstrip.pv1::after{display:none}
.boards .pstrip.pv1 .pl{margin-bottom:22px}
.boards .pstrip.pv1 .plist li{border:0!important}

/* 2, framed: the strip joins the frame language of the rows below. Hairline frame, plus marks on the corners,
   the caption in its own cell on the left, one logo per cell. */
.boards .pstrip.pv2{--fl:light-dark(rgba(7,81,251,.18),rgba(110,155,255,.22));--plus:PLUS_L;
  display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,7fr);align-items:stretch;text-align:left;
  border:1px solid var(--fl);background:light-dark(rgba(255,255,255,.82),rgba(13,18,32,.8));-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px)}
:root[data-theme=dark] .boards .pstrip.pv2{--plus:PLUS_D}
.boards .pstrip.pv2::before{inset:-7.5px;z-index:1;border-radius:0;-webkit-backdrop-filter:none;backdrop-filter:none;
  background:var(--plus) left top/13px no-repeat,var(--plus) right top/13px no-repeat,var(--plus) left bottom/13px no-repeat,var(--plus) right bottom/13px no-repeat}
.boards .pstrip.pv2::after{display:none}
.boards .pstrip.pv2 .pl{margin:0;padding:18px 24px;display:flex;align-items:center;font-size:14px;line-height:20px;color:var(--ink);border-right:1px solid var(--fl);text-wrap:balance}
.boards .pstrip.pv2 .plist li{height:76px;border-color:var(--fl)}
@media(max-width:1099px){
 .boards .pstrip.pv2{grid-template-columns:minmax(0,1fr)}
 .boards .pstrip.pv2 .pl{justify-content:center;text-align:center;padding:14px 20px;border-right:0;border-bottom:1px solid var(--fl)}
 .boards .pstrip.pv2 .plist{row-gap:0}
 .boards .pstrip.pv2 .plist li{height:64px}
 .boards .pstrip.pv2 .plist li:nth-child(n+5){border-top:1px solid var(--fl)}
}
@media(max-width:599px){.boards .pstrip.pv2 .plist li{height:56px}}
@media(prefers-reduced-transparency:reduce),(prefers-contrast:more){.boards .pstrip.pv2{background:light-dark(#FFFFFF,#101626);-webkit-backdrop-filter:none;backdrop-filter:none}}

/* 3, glass: the same rounded panel as now, in the hero card's neutral frosted glass instead of blue. */
.boards .pstrip.pv3{border-radius:24px;padding:20px 32px 24px}
.boards .pstrip.pv3::before{background:light-dark(rgba(255,255,255,.7),rgba(16,20,31,.7))}
.boards .pstrip.pv3::after{box-shadow:inset 0 0 0 1px light-dark(rgba(10,16,32,.08),rgba(255,255,255,.12))}
.boards .pstrip.pv3 .plist li{border-color:var(--line)}
@media(max-width:767px){.boards .pstrip.pv3{border-radius:20px}}
@media(max-width:599px){.boards .pstrip.pv3{padding:16px 20px 20px}}
@media(prefers-reduced-transparency:reduce),(prefers-contrast:more){.boards .pstrip.pv3::before{background:light-dark(#FFFFFF,#10141F)}}
""".replace("PLUS_L", PLUS_L).replace("PLUS_D", PLUS_D)


# 4, glass tiles (Adrian, 2026-12-08: "an individual glass effect from the placeholder of the logo, and we make the logo
# color", "the same glass effect for ... those three big rows"). Each logo sits on its own tile of the hero card's glass
# (grain, a pale veil, blur, a light rim), and the logos are the real colour files from the website repo
# (sportin-website/partners, trimmed copies made by prep-partner-colour.py). The three rows take the same glass; their
# frame, plus marks and scroll-built reveal stay. Dark theme keeps the one-colour logos: several marks are black or
# dark blue and would vanish on dark glass.
NOISE = re.search(r'\.copy::before\{background:(url\("data:image/svg\+xml,[^"]+"\))', src).group(1)
GLASS = """
.boards .pstrip.pv4,.plays.vh.gl{
  --gl-bg:NOISE,linear-gradient(light-dark(rgba(255,255,255,.34),rgba(255,255,255,.05)),light-dark(rgba(255,255,255,.48),rgba(255,255,255,.03)));
  --gl-rim:inset 0 0 0 1px light-dark(rgba(255,255,255,.7),rgba(255,255,255,.14)),inset 0 1px 0 light-dark(rgba(255,255,255,.9),rgba(255,255,255,.22));
  --gl-solid:light-dark(#FFFFFF,#101626);--gl-r:0px;
  /* one small neutral drop shadow, straight down and tucked under the edge: no sideways bleed, so two cells that
     share an edge do not shade each other, and it stays a shadow, not a glow (brand rule) */
  --gl-drop:0 10px 14px -12px light-dark(rgba(10,16,32,.26),rgba(0,0,0,.6))}

.boards .pstrip.pv4{padding:8px 0 4px}
.boards .pstrip.pv4::before,.boards .pstrip.pv4::after{display:none}
.boards .pstrip.pv4 .pl{margin-bottom:20px}
.boards .pstrip.pv4 .plist{gap:12px}
.boards .pstrip.pv4 .plist li{height:76px;border:0!important;border-radius:var(--gl-r);background:var(--gl-bg);
  -webkit-backdrop-filter:blur(20px) saturate(140%);backdrop-filter:blur(20px) saturate(140%);
  box-shadow:var(--gl-rim),0 0 0 1px light-dark(rgba(10,16,32,.06),rgba(255,255,255,.06)),var(--gl-drop)}
.boards .pstrip.pv4 .plc{display:block;width:auto;height:calc(var(--h) * 1.2);aspect-ratio:var(--ar)}
.boards .pstrip.pv4 .plogo{display:none}
:root[data-theme=dark] .boards .pstrip.pv4 .plc{display:none}
:root[data-theme=dark] .boards .pstrip.pv4 .plogo{display:block}
@media(max-width:1099px){.boards .pstrip.pv4 .plist{row-gap:12px}}
@media(max-width:599px){
 .boards .pstrip.pv4 .plist{gap:8px}
 .boards .pstrip.pv4 .plist li{height:64px}
 .boards .pstrip.pv4 .plc{height:calc(var(--h) * 1.05)}
 .boards .pstrip.pv4 .plogo{height:calc(var(--h) * .95)}
}

/* the three rows in the same glass: frame, plus marks and reveal untouched; the visual cell keeps its faint blue tint */
.plays.vh.gl .step,.plays.vh.gl .slot{background:var(--gl-bg);-webkit-backdrop-filter:blur(20px) saturate(140%);backdrop-filter:blur(20px) saturate(140%);box-shadow:var(--gl-rim),var(--gl-drop)}
.plays.vh.gl .slot{background:linear-gradient(var(--tint),var(--tint)),var(--gl-bg)}
/* rows take the tiles' corner radius: a row is two cells, so each cell rounds only its outer corners */
@media(min-width:960px){.plays.vh.gl .step{border-radius:var(--gl-r) 0 0 var(--gl-r)}.plays.vh.gl .slot{border-radius:0 var(--gl-r) var(--gl-r) 0}}
@media(max-width:959px){.plays.vh.gl .step{border-radius:var(--gl-r) var(--gl-r) 0 0}.plays.vh.gl .slot{border-radius:0 0 var(--gl-r) var(--gl-r)}}
/* a cell still being drawn is clipped, which would cut its shadow: it has none until it opens, then it fades in */
.plays.vh.gl .step.hhold,.plays.vh.gl .slot.hhold{box-shadow:var(--gl-rim),0 10px 14px -12px transparent}
@media(prefers-reduced-motion:no-preference){.plays.vh.gl .step,.plays.vh.gl .slot{transition:border-color .6s var(--S),box-shadow .6s var(--S)}}
@supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){
 .boards .pstrip.pv4 .plist li,.plays.vh.gl .step{background:var(--gl-solid)}
 .plays.vh.gl .slot{background:linear-gradient(var(--tint),var(--tint)),var(--gl-solid)}
}
@media(prefers-reduced-transparency:reduce),(prefers-contrast:more){
 .boards .pstrip.pv4 .plist li,.plays.vh.gl .step{background:var(--gl-solid);-webkit-backdrop-filter:none;backdrop-filter:none;box-shadow:0 0 0 1px var(--line)}
 .plays.vh.gl .slot{background:linear-gradient(var(--tint),var(--tint)),var(--gl-solid);-webkit-backdrop-filter:none;backdrop-filter:none;box-shadow:none}
 .plays.vh.gl .step{box-shadow:none}
}
""".replace("NOISE", NOISE)


# ---- version 4 only (Adrian, 2026-12-08): the logo tiles are built like the rows; the cube field is quieter at rest
# and answers the mouse more clearly. Desktop light only for now: no phone or dark work until the final version is chosen.
V4_CSS = """
/* logo tiles, each built like a row, one after the other: a build layer per tile (line, box, label), then its logo comes in */
.pstrip.pv4 .hbx{position:absolute;left:0;top:0;width:0;height:0;pointer-events:none;z-index:3;transition:opacity .2s linear}
.pstrip.pv4 .hbx.hbo{opacity:0!important}
.pstrip.pv4 .hbx>*{position:absolute;left:0;top:0;display:block;box-sizing:border-box}
.pstrip.pv4 .hbg{border:0 dashed light-dark(rgba(7,81,251,.42),rgba(110,155,255,.5))}
.pstrip.pv4 .hbg.gh{border-top-width:1px}
.pstrip.pv4 .hbg.gv{top:-24px;border-left-width:1px}
.pstrip.pv4 .hbg.gh{transition:opacity .2s linear}
.pstrip.pv4 .hbs{border:1px solid var(--rot)}
.pstrip.pv4 .hbh{width:7px;height:7px;margin:-3.5px 0 0 -3.5px;background:var(--bg);border:1px solid var(--rot)}
.pstrip.pv4 .hbd{padding:2px 6px;border-radius:4px;background:var(--rot);color:light-dark(#fff,#0A1020);font:600 11px/16px "Instrument Sans",sans-serif;letter-spacing:0;font-variant-numeric:tabular-nums;white-space:nowrap}
.pstrip.pv4 .plist li.hhold>*{opacity:0}
/* a tile still being drawn is clipped, which would cut its shadow: none until it opens, then it fades in (as the rows do) */
.boards .pstrip.pv4 .plist li.hhold{box-shadow:var(--gl-rim),0 0 0 1px light-dark(rgba(10,16,32,.06),rgba(255,255,255,.06)),0 10px 14px -12px transparent}
@media(prefers-reduced-motion:no-preference){
 .boards .pstrip.pv4 .plist li{transition:box-shadow .6s var(--S)}
 .pstrip.pv4 .plist li.hin>*{animation:plin .45s var(--E) backwards}
}
@keyframes plin{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@media print{.pstrip.pv4 .plist li{clip-path:none!important}.pstrip.pv4 .plist li.hhold>*{opacity:1}.pstrip.pv4 .hbx{display:none}}

/* cube field: quieter at rest (one value: --zf-k, was .6). The mouse light is set in the field script. */
.zf{--zf-k:.3}
.zf .fc{fill-opacity:var(--zf-k)}
@media(prefers-reduced-transparency:reduce),(prefers-contrast:more){.zf .fc{fill-opacity:1}}
"""

V4_STRIP_JS = """<script>
/* Version 4: each logo tile is built like a row, one tile after the other, left to right (Adrian: "for each individual
   placeholder"). Per tile: a line runs along its top edge, the box opens down, a build layer rides on top (two upright
   guides, selection outline, handles, size label), then the tile opens and its logo comes in. Two level guides, top and
   bottom of the row, are shared by all seven. The strip sits in the first screen on desktop, so scroll cannot drive it:
   it runs once by time, when the strip is on screen. Only while the tiles sit in one row (1100 px and wider).
   This script stands right after the strip so the hold applies before the first paint. Reduced motion: none of it. */
(function(){
  var strip=document.querySelector('.pstrip.pv4'),list=strip&&strip.querySelector('.plist'),wide=matchMedia('(min-width:1100px)');
  if(!list||!window.requestAnimationFrame||matchMedia('(prefers-reduced-motion:reduce)').matches||!wide.matches)return;
  var LINE=.55,DUR=520,STAG=95,t0=0,sh=null,over=false,began=false;
  var tiles=[].slice.call(list.children).map(function(c){return {c:c,k:null,open:false}});
  if(tiles.length<2)return;
  tiles.forEach(function(t){t.c.classList.add('hhold');t.c.style.clipPath='inset(50%)'});
  function clamp(v){return v<0?0:v>1?1:v}
  function px(v){return v.toFixed(1)+'px'}
  function io(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}
  function out(t){return 1-Math.pow(1-t,3)}
  function make(){
    var el=document.createElement('div');el.className='hbx';el.setAttribute('aria-hidden','true');strip.appendChild(el);
    return {el:el,add:function(tag,cls){var n=document.createElement(tag);n.className=cls;el.appendChild(n);return n}};
  }
  function drop(k){k.el.classList.add('hbo');setTimeout(function(){if(k.el.parentNode)k.el.parentNode.removeChild(k.el)},260)}
  function layer(t){
    var k=t.k=make();k.gl=k.add('i','hbg gv');k.gr=k.add('i','hbg gv');k.sel=k.add('i','hbs');
    k.h=[k.add('i','hbh'),k.add('i','hbh'),k.add('i','hbh'),k.add('i','hbh')];k.dim=k.add('b','hbd');
  }
  function open(t){
    t.open=true;t.c.style.clipPath='';t.c.classList.remove('hhold');t.c.classList.add('hin');
    if(t.k){drop(t.k);t.k=null;}
  }
  function draw(t,p,g){
    var r=t.c.getBoundingClientRect(),w=r.width,H=r.height,a=io(clamp(p/LINE)),b=out(clamp((p-LINE)/(1-LINE))),sx=a*w,sy=b*H,k=t.k;
    t.c.style.clipPath='polygon(-8px -8px,'+px(a>=1?w+8:sx)+' -8px,'+px(a>=1?w+8:sx)+' '+px(Math.min(sy+1,H+8))+',-8px '+px(Math.min(sy+1,H+8))+')';
    var e=k.el.style;e.left=px(r.left-g.left);e.top=px(r.top-g.top);e.opacity=clamp(p/.08).toFixed(2);
    k.gl.style.height=k.gr.style.height=px(H+48);
    k.gr.style.transform='translateX('+px(sx)+')';
    var s=k.sel.style;s.width=px(sx);s.height=px(sy);s.borderWidth=sy<2?'1px 0 0 0':'1px';
    [[0,0],[sx,0],[0,sy],[sx,sy]].forEach(function(q,i){
      k.h[i].style.transform='translate('+px(q[0])+','+px(q[1])+')';k.h[i].style.opacity=i>1&&sy<4?0:1;
    });
    /* the label waits under the full tile, clear of the glass: over a tile still being drawn, the glass smears it */
    k.dim.style.transform='translate('+px(sx/2)+','+px(H+10)+') translateX(-50%)';
    var x=Math.round(sx)+' \\u00d7 '+Math.round(sy);if(k.t!==x){k.t=x;k.dim.textContent=x;}
    return b>0;
  }
  function finish(){
    if(over)return;over=true;
    tiles.forEach(function(t){if(!t.open)open(t)});
    removeEventListener('scroll',start);removeEventListener('resize',start);
    if(sh){drop(sh);sh=null;}
  }
  function tick(now){
    if(over)return;
    if(!wide.matches){finish();return;}
    if(!t0)t0=now;
    var g=strip.getBoundingClientRect(),r0=tiles[0].c.getBoundingClientRect(),vw=document.documentElement.clientWidth,left=0,box=false;
    tiles.forEach(function(t,i){
      if(t.open)return;
      var p=clamp((now-t0-i*STAG)/DUR);
      if(p<=0){left++;return;}
      if(!t.k)layer(t);
      if(draw(t,p,g))box=true;
      if(p>=1)open(t);else left++;
    });
    [sh.gt,sh.gb].forEach(function(n){n.style.left=px(-g.left);n.style.width=px(vw)});
    sh.gt.style.top=px(r0.top-g.top);sh.gb.style.top=px(r0.bottom-g.top);
    if(box)sh.gb.style.opacity=1;
    if(left)requestAnimationFrame(tick);else finish();
  }
  function start(){
    if(began||over)return;
    if(list.getBoundingClientRect().top>innerHeight-40)return;
    began=true;sh=make();sh.gt=sh.add('i','hbg gh');sh.gb=sh.add('i','hbg gh');sh.gb.style.opacity=0;
    requestAnimationFrame(tick);
  }
  addEventListener('scroll',start,{passive:true});addEventListener('resize',start);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(start,250)});
  else setTimeout(start,250);
})();
</script>
"""

# the field script (from G), retuned for version 4 only: stronger, quicker light under the mouse, wider when the mouse
# moves fast, each face with its own strength so it reads as facets, and a wake that is gone in about a second.
# The idle wave keeps its old strength (it runs by itself, so it must not get louder).
V4_FIELD = [
 ("const R=280,PEAK_L=.10,PEAK_D=.10,TIN=120,TOUT=300,RIP_R=600,RIP_T=900,IDLE=6000,WAVE_EVERY=8000,WAVE_T=2600;",
  "const R=230,PEAK_L=.26,PEAK_D=.10,TIN=60,TOUT=330,RIP_R=600,RIP_T=900,IDLE=6000,WAVE_EVERY=8000,WAVE_T=2600,WAVE_K=.5*.10/PEAK_L,CAP=.16/PEAK_L;let sp=0;"),
 ("v:0,o:-1,b}})", "v:0,o:-1,b,k:1,g:.7+.3*Math.abs(Math.sin(b.x*12.9898+b.y*78.233))}})"),
 # faces behind the hero panel and the strip caption light less: small grey text over them must keep 4.5:1
 # (.16 gives 4.65; the hero glass has only a thin white veil). Row cells and logo tiles need no cap: their white
 # veil (.34 to .48) already brings .26 down to about .15 for what sits on the glass.
 # The old dead zone around the whole strip goes: the tiles are glass now and should answer too.
 (" F=[...zf.querySelectorAll('.zl path')]",
  " const cp=[...document.querySelectorAll('.copy,.boards .pl')].map(e=>{const r=e.getBoundingClientRect();return [r.left+scrollX-4,r.right+scrollX+4,r.top+scrollY-4,r.bottom+scrollY+4]});\n F=[...zf.querySelectorAll('.zl path')]"),
 ("return !(x1>sx0&&x0<sx1&&y1>sy0&&y0<sy1)&&!tb.some(",
  "if(cp.some(q=>x1>q[0]&&x0<q[1]&&y1>q[2]&&y0<q[3]))f.g=Math.min(f.g,CAP);return !tb.some("),
 ("const live=hover.matches&&now-lastMove<IDLE;",
  "const live=hover.matches&&now-lastMove<IDLE;sp*=Math.exp(-dt/260);const RR=R*(.75+.6*sp);"),
 ("if(live){const d=Math.hypot(f.x-px,f.y-py);if(d<R)t=sm(1-d/R)}",
  "if(live){const d=Math.hypot(f.x-px,f.y-py);if(d<RR){t=sm(1-d/RR);f.k=1+2.5*d/RR}}"),
 ("*.5*Math.sin(Math.PI*p))}", "*WAVE_K*Math.sin(Math.PI*p))}"),
 ("f.v=t>f.v?f.v+(t-f.v)*aIn:Math.max(t,f.v*aOut);",
  "f.v=t>f.v?f.v+(t-f.v)*(1-Math.exp(-dt/(TIN*f.k))):Math.max(t,f.v*aOut);"),
 ("const o=Math.round(f.v*pk*1000)/1000;", "const o=Math.round(f.v*pk*f.g*1000)/1000;"),
 ("addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;px=e.clientX+scrollX;py=e.clientY+scrollY;lastMove=performance.now();kick()},{passive:true});",
  "addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const n=performance.now(),nx=e.clientX+scrollX,ny=e.clientY+scrollY;"
  "if(n-lastMove<400)sp=Math.max(sp,Math.min(1,Math.hypot(nx-px,ny-py)/Math.max(8,n-lastMove)/1.8));px=nx;py=ny;lastMove=n;kick()},{passive:true});"),
]


def colour_logos(t):
    sizes = json.loads((proto / "media" / "partners-colour" / "sizes.json").read_text())
    pat = re.compile(r'<span class="plogo" role="img" aria-label="([^"]+)" style="--m:url\(media/partners/([a-z]+)\.png\);--ar:[\d/]+;--h:(\d+)px"></span>')
    found = pat.findall(t)
    assert len(found) == 7, found

    # optical size: Carrefour is near square, so at the strip's shared height it reads smaller than the wide logos;
    # it gets 30 % more height (the tile stays the same). Decathlon's file is cropped to its artwork instead.
    boost = {"carrefour": 1.3}

    def sub(m):
        z = sizes[m.group(2)]
        h = round(int(m.group(3)) * boost.get(m.group(2), 1))
        return (m.group(0) + '<img class="plc" src="media/partners-colour/%s" alt="%s" width="%d" height="%d" '
                'style="--ar:%d/%d;--h:%dpx" decoding="async">' % (z["file"], m.group(1), z["w"], z["h"], z["w"], z["h"], h))
    return pat.sub(sub, t)


def pnav(cur):
    items = [("", "Blue now"), ("-p1", "1 Bare"), ("-p2", "2 Framed"), ("-p3", "3 Glass"), ("-p4", "4 Glass tiles")]
    links = "".join('<a href="hero-site-x-h%s.html"%s>%s</a>' % (k, ' aria-current="page"' if k == cur else "", label)
                    for k, label in items)
    return '<nav class="vnav" aria-label="Partner strip versions">%s</nav>\n' % links


def build_partners():
    h = (proto / "hero-site-x-h.html").read_text()
    for n in "1234":
        t = must_replace(h, "<title>SportIn — 2027 version H (prototype)</title>",
                         f"<title>SportIn — 2027 version H, partners {n} (prototype)</title>")
        t = must_replace(t, "</style>\n</head>", CSS_P + (GLASS if n == "4" else "") + "</style>\n</head>")
        t = must_replace(t, '<div class="pstrip" role="group"', f'<div class="pstrip pv pv{n}" role="group"')
        if n == "4":
            t = colour_logos(t)
            t = must_replace(t, '<section class="plays v vh" id="plays"', '<section class="plays v vh gl" id="plays"')
            t = must_replace(t, "</style>\n</head>", V4_CSS + "</style>\n</head>")
            t = must_replace(t, '</ul>\n    </div>\n    </div>\n  </div>\n\n  <p class="osm"',
                             '</ul>\n' + V4_STRIP_JS + '    </div>\n    </div>\n  </div>\n\n  <p class="osm"')
            for a, b in V4_FIELD:
                t = must_replace(t, a, b)
            # proper footer (2026-12-08): content from the main page footer (index.html on main), the prototype's look kept.
            # Three fragment files beside this script in proto/: the CSS to append, the new footer element, the old one.
            # audience cards (2026-12-08): glass captions and the shared build (build-v4.css, build-v4.html), which the
            # footer script below uses too. The script stands right after the cards so the hold applies before first paint.
            t = must_replace(t, "</style>\n</head>", (proto / "build-v4.css").read_text() + "</style>\n</head>")
            t = must_replace(t, "\n  </div>\n<script>\n/* card videos: play while",
                             "\n" + (proto / "build-v4.html").read_text() + "  </div>\n<script>\n/* card videos: play while")
            # first audience card names the people, like the other three (Adrian, 2026-12-08): Communities -> Followers
            t = must_replace(t, 'aria-label="Communities: details, opens the booking page in a new tab"',
                             'aria-label="Followers: details, opens the booking page in a new tab"')
            t = must_replace(t, "<h3>Communities</h3><p>Members who show up all year.</p>",
                             "<h3>Followers</h3><p>People who run with you, not just watch.</p>")
            # the rows: engagement, trust, reach, return (Adrian, 2026-12-08). Full-year play is the offer; a fourth row,
            # Reach, shows the app's share templates (real files in media/ugc), each post carrying the community's logo.
            for a, b in (
                ('<h2 class="plh" id="playsT">How your community becomes a season</h2>',
                 '<h2 class="plh" id="playsT">Everything your community needs to keep playing.</h2>'),
                ('<span class="chip">1/3</span><h3 id="stT1">Formats borrowed from professional sport</h3><p>Run your community as a League, Cup, Grand Tour or Championship. Your members get a season to live inside, with every round counting.</p>',
                 '<span class="chip">Engagement</span><h3 id="stT1">Give your people a season to play</h3><p>Run your community like a pro league. Leagues, cups, grand tours, championships. Something to play for, every week of the year.</p>'),
                ('<span class="chip">2/3</span><h3 id="stT2">One score for real effort</h3><p>The Movement Index reads device data and turns real effort into a team score.</p>',
                 '<span class="chip">Trust</span><h3 id="stT2">Fair to every level</h3><p>Levels put people up against others like them. Sentry, our anti-cheat check, reviews every result before it counts, so every win is earned.</p>'),
                ('<span class="chip">3/3</span><h3 id="stT3">Every effort deserves a story</h3><p>AI Storytelling turns movement into commentary: the momentum, the comebacks and the moments worth sharing.</p>',
                 '<span class="chip">Rewards</span><h3 id="stT3">Movement that pays back</h3><p>Members earn rewards by moving. Bring your own sponsors, or turn local shops near your members into partners of your brand.</p>'),
                # the fourth row's visual: rewards, not commentary (Adrian, 2026-12-08). Same list and loop: a newly
                # unlocked reward slides in on top. Rewards, partners and step targets copied from the app's Rewards screen
                # (Adrian's screenshot, 2026-12-08); still marked data-ph until Adrian clears partner names for the site.
                ('<figcaption class="sr">AI Storytelling: two commentary entries about the two teams, the newest on top.</figcaption><div class="pv cm" aria-hidden="true"><p class="cmh" data-ph>Commentary</p><div class="evs"><div class="ev"><div class="evt"><span class="tg h" data-ph><i></i>BRIGHTLINE</span><span class="ago" data-ph>3 min ago</span></div><h4 data-ph>Brightline pull ahead after the lunch walk</h4><p data-ph>Forty members were out together at midday, and the gap is now 0.5.</p></div><div class="ev"><div class="evt"><span class="tg a" data-ph><i></i>KESTREL</span><span class="ago" data-ph>18 min ago</span></div><h4 data-ph>Kestrel answer with the river path crew</h4><p data-ph>Their evening group is moving, with nearly three hours left to close it.</p></div></div></div>',
                 '<figcaption class="sr">Rewards: rewards members unlock by moving, from the season&rsquo;s sponsor and from local partner shops near them, the newest on top.</figcaption><div class="pv rw" aria-hidden="true"><div class="rwg">'
                 '<div class="rwc on" style="--p:100%"><span class="rws">Earned</span><img class="rwi" src="media/rewards/cheesecake.png" alt="" width="140" height="140" loading="lazy" decoding="async"><h4 data-ph>Cheesecake</h4><p class="stp" data-ph>5,000 steps</p><span class="rwb"><i></i></span></div>'
                 '<div class="rwc" style="--p:62%"><span class="rws">Next</span><img class="rwi" src="media/rewards/focus.png" alt="" width="140" height="140" loading="lazy" decoding="async"><h4 data-ph>Focus Coffee</h4><p class="stp" data-ph>600 steps</p><span class="rwb"><i></i></span></div>'
                 '<div class="rwc" style="--p:34%"><span class="rws">Next</span><img class="rwi" src="media/rewards/latte.png" alt="" width="140" height="140" loading="lazy" decoding="async"><h4 data-ph>Coffee Latte</h4><p class="stp" data-ph>10,000 steps</p><span class="rwb"><i></i></span></div>'
                 '</div></div>'),
                ("const evs=P.querySelector('.evs'),AGO=", "const evs=P.querySelector('.evs')||document.createElement('div'),AGO="),
                ("loops.push(loop(6000,()=>{const it=", "if(evs.children.length)loops.push(loop(6000,()=>{const it="),
                ("/* plate 3: commentary.", "/* plate 3: rewards, one unlocking at a time (version 4) */\n"
                 "{const rc=[...P.querySelectorAll('.rwc')];let ri=0;loops.push(loop(3200,()=>{const o=rc[ri];o.classList.remove('on');"
                 "o.querySelector('.rws').textContent='Next';o.style.setProperty('--p','0%');ri=(ri+1)%rc.length;const n=rc[ri];"
                 "n.style.setProperty('--p','100%');n.classList.add('on');n.querySelector('.rws').textContent='Earned'}))}\n/* old commentary."),
                ('    <article class="step s3"',
                 '    <article class="step s4" aria-labelledby="stT4"><div class="stx"><span class="chip">Reach</span><h3 id="stT4">Every share carries your logo</h3><p>Members turn their runs, wins and moments into posts with ready-made templates. Every post they share goes out with your brand on it.</p></div></article>\n'
                 '    <div class="slot p4"><figure class="plate"><figcaption class="sr">Share templates: three posts made in the app, each carrying the community&rsquo;s logo at the bottom.</figcaption>'
                 '<div class="pv ugc" aria-hidden="true"><img class="u1" src="media/ugc/club-t11-bike.jpg" alt="" width="1080" height="1920" loading="lazy" decoding="async">'
                 '<img class="u2" src="media/ugc/card-t10.jpg" alt="" width="1080" height="1920" loading="lazy" decoding="async">'
                 '<img class="u3" src="media/ugc/club-t10-group.jpg" alt="" width="1080" height="1920" loading="lazy" decoding="async"></div></figure></div>\n'
                 '    <article class="step s3"'),
                ("[1,2,3].forEach(function(n){", "[1,2,4,3].forEach(function(n){"),
                ("</style>\n</head>", """
/* rows: Reach is the third row, Return moves to the fourth (DOM order already matches for the stacked layout) */
/* rewards visual: three reward cards side by side, product first, as in the app; the unlocked one carries the app's blue ring */
.plays.vh .pv.rw{display:flex;align-items:center}
.plays.vh .rwg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;width:100%}
.plays.vh .rwc{position:relative;display:flex;flex-direction:column;align-items:center;text-align:center;padding:44px 16px 20px;border-radius:16px;background:#fff;
  box-shadow:inset 0 0 0 1px rgba(10,16,32,.06);transition:box-shadow .4s var(--E),transform .4s var(--E)}
.plays.vh .rwc.on{box-shadow:inset 0 0 0 2px var(--rot);transform:translateY(-4px)}
.plays.vh .rws{position:absolute;top:14px;left:50%;transform:translateX(-50%);height:22px;padding:0 10px;border-radius:999px;display:inline-flex;align-items:center;
  font:600 12px/1 var(--body);color:var(--ink3);background:rgba(10,16,32,.05);white-space:nowrap}
.plays.vh .rwc.on .rws{color:#1f7a3a;background:rgba(31,122,58,.1)}
.plays.vh .rwc .rwi{width:112px;height:112px;object-fit:contain;mix-blend-mode:multiply}
.plays.vh .rwc h4{margin:12px 0 0;font:600 17px/22px var(--body);color:var(--ink)}
.plays.vh .rwc .stp{justify-content:center;margin:6px 0 0}
.plays.vh .rwb{display:block;width:100%;height:4px;margin-top:14px;border-radius:2px;background:rgba(10,16,32,.08);overflow:hidden}
.plays.vh .rwb i{display:block;height:100%;width:var(--p);border-radius:inherit;background:#1f7a3a;transition:width 1s var(--E)}
/* rewards row: same height as the other rows; each reward shows its product picture from the app, on a white tile */
.plays.vh .pv.cm .ev{display:grid;grid-template-columns:56px minmax(0,1fr);column-gap:16px;padding:10px 0}
.plays.vh .pv.cm .ev>*:not(.rwi){grid-column:2}
.plays.vh .pv.cm .rwi{grid-column:1;grid-row:1/span 4;align-self:center;width:56px;height:56px;border-radius:12px;background:#fff;object-fit:contain;
  box-shadow:inset 0 0 0 1px rgba(10,16,32,.06)}
.plays.vh .pv.cm .ev h4{margin-top:4px;font-size:17px;line-height:22px}
.plays.vh .pv.cm .ev p{margin-top:2px;font-size:14px;line-height:20px}
/* no partner tag: the status sits alone at the right of the reward */
.plays.vh .pv.cm .evt{justify-content:flex-end;margin-bottom:-18px}
/* reward step target, as in the app: a ring and the steps, green */
.plays.vh .ev p.stp{display:flex;align-items:center;gap:6px;margin-top:8px;font:600 14px/20px var(--body);color:#1f7a3a;margin-top:2px}
.plays.vh .ev p.stp::before{content:"";width:12px;height:12px;border-radius:50%;box-shadow:inset 0 0 0 2px currentColor,inset 0 0 0 4px #fff,inset 0 0 0 6px currentColor}
@media(min-width:960px){.plays.vh .s4,.plays.vh .p4{grid-row:3}.plays.vh .s3,.plays.vh .p3{grid-row:4}}
/* Reach visual: three real share posts from the app, fanned, the middle one in front */
.plays.vh .pv.ugc{position:relative;display:flex;align-items:center;justify-content:center;min-height:320px}
.plays.vh .pv.ugc img{position:absolute;top:50%;left:50%;height:300px;width:auto;aspect-ratio:9/16;object-fit:cover;border-radius:12px;
  box-shadow:0 6px 12px -8px rgba(10,16,32,.35)}
.plays.vh .pv.ugc .u1{transform:translate(calc(-50% - 150px),-50%) rotate(-6deg) scale(.88)}
.plays.vh .pv.ugc .u3{transform:translate(calc(-50% + 150px),-50%) rotate(6deg) scale(.88)}
.plays.vh .pv.ugc .u2{z-index:1;transform:translate(-50%,-50%)}
</style>
</head>"""),
            ):
                t = must_replace(t, a, b)
            # who each card is for, a small glass pill at the card's top left (Adrian, 2026-12-08)
            for name, who in (("Followers", "NGOs and runners"), ("Clients", "brands, gyms and shops"),
                              ("Fans", "sports clubs"), ("Employees", "companies and HR")):
                t = must_replace(t, '</video><span class="wt"><h3>%s</h3>' % name,
                                 '</video><span class="wfor">For %s</span><span class="wt"><h3>%s</h3>' % (who, name))
                t = must_replace(t, 'aria-label="%s: details,' % name, 'aria-label="%s, for %s: details,' % (name, who))
            t = must_replace(t, "</style>\n</head>", """
/* who each card is for: a small frosted pill, top left, the caption's inset; it comes in after the caption is drawn */
.wcard .wfor{position:absolute;left:12px;top:12px;z-index:1;display:inline-flex;align-items:center;height:28px;padding:0 12px;
  border-radius:999px;font:500 13px/1 var(--body);letter-spacing:0;color:var(--ink);white-space:nowrap;isolation:isolate}
.wcard .wfor::before{content:"";position:absolute;inset:0;z-index:-1;border-radius:inherit;background:rgba(255,255,255,.72);
  -webkit-backdrop-filter:blur(16px) saturate(140%);backdrop-filter:blur(16px) saturate(140%);box-shadow:inset 0 0 0 1px rgba(255,255,255,.7)}
@media(prefers-reduced-transparency:reduce){.wcard .wfor::before{background:#fff;-webkit-backdrop-filter:none;backdrop-filter:none}}
@media(prefers-reduced-motion:no-preference){.wcard .wfor{transition:opacity .4s var(--E) .1s}.wcard:has(.wt.hhold) .wfor{opacity:0;transition:none}}
</style>
</head>""")
            # row build fixes (audit 2026-12-08, known H item 6), version 4 only: a finished row drops its build layer
            # before it is redrawn (no "1240 x 0" label), and keyboard focus opens a held row at once (no invisible pause button)
            t = must_replace(t, "draw(row);build(row);\n      if(done(row))unbuild(row);", "draw(row);\n      if(done(row))unbuild(row);else build(row);")
            t = must_replace(t, "row.force=true;kick();", "row.force=true;row.p=1;kick();")
            # rows 1 and 2 (Adrian, 2026-12-08): row 1 becomes a slider of three ways to play (League of Brands with the
            # Movement Index card moved up from row 2, Game of Run, challenges and competitions); row 2 shows the levels,
            # the app's runner medals and tiers (app-assets/race_*, tier_*). Fragments: rows-v4-p1.html, rows-v4-p2.html,
            # rows-v4.css, rows-v4.html (the slider script). The formats loop goes: its diagrams are no longer on the page.
            slots = {}
            for k in ("1", "2"):
                m = re.findall(r'<div class="slot p%s"><figure class="plate">.*?</figure></div>' % k, t, re.S)
                if len(m) != 1:
                    sys.exit("slot p%s: expected one match, found %d" % (k, len(m)))
                slots[k] = m[0]
            mi = re.findall(r'<div class="pv mi" aria-hidden="true">.*?<div class="fly"></div></div>', slots["2"], re.S)
            if len(mi) != 1:
                sys.exit("Movement Index card: expected one match, found %d" % len(mi))
            # the match figures are samples: keep them out of search snippets and AI answers (SEO and GEO audit, 2026-12-08)
            mi_ns = mi[0].replace('<div class="pv mi" aria-hidden="true">', '<div class="pv mi" aria-hidden="true" data-nosnippet>', 1)
            t = must_replace(t, slots["1"], (proto / "rows-v4-p1.html").read_text().strip().replace("{{MI}}", mi_ns))
            # real favicon instead of the empty data: one (SEO audit, 2026-12-08)
            t = must_replace(t, '<link rel="icon" href="data:,">',
                             '<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png">')
            # who SportIn is, for search engines and AI answers: SportIn SL, Valencia (Adrian, 2026-12-08). Facts from the page only.
            t = must_replace(t, '<link rel="apple-touch-icon" href="/apple-touch-icon.png">',
                             '<link rel="apple-touch-icon" href="/apple-touch-icon.png">\n' + (proto / "jsonld-v4.html").read_text().strip())
            t = must_replace(t, slots["2"], (proto / "rows-v4-p2.html").read_text().strip())
            t = must_replace(t, "loops.push(loop(3200,()=>showF((fi+1)%fds.length)));", "")
            # hero sub line (Adrian, 2026-12-08): bigger (rows-v4.css); on desktop it breaks between its sentences
            # hero sub line: "Start your community." dropped, the button says it (Adrian, 2026-12-08)
            t = must_replace(t, "Start your community. Invite your people. Play all year", 'Invite your people.<br class="dbr"> Play all year')
            # hero action (Adrian, 2026-12-08): one button, "Create your community" with a "Free" tag, inside the glass at
            # its bottom; its blue on the glass (.cgl pool, .ced edge line); drawn by spBuild (rows-v4.css, rows-v4.html).
            # The start page does not exist yet, so the button goes nowhere for now (data-todo marks it). aria-label: the
            # words and the tag touch, so without it screen readers say "communityFree".
            t = must_replace(t, '<div class="act"><a class="btn pri" href="https://calendly.com/sportin" target="_blank" rel="noopener">Book a demo<span class="sr"> (opens in a new tab)</span></a></div>',
                             '<div class="act"><button class="btn pri cc" type="button" data-todo="start-page" aria-label="Create your community, free">Create your community'
                             '<span class="cf">Free</span></button><span class="cgl" aria-hidden="true"></span><span class="ced" aria-hidden="true"></span></div>')
            t = must_replace(t, "</style>\n</head>", (proto / "rows-v4.css").read_text() + "</style>\n</head>")
            t = must_replace(t, "</body>\n</html>", (proto / "rows-v4.html").read_text() + "</body>\n</html>")
            t = must_replace(t, "</style>\n</head>", (proto / "footer-v4.css").read_text() + "</style>\n</head>")
            t = must_replace(t, (proto / "footer-v4-old.txt").read_text(), (proto / "footer-v4.html").read_text())
            # share templates (Adrian, 2026-12-08, option A): three different templates, side by side, bigger; the middle one kept
            t = must_replace(t, '<img class="u1" src="media/ugc/club-t11-bike.jpg"', '<img class="u1" src="media/ugc/card-t12.jpg"')
            t = must_replace(t, '<img class="u3" src="media/ugc/club-t10-group.jpg" alt="" width="1080" height="1920"',
                             '<img class="u3" src="media/ugc/runcam-glass.jpg" alt="" width="540" height="960"')
            t = must_replace(t, "</style>\n</head>",
                             "/* share templates side by side, no fan (Adrian, 2026-12-08): magazine, main character, live glass */\n"
                             ".plays.vh .p4 .plate{padding:28px 24px}\n"
                             ".plays.vh .pv.ugc{position:static;display:flex;gap:12px;justify-content:center;align-items:center;min-height:384px}\n"
                             ".plays.vh .pv.ugc img,.plays.vh .pv.ugc .u1,.plays.vh .pv.ugc .u2,.plays.vh .pv.ugc .u3{position:static;transform:none;flex:0 1 198px;min-width:0;width:198px;height:auto}\n"
                             "</style>\n</head>")
            # header links (Adrian, 2026-12-08): two links to sections on this page; the old hidden nav pointed at
            # sections that do not exist here. Desktop only (the nav already hides below 1100 px).
            t = must_replace(t, '<a href="#how-it-works">How it works</a><a href="#formats">Formats</a><a href="#impact">Impact</a>',
                             '<a href="#plays">How it works</a><a href="#where">Who it\'s for</a>')
            t = must_replace(t, "</style>\n</head>", ".nav{display:flex!important}\n@media(max-width:1099px){.nav{display:none!important}}\n"
                             "#plays,#where{scroll-margin-top:var(--hh)}\n"
                             "/* header as a floating frosted placeholder once the page scrolls (Adrian, 2026-12-08): the bar itself stays clear;\n"
                             "   its content sits on a rounded glass panel inset from the page, like the footer panel. Light theme only. */\n"
                             ":root:not([data-theme=dark]) .hdr,:root:not([data-theme=dark]) .hdr.stuck{background:none;-webkit-backdrop-filter:none;backdrop-filter:none;"
                             "border-bottom-color:transparent;outline:0;padding-top:12px}\n"
                             ":root:not([data-theme=dark]) .hdr-in{height:64px;max-width:calc(var(--max) + 24px);padding:0 12px 0 20px;border-radius:16px;"
                             "background:rgba(255,255,255,0);box-shadow:inset 0 0 0 1px rgba(255,255,255,0),0 0 0 1px rgba(10,16,32,0),0 8px 16px -14px rgba(10,16,32,0);"
                             "transition:background-color .35s var(--S),box-shadow .35s var(--S),-webkit-backdrop-filter .35s var(--S),backdrop-filter .35s var(--S)}\n"
                             "/* at the page top the header is clear; once the page scrolls (.stuck, scrollY >= 8) the panel fades in */\n"
                             ":root:not([data-theme=dark]) .hdr.stuck .hdr-in{background:rgba(255,255,255,.62);-webkit-backdrop-filter:blur(24px) saturate(130%);backdrop-filter:blur(24px) saturate(130%);"
                             "box-shadow:inset 0 0 0 1px rgba(255,255,255,.75),0 0 0 1px rgba(10,16,32,.05),0 8px 16px -14px rgba(10,16,32,.28)}\n"
                             "@media(prefers-reduced-motion:reduce){.hdr-in{transition:none}}\n"
                             "</style>\n</head>")
        t = must_replace(t, "</body>\n</html>", pnav("-p" + n) + "</body>\n</html>")
        (proto / f"hero-site-x-h-p{n}.html").write_text(t)
        print("wrote", proto / f"hero-site-x-h-p{n}.html", len(t))


build_partners()
