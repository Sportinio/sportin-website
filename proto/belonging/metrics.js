// Illustrative distances only. All numeric cues are deterministic on reverse scroll.
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const ease = (s, a, b) => {
    const t = Math.max(0, Math.min(1, (s-a)/(b-a)));
    return t*t*(3-2*t);
  };
  const css = document.createElement('style');
  css.textContent = `
    .tier .shine {
      pointer-events:none;position:absolute;inset:0;
      background:linear-gradient(112deg,transparent 37%,#fff5 44%,#fff 49%,#fff5 54%,transparent 61%) 100% 0 / 310% 100%;
      mask:var(--art) center / contain no-repeat;mix-blend-mode:screen
    }
    .tier small,.score {font-variant-numeric:tabular-nums}
    .score .shifts {display:flex;justify-content:center;gap:1em;font-size:.81em;color:#9be2ff;margin-top:.7em}
    .score .shifts span {display:inline-block}
    .score.league {display:flex;flex-direction:column;align-items:stretch;gap:0;min-width:14em}
    .score .rank {display:flex;justify-content:space-between;align-items:center;gap:1.75em;height:2.08em}
    .score .rank b {color:var(--team);font-weight:600}
    .score .rank b::before {content:'';display:inline-block;vertical-align:middle;border-radius:50%;
      width:.47em;height:.47em;margin-right:.46em;background:currentColor;box-shadow:0 0 .7em currentColor}
    .score .rank span {text-shadow:0 2px 6px #000}
  `;
  document.head.append(css);
  let tiers, total, additions, league;
  function setup(){
    tiers = Array.from(document.querySelectorAll('.tier'), item => {
      const shine = document.createElement('div');
      shine.className = 'shine';
      shine.style.setProperty('--art','url("'+item.querySelector('img').getAttribute('src')+'")');
      item.querySelector('.award').prepend(shine);
      return {shine,count:item.querySelector('small')};
    });
    const panel = document.querySelector('.score:not(.league)');
    panel.innerHTML = '<small>Community goal</small><strong><b></b> <span>/ 10.000 km</span></strong><div class="shifts"></div>';
    total = panel.querySelector('b');
    additions = [['Ana',3],['Dan',5],['Mia',10]].map(([name,km]) => {
      const label = document.createElement('span');
      label.textContent = name+' +'+km+' km';
      panel.querySelector('.shifts').append(label);
      return {label,km};
    });
    const race = document.querySelector('.score.league');
    race.innerHTML = '';
    league = [['Team Blue','#85d8ff'],['Team Amber','#ffbb77']].map(([name,hue])=>{
      const row = document.createElement('div');
      row.className='rank';
      row.style.setProperty('--team',hue);
      row.innerHTML='<b>'+name+'</b><span></span>';
      race.append(row);
      return {row,value:row.querySelector('span')};
    });
  }
  function text(el,value){if(el.textContent!==value)el.textContent=value}
  window.updateMetrics = s => {
    if(!tiers)setup();
    const still = reduced.matches;
    if(s>=3.45 && s<=4.32)tiers.forEach(({count,shine},i)=>{
      const finish = [3.89,3.985,4.071][i], target = [3000,5000,10000][i];
      const left = Math.max(0,finish-s);
      const n = target-Math.ceil(left*[54,48,50][i]);
      text(count,fmt(n)+(left>0?' / '+fmt(target):'')+' steps');
      const sweep = ease(s,finish-.018,finish+.089);
      shine.style.opacity=still?0:.93*Math.sin(Math.PI*sweep);
      shine.style.backgroundPosition=(100-100*sweep)+'% 0';
    });
    if(s>=4.69 && s<=5.14){
      let sum = 8228;
      additions.forEach(({label,km},i)=>{
        const start = 4.826+i*.059;
        const u = ease(s,start,start+.058);
        label.style.opacity=u;
        label.style.transform=still?'none':'translateY('+(1-u)*.58+'em)';
        sum+=Math.round(km*u);
      });
      text(total,fmt(sum));
    }
    if(s>=5.09 && s<=5.42){
      const u=ease(s,5.19,5.30);
      const scores=[3950+Math.round(260*u),4010+Math.round(26*u)];
      const pass=ease(s,5.216,5.238);
      league.forEach(({row,value},i)=>{
        const isFirst = i===0 ? scores[0]>=scores[1] : scores[1]>scores[0];
        text(value,fmt(scores[i])+' km');
        const shift=still?0:1-pass;
        const spread=still?0:Math.sin(pass*Math.PI);
        row.style.opacity=(isFirst?1:.72)*(i===1?1-spread**3:1);
        row.style.transform='translate('+(i===0?-1:1)*.86*spread+'em,'+(i===0?1:-1)*shift*100+'%)';
      });
    }
  };
})();
