/* League of Gyms hero: the homepage MI plate's own motion (index.html, plate 2), reused. One round, once, after the headline: every ~2.8 s
   the MI digits, average steps, gap, percentages and bar move.
   The gap also rolls inside the commentary line. Demo values only (data-ph), cycling through three states.
   Pause control (PRODUCT.md), stops offscreen and on hidden tabs. Reduced motion or narrow: final state, no loop. */
(()=>{
const st=document.querySelector('.lg-stage');if(!st)return;
const mi=st.querySelector('.mi'),q=x=>st.querySelector(x),E='cubic-bezier(.22,1,.28,1)';
const S=[[5.4,4.9],[5.6,5.3],[5.7,5.5]];let si=0;
const steps=v=>Math.round(v*1187).toLocaleString('de-DE');
const R={h:q('.sc.h .rl'),a:q('.sc.a .rl'),gap:q('.mrow .gap'),ph:q('.pct .h'),pa:q('.pct .a'),sh:q('.lg-sc .lg-stv'),sa:q('.lg-sc-a .lg-stv'),g2:q('.lg-gap')},bar=q('.bar'),fly=q('.fly');
function roll(el,txt,now){if(!el)return;const o=el.lastElementChild;if(o.textContent===txt)return;const n=document.createElement('span');n.textContent=txt;n.setAttribute('data-ph','');el.appendChild(n);
 if(now){o.remove();return}
 o.animate([{transform:'none',opacity:1},{transform:'translateY(-100%)',opacity:0}],{duration:480,easing:E,fill:'forwards'}).onfinish=()=>o.remove();
 n.animate([{transform:'translateY(100%)',opacity:0},{transform:'none',opacity:1}],{duration:480,easing:E})}
function setMI(k,now){const [h,a]=S[k],ph=Math.round(h/(h+a)*100),gap=Math.abs(h-a).toFixed(1);
 roll(R.h,h.toFixed(1),now);roll(R.a,a.toFixed(1),now);roll(R.gap,gap+' MI gap',now);roll(R.g2,gap,now);
 roll(R.ph,ph+'%',now);roll(R.pa,(100-ph)+'%',now);roll(R.sh,steps(h),now);roll(R.sa,steps(a),now);bar.style.setProperty('--m',ph+'%')}
setMI(0,true);
/* audio: user-started only */
const pb=q('.lg-play'),au=q('.lg-say audio'),PLAY='M8 5.5v13l10.5-6.5z',PAUSE='M7 5h3.5v14H7zM13.5 5H17v14h-3.5z';
pb.addEventListener('click',()=>{if(au.paused){au.play().catch(()=>{})}else au.pause()});
const setIcon=()=>{const on=!au.paused;pb.querySelector('path').setAttribute('d',on?PAUSE:PLAY);pb.setAttribute('aria-label',(on?'Pause':'Play')+' the AI commentary')};
au.addEventListener('play',setIcon);au.addEventListener('pause',setIcon);au.addEventListener('ended',setIcon);
const gate=matchMedia('(min-width:1100px) and (prefers-reduced-motion:no-preference)');
if(!gate.matches){setMI(S.length-1,true);return}
/* one round, once: the headline's second line ends, then the match plays through its states and stops */
let T=0,paused=false,seen=false,done=false;
function tick(){if(si>=S.length-1){done=true;stop();zb.hidden=true;return}si++;setMI(si)}
const start=()=>{if(!T&&!done)T=setTimeout(function go(){tick();if(!done&&T)T=setTimeout(go,2800)},T===0&&si===0?900:2800)},stop=()=>{clearTimeout(T);T=0};
const zb=q('.ppz'),PZ='M2.5 1.5h2.5v9H2.5zM7 1.5h2.5v9H7z',PL='M3 1.5l7 4.5-7 4.5z';
function sync(){(!paused&&seen&&!document.hidden)?start():stop()}
zb.hidden=false;zb.addEventListener('click',()=>{paused=!paused;zb.setAttribute('aria-label',(paused?'Play':'Pause')+' the motion');zb.querySelector('path').setAttribute('d',paused?PL:PZ);sync()});
new IntersectionObserver(([e])=>{seen=e.isIntersecting;sync()}).observe(st);
document.addEventListener('visibilitychange',sync);
gate.addEventListener('change',()=>{if(!gate.matches){paused=true;sync();setMI(S.length-1,true)}});
})();

/* Section 2 v9, the season schema as a scroll explainer (Adrian, 2026-12-09). Groups on top, the cup at the bottom, 200px
   between stages. Nothing shows until you scroll: a stage appears when its top reaches 65% of the screen, and goes again
   only when it is back below 65% + 80px (so a stop right at the line does not flicker). When a stage appears: the lines
   into it draw down, its boxes drop in, its line labels fade in, the caption moves under it, then the blue cube carries
   Group B's winner one stage further and its path turns blue. A fast scroll shows the stages it skipped at once and
   animates only the newest. Scrolling back fades stages out (160ms). Driven by scroll, so it never plays by itself and
   needs no pause control. Under 1100px: the whole bracket, finished. Reduced motion: the same stages, without movement.
   Lines: each group's top two go to the round of 16 crossed the Champions League way (A1 v B2, B1 v A2, ...), then each
   match winner goes down one stage. Labels, Miro style, on the winning route and its mirror on the right.
   Review fixes from Galadriel and Syrio, 2026-12-09. v10 (Adrian): one big caption line, key words in blue. v11: 120px
   between stages, pinned, one stage per scroll gesture (see the step driver below). v14: the screen fills top to
   bottom, no dimming of earlier stages; Syrio's motion audit applied. */
