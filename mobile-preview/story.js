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
  const audio=window.phoneAudio,hint=$('.explore');
  const stops=[0,1,1.55,2.55,3.55],timeline=[0,1.35,2.7,4,6];
  const clamp=x=>Math.max(0,Math.min(1,x));
  const ease=(a,b,x)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u)};
  function fit(){
    rows.forEach(row=>row.style.setProperty('--row-size','100px'));
    const widths=rows.map(row=>row.offsetWidth);
    rows.forEach((row,i)=>row.style.setProperty('--row-size',Math.min(innerHeight*.18,innerWidth*(i?87:89)/widths[i])+'px'));
  }
  fit();document.fonts.ready.then(fit);addEventListener('resize',fit);
  let page=0,position=0,animation=null,gesture=null,wheelTime=-Infinity;
  function settle(next){
    audio.dismiss();
    const from=position,previous=page;
    page=Math.max(0,Math.min(4,next));
    const duration=reduced.matches?0:Math.min(1400,240+Math.abs(page-from)*(page===2?490:710));
    animation={from,duration,start:performance.now()};
    hint.style.opacity=0;
    if(page!==previous)audio.cue(-1);
  }
  function finish(){
    animation=null;position=page;
    hint.classList.toggle('replay',page===4);
    hint.querySelector('span').textContent=page===4?'Replay story':'Swipe up';
    hint.querySelector('path').setAttribute('d',page===4?'M2 8a6 6 0 1 1 1 5M2 3v5h5':'M8 16V2m-5 5 5-5 5 5');
    hint.style.opacity=1;
    audio.cue(page);
  }
  const blocked=()=>!!animation||!!gesture;
  hint.onclick=()=>{if(!blocked())settle(page===4?0:page+1)};
  $('.brand').onclick=e=>{e.preventDefault();if(!blocked()&&page)settle(0)};
  addEventListener('pointerdown',e=>{
    if(blocked()||!e.isPrimary||e.button||e.target.closest('header'))return;
    gesture={id:e.pointerId,x:e.clientX,y:e.clientY,start:performance.now(),delta:0};
  });
  addEventListener('pointermove',e=>{
    if(!gesture||gesture.id!==e.pointerId)return;
    const dy=gesture.y-e.clientY;
    if(!gesture.delta&&(Math.abs(dy)<7||Math.abs(dy)<Math.abs(gesture.x-e.clientX)))return;
    audio.dismiss();
    const progress=Math.max(-1,Math.min(1,dy/(innerHeight*.72)));
    position=Math.max(0,Math.min(4,page+progress));
    gesture.delta=dy;
    if(position!==page){hint.style.opacity=0;if(Math.abs(dy)>36)audio.cue(-1)}
  });
  function release(e){
    if(!gesture||gesture.id!==e.pointerId)return;
    const dy=gesture.y-e.clientY,velocity=Math.abs(dy)/Math.max(1,performance.now()-gesture.start);
    const commit=e.type==='pointerup'&&Math.abs(dy)>Math.abs(gesture.x-e.clientX)&&
      (Math.abs(dy)>Math.min(65,innerHeight*.13)||Math.abs(dy)>17&&velocity>.28);
    gesture=null;
    if(commit&&page+Math.sign(dy)>=0&&page+Math.sign(dy)<=4)settle(page+Math.sign(dy));
    else if(position!==page||hint.style.opacity==='0')settle(page);
  }
  addEventListener('pointerup',release);addEventListener('pointercancel',release);
  addEventListener('wheel',e=>{
    const now=performance.now(),quiet=now-wheelTime>180;wheelTime=now;
    if(!blocked()&&quiet&&Math.abs(e.deltaY)>2&&!e.ctrlKey)step(Math.sign(e.deltaY));
  });
  function step(dir){if(page+dir>=0&&page+dir<=4)settle(page+dir)}
  addEventListener('keydown',e=>{
    if(blocked()||e.repeat)return;
    if(['ArrowDown','PageDown'].includes(e.key))step(1);
    if(['ArrowUp','PageUp'].includes(e.key))step(-1);
  });
  const intro=$('#intro'),distance=$('#distance'),common=$('#common-title'),need=$('#need-title');
  let draw,seconds=0,last=0;
  function frame(now){
    const dt=Math.min(.08,(now-last)/1000);last=now;
    if(animation){
      const t=animation.duration?(now-animation.start)/animation.duration:1;
      position=animation.from+(page-animation.from)*ease(0,1,t);
      if(t>=1)finish();
    }
    const idx=Math.min(3,Math.floor(position)),f=position-idx;
    const scroll=stops[idx]+(stops[idx+1]-stops[idx])*f;
    const s=timeline[idx]+(timeline[idx+1]-timeline[idx])*f;
    const virtual=Math.min(scroll,2.55);
    intro.style.transform='translateY('+(-100*Math.min(1,scroll))+'%)';
    intro.style.opacity=1-ease(.04,.69,scroll);
    distance.style.transform='translateY('+(100*(1-Math.min(1,scroll)-Math.max(0,scroll-1.55)))+'%)';
    distance.style.opacity=ease(.24,.92,scroll)*(1-ease(1.63,2.26,scroll));
    const change=ease(1.08,1.47,scroll);
    captions.forEach((el,i)=>{
      el.style.opacity=i?ease(.42,1,change):1-ease(0,.58,change);
      el.style.transform='translateY('+((i-change)*.55)+'em)';
    });
    for(const [el,n] of [[common,3],[need,4]]){
      const diff=n-position;
      el.style.opacity=1-ease(.08,.57,Math.abs(diff));
      el.style.transform='translateY('+diff*17+'vh)';
    }
    audio.stadium(ease(5.1,6,s));
    if(draw&&!document.hidden){
      seconds+=dt;
      draw(seconds,s,.5,.5,2.55-virtual,virtual,scroll);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  const sheet=$('#people-atlas');
  sheet.decode().then(()=>{draw=window.createScene($('canvas'),sheet)});
})();
