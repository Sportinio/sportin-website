(()=>{
'use strict';
// Web presentation of testing-ios 453f50d97. v59/ uses iOS Asset Catalog originals.
// The personal leaderboards and example rewards use local demonstration data.
const layer=document.createElement('div');
layer.id='p59';
layer.hidden=true;
layer.setAttribute('aria-hidden','true');
const optimized={
  default_avatar_female_1:'/assets/story/optimized/ios-default_avatar_female_1.1a26796fced6.webp',
  default_avatar_female_2:'/assets/story/optimized/ios-default_avatar_female_2.bde2300f3a08.webp',
  default_avatar_female_3:'/assets/story/optimized/ios-default_avatar_female_3.e923f8dce64b.webp',
  default_avatar_male_1:'/assets/story/optimized/ios-default_avatar_male_1.93f5eeced17e.webp',
  default_avatar_male_2:'/assets/story/optimized/ios-default_avatar_male_2.09bd0ad34dcd.webp',
  default_avatar_male_3:'/assets/story/optimized/ios-default_avatar_male_3.b335e555ae37.webp',
  race_5k:'/assets/story/optimized/ios-race_5k.e63cd97605f5.webp',
};
const asset=(name,cls='')=>{
 const url=optimized[name]||'/assets/story/images/ios-'+name+'.png';
 return '<img class="'+cls+'" data-src="'+url+'" alt="">';
};
const icon=path=>'<svg viewBox="0 0 16 16" aria-hidden="true">'+path+'</svg>';
const clock=icon('<g fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="8" cy="8" r="7"/><path d="M8 3v5l3 2"/></g>');
const target=icon('<g fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="8" cy="8" r="7"/><circle cx="8" cy="8" r="4"/></g><circle cx="8" cy="8" r="2"/>');
const route=icon('<g stroke="currentColor" fill="none" stroke-width="2"><path d="M4 3h7q5 2 0 5H5q-5 2 0 5h7"/></g><circle cx="3" cy="3" r="2"/><circle cx="13" cy="13" r="2"/>');
// League of Brands 2026 standings snapshot. Preserve the published tie order.
const teams=[
 ['Ajungem Mari',8,2,1,'png'], ['Data Dive CSOP',8,0,3,'jpeg'],
 ['Planet Fitness',8,0,3,'png'], ['Porsche',7,1,3,'jpg'],
 ['Mama Harmony',7,1,3,'jpeg'], ['SportIn',6,1,4,'png'],
];
const logo=i=>`<img data-src="/assets/story/images/sportin60team${i}.${teams[i][4]}" alt="">`;
const team=([name,w,d,l],i)=>`
  <div class="team strip" data-rank="${i+1}">
    <strong>${i+1}</strong>${logo(i)}
    <div><b>${name}</b></div>
    <b>${w}</b><span>${d}</span><span>${l}</span><b>${3*w+d}</b>
  </div>`;
const standings=`<div>
 <div class="cols"><span>#</span><span></span><span>TEAM</span><span>W</span><span>D</span><span>L</span><span>PTS</span></div>
 ${teams.map(team).join('')}
</div>`;
// Full-time fixtures in home–away order, keyed by standings index. The test
// app's DetailVersusMatchRow mirrors both teams around the central score.
const fixtures=[
 [3,6.1,5.5,5],[1,6.8,6.7,2],[4,5.2,8.6,0],
 [5,5.9,5.7,1],[2,9.1,8.9,0],[3,5.5,5.8,4]
];
const result=([home,a,b,away])=>`
 <div class="fixture strip">
  ${logo(home)}<b>${teams[home][0]}</b>
  <div class="result"><strong>${a.toFixed(1)}</strong><span>–</span><strong>${b.toFixed(1)}</strong></div>
  <b>${teams[away][0]}</b>${logo(away)}
 </div>`;
const results=`<div>
 <div class="cols resultTitle"><span>EXAMPLE MATCHES</span></div>
 ${fixtures.map(result).join('')}
</div>`;
// RankBadgeView, LeaderboardRowView, LeaderboardRunningRow.
const people=[
 ['Maya R.','female_1','ro','12.846'],
 ['Oliver M.','male_1','gb','10.000'],
 ['Alex P.','male_2','de','9.875'],
 ['Clara B.','female_2','de','4:32','22:40'],
 ['Evan H.','male_3','gb','4:47','23:55'],
 ['Ana M.','female_3','ro','5:02','25:10']
];
const rank=(i)=>`<div class="rank">
  <svg viewBox="0 0 32 46"><path pathLength="100" stroke-dasharray="${[100,100,98,97,94,88][i]} 100" d="M16 1h8q7 0 7 7v30q0 7-7 7H8q-7 0-7-7V8q0-7 7-7Z"/></svg>
  <b>${i%3+1}</b><i>${i%3===1?'—':''}</i></div>`;
const player=(i)=>{
 const [name,face,flag,score,detail]=people[i],run=i>=3;
 const badge=run?asset('race_5k','race'):i===1?'<b class="pro">PRO</b>':'<img class="tier59" crossorigin="anonymous" data-src="/assets/story/optimized/tier_gold.adeadee0bac4.webp" alt="">';
 const sub=run?`<div class="time">${route}5 <small>km</small> ${clock}${detail}</div>`:'';
 return `<div class="player strip ${i===1?'me':''}">
   ${rank(i)}<div class="face">${asset('default_avatar_'+face)}${badge}</div>
   <div class="profile"><b>${asset(flag)}${name}</b>${sub}</div>
   <div class="score"><b>${score}</b>${run?asset('shoe'):'<small>st</small>'}</div>
 </div>`;
};
const board=(i,sport,metric)=>`<div class="board"><div class="activity59"><b>${sport}</b><span>${metric}</span></div>
   ${player(i)}${player(i+1)}${player(i+2)}</div>`;
// RewardRowView, threshold leading slot, TargetLabel and partnerLogoTile.
const adidas=`<svg class="performance75" viewBox="0 0 56 56" role="img" aria-label="Adidas">
  <rect width="56" height="56" fill="white"/>
  <path fill="#101214" d="M5 33.6l8.4-4.9 6.5 11.2H8.6ZM15.7 24.9l8.4-4.9 11.5 19.9H24.4ZM26.5 16.2l8.4-4.9 16.5 28.6H40.2Z"/>
</svg>`;
const offers=[
 ['Decathlon','10%','5.000',asset('Decathlon')],
 ['Adidas','20%','10.000',adidas],
 ['eMAG','15%','15.000',asset('Emag')]
];
const offer=([brand,discount,steps,logo],i)=>`
   <div class="offer native59${i===1?' featured75':''}">
     <div class="threshold">${steps}</div>
     <div class="benefit"><b>${discount} off</b><span>${brand}</span><small>${target}${steps} steps</small></div>
     ${logo}
     <svg viewBox="0 0 322 90" class="outline"><path pathLength="1" d="M161 1h143q17 0 17 17v54q0 17-17 17H18Q1 89 1 72V18Q1 1 18 1Z"/></svg>
   </div>`;
layer.innerHTML=`
 <div class="stage59 competition">
   <div class="season59">
     <h3>League of <em>Brands</em></h3>
     <h4>2026 Season</h4>
   </div>
   <div class="league59 native59">${standings}${results}</div>
 </div>
 <div class="stage59 ranking">
   <h3>Leaderboards that <em>make it fair.</em></h3>
   <div class="pair native59">${board(0,'Walking','Steps')}${board(3,'Running','Pace')}</div>
 </div>
 <div class="stage59 prize59">
   <h3>Rewards unlocked<br><em>by movement.</em></h3>
   ${offers.map(offer).join('')}
 </div>
 <div class="counter59"></div>
 <small class="example-note"></small>`;
document.querySelector('#desktop-story').appendChild(layer);
const get=q=>layer.querySelector(q),all=q=>Array.from(layer.querySelectorAll(q));
const league=get('.competition'),ranking=get('.ranking'),reward=get('.prize59');
const strips=all('.league59 .strip'),players=all('.player'),counter=get('.counter59');
const ref=get('.me .score b'),destination=get('.featured75 .threshold');
const cards=all('.offer'),outlines=all('.outline path'),featuredCopy=get('.featured75 .benefit');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const ease=(s,a,b)=>{const t=Math.max(0,Math.min(1,(s-a)/(b-a)));return t*t*(3-2*t)};
const stage=(el,w)=>{el.style.opacity=w;el.style.visibility=w>.0001?'visible':'hidden'};
const slide=(el,x,y)=>{el.style.transform=reduced.matches?'none':'translate('+x+'em,'+y+'em)'};
// Keep the story controller's original hook. No elapsed-time sequencer, including on reverse.
let loaded=false;
window.renderProduct47=s=>{
 if(!loaded&&s>29&&s<70){
   all('img[data-src]').forEach(img=>img.src=img.dataset.src);
   loaded=true;
 }
 const off=s<=53.42||s>=63.86;
 if(layer.hidden!==off)layer.hidden=off;
 if(off)return;
 const at=(a,b)=>ease(s,a,b);
 // The six medal loops approach the outer rails through 53.97.
 // Keep the table in the clear centre as the last few percent settle.
 const enter=at(53.42,53.95),exit=at(54.32,55.44);
 const show=at(55.48,57.1),leave=at(58.35,59.02);
 const win=at(60,61.78),end=at(62.48,63.86);
 const note=get('.example-note');
 const caption=s<55.46?'Illustrative standings and results':s<60?'Illustrative rankings':'Example offers only';
 if(note.textContent!==caption)note.textContent=caption;
 note.style.opacity=Math.max(enter*(1-exit),show*(1-leave),win*(1-end));
 stage(league,enter*(1-exit));stage(ranking,show*(1-leave));stage(reward,win*(1-end));
 slide(league,0,(1-enter)*.7-.7*exit);
 strips.forEach((row,i)=>{
   const delay=(i%6)*.035+(i<6?0:.015);
   const p=at(53.48+delay,53.8+delay);
   row.style.opacity=p;
   slide(row,(i<6?-1:1)*((1-p)*8+exit*8),0);
 });
 players.forEach((row,i)=>{
   const p=at(55.68+(i%3)*.21,57.32+(i%3)*.21);
   row.style.opacity=p;
   slide(row,(i<3?-1:1)*(1-p)*12,0);
 });
 slide(reward,0,1.5*(1-win)-1.5*end);
 cards.forEach((card,i)=>{
   // The centre unlocks first, then its neighbours. Each ring follows its own threshold.
   const delay=[.22,0,.4][i];
   const p=at(61.27+delay,61.59+delay);
   const v=at(62.65-delay,63.78-delay);
   card.style.opacity=p*(1-v);
   slide(card,0,(i-1)*5*(1-p+v));
   outlines[i].style.strokeDashoffset=1-(i===2?2/3:1)*at(61.29+delay,61.6+delay);
 });
 // Hold each row clear until the travelling count reaches its slot.
 featuredCopy.style.opacity=reduced.matches?1:at(61.51,61.88);
 // Carry the current member's exact count from the walking row into the sponsor offer.
 const rise=at(59.02,59.98),settle=at(60.08,61.27);
 const carrying=s>58.35&&s<61.76&&!reduced.matches;
 const value=Math.round(9968+32*at(57.95,59.94)).toLocaleString('de-DE');
 if(ref.textContent!==value)ref.textContent=value;
 ref.style.visibility=carrying?'hidden':'';
 destination.style.color=carrying?'transparent':'';
 counter.hidden=!carrying;
 if(!carrying)return;
 const from=ref.getBoundingClientRect(),to=destination.getBoundingClientRect();
 const between=(a,b,t)=>a+(b-a)*t;
 const along=(x,m,y)=>between(between(x,m,rise),y,settle);
 counter.style.left=along(from.left+from.width/2,innerWidth*.5,to.left+to.width/2)+'px';
 counter.style.top=along(from.top+from.height/2,innerHeight*.55,to.top+to.height/2)+'px';
 counter.style.fontSize=along(2.25,8.5,1.82)+'em';
 if(counter.textContent!==value)counter.textContent=value;
};
})();
