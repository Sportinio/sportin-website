(()=>{
  'use strict';
  const $=q=>document.querySelector(q);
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

  const stage=$('#stage'), sheet=$('#sheet'), sound=$('#sound');
  const next=$('#next'), back=$('#back'), hint=$('#hint'), contact=$('#contact');
  const progress=$('#progress'), ripple=$('#ripple');
  const titles=Array.from($('#ink').children);
  const levels=$('#levels'),challenge=$('#challenge');
  let layout,layoutWidth,layoutHeight;
  window.levelLayout=(w,h)=>{
    if(layoutWidth===w&&layoutHeight===h)return layout;
    layoutWidth=w;layoutHeight=h;
    const cols=w>h?3:2,rows=6/cols;
    const top=challenge.offsetTop+challenge.offsetHeight+Math.max(9,h*.016);
    const bottom=$('nav').offsetTop-Math.max(9,h*.013);
    const r=Math.min(w/(2.31*cols),(bottom-top)/(2.26*rows));
    const dx=Math.min(w/cols,r*2.83),dy=Math.min((bottom-top)/rows,r*2.47);
    layout=Array.from(levels.children,(li,i)=>{
      const x=w/2+(i%cols-(cols-1)/2)*dx;
      const y=(bottom+top)/2+(Math.floor(i/cols)-(rows-1)/2)*dy;
      li.style.left=x+'px';li.style.top=y+'px';li.style.setProperty('--r',r+'px');
      return {x,y,r};
    });
    return layout;
  };
  function fit(){
    layoutWidth=0;
    window.levelLayout(stage.clientWidth,stage.clientHeight);
  }
  new ResizeObserver(fit).observe(stage);
  document.fonts.ready.then(fit);
  fit();
  const personal=$('.personal');
  personal.replaceChildren(...Array.from(personal.textContent,ch=>{
    const letter=document.createElement('span');
    letter.className='individual';letter.textContent=ch;
    return letter;
  }));
  const stops='opening common belong apart closer levels league leaderboard rewards year fans gyms employees followers sponsors growth build contact'.split(' ');
  const names=['Movement','In common','Belonging','Distance','Every step','Challenges','League of Brands','Leaderboards','Rewards','A year later','Fans','Gym members','Employees','Followers','Sponsors','Growth','Your community','Contact'];
  const end=stops.length-1,chapters=$('#chapters');
  const hashIndex=()=>{
    const hash=location.hash.slice(1);
    const aliases={plays:4,need:2,turn:4,competition:6,reward:8,download:17,where:17};
    return Object.hasOwn(aliases,hash)?aliases[hash]:Math.max(0,stops.indexOf(hash));
  };
  const opening=hashIndex();
  const number=i=>String(i+1).padStart(2,'0');
  $('time').textContent=new Date().getFullYear();
  if(/iPhone|iPod|iPad/.test(navigator.userAgent))$('#download').href='https://apps.apple.com/us/app/sportin-rise-to-the-challenge/id6762152651';
  else if(/Android/.test(navigator.userAgent))$('#download').href='https://play.google.com/store/apps/details?id=app.sportin.io';
  const choices=names.map((name,i)=>{
    const row=document.createElement('li'),button=document.createElement('button');
    button.dataset.n=number(i);button.textContent=name;
    button.onclick=()=>{chapters.close();go(i,false,true)};
    row.append(button);$('#chapters ol').append(row);
    return button;
  });
  progress.onclick=()=>{
    chapters.showModal();
    choices[scene].focus({preventScroll:true});
    choices[scene].scrollIntoView({block:'nearest'});
  };
  $('#chapters button').onclick=()=>chapters.close();
  chapters.onclick=e=>{if(e.target===chapters)chapters.close()};
  addEventListener('hashchange',()=>go(hashIndex(),false,true));
  const audio=window.createTouchAudio?.(sound);
  if(audio){
    sound.addEventListener('click',()=>audio.toggle());
    audio.cue(opening===end?-1:opening);
  }else sound.hidden=true;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const prompts=['Tap to explore','Tap to gather','Drag the pitch','Tap to reconnect','Slide up for levels'];
  let draw,scene=opening,position=opening,from=opening,duration=0,elapsed=0,settled=opening,last=0;
  let touch=null,fx=.5,fy=.6,energy=0;
  const interactive=()=>!!draw&&!reduced.matches;
  function showHint(){
    hint.textContent=scene===2&&!interactive()?'Tap to continue':scene===end?'Replay':scene===16?'Get in touch':prompts[scene]||'Swipe or tap';
  }
  reduced.addEventListener('change',showHint);
  function load(){
    if(sheet.naturalWidth&&!draw){
      try{draw=window.createTouchCrowd($('#people'),sheet)}
      catch(e){console.warn('Crowd unavailable',e)}
    }
    if(!draw)window.staticPhoneFallback?.();
    showHint();
  }
  if(sheet.complete)load();
  else{
    sheet.addEventListener('load',load,{once:true});
    sheet.addEventListener('error',load,{once:true});
  }
  const clamp=x=>Math.max(0,Math.min(1,x));
  const ease=x=>x*x*(3-2*x);
  function go(i,resume=false,jump=false){
    if(i<0||i>end||(!resume&&i===scene))return;
    if(touch)touch=null;
    audio?.cue(-1);
    settled=-1;scene=i;from=position;elapsed=0;
    duration=.92+.22*Math.abs(scene-position);
    if(scene===0&&position>1)duration=1.6;
    if(resume)duration=.16+Math.abs(i-position)*.96;
    else if(i===5||i===4&&position>4)duration=1.65;
    if(jump||Math.abs(i-position)>1.95){
      position=from=i;duration=0;
      if(!reduced.matches)stage.animate([{opacity:.18},{opacity:1}],{duration:380,easing:'ease-out'});
    }
    controls(i);
  }
  function controls(i){
    const final=i===end,focused=document.activeElement;
    back.disabled=i===0;
    next.hidden=final;
    showHint();
    if((focused===back&&!i)||(focused===next&&final))hint.focus({preventScroll:true});
    progress.firstElementChild.textContent=number(i);
    progress.setAttribute('aria-label','Choose scene, '+(i+1)+' of '+stops.length+', '+names[i]);
    choices.forEach((choice,n)=>choice.setAttribute('aria-current',n===i?'step':'false'));
  }
  function advance(){go(scene===end?0:scene+1)}
  $('#restart').onclick=()=>go(0);
  hint.onclick=advance;next.onclick=advance;back.onclick=()=>go(scene-1);
  document.addEventListener('keydown',e=>{
    if(chapters.open||!ground.contains(e.target)&&e.target!==document.body||e.altKey||e.ctrlKey||e.metaKey)return;
    if(['ArrowRight','ArrowDown'].includes(e.key))go(scene+1);
    else if(['ArrowLeft','ArrowUp'].includes(e.key))go(scene-1);
    else if(e.key==='Home')go(0);
    else if(e.key==='End')go(end);
    else return;
    e.preventDefault();
  });
  function locate(e){
    const box=stage.getBoundingClientRect();
    fx=clamp((e.clientX-box.left)/box.width);fy=clamp((e.clientY-box.top)/box.height);
  }
  stage.onpointerdown=e=>{
    if(e.target.closest("a,button")||!e.isPrimary||e.button!==0)return;
    stage.setPointerCapture(e.pointerId);
    touch={id:e.pointerId,x:e.clientX,y:e.clientY,start:e.timeStamp,far:0};
    locate(e);
    touch.canScrub=!reduced.matches&&position>=4&&scene>=4;
    // Include the touchlines and surrounding stands in the draggable area.
    const w=stage.clientWidth,h=stage.clientHeight;
    const R=Math.min(.337*w,.172*h);
    touch.pitch=scene===2&&interactive()&&
      Math.abs((fx-.5)*w)<1.22*R+8&&Math.abs((fy-.57)*h)<1.74*R+8;
    ripple.style.left=fx*100+'%';ripple.style.top=fy*100+'%';
    if(!reduced.matches)ripple.animate([{opacity:.85,scale:.1},{opacity:0,scale:1.55}],{duration:720,easing:'ease-out'});
  };
  stage.onpointermove=e=>{
    if(e.pointerId!==touch?.id)return;
    locate(e);
    const dx=touch.x-e.clientX,dy=touch.y-e.clientY;
    touch.far=Math.max(touch.far,Math.hypot(dx,dy));
    if(!touch.canScrub)return;
    // A vertical lift (or deliberate horizontal swipe) takes the rings with
    // the finger. A hold or freeform trace still conducts the connections.
    if(!touch.axis&&touch.far>12){
      const axis=Math.abs(dy)>Math.abs(dx)?'y':'x';
      const delta=axis==='y'?dy:dx;
      if((delta>0?scene<end:scene>4)&&Math.abs(delta)>.82*touch.far){
        touch.axis=axis;touch.base=position;audio?.cue(-1);
      }else touch.canScrub=false;
    }
    if(touch.axis){
      const lift=touch.axis==='y'?dy/(stage.clientHeight*.38):dx/(stage.clientWidth*.64);
      position=Math.min(scene+1,end,Math.max(4,scene-1,touch.base+lift));
      compose();
    }
  };
  stage.onlostpointercapture=stage.onpointercancel=e=>{
    if(e.pointerId!==touch?.id)return;
    const scrubbing=touch.axis;
    touch=null;
    if(scrubbing)go(scene,true);
  };
  stage.onpointerup=e=>{
    if(e.pointerId!==touch?.id)return;
    const dx=e.clientX-touch.x,dy=e.clientY-touch.y,age=e.timeStamp-touch.start;
    const distance=Math.max(Math.hypot(dx,dy),touch.far);
    const pitch=touch.pitch,axis=touch.axis;
    touch=null;
    const swipe=Math.abs(dx)>Math.abs(dy)?dx:dy;
    if(axis){
      const delta=axis==='y'?-dy:-dx;
      const flick=age<330&&Math.abs(delta)>50;
      go(flick?Math.max(4,Math.min(end,scene+Math.sign(delta))):Math.round(position),true);
    }
    else if(scene===2&&pitch&&distance>=12)go(3);
    else if(age<520&&Math.abs(swipe)>52&&Math.abs(swipe)>.75*distance)go(scene+(swipe<0?1:-1));
    else if(distance<12&&age<(scene===4?280:500))advance();
  };
  function compose(){
    window.paintProducts?.(position);
    const reveal=ease(clamp((position-16.49)/.5));
    contact.hidden=reveal===0;
    contact.inert=reveal<.95;
    contact.style.opacity=reveal;
    contact.style.transform='translateY('+((1-reveal)*10)+'%)';
    progress.style.setProperty('--fill',(1+position)/stops.length);
    Array.from(levels.children).forEach((li,i)=>{
      const visibility=ease(clamp((position-4.48-i*.025)/.38))*ease(clamp((5.45-position)/.35));
      li.style.opacity=visibility;
      li.style.scale=.68+.32*visibility;
    });
    titles.forEach((title,i)=>{
      const offset=i-position,d=Math.abs(offset);
      title.style.opacity=1-ease(clamp((d-.06)/.43));
      title.style.transform='translateY('+offset*16+'cqh) scale('+(1-.14*d)+')';
      if(d<.6)Array.from(title.children).forEach((line,j)=>{
        line.style.translate='0 '+offset*j*2.7+'cqh';
      });

    });
  }
  function frame(now){
    const dt=Math.min(.07,(now-last)/1000);last=now;
    if(settled<0&&!touch?.axis){
      elapsed+=dt;
      const t=reduced.matches||elapsed>=duration?1:ease(elapsed/duration);
      position=from+(scene-from)*t;
      compose();
      if(t===1){
        settled=scene;
        announce();
        audio?.cue(scene===end?-1:scene);
      }
    }
    energy+=((touch?1:0)-energy)*(1-Math.exp(-dt*(touch?10:4.8)));
    if(draw)draw(now/1000,position,fx,fy,energy,reduced.matches);
    requestAnimationFrame(frame);
  }
  function announce(){
    if((location.hash||scene!==0)&&location.hash!=='#'+stops[scene])history.replaceState(null,'','#'+stops[scene]);
    titles.forEach((title,i)=>title.setAttribute('aria-hidden',String(i!==scene)));
    levels.setAttribute('aria-hidden',String(scene!==5));
  }
  controls(scene);announce();compose();requestAnimationFrame(frame);
  document.dispatchEvent(new Event('sportin:phone-ready'));
})();
