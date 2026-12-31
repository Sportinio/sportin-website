// Shared by the ink and the walkers. Each petal opens at its valleys,
// then curls both tips inward until they meet on the far side of the loop.
window.touchSectorPoint=function(w,h,layout,sector,lane,u,t,out){
  const center=sector*Math.PI/3, a=center+u*Math.PI/3;
  const target=layout[(layout[0].y===layout[2].y?[5,4,3,0,1,2]:[3,5,4,2,0,1])[sector]];
  const length=Math.min(w,.78*h)*(.404-.054*lane);
  const petal=length*(.89+.098*Math.cos(6*a));
  const bx=.5*w+Math.cos(center)*length*.77,by=.59*h+.89*Math.sin(center)*length*.77;
  const sx=.5*w+Math.cos(a)*petal-bx,sy=.59*h+.89*Math.sin(a)*petal-by;
  const relative=Math.atan2(sy,sx)-center;
  const angle=center+(1-t)*Math.atan2(Math.sin(relative),Math.cos(relative))+u*2*Math.PI*t;
  const distance=(1-t)*Math.hypot(sx,sy)+t*target.r*(1.07-.035*lane);
  const sweep=t*(1-t)*.24;
  out.x=bx+(target.x-bx)*t-(target.y-by)*sweep+distance*Math.cos(angle);
  out.y=by+(target.y-by)*t+(target.x-bx)*sweep+distance*Math.sin(angle);
  return out;
};
window.createTouchPitch=function(canvas){
  'use strict';
  const shape=window.createTouchFormations?.();
  const c=canvas.getContext('2d');
  if(!c)return ()=>{};
  const TAU=Math.PI*2;
  const mix=(a,b,u)=>a+(b-a)*u;
  const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
  let w,h,r,dpr,texture,previous='';
  const turf=document.createElement('canvas');
  function prepare(){
    w=canvas.clientWidth;h=canvas.clientHeight;
    r=Math.min(.337*w,.172*h);
    dpr=Math.min(devicePixelRatio,2);
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    c.setTransform(dpr,0,0,dpr,0,0);
    c.lineJoin=c.lineCap='round';
    const wear=document.createElement('canvas');
    wear.width=wear.height=180;
    const brush=wear.getContext('2d');
    const ink=brush.createImageData(180,180);
    let seed=3457;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    for(let i=3;i<ink.data.length;i+=4)ink.data[i]=rand()<.06?45:155+100*rand();
    brush.putImageData(ink,0,0);
    texture=c.createPattern(wear,'repeat');
    texture.setTransform(new DOMMatrix().scale(.62));
    // Bake grass and aggregate once per size, in device pixels.
    turf.width=Math.ceil(2*r*dpr);turf.height=Math.ceil(3.04*r*dpr);
    const tc=turf.getContext('2d'),img=tc.createImageData(turf.width,turf.height);
    for(let y=0;y<turf.height;y++)for(let x=0;x<turf.width;x++){
      const i=(y*turf.width+x)*4;
      const stripe=(Math.floor(y/turf.height*16)%2)*.066;
      const radial=Math.hypot(x/turf.width-.5,y/turf.height-.5);
      const light=(1.15+stripe-.49*radial)*(rand()<.05?.53:.84+.30*rand());
      img.data[i]=15*light;img.data[i+1]=61*light;img.data[i+2]=73*light;img.data[i+3]=255;
    }
    tc.putImageData(img,0,0);
  }
  // Each eighth of the same loop covers a straight or a bend. Radius zero
  // gives the exact four painted corners without swapping out a path.
  function stadium(i,x,y,bend){
    i%=4;
    const quadrant=Math.floor(i),u=i-quadrant;
    const a=quadrant*Math.PI/2;
    const sx=quadrant===0||quadrant===3?1:-1,sy=quadrant<2?1:-1;
    const px=x-bend,py=y-bend;
    const angle=a+Math.PI*.5*ease((u-.33)/.34);
    const lx=quadrant%2?Math.min(1,u/.33):Math.min(1,(1-u)/.33);
    const ly=quadrant%2?Math.min(1,(1-u)/.33):Math.min(1,u/.33);
    return [sx*px*lx+bend*Math.cos(angle),sy*py*ly+bend*Math.sin(angle)];
  }
  function details(amount){
    c.save();
    c.globalAlpha=amount;
    c.lineWidth=Math.max(.85,r*.007);
    c.strokeStyle='#c0dfe8';c.fillStyle='#cee6ee';
    const dot=y=>{c.beginPath();c.arc(0,y,r*.014,0,TAU);c.fill()};
    c.beginPath();c.moveTo(-r,0);c.lineTo(r,0);c.stroke();dot(0);
    for(const direction of [1,-1]){
      c.save();c.scale(1,direction);c.translate(0,-1.52*r);
      const net=.093*r;
      c.globalAlpha=amount*.48;c.fillStyle='#a5d6e444';
      c.fillRect(-.128*r,-net,.256*r,net);
      c.beginPath();
      for(let j=-4;j<=4;j++){c.moveTo(j*.032*r,-net);c.lineTo(j*.032*r,0)}
      for(let j=1;j<=3;j++){c.moveTo(-.128*r,-net*j/3);c.lineTo(.128*r,-net*j/3)}
      c.stroke();c.globalAlpha=amount;c.fillStyle='#cee6ee';
      c.strokeRect(-.128*r,-net,.256*r,net);
      c.strokeRect(-.593*r,0,1.186*r,.485*r);
      c.strokeRect(-.27*r,0,.54*r,.162*r);
      dot(.324*r);
      c.beginPath();c.arc(0,.324*r,.269*r,.642,Math.PI-.642);c.stroke();
      for(let side of [-1,1]){
        c.beginPath();c.arc(side*r,0,.048*r,side>0?Math.PI/2:0,side>0?Math.PI:Math.PI/2);c.stroke();
      }
      c.restore();
    }
    c.restore();
  }
  return function paint(t,p,dx=0,dy=0,reduced=false){
    if(w!==canvas.clientWidth||h!==canvas.clientHeight){prepare();previous=''}
    const layout=p>4&&window.levelLayout?.(w,h);
    const key=p+'/'+dx.toFixed(2)+'/'+dy.toFixed(2)+(layout?JSON.stringify(layout):'');
    if(key===previous)return;
    previous=key;
    c.clearRect(0,0,w,h);
    if(layout){
      const curl=ease(p-4),point={};
      for(let lane=0;lane<5;lane++){
        c.beginPath();
        for(let sector=0;sector<6;sector++){
          for(let j=0;j<=72;j++){
            window.touchSectorPoint(w,h,layout,sector,lane,j/72-.5,curl,point);
            if(p>5&&shape)shape(w,h,p,sector,lane,j/72,point);
            if(j)c.lineTo(point.x,point.y);else c.moveTo(point.x,point.y);
          }
        }
        const expand=ease(p-5);
        c.strokeStyle=lane===2?'#92dbff':'#58aeff';
        c.globalAlpha=mix(.31,[.23,.12,.58,.16,.28][lane],curl);
        c.globalAlpha=mix(c.globalAlpha,lane===2?.37:.065,expand);
        c.lineWidth=mix(.88,lane===2?1.18:.82,curl);
        c.stroke();
      }
      c.globalAlpha=1;
      c.globalCompositeOperation='destination-in';c.fillStyle=texture;c.fillRect(0,0,w,h);
      c.globalCompositeOperation='source-over';
      return;
    }
    const gather=ease(p),land=ease(p-1),apart=ease(p-2),join=ease(p-3);
    const field=land-apart;
    const unit=Math.min(w,h*.78);
    const x=.5*w+dx,y=h*(.5+.11*gather-.04*land+.02*join)+dy;
    c.save();c.translate(x,y);
    const chalk=ease((field-.66)/.34);
    if(chalk>0){
      c.globalAlpha=chalk;
      c.drawImage(turf,-r,-1.52*r,2*r,3.04*r);
      details(chalk*.68);
    }
    // Begin with the long sides of an oval, bend around the crowd, then
    // straighten into a touchline and three outer lanes. Retain the same
    // control points as each segment separates and rejoins the final shape.
    for(let lane=0;lane<5;lane++){
      const extra=(.225-.056*lane)*r;
      const broken=apart-join;
      const gap=.07*(gather-land)+.55*broken;
      c.beginPath();
      for(let j=0;j<8;j++){
        for(let k=0;k<=24;k++){
          const f=(j+gap/2+(1-gap)*k/24)/8;
          const a=TAU*f,cs=Math.cos(a),sn=Math.sin(a);
          const startX=w*(.472-.024*lane)*cs;
          const startY=h*1.04*sn;
          const rr=unit*(.43-.063*lane+.015*Math.sin(a*3+lane));
          let px=mix(startX,cs*rr,gather),py=mix(startY,sn*rr*.84,gather);
          const end=lane===4?[cs*r*.269,sn*r*.269]:lane===3?stadium(f*4,r,1.52*r,0):
            stadium(f*4,r+extra,1.52*r+extra,.34*r);
          px=mix(px,end[0],land);py=mix(py,end[1],land);
          const shift=.085*lane+.08*Math.sin(j*3.1+lane);
          px=mix(px,Math.cos(a+shift)*w*(.47+.013*lane),apart);
          py=mix(py,Math.sin(a+shift)*h*(.45+.01*lane)-.04*h,apart);
          const petal=(.89+.098*Math.cos(6*a))*unit*(.404-.054*lane);
          px=mix(px,petal*cs,join);py=mix(py,.89*petal*sn,join);
          if(!k)c.moveTo(px,py);else c.lineTo(px,py);
        }
      }
      const light=lane>=3;
      c.lineWidth=mix(.88,lane===3?1.45:1.04,field);
      c.strokeStyle='rgb('+[mix(130,226,light?field:0)-54*join,mix(180,247,field),248].map(Math.round)+')';
      c.globalAlpha=.16+.18*(gather-land)+(light?.75:.32)*field-.026*broken+.15*join;
      c.stroke();
    }
    c.restore();
    c.save();
    c.globalCompositeOperation='destination-in';c.fillStyle=texture;c.fillRect(0,0,w,h);
    c.restore();
  };
};
