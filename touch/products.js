(()=>{
'use strict';
const root=document.querySelector('#products');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
// Keep the testing-iOS artwork and desktop example data together, with
// lazy image requests so the introduction can start before these scenes.
const optimized={
  default_avatar_female_1:'/assets/story/optimized/ios-default_avatar_female_1.1a26796fced6.webp',
  default_avatar_female_2:'/assets/story/optimized/ios-default_avatar_female_2.bde2300f3a08.webp',
  default_avatar_female_3:'/assets/story/optimized/ios-default_avatar_female_3.e923f8dce64b.webp',
  default_avatar_male_1:'/assets/story/optimized/ios-default_avatar_male_1.93f5eeced17e.webp',
  default_avatar_male_2:'/assets/story/optimized/ios-default_avatar_male_2.09bd0ad34dcd.webp',
  default_avatar_male_3:'/assets/story/optimized/ios-default_avatar_male_3.b335e555ae37.webp',

};
const asset=(name,cls='')=>{
 const url=optimized[name]||'/assets/story/images/ios-'+name+'.png';
 return '<img decoding="async" class="'+cls+'" data-src="'+url+'" alt="">';
};
const icon=path=>'<svg viewBox="0 0 16 16" aria-hidden="true">'+path+'</svg>';
const clock=icon('<g fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="8" cy="8" r="7"/><path d="M8 3v5l3 2"/></g>');
const target=icon('<g fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="8" cy="8" r="7"/><circle cx="8" cy="8" r="4"/></g><circle cx="8" cy="8" r="2"/>');
// League of Brands 2026 standings snapshot. Preserve the published tie order.
const teams=[
 ['Ajungem Mari',8,2,1,'png'], ['Data Dive CSOP',8,0,3,'jpeg'],
 ['Planet Fitness',8,0,3,'png'], ['Porsche',7,1,3,'jpg'],
 ['Mama Harmony',7,1,3,'jpeg'], ['SportIn',6,1,4,'png'],
];
const logo=i=>`<img decoding="async" data-src="/assets/story/images/sportin60team${i}.${teams[i][4]}" alt="">`;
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
const player=(i)=>{
 const [name,face,flag,score,detail]=people[i],run=i>=3;
 const badge=run?'':i===1?'<b class="pro">PRO</b>':'<img class="tier59" crossorigin="anonymous" data-src="/assets/story/optimized/tier_gold.adeadee0bac4.webp" alt="">';
 const sub=run?`<div class="time">5 km ${clock}${detail}</div>`:'';
 return `<div class="player strip ${i===1?'me':''}">
   <b class="place">${i%3+1}</b><div class="face">${asset('default_avatar_'+face)}${badge}</div>
   <div class="profile"><b>${asset(flag)}${name}</b>${sub}</div>
   <div class="score"><b>${score}</b></div>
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
     <svg viewBox="0 0 322 90" preserveAspectRatio="none" class="outline" aria-hidden="true"><path pathLength="1" d="M161 1h143q17 0 17 17v54q0 17-17 17H18Q1 89 1 72V18Q1 1 18 1Z"/></svg>
   </div>`;
root.innerHTML=`
<section class="teams">
  <h3>League of <em>Brands</em></h3>
  <div class="season">2026 Season</div>
  <div class="picker" role="group" aria-label="League of Brands">
    <button id="showStandings" aria-pressed="true" aria-controls="teamTable">Standings</button>
    <button id="showMatches" aria-pressed="false" aria-controls="matchTable">Matches</button>
  </div>
  <div class="leagueTable">${standings}${results}</div>
</section>
<section class="boards">
  <h3>Leaderboards that <em>make it fair.</em></h3>
  <div class="pair">${board(0,'Walking','Steps')}${board(3,'Running','Pace')}</div>
  <small>Illustrative rankings</small>
</section>
<section class="rewards">
  <h3>Rewards unlocked <em>by movement.</em></h3>
  <div class="offers">${offers.map(offer).join('')}</div>
  <small>Example offers only</small>
</section>`;
const tabs=[...root.querySelectorAll('button')];
const tables=[...root.querySelector('.leagueTable').children];
tables[0].id='teamTable';tables[1].id='matchTable';
function choose(i){
  tabs.forEach((tab,k)=>{
    tab.setAttribute('aria-pressed',String(i===k));
    tables[k].setAttribute('aria-hidden',String(i!==k));
  });
  tabs[0].parentNode.classList.toggle('matches',i===1);
}
choose(0);
tabs.forEach((tab,i)=>tab.onclick=()=>choose(i));
const scenes=[...root.children].map((panel,index)=>({
  panel,scene:6+index,
  rows:[...panel.querySelectorAll('.strip,.offer')].map((row,j)=>{
    row.style.setProperty('--order',j%6);
    return {row,order:index===2?[1,0,2][j]:j%6,outline:row.querySelector('.outline path')};
  })
}));
const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
let loaded=false;
window.paintProducts=position=>{
  if(!loaded&&position>4.1){
    root.querySelectorAll('img[data-src]').forEach(img=>img.src=img.dataset.src);
    loaded=true;
  }
  for(const {panel,scene,rows} of scenes){
    const offset=position-scene;
    panel.hidden=Math.abs(offset)>=.49;
    if(panel.hidden)continue;
    panel.inert=Math.abs(offset)>.15;
    const enter=ease((.49-Math.abs(offset))/.33);
    panel.style.opacity=enter;
    panel.style.transform=reduced.matches?'none':'translateY('+(-offset*10)+'%)';
    for(const {row,order,outline} of rows){
      const f=reduced.matches?1:ease((.49-Math.abs(offset)-.025*order)/.34);
      row.style.opacity=f;
      const dx=outline?0:(order%2?1:-1)*15*(1-f);
      const dy=outline?(order===2?35:order===1?-35:0)*(1-f):0;
      row.style.transform='translate('+dx+'%,'+dy+'%) scale('+(.94+.06*f)+')';
      if(outline)outline.style.strokeDashoffset=1-f*(order===2?2/3:1);
    }
  }
};
window.paintProducts(0);
})();
