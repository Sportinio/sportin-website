(()=>{
  'use strict';
  const desktop=document.querySelector('#desktop-story');
  const $=q=>desktop.querySelector(q);
  const ground=$('main');
  // A small fixed grain tile combines fine aggregate with worn patches and
  // shallow scratches. No painting or random allocation during playback.
  const tile=document.createElement('canvas'),size=384;
  tile.width=tile.height=size;
  const brush=tile.getContext('2d');
  if(brush){
    let seed=2971;
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const grain=brush.createImageData(size,size);
    for(let i=3;i<grain.data.length;i+=4){
      const grit=random();
      grain.data[i]=grit<.049?0:grit<.15?76:168+random()*87;
    }
    brush.putImageData(grain,0,0);
    brush.globalCompositeOperation='destination-out';
    for(let i=0;i<450;i++){
      const x=random()*size,y=random()*size,r=.35+random()**3*3.2;
      brush.globalAlpha=.35+random()*.65;
      for(let j=0;j<5;j++){
        brush.fillRect(x+random()*r*2,y+random()*r,random()*r+.45,random()*r*.75+.3);
      }
    }
    for(let i=0;i<18;i++){
      const x=random()*size,y=random()*size;
      brush.globalAlpha=.22+random()*.44;
      brush.lineWidth=.5+random()*.9;
      brush.beginPath();brush.moveTo(x,y);
      brush.lineTo(x+2+random()*2,y+3+random()*24);brush.stroke();
    }
    ground.style.setProperty('--grain','url('+tile.toDataURL()+')');
    const paintGrain=document.createElement('canvas');
    paintGrain.width=paintGrain.height=size;
    paintGrain.getContext('2d').drawImage(tile,0,0);
    window.sportInPaintGrain=paintGrain;
    // Reuse the tile for a quieter, continuous layer of road aggregate.
    brush.globalCompositeOperation='source-over';brush.globalAlpha=1;
    for(let i=0;i<grain.data.length;i+=4){
      const rock=random()**3;
      grain.data[i]=70;grain.data[i+1]=81;grain.data[i+2]=96;
      grain.data[i+3]=255*rock;
    }
    brush.putImageData(grain,0,0);
    ground.style.setProperty('--asphalt','url('+tile.toDataURL()+')');
  }

  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const rows=[...document.querySelectorAll('#intro .type-row')];
  const captions=[...document.querySelectorAll('#distance-cue .caption')];
  const explore=$('.explore'),voice=$('#voice'),take=$('#take');
  const prompt=document.createElement('span');
  prompt.className='prompt';voice.append(prompt);
  // One chapter per page height after the first three opening gestures.
  const commonAt=2.55;
  const chapters=[
    ['common',4],['need',6],
    ['thousands',14,'connected65.mp3'],['alone',16.9,'somehow65.mp3'],
    ['apart',23.35,'apart65.mp3'],['turn',34,'turn.mp3'],
    ['levels',49.72,'challenge59.mp3'],['competition',54,'teams59.mp3'],
    ['leaderboard',58,'fair59.mp3'],['reward',62,'rewards59.mp3'],
    ['year',66,'year47.mp3'],
    ['gyms',107,null],['followers',115,null],['growth',123,null],
    ['build',127,null]
  ];
  const audioRoot='/assets/story/audio/';
  const clips=['line-1.wav','line-2.wav','line-3.wav',...chapters.map(([id,,file])=>file===null?null:file||id+'.mp3')].map(src=>src?audioRoot+src:null);
  const nativeBands=chapters.slice(1).map((_,i)=>[commonAt+1+i-.32,commonAt+1+i+.32]);
  const nativeHash=()=>chapters.slice(1).some(([id])=>window.location?.hash==='#'+id);
  let muted=false,blocked=false,current=-2,token=0;
  // Keep both playheads on exit so a reverse scroll resumes the same loops.
  function stadiumLoop(id,src){
    const audio=document.createElement('audio');
    audio.id=id;
    audio.loop=true;
    audio.preload='auto';
    audio.volume=0;
    audio.src=audioRoot+src;
    document.body.append(audio);
    return audio;
  }
  const crowd=stadiumLoop('stadium-crowd','stadium49.mp3');
  const drums=stadiumLoop('stadium-drums','drums50.mp3');
  let crowdRequested=false,crowdDenied=false,crowdToken=0,crowdLevel=0;
  function silenceCrowd(){
    if(!crowdRequested)return;
    crowdToken++;
    crowdRequested=false;
    crowdLevel=0;
    crowd.volume=drums.volume=0;
    crowd.pause();drums.pause();
  }
  function updateCrowd(dt){
    if(s<=5.1||s>=13.8||document.hidden||muted||blocked||crowdDenied){
      silenceCrowd();
      return;
    }
    if(!crowdRequested){
      const request=++crowdToken;
      crowdRequested=true;
      Promise.all([crowd.play(),drums.play()]).catch(()=>{
        if(request!==crowdToken)return;
        silenceCrowd();
        crowdDenied=true;
        paintVoice();
      });
    }
    const speaking=!take.paused&&!take.ended;
    const gain=(speaking?.15:.31)*(1+.12*ease(8,12,s));
    const tau=speaking?.095:.32;
    crowdLevel+=(gain-crowdLevel)*(1-Math.exp(-dt/tau));
    const amount=crowdLevel*ease(5.1,6,s)*(1-ease(12.1,13.8,s));
    if(Math.abs(crowd.volume-amount)>.0001)crowd.volume=amount;
    const percussion=amount*(.55+.32*ease(6,12,s));
    if(Math.abs(drums.volume-percussion)>.0001)drums.volume=percussion;
  }
  function paintVoice(){
    const needsSound=blocked||crowdDenied;
    voice.setAttribute('aria-pressed',String(!muted&&!needsSound));
    voice.title=needsSound?'Enable sound':muted?'Unmute sound':'Mute sound';
    voice.setAttribute('aria-label',voice.title);
    voice.classList.toggle('needs-sound',needsSound);
    voice.classList.toggle('live',!needsSound&&!muted&&!take.paused&&!take.ended);
    prompt.textContent=needsSound?'Enable sound':'';
  }
  function speak(index){
    const request=++token;
    current=index;take.pause();paintVoice();
    if(!clips[index]||document.hidden||muted)return;
    if(take.getAttribute('src')!==clips[index])take.src=clips[index];
    take.currentTime=0;
    take.play().then(()=>{
      if(request===token){blocked=false;paintVoice()}
    }).catch(()=>{
      if(request===token){blocked=true;paintVoice()}
    });
  }
  take.addEventListener('ended',paintVoice);
  take.addEventListener('pause',paintVoice);
  voice.onclick=()=>{
    const crowdOnly=crowdDenied&&!blocked&&!muted;
    muted=!(blocked||muted||crowdDenied);
    blocked=crowdDenied=false;
    take.muted=crowd.muted=drums.muted=muted;
    if(crowdOnly)paintVoice();else speak(current);
    updateCrowd(0);
  };
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){token++;take.pause();silenceCrowd()}
  });
  const clamp=k=>Math.min(1,Math.max(0,k));
  const ease=(a,b,t)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u)};
  const journey=[[0,0],[.6,.7],[1,1.35],[1.55,2.7],...chapters.map(([,time],i)=>[commonAt+i,time])];
  // One uninterrupted step bends the line, splits it and fills the six circles.
  // Shared slopes keep the line moving continuously through each knot.
  function splitTime(u){
    const cubic=(a,b,start,end,entry,exit)=>{
      const t=(u-a)/(b-a),q=1-t;
      return start+(end-start)*t*t*(3-2*t)+(b-a)*t*q*(entry*q-exit*t);
    };
    if(u<.27)return cubic(0,.27,34,38,10,14);
    if(u<.47)return cubic(.27,.47,38,40.44,14,8);
    if(u<.63)return cubic(.47,.63,40.44,41.58,8,12);
    if(u<.83)return cubic(.63,.83,41.58,45.6,12,23);
    return cubic(.83,1,45.6,49.72,23,6);
  }
  function sceneAt(v){
    for(let i=1;i<journey.length;i++){
      const [a,start]=journey[i-1],[b,end]=journey[i];
      if(v<=b){
        const u=clamp((v-a)/(b-a));
        // Run the stadium wave into the crowd without another landing.
        // The second half of the same scroll is reserved for s12–14.
        if(start===6&&end===14)return 6+8*u*(2-u);
        // Two reversible shapes share one landing, with a reading hold between them.
        if(end===107||end===115||end===123)
          return start+(end-4-start)*ease(0,.48,u)+4*ease(.66,1,u);
        return end===49.72?splitTime(u):start+(end-start)*u;
      }
    }
    return journey.at(-1)[1];
  }
  // Six example walking targets with SportIn profile tiers.
  const showLevels=(()=>{
  const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const ease = (s,a,b) => {
    const t = Math.max(0,Math.min(1,(s-a)/(b-a)));
    return t*t*(3-2*t);
  };
  const write = (node,value) => {
    if(node.textContent!==value) node.textContent=value;
  };
  const check = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="currentColor"/><path d="M6.5 12l3.6 3.6 7.4-7.5" stroke="#041022" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const tiers = [
    ['Bronze',3000,23,34,'#ffb383'],
    ['Silver',5000,50,34,'#cae5ff'],
    ['Gold',10000,77,34,'#ffdb68'],
    ['Platinum',15000,23,73,'#74eddd'],
    ['Diamond',20000,50,73,'#8eb6ff'],
    ['Master',25000,77,73,'#d69bff']
  ];
  const art = (url,alt) => '<div class="art" style="--mask:url('+url+')"><img src="'+url+'" alt="'+alt+'"><i></i></div>';
  const root=$('#product');
  root.innerHTML=`<div class="goals-title" hidden>Challenges that meet you <strong>at your level.</strong></div>
    ${tiers.map(([name,goal,x,y,tone])=>`
      <section hidden class="tier" style="left:${x}%;top:${y}%;--metal:${tone}">
        ${art('/assets/story/images/tier_'+name.toLowerCase()+'.png','')}
        <strong>${name}</strong><small><b></b> steps</small>
      </section>`).join('')}
`;
  const heading=root.querySelector(".goals-title");
  const medals = [...root.querySelectorAll('.tier')].map(section=>{
    const badge = section.querySelector('.art');
    badge.insertAdjacentHTML('beforeend',check);
    return {section,badge,count:section.querySelector('b'),tick:badge.querySelector('svg')};
  });
  function show(el,s,start,end){
    const visible=s>start&&s<end;
    if(el.hidden===visible) el.hidden=!visible;
    if(!visible) return false;
    const alpha=ease(s,start,start+.56)*(1-ease(s,end-.46,end));
    el.style.opacity=alpha;
    el.style.transform=reduced.matches?'none':'scale('+(.925+.075*alpha)+')';
    return true;
  }
  function shine(art,s,finish){
    const p=ease(s,finish-.12,finish+.68);
    const glint=art.querySelector('i');
    glint.style.opacity=reduced.matches?0:.89*Math.sin(p*Math.PI);
    glint.style.backgroundPosition=(100-100*p)+'% 0';
    art.style.transform=reduced.matches?'none':'scale('+(1+.067*Math.sin(p*Math.PI))+')';
  }
  return s=>{
    show(heading,s,41.2,50.4);
    medals.forEach(({section,badge,count,tick},i)=>{
      if(!show(section,s,41.88+i*.148,50.5)) return;
      const finish=44+i, goal=tiers[i][1];
      write(count,fmt(goal-Math.ceil(Math.max(0,finish-s)*[51,74,89,116,139,177][i])));
      tick.style.opacity=s>=finish?1:0;
      shine(badge,s,finish);
    });
  };
  })();
  let draw,seconds=0,stamp=0,dirty=true,s=0,offset=0,scroll=0,virtual=0,x=.5,y=.5,tx=.5,ty=.5;
  const verses=chapters.flatMap(([id],index)=>{
    const title=$('#'+id+'-title');
    return title?[{title,index,word:title.querySelector('em')}]:[];
  });
  const topbar=$('header'),menu=[...topbar.querySelectorAll('nav a')];
  const canvas=$('canvas'),closingStack=$('.build-stack');
  const pairs=[['fans','gyms'],['employees','followers'],['sponsors','growth']]
    .map(ids=>ids.map(id=>$('#'+id+'-copy')));
  function renderPairs(progress){
    pairs.forEach(([first,second],i)=>{
      const p=progress-i,globe=i===2;
      const enter=ease(.30,.44,p),depart=ease(.66,.775,p),exit=ease(1.015,1.175,p);
      const reveal=ease(globe?.81:.79,.96,p);
      first.style.opacity=enter*(1-depart);
      second.style.opacity=reveal*(1-exit);
      first.style.transform=reduced.matches?'none':'translate('+(i===1?-1:1)*(2.5*(1-enter)-1.4*depart)+'vw,'+(3*(1-enter)-2*depart)+'vh)';
      second.style.transform=reduced.matches?'none':'translateY('+((globe?-1:3)*(1-reveal)-exit*2)+'vh)';
    });
  }
  const solitude=$('#solitude');
  const aloneIndex=chapters.findIndex(([id])=>id==='alone');
  const apartIndex=chapters.findIndex(([id])=>id==='apart');
  function fitTitle(){
    rows.forEach(row=>row.style.setProperty('--row-size','100px'));
    const widths=rows.map(row=>row.offsetWidth);
    rows.forEach((row,i)=>{
      row.style.setProperty('--row-size',Math.min(innerHeight*.189,innerWidth*(i?50.6:52)/Math.max(1,widths[i]))+'px');
    });
    dirty=true;
  }
  // The document owns the target. Dampen only the rendered position, using
  // the same clock for scenery, text and medals. No timer advances a cue.
  const firstPlan=commonAt+chapters.findIndex(([id])=>id==='need');
  const yearIndex=chapters.findIndex(([id])=>id==='year');
  const levelsIndex=chapters.findIndex(([id])=>id==='levels');
  const levelsAt=commonAt+levelsIndex;
  let reveal=null;
  let speed=0,targetScroll=0,gliding=false,jump=false,rate=16;
  function layout(dt){
    const end=journey.at(-1)[0];
    const previousTarget=targetScroll;
    targetScroll=end*clamp(scrollY/(end*innerHeight));
    const distance=targetScroll-scroll;
    const easeNative=initialized&&!jump&&!reduced.matches&&landing===null&&
      scroll>=commonAt-.003&&targetScroll>=commonAt-.003;
    // A settled one-page step gives the line time to form the six loops.
    // Any new scroll target interrupts it immediately, including reversals.
    if(!easeNative||targetScroll!==previousTarget){
      const inRange=Math.min(previousTarget,targetScroll)>=firstPlan-.003;
      const fullStep=Math.abs(Math.abs(targetScroll-previousTarget)-1)<.01;
      reveal=easeNative&&inRange&&fullStep&&Math.abs(previousTarget-scroll)<.003
        ?{from:scroll,elapsed:0,split:Math.abs(Math.max(previousTarget,targetScroll)-levelsAt)<.01}:null;
    }
    gliding=easeNative&&Math.abs(distance)*innerHeight>.35;
    if(reveal){
      reveal.elapsed+=dt;
      const from=Math.min(reveal.from,targetScroll)-commonAt;
      const thread=Math.abs(from-aloneIndex)<.01||Math.abs(from-apartIndex)<.01;
      const outcomes=from>=yearIndex-.01&&from<yearIndex+2.99;
      const duration=reveal.split?2.8:outcomes?4.8:thread?2.1:from>=yearIndex+2.99?2.35:1.5;
      const u=clamp(reveal.elapsed/duration);
      const delta=targetScroll-reveal.from;
      if(reveal.split||outcomes){
        // Ease at the ends but travel at steady speed through the separation.
        const edge=.18,t=Math.min(u,1-u),v=clamp(t/edge);
        const d=(t<edge?.5*(t-edge*Math.sin(Math.PI*v)/Math.PI):t-edge/2)/(1-edge);
        scroll=reveal.from+delta*(u<.5?d:1-d);
        speed=delta*(1-Math.cos(Math.PI*v))/(2*(1-edge)*duration);
      }else{
        scroll=reveal.from+delta*(1-Math.cos(Math.PI*u))*.5;
        speed=delta*Math.PI*Math.sin(Math.PI*u)/(2*duration);
      }
      gliding=u<1;
      if(!gliding){reveal=null;scroll=targetScroll;speed=0}
    }else if(gliding){
      // Let the crowd disperse. Keep direct scrubs, reversals
      // and multi-page jumps at the normal response rate through settling.
      if(targetScroll!==previousTarget){
        const inSequence=Math.min(previousTarget,targetScroll)>=firstPlan-.003&&
          Math.max(previousTarget,targetScroll)<=levelsAt+.003;
        const step=Math.abs(targetScroll-previousTarget);
        rate=inSequence&&Math.abs(step-1)<.01&&Math.abs(distance)<1.02&&speed*distance>=0?6.5:16;
      }
      const decay=Math.exp(-rate*dt);
      // Drop residual forward velocity immediately on reversal.
      if(speed*distance<0)speed=0;
      const slope=speed-rate*distance;
      const next=targetScroll+(-distance+slope*dt)*decay;
      speed=(speed-rate*slope*dt)*decay;
      scroll=distance>0?Math.min(next,targetScroll):Math.max(next,targetScroll);
    }else{
      scroll=targetScroll;speed=0;
    }
    jump=false;
    virtual=Math.min(scroll,commonAt);
    s=sceneAt(scroll);
    showLevels(s);
    window.renderProduct47?.(s);
    const hideHeader=ease(123.4,125.3,s);
    topbar.style.opacity=1-hideHeader;
    topbar.inert=hideHeader>.7;
    const sheetOffset=Math.max(0,scrollY-end*innerHeight);
    const shift=sheetOffset?'translateY('+-sheetOffset+'px)':'';
    canvas.style.transform=closingStack.style.transform=shift;
    const active=sheetOffset>1?2:s>=39?1:0;
    if(!menu[active].hasAttribute('aria-current')){
      menu.forEach((a,i)=>i===active?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
    }
    explore.style.opacity=1-ease(0,.15,scroll);
    explore.inert=scroll>=.15;
    offset=commonAt-virtual;
    const change=ease(1.08,1.47,scroll),depart=ease(1.58,1.91,scroll);
    for(let i=0;i<2;i++){
      const opacity=i?ease(.42,1,change):1-ease(0,.58,change);
      captions[i].style.opacity=opacity*(1-depart);
      captions[i].style.transform=reduced.matches?'none':'translateY('+((i-change)*.55-depart*.32)+'em)';
    }
    const chapter=scroll-commonAt;
    renderPairs(chapter-yearIndex);
    for(const {title,index,word} of verses){
      const progress=chapter-index;
      if(Math.abs(progress)>.7){
        if(title.style.opacity!=='0')title.style.opacity=0;
        continue;
      }
      const enteringLevels=chapters[index][0]==='turn'&&progress>=0;
      const closing=chapters[index][1]>=66;
      const bridge=chapters[index][0]==='thousands'||index===apartIndex;
      const enter=ease(index===apartIndex?-.46:closing?-.52:index===0?-.61:-.66,-.13,progress);
      const exit=index===yearIndex?ease(.04,.25,progress):enteringLevels?ease(34.56,37.88,s):ease(.16,bridge?.43:closing?.50:.63,progress);
      const emphasis=ease(-.58,-.09,progress);
      title.style.opacity=enter*(1-exit);
      word.style.opacity=emphasis;
      if(reduced.matches){
        title.style.transform=word.style.transform='none';
      }else{
        // Retain the drift phase of all existing chapters after the new beat.
        const phase=index>yearIndex?index+1:index>apartIndex&&index<levelsIndex?index-1:index;
        const drift=bridge||index>yearIndex?0:(phase%3-1)*(1-enter+exit);
        const travel=bridge?2*(1-enter-exit):closing?4*(1-enter-exit):enteringLevels?-4*exit:18*Math.max(-1,Math.min(1,-progress*1.95));
        title.style.transform='translate('+drift*1.35+'vw,'+travel+'vh)';
        word.style.transform='translateY('+((1-emphasis)*.21)+'em)';
      }
    }
    const isolation=chapter-aloneIndex;
    solitude.style.opacity=ease(-.52,-.08,isolation)*(1-ease(.19,.51,isolation));
    const hintOpacity=ease(.85,.99,scroll)*(1-ease(1.09,1.23,scroll));
    hint.style.opacity=hintOpacity;
    hint.inert=hintOpacity<.6;
  }

  // Scroll the actual document. Only the four spoken landings are guided.
  const stops=[0,1,1.55,commonAt],hint=$('.next-caption');
  const topAt=i=>Math.round(stops[i]*innerHeight);
  const nearest=()=>stops.reduce((best,_,i)=>Math.abs(scrollY-topAt(i))<Math.abs(scrollY-topAt(best))?i:best,0);
  const at=i=>Math.abs(scrollY-topAt(i))<=1;
  // Browsers can apply fragments after the first animation frame. Resolve
  // a direct guided link before layout so its first audio attempt is correct.
  function redirectOldChapter(){
    const hash=window.location.hash;
    const retired=['#asking','#question','#saying','#answer','#differently',
      '#together','#one','#yours','#by','#business'];
    const target=hash==='#plays'?'#levels':hash==='#where'?'#year':hash==='#bigger'?'#need':hash==='#chance'?'#levels':retired.includes(hash)||hash==='#fans'?'#gyms':
      hash==='#employees'?'#followers':hash==='#sponsors'?'#growth':null;
    if(!target)return;
    history.replaceState(history.state,'',target);
    $(target).scrollIntoView({behavior:'instant',block:'start'});
  }
  redirectOldChapter();
  const initialStop=new Map([['#opening',0],['#distance',1],['#best',2],['#common',3]]).get(window.location?.hash);
  const initialChapter=chapters.findIndex(([id])=>window.location?.hash==='#'+id);
  let landing=null,initialized=false,lastY=scrollY,lastHeight=innerHeight;
  let lastWheel=-Infinity,direction=0,accumulated=0,locked=false;

  // Keep the guided journey in viewport units, including across a resize.
  // A short, tapered carry preserves the velocity of an interrupted gesture.
  let flight=null;
  function go(i){
    if(i<0||i>=stops.length)return;
    if(landing===i||landing===null&&at(i)&&current===i)return;
    const from=flight?.position??(gliding?scroll:scrollY/innerHeight);
    const delta=stops[i]-from;
    const segment=Math.max(0,Math.min(2,delta>0?i-1:i));
    const fraction=Math.abs(delta)/(stops[segment+1]-stops[segment]);
    const duration=Math.min(segment===2?2300:1900,[1150,800,2300][segment]*Math.sqrt(fraction));
    speak(-1);
    landing=i;
    flight={start:performance.now(),duration,from,delta,position:from,
      carry:flight?.velocity??0,velocity:flight?.velocity??0};
    dirty=true;
  }
  function guide(now){
    if(!flight)return;
    const f=flight,ms=Math.max(0,now-f.start);
    if(reduced.matches||ms>=f.duration){
      scrollTo({top:topAt(landing),behavior:'instant'});
      flight=null;
    }else{
      const angle=Math.PI*ms/f.duration;
      const tail=clamp(ms/Math.min(190,f.duration));
      f.position=f.from+f.delta*(1-Math.cos(angle))/2+f.carry*ms*(1-tail)**3;
      f.velocity=f.delta*Math.PI*Math.sin(angle)/(2*f.duration)+f.carry*(1-tail)**2*(1-4*tail);
      scrollTo({top:f.position*innerHeight,behavior:'instant'});
    }
    dirty=true;
  }
  function arrive(){
    if(!initialized){
      initialized=true;
      const i=nearest();
      if(landing===null&&at(i)&&!nativeHash())speak(i);
    }
    if(!flight&&landing!==null&&at(landing)){
      const i=landing;landing=null;
      speak(i);
    }
    // A wide exit band absorbs trackpad jitter. Resolve jumps from the
    // current frame only, so skipped chapters never queue their narration.
    if(landing===null){
      const active=nativeBands[current-stops.length];
      const next=nativeBands.findIndex(([lo,hi])=>targetScroll>=lo&&targetScroll<=hi&&scroll>=lo&&scroll<=hi);
      if(at(3)&&scroll<commonAt+.3&&current!==3){
        speak(3);
      }else if(next!==-1){
        const index=stops.length+next;
        if(current!==index)speak(index);
      }else if(active){
        if(scroll<active[0]-.1||scroll>active[1]+.1)speak(-1);
      }else if(scroll>commonAt+.42&&current>=0)speak(-1);
    }
    lastY=scrollY;
  }
  function destination(dir,travel){
    if(landing!==null){
      if(flight&&dir===Math.sign(flight.delta))return landing;
      return Math.max(0,Math.min(3,landing+dir));
    }
    if(scrollY>topAt(3)+1)return dir<0&&scrollY-travel<=topAt(3)+1?3:null;
    const i=nearest();
    if(at(i))return i===3&&dir>0?null:Math.max(0,i+dir);
    const next=stops.findIndex((_,j)=>topAt(j)>scrollY);
    return dir>0?next:Math.max(0,next-1);
  }
  function wheel(e){
    if(!document.documentElement.classList.contains('desktop-active')||!desktop.contains(e.target)||e.ctrlKey||!e.deltaY||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;
    const dir=Math.sign(e.deltaY),now=performance.now();
    const travel=Math.abs(e.deltaY)*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1);
    // Same-direction momentum is consumed even after the last landing.
    // Reversing the gesture immediately unlocks the opposite direction.
    if(now-lastWheel>185||direction!==dir){locked=false;accumulated=0}
    lastWheel=now;direction=dir;
    if(locked){e.preventDefault();return}
    const target=destination(dir,travel);
    if(target===null)return;
    e.preventDefault();
    accumulated+=travel;
    if(accumulated<14)return;
    locked=true;go(target);
  }
  addEventListener('wheel',wheel,{passive:false});
  addEventListener('keydown',e=>{
    if(!document.documentElement.classList.contains('desktop-active')||e.target.closest('dialog,footer,.ckb')||scrollY>journey.at(-1)[0]*innerHeight+1||e.altKey||e.ctrlKey||e.metaKey||e.target.closest('input,textarea,select,[contenteditable]'))return;
    const space=e.code==='Space'&&!e.target.closest('button,a');
    const dir=space?(e.shiftKey?-1:1):({ArrowDown:1,PageDown:1,ArrowUp:-1,PageUp:-1})[e.key];
    if(!dir)return;
    if(!flight&&e.key.startsWith('Page')&&scrollY>=topAt(3)-1&&(dir>0||scrollY>topAt(3)+1)){
      e.preventDefault();
      if(!e.repeat)scrollTo({top:Math.max(topAt(3),scrollY+dir*innerHeight),behavior:'instant'});
      return;
    }
    const target=destination(dir,space||e.key.startsWith('Page')?innerHeight:48);
    if(target===null)return;
    e.preventDefault();if(!e.repeat)go(target);
  });
  explore.onclick=e=>{e.preventDefault();go(1)};
  hint.onclick=()=>go(2);
  function cancelGuidance(){
    flight=landing=null;reveal=null;locked=false;jump=dirty=true;
  }
  topbar.addEventListener('click',e=>{
    if(!e.target.closest('a[href^="#"]')||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
    cancelGuidance();
  });
  function frame(now){
    const dt=Math.max(0,Math.min(.075,(now-stamp)/1000));
    stamp=now;
    if(!document.documentElement.classList.contains('desktop-active')){
      take.pause();silenceCrowd();requestAnimationFrame(frame);return;
    }
    if(!document.hidden){
      if(!reduced.matches){
        seconds+=dt;
        const drift=1-Math.exp(-dt*6);
        x+=(tx-x)*drift;y+=(ty-y)*drift;
      }
      if(!initialized&&!flight&&initialStop!==undefined&&!at(initialStop)){
        scrollTo({top:topAt(initialStop),behavior:'instant'});
      }
      if(!initialized&&!flight&&initialChapter>0){
        scrollTo({top:Math.round((commonAt+initialChapter)*innerHeight),behavior:'instant'});
      }
      guide(now);
      if(dirty||gliding){dirty=true;layout(dt);arrive()}
      updateCrowd(dt);
      if(draw&&scrollY<(journey.at(-1)[0]+1)*innerHeight&&(dirty||!reduced.matches))draw(seconds,s,x,y,offset,virtual,scroll);
      dirty=false;
    }
    requestAnimationFrame(frame);
  }
  addEventListener('hashchange',()=>{cancelGuidance();redirectOldChapter()});
  addEventListener('scroll',()=>{
    if(!document.documentElement.classList.contains('desktop-active'))return;
    if(!jump&&lastHeight===innerHeight&&landing===null&&lastY>topAt(3)+1&&scrollY<topAt(3)-1&&scrollY>1)go(3);
    dirty=true;
  },{passive:true});
  addEventListener('resize',()=>{
    if(!document.documentElement.classList.contains('desktop-active'))return;
    const i=current>=0&&current<stops.length&&Math.abs(lastY-stops[current]*lastHeight)<2?current:null;
    const next=i===null?(flight?.position??lastY/lastHeight)*innerHeight:topAt(i);
    lastHeight=innerHeight;
    if(initialized&&next<=journey.at(-1)[0]*innerHeight)scrollTo({top:next,behavior:'instant'});
    lastY=scrollY;fitTitle();
  });
  addEventListener('pointermove',ev=>{
    tx=clamp(ev.clientX/innerWidth);ty=clamp(ev.clientY/innerHeight);
  },{passive:true});
  reduced.onchange=()=>dirty=true;
  fitTitle();document.fonts.ready.then(fitTitle);
  requestAnimationFrame(frame);
  (async()=>{
    try{
      const sheet=$('#people-atlas');await sheet.decode();
      draw=window.createScene($('canvas'),sheet);dirty=true;
    }catch(error){
      window.showStaticStory();
      console.error(error);
    }
  })();
})();
