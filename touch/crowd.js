window.createTouchCrowd=function(canvas,sheet){
'use strict';
const T=THREE,PI=Math.PI,TAU=2*PI;
const mix=(a,b,t)=>a+(b-a)*t,mod=(a,b)=>(a%b+b)%b,clamp=x=>Math.min(1,Math.max(0,x));
const smooth=(a,b,t)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u)};
const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:false});
const scene=new T.Scene(),camera=new T.OrthographicCamera(0,1,1,0,.1,10);
camera.position.z=3;
const capacity=118;
const shape=window.createTouchFormations?.();
const spots=shape?.interior()||[];
const pitchCanvas=document.getElementById('pitch');
const paintPitch=pitchCanvas&&window.createTouchPitch?.(pitchCanvas);
let seed=9153;
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
// Reuse the phone atlas shader, premultiplied sampling and ground contact curve.
const image=sheet;
 // The phone atlas is prefiltered to 32×40 per pose, preserving all 16 angles.
 const count=image.naturalWidth/(16*32);
 if(image.naturalHeight!==1600||!Number.isInteger(count)||count<1)throw Error('Unexpected crowd atlas dimensions');
 const map=new T.Texture(image);map.flipY=false;map.premultiplyAlpha=true;
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.needsUpdate=true;
 const quad=new T.PlaneGeometry(1,1);
 const g=new T.InstancedBufferGeometry();
 g.setIndex(quad.index);g.setAttribute('position',quad.getAttribute('position'));g.setAttribute('uv',quad.getAttribute('uv'));
 function stream(key,width){
  const v=new T.InstancedBufferAttribute(new Float32Array((capacity+22+spots.length)*width),width).setUsage(T.DynamicDrawUsage);
  g.setAttribute(key,v);return v;
 }
 const footPos=stream('footPos',4),pose=stream('pose',4),top=stream('suit',4),alpha=stream('alphaFactor',2);
 const cut=stream('cut',4),accent=stream('accent',4),trouser=stream('trouser',3);
 const vertexShader=`
 attribute vec4 footPos,pose;
 attribute vec4 suit,cut,accent;
 attribute vec3 trouser;
 varying vec4 trim,shape;
 varying vec3 bottoms;
 attribute vec2 alphaFactor;
 uniform float shade;
 varying vec2 coord;
 varying vec4 style;
 varying vec4 dye;
 varying float opacity,mono;
 void main(){
   coord=vec2(uv.x,1.-uv.y);
   style=pose;dye=suit;opacity=alphaFactor.x;mono=alphaFactor.y;
   vec2 local=(uv-vec2(.5,.18))*vec2(.8,1.)/.84;
   local.x*=cut.x;
   shape=cut;trim=accent;bottoms=trouser;
   vec3 base=footPos.xyz;
   if(shade>.5){
     local.x-=1.85*local.y;
     local.y*=-.90;
     base.z-=.01;
   }
   vec3 world=base+vec3(footPos.w*local,0.);
   gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
 }`;
 const fragmentShader=`
 uniform sampler2D frames;
 varying vec4 trim,shape;
 varying vec3 bottoms;
 uniform float cols,shade;
 varying vec2 coord;
 varying vec4 style;
 varying vec4 dye;
 varying float opacity,mono;
 vec4 sampleFrame(float heading,float key){
  vec2 tile=vec2(style.x*16.+mod(heading,16.),style.y+mod(key,20.));
  // Constrain the footprint inside a tile at every mip level. RGB is
  // premultiplied before sampling, so transparent edges stay neutral.
  vec2 cell=clamp(coord,vec2(.036,.029),vec2(.964,.971));
  if(trim.a>0.){
    // Adjust shoulder and waist independently. Keep the planted feet
    // and head centred on the same actor when the stands empty.
    float chest=1.-smoothstep(.043,.139,abs(cell.y-.334));
    float waist=1.-smoothstep(.04,.142,abs(cell.y-.467));
    float crown=1.-smoothstep(.18,.28,cell.y);
    cell.x=.5+(cell.x-.5)/(1.+shape.y*chest+shape.z*waist+shape.w*crown);
  }
  else if(shape.z!=0.||shape.w!=0.){
    // Opening profiles affect the shirt only, not the head or shoes.
    float chest=1.-smoothstep(.035,.112,abs(cell.y-.338));
    float waist=1.-smoothstep(.03,.104,abs(cell.y-.463));
    cell.x=.5+(cell.x-.5)/(1.+shape.z*chest+shape.w*waist);
  }
  else if(shape.y!=0.){
    // Breathing on the held pair only. Keep the legs and feet fixed.
    cell.xy+=vec2(.012,.008)*shape.y*(1.-smoothstep(.26,.55,cell.y));
  }
  vec4 p=texture2D(frames,(tile+cell)/vec2(cols,40.),-.32);
  if(shade<.5){
   float green=max(0.,p.g-max(p.r,p.b));
   float fabric=smoothstep(.04,.19,green/max(p.a,.003));
   vec3 tint=dye.rgb*(green*1.14)+vec3(min(p.r,p.b))*.74;
   if(trim.a>0.){
     float light=dot(p.rgb,vec3(.31,.56,.13));
     float dx=abs(cell.x-.5);
     float sleeves=smoothstep(.058,.107,dx)*(1.-smoothstep(.375,.451,cell.y));
     float band=1.-smoothstep(.017,.027,abs(cell.y-.356));
     float contrast=mix(sleeves,max(band,sleeves),step(.51,trim.a));
     float strength=fract(trim.a*2.);
     tint=mix(tint,trim.rgb*(green*1.14)+vec3(min(p.r,p.b))*.74,contrast*strength);
     float legs=smoothstep(.439,.535,cell.y)*(1.-smoothstep(.68,.76,cell.y));
     float fabricOnly=(1.-smoothstep(.035,.138,(p.r-p.b)/max(.01,p.a)))*(1.-fabric);
     p.rgb=mix(p.rgb,bottoms*light,legs*fabricOnly*strength);
   }
   p.rgb=mix(p.rgb,tint,fabric);
  }
  return p;
 }
 void main(){
  vec2 base=floor(style.zw),f=fract(style.zw);
  f.x=smoothstep(.1,.9,f.x);
  vec4 a=mix(sampleFrame(base.x,base.y),sampleFrame(base.x,base.y+1.),f.y);
  vec4 b=mix(sampleFrame(base.x+1.,base.y),sampleFrame(base.x+1.,base.y+1.),f.y);
  vec4 sampleColor=mix(a,b,f.x);
  if(sampleColor.a<.022)discard;
  if(shade>.5){
    gl_FragColor=vec4(.001,.002,.009,opacity*sampleColor.a*mix(.19,.62,smoothstep(.06,.78,coord.y)));
  }else{
    vec3 rgb=sampleColor.rgb/max(sampleColor.a,.004);
    vec3 color=rgb*dye.a*vec3(1.02,1.04,1.10);
    float gray=dot(color,vec3(.26,.64,.10));
    gl_FragColor=vec4(min(vec3(1.),mix(color,vec3(gray),mono)),opacity*min(1.,sampleColor.a*1.11));
  }
 }`;
 function pass(shade){
  let mat=new T.ShaderMaterial({vertexShader,fragmentShader,uniforms:{frames:{value:map},cols:{value:16*count},shade:{value:shade}},transparent:true,side:shade?T.BackSide:T.FrontSide,depthWrite:false});
  const m=new T.Mesh(g,mat);m.frustumCulled=false;m.renderOrder=shade?1:2;scene.add(m);
 }
 pass(1);pass(0);
