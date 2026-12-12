/* Gym page scripts (prototype, version 2). Header glass, entrance and scroll reveal are the homepage's own lines.
   New here:
   - hero stack: press or focus a challenge card to bring it to the front.
   - funnel machine: page scroll runs one season. Squares (people) enter from the left, pass five gates, some leave
     (they fall away grey), the ones who share send a friend (outlined square) round the loop back to the start.
     Scroll-driven, nothing moves by itself. Reduced motion: one still frame, all five steps shown.
   - divider: drag or use the arrow keys to compare the ad and the challenge. It swings once when drawn.
   - share ripple: runs once when drawn, and again on "Share again". Reduced motion: final state, no ripple.
   - tickets: press to tear the stub off. Nothing tears by itself.
   - season wall: page scroll fills the weeks and lights the levels. Reduced motion: the full season.
   Frames are drawn with the homepage's spBuild, once, when their section is 35% on screen. */
{
const root=document.documentElement,$=id=>document.getElementById(id);
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=v=>v<0?0:v>1?1:v;

const hdr=$('hdr');
const stick=()=>hdr.classList.toggle('stuck',scrollY>=8);
stick();addEventListener('scroll',stick,{passive:true});
let shown=false;const show=()=>{if(shown)return;shown=true;root.classList.remove('pre');setTimeout(()=>root.classList.add('done'),1200)};
requestAnimationFrame(()=>requestAnimationFrame(show));setTimeout(show,1000);
if('IntersectionObserver' in window){
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting||e.boundingClientRect.top<0){e.target.classList.add('seen');io.unobserve(e.target)}}),{threshold:.15});
 document.querySelectorAll('.rv').forEach(el=>io.observe(el));
 root.classList.add('armed');
}

/* ---- hero stack ---- */
const cards=[...document.querySelectorAll('.gcard')];
const front=c=>{const i=+c.dataset.i;if(!i)return;cards.forEach(o=>{const j=+o.dataset.i;o.dataset.i=o===c?0:(j<i?j+1:j)})};
cards.forEach(c=>{c.addEventListener('click',()=>front(c));c.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();front(c)}})});