(()=>{
const fig=document.querySelector('.lg-tr');if(!fig)return;
const track=fig.closest('.lg-scrolly'),pin=fig.closest('.lg-pin'),say=(fig.closest('.lg-pin')||fig).querySelector('.lg-say2'),wide=matchMedia('(min-width:1100px) and (min-height:640px)'),still=matchMedia('(prefers-reduced-motion:reduce)');
const svg=fig.querySelector('.lg-ln'),lb=fig.querySelector('.lg-lb'),fx=fig.querySelector('.lg-fx'),NS='http://www.w3.org/2000/svg';
const E='cubic-bezier(.22,1,.28,1)',S='cubic-bezier(.4,0,.2,1)',CUBE='cubic-bezier(.45,0,.25,1)';
const rows=[0,1,2,3,4,5].map(l=>fig.querySelector(`.lg-row-t[data-l="${l}"]`));
const box=r=>[...r.querySelectorAll(r.dataset.l==='0'?'.lg-gq':'.lg-bk')];
const NAMES=['Round of 16','Quarter-finals','Semi-finals','Final','Winner'];
let links=[],shown=-1,lv=[],rt=null;const lit=new Set();
function curve(x1,y1,x0,y0){const m=y1+(y0-y1)*.5;return `M${x1} ${y1}C${x1} ${m} ${x0} ${m} ${x0} ${y0}`}
function chain(k){const r=[k];let node=k.to;for(let l=k.l+1;l<5;l++){const n=links.find(x=>x.l===l&&x.from===node);if(!n)break;r.push(n);node=n.to}return r}
function route(){const k=links.find(x=>x.l===0&&x.from===box(rows[0])[0]);return k?chain(k):[]}
function draw(){
 /* read every rect first, then write, so layout is computed once */
 const at=e=>{let x=0,y=0,n=e;while(n&&n!==fig){x+=n.offsetLeft;y+=n.offsetTop;n=n.offsetParent}return{left:x,top:y,width:e.offsetWidth,height:e.offsetHeight,bottom:y+e.offsetHeight}};
 /* offsets ignore transforms, so a node mid-drop or the camera never bends a line (Syrio) */
 const f={left:0,top:0,width:fig.offsetWidth,height:fig.offsetHeight},B=rows.map(box),R=B.map(bs=>bs.map(at)),plan=[];
 for(let l=0;l<5;l++)B[l].forEach((k,i)=>{const b4=4*(i>>1),ti=l===0?(i%2?[b4+2,b4+1]:[b4,b4+3]):[i>>1];
  ti.forEach(j=>{const a=R[l][i],b=R[l+1][j],tx=b.left+b.width/2-f.left;
   /* a group's two lines leave from a third and two thirds of its squares, the one going left from the left third */
   let sx=a.left+a.width/2-f.left;if(l===0)sx=a.left-f.left+a.width*(tx<sx?1/3:2/3);
   plan.push({l,from:k,to:B[l+1][j],q:l===0||i%2===0,d:curve(sx,a.bottom-f.top,tx,b.top-f.top)})})});
 svg.setAttribute('viewBox',`0 0 ${f.width} ${f.height}`);const frag=document.createDocumentFragment();links=[];
 /* one group per level; lit lines move to the route group, drawn on top */
 lv=[0,1,2,3,4].map(l=>{const g=document.createElementNS(NS,'g');g.setAttribute('class','lg-lv');g.dataset.l=l;frag.appendChild(g);return g});
 rt=document.createElementNS(NS,'g');rt.setAttribute('class','lg-route');frag.appendChild(rt);
 plan.forEach((q,key)=>{const path=document.createElementNS(NS,'path');path.setAttribute('d',q.d);if(q.q)path.classList.add('q');if(lit.has(key))path.classList.add('on');if(q.l>=shown)path.classList.add('hid');
  (lit.has(key)?rt:lv[q.l]).appendChild(path);links.push({l:q.l,from:q.from,to:q.to,path,key})});
 svg.textContent='';svg.appendChild(frag);lb.textContent='';
 const r16=B[1],m=links.find(x=>x.l===0&&x.to===r16[r16.length-3]);
 [...route(),...(m?chain(m):[])].forEach(k=>{const L=k.path.getTotalLength(),pt=k.path.getPointAtLength(L/2),e=document.createElement('span');
  const i=document.createElement('i');i.textContent=NAMES[k.l];e.appendChild(i);e.dataset.l=k.l;e.style.transform=`translate(${pt.x}px,${pt.y}px) translate(-50%,-50%)`;if(k.l>=shown)e.className='hid';lb.appendChild(e)})}
const stop=e=>e.getAnimations().forEach(a=>a.cancel());
/* who is out after stage l: a group's bottom two, then the right-hand box of each match (the route keeps the left) */
const outs=l=>l===0?[...rows[0].querySelectorAll('.lg-gq')].flatMap(g=>[...g.querySelectorAll('.lg-bk')].slice(2)):box(rows[l]).filter((e,i)=>i%2);
const outT={};
function knock(l,on,wait){clearTimeout(outT[l]);if(l<0||l>4)return;const set=()=>outs(l).forEach(e=>e.classList.toggle('lg-out',on));if(on&&wait)outT[l]=setTimeout(set,wait);else set()}
let capL=-1;
function fill(t){say.textContent='';if(!t)return;const w=document.createElement('span');w.className='t';
 t.split(/[{}]/).forEach((x,i)=>{if(!x)return;if(i%2){const e=document.createElement('em');e.textContent=x;w.appendChild(e)}else w.appendChild(document.createTextNode(x))});say.appendChild(w)}
/* the caption sits 36px under the newest stage; each scroll it glides down under the new stage (with the camera's
   timing when the camera moves, so it never bobs), then its words change (Adrian, v14) */
let capT=0;
let caps=[];const capY=l=>caps[l];
function move(l,instant){const calm=instant||still.matches;if(calm)say.style.transition='none';say.style.transform=`translateY(${capY(l)}px)`;if(calm){say.offsetWidth;say.style.transition=''}}
function swap(t,inDur,rise,before){const w=say.querySelector('.t'),o=+getComputedStyle(say).opacity*(w?+getComputedStyle(w).opacity:1);stop(say);if(w)stop(w);
 const enter=()=>{const n=say.querySelector('.t');if(n)n.animate(rise&&!still.matches?[{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}]:[{opacity:0},{opacity:1}],{duration:inDur,easing:E,fill:'backwards'})};
 if(o<.05||!say.textContent){if(before)before();fill(t);enter();return}
 const out=say.animate([{opacity:o},{opacity:0}],{duration:120,easing:S,fill:'forwards'});out.onfinish=()=>{if(before)before();fill(t);out.cancel();enter()}}
function caption(l,back,glide=440){if(!say||l===capL)return;clearTimeout(capT);const t=l<0?'':rows[l].dataset.cap,first=capL<0;capL=l;
 if(l<0){swap('',0);return}
 if(first){move(l,true);capT=setTimeout(()=>swap(t,400,true),0);return}
 /* a quick forward-then-back lands on the same words: keep them, no blink */
 const same=say.textContent===t.replace(/[{}]/g,'');if(same){stop(say);const w=say.querySelector('.t');if(w)stop(w)}
 if(still.matches){if(same)move(l,true);else swap(t,200,false,()=>move(l,true));return}
 say.style.transitionDuration=glide+'ms';move(l);if(same)return;
 if(back){swap(t,200);return}
 capT=setTimeout(()=>swap(t,320,true),Math.max(glide,520))}
/* the cube's work per stage; scrolling back or a newer stage stops it */
const live={};
function land(l){const hop=route()[l-1];if(!hop)return;lit.add(hop.key);const cur=links[hop.key];if(cur){cur.path.classList.add('on');if(rt)rt.appendChild(cur.path)}hop.to.classList.add('on');if(l===1)hop.from.classList.add('on')}
function settle(l){const job=live[l];if(!job)return;delete live[l];clearTimeout(job.t);(job.els||[]).forEach(e=>{stop(e);e.remove()});return job}
/* the groups' squares: each frame grows from a small square, then its mark comes in round and settles square */
function grow(row,lead){row.querySelectorAll('.lg-gq').forEach((g,gi)=>g.querySelectorAll('.lg-bk').forEach((b,bi)=>{
 const d=lead+gi*60+bi*40,m=b.firstElementChild;stop(b);stop(m);
 b.animate([{transform:'scale(.14)',opacity:0},{opacity:1,offset:.2},{transform:'none',opacity:1}],{duration:520,delay:d,easing:E,fill:'backwards'});
 m.animate([{transform:'scale(.3)',borderRadius:'50%',opacity:0},{transform:'scale(.62)',borderRadius:'50%',opacity:1,offset:.4},{transform:'none',borderRadius:'8px',opacity:1}],{duration:560,delay:d+440,easing:E,fill:'backwards'})}))}
function show(l,calm,lead=0){shown=Math.max(shown,l);calm=calm||still.matches;const row=rows[l];row.classList.add('in');
 const nodes=[...row.querySelectorAll('.lg-nodes>*')],n=nodes.length;
 if(!calm)nodes.forEach((e,i)=>e.animate([{opacity:0,transform:'translateY(-10px)'},{opacity:1,transform:'none'}],{duration:480,delay:lead+(l?120:0)+i*32*(1-i/(2*n)),easing:E,fill:'backwards'}));
 if(!l){if(!calm)grow(row,lead);return}
 knock(l-1,true,calm?0:lead+520);
 links.filter(k=>k.l===l-1).forEach(k=>{k.path.classList.remove('hid');if(calm)return;const L=k.path.getTotalLength();k.path.style.strokeDasharray=L;
  k.path.animate([{strokeDashoffset:L},{strokeDashoffset:0}],{duration:520,delay:lead,easing:E,fill:'backwards'}).onfinish=()=>{if(!k.path.getAnimations().length)k.path.style.strokeDasharray=''}});
 [...lb.children].filter(e=>+e.dataset.l===l-1).forEach(e=>{e.classList.remove('hid');if(!calm)e.animate([{opacity:0},{opacity:1}],{duration:320,delay:360+lead,easing:E,fill:'backwards'})});
 const hop=route()[l-1];if(!hop)return;
 if(calm){land(l);return}
 if(l===1)hop.from.classList.add('on');
 /* the cube carries Group B's winner one stage down, after the lines and the words; a blue line draws behind it */
 const job=live[l]={};job.t=setTimeout(()=>{if(live[l]!==job)return;const k=links[hop.key]||hop,L=k.path.getTotalLength(),c=document.createElement('i');fx.appendChild(c);const K=[];
  for(let q=0;q<=12;q++){const pt=k.path.getPointAtLength(L*q/12);K.push({transform:`translate(${pt.x}px,${pt.y}px)`,opacity:q===0||q===12?0:1})}
  const blue=k.path.cloneNode();blue.classList.add('on');blue.classList.remove('hid');blue.style.strokeDasharray=L;(rt||svg).appendChild(blue);job.els=[c,blue];
  blue.animate([{strokeDashoffset:L},{strokeDashoffset:0}],{duration:720,easing:CUBE,fill:'forwards'});
  c.animate(K,{duration:720,easing:CUBE}).onfinish=()=>{if(live[l]!==job)return;settle(l);land(l);
   if(hop.to.classList.contains('lg-cup'))hop.to.animate([{transform:'none'},{transform:'translateY(-3px)',offset:.4},{transform:'none'}],{duration:480,easing:E})}},900+lead)}
function hide(l){const row=rows[l];settle(l);stop(row);row.classList.remove('in');
 if(!l)return;
 knock(l-1,false);
 links.filter(k=>k.l===l-1).forEach(k=>k.path.classList.add('hid'));
 [...lb.children].filter(e=>+e.dataset.l===l-1).forEach(e=>e.classList.add('hid'));
 const hop=route()[l-1];if(hop){lit.delete(hop.key);const cur=links[hop.key];if(cur){cur.path.classList.remove('on');if(lv[cur.l])lv[cur.l].appendChild(cur.path)}hop.to.classList.remove('on');if(l===1)hop.from.classList.remove('on')}}
/* the step driver (v13): one scroll gesture = one stage. Inside the pinned screen the wheel is taken over: a new gesture
   (a pause of 180ms, or a clear new push) steps one stage, the rest of its momentum is swallowed, and each step locks
   650ms. Flicking into the section from above stops at its start; from below, at its end. After the cup (or above the
   groups) the next new gesture leaves the section. Keys and touch step the same way. */
const cam$=(pin&&pin.querySelector('.lg-cam'))||fig;
let target=-1,m0=0,r0=0;const STEP=120;
function measure(){caps=rows.map(r=>fig.offsetTop+r.offsetTop+r.offsetHeight+36);const camNow=camY;const pr=pin.getBoundingClientRect(),rr=rows[0].getBoundingClientRect();
 m0=track.getBoundingClientRect().top+scrollY;r0=rr.top-pr.top+camNow;if(capL>=0)move(capL,true)}
const mk=k=>m0+k*STEP;
function stageNow(){const y=scrollY,p=(y-m0)/STEP;
 if(p<0){const enter=m0+r0-innerHeight*.65;return y>=enter-(target>=0?80:0)?0:-1}
 return Math.min(5,Math.round(p))}
/* the camera moves the heading and bracket up only when the caption under the newest stage would come within 60px of
   the screen bottom; small moves under 48px are skipped (v14) */
const cam=l=>{if(l<=0)return 0;const c=Math.max(0,parseFloat(getComputedStyle(pin).paddingTop)+capY(l)+48-(pin.clientHeight-60));return c<48?0:c};
let camY=0;
function aim(l,back){const y=cam(Math.max(l,0)),d=Math.abs(y-camY);if(!d)return 0;camY=y;
 if(still.matches){const o=+getComputedStyle(cam$).opacity;cam$.getAnimations().forEach(a=>a.cancel());cam$.style.transition='none';cam$.animate([{opacity:o},{opacity:0}],{duration:100,easing:S}).onfinish=()=>{cam$.style.transform=`translateY(${-camY}px)`;cam$.animate([{opacity:0},{opacity:1}],{duration:160,easing:S})};return 0}
 const ms=Math.round(back?Math.min(360,Math.max(220,160+.5*d)):Math.min(450,Math.max(280,200+.6*d)));
 cam$.style.transition='';cam$.style.transitionDuration=ms+'ms';cam$.style.transform=`translateY(${-camY}px)`;return ms}
/* one stage at a time: the browser's own scroll (a long smooth-scroll or momentum that started above the section)
   can carry the page past several stage marks before the wheel handler can stop it. Once the page has loaded, a scroll
   inside the section never moves more than one stage: the page is pulled back to the next mark (Adrian, 2026-12-09).
   A jump that lands outside the section (a link, End) still shows everything at once. */
let armed=false,want=null,hold=0;
function sync(){const raw=stageNow();let st=raw;if(st===target)return;
 const y=scrollY,inside=st>=0&&y<=mk(5)+1,now=performance.now();/* a jump above or below the section is never held */
 /* a step the driver asked for (go) passes; anything else that moves more than one stage, or moves again within
    650ms of a pull-back, is pulled back, until the browser's own scroll has run out */
 if(armed&&inside&&st!==want){if(now<hold)st=target;else if(Math.abs(st-target)>1)st=st>target?target+1:Math.max(0,target-1);
  hold=lock=now+650;if(st!==raw){scrollTo({top:mk(Math.max(st,0)),behavior:'instant'});if(st===target)return}}
 if(st===want)want=null;
 const camMs=aim(st,st<target),glide=camMs||(st<target?280:440),lead=still.matches||target<0?0:240;
 if(st<target){for(let l=target;l>st;l--)hide(l);target=st;shown=st;caption(st,true,glide);return}
 for(let l=0;l<=target;l++)if(settle(l))land(l);
 for(let l=target+1;l<st;l++)show(l,true);
 target=st;show(st,false,lead);caption(st,false,glide)}
/* one step: jump the page to the next stage mark; the pin hides the jump, the stage animation is the motion */
let lock=0,last=0,avg=0,out=0;
const go=(k,soft)=>{want=k;scrollTo({top:mk(k),behavior:soft&&!still.matches?'smooth':'instant'});lock=performance.now()+650};
function onWheel(e){if(e.ctrlKey||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;
 const now=performance.now(),y=scrollY,dy=e.deltaY*(e.deltaMode===1?40:e.deltaMode===2?innerHeight:1),dir=dy>0?1:dy<0?-1:0;
 const inside=y>=mk(0)-1&&y<=mk(5)+1;
 /* a leave that has started is never pulled back, however small the flick starts (Syrio) */
 if(out&&dir===out&&now-last<=180){last=now;return}
 if(dir&&dir!==out)out=0;
 if(!dir||Math.abs(dy)<1){if(inside)e.preventDefault();return}
 /* notched mouse wheels: every notch counts, with a shorter lock; trackpads: a pause or a clear new push */
 const notch=e.deltaMode===1||(e.wheelDeltaY&&e.wheelDeltaY!==-3*e.deltaY&&Math.abs(dy)>=50&&now-last>30);/* a real notch: big, whole and spaced; trackpad momentum is small and 16ms apart */
 const fresh=notch?now>lock:(now-last>180||Math.abs(dy)>Math.max(4,1.5*avg));last=now;avg=avg*.6+Math.abs(dy)*.4;
 /* coming in: stop at the edge of the section */
 if(y<mk(0)-1){if(dir>0&&y+dy>=mk(0)){e.preventDefault();go(0,notch);if(notch)lock=now+300}return}
 if(y>mk(5)+1){if(dir<0&&y+dy<=mk(5)){e.preventDefault();go(5,notch);if(notch)lock=now+300}return}
 const k=Math.round((y-m0)/STEP),next=k+dir;
 if(next<0||next>5){if(fresh&&now>lock){out=dir;return}e.preventDefault();return}/* leave only with a new gesture */
 e.preventDefault();if(!fresh||now<lock)return;go(next);if(notch)lock=now+300}
let ty=null,stepped=false;
function onTouchStart(e){ty=e.touches[0].clientY;stepped=false}
function onTouchMove(e){if(ty===null)return;const y=scrollY;if(y<mk(0)-1||y>mk(5)+1)return;if(stepped){e.preventDefault();return}
 const d=ty-e.touches[0].clientY;if(!d)return;const k=Math.round((y-m0)/STEP),next=k+(d>0?1:-1);
 if(next<0||next>5)return;e.preventDefault();if(Math.abs(d)>40&&performance.now()>lock){go(next);stepped=true}}
/* keys: one stage per press inside the section; outside it, the page scrolls as usual */
let lastKey=0;
function onKey(e){if(e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey)return;const el=e.target;if(el&&(el.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)))return;
 const k=e.key,dir=(k==='ArrowDown'||k==='PageDown'||(k===' '&&!e.shiftKey))?1:(k==='ArrowUp'||k==='PageUp'||(k===' '&&e.shiftKey))?-1:0;if(!dir)return;
 const y=scrollY;if(y<mk(0)-2||y>mk(5)+2)return;if(e.repeat&&performance.now()-lastKey<250){e.preventDefault();return}
 const next=Math.round((y-m0)/STEP)+dir;if(next<0||next>5)return;e.preventDefault();if(performance.now()<lock)return;lastKey=performance.now();go(next)}
/* under 1100px wide or 640px high: the finished bracket, no pin, no steps */
if(!wide.matches||!track||!pin){shown=5;draw();[0,1,2,3,4].forEach(l=>knock(l,true));route().forEach(k=>{lit.add(k.key);k.from.classList.add('on');k.to.classList.add('on')});draw();
 let rq=0;addEventListener('resize',()=>{cancelAnimationFrame(rq);rq=requestAnimationFrame(draw)});return}
track.classList.add('lg-pinned');fig.classList.add('lg-run');
/* place the camera without a glide (load, fonts, resize); a reload mid-section starts where it is */
function snapCam(l){measure();camY=cam(Math.max(l,0));cam$.style.transition='none';cam$.style.transform=`translateY(${-camY}px)`;cam$.offsetWidth;cam$.style.transition='';measure()}
function relayout(){snapCam(target);draw();sync()}
snapCam(stageNow());draw();sync();armed=true;
if(document.fonts)document.fonts.ready.then(relayout);
wide.addEventListener('change',()=>location.reload());
let raf=0;addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;sync()})},{passive:true});
addEventListener('wheel',onWheel,{passive:false});addEventListener('touchstart',onTouchStart,{passive:true});addEventListener('touchmove',onTouchMove,{passive:false});addEventListener('keydown',onKey);
let rq=0;addEventListener('resize',()=>{cancelAnimationFrame(rq);rq=requestAnimationFrame(relayout)});
})();