// Inverse ankle travel in the baked 20-frame Walk clips. The second
// skeleton leads with the other leg. Run is Xbot retargeted to each rig.
// Values are offsets from a uniform clock during each planted interval.
const contact=[
 [ -.076,-.118,-.121,-.085,0,0,0,-.042,-.054,-.087,-.126,-.126,-.094,-.051,0,0,0,.071,.043,-.047 ],
 [ .145,.05,-.042,-.055,0,0,0,-.131,-.211,-.265,-.321,-.364,-.392,-.332,0,0,0,-.001,.037,.105 ],
 [ -.036,0,0,0,0,0,0,0,.001,-.023,-.048,0,0,0,0,0,0,0,.077,.03 ],
 [ -.055,0,0,0,0,0,0,0,-.028,-.059,-.072,0,0,0,0,0,0,0,.055,.001 ]
];
function contactFrame(g,cycle,walk){
 const family=g.rig,correction=contact[family+(walk?0:2)];
 const u=mod(cycle+(walk&&family?.5:0),1)*20,j=Math.floor(u);
 // Vary recovery timing away from either planted foot.
 const recovery=walk?clamp((u%10-4)/2):clamp((u%10-1)/6);
 const swing=Math.sin(PI*recovery);
 return u+mix(correction[j],correction[(j+1)%20],u-j)
   +g.recovery*swing*swing*(walk?.55:1)
}
const palette=[[.08,.46,1],[.22,.84,1],[.94,.97,1],[1,.22,.33],[1,.85,.18],[.5,.36,1],[.18,.95,.62],[1,.38,.72],[.64,.77,1]];
const people=Array.from({length:capacity},(_,i)=>{
 const actor=(i?Math.floor(rand()*7):4)%count,child=i&&rand()<.11;
 const lane=i<=32?0:i<=71?1:2;
 const order=i-[1,33,72][lane],steps=[32,39,46][lane];
 const size=child?.67+.12*rand():.86+.25*rand();
 const run=i&&actor!==1&&actor!==5&&rand()<.19;
 const build=rand()*.16-.06;
 return {i,actor,lane,order,run,size,child,rig:+(actor>=4),recovery:rand()*.34-.17,
   angle:TAU*(order+.3*lane+.18*rand())/steps,phase:rand()*TAU,
   speed:(run?1.8:1)*(.78+.46*rand()),spread:rand(),sign:rand()<.48?-1:1,
   cut:build,waist:build+rand()*.13-.05,
   shirt:i?palette[Math.floor(rand()*palette.length)]:[1,.345,.015],
   trim:palette[Math.floor(rand()*palette.length)],stripe:rand()<.2?.86:.22,
   gait:rand(),yaw:rand()*TAU,x:0,y:0,mono:0,alpha:1};
});
const sorted=people.slice();
const guests=spots.map(([gx,gy],i)=>({...people[1+(i*17)%117],gx,gy}));
// The secondary ranks emerge from the original walkers as the globe
// contracts, then rejoin their guides on the route out to contact.
function fillMark(amount,w,h){
 if(!amount)return;
 const scale=Math.min(.397*w,.192*h)*.01;
 for(const p of guests){
  const guide=people[p.i],phase=clock*1.6+p.phase+p.gy;
  const u=smooth(.04+.17*p.spread,1,amount);
  p.x=mix(guide.x,w*.5+scale*(p.gx+Math.cos(phase)*.85),u);
  p.y=mix(guide.y,h*.38+scale*(p.gy+Math.sin(phase)*1.25),u);
  p.alpha=u*.96;p.height=scale*p.size*8.6;
  p.gait=guide.gait+clock*.18;p.yaw=guide.yaw;
  sorted.push(p);
 }
}
const eleven=[[0,1.42],[-.72,1.04],[-.24,.98],[.26,1.06],[.69,.94],[-.58,.44],[.08,.56],[.57,.35],[-.66,-.34],[.24,-.69],[.64,-.42]];
const players=Array.from({length:22},(_,i)=>({...people[1+i],run:true,child:false,
 shirt:i%11===0?[.28,1,.59]:i<11?[.06,.54,1]:[1,1,1]}));