/* ---- funnel machine ---- */
const fm=document.querySelector('.fm'),svg=$('fmSvg'),steps=[...document.querySelectorAll('#fmSteps li')];
if(fm&&svg){
 const NS='http://www.w3.org/2000/svg',GX=[112,252,392,532,672],Y=186,X0=24,X1=736,N=46,D=.42,LOOP=.3,S=13;
 const names=['Prize','Join','Play','Buy','Share'];
 const icons=['/medals/gold.png','/proto/media/app/default_avatar_female_2.png','/levels/gold.png',null,null];
 const tick4='<path d="M-14 -9h28v6a3 3 0 0 0 0 6v6h-28v-6a3 3 0 0 0 0-6z" fill="#fff" stroke="#0751FB" stroke-width="1.6"/><path d="M4 -9v18" stroke="#0751FB" stroke-width="1.4" stroke-dasharray="2 2"/>';
 const share5='<rect x="-10" y="-15" width="20" height="30" rx="4" fill="#fff" stroke="#0751FB" stroke-width="1.6"/><path d="M-5 8h10" stroke="#0751FB" stroke-width="1.6" stroke-dasharray="2 1.5"/><path d="M0 -8v9M-4 -4l4-4 4 4" fill="none" stroke="#0751FB" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>';
 const loopD=`M${X1} ${Y}V${Y+160}Q${X1} ${Y+180} ${X1-20} ${Y+180}H${X0+20}Q${X0} ${Y+180} ${X0} ${Y+160}V${Y}`;
 let h=`<path class="trk" d="M${X0} ${Y}H${X1}"/><path class="lpp" id="fmLoop" d="${loopD}"/>`;
 h+=`<text class="lt2" x="380" y="${Y+204}">Friends come back to the start</text>`;
 GX.forEach((x,k)=>{
  h+=`<circle class="ic" cx="${x}" cy="${Y-96}" r="24"/>`;
  h+=icons[k]?`<image href="${icons[k]}" x="${x-17}" y="${Y-113}" width="34" height="34"${k===1?' clip-path="url(#fmAv)"':''}/>`:`<g transform="translate(${x} ${Y-96})">${k===3?tick4:share5}</g>`;
  h+=`<rect class="gate" x="${x-32}" y="${Y-56}" width="64" height="112" rx="12"/><text class="gl" x="${x}" y="${Y+80}">0${k+1} ${names[k]}</text>`});
 svg.setAttribute('viewBox','0 0 760 410');
 svg.innerHTML=`<defs><clipPath id="fmAv"><circle cx="${GX[1]}" cy="${Y-96}" r="17"/></clipPath></defs>`+h+'<g id="fmQ"></g>';
 const loop=$('fmLoop'),LL=loop.getTotalLength(),gq=$('fmQ'),gates=[...svg.querySelectorAll('.gate')],gls=[...svg.querySelectorAll('.gl')];
 const rnd=i=>{const x=Math.sin(i*12.9898+4.1)*43758.5453;return x-Math.floor(x)};
 /* how many gates each passes before leaving; 5 means it shares */
 const lvl=i=>{const r=rnd(i);return r<.12?1:r<.26?2:r<.4?3:r<.55?4:5};
 const mk=cls=>{const r=document.createElementNS(NS,'rect');r.setAttribute('width',S);r.setAttribute('height',S);r.setAttribute('rx',3);r.setAttribute('class',cls);r.style.opacity=0;gq.appendChild(r);return r};
 const ppl=[];for(let i=0;i<N;i++){const p={s:i/N*.62,L:lvl(i),lane:((i*7)%5-2)*17,el:mk('q')};if(p.L===5)p.f={el:mk('q f'),L:lvl(i+101),lane:((i*3)%5-2)*17};ppl.push(p)}
 const put=(el,x,y,o)=>{el.setAttribute('x',(x-S/2).toFixed(1));el.setAttribute('y',(y-S/2).toFixed(1));el.style.opacity=o};
 const walk=(el,u,L,lane)=>{
  if(u<0||u>1){el.style.opacity=0;return}
  const x=X0+u*(X1-X0),cut=L<5?GX[L-1]+44:Infinity;
  if(x<cut){put(el,x,Y+lane,1);el.classList.remove('x');return}
  const k=clamp((x-cut)/90);el.classList.add('x');put(el,cut+k*26,Y+lane+k*96,(1-k).toFixed(2))};
 const frame=T=>{
  ppl.forEach(p=>{
   walk(p.el,(T-p.s)/D,p.L,p.lane);
   if(p.f){const v=(T-p.s-D)/LOOP;
    if(v<0)p.f.el.style.opacity=0;
    else if(v<1){const q=loop.getPointAtLength(v*LL);p.f.el.classList.remove('x');put(p.f.el,q.x,q.y,1)}
    else walk(p.f.el,(T-p.s-D-LOOP)/D,p.f.L,p.f.lane)}
  });
 };
 const setStep=k=>{steps.forEach((li,i)=>li.classList.toggle('on',i===k));gates.forEach((g,i)=>g.classList.toggle('on',i===k));gls.forEach((g,i)=>g.classList.toggle('on',i===k))};
 if(reduce){frame(.72);steps.forEach(li=>li.classList.add('on'));gates.forEach(g=>g.classList.add('on'))}
 else{
  let raf=0;const tick=()=>{raf=0;const r=fm.getBoundingClientRect(),p=clamp(-r.top/(r.height-innerHeight));frame(.06+p*1.12);setStep(Math.min(4,Math.floor(p*5)))};
  const kick=()=>{if(!raf)raf=requestAnimationFrame(tick)};addEventListener('scroll',kick,{passive:true});addEventListener('resize',kick);tick();
 }
}

/* ---- divider ---- */
const split=$('split'),spR=$('spR');
if(split&&spR){
 split.classList.add('cold');
 spR.addEventListener('input',()=>split.style.setProperty('--x',spR.value+'%'));
}
const nudge=()=>{ /* once: the divider swings to show both sides, then rests in the middle */
 if(!split)return;split.classList.remove('cold');if(reduce)return;
 const keys=[[0,50],[700,30],[1500,68],[2200,50]];let t0=0,stop=false;
 split.addEventListener('pointerdown',()=>{stop=true},{once:true});spR.addEventListener('keydown',()=>{stop=true},{once:true});
 const go=now=>{if(stop)return;if(!t0)t0=now;const t=now-t0;let i=0;while(i<keys.length-1&&t>keys[i+1][0])i++;
  if(i>=keys.length-1){split.style.setProperty('--x','50%');spR.value=50;return}
  const [ta,a]=keys[i],[tb,b]=keys[i+1],k=(t-ta)/(tb-ta),e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2,x=a+(b-a)*e;
  split.style.setProperty('--x',x.toFixed(2)+'%');spR.value=Math.round(x);requestAnimationFrame(go)};
 requestAnimationFrame(go);
};