/* How it works, step 2: dots run from each source into SportIn while the plate is in view (Syrio, 2026-12-09).
   The members-connected counter climbs from 0 to a sample 24. */
(()=>{const f=document.querySelector('.lg-sync');if(!f)return;
const NS='http://www.w3.org/2000/svg',sv=f.querySelector('.lg-sy'),ln=sv.querySelector('.lg-sy-ln'),pu=sv.querySelector('.lg-sy-pu'),hub=sv.querySelector('.lg-sy-c'),
 ct=f.querySelector('.lg-sy-ct b'),hp=document.querySelectorAll('header .logo svg path'),still=matchMedia('(prefers-reduced-motion:reduce)'),
 CX=260,CY=180,HUB=40,GAP=400,TRAVEL=900,ORDER=[0,3,1,2],E='cubic-bezier(.22,1,.28,1)',S='cubic-bezier(.4,0,.2,1)',fmt=new Intl.NumberFormat('en');
hp.forEach(p=>sv.querySelector('.lg-sy-mk').appendChild(p.cloneNode(true)));
const nd=[...sv.querySelectorAll('.lg-sy-nd>g')].map((g,i)=>{const x=+g.dataset.x,y=+g.dataset.y,r=+g.dataset.r,d=Math.hypot(CX-x,CY-y),ux=(CX-x)/d,uy=(CY-y)/d;
 g.setAttribute('transform',`translate(${x} ${y})`);
 const p=document.createElementNS(NS,'path');p.setAttribute('d',`M${x} ${y}L${CX} ${CY}`);p.setAttribute('pathLength','1');p.style.setProperty('--i',i);ln.appendChild(p);
 return{a:[x+ux*r,y+uy*r],b:[CX-ux*HUB,CY-uy*HUB]}});
let n=0,k=0,T=0,seen=false,first=true;
function arrive(){hub.animate([{transform:'scale(1)'},{transform:'scale(1.04)',offset:.35},{transform:'scale(1)'}],{duration:280,easing:E});
 if(n<24){n++;ct.textContent=fmt.format(n)}}
function pulse(i){const{a,b}=nd[i],dot=document.createElementNS(NS,'circle');dot.setAttribute('r','3.5');pu.appendChild(dot);
 dot.animate([{transform:`translate(${a[0]}px,${a[1]}px)`,opacity:0},{opacity:1,offset:.15},{opacity:1,offset:.85},{transform:`translate(${b[0]}px,${b[1]}px)`,opacity:0}],
  {duration:TRAVEL,easing:S}).onfinish=()=>{dot.remove();arrive()}}
function step(){pulse(ORDER[k++%ORDER.length]);T=setTimeout(step,GAP)}
function sync(){const on=seen&&!document.hidden&&!still.matches;
 if(on&&!T){T=setTimeout(step,first?700:0);first=false}else if(!on){clearTimeout(T);T=0}}
new IntersectionObserver(([e])=>{seen=e.isIntersecting;if(seen)sv.classList.add('on');sync()},{threshold:.35}).observe(f);
document.addEventListener('visibilitychange',sync);still.addEventListener('change',sync);
if(still.matches)ct.textContent=24; /* reduced motion: the end value */
})();

