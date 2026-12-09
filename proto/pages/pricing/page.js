/* Pricing estimator. Model (Adrian, 2026-12-09): community and leaderboard free up to FREE_UP_TO people a month;
   above that, ABOVE_PER_PERSON euro per month for each person above FREE_UP_TO only: the first 100 stay free
   (Adrian, 2026-12-09). Challenges, competitions and custom: PAID_PER_PERSON euro per person per month (draft). Set
   ABOVE_PER_PERSON to null to show "to confirm" again. */
(()=>{
  const FREE_UP_TO=100,PAID_PER_PERSON=2,ABOVE_PER_PERSON=2;
  const $=id=>document.getElementById(id);
  const r=$('prPeople'),n=$('prPeopleN'),paid=$('prPaid');
  if(!r||!n||!paid)return;
  const eur=v=>v.toLocaleString('en-GB',{maximumFractionDigits:0})+' €';
  function clamp(v){v=Math.round((+v||0)/10)*10;return Math.min(5000,Math.max(10,v))}
  function show(){
    const p=clamp(n.value),over=p>FREE_UP_TO,known=!over||ABOVE_PER_PERSON!==null;
    const base=over&&ABOVE_PER_PERSON!==null?(p-FREE_UP_TO)*ABOVE_PER_PERSON:0,add=paid.checked?p*PAID_PER_PERSON:0;
    $('prBase').textContent=!over?'Free':known?eur(base):'Price per person to confirm';
    $('prBase').classList.toggle('tbd',!known);
    $('prBaseNote').hidden=true;
    $('prAdd').textContent=paid.checked?eur(add):'Not added';
    $('prTot').textContent=(known?'':'from ')+eur(base+add);
    $('prTotNote').textContent=p.toLocaleString('en-GB')+' people · billed monthly · excl. VAT';
  }
  r.addEventListener('input',()=>{n.value=r.value;show()});
  n.addEventListener('input',()=>{r.value=clamp(n.value);show()});
  n.addEventListener('change',()=>{n.value=clamp(n.value);r.value=n.value;show()});
  paid.addEventListener('change',show);
  show();
})();
