/* Employees hero: the year ring draws once (Syrio spec, 2026-12-09). One rAF clock moves the band head and a 1px hand that rides it (fades out at the end); event tags
   land by CSS transition when the head passes their month. Hidden tab, off-screen ring or a backstop (3.2 s after the draw starts, 6 s after load) all
   jump to the full ring. */
(()=>{
const root=document.documentElement;
if(!root.classList.contains('em-arm'))return;
const band=document.querySelector('.em-band');
const hand=document.querySelector('.em-hand');
const tags=[...document.querySelectorAll('.em-ev')].map(el=>({el,at:+el.dataset.m+.5}));
const LEAD=300,MONTH=180,LIN=11*MONTH,TAIL=2*MONTH;
const head=t=>t<=0?0:t<LIN?t/MONTH:t<LIN+TAIL?11+(u=>1-(1-u)*(1-u))((t-LIN)/TAIL):12;
let raf=0,t0=0,done=false;
const finish=()=>{if(done)return;done=true;cancelAnimationFrame(raf);
  tags.forEach(m=>m.el.classList.add('is-in'));
  root.classList.remove('em-arm');band.style.strokeDashoffset='';
  document.removeEventListener('visibilitychange',onVis)};
const onVis=()=>{if(document.hidden)finish()};
const tick=now=>{const h=head(now-t0-LEAD);band.style.strokeDashoffset=12-h;
  if(hand)hand.setAttribute('transform',`rotate(${(h*30).toFixed(2)} 260 260)`);
  for(const m of tags)if(h>=m.at)m.el.classList.add('is-in');
  h>=12?finish():raf=requestAnimationFrame(tick)};
const start=()=>{const r=band.getBoundingClientRect();
  if(r.bottom<0||r.top>innerHeight)return finish();
  t0=performance.now();setTimeout(finish,3200);raf=requestAnimationFrame(tick)};
document.addEventListener('visibilitychange',onVis);
setTimeout(finish,6000);
if(!root.classList.contains('pre'))start();
else new MutationObserver((_,o)=>{if(!root.classList.contains('pre')){o.disconnect();start()}})
  .observe(root,{attributes:true,attributeFilter:['class']});
})();

/* S2: the year stacks up (Syrio spec, 2026-12-09). Plays once when the stack is 40% in view. Three beats 560 ms apart;
   each new season rises into the front slot while earlier ones step back one 52px/.06 step. Hidden tab, print, or a
   section already scrolled past all jump to the final stack. */
(()=>{
const root=document.documentElement;
const stack=document.querySelector('.em-stack');
if(!stack||!matchMedia('(min-width:1100px) and (prefers-reduced-motion:no-preference)').matches||document.visibilityState!=='visible'||navigator.webdriver||/[?&]static\b/.test(location.search))return;
if(stack.getBoundingClientRect().top<=innerHeight)return; // already on screen: keep the static stack
root.classList.add('em-s2-arm');
const cards=[...stack.children],LEAD=120,STEP=560,MOVE=440;
const pose=d=>`translateY(${-52*d}px) scale(${1-.06*d})`;
let timers=[],done=false,io;
const finish=()=>{if(done)return;done=true;timers.forEach(clearTimeout);io&&io.disconnect();
  root.classList.remove('em-s2-arm');
  cards.forEach(c=>{c.style.transform='';c.style.opacity=''});
  document.removeEventListener('visibilitychange',onVis);removeEventListener('beforeprint',finish)};
const onVis=()=>{if(document.hidden)finish()};
const beat=k=>{for(let i=0;i<=k;i++){const c=cards[i];c.style.transform=pose(k-i);c.style.opacity='1'}};
const play=()=>{io.disconnect();
  for(let k=1;k<cards.length;k++)timers.push(setTimeout(()=>beat(k),LEAD+(k-1)*STEP));
  timers.push(setTimeout(finish,LEAD+(cards.length-2)*STEP+MOVE+120))};
const watch=()=>{io=new IntersectionObserver(([e])=>{
    if(e.intersectionRatio>=.4)play();else if(e.boundingClientRect.top<0)finish()},{threshold:.4});
  io.observe(stack)};
document.addEventListener('visibilitychange',onVis);addEventListener('beforeprint',finish);
if(!root.classList.contains('pre'))watch();
else new MutationObserver((_,o)=>{if(!root.classList.contains('pre')){o.disconnect();watch()}})
  .observe(root,{attributes:true,attributeFilter:['class']});
})();