const ball=new T.Mesh(new T.CircleGeometry(1,16),new T.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false}));
ball.renderOrder=3;scene.add(ball);
function match(time,x,y,r,amount,dt){
 ball.visible=amount>.001;
 if(!ball.visible)return;
 const play=time*.66;
 const bx=.61*Math.cos(play),by=.76*Math.sin(play);
 ball.position.set(x+r*bx,height-y-r*by,.06);
 ball.scale.setScalar(Math.max(1.7,r*.018));ball.material.opacity=amount;
 for(let j=0;j<22;j++){
  const p=players[j],side=j<11?1:-1,[u,v]=eleven[j%11],keeper=j%11===0;
  let a=u*side+.13*Math.cos(play*1.72+p.phase)+bx*.125;
  let b=v*side+(keeper?.022:.16)*Math.sin(play*1.3+p.phase)+(keeper?0:by*.17);
  if(!keeper){
   const chase=1-smooth(.1,.58,Math.hypot(a-bx,b-by));
   a=mix(a,bx-.046*side,.85*chase);
   b=mix(b,by-.04*side,.85*chase);
  }
  const clearance=.32/Math.max(.001,Math.hypot(a,b));
  if(clearance>1){a*=clearance;b*=clearance}
  if(dt>0){
   const dx=a-p.u||0,dy=b-p.v||0;
   const turn=Math.atan2(dx,-dy)-p.yaw;
   p.yaw+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-dt*10));
   p.gait+=Math.min(2*dt,Math.hypot(dx,dy)*6);
  }
  p.u=a;p.v=b;p.x=x+a*r;p.y=y+b*r;
  p.height=r*.113;p.alpha=amount;p.mono=0;
  sorted.push(p);
 }
}
// One dynamic line buffer below the shadows. Endpoints are always the
// actual projected feet, including during the return trip.
const network=new T.BufferGeometry();
const points=new T.BufferAttribute(new Float32Array(3*2*1800),3).setUsage(T.DynamicDrawUsage);
const weights=new T.BufferAttribute(new Float32Array(2*1800),1).setUsage(T.DynamicDrawUsage);
network.setAttribute('position',points);network.setAttribute('weight',weights);
const ink=new T.ShaderMaterial({
 transparent:true,depthWrite:false,
 uniforms:{origin:{value:new T.Vector2()},reach:{value:0},unit:{value:1}},
 vertexShader:`attribute float weight;varying float light;varying vec2 world;
 void main(){light=weight;world=position.xy;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying float light;varying vec2 world;
 uniform vec2 origin;uniform float reach,unit;
 void main(){
   float d=distance(origin,world)/unit;
   float crest=(1.-smoothstep(.0,.053,abs(d-reach)))*smoothstep(.0,.06,reach);
   gl_FragColor=vec4(mix(vec3(.24,.63,1.),vec3(.76,.97,1.),crest),min(1.,light+crest*.85));
 }`
});
const lines=new T.LineSegments(network,ink);lines.frustumCulled=false;scene.add(lines);
let dragX=0,dragY=0,orbitTime=0;
let width=0,height=0,stamp=-1,clock=0,pen=0;
function line(ax,ay,bx,by,a,b=a){
 points.setXYZ(pen,ax,height-ay,0);weights.setX(pen++,a);
 points.setXYZ(pen,bx,height-by,0);weights.setX(pen++,b);
}
function connect(join,fx,fy,energy,fade){
 pen=0;
 const hero=people[0];
 if(join>.001&&fade>.001){
  ink.uniforms.origin.value.set(hero.x,height-hero.y);
  ink.uniforms.reach.value=.68*smooth(.06,1,join);
  ink.uniforms.unit.value=Math.min(width,height*.78);
  for(let i=1;i<capacity;i++){
   const p=people[i],lane=p.lane,start=[1,33,72][lane],n=[32,39,46][lane];
   const q=people[start+(p.order+1)%n];
   const appear=smooth(.04+.28*p.spread,.76+.24*p.spread,join);
   const wave=.5+.5*Math.cos(p.angle*2-clock*1.6-lane*.3);
   line(p.x,p.y,q.x,q.y,(.41+wave*.43)*appear);
   if(lane&&p.order%2===0){
    // Counter-rotating neighbours trade connections as they pass.
    // Fade by separation to avoid long chords or a hard handover.
    const limit=width*.103;
    for(let k=lane===1?1:33;k<start;k++){
     const inner=people[k],dist=Math.hypot(p.x-inner.x,p.y-inner.y);
     if(dist<limit)line(p.x,p.y,inner.x,inner.y,.29*appear*(1-smooth(limit*.49,limit,dist)));
    }
   }else if(!lane&&p.order%4===0){
    line(hero.x,hero.y,p.x,p.y,.16*appear,.49*appear);
   }
  }
  if(energy>.01){
   const dx=fx-hero.x,dy=fy-hero.y,len=Math.max(1,Math.hypot(dx,dy));
   let px=hero.x,py=hero.y;
   for(let j=1;j<=48;j++){
    const u=j/48,offset=Math.sin(u*PI)*Math.min(len*.07,14)*Math.sin(clock*1.9-u*5);
    const x=hero.x+dx*u+dy/len*offset,y=hero.y+dy*u-dx/len*offset;
    line(px,py,x,y,energy*join*(.7+.3*Math.cos(clock*5+u*5)));
    px=x;py=y;
   }
  }
 }
 if(fade<1)for(let i=0;i<pen;i++)weights.array[i]*=fade;
 network.setDrawRange(0,pen);lines.visible=pen>0;
 if(pen)points.needsUpdate=weights.needsUpdate=true;
}
let grouping=false;
const point={},source={};
// Freeze membership, never position. Sorting once avoids walkers switching
// destination as they cross a sector boundary during the transition.
function assignGroups(unit,foot){
 const groups=Array.from({length:6},()=>[]);
 for(const p of people){
  const angle=p.i?p.angle+(p.lane===1?-1:1)*orbitTime*foot*.59/((.296+p.lane*.054)*unit):Math.PI*4/3;
  const phase=mod(angle*3/PI+.5,6);
  p.sector=Math.floor(phase);
  p.phaseInGroup=phase-p.sector-.5;
  groups[p.sector].push(p);
 }
 for(const group of groups){
  group.sort((a,b)=>a.phaseInGroup-b.phaseInGroup);
  group.forEach((p,j)=>{
   p.place=(j+.5)/group.length-.5;
   p.step=1/group.length;
   p.spin=0;
  });
 }
}
return function draw(t,progress,x=.5,y=.61,energy=0,reduced=false){
 const w=canvas.clientWidth,h=canvas.clientHeight;
 if(!w||!h)return;
 const reset=width!==w||height!==h||stamp<0;
 if(reset){
  width=w;height=h;
  renderer.setPixelRatio(Math.min(2,devicePixelRatio,1850/Math.max(h,w)));
  renderer.setSize(w,h,false);
  camera.right=w;camera.top=h;camera.updateProjectionMatrix();
 }
 const dt=reset||reduced?0:Math.min(.075,Math.max(0,t-stamp));
 stamp=t;clock+=dt;
 const unit=Math.min(w,h*.78),foot=Math.max(13,Math.min(unit*.048,h*.027));
 const gather=smooth(0,1,progress),circle=smooth(1,2,progress),apart=smooth(2,3,progress),join=smooth(3,4,progress);
 const fx=clamp(x)*w,fy=clamp(y)*h,force=reduced?0:clamp(energy);
 const cx=mix(w*.5,fx,.78*force),cy=mix(h*.61,Math.max(.39*h,fy),.8*force);
 // The pitch, stands and players share one damped drag transform.
 const pull=reset||reduced?1:1-Math.exp(-dt*15);
 dragX+=((.12*Math.tanh((x-.5)*5))*force-dragX)*pull;
 dragY+=((.11*Math.tanh((y-.57)*5))*force-dragY)*pull;
 const R=Math.min(.337*w,.172*h),attached=circle*(1-apart);
 const mx=Math.max(0,.5*w-1.33*R-foot*.35),my=Math.max(0,.43*h-1.86*R-foot*.4);
 const offsetX=mx*Math.tanh(w*dragX/(mx||1))*attached;
 const offsetY=my*Math.tanh(h*dragY/(my||1))*attached;
 paintPitch?.(clock,progress,offsetX,offsetY,reduced);
 const layout=progress>4&&window.levelLayout?.(w,h);
 const curl=layout?smooth(4,5,progress):0;
 if(layout&&!grouping)assignGroups(unit,foot);
 grouping=!!layout;

 orbitTime+=dt*(1-attached)*(1-curl);
 const hour=clock;
 for(const p of people){
  const k=p.lane,a=p.phase,hero=!p.i;
  // Three concentric walking streams. Adjacent lanes pass each other.
  const radius=(.296+k*.054)*unit;
  const theta=p.angle+(k===1?-1:1)*orbitTime*foot*.59/radius;
  // The standing fans follow a rounded rectangle, periodically lifting
  // together in a wave that travels around the grandstand.
  const heading=theta+.015*Math.sin(a+hour*.85)+.017*Math.sin(hour*.44+k);
  const c=Math.cos(heading),s=Math.sin(heading);
  const d=Math.pow(c**10+s**10,-.1);
  const cheer=Math.pow(.5+.5*Math.cos(hour*2.35-2*p.angle),9);
  const fanX=c*d*(1.105+k*.109)*R;
  const fanY=s*d*(1.625+k*.109)*R-foot*.13*cheer;
  const scatter=a+p.sign*hour*p.speed*foot/(.47*h);
  const scatterX=w*(.5+(.278+.244*p.spread)*Math.cos(scatter));
  const scatterY=h*(.465+(.245+.28*p.spread)*Math.sin(scatter));
  const arc=theta+.32*Math.sin(theta*2+hour*.27)+.14*Math.sin(a);
  const arcR=unit*(.174+.105*k+.041*Math.cos(a+hour*.49));

  const edge=a*.2+p.angle+hour*.046*p.sign;
  const edgeX=w*(.5+(.51+.066*p.spread)*Math.cos(edge));
  const edgeY=h*(.526+(.425+.087*p.spread)*Math.sin(edge));
  const petal=theta+.052*Math.sin(6*theta+hour*.28);
  const flowerR=radius*(.89+.098*Math.cos(theta*6+hour*.28));
  let px=mix(scatterX,cx+Math.cos(arc)*arcR,gather);
  let py=mix(scatterY,cy+Math.sin(arc)*arcR*.82,gather);
  px=mix(px,w*.5+fanX,circle);
  py=mix(py,h*.57+fanY,circle);
  const drift=apart+(p.spread-.5)*apart*(1-apart)*1.5;
  px=mix(px,edgeX,drift);py=mix(py,edgeY,drift);
  px=mix(px,w*.5+Math.cos(petal)*flowerR,join);
  py=mix(py,h*.59+Math.sin(petal)*flowerR*.89,join);
  const distance=Math.hypot(px-fx,py-fy);
  const attraction=force*(1-smooth(.06,.53,distance/unit))*(.21-.11*gather)*(1-circle*(1-apart));
  px=mix(px,fx,attraction);py=mix(py,fy,attraction);
  if(hero){
   px=mix(w*(.26+.066*Math.sin(hour*.19)),cx,gather);
   py=mix(h*(.738+.044*Math.cos(hour*.25)),cy,gather);
   px=mix(px,w*.5+Math.sin(hour*.86)*unit*.032*apart,circle);
   py=mix(py,h*(.57+.02*apart)+unit*.021*apart*Math.cos(hour*.86),circle);
   px=mix(px,fx,.13*force*(1-circle*(1-apart)));py=mix(py,fy,.13*force*(1-circle*(1-apart)));
  }
  px+=offsetX;py+=offsetY;
  p.height=foot*(hero?1.39:p.size*(1-.13*circle+.08*apart));
  if(layout){
   // At the closed seam, transfer completed strides to the next slot.
   // Residual rotation never grows beyond half a slot, even after minutes.
   if(curl===1&&progress<=5){
    p.spin+=dt*(p.sector%2?1:-1)*.19/TAU;
    const steps=Math.round(p.spin/p.step);
    if(steps){
     p.spin-=steps*p.step;
     p.place=mod(p.place+.5+steps*p.step,1)-.5;
    }
   }
   // While a swipe is held, move within each open arc without letting a
   // walker cross the seam. Fade out at closure as continuous laps begin.
   const sway=smooth(.2,.68,curl)*(1-smooth(.99,1,curl));
   const anchor=mix(p.phaseInGroup,p.place,curl);
   const slack=Math.min(.29*p.step,.5-Math.abs(anchor));
   const u=anchor+sway*slack*Math.sin(hour*(1.9+.43*p.spread)+a);
   const spot=window.touchSectorPoint(w,h,layout,p.sector,2-k,u,curl,point);
   window.touchSectorPoint(w,h,layout,p.sector,2-k,u,0,source);
   const follow=smooth(0,.68,curl);
   const target=layout[(layout[0].y===layout[2].y?[5,4,3,0,1,2]:[3,5,4,2,0,1])[p.sector]];
   // Counter-rotate adjacent groups. The same offset unwinds on reverse.
   const turn=p.spin*TAU*smooth(.65,1,curl);
   const ox=spot.x-target.x,oy=spot.y-target.y;
   px=spot.x+(px-source.x)*(1-follow)+ox*(Math.cos(turn)-1)-oy*Math.sin(turn);
   py=spot.y+(py-source.y)*(1-follow)+oy*(Math.cos(turn)-1)+ox*Math.sin(turn);
   p.height=mix(p.height,Math.min(p.height,target.r*(hero?.32:.235*p.size)),curl);
   if(progress>5&&shape){
    // Stay in a bounded slot so a long pause never winds up the reversal.
    const move=smooth(5,6,progress),slot=p.place+.5;
    const stride=.39*p.step*Math.sin(a+hour*(1.72+.43*p.spread));
    const u=slot+stride*move;
    point.x=px;point.y=py;
    shape(w,h,progress,p.sector,2-k,u,point);
    px=point.x;py=point.y;
    const framing=1-smooth(8,9,progress)+smooth(16,17,progress);
    const scale=Math.min(w*.046,h*.024)*(hero?1.22:p.size);
    p.height=mix(p.height,scale*mix(.96,.75,framing),move);
   }
  }
  const dx=px-p.x,dy=(py-p.y)/.6225;
  if(dt>0&&Math.hypot(dx,dy)>.001){
   const turn=Math.atan2(dx,-dy)-p.yaw;
   p.yaw+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-11*dt));
   p.gait+=Math.min(dt*(p.run?2.16:1.55),Math.hypot(dx,dy)/(p.height*(p.run?1.29:p.rig?.625:.831)));
  }
  if(attached>.75){
   const turn=(hero?Math.sin(hour*.9)*.42+PI:Math.atan2(-fanX,fanY))-p.yaw;
   p.yaw+=Math.atan2(Math.sin(turn),Math.cos(turn))*smooth(.75,1,attached);
  }
  p.x=px;p.y=py;p.alpha=hero?1:1-.73*apart*(1-join);
  p.mono=hero?0:apart*(1-join);
 }
 connect(join,fx,fy,force,1-smooth(0,.24,curl));
 sorted.length=0;
 sorted.push(...people);
 match(clock,w*.5+offsetX,h*.57+offsetY,R,smooth(.45,.94,attached),dt);
 const logo=smooth(15,16,progress)*(1-smooth(16,17,progress));
 fillMark(logo,w,h);
 sorted.sort((a,b)=>a.y-b.y);
 for(let j=0;j<sorted.length;j++){
  const p=sorted[j],hero=!p.i,blue=hero||p.u!==undefined?0:circle*(1-apart)*.42+join*.15;
  footPos.setXYZW(j,p.x,h-p.y,0,p.height);
  pose.setXYZW(j,p.actor,p.run?20:0,mod(p.yaw*16/TAU,16),contactFrame(p,p.gait,!p.run));
  cut.setXYZW(j,1,p.cut,p.waist,p.child?.09:0);
  accent.setXYZW(j,...p.trim,hero?0:p.stripe);
  trouser.setXYZ(j,.52,.67,.91);
  const team=hero?0:logo,white=p.spread>.52;
  top.setXYZW(j,mix(mix(p.shirt[0],.17,blue),white?1:.06,team),mix(mix(p.shirt[1],.57,blue),white?1:.4,team),mix(p.shirt[2],1,Math.max(blue,team)),hero?1.55:1.23+.24*team);
  alpha.setXY(j,p.alpha,p.mono);
 }
 g.instanceCount=sorted.length;
 footPos.needsUpdate=pose.needsUpdate=cut.needsUpdate=top.needsUpdate=alpha.needsUpdate=trouser.needsUpdate=accent.needsUpdate=true;
 renderer.render(scene,camera);
};
};
