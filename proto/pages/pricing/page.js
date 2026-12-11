/* Pricing estimator (Adrian, 2026-12-09; one block, 2026-12-11; challenge and competition as add-ons, 2026-12-11).
   The community is the free base, up to INCLUDED people. Everything paid is an add-on switched on in one list:
   Challenge: CH_PRICE euro per challenge (up to 30 days), INCLUDED people; EXTRA euro for each person above.
   Competition: CO_PRICE euro per month, CO_MIN to 12 months, INCLUDED people; EXTRA euro for each person above, per month.
   With both on, people above INCLUDED are charged for each one (assumption until Adrian rules). One challenge only.
   Extras: DRAFT prices until Adrian sets them, and only with a challenge or a competition on. 'run' = per challenge,
   or per month of a competition; 'once' = one-off. Numbers roll with the homepage's roll() (League card). */
(()=>{
  const INCLUDED=100,EXTRA=1.99,CH_PRICE=200,CO_PRICE=400,CO_MIN=3,PER_DOT=25,DOTS=200;
  const ADDS={live:{name:'Live commentary',price:150,per:'run'},tpl:{name:'Personalised templates',price:250,per:'once'}};
  const $=id=>document.getElementById(id);
  const form=$('estimate');if(!form)return;
  const r=$('prPeople'),n=$('prPeopleN'),field=$('prField');
  const plays=[...form.querySelectorAll('[data-play]')],months=[...form.querySelectorAll('[data-months]')],adds=[...form.querySelectorAll('[data-add]')];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const E='cubic-bezier(.22,1,.28,1)';
  const st={p:new Set(['challenge']),m:CO_MIN,a:new Set()};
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

  const em=(b,price,unit)=>{b.querySelector('em').innerHTML='+'+eur(price)+'<small>'+unit+'</small>'};
  let rowsKey='',lastLit=0;
  function show(now){
    const p=clamp(n.value),ch=st.p.has('challenge'),co=st.p.has('competition'),any=ch||co,m=st.m;
    const extraP=Math.max(0,p-INCLUDED);
    const rows=[['Community, up to 100 people','Free']];let base=0,total=0;
    if(ch){base+=CH_PRICE;rows.push(['Challenge, up to 30 days',CH_PRICE]);if(extraP)rows.push([ppl(extraP)+' people above 100, challenge',extraP*EXTRA])}
    if(co){base+=CO_PRICE*m;rows.push(['Competition, '+m+' × 400 €',CO_PRICE*m]);if(extraP)rows.push([ppl(extraP)+' people above 100, '+m+' months',extraP*EXTRA*m])}
    if(any)st.a.forEach(id=>{const a=ADDS[id];
      if(a.per==='once')rows.push([a.name+', one-off',a.price]);
      else{if(ch)rows.push([a.name+', challenge',a.price]);if(co)rows.push([a.name+', '+m+' months',a.price*m])}});
    rows.slice(1).forEach(x=>total+=x[1]);

    // what you play: switches, the season picker opens inside the competition
    plays.forEach(b=>b.setAttribute('aria-checked',st.p.has(b.dataset.play)));
    em(plays[0],CH_PRICE,'per challenge');em(plays[1],CO_PRICE,'per month');
    $('prCompBox').classList.toggle('on',co);$('prMonthsBox').hidden=!co;
    months.forEach(b=>b.setAttribute('aria-selected',+b.dataset.months===m));

    // people: slider fill and the field of dots, lit in order from where the last change stopped
    r.style.setProperty('--p',((p-10)/(4990)*100)+'%');
    const lit=Math.ceil(p/PER_DOT),inc=INCLUDED/PER_DOT,up=lit>lastLit;
    dots.forEach((d,i)=>{const c=i<Math.min(lit,inc)?'inc':i<lit?(any?'ext':'cap'):'';if(d.className!==c){
      d.style.setProperty('--d',reduced||now?'0ms':Math.min(Math.abs(i-(up?lastLit:lit)),40)*6+'ms');d.className=c}});
    lastLit=lit;
    $('prExtraP').textContent=any?ppl(extraP)+' more':ppl(extraP)+' over the free limit';

    // extras: only with a challenge or a competition on
    adds.forEach(b=>{const a=ADDS[b.dataset.add];b.disabled=!any;b.setAttribute('aria-checked',any&&st.a.has(b.dataset.add));
      em(b,a.price,a.per==='once'?'one-off':ch&&co?'per challenge or month':co?'per month':'per challenge')});
    $('prAddsOff').hidden=any;

    $('prTotL').textContent=!any?'Your community':co?'Your total, '+m+' months':'Your total';
    roll($('prTot'),any?eur(total):'Free',now);
    $('prTotNote').textContent=!any?(p<=INCLUDED?ppl(p)+' people · always free':'Free up to 100 people. For '+ppl(p)+', add a challenge or a competition.')
      :ppl(p)+' people · excl. VAT';
    const share=!any||!total?100:Math.round(base/total*100);
    $('prBar').style.setProperty('--m',Math.max(4,Math.min(96,share))+'%');
    roll($('prPctP'),share+'%',now);roll($('prPctX'),(100-share)+'%',now);

    const out=rows.map(x=>[x[0],typeof x[1]==='number'?eur(x[1]):x[1]]);
    const L=$('prLines'),key=out.map(x=>x[0].replace(/[\d.,]+/g,'')).join('|');
    if(key!==rowsKey){L.innerHTML=out.map(()=>'<div><span></span><span class="rl"><span></span></span></div>').join('');rowsKey=key;
      [...L.children].forEach((d,i)=>{d.firstChild.textContent=out[i][0];d.querySelector('.rl span').textContent=out[i][1]})}
    else [...L.children].forEach((d,i)=>{d.firstChild.textContent=out[i][0];roll(d.querySelector('.rl'),out[i][1],now)});
  }
  r.addEventListener('input',()=>{n.value=r.value;show()});
  n.addEventListener('input',()=>{r.value=clamp(n.value);show()});
  n.addEventListener('change',()=>{n.value=clamp(n.value);r.value=n.value;show()});
  plays.forEach(b=>b.addEventListener('click',()=>{const id=b.dataset.play;st.p.has(id)?st.p.delete(id):st.p.add(id);show()}));
  months.forEach(b=>b.addEventListener('click',()=>{st.m=+b.dataset.months;show()}));
  adds.forEach(b=>b.addEventListener('click',()=>{const id=b.dataset.add;st.a.has(id)?st.a.delete(id):st.a.add(id);show()}));
  // arrow keys move along the season tabs, as on the homepage
  months.forEach((b,i)=>b.addEventListener('keydown',e=>{
    if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;e.preventDefault();
    const t=months[(i+(e.key==='ArrowRight'?1:months.length-1))%months.length];t.click();t.focus()}));
  show(true);
})();
