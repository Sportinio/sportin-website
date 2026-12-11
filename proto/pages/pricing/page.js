/* Pricing estimator (Adrian, 2026-12-09; one block for all three and the high-tech console, 2026-12-11). Prices only
   what is paid; the community itself is free up to 100 people.
   Challenge: CH_PRICE euro per challenge (up to 30 days), INCLUDED people; EXTRA euro for each person above.
   Competition: CO_PRICE euro per month, CO_MIN to 12 months, INCLUDED people; EXTRA euro for each person above, per month.
   Add-ons: DRAFT prices until Adrian sets them. 'run' = per challenge, or per month of a competition; 'once' = one-off.
   Numbers roll with the homepage's roll() (League card). */
(()=>{
  const INCLUDED=100,EXTRA=1.99,CH_PRICE=200,CO_PRICE=400,CO_MIN=3,PER_DOT=25,DOTS=200;
  const ADDS={live:{name:'Live commentary',price:150,per:'run'},tpl:{name:'Personalised templates',price:250,per:'once'}};
  const PLANS={
    community:{p:'Free',u:'up to 100 people',f:['Leaderboard with levels','Public or private','Sentry anti-cheat']},
    challenge:{p:'200 €',u:'per challenge, up to 30 days',f:['100 people included','1.99 € each above 100','Up to 30 days']},
    competition:{p:'400 €',u:'per month, like League of Brands',f:['100 people included','1.99 € each above 100, a month','3 to 12 months']}};
  const $=id=>document.getElementById(id);
  const form=$('estimate');if(!form)return;
  const r=$('prPeople'),n=$('prPeopleN'),field=$('prField'),outIn=$('prOutIn');
  const kinds=[...form.querySelectorAll('[data-kind]')],months=[...form.querySelectorAll('[data-months]')],adds=[...form.querySelectorAll('[data-add]')];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const E='cubic-bezier(.22,1,.28,1)';
  const st={kind:'challenge',m:CO_MIN,a:new Set()};
  const eur=v=>(Math.round(v*100)%100?v.toLocaleString('en-GB',{minimumFractionDigits:2,maximumFractionDigits:2}):v.toLocaleString('en-GB'))+' €';
  const ppl=v=>v.toLocaleString('en-GB');
  const clamp=v=>Math.min(5000,Math.max(10,Math.round((+v||0)/10)*10));
  field.innerHTML='<i></i>'.repeat(DOTS);
  const dots=[...field.children];

  // Same as the homepage League card: the old text rolls up and out, the new one rolls in from below.
  function roll(el,txt,now){const o=el.lastElementChild;if(o&&o.textContent===txt)return;const s=document.createElement('span');s.textContent=txt;el.appendChild(s);
    if(!o)return;if(now||reduced){o.remove();return}
    o.animate([{transform:'none',opacity:1},{transform:'translateY(-100%)',opacity:0}],{duration:480,easing:E,fill:'forwards'}).onfinish=()=>o.remove();
    setTimeout(()=>o.remove(),520); // also when frames are paused (background tab)
    s.animate([{transform:'translateY(100%)',opacity:0},{transform:'none',opacity:1}],{duration:480,easing:E})}

  let planShown='',rowsKey='',lastLit=0,lastTotal=null;
  function show(now){
    const p=clamp(n.value),comm=st.kind==='community',comp=st.kind==='competition',m=comp?st.m:1;
    const extraP=Math.max(0,p-INCLUDED);
    const base=comm?0:comp?CO_PRICE*m:CH_PRICE, extra=comm?0:extraP*EXTRA*m;
    const addRows=comm?[]:[...st.a].map(id=>{const a=ADDS[id];return [a.name+(a.per==='once'?', one-off':comp?', '+m+' months':''),a.per==='run'?a.price*m:a.price]});
    const addSum=addRows.reduce((t,x)=>t+x[1],0), total=base+extra+addSum;

    kinds.forEach(b=>b.setAttribute('aria-selected',b.dataset.kind===st.kind));
    months.forEach(b=>b.setAttribute('aria-selected',+b.dataset.months===st.m));
    $('prMonthsBox').hidden=!comp;
    if(planShown!==st.kind){planShown=st.kind;const P=PLANS[st.kind];roll($('prPlanP'),P.p,now);$('prPlanU').textContent=P.u;
      $('prFeats').innerHTML=P.f.map((t,i)=>'<li style="--i:'+i+'">'+t+'</li>').join('')}

    // people: slider fill and the field of dots, lit in order from where the last change stopped
    r.style.setProperty('--p',((p-10)/(4990)*100)+'%');
    const lit=Math.ceil(p/PER_DOT),inc=INCLUDED/PER_DOT,up=lit>lastLit;
    dots.forEach((d,i)=>{const c=i<Math.min(lit,inc)?'inc':i<lit?(comm?'cap':'ext'):'';if(d.className!==c){
      d.style.setProperty('--d',reduced||now?'0ms':Math.min(Math.abs(i-(up?lastLit:lit)),40)*6+'ms');d.className=c}});
    lastLit=lit;
    $('prExtraP').textContent=comm?(extraP?ppl(extraP)+' over the free limit':'0 over the free limit'):ppl(extraP)+' more';

    adds.forEach(b=>{const a=ADDS[b.dataset.add];b.disabled=comm;b.setAttribute('aria-checked',!comm&&st.a.has(b.dataset.add));
      b.querySelector('em').innerHTML='+'+eur(a.price)+'<small>'+(a.per==='once'?'one-off':comp?'per month':'per challenge')+'</small>'});
    $('prAddsOff').hidden=!comm;

    $('prTotL').textContent=comm?'Your community':comp?'Total for '+m+' months':'Total for the challenge';
    roll($('prTot'),comm?'Free':eur(total),now);
    if(!now&&!reduced&&lastTotal!==null&&total!==lastTotal){outIn.classList.remove('scan');void outIn.offsetWidth;outIn.classList.add('scan')}
    lastTotal=total;
    $('prTotNote').textContent=comm?(p<=INCLUDED?ppl(p)+' people · always free':'Free up to 100 people. For '+ppl(p)+', run a challenge or a competition.')
      :comp?ppl(p)+' people · '+eur(total/m)+' a month · excl. VAT':ppl(p)+' people · excl. VAT';
    const share=comm||!total?100:Math.round(base/total*100);
    $('prBar').style.setProperty('--m',Math.max(4,Math.min(96,share))+'%');
    roll($('prPctP'),share+'%',now);roll($('prPctX'),(100-share)+'%',now);

    const rows=comm?[['Community, up to 100 people','Free']]
      :[[comp?'Competition, '+m+' × 400 €':'Challenge, up to 30 days',eur(base)],[ppl(extraP)+' people above 100'+(comp?', '+m+' months':''),eur(extra)],...addRows.map(x=>[x[0],eur(x[1])])];
    const L=$('prLines'),key=st.kind+rows.length+[...st.a].join();
    if(key!==rowsKey){L.innerHTML=rows.map(()=>'<div><span></span><span class="rl"><span></span></span></div>').join('');rowsKey=key;
      [...L.children].forEach((d,i)=>{d.firstChild.textContent=rows[i][0];d.querySelector('.rl span').textContent=rows[i][1]})}
    else [...L.children].forEach((d,i)=>{d.firstChild.textContent=rows[i][0];roll(d.querySelector('.rl'),rows[i][1],now)});
  }
  r.addEventListener('input',()=>{n.value=r.value;show()});
  n.addEventListener('input',()=>{r.value=clamp(n.value);show()});
  n.addEventListener('change',()=>{n.value=clamp(n.value);r.value=n.value;show()});
  kinds.forEach(b=>b.addEventListener('click',()=>{st.kind=b.dataset.kind;show()}));
  months.forEach(b=>b.addEventListener('click',()=>{st.m=+b.dataset.months;show()}));
  adds.forEach(b=>{
    b.addEventListener('click',()=>{const id=b.dataset.add;st.a.has(id)?st.a.delete(id):st.a.add(id);show()});
    // spotlight: the light and lit border follow the pointer (homepage card spotlight)
    b.addEventListener('pointermove',e=>{const k=b.getBoundingClientRect();b.style.setProperty('--mx',e.clientX-k.left+'px');b.style.setProperty('--my',e.clientY-k.top+'px')});
  });
  // arrow keys move along each row of tabs, as on the homepage
  [kinds,months].forEach(g=>g.forEach((b,i)=>b.addEventListener('keydown',e=>{
    if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;e.preventDefault();
    const t=g[(i+(e.key==='ArrowRight'?1:g.length-1))%g.length];t.click();t.focus()})));
  show(true);
})();
