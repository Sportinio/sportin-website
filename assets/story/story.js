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
    document.documentElement.style.setProperty('--asphalt','url('+tile.toDataURL()+')');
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
    ['gyms',107],['followers',115],['growth',123],
    ['build',127]
  ];
  // Keep the unversioned clip names for the loudness lookup.
  const audioVersions={
    'apart65.mp3':'1da7f18ed43c',
    'build.mp3':'c12fa55df0ac',
    'challenge59.mp3':'762012a7d56a',
    'common.mp3':'675478c40316',
    'connected65.mp3':'804152434388',
    'drums50.mp3':'a23e43b7fc31',
    'employees.mp3':'9f25b95f1cb3',
    'fair59.mp3':'d01a6d278bff',
    'fans.mp3':'fcf98f0581b9',
    'followers.mp3':'7b6254cb8eec',
    'growth.mp3':'3c5575260ccf',
    'gyms.mp3':'1d4efa84c587',
    'line-1.wav':'ae2e7f1b7487',
    'line-2.wav':'18e97022b6e6',
    'line-3.wav':'807cb9cd16d9',
    'need.mp3':'bb413c78883b',
    'rewards59.mp3':'463aeba5a26d',
    'somehow65.mp3':'ced275c47628',
    'sponsors.mp3':'576e64ff0409',
    'stadium49.mp3':'3898019c46c0',
    'teams59.mp3':'b6fd24fb1030',
    'turn.mp3':'c36c054ec8fc',
    'year47.mp3':'408984e0d101'
  };
  const audioUrl=file=>'/assets/story/audio/'+file+'?v='+audioVersions[file];
  // Integrated LUFS measured with ffmpeg loudnorm. Match the quietest
  // narration without clipping or needing an AudioContext to unlock sound.
  const loudness={
    'line-1.wav':-22.44,'line-2.wav':-21.30,'line-3.wav':-26.51,
    'common.mp3':-24.98,'need.mp3':-24.32,'connected65.mp3':-25.72,
    'somehow65.mp3':-26.72,'apart65.mp3':-26.29,'turn.mp3':-26.30,
    'challenge59.mp3':-24.61,'teams59.mp3':-24.78,'fair59.mp3':-24.65,
    'rewards59.mp3':-24.57,'year47.mp3':-27.31,
    'fans.mp3':-20.51,'gyms.mp3':-20.01,'employees.mp3':-23.84,
    'followers.mp3':-20.51,'sponsors.mp3':-26.07,'growth.mp3':-23.69,
    'build.mp3':-24.32
  };
  const clips=['line-1.wav','line-2.wav','line-3.wav'];
  const gainFor=file=>Math.min(1,10**((-27.31-(loudness[file]??-27.31))/20));
  const welcome=$('#sound-welcome'),sound=window.storySound;
  let muted=!sound.enabled,blocked=false,current=-2,token=0,loaded=-1,resumeOnFrame=false;

  // Independent of the render loop, which can run slower than the fade.
  // A new command always takes over from the current volume.
  const fades=new Map();
  function fade(audio,target,ms,done){
    clearTimeout(fades.get(audio));
    const start=performance.now(),from=audio.volume;
    function tick(){
      const u=ms?Math.min(1,(performance.now()-start)/ms):1;
      audio.volume=from+(target-from)*u*u*(3-2*u);
      if(u<1)fades.set(audio,setTimeout(tick,8));
      else {fades.delete(audio);done?.()}
    }
    tick();
  }
  // Keep both playheads on exit so a reverse scroll resumes the same loops.
  function stadiumLoop(id,src){
    const audio=document.createElement('audio');
    audio.id=id;
    audio.loop=true;
    audio.preload='none';
    audio.volume=0;
    audio.dataset.src=audioUrl(src);
    document.body.append(audio);
    return audio;
  }
  const crowd=stadiumLoop('stadium-crowd','stadium49.mp3');
  const drums=stadiumLoop('stadium-drums','drums50.mp3');
  let crowdRequested=false,crowdDenied=false,crowdToken=0,crowdLevel=0;

  // Request the stadium bed on sound opt-in, before its first entry.
  // Never replace live sources on mute, reverse scroll or a return visit.
  function prepareStadium(){
    if(crowd.hasAttribute('src'))return;
    for(const audio of [crowd,drums]){
      audio.preload='auto';
      audio.src=audio.dataset.src;
    }
  }
  function silenceCrowd(){
    if(!crowdRequested&&!document.hidden)return;
    crowdToken++;
    crowdRequested=false;
    crowdLevel=0;
    for(const audio of [crowd,drums]){
      fade(audio,0,document.hidden||!audio.volume?0:85,()=>audio.pause());
    }
  }
  function updateCrowd(dt){
    // By now the scroll controller has resolved any changes while hidden.
    if(resumeOnFrame&&!document.hidden){
      resumeOnFrame=false;
      syncVoice();
    }
    if(!muted&&!blocked&&!document.hidden)prepareStadium();
    if(flight?.direct||s<=5.1||s>=13.8||document.hidden||muted||blocked||crowdDenied){
      silenceCrowd();
      return;
    }
    if(!crowdRequested){
      const request=++crowdToken;
      crowdRequested=true;
      for(const audio of [crowd,drums])fade(audio,audio.volume,0);
      Promise.all([crowd.play(),drums.play()]).catch(()=>{
        if(request!==crowdToken)return;
        silenceCrowd();
        crowdDenied=true;
        paintVoice();
      });
    }
    const speaking=!take.paused&&!take.ended;
    // Keep the bed below the newly levelled speech.
    const gain=(speaking?.105:.25)*(1+.12*ease(8,12,s));
    const tau=speaking?.095:.32;
    crowdLevel+=(gain-crowdLevel)*(1-Math.exp(-dt/tau));
    const amount=crowdLevel*ease(5.1,6,s)*(1-ease(12.1,13.8,s));
    if(Math.abs(crowd.volume-amount)>.0001)crowd.volume=amount;
    const percussion=amount*(.55+.32*ease(6,12,s));
    if(Math.abs(drums.volume-percussion)>.0001)drums.volume=percussion;
  }
  const control=$('#sound-control'),closeInvite=$('#close-invite');
  function invite(show){
    if(!show&&control.classList.contains('pulse-docked')){
      clearPulseFlight();
      control.classList.remove('pulse-docked');
      voice.querySelectorAll('.sonic-art,.sound-disk,.pulse-label').forEach(node=>node.remove());
    }
    control.classList.toggle('inviting',show);
    closeInvite.hidden=!show;
    paintVoice();
  }
  function paintVoice(){
    const needsSound=blocked||crowdDenied,inviting=control.classList.contains('inviting');
    voice.setAttribute('aria-pressed',String(!muted&&!needsSound));
    voice.title=control.classList.contains('pulse-docked')?'Turn sound on':inviting?'Best with sound. Enable narration':needsSound?'Enable sound':muted?'Unmute sound':'Mute sound';
    voice.setAttribute('aria-label',voice.title);
    voice.classList.toggle('needs-sound',needsSound);
    voice.classList.toggle('live',!needsSound&&!muted&&!take.paused&&!take.ended);
    prompt.textContent=inviting?'Best with sound':needsSound?'Enable sound':'';
  }
  function syncVoice(){
    const request=++token;
    const file=clips[current];
    const change=loaded!==current;
    const enabled=()=>!!file&&!document.hidden&&!muted&&!blocked&&
      document.documentElement.classList.contains('desktop-active');
    function start(){
      if(request!==token)return;
      if(change)loaded=-1;
      if(!enabled()||(!change&&take.ended)){paintVoice();return}
      if(change){
        take.src=audioUrl(file);
        loaded=current;
      }
      // A tiny nonzero onset avoids treating playback as silent autoplay.
      if(!take.volume)take.volume=.001;
      take.play().then(()=>{
        if(request!==token)return;
        fade(take,gainFor(file),32);
        paintVoice();
      }).catch(error=>{
        if(request!==token)return;
        blocked=error.name==='NotAllowedError';
        paintVoice();
      });
    }
    if(change||!enabled()){
      const ms=document.hidden||take.paused||!take.volume?0:75;
      fade(take,0,ms,()=>{take.pause();start()});
    }else{
      fade(take,take.volume,0);
      start();
    }
    paintVoice();
  }
  function speak(index){
    if(index===current)return;
    current=index;
    resumeOnFrame=false;
    syncVoice();
  }
  take.addEventListener('ended',paintVoice);
  take.addEventListener('pause',paintVoice);
  function chooseSound(enabled){
    muted=!enabled;
    invite(false);
    sound.save(enabled);
    blocked=crowdDenied=false;
    resumeOnFrame=false;
    syncVoice();
    updateCrowd(0);
  }
  function dismissWelcome(){
    if(!welcome.open||welcome.classList.contains('leaving'))return;
    if(welcome.contains(document.activeElement))voice.focus({preventScroll:true});
    welcome.inert=true;
    welcome.classList.add('leaving');
    const close=()=>{
      if(welcome.open)welcome.close();
      sound.releaseWelcome();
    };
    if(reduced.matches)close();
    else setTimeout(close,240);
  }
  // Reparent the original speaker and live threads. Each layer starts at its
  // measured screen bounds so the artwork can narrow faster than the label.
  let pulseFlight=null;
  function clearPulseFlight(){
    if(!pulseFlight)return;
    control.classList.remove('pulse-returning');
    for(const animation of pulseFlight.animations)animation.cancel();
    pulseFlight=null;
  }
  function restorePulse(){
    clearPulseFlight();
    const button=$('#enter-sound');
    welcome.prepend(voice.querySelector('.sonic-art'));
    button.append(voice.querySelector('.sound-disk'),voice.querySelector('.pulse-label'));
    control.classList.remove('pulse-docked');
    paintVoice();
    welcome.classList.add('pulse-return');
    welcome.open=true;
    if(document.activeElement===voice)button.focus({preventScroll:true});
  }
  function movePulse(dock){
    if(pulseFlight){
      if(pulseFlight.dock===dock)return;
      pulseFlight.dock=dock;
      control.classList.toggle("pulse-returning",!dock);
      for(const animation of pulseFlight.animations)animation.reverse();
      return;
    }
    if(!dock||!welcome.open||welcome.inert)return;
    const layers=[...welcome.querySelectorAll('.sonic-art,.sound-disk,.pulse-label')];
    const start=layers.map(node=>node.getBoundingClientRect());
    if(welcome.contains(document.activeElement))voice.focus({preventScroll:true});
    control.classList.add('pulse-docked');
    voice.append(...layers);
    paintVoice();
    welcome.close();
    sound.releaseWelcome();
    const animations=layers.map((layer,i)=>{
      const from=start[i],to=layer.getBoundingClientRect();
      const dx=from.x+from.width/2-to.x-to.width/2;
      const dy=from.y+from.height/2-to.y-to.height/2;
      const sx=from.width/to.width,sy=from.height/to.height;
      // Sweep around the opening headline before rising into the toolbar.
      const frames=Array.from({length:41},(_,k)=>{
        const u=k/40,remaining=(1-u)**2;
        return {
          opacity:layer.classList.contains('pulse-label')?Math.max(0,1-u*2.6):1,
          translate:(dx*remaining*(1-u))+'px '+(dy*remaining*(1+1.5*u))+'px',
          scale:(1+(sx-1)*remaining)+' '+(1+(sy-1)*remaining)
        };
      });
      return layer.animate(frames,{duration:930,easing:'cubic-bezier(.36,0,.35,1)',fill:'both'});
    });
    pulseFlight={animations,dock:true};
    animations[0].onfinish=()=>{
      if(pulseFlight?.animations===animations&&!pulseFlight.dock)restorePulse();
    };
    if(reduced.matches)animations.forEach(a=>a.finish());
  }
  function handOffWelcome(){
    if(document.documentElement.dataset.soundPreview==='a'){movePulse(true);return}
    if(!welcome.open||welcome.inert)return;
    invite(true);
    dismissWelcome();
  }
  closeInvite.onclick=()=>{
    voice.focus({preventScroll:true});
    chooseSound(false);
  };
  voice.onclick=()=>{
    dismissWelcome();
    chooseSound(blocked||muted||crowdDenied);
  };
  function enter(enabled){
    if(!welcome.open||welcome.classList.contains('leaving'))return;
    dismissWelcome();
    // A very early opt-in can precede the first rendered frame.
    if(!initialized&&scrollY===0){current=0;announced=0}
    chooseSound(enabled);
  }
  function showWelcome(){
    if(!document.documentElement.classList.contains('sound-pending')){
      if(sound.invite)invite(true);
      return;
    }
    if(!active()||!welcome||scrollY>1||(location.hash&&location.hash!=='#opening')){
      if(sound.invite)invite(true);
      sound.releaseWelcome();
      return;
    }
    $('#enter-sound').onclick=()=>enter(true);
    $('#enter-silent').onclick=()=>enter(false);
    $('#close-welcome').onclick=()=>enter(false);
    // Open without focusing the invitation or trapping pointer gestures.
    welcome.open=true;
    const variant=document.documentElement.dataset.soundPreview;
    if(variant)previewInvitation(variant);
  }
  function previewInvitation(variant){
    const button=$('#enter-sound');
    const speaker=button.querySelector('svg');
    if(variant==='b'){
      button.innerHTML='<span class="race-title">Sound on <span aria-hidden="true">↗</span></span>';
      for(const side of ['left','right']){
        const track=document.createElement('span');
        track.className='race-track '+side;
        track.setAttribute('aria-hidden','true');
        track.innerHTML='<i></i>'.repeat(6);
        button.append(track);
      }
      return;
    }
    const orbit=variant==='c';
    const disk=document.createElement('span');
    disk.className='sound-disk';
    if(orbit)speaker.innerHTML='<path d="M3 15v-3a9 9 0 0 1 18 0v3"/><rect x="3" y="12" width="5" height="9" rx="2"/><rect x="16" y="12" width="5" height="9" rx="2"/>';
    disk.append(speaker);
    const label=document.createElement('span');
    label.className='pulse-label';
    label.textContent=orbit?'Listen to the story':'Turn sound on';
    button.replaceChildren(disk,label);
    const surface=document.createElement('canvas');
    surface.className='sonic-art';
    surface.setAttribute('aria-hidden','true');
    welcome.prepend(surface);
    const ctx=surface.getContext('2d');
    if(!ctx)return;
    let x=0,y=0,tx=0,ty=0,energy=0;
    const controller=new AbortController();
    if(orbit)window.addEventListener('pointermove',event=>{
      tx=Math.tanh((event.clientX-innerWidth*.5)/260);
      ty=Math.tanh((event.clientY-innerHeight*.83)/160);
    },{signal:controller.signal});
    function render(now){
      if(!surface.isConnected||(!voice.contains(surface)&&(!welcome.open||welcome.inert))){controller.abort();return}
      if(!active()||document.hidden){requestAnimationFrame(render);return}
      const {width:w,height:h}=surface.getBoundingClientRect(),scale=Math.min(devicePixelRatio,2);
      if(!w||!h){requestAnimationFrame(render);return}
      if(surface.width!==Math.round(w*scale)||surface.height!==Math.round(h*scale)){
        surface.width=Math.round(w*scale);surface.height=Math.round(h*scale);
      }
      ctx.setTransform(scale,0,0,scale,0,0);
      ctx.clearRect(0,0,w,h);
      ctx.translate(w/2,h/2);
      ctx.globalCompositeOperation='lighter';
      energy+=(((voice.contains(surface)?voice:button).matches(':hover,:focus-visible')?1:0)-energy)*.105;
      x+=(tx-x)*.074;y+=(ty-y)*.074;
      const t=now*.001;
      if(orbit){
        for(let i=0;i<8;i++){
          const radius=w*(.24+i*.032)*(1+.045*energy);
          const tilt=.17*Math.sin(i*.72+t*.39)+.1*x;
          const depth=.18+.035*Math.cos(i*.9+t*.72)+.055*y;
          ctx.save();ctx.rotate(tilt);
          for(let j=0;j<132;j++){
            const a=j*Math.PI/66+t*(.21+.047*i)+i*.76;
            const z=Math.sin(a),b=(.5+.5*Math.cos(a*3-i+t))**5;
            const size=(.65+z*.22+b*.65)*(1+energy*.18);
            ctx.globalAlpha=.38+.2*z+.36*b;
            ctx.fillStyle=b>.62?'#ecfaff':i%3?'#7badff':'#54dcff';
            ctx.beginPath();ctx.arc(radius*Math.cos(a),radius*depth*z,size,0,Math.PI*2);ctx.fill();
          }
          ctx.restore();
        }
      }else{
        const color=ctx.createLinearGradient(-w/2,0,w/2,0);
        color.addColorStop(0,'#4876ff00');color.addColorStop(.24,'#467fff');
        color.addColorStop(.5,'#96edff');color.addColorStop(.75,'#20d3ff');color.addColorStop(1,'#426aff00');
        ctx.strokeStyle=color;
        const samples=Math.min(334,Math.ceil(w*.72));
        for(let i=0;i<26;i++){
          const offset=(i-13)/13;
          ctx.beginPath();
          for(let j=0;j<=samples;j++){
            const u=2*j/samples-1;
            const r=Math.abs(u),phase=t*1.65-r*10;
            const amplitude=Math.sin(Math.PI*r)**2*(.68+.21*Math.sin(phase+u*5)+.19*energy);
            const wave=.64*Math.sin(u*11+phase+offset*2)+.36*Math.cos(phase*1.6+offset*3.1);
            ctx.lineTo(u*w*.5,wave*amplitude*h*.415);
          }
          ctx.globalAlpha=i===13?.93:.25;ctx.lineWidth=i===13?1.45:.73;ctx.stroke();
        }
      }
      requestAnimationFrame(render);
    }
    requestAnimationFrame(render);
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){
      syncVoice();
      silenceCrowd();
    }else resumeOnFrame=true;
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
    ['Bronze',3000,23,34,'#ffb383','/assets/story/optimized/tier_bronze.e61368a120c4.webp'],
    ['Silver',5000,50,34,'#cae5ff','/assets/story/optimized/tier_silver.c36496fb1baf.webp'],
    ['Gold',10000,77,34,'#ffdb68','/assets/story/optimized/tier_gold.adeadee0bac4.webp'],
    ['Platinum',15000,23,73,'#74eddd','/assets/story/optimized/tier_platinum.6160ed994992.webp'],
    ['Diamond',20000,50,73,'#8eb6ff','/assets/story/optimized/tier_diamond.342acdbedc13.webp'],
    ['Master',25000,77,73,'#d69bff','/assets/story/optimized/tier_master.117ff1360840.webp']
  ];
  const art = url => '<div class="art"><img crossorigin="anonymous" data-src="'+url+'" alt=""><i></i></div>';
  const root=$('#product');
  root.innerHTML=`<div class="goals-title" hidden>Challenges that meet you <strong>at your level.</strong></div>
    ${tiers.map(([name,goal,x,y,tone,url])=>`
      <section hidden class="tier" style="left:${x}%;top:${y}%;--metal:${tone}">
        ${art(url)}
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
  let prepared=false;
  return s=>{
    if(!prepared&&s>=23.35&&s<58){
      for(const {badge} of medals){
        const img=badge.querySelector('img');
        img.src=img.dataset.src;
        badge.style.setProperty('--mask','url("'+img.src+'")');
      }
      prepared=true;
    }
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
    const easeNative=initialized&&!jump&&!reduced.matches&&!flight&&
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
      const duration=reveal.split?2.8:outcomes?2.4:thread?2.1:from>=yearIndex+2.99?2.35:1.5;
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
    const sheetOffset=Math.max(0,scrollY-end*innerHeight);
    const shift=sheetOffset?'translateY('+-sheetOffset+'px)':'';
    canvas.style.transform=closingStack.style.transform=shift;
    updateNavigation(nearest());
    const next=nextStop();
    explore.hidden=next<0&&scrollY+innerHeight>=document.documentElement.scrollHeight-1;
    const href='#'+stops[next<0?last:next].id;
    if(explore.getAttribute('href')!==href)explore.setAttribute('href',href);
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
  }

  // One stop list drives page turns, free-scroll settling, deep links and audio.
  // Each pair shares one section. The middle of its first reading hold is .55.
  const stops=['opening','distance','best'].map((id,i)=>({id,v:[0,1,1.55][i],cue:i}));
  function addStop(id,v,file=id+'.mp3'){
    stops.push({id,v,cue:clips.length});
    clips.push(file);
  }
  chapters.forEach(([id,,file],i)=>{
    const paired={gyms:'fans',followers:'employees',growth:'sponsors'}[id];
    if(paired)addStop(paired,commonAt+i-.45);
    addStop(id,commonAt+i,file);
  });
  const last=stops.length;
  stops.push({id:'contact',v:journey.at(-1)[0]+1,cue:-1});
  const sceneNames={
    opening:'Introduction',distance:'The warm-up',best:'Personal best',
    common:'In common',need:'Belonging',thousands:'Connected',
    alone:'Yet somehow',apart:'Further apart',turn:'Every step',
    levels:'Challenges',competition:'League of Brands',leaderboard:'Leaderboards',
    reward:'Rewards',year:'A year from now',fans:'Fans',gyms:'Gym members',
    employees:'Employees',followers:'Followers',sponsors:'Sponsors',
    growth:'Growth',build:'Your community',contact:'Contact'
  };
  const nav=topbar.querySelector('nav'),toggle=$('#scene-toggle'),panel=$('#scene-list');
  const label=$('#scene-name'),count=$('#scene-count');
  const boundaries=menu.map(link=>stops.findIndex(stop=>link.hash==='#'+stop.id));
  const digits=n=>String(n).padStart(2,'0');
  let group,selected=-1;
  const links=stops.map(({id},i)=>{
    const start=boundaries.indexOf(i);
    if(start>=0&&i!==last){
      const column=document.createElement('div'),heading=document.createElement('h3');
      heading.textContent=menu[start].textContent;
      group=document.createElement('ol');
      group.start=i+1;
      column.append(heading,group);panel.append(column);
    }
    const row=document.createElement('li'),link=document.createElement('a'),number=document.createElement('span');
    number.textContent=digits(i+1);number.setAttribute('aria-hidden','true');
    row.style.setProperty('--order',group.childElementCount);
    link.href='#'+id;link.append(number,sceneNames[id]);row.append(link);group.append(row);
    return link;
  });
  function updateNavigation(i){
    if(i===selected)return;
    links[selected]?.removeAttribute('aria-current');
    selected=i;
    links[i].setAttribute('aria-current','location');
    label.textContent=sceneNames[stops[i].id];
    count.textContent=digits(i+1)+' / '+stops.length;
    toggle.setAttribute('aria-label','Scenes, '+label.textContent+', '+(i+1)+' of '+stops.length);
    menu.forEach((link,k)=>{
      if(i>=boundaries[k]&&i<(boundaries[k+1]??stops.length))link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
  }
  // The disclosure closes logically on the first frame. Its inert surface
  // can finish fading, or reverse from that same point on a second click.
  let closeTimer;
  const scenesOpen=()=>toggle.getAttribute('aria-expanded')==='true';
  function showScenes(open,restore=false){
    if(open===scenesOpen())return;
    clearTimeout(closeTimer);
    toggle.setAttribute('aria-expanded',String(open));
    if(open){
      const anchor=toggle.offsetLeft+(toggle.offsetWidth-nav.offsetWidth)/2;
      panel.style.transformOrigin='calc(50% + '+anchor+'px) top';
      panel.hidden=false;
      panel.inert=false;
      panel.classList.add('expanded');
      links[Math.max(0,selected)].focus({preventScroll:true});
    }else{
      if(restore)toggle.focus({preventScroll:true});
      panel.inert=true;
      panel.classList.remove('expanded');
      if(reduced.matches)panel.hidden=true;
      else closeTimer=setTimeout(()=>{panel.hidden=true},180);
    }
  }
  toggle.onclick=()=>showScenes(!scenesOpen());
  nav.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&scenesOpen()){e.preventDefault();showScenes(false,true);return}
    if(e.target!==toggle&&!panel.contains(e.target))return;
    if(!['ArrowDown','ArrowUp','ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
    e.preventDefault();
    if(!scenesOpen()){showScenes(true);return}
    const k=links.indexOf(document.activeElement);
    const step=['ArrowDown','ArrowRight'].includes(e.key)?1:-1;
    const dest=e.key==='Home'?0:e.key==='End'?last:(k+step+links.length)%links.length;
    links[dest].focus({preventScroll:true});
    const y=links[dest].getBoundingClientRect(),box=panel.getBoundingClientRect();
    if(y.top<box.top||y.bottom>box.bottom)panel.scrollTop+=y.top-box.top-box.height/2;
  });
  nav.addEventListener('focusout',e=>{
    if(scenesOpen()&&!panel.contains(e.relatedTarget)&&e.relatedTarget!==toggle)showScenes(false);
  });
  document.addEventListener('pointerdown',e=>{
    if(scenesOpen()&&!nav.contains(e.target))showScenes(false);
  });
  const topAt=i=>Math.round(stops[i].v*innerHeight);
  const at=i=>Math.abs(scrollY-topAt(i))<=1;
  const active=()=>document.documentElement.classList.contains('desktop-active');
  let initialized=false,lastY=scrollY,lastHeight=innerHeight,direction=0;
  let flight=null,idle=0,wheelOrigin=-1,pointerDown=false,announced=-1;
  function nearest(y=scrollY){
    let best=0;
    for(let i=1;i<=last;i++){
      const difference=Math.abs(y-topAt(i))-Math.abs(y-topAt(best));
      if(difference<-1||Math.abs(difference)<=1&&direction>0)best=i;
    }
    return best;
  }
  function stopNarration(){
    if(current>=0)speak(-1);
    announced=-1;
  }
  function announce(){
    const i=nearest();
    if(announced>=0&&Math.abs(scrollY-topAt(announced))>innerHeight*.14)stopNarration();
    if(flight||idle||gliding||pointerDown||!at(i)||announced===i)return;
    announced=i;
    speak(stops[i].cue);
  }
  function cancel(){
    clearTimeout(idle);idle=0;
    flight=null;wheelOrigin=-1;
  }
  function place(y){
    scrollTo({top:Math.round(y),behavior:'instant'});
    lastY=scrollY;dirty=true;
  }
  function go(i,settling=false){
    cancel();
    const from=scrollY,delta=topAt(i)-from;
    if(Math.abs(delta)<=1){dirty=true;return}
    if(i!==0)handOffWelcome();
    else movePulse(false);
    if(i!==announced)stopNarration();
    const span=Math.abs(delta)/innerHeight;
    const duration=settling?Math.min(580,190+500*span):
      i===last||from>=topAt(last)-1?720:
      Math.abs(stops[i].v-levelsAt)<.01&&delta>0||Math.abs(from/innerHeight-levelsAt)<.01&&delta<0?2150:
      Math.min(1650,Math.max(620,1300*Math.sqrt(span)));
    flight={i,from,delta,start:performance.now(),duration};
  }
  function guide(now){
    if(!flight)return;
    const {i,from,delta,start,duration}=flight;
    const u=reduced.matches?1:clamp((now-start)/duration);
    place(from+delta*ease(0,1,u));
    if(u===1){flight=null;place(topAt(i))}
  }
  function settle(){
    idle=0;
    if(!active()||flight||pointerDown||scrollY>topAt(last)+1)return;
    let i=nearest();
    if(wheelOrigin===i){
      const travel=scrollY-topAt(i);
      if(Math.abs(travel)>=Math.min(78,innerHeight*.1)&&Math.sign(travel)===direction)
        i=Math.max(0,Math.min(last,i+direction));
    }
    go(i,wheelOrigin<0||i===wheelOrigin);
  }
  function waitForIdle(){
    clearTimeout(idle);
    idle=setTimeout(settle,210);
  }
  addEventListener('wheel',e=>{
    if(!active()||e.defaultPrevented||e.ctrlKey||!e.deltaY||document.querySelector('#ckp[open]')||e.target.closest?.('dialog:not(#sound-welcome),.ckb,#scene-list'))return;
    if(scenesOpen())showScenes(false,true);
    if(e.deltaY>0&&document.documentElement.dataset.soundPreview!=='a')handOffWelcome();
    direction=Math.sign(e.deltaY);
    if(!idle&&!flight){
      const i=nearest();
      wheelOrigin=at(i)?i:-1;
      const next=i+direction;
      if(wheelOrigin>=0&&next>=0&&next<=last&&e.cancelable){
        const pixels=Math.abs(e.deltaY)*(e.deltaMode===2?innerHeight:e.deltaMode===1?16:1);
        const gap=Math.abs(topAt(next)-topAt(i));
        // A single large page impulse must not overshoot a half-page beat.
        // Subsequent events in the same gesture interrupt and scrub natively.
        if(pixels>=Math.min(gap*.85,innerHeight*.8)&&pixels<=innerHeight*1.5){
          e.preventDefault();
          go(next);
          return;
        }
      }
    }
    flight=null;
    waitForIdle();
  },{passive:false});
  addEventListener('pointerdown',e=>{
    if(!active()||topbar.contains(e.target)||e.target.closest?.('.ckb,.ckp'))return;
    cancel();pointerDown=true;
  },{passive:true});
  function release(){
    if(!pointerDown)return;
    pointerDown=false;
    if(!flight)waitForIdle();
  }
  addEventListener('pointerup',release);
  addEventListener('pointercancel',release);
  addEventListener('blur',release);
  addEventListener('keydown',e=>{
    if(e.defaultPrevented||!active()||document.querySelector('#ckp[open]')||
      e.target.closest('dialog:not(#sound-welcome),.ckb,input,textarea,select,[contenteditable]'))return;
    if(e.key==='Escape'&&control.classList.contains('pulse-docked')){chooseSound(false);return}
    if(welcome.open&&e.key==='Escape'){enter(false);return}
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    const space=e.code==='Space'&&!e.target.closest('button,a');
    const dir=space?(e.shiftKey?-1:1):({ArrowDown:1,PageDown:1,ArrowUp:-1,PageUp:-1})[e.key];
    if(!dir){if(e.key==='Home'||e.key==='End')cancel();return}
    if(dir>0&&scrollY>=topAt(last)-1||dir<0&&scrollY>topAt(last)+1)return;
    const i=flight?flight.i:nearest();
    const target=!flight&&(topAt(i)-scrollY)*dir>1?i:i+dir;
    if(target<0||target>last)return;
    e.preventDefault();
    if(!e.repeat||!flight)go(target);
  });
  function nextStop(){
    return stops.findIndex((_,i)=>topAt(i)>scrollY+1);
  }
  explore.onclick=e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
    e.preventDefault();
    const next=nextStop();
    if(next>=0)go(next);
    else window.scrollTo({top:document.documentElement.scrollHeight,behavior:'smooth'});
  };
  function openFragment(replay=false){
    if(!active())return;
    const id=location.hash.slice(1);
    const retired=['asking','question','saying','answer','differently','together','one','yours','by','business'];
    const target=retired.includes(id)?'gyms':({plays:'levels',where:'year',bigger:'need',chance:'levels'}[id]||id);
    const i=stops.findIndex(stop=>stop.id===target);
    cancel();reveal=null;jump=dirty=true;
    if(i<0){if(!at(nearest()))waitForIdle();return}
    if(id!==target)history.replaceState(history.state,'','#'+target);
    // A replay can outrun the previous 75ms fade. Force a fresh source
    // even if the same recording is still playing when this frame lands.
    if(replay)loaded=-1;
    if(replay||announced!==i)stopNarration();
    place(topAt(i));
  }
  topbar.addEventListener('click',e=>{
    const link=e.target.closest('a[href^="#"]');
    if(!link||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
    e.preventDefault();
    const target=stops.findIndex(stop=>link.hash==='#'+stop.id);
    if(target<0)return;
    showScenes(false,panel.contains(link));
    if(target!==0)handOffWelcome();
    const previous='#'+stops[nearest()].id;
    if(previous!==location.hash)history.replaceState(history.state,'',previous);
    if(previous!==link.hash)history.pushState(history.state,'',link.hash);
    reveal=null;
    if(at(target)){openFragment(true);return}
    go(target);
    if(flight){
      flight.direct=true;
      flight.duration=Math.min(1050,flight.duration);
    }
  });
  function frame(now){
    const dt=Math.max(0,Math.min(.075,(now-stamp)/1000));
    stamp=now;
    if(!active()){
      if(initialized){cancel();initialized=false;stopNarration();silenceCrowd()}
      requestAnimationFrame(frame);return;
    }
    if(!document.hidden){
      if(!reduced.matches){
        seconds+=dt;
        const drift=1-Math.exp(-dt*6);
        x+=(tx-x)*drift;y+=(ty-y)*drift;
      }
      if(!initialized){openFragment();initialized=true}
      guide(now);
      if(pulseFlight)movePulse(flight?flight.i!==0:scrollY>0);
      if(dirty||gliding){dirty=true;layout(dt);announce()}
      updateCrowd(dt);
      if(draw&&scrollY<(journey.at(-1)[0]+1)*innerHeight&&(dirty||!reduced.matches))draw(seconds,s,x,y,offset,virtual,scroll);
      dirty=false;
    }
    requestAnimationFrame(frame);
  }
  addEventListener('hashchange',()=>{
    showScenes(false);
    if(location.hash&&location.hash!=='#opening')handOffWelcome();
    openFragment();
  });
  addEventListener('scroll',()=>{
    if(scrollY>0&&flight?.i!==0)handOffWelcome();
    if(!active()||scrollY===lastY)return;
    direction=Math.sign(scrollY-lastY);
    flight=null;lastY=scrollY;dirty=true;
    waitForIdle();
  },{passive:true});
  addEventListener('resize',()=>{
    if(!active())return;
    if(pulseFlight){
      const progress=pulseFlight.animations[0].currentTime;
      const dock=pulseFlight.dock;
      restorePulse();movePulse(true);
      for(const animation of pulseFlight.animations)animation.currentTime=progress;
      if(!dock)movePulse(false);
    }
    const v=flight?stops[flight.i].v:lastY/lastHeight;
    cancel();lastHeight=innerHeight;
    if(initialized&&v<=stops[last].v+.005)place(v*innerHeight);
    lastY=scrollY;fitTitle();waitForIdle();
  });
  addEventListener('pointermove',ev=>{
    tx=clamp(ev.clientX/innerWidth);ty=clamp(ev.clientY/innerHeight);
  },{passive:true});
  reduced.onchange=()=>dirty=true;
  fitTitle();document.fonts.ready.then(fitTitle);
  showWelcome();
  requestAnimationFrame(frame);
  (async()=>{
    const sheet=$('#people-atlas');
    try{
      await sheet.decode();
      if(sheet.naturalWidth===1792&&sheet.naturalHeight===800){
        draw=window.createScene(canvas,sheet);dirty=true;
      }
    }catch(error){console.warn('Crowd preview unavailable',error)}
    try{
      const full=new Image();
      full.decoding='async';full.src=sheet.dataset.src;
      await full.decode();
      if(draw)draw.upgradeAtlas(full);
      else draw=window.createScene(canvas,full);
      dirty=true;
    }catch(error){
      if(draw)console.warn('Keeping crowd preview',error);
      else{window.showStaticStory();console.error(error)}
    }
  })();
})();
