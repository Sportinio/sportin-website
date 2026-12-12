/* Employees page scripts (prototype v2). Header glass and the entrance are the homepage's own lines.
   S2, the pinned year: page scroll moves a playhead from Jan to Dec. The season league fills behind it, each month's
   blocks build with the homepage's spBuild as the playhead reaches them (once; they stay open), and one benefit shows
   per quarter. Everything is tied to scroll, so nothing moves by itself. The rail rows jump to their quarter.
   Reduced motion or narrower than 1100px: no pin, everything shown at once (class "still").
   S3: the pricing frame is drawn with spBuild once, when 35% on screen. */
{
const root=document.documentElement,$=id=>document.getElementById(id);
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=v=>v<0?0:v>1?1:v;

const hdr=$('hdr');
const stick=()=>hdr.classList.toggle('stuck',scrollY>=8);
stick();addEventListener('scroll',stick,{passive:true});
let shown=false;const show=()=>{if(shown)return;shown=true;root.classList.remove('pre');setTimeout(()=>root.classList.add('done'),1200)};
requestAnimationFrame(()=>requestAnimationFrame(show));setTimeout(show,1000);

/* ---- the pinned year ---- */
const sec=document.querySelector('.yr'),track=$('yrTrack'),stage=$('yrStage'),cal=$('yrCal'),inner=cal.querySelector('.yr-in');
const ph=$('yrPh'),pill=$('yrPill'),fill=$('yrFill'),tint=$('yrTint');
const copy=[...$('yrCopy').children],rail=[...$('yrRail').querySelectorAll('button')];
const heads=[...cal.querySelectorAll('.yr-head .mn')],blocks=[...cal.querySelectorAll('.yb')];
const M=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const wide=matchMedia('(min-width:1100px)').matches;
const can=!reduce&&wide&&window.spBuild&&window.requestAnimationFrame;

if(!can){sec.classList.add('still');fill.style.setProperty('--f',1);}
else{
  const host=inner,b0=performance.now();
  /* hold every block now; each builds when the playhead reaches its month */
  const items=blocks.map(el=>({el,m:+el.dataset.m,b:spBuild({el,host,guides:'',dur:520,gap:60,rdur:260}),go:false}));
  const frame=spBuild({el:cal,host:stage,guides:'hv',labelIn:true,dur:1100,gap:140,rdur:0});
  let entered=false,q=-1,x=0,tx=0,raf=0,queue=[],qt=0;
  const range=()=>track.offsetHeight-stage.offsetHeight;
  const prog=()=>clamp(-(track.getBoundingClientRect().top-parseFloat(getComputedStyle(stage).top))/range());
  const pump=()=>{if(qt||!queue.length)return;const it=queue.shift();it.b.start();qt=setTimeout(()=>{qt=0;pump()},60)};
  const setQ=n=>{
    if(n===q)return;const old=q;q=n;
    copy.forEach((li,i)=>{li.classList.remove('in','out');li.classList.toggle('on',i===n);if(i===old&&old>=0)li.classList.add('out')});
    copy[n].classList.add('in');
    rail.forEach((b,i)=>{b.classList.toggle('past',i<n);b.classList.toggle('now',i===n);b.setAttribute('aria-current',i===n?'step':'false')});
    tint.style.setProperty('--tq',n);
    blocks.forEach(el=>el.classList.toggle('hot',+el.dataset.anchor===n&&el.dataset.anchor!==undefined));
  };
  const frameLoop=()=>{
    raf=0;const p=prog(),W=inner.clientWidth,lab=160,span=W-lab;
    tx=lab+p*span;x+= (tx-x)*.18;if(Math.abs(tx-x)>.3)raf=requestAnimationFrame(frameLoop);else x=tx;
    ph.style.setProperty('--x',x.toFixed(1)+'px');
    const m=Math.min(11,Math.floor(p*12));pill.textContent=M[m];
    heads.forEach((h,i)=>h.classList.toggle('cur',i===m));
    fill.style.setProperty('--f',p.toFixed(4));
    const qq=Math.min(3,Math.floor(p*4));setQ(qq);
    rail.forEach((b,i)=>b.style.setProperty('--b',i<qq?1:i===qq?clamp(p*4-qq).toFixed(3):0));
    if(entered)items.forEach(it=>{if(!it.go&&p*12>=it.m){it.go=true;queue.push(it)}});pump();
  };
  const tick=()=>{if(!raf)raf=requestAnimationFrame(frameLoop)};
  const enter=()=>{
    if(entered)return;
    const r=stage.getBoundingClientRect();if(r.top>parseFloat(getComputedStyle(stage).top)+1&&r.top>innerHeight*.35)return;
    entered=true;frame.start();
    setTimeout(()=>{ph.classList.add('on');tick()},1100);
  };
  x=160;setQ(0);
  addEventListener('scroll',()=>{enter();tick()},{passive:true});addEventListener('resize',tick);
  enter();tick();
  /* keyboard or click: jump to the start of a quarter; focus inside opens everything */
  rail.forEach((b,i)=>b.addEventListener('click',()=>{
    const top=track.getBoundingClientRect().top+scrollY-parseFloat(getComputedStyle(stage).top);
    scrollTo({top:top+range()*(i/4)+2,behavior:'smooth'})}));
  sec.addEventListener('focusin',()=>{if(!entered){entered=true;frame.finish();ph.classList.add('on');tick()}});
}

/* ---- pricing frame ---- */
const pr=document.querySelector('.eprg');
if(pr&&!reduce&&window.spBuild&&'IntersectionObserver' in window&&pr.getBoundingClientRect().top>innerHeight*.9){
  const b=spBuild({el:pr,host:pr.parentNode,guides:'v',labelIn:true,dur:900,gap:100,rdur:0});
  const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){io.disconnect();b.start()}},{threshold:.35});io.observe(pr.parentNode); /* the held frame is clipped to nothing, so watch its section */
  pr.addEventListener('focusin',b.finish,{once:true});
}
}