/* How it works rows: the step list follows the row nearest the middle of the screen; rows stack (CSS sticky) */
(()=>{const sec=document.getElementById('how');if(!sec)return;const rail=[...sec.querySelectorAll('.lg-rail a')];
 const rows=[1,2,3,4].map(n=>[sec.querySelector('.s'+n),sec.querySelector('.p'+n)]);
 const hrs=[...sec.querySelectorAll('.lg-hr')];
 /* perfect overlap: a row hides once the next row sits exactly on it, so no edge, corner or shadow of it shows */
 /* text fade: while the next row slides over, the covered row's words and sample fade out, so only its plain surface shows through the glass */
 function cover(){hrs.forEach((r,i)=>{const n=hrs[i+1],a=r.getBoundingClientRect(),d=n?n.getBoundingClientRect().top-a.top:Infinity,f=Math.min(1,Math.max(0,d/a.height));
  r.classList.toggle('cov',!!n&&Math.abs(d)<1);r.classList.toggle('lg-fd',f<1);r.style.setProperty('--fd',f.toFixed(3))})}
 /* progress line: 0 when the first row sticks, 1 when the last row sits on the stack; reduced motion snaps to the active step */
 const still=matchMedia('(prefers-reduced-motion:reduce)');
 function prog(k){let p=0;if(still.matches)p=k/3;else for(let i=1;i<hrs.length;i++){const a=hrs[i-1].getBoundingClientRect(),b=hrs[i].getBoundingClientRect();p+=Math.min(1,Math.max(0,1-(b.top-a.top)/(a.height+24)))}
  if(!still.matches)p/=hrs.length-1;sec.querySelector('.lg-rail').style.setProperty('--p',p.toFixed(4))}
 let cur=-1;function pick(){cover();const mid=innerHeight*.35;let k=0;rows.forEach(([s],i)=>{if(s.getBoundingClientRect().top<mid)k=i});prog(k);
  if(k!==cur){cur=k;rail.forEach((a,i)=>{a.classList.toggle('on',i===k);if(i===k)a.setAttribute('aria-current','step');else a.removeAttribute('aria-current')})}}
 let raf=0;addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;pick()})},{passive:true});pick();
 rail.forEach((a,i)=>a.addEventListener('click',ev=>{ev.preventDefault();const r=rows[i][0].parentElement,t=parseFloat(getComputedStyle(r).top)||0;r.style.position='static';const y=r.getBoundingClientRect().top+scrollY-t;r.style.position='';
  scrollTo({top:Math.max(0,y),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})}))})();