/* ---- share ripple ---- */
const grid=$('ripGrid'),rgo=$('ripGo');let ripT=[];
let rip=()=>{};
if(grid){
 const C=21,R=9,cx=10,cy=4;grid.style.setProperty('--cols',C);
 const cells=[];for(let y=0;y<R;y++)for(let x=0;x<C;x++){const i=document.createElement('i');grid.appendChild(i);const d=Math.hypot(x-cx,(y-cy)*1.15),r=Math.sin((x*31+y*17)*12.9898)*43758.5;cells.push({i,d,j:(r-Math.floor(r))<.2})}
 rip=()=>{ripT.forEach(clearTimeout);ripT=[];cells.forEach(c=>c.i.className='');cells.forEach(c=>{
  if(c.d===0){c.i.className='r0';return}
  if(c.d>8.6)return;
  if(reduce){c.i.className=c.j?'r2':'r1';return}
  const t1=c.d*85,t2=t1+520+c.d*30;
  ripT.push(setTimeout(()=>c.i.className='r1',t1));if(c.j)ripT.push(setTimeout(()=>c.i.className='r2',t2));
 })};
 if(rgo)rgo.addEventListener('click',rip);
}

/* ---- tickets ---- */
const tks=[...document.querySelectorAll('.tk-b')];
tks.forEach(b=>b.addEventListener('click',()=>b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')==='true'?'false':'true')));

/* ---- season wall ---- */
const wall=$('wall'),wk=$('wk'),wkn=$('wkn'),climb=[...document.querySelectorAll('#climb span')];
if(wall&&wk){
 const W=[];for(let i=0;i<52;i++){const c=document.createElement('i');wk.appendChild(c);W.push(c)}
 let last=-1;const setW=n=>{if(n===last)return;last=n;W.forEach((c,i)=>c.className=i<n-1?'on':i===n-1?'now':'');
  climb.forEach(s=>s.classList.toggle('on',+s.style.getPropertyValue('--w')<=n));if(wkn)wkn.textContent='Week '+n};
 if(reduce)setW(52);
 else{let raf=0;const tick=()=>{raf=0;const r=wall.getBoundingClientRect(),q=clamp((innerHeight*.9-r.top)/(innerHeight*.75));setW(Math.max(1,Math.round(q*52)))};
  const kick=()=>{if(!raf)raf=requestAnimationFrame(tick)};addEventListener('scroll',kick,{passive:true});tick()}
}

/* ---- builds ---- */
const when=(el,fn)=>{const o=new IntersectionObserver(es=>{if(es[0].isIntersecting||es[0].boundingClientRect.top<0){o.disconnect();fn()}},{threshold:.35});o.observe(el)};
const after={split:nudge,rip:()=>rip(),tix:()=>{}};
const frames=[[split,'split'],[document.querySelector('.rip-fig'),'rip'],[$('tix'),'tix'],[wall,null],[document.querySelector('.gclose .cin'),null]];
if(reduce||!window.spBuild){frames.forEach(([el,k])=>{if(el&&k)when(el.parentNode,after[k])})}
else{
 const sb=(el,o)=>spBuild(Object.assign({el,host:el.parentNode,guides:'hv',dur:900},o));
 frames.forEach(([el,k])=>{if(!el)return;const b=sb(el,{onOpen:k?()=>setTimeout(after[k],250):null});when(el.parentNode,b.start)});
 const sts=[...document.querySelectorAll('.sts li')];
 if(sts.length){const bs=sts.map(li=>sb(li,{guides:'v',dur:700}));when(sts[0].parentNode,()=>bs.forEach((b,i)=>setTimeout(b.start,i*260)))}
}
}
