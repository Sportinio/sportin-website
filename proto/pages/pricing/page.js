/* Pricing estimator (Adrian, 2026-12-09). Prices only what is paid; the community itself is free.
   Challenge: CH_PRICE euro per challenge (up to 30 days), INCLUDED people; EXTRA euro for each person above.
   Competition: CO_PRICE euro per month, at least CO_MIN months, INCLUDED people; EXTRA euro for each person above,
   per month. */
(()=>{
  const INCLUDED=100,EXTRA=1.99,CH_PRICE=200,CO_PRICE=400,CO_MIN=3;
  const $=id=>document.getElementById(id);
  const r=$('prPeople'),n=$('prPeopleN'),m=$('prMonths'),mo=$('prMonthsN'),box=$('prMonthsBox');
  const kinds=[...document.querySelectorAll('input[name=prKind]')];
  if(!r||!n||!m||!kinds.length)return;
  const eur=v=>(Math.round(v*100)%100?v.toLocaleString('en-GB',{minimumFractionDigits:2,maximumFractionDigits:2}):v.toLocaleString('en-GB'))+' €';
  const clamp=v=>Math.min(5000,Math.max(10,Math.round((+v||0)/10)*10));
  function show(){
    const p=clamp(n.value),comp=kinds.find(k=>k.checked).value==='competition',months=Math.max(CO_MIN,+m.value||CO_MIN);
    const extra=Math.max(0,p-INCLUDED)*EXTRA;
    box.hidden=!comp;mo.textContent=months;
    if(comp){
      $('prBaseL').textContent='Competition, '+months+' months × '+CO_PRICE+' €';
      $('prBasePrice').textContent=eur(CO_PRICE*months);
      $('prExtra').textContent=eur(extra*months);
      $('prTotL').textContent='Total for the competition';
      $('prTot').textContent=eur((CO_PRICE+extra)*months);
      $('prTotNote').textContent=p.toLocaleString('en-GB')+' people · '+eur(CO_PRICE+extra)+' a month · excl. VAT';
    }else{
      $('prBaseL').textContent='Challenge, up to 30 days';
      $('prBasePrice').textContent=eur(CH_PRICE);
      $('prExtra').textContent=eur(extra);
      $('prTotL').textContent='Total for the challenge';
      $('prTot').textContent=eur(CH_PRICE+extra);
      $('prTotNote').textContent=p.toLocaleString('en-GB')+' people · excl. VAT';
    }
  }
  r.addEventListener('input',()=>{n.value=r.value;show()});
  n.addEventListener('input',()=>{r.value=clamp(n.value);show()});
  n.addEventListener('change',()=>{n.value=clamp(n.value);r.value=n.value;show()});
  m.addEventListener('input',show);
  kinds.forEach(k=>k.addEventListener('change',show));
  /* the plan cards' buttons pick the matching option in the estimator */
  document.querySelectorAll('[data-pick]').forEach(a=>a.addEventListener('click',()=>{
    const k=kinds.find(x=>x.value===a.dataset.pick);if(k){k.checked=true;show()}
  }));
  show();
})();