/* How it works v3 cards: each plays once when its row is on screen; reduced motion shows the end state */
(()=>{const still=matchMedia('(prefers-reduced-motion:reduce)').matches,E='cubic-bezier(.22,1,.28,1)',S='cubic-bezier(.4,0,.2,1)';
 const once=(el,fn)=>{if(!el)return;const io=new IntersectionObserver(([e])=>{if(e.isIntersecting){io.disconnect();fn()}},{threshold:.5});io.observe(el)};
 const count=(el,from,to,ms,each)=>{const t0=performance.now();(function f(t){const p=Math.min(1,(t-t0)/ms),v=Math.round(from+(to-from)*(1-Math.pow(1-p,3)));el.textContent=v;each&&each(v);if(p<1)requestAnimationFrame(f)})(t0)};
 /* 1 Team */
 const tm=document.querySelector('.lg-tm');if(tm){const n=tm.querySelector('.lg-tm-n'),to=+n.dataset.to,m=tm.querySelector('.lg-tm-m'),ok=tm.querySelector('.lg-tm-ok'),max=30;
  const set=v=>{m.style.setProperty('--f',v/max);if(v>=20&&!tm.classList.contains('ok')){tm.classList.add('ok');if(!still)ok.animate([{transform:'scale(0)'},{transform:'scale(1)'}],{duration:360,easing:E})}};
  if(still)set(to);else{n.textContent=0;set(0);ok.style.transform='scale(0)';const lis=[...tm.querySelectorAll('.lg-tm-l li')];lis.forEach(l=>l.style.opacity=0);
   once(tm,()=>{ok.style.transform='';tm.classList.remove('ok');ok.style.transform='scale(0)';
    lis.forEach((l,i)=>l.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:420,delay:120+i*110,easing:E,fill:'forwards'}).onfinish=()=>l.style.opacity='');
    count(n,0,to,1600,v=>{set(v);if(v>=20)ok.style.transform=''})})}}
 /* 3 Score */
 const fr=document.querySelector('.lg-fair');if(fr){const cols=[...fr.querySelectorAll('.lg-fair-c')];
  cols.forEach(c=>{const d=c.querySelector('.lg-fair-d');d.innerHTML='<i></i>'.repeat(+c.dataset.n)});
  if(!still){fr.classList.add('pre');
   once(fr,()=>setTimeout(()=>{cols.forEach((c,ci)=>{const a=c.querySelector('.lg-fair-a').getBoundingClientRect(),cx=a.left+a.width/2,cy=a.top+a.height/2;
     const dots=[...c.querySelectorAll('.lg-fair-d i')];dots.forEach((d,i)=>{const r=d.getBoundingClientRect();
      d.animate([{transform:'none',opacity:1},{transform:`translate(${cx-r.left-6}px,${cy-r.top-6}px) scale(.4)`,opacity:0}],{duration:700,delay:i*12,easing:S,fill:'forwards'})});
     const t=c.querySelector('.lg-fair-t');t.animate([{opacity:0,transform:'scale(.85)'},{opacity:1,transform:'none'}],{duration:480,delay:600+dots.length*12,easing:E,fill:'forwards'})});
    const lead=fr.querySelector('.lg-lead');lead.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:360,delay:600+60*12+500,easing:E,fill:'backwards'})},500))}}
 /* 4 Play */
 const rr=document.querySelector('.lg-rr');if(rr){const ring=rr.querySelector('.lg-rr-ring .f'),ol=rr.querySelector('.lg-gt'),me=ol.querySelector('.me'),v=me.querySelector('.lg-gt-v');
  const finish=anim=>{const above=me.previousElementSibling;const r0=[...ol.children].map(l=>l.getBoundingClientRect().top);
   ol.insertBefore(me,above);[...ol.children].forEach((l,i)=>l.querySelector('.lg-gt-p').textContent=i+1);v.textContent=+v.textContent+3;
   if(!anim)return;const plus=document.createElement('span');plus.className='plus';plus.textContent='+3';me.appendChild(plus);
   plus.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none',offset:.25},{opacity:1,offset:.8},{opacity:0}],{duration:1800,easing:E,fill:'forwards'}).onfinish=()=>plus.remove();
   [me,above].forEach(l=>{const d=r0[[me,above].indexOf(l)===0?2:1]-l.getBoundingClientRect().top;l.animate([{transform:`translateY(${d}px)`},{transform:'none'}],{duration:620,delay:300,easing:E,fill:'backwards'})});me.style.zIndex=1};
  if(still)finish(false);else{ring.style.strokeDashoffset=1;
   once(rr,()=>{ring.animate([{strokeDashoffset:1},{strokeDashoffset:0}],{duration:1800,easing:'cubic-bezier(.45,0,.25,1)',fill:'forwards'}).onfinish=()=>{ring.style.strokeDashoffset=0;finish(true)}})}}
})();

/* why card shelf: the previous and next buttons move one card; they show only when the row overflows and
   grey out at each end. Reduced motion jumps instead of gliding. */
(()=>{const sh=document.querySelector('.lg-sh');if(!sh)return;
 const sc=sh.querySelector('.lg-sh-sc'),nav=sh.querySelector('.lg-sh-nav'),[pv,nx]=nav.querySelectorAll('.lg-sh-b'),
  still=matchMedia('(prefers-reduced-motion:reduce)');
 const step=()=>{const c=sc.querySelectorAll('.lg-sh-c');return c.length>1?c[1].offsetLeft-c[0].offsetLeft:sc.clientWidth};
 function upd(){const max=sc.scrollWidth-sc.clientWidth;nav.hidden=max<2;pv.disabled=sc.scrollLeft<2;nx.disabled=sc.scrollLeft>max-2}
 nav.addEventListener('click',e=>{const b=e.target.closest('.lg-sh-b');if(!b||b.disabled)return;
  sc.scrollBy({left:step()*+b.dataset.d,behavior:still.matches?'auto':'smooth'})});
 sc.addEventListener('scroll',upd,{passive:true});addEventListener('resize',upd);upd()})();

/* Section 2, Night Final on white (2026-12-17, founder request). Scroll drives six stages (groups, top two, knockout,
   semi-finals, final, cup); nothing plays by itself. One season: gym 5 (Group B) wins it. Each win draws its line with a
   pulse (no glow, founder 2026-12-17) and lights the next box; losers fade. The finalists meet under a VS, then the cup rises with rays and confetti.
   Under 1100px wide or 640px high: the finished bracket. Reduced motion: whole stages only, no confetti, no light sway. */
(()=>{const sec=document.querySelector('.lg-nf');if(!sec)return;
const svg=sec.querySelector('.lg-nf-svg'),track=sec.querySelector('.lg-nf-track'),stage=sec.querySelector('.lg-nf-stage'),cap=sec.querySelector('.lg-nf-cap'),prog=sec.querySelector('.lg-nf-prog'),
 wide=matchMedia('(min-width:1100px) and (min-height:640px)'),still=matchMedia('(prefers-reduced-motion:reduce)'),NS='http://www.w3.org/2000/svg';
const el=(t,a,p)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e};
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),io=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,out=t=>1-Math.pow(1-t,3);
const CNT=[32,16,8,4,2],
 CAPS=[['Every gym is drawn into a ','group of four','.'],['Then the ','top two',' of each group go through.'],['Knockout: ','win on Movement Index',' to go on.'],['','Eight become four',' in the semi-finals.'],['','Two gyms',' meet in the final.'],['','One gym',' lifts the cup.']];
/* the season: each group's top two go through, then one winner per match; gym 5 takes the cup */
const W=5,g2r1=new Array(32).fill(-1);
const q1=g=>4*g+(g%4),q2=g=>4*g+((g%4)+1)%4;
for(let k=0;k<4;k++){const a=2*k,b=2*k+1;g2r1[q1(a)]=4*k;g2r1[q2(b)]=4*k+1;g2r1[q1(b)]=4*k+2;g2r1[q2(a)]=4*k+3}
const route=[W,g2r1[W]];for(let r=2;r<=5;r++)route[r]=route[r-1]>>1;
const win={};for(let r=1;r<=4;r++){win[r]=[];for(let j=0;j<CNT[r]/2;j++){const w=(route[r]>>1)===j?route[r]:2*j+((j*7+r*3)%2);win[r][2*j]=w===2*j;win[r][2*j+1]=w===2*j+1}}
const adv=(r,i)=>r===0?g2r1[i]>=0:!!win[r][i],par=(r,i)=>r===0?g2r1[i]:i>>1,ghost=(r,i)=>r===0?g2r1[i]:i>>1,onR=(r,i)=>route[r]===i;
const litT=(T,r)=>r===0?1:cl((T(r)-.7)/.3),dimT=(T,r,i)=>adv(r,i)?0:out(T(r+1)),linkU=(T,r)=>io(cl(T(r+1)/.75));
/* layout: 16 gyms a side, columns toward the middle, the cup at the centre. Every box is 56-64 units (about 46px on a
   1440 x 900 screen), big enough to recognise a gym's logo; each group is a 2 x 2 block, with room between groups and no stage or group titles (founder, 2026-12-17) */
const XL=[86,236,372,488,584],SZ=[56,56,58,60,64],CX=700,F="Instrument Sans,'Helvetica Neue',Arial,sans-serif";
const right=(r,i)=>i>=CNT[r]/2,mx=(rt,x)=>rt?1400-x:x,GT=k=>70+k*170,
 gymXY=i=>{const g=i>>2,l=i%4;return[mx(g>=4,86+(l%2?31:-31)),GT(g%4)+(l>>1?90:28)]},
 X=(r,i)=>r===0?gymXY(i)[0]:mx(right(r,i),XL[r]);
const memo={},Y=(r,i)=>{const k=r+'_'+i;if(k in memo)return memo[k];return memo[k]=r===0?gymXY(i)[1]:r===1?((i%8)>>2?554:214)+((i%4)-1.5)*66:(Y(r-1,2*i)+Y(r-1,2*i+1))/2};
const CY=Y(4,0);
const elbow=(x1,y1,x2,y2)=>{const xm=(x1+x2)/2,dx=Math.sign(x2-x1),dy=Math.sign(y2-y1);if(!dy)return`M${x1} ${y1}H${x2}`;
 const rr=Math.min(10,Math.abs(y2-y1)/2,Math.abs(xm-x1));return`M${x1} ${y1}H${xm-dx*rr}Q${xm} ${y1} ${xm} ${y1+dy*rr}V${y2-dy*rr}Q${xm} ${y2} ${xm+dx*rr} ${y2}H${x2}`};
/* a qualifier's line leaves its group block's inner edge at its row (offset by column, so two in one row stay apart) */
const dpath=(r,i,j)=>r===4?`M${X(4,i)} ${CY}H${right(4,i)?CX+70:CX-70}`:r===0?elbow(mx(right(0,i),145),gymXY(i)[1]+((i%4)%2?7:-7),X(1,j),Y(1,j)):elbow(X(r,i),Y(r,i),X(r+1,j),Y(r+1,j));
const defs=el('defs',{},svg);
const rg=el('linearGradient',{id:'lgNfR',x1:'0',y1:'0',x2:'1',y2:'0'},defs);el('stop',{offset:'0','stop-color':'#6E9BFF','stop-opacity':'.32'},rg);el('stop',{offset:'1','stop-color':'#6E9BFF','stop-opacity':'0'},rg);
for(let g=0;g<8;g++){const rt=g>=4,t=GT(g%4);
 el('rect',{x:rt?1400-149:23,y:t-4,width:126,height:126,rx:14,fill:'rgba(7,81,251,.03)',stroke:g===1?'rgba(7,81,251,.45)':'rgba(7,81,251,.14)'},svg);}
for(let r=0;r<5;r++)for(let i=0;i<CNT[r];i++)if(r||adv(0,i))el('path',{d:dpath(r,i,r===4?0:ghost(r,i)),fill:'none',stroke:'rgba(7,81,251,.14)','stroke-width':1.2},svg);
const links=[];
for(let r=0;r<5;r++)for(let i=0;i<CNT[r];i++)if(adv(r,i)){const rt=onR(r,i),d=dpath(r,i,par(r,i));
 links.push({r,e:el('path',{d,fill:'none',stroke:rt?'#0751FB':'#6E9BFF','stroke-width':rt?3:1.8,'stroke-linecap':'round',pathLength:1,'stroke-dasharray':'1 1','stroke-dashoffset':1},svg),
  c:el('path',{d,fill:'none',stroke:'#2E6BFF','stroke-width':rt?5:3.5,'stroke-linecap':'round',pathLength:1,'stroke-dasharray':'.07 3',opacity:0},svg)})}
const nodes=[];
/* each box: white tile with a logo slot (a gym's logo replaces the grey mark); winning: blue frame, tinted slot */
for(let r=0;r<5;r++)for(let i=0;i<CNT[r];i++){const x=X(r,i),y=Y(r,i),z=SZ[r],g=el('g',{},svg),rt=onR(r,i),m=z-16;
 el('rect',{x:x-z/2,y:y-z/2,width:z,height:z,rx:12,fill:'#fff',stroke:'#D3DAE8','stroke-width':1.5},g);
 el('rect',{x:x-m/2,y:y-m/2,width:m,height:m,rx:8,fill:'#EEF2FA'},g);
 const f=el('g',{opacity:0},g);
 el('rect',{x:x-m/2,y:y-m/2,width:m,height:m,rx:8,fill:rt?'rgba(7,81,251,.22)':'rgba(7,81,251,.10)'},f);
 el('rect',{x:x-z/2,y:y-z/2,width:z,height:z,rx:12,fill:'none',stroke:rt?'#0751FB':'#6E9BFF','stroke-width':rt?3:2},f);
 nodes.push({r,i,g,x,y,f})}
const you=el('g',{opacity:0},svg);{const x=86,y=GT((W>>2)%4)-18;el('rect',{x,y:y-11,width:70,height:22,rx:11,fill:'#0751FB'},you);el('text',{x:x+35,y:y+1,'text-anchor':'middle','dominant-baseline':'middle',fill:'#fff','font-family':F,'font-size':12,'font-weight':600},you).textContent='Your gym'}
const rays=el('g',{opacity:0},svg);for(let k=0;k<14;k++)el('polygon',{points:'0,-7 520,-38 520,38 0,7',fill:'url(#lgNfR)',transform:`rotate(${k*360/14})`},rays);
/* the final's VS, in the style of a big European cup final broadcast (founder, 2026-12-17): a small spaced FINAL label,
   a light silver VS with wide letter spacing, and hairlines above and below that open outward. No glow. */
const sg=el('linearGradient',{id:'lgNfS',x1:'0',y1:'0',x2:'0',y2:'1'},defs);el('stop',{offset:'0','stop-color':'#0A1020'},sg);el('stop',{offset:'.55','stop-color':'#4A5368'},sg);el('stop',{offset:'1','stop-color':'#0A1020'},sg);
const hl=el('linearGradient',{id:'lgNfH',x1:'0',y1:'0',x2:'1',y2:'0'},defs);el('stop',{offset:'0','stop-color':'#0A1020','stop-opacity':'0'},hl);el('stop',{offset:'.5','stop-color':'#0A1020','stop-opacity':'.5'},hl);el('stop',{offset:'1','stop-color':'#0A1020','stop-opacity':'0'},hl);
const vs=el('g',{opacity:0},svg),vl=[CY-33,CY+35].map(y=>el('rect',{x:CX-62,y,width:124,height:1,fill:'url(#lgNfH)'},vs));
el('text',{x:CX+2,y:CY-44,'text-anchor':'middle',fill:'#5A6377','font-family':F,'font-size':11,'font-weight':600,'letter-spacing':'4'},vs).textContent='FINAL';
el('text',{x:CX+4,y:CY+3,'text-anchor':'middle','dominant-baseline':'middle',fill:'url(#lgNfS)','font-family':"Fustat,'Helvetica Neue',Arial,sans-serif",'font-size':56,'font-weight':400,'letter-spacing':'8'},vs).textContent='VS';
const cw=96,ch=cw*1886/834,cup=el('image',{href:'/leagueofbrands/lob_cup.png',x:CX-cw/2,y:CY-ch/2,width:cw,height:ch,opacity:0},svg);
let seed=11;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,COL=['#0751FB','#6E9BFF','#FFC83D','#0A1020','#BFD2FF'];
const parts=[...Array(90)].map(()=>{const a=-Math.PI/2+(rnd()-.5)*Math.PI*1.5,v=260+rnd()*460,w=4+rnd()*6;return{a,v,sp:(rnd()-.5)*4,e:el('rect',{x:-w/2,y:-w*.3,width:w,height:w*.6,fill:COL[Math.floor(rnd()*5)],opacity:0},svg)}});
for(let i=0;i<6;i++)prog.appendChild(document.createElement('i'));const bars=[...prog.children];
function render(p){const calm=still.matches;let s=.35+p*5.65;if(calm)s=Math.min(5,Math.floor(s))+.999;const T=k=>cl(s-k);
 const ci=Math.min(5,Math.floor(s)),c=CAPS[ci];if(cap._i!==ci){cap._i=ci;cap.innerHTML=c[0]+'<em>'+c[1]+'</em>'+c[2]}
 const f=s-ci;cap.style.opacity=calm||ci===5?1:ci===0?(f>.9?(1-f)/.1:1):(f<.1?f/.1:f>.9?(1-f)/.1:1);
 bars.forEach((b,k)=>b.style.setProperty('--f',cl(s-k).toFixed(3)));
 if(!calm){stage.style.setProperty('--fl',(-30+18*Math.sin(p*Math.PI*2)).toFixed(2)+'deg');stage.style.setProperty('--fr',(30-18*Math.sin(p*Math.PI*2+1)).toFixed(2)+'deg')}
 stage.style.setProperty('--fo',(.35+.45*T(5)).toFixed(3));
 const t0=T(0);
 for(const n of nodes){const sc=n.r===0?out(cl((t0-.15-(n.i%16)/16*.5)/.3)):1;
  n.g.setAttribute('transform',`translate(${n.x} ${n.y}) scale(${sc.toFixed(3)}) translate(${-n.x} ${-n.y})`);
  n.g.setAttribute('opacity',(1-.75*dimT(T,n.r,n.i)).toFixed(3));
  n.f.setAttribute('opacity',(n.r===0?(onR(0,n.i)?cl((t0-.6)/.3):0):litT(T,n.r)).toFixed(3))}
 you.setAttribute('opacity',(cl((t0-.65)/.25)*(1-T(2))).toFixed(3));
 for(const l of links){const u=linkU(T,l.r);l.e.setAttribute('stroke-dashoffset',(1-u).toFixed(4));
  l.c.setAttribute('stroke-dashoffset',(.07-u*1.07).toFixed(4));l.c.setAttribute('opacity',!calm&&u>0&&u<1?1:0)}
 const vu=cl((T(4)-.7)/.3),v=vu*(1-cl(T(5)/.35));vs.setAttribute('opacity',v.toFixed(3));
 vl.forEach(l=>l.setAttribute('transform',`translate(${CX} 0) scale(${out(vu).toFixed(3)} 1) translate(${-CX} 0)`));
 const ct=cl((T(5)-.3)/.5);cup.setAttribute('opacity',ct.toFixed(3));cup.setAttribute('transform',`translate(0 ${(70*(1-out(ct))).toFixed(1)})`);
 rays.setAttribute('opacity',(ct*.9).toFixed(3));rays.setAttribute('transform',`translate(${CX} ${CY}) rotate(${(T(5)*50).toFixed(2)})`);
 const tt=calm?0:cl((T(5)-.38)/.62);
 for(const q of parts){if(tt<=0||tt>=1){q.e.setAttribute('opacity',0);continue}
  const x=CX+Math.cos(q.a)*q.v*tt,y=CY+Math.sin(q.a)*q.v*tt+480*tt*tt;
  q.e.setAttribute('transform',`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(q.sp*tt*360).toFixed(1)})`);q.e.setAttribute('opacity',(tt<.06?tt/.06:1-tt).toFixed(3))}}
/* the section's progress: 0 when the stage pins, 1 a little before it lets go */
const pOf=()=>{const r=track.getBoundingClientRect();return cl(-r.top/((r.height-innerHeight)*.92))};
function mode(){const flat=!wide.matches;sec.classList.toggle('flat',flat);render(flat?1:pOf())}
let raf=0;addEventListener('scroll',()=>{if(!raf&&wide.matches)raf=requestAnimationFrame(()=>{raf=0;render(pOf())})},{passive:true});
wide.addEventListener('change',mode);still.addEventListener('change',mode);addEventListener('beforeprint',()=>render(1));mode();
})();
