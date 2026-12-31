window.createScene=function(canvas,sheet){
'use strict';
const T=THREE,PI=Math.PI,TAU=PI*2,vec=(...v)=>new T.Vector3(...v),quat=()=>new T.Quaternion(),m4=()=>new T.Matrix4(),mix=(a,b,t)=>a+(b-a)*t,clamp=x=>Math.min(1,Math.max(0,x)),smooth=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
let seed=151;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:true});
const scene=new T.Scene(),camera=new T.PerspectiveCamera(39,16/9,.025,80);
const sw=14,sh=7.875,cx=.5,cz=11;
const project=(x,y,z)=>vec((x-cx)*sw*(1-z/cz),(.5-y)*sh*(1-z/cz),z);
function tex(make,w,h){
 let cv=document.createElement('canvas');cv.width=w;cv.height=h;make(cv.getContext('2d'),w,h);let map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;return map
}
const n=85,capacity=1540,runners=[];
function makePedestrians(image){
 // Both atlases contain the same 112 by 40 grid, so every actor keeps
 // the same pose and heading while the image sharpens.
 const count=7;
 function atlas(source){
  const w=source.naturalWidth,h=source.naturalHeight;
  if(!((w===1792&&h===800)||(w===7168&&h===3200)))throw Error('Unexpected crowd atlas dimensions');
  const map=new T.Texture(source);map.flipY=false;map.premultiplyAlpha=true;
  map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.needsUpdate=true;
  return map;
 }
 const frames={value:atlas(image)},detail={value:frames.value},sharpness={value:0};
 let fadeStart=null;
 const quad=new T.PlaneGeometry(1,1);
 const g=new T.InstancedBufferGeometry();
 g.setIndex(quad.index);g.setAttribute('position',quad.getAttribute('position'));g.setAttribute('uv',quad.getAttribute('uv'));
 function stream(key,width){
  const v=new T.InstancedBufferAttribute(new Float32Array(capacity*width),width).setUsage(T.DynamicDrawUsage);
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
 uniform sampler2D frames,detail;
 uniform float sharpness;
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
  vec2 at=(tile+cell)/vec2(cols,40.);
  vec4 p=texture2D(frames,at,-.32);
  if(sharpness>0.)p=mix(p,texture2D(detail,at,-.32),sharpness);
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
  let mat=new T.ShaderMaterial({vertexShader,fragmentShader,uniforms:{frames,detail,sharpness,cols:{value:16*count},shade:{value:shade}},transparent:true,side:shade?T.BackSide:T.FrontSide,depthWrite:false});
  const m=new T.Mesh(g,mat);m.frustumCulled=false;m.renderOrder=shade?1:2;scene.add(m);
 }
 pass(1);pass(0);
 const colors=[[1,.18,.17],[1,.81,.11],[.03,.86,.89],[.72,.46,1],[.21,1,.65],[1,.42,.09],[1,.29,.67],[.41,.7,1]];
 const order=[],entries=Array.from({length:capacity},()=>({}));
 return {
  set(i,pos,scale,orientation,cycle,options,white){
   const person=entries[i];person.visitor=visitors[i];
   // Local forward +Z turns toward +X as heading increases. Undo
   // foreshortening of the ground axis before selecting a camera.
   const dir=forw.set(0,0,1).applyQuaternion(orientation);
   person.heading=mod(Math.atan2(dir.x,dir.z/.78)*16/TAU,16);
   const gait=motions[i];
   person.actor=gait.actor%count;
   person.frame=contactFrame(gait,cycle,options.walk);
   person.options=options;person.white=white;
   person.x=pos.x;person.y=pos.y;person.z=pos.z;person.size=scale;
   order.push(person)
  },
  upgradeAtlas(full){
   if(full.naturalWidth<=frames.value.image.naturalWidth||full.naturalWidth>renderer.capabilities.maxTextureSize)return;
   detail.value=atlas(full);
  },
  update(t){
   if(detail.value!==frames.value){
    if(fadeStart===null)fadeStart=t;
    sharpness.value=smooth(0,.25,t-fadeStart);
    if(sharpness.value===1){
     frames.value.dispose();
     frames.value=detail.value;
     sharpness.value=0;
    }
   }
   order.sort((a,b)=>a.z-b.z);
   g.instanceCount=order.length;
   for(let j=0;j<order.length;j++){
    const a=order[j],o=a.options,shade=o.team?colors[o.color].map((c,k)=>mix(c,colors[o.teamColor][k],o.team)):colors[o.color],f=smooth(.08,.84,o.mix);
    footPos.setXYZW(j,a.x,a.y,a.z,a.size);
    pose.setXYZW(j,a.actor,o.walk?0:20,a.heading,a.frame);
    const visitor=o.outfit||a.visitor,w=o.amount||0;
    alpha.setXY(j,o.alpha,o.mono||0);
    const r=mix(mix(.08,1,+a.white),shade[0],f),b=mix(1,shade[2],f),green=mix(mix(.35,1,+a.white),shade[1],f);
    if(w>0&&visitor){
      const {tee,contrast,pants,width,chest,waist,head,stripe}=visitor;
      cut.setXYZW(j,mix(1,width,w),chest*w,waist*w,head*w);
      accent.setXYZW(j,...contrast,.48*w+.5*stripe);
      trouser.setXYZ(j,...pants);
      top.setXYZW(j,mix(r,tee[0],w),mix(green,tee[1],w),mix(b,tee[2],w),o.bright)
    }else{
      cut.setXYZW(j,1,o.breath||0,o.shoulders||0,o.waist||0);accent.setXYZW(j,0,0,0,0);
      top.setXYZW(j,r,green,b,o.bright)
    }
   }
   cut.needsUpdate=accent.needsUpdate=trouser.needsUpdate=true;
   footPos.needsUpdate=pose.needsUpdate=top.needsUpdate=alpha.needsUpdate=true;
   order.length=0;
  }
 }
}
const pedestrians=makePedestrians(sheet);
const spot=tex((c,w,h)=>{let g=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);g.addColorStop(0,'#fff');g.addColorStop(.58,'rgba(255,255,255,.52)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,w,h)},64,64);
function blobs(color,group,count){
 const b=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color,map:spot,transparent:true,depthWrite:false,side:T.DoubleSide}),count);
 b.frustumCulled=false;b.instanceMatrix.setUsage(T.DynamicDrawUsage);group.add(b);return b
}
const nightShadows=blobs(0x00010d,scene,capacity),foot=blobs(0x00010a,scene,capacity);
// Retain V11's seeded order and spacing without building its distant crowd.
for(let i=0;i<1800;i++){
 const l=i%12,j=Math.floor(i/12),wave=2.35*Math.sin(j*.067);
 const white=rand()<.067||Math.abs(l-5-wave)<1.54||((l===10||l===11)&&rand()<.65);
 rand();rand();rand();const phase=rand();rand();const seed=rand();
 if(i%20%5!==1)rand();
 if(i<n)runners.push({seed,phase});
}
const axis=m4(),pos=vec(),q=quat(),m=m4(),scl=vec(),right=vec(),up=vec(),forw=vec(),v=vec(),flatQ=quat(),vecZ=vec(0,0,1);
let W=0,H=0,ratio=1;
const people=[],groups=[],saved=[];
const mod=(a,len)=>(a%len+len)%len;
for(let i=0;i<1800;i++){
 const sway=TAU*rand();if(i>=n)continue;
 runners[i].sway=sway;
 saved.push({style:{mix:1,walk:false,child:false,color:0,bright:1}});
}
for(let j=0;j<68;j++){
 const key=rand(),pair=j%4===0,child=j%8===0;
 let ax,ay;
 for(let tries=0;tries<180;tries++){
  ax=(rand()-.5)*13.17;ay=(rand()-.5)*6.82;
  if(Math.abs(ax)<4.03&&Math.abs(ay)<2.13)continue;
  if(!groups.some(g=>Math.hypot(ax-g.ax,ay-g.ay)<.582))break
 }
 const theta=rand()*TAU,w=key<.49||pair;
 const person={ax,ay,key,theta,id:j,height:.451+rand()*.179-(ay/sh)*.123,speed:(w?.23:.446)*(.84+.31*key),offset:pair?-.155:0};
 groups.push(person);people.push(person);
 const style=saved[people.length-1].style;
 style.walk=w;style.color=(j*5+j%3)%8;
 if(pair){
  people.push({parent:person,child,offset:.155});
  const follower=saved[people.length-1].style;
  follower.walk=true;follower.child=child;follower.color=(style.color+3)%8;
 }
}
// Advance walkers and runners in short, fixed steps to preserve their gait.
const hz=60,dt=1/hz,west=-sw/2;
let simTick=-1,lastDraw=-1,lastScroll=0;
const naturalWalk=saved.map(e=>e.style.walk);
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
// Atlas order: Emma, Hannah, Mei, Priya, Andre, Carlos, Ethan.
// Casting is independent of performance. The same build appears at
// multiple paces, and young partners retain the adult's route.
const motions=Array.from({length:capacity},(_,i)=>{
 const child=people[i]?.child;
 const actor=child?(i%4===1?2:6):(i*3+Math.floor(i/5)*2)%7;
 const rig=+(actor>=4),older=actor===1||actor===5;
 const hash=k=>mod(Math.sin(i*37.27+k*21.6)*22831.76,1);
 const effort=hash(11),tempo=hash(12),agility=hash(13);
 // Reach changes the rendered height and the physical stride together.
 // Independent build and effort seeds give each silhouette multiple paces.
 const [shoulders,waist,reach]=child?[-.035,.015,.96]:[
   [-.09,-.09,1.03],[.045,.1,.97],[-.045,-.06,.96],
   [.112,-.04,1.02],[.146,.09,1.05],[.046,.134,.98],[-.06,-.075,1.01]
 ][actor];
 const build=(hash(14)-.5)*.11;
 const pace=[1,.94,1.08,1.12,1.04,.93,1.09][actor];
 return {actor,rig,pace:pace*(.84+.32*effort),effort,tempo,
   shoulders:shoulders+build,waist:waist+build,reach:reach+.04*(hash(15)-.5),
   response:(child?1.18:older?.89:1)*(.87+.26*agility),
   recovery:(tempo-.5)*.39,
   walk:rig?.625:.831,run:rig?1.256:1.349,
   walkLimit:(child?1.79:1.46)+.25*effort,runLimit:2.06+.35*effort}
});
// The baking camera foreshortens travel along the depth axis. Reconstruct
// local travel and perspective at the feet, not distance in CSS pixels.
const floorAxis=.62251464;
function strideCycles(i,x,y,size,depth,walk,dt){
 const g=motions[i],stride=walk?g.walk:g.run;
 const travel=Math.hypot(x,y/floorAxis)*(1+(.35+depth*3.1)/cz);
 // Fast scroll also transports the entire formation. Do not fast-forward
 // a human stride through the full distance of that transition.
 return Math.min(travel/(size*stride),dt*(walk?g.walkLimit:g.runLimit))
}
function facing(x,y){return Math.atan2(x*floorAxis,-y)}
function steerToward(angle,target,elapsed,response){
 const limit=elapsed*5.2*response;
 const turn=heading(angle,target,1-Math.exp(-elapsed*11*response))-angle;
 return angle+Math.max(-limit,Math.min(limit,turn))
}
function resetSeeds(){
 for(const g of groups){
  const i=people.indexOf(g),motion=motions[i];
  g.walk=naturalWalk[i];g.motion=motion;
  g.cruise=(g.walk?.14+.03*g.key:.398+.101*g.key)*(i===amber?1:motion.pace);
  g.x=g.ax;g.y=g.ay;
  g.direction=g.theta;
  if(g.x<west+.61&&Math.sin(g.theta)<0)g.direction=-g.theta;
  g.turn=0;g.speed=g.cruise;
  g.vx=Math.sin(g.direction)*g.speed;g.vy=-Math.cos(g.direction)*g.speed;
 }
 simTick=0;
}
function integrateSeeds(px,py,pointer){
 const t=simTick*dt;
 for(const g of groups){
  const u=Math.sin(g.direction),v=-Math.cos(g.direction);
  g.bias=.052*Math.sin(t*.8+g.id*2.7)+.031*Math.sin(t*1.36+g.theta);
  g.brake=1;

  // Follow the perimeter of the headline. A soft steering force lets
  // groups turn naturally at each corner rather than hit a hard wall.
  const X=Math.abs(g.x),Y=Math.abs(g.y);
  const sx=Math.sign(g.x),sy=Math.sign(g.y);
  const tangent=g.id%2===0?1:-1;
  const h=smooth(-.86,.86,(X-3.85)-(Y-2.04));
  let bx=sy*tangent*(1-h),by=-sx*tangent*h;
  bx+=sx*(smooth(4.66,3.8,X)*h-smooth(5.76,6.65,X))*1.65;
  by+=sy*(smooth(2.69,2.025,Y)*(1-h)-smooth(2.89,3.61,Y))*1.65;
  const desired=Math.atan2(bx,-by);
  const steer=Math.atan2(Math.sin(desired-g.direction),Math.cos(desired-g.direction));
  g.bias+=steer*.72;
  g.brake=1-.52*smooth(.87,1.83,Math.abs(steer));
  if(pointer>0){
   const dx=g.x-px,dy=g.y-py,d2=dx*dx+dy*dy;
   if(d2<3.6){
    const force=pointer*Math.exp(-d2*1.55);
    g.bias+=force*(dx*-v+dy*u)*1.8;
    g.brake*=1-.31*force;
   }
  }
 }
 // Anticipate crossings from a shared snapshot before moving any group.
 for(let i=0;i<groups.length;i++){
  const a=groups[i];
  for(let j=0;j<i;j++){
   const b=groups[j],dx=b.x-a.x,dy=b.y-a.y,d2=dx*dx+dy*dy;
   if(d2>3.64)continue;
   const vx=a.vx-b.vx,vy=a.vy-b.vy,closing=dx*vx+dy*vy;
   const look=Math.min(1.44,Math.max(0,closing/(vx*vx+vy*vy+.0001)));
   const x=dx-vx*look,y=dy-vy*look;
   const gap=.316-a.offset-b.offset,dist=Math.sqrt(d2);
   if(closing<=0&&dist>gap)continue;
   const risk=(1-smooth(.035,gap*1.3,Math.hypot(x,y)))*(1-.49*look);
   const near=1-smooth(gap*.54,gap*1.03,dist);
   if(risk+near<.0001)continue;
   for(const g of [a,b]){
    const sign=g===a?1:-1,u=Math.sin(g.direction),v=-Math.cos(g.direction);
    const forward=sign*(u*dx+v*dy)/Math.max(.0001,dist);
    if(forward<-.18)continue;
    const lateral=sign*(y*u-x*v);
    const steer=lateral>.022?-1:1;
    g.bias+=steer*(risk*1.22+near*.87);
    g.brake=Math.min(g.brake,1-.86*clamp(forward+.13)*clamp(.5*risk+near));
   }
  }
 }
 for(const g of groups){
  const turnLimit=g.walk?.93:1.29,turnRate=(g.walk?1.62:2.33)*g.motion.response;
  const target=Math.max(-turnLimit,Math.min(turnLimit,g.bias));
  g.turn+=Math.max(-turnRate*dt,Math.min(turnRate*dt,(target-g.turn)*dt*5.8));
  const rhythm=1+.032*Math.sin(t*(.65+.32*g.motion.tempo)+g.theta);
  const desired=g.cruise*rhythm*g.brake*(1-.225*Math.abs(g.turn));
  const dv=(g.walk?.29:.69)*dt*g.motion.response;
  g.speed+=Math.max(-dv,Math.min(dv,(desired-g.speed)*dt*6.8));
  g.direction+=g.turn*dt;
  g.vx=Math.sin(g.direction)*g.speed;g.vy=-Math.cos(g.direction)*g.speed;
  g.x+=g.vx*dt;g.y+=g.vy*dt;
 }
 simTick++;
}
function updateSeeds(t,px=0,py=0,pointer=0){
 const target=Math.max(0,Math.floor(t*hz+1e-7));
 if(simTick<0||target<simTick)resetSeeds();
 while(simTick<target)integrateSeeds(px,py,pointer);
}
// A single ground-space coordinate system ties the linework and feet together.
const ux=.904,uy=Math.sqrt(1-ux*ux),length=7.32,sx=-ux*length/2,sy=-uy*length/2;
function surface(texture,w,h,z,order){
 const tile=new T.Mesh(new T.PlaneGeometry(w*(1-z/cz),h*(1-z/cz)),new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false}));
 tile.renderOrder=order;tile.position.z=z;scene.add(tile);return tile
}
// The two printed approaches follow the same camera as the first crowd.
const upper=length+1.52;
const track=new T.Group();track.position.z=-3;scene.add(track);
const approach=[];
const bends=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({
 transparent:true,depthWrite:false
}));
bends.renderOrder=track.renderOrder-1;
track.add(bends);
function sizeCourse(w,h){
 const unit=Math.min(w/sw,h/sh),extent=4.55*h;
 const maxSide=Math.min(4096,renderer.capabilities?.maxTextureSize||4096);
 const resolution=Math.min(1.5,maxSide/Math.max(w,extent),Math.sqrt(7500000/(w*extent)));
 const planeScale=(1-track.position.z/cz)/unit;
 bends.scale.set(w*planeScale,extent*planeScale,1);
 bends.position.y=(3.05*h-extent/2)*planeScale;
 const texture=tex((ctx,tw,th)=>{
   ctx.scale(tw/w,th/extent);
   const gradient=(from,to,stops)=>{
     const g=ctx.createLinearGradient(0,from,0,to);
     for(const [at,color,alpha] of stops)g.addColorStop(at,color+Math.round(alpha*255).toString(16).padStart(2,'0'));
     return g
   };
   for(let i=0;i<9;i++){
     const lateral=-2.08+i*.52,k=i/8,outer=i===0||i===8;
     const edge=outer?.82:.61,head=.112+.776*k,side=.06+.88*k;
     const point=s=>[w/2+unit*((s-length/2)*ux+lateral*uy),3.05*h+unit*(-(s-length/2)*uy+lateral*ux)];
     const [x,y]=point(upper);
     ctx.lineWidth=(outer?.038:.022)*unit;
     ctx.strokeStyle=gradient(0,y,[[0,'#859abf',outer?.17:.045],[.34,'#9eb1c8',outer?.26:.067],[.67,'#7498d4',outer?.29:.09],[.86,'#b3c5da',outer?.42:.19],[1,'#e1e2dd',edge]]);
     const path=[[head*w,-.03*h],[head*w,.82*h,side*w,.94*h,side*w,1.66*h],
       [side*w,(2.11-.27*k)*h,(.465+.445*k)*w,(2.19-.27*k)*h,(.60+.34*k)*w,(2.25-.01*k)*h],
       [(.735+.235*k)*w,(2.31+.25*k)*h,...point(upper+.92),x,y]];
     ctx.beginPath();ctx.moveTo(...path[0]);
     for(let j=1;j<path.length;j++)ctx.bezierCurveTo(...path[j]);
     approach[i]=sampleApproach(path,w,h);
     // Overlap by one CSS pixel along the tangent to close the two
     // antialiased end caps, even at noninteger device pixel ratios.
     ctx.lineTo(x-ux,y+uy);
     ctx.stroke();
   }
   const grain=window.sportInPaintGrain;
   if(grain){
     const tile=265/grain.width;
     ctx.globalCompositeOperation='destination-in';
     ctx.fillStyle=ctx.createPattern(grain,'repeat');
     ctx.scale(tile,tile);ctx.fillRect(0,0,w/tile,extent/tile)
   }
 },Math.floor(w*resolution),Math.floor(extent*resolution));
 bends.material.map?.dispose();
 bends.material.map=texture
}
const luminous={blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor};
// Draw square camera-facing lights. Their radius is measured in screen units,
// independent of the ground tilt and of the depth of the person being followed.
function softLight(diameter,outer,center,order){
 const material=new T.ShaderMaterial({
  transparent:true,depthWrite:false,...luminous,
  uniforms:{power:{value:0},outerTint:{value:vec(...outer)},centerTint:{value:vec(...center)}},
  vertexShader:`
   varying vec2 offset;
   void main(){
    offset=uv*2.-1.;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   uniform float power;
   uniform vec3 outerTint,centerTint;
   varying vec2 offset;
   void main(){
    float d2=dot(offset,offset);
    float core=exp(-106.*d2);
    float light=(.29*exp(-10.2*d2)+.32*exp(-43.*d2)+.39*core)*power;
    // Static subpixel noise breaks up 8-bit contours without temporal shimmer.
    float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
    light+=noise*min(light,1./255.);
    light*=1.-smoothstep(.48,.72,d2);
    gl_FragColor=vec4(mix(outerTint,centerTint,exp(-58.*d2)),light);
   }`
 });
 const mesh=new T.Mesh(new T.PlaneGeometry(diameter,diameter),material);
 mesh.renderOrder=order;scene.add(mesh);return mesh
}
const pool=softLight(3.54,[1,.56,.18],[1,.86,.54],-2);
pool.scale.setScalar(1+2.9/cz);
const poolPower=pool.material.uniforms.power;
const amber=55,white=56;
const friendColors=[0xffa636,0xf2fbff];
const duo=friendColors.map((col,i)=>{
 const halo=softLight(1.05,i?[.61,.78,1]:[1,.49,.11],i?[.96,.98,1]:[1,.82,.39],-1);
 const marks=blobs(col,scene,9);
 Object.assign(marks.material,luminous);
 return {halo,marks,steps:[]}
});
const pointer=vec(),cursor=blobs(0x66bfff,scene,1);
Object.assign(cursor.material,luminous);
let clock=0,hover=0,soloTime=0;
const threadUniforms={pixel:{value:.01},opening:{value:0},power:{value:0},tension:{value:0},snap:{value:0},seconds:{value:0}};
const thread=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
 uniforms:threadUniforms,transparent:true,depthWrite:false,...luminous,
 vertexShader:`
   varying vec2 coord;
   void main(){coord=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
 `,
 fragmentShader:`
   varying vec2 coord;
   uniform float power,tension,snap,seconds,opening,pixel;
   void main(){
     float u=coord.x;
     float sag=.127*(1.-tension)*sin(u*3.14159);
     float ripple=.035*sin(u*12.-seconds*4.)*sin(u*3.14159);
     float p=coord.y-.5+sag+ripple*(1.-tension)
       +snap*.092*sin(24.*u-seconds*7.)*sin(u*3.14159);
     if(opening>.5){
       float recoil=sin(snap*3.14159)*sin((u-.5)*8.+snap*6.);
       p=coord.y-.5+.037*recoil*sin(u*3.14159);
     }
     float d=abs(p);
     float lhs=.55-.47*snap;
     float rhs=.55+.47*snap;
     float cut=smoothstep(lhs-.017,lhs+.017,u)*(1.-smoothstep(rhs-.017,rhs+.017,u));
     if(opening>.5){
       float halfGap=.525*snap;
       cut=smoothstep(-.008,.008,halfGap-abs(u-.5))*smoothstep(0.,.025,snap);
     }
     float width=max(.004,fwidth(p));
     float light=.67*(1.-smoothstep(0.,width,d))+.28*exp(-d*59.);
     if(opening>.5){
       float body=mix(1.16,.36,tension)*pixel;
       float aa=.56*fwidth(p);
       float core=1.-smoothstep(body-aa,body+aa,d);
       light=(.94-.12*tension)*core+(.36-.23*tension)*exp(-d/(3.45*pixel))+.078*exp(-d/(10.*pixel));
     }
     float spark=exp(-19.*abs(u-fract(seconds*.41)))*exp(-d*37.);
     vec3 tone=mix(vec3(1.,.64,.18),vec3(.53,.78,1.),smoothstep(.15,.83,u));
     float remain=mix(1.,1.-smoothstep(.06,.98,u),snap);
     if(opening>.5){
       remain=1.;spark*=.68;
       if(opening>1.5)cut=1.-smoothstep(u-.01,u+.01,tension);
     }
     gl_FragColor=vec4(tone,power*(1.-cut)*remain*min(1.,light+.68*spark));
   }
 `
}));
thread.renderOrder=-2;scene.add(thread);
const snapLight=softLight(1.48,[.34,.57,1.],[1.,.92,.74],-1);
const homeColors=saved.map(e=>e.style.color);
// One lead athlete per letter, retained all the way to the start grid.
// Keep the two route packs and their shirt identities stable on reverse.
const leads=[9,17,19,24,27,37,52,54,67,79,64];
const shirts=[7,2,4,1,5,0,6,3,7,2,4];
leads.forEach((id,j)=>homeColors[id]=shirts[j]);
const letters=Array.from(document.querySelectorAll?.('#intro .individual')||[]);
let anchors=[],measure=true;
const remeasure=()=>{measure=true};
document.fonts?.ready.then(remeasure);
document.fonts?.addEventListener('loadingdone',remeasure);
if(letters.length && window.ResizeObserver){
 const observer=new ResizeObserver(remeasure);
 observer.observe(letters[0].parentElement);
}
function anchorLetters(){
 // Read once after layout, never during ordinary animation or scrolling.
 anchors=letters.map(letter=>{
  const box=letter.getBoundingClientRect();
  const x=((box.left+.5*box.width)/W-.5)*sw;
  const y=(.5-(box.top+window.scrollY+.56*box.height)/H)*sh;
  return {x,y,width:box.width*sw/W,height:box.height*sh/H}
 });
 measure=false;
}
function printedRoute(index,time,u){
 const side=index<5?-1:1;
 const id=leads[index],motion=motions[id];
 const tempo=.91+.18*motion.tempo;
 const theta=(index<5?index/5:(index-5)/6)*TAU+side*.36+time*(side<0?.364:.396)*tempo;
 const bend=theta+.19*Math.sin(theta);
 const x=side*2.52+1.26*Math.cos(bend);
 const y=side*1.72-.55*Math.sin(bend)+.33*Math.cos(bend);
 if(u===1)return [x,y];
 const anchor=anchors[index]||{x:(index-5)*.57,y:-.54,width:.47,height:1.28};
 // Slow on the long downstroke and round each end without stopping.
 // Different strides keep narrow letters from acting as metronomes.
 const rate=(naturalWalk[id]?.57:.96)*motion.pace;
 const angle=(time-.85)*rate+.77*Math.sin(2.42*index);
 const arc=Math.min(.205,.36*anchor.width);
 const lap=angle-.17*Math.sin(2*angle);
 const startX=anchor.x+(index%2?1:-1)*arc*(Math.cos(lap)-.27);
 const startY=anchor.y-Math.min(.51,.37*anchor.height)*Math.sin(lap);
 return [mix(startX,x,u),mix(startY,y,u)]
}
const heading=(from,to,amount)=>from+Math.atan2(Math.sin(to-from),Math.cos(to-from))*amount;
function roadPosition(i,progress,inward,vw,vh){
   const a=people[i],b=a.parent||a,rank=leads.indexOf(i);
   let A=b.direction,dx=b.x+Math.cos(A)*a.offset,dy=b.y+Math.sin(A)*a.offset;
   // Keep the outside walkers in the clear while the two packs cross.
   const radial=Math.max(Math.abs(dx)/3.83,Math.abs(dy)/2.01);
   const push=radial<1?1/Math.max(.001,radial):1;
   dx=dx*push*vw/sw;dy=dy*push*vh/sh;
   // The paint is diagonal. Draw the lower left and upper right groups
   // closer to the letters, keeping a clear band around the caption.
   const nx=dx/vw,ny=dy/vh;
   const nearPaint=smooth(-.035,.053,nx*ny);
   const shift=inward*(.19+.81*nearPaint)*(b.walk?.74:1);
   dx*=1-shift*.217;
   dy*=1-shift*(ny<0?.42:.49);
   dx+=Math.sin(PI*progress)*vw*.044*Math.sin(b.theta);
   if(rank>=0){
    const [rx,ry]=printedRoute(rank,clock,inward);
    const [aheadX,aheadY]=printedRoute(rank,clock+.02,inward);
    dx=rx*vw/sw;dy=ry*vh/sh;
    A=facing(aheadX-rx,aheadY-ry)
   }
   return [dx,dy,A]
}
// Printed floor plans. Draw once in a common design grid.
function placeArt(kind){
 const art=tex((c,w,h)=>{
  c.scale(w/1600,h/900);c.lineJoin='round';c.lineCap='round';
  function rect(x,y,a,b,r=3,fill='#649aff10',stroke='#a4cbee80',line=2){
    c.beginPath();c.roundRect(x-a/2,y-b/2,a,b,r);
    c.fillStyle=fill;c.fill();c.strokeStyle=stroke;c.lineWidth=line;c.stroke()
  }
  function disk(x,y,r,stroke,fill='transparent'){
    c.beginPath();c.arc(x,y,r,0,TAU);c.strokeStyle=stroke;c.lineWidth=2;c.fillStyle=fill;c.fill();c.stroke()
  }
  if(kind===1){
    // Sidelines, alternating mowing stripes and three tiers of stands.
    const chalk='#cbe9eaab';
    for(let i=0;i<3;i++)rect(800,450,1458-i*44,826-i*38,178-i*15,'transparent','#70a9ff75',3);
    rect(800,450,1180,620,1,'#279c8833',chalk,3);
    c.fillStyle='#72dfd00c';
    for(let i=0;i<12;i+=2)c.fillRect(210+i*1180/12,140,1180/12,620);
    c.fillStyle='#cbecff5a';c.fillRect(799,140,2,620);
    disk(800,450,92,'#cbe9ea59');disk(800,450,3, chalk);
    for(const sign of [-1,1]){
     rect(800+sign*506,450,168,325,1,'transparent',chalk);
     rect(800+sign*559,450,62,162,1,'transparent',chalk);
     rect(800+sign*605,450,30,99,1,'#748bac75',chalk);
     disk(800+sign*478,450,4,chalk, chalk)
    }
    for(let j=0;j<96;j++)for(const y of [62,81,819,838]){
      c.fillStyle=j%4?'#61a1fe83':'#c3d6ff6a';c.fillRect(232+j*11.85,y,6,7)
    }
  }
  if(kind<3&&window.sportInPaintGrain){
    c.globalCompositeOperation='destination-in';
    c.fillStyle=c.createPattern(window.sportInPaintGrain,'repeat');c.fillRect(0,0,1600,900)
  }
 },1600,900);
 return surface(art,1,1,-3,-5)
}
// Sample the same cubic curves used to print the 5 km approaches.
const resolution=300;
function sampleApproach(path,w,h){
 const shape=new T.Path();
 shape.moveTo(...path[0]);
 for(let j=1;j<path.length;j++)shape.bezierCurveTo(...path[j]);
 // Sample each original Bézier at common stations across the nine lanes.
 // The personal-best crop begins 1.55 page heights down the printed sheet.
 // Retain the entire last cubic, including the tight return at the bottom.
 return Array.from({length:resolution+1},(_,j)=>{
   const u=j/resolution;
   const p=u<.24?shape.curves[0].getPoint(.8+.2*u/.24):
     u<.7?shape.curves[1].getPoint((u-.24)/.46):
     shape.curves[2].getPoint((u-.7)/.3);
   return {x:p.x*1600/w,y:p.y*900/h}
 })
}
// Pairs of approaching rails become the left and right halves of the
// three seating tiers and sidelines. Their ends close at midfield.
const pitchPaths=Array.from({length:9},(_,i)=>{
 const right=i>4,layer=Math.min(i,8-i);
 const path=new T.Path();
 if(layer===4){
   path.moveTo(800,140);path.lineTo(800,760)
 }else{
   const width=layer===3?1180:1458-layer*44;
   const height=layer===3?620:826-layer*38;
   const r=layer===3?1:178-layer*15;
   const x=800+width/2,y=450-height/2;
   path.moveTo(800,y);path.lineTo(x-r,y);
   path.absarc(x-r,y+r,r,-PI/2,0,false);
   path.lineTo(x,900-y-r);path.absarc(x-r,900-y-r,r,0,PI/2,false);
   path.lineTo(800,900-y)
 }
 return path.getSpacedPoints(resolution).map(p=>({x:right?p.x:1600-p.x,y:p.y}))
});
const chalkMap=tex(()=>{},1600,900);
chalkMap.generateMipmaps=false;chalkMap.minFilter=T.LinearFilter;
const chalkPlane=surface(chalkMap,1,1,-2.99,-4);
let chalkKey='';
function transition(vw,vh,s,offset,fade){
 const unroll=clamp((s-2.7)/1.3);
 const stretch=1-(1-unroll)**3;
 const incoming=s<6;
 // At the landing both renderers share the exact same ground coordinates.
 // Switch representations once, without crossfading two sets of lines.
 track.visible=s<=2.7;
 bends.material.opacity=1;
 const reveal=smooth(5.18,5.86,s)*(1-smooth(12.04,13.68,s));
 stadium.visible=reveal>0;
 stadium.scale.set(vw,vh,1);stadium.material.opacity=reveal;
 const ink=incoming?(track.visible?0:1-smooth(5.47,5.86,s)):
   0;
 chalkPlane.visible=ink>.001;
 if(!chalkPlane.visible)return;
 chalkPlane.scale.set(vw,vh,1);chalkPlane.material.opacity=ink;
 const key=[W,H,s,offset].join('/');
 if(key===chalkKey)return;
 chalkKey=key;
 const c=chalkMap.image.getContext('2d');
 c.clearRect(0,0,1600,900);
 c.save();c.lineJoin='round';c.lineCap='round';
 pitchPaths.forEach((target,i)=>{
   const path=approach[i],outer=i===0||i===8;
   const layer=Math.min(i,8-i),sign=i<5?-1:1;
   const f=smooth(4,5.74,s);
   const from=1.55*900;
   const k=smooth(13.65+i*.062,16.52+i*.038,s);
   const tx=800-502*(1-fade),ty=450-103*fade;
   const width=i===4?2:3;
   const size=mix(Math.min(W/14,H/7.875)*1600/W,1600/14,unroll);
   c.lineWidth=mix((outer?.038:.022)*size,width,f);
   const tone=layer<3?[136,181,255]:[195,221,239];
   const alpha=mix(layer===4?.21:.43,layer===4?.27:.55,f);
   if(unroll<1){
     const paint=c.createLinearGradient(0,-from,0,path[resolution].y-from);
     const stop=(at,r,g,b,a)=>{
       const rgb=[r,g,b].map((v,n)=>Math.round(mix(v,tone[n],unroll)));
       paint.addColorStop(at,'rgba('+rgb.join(',')+','+mix(a,alpha,unroll)+')');
     };
     stop(0,133,154,191,outer?.17:.045);
     stop(.34,158,177,200,outer?.26:.067);
     stop(.67,116,152,212,outer?.29:.09);
     stop(.86,179,197,218,outer?.42:.19);
     stop(1,225,226,221,outer?.82:.61);
     c.strokeStyle=paint;c.globalAlpha=1;
   }else{
     c.strokeStyle=layer<3?'#88b5ff':'#c3ddef';
     c.globalAlpha=alpha;
   }
   c.beginPath();
   for(let j=0;j<=resolution;j++){
     const a=path[j],b=target[j];
     const t=k+.08*Math.sin(PI*k)*Math.sin(j/resolution*TAU+i);
     const u=j/resolution;
     const railX=800+sign*(696-54*layer-144*Math.pow(2*u-1,4));
     const railY=mix(-82,982,u);
     // Unroll the extra rail inside the evolving touchline before
     // drawing it across to halfway, never through the outer tiers.
     const boundary=pitchPaths[3][j];
     const endX=layer===4?mix(boundary.x,b.x,.15+.85*smooth(4.96,5.74,s)):b.x;
     const endY=layer===4?boundary.y:b.y;
     const x=mix(mix(mix(a.x,railX,unroll),endX,f),tx,t);
     const y=mix(mix(mix(a.y-from,railY,stretch),endY,f),ty,t);
     if(!j)c.moveTo(x,y);else c.lineTo(x,y)
   }
   // The outermost return has a one-pixel tail just inside the original
   // crop. Extend it along the same tangent until it clears the lower edge.
   if(unroll<.12&&path[resolution].y-from<900){
     const u=unroll/.12;
     const length=1+H*.045*u;
     const tailX=mix(path[resolution].x,800+sign*(552-54*layer),unroll);
     const tailY=mix(path[resolution].y-from,982,stretch);
     c.lineTo(tailX-length*ux*1600/W,tailY+length*uy*900/H);
   }
   c.stroke()
 });
 c.restore();
 const grain=window.sportInPaintGrain;
 if(grain){
  c.save();c.globalCompositeOperation='destination-in';
  // Register the original paint mask with the 1.55-height crop.
  const tileX=265*1600/W,tileY=265*900/H;
  const shift=-(1.55*900%tileY)*(1-unroll);
  c.translate(0,shift);
  c.scale(mix(tileX/grain.width,1,unroll),mix(tileY/grain.height,1,unroll));
  c.fillStyle=c.createPattern(grain,'repeat');
  c.fillRect(0,0,Math.max(1600,1600*grain.width/tileX),Math.max(900-shift,(900-shift)*grain.height/tileY));c.restore()
 }
 chalkMap.needsUpdate=true
}
// A wave of light runs around the stands, then the whole bowl answers.
const cheers=blobs(0x75baff,scene,n);
Object.assign(cheers.material,luminous);cheers.renderOrder=-2;cheers.material.opacity=.46;
const bowl={age:{value:0},beat:{value:0},together:{value:0}};
const stadiumLight=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
 uniforms:bowl,transparent:true,depthWrite:false,...luminous,
 vertexShader:`varying vec2 p;
 void main(){p=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 p;uniform float age,beat,together;
 void main(){
  vec2 q=abs(p);vec2 d=q-vec2(.342,.260);
  float r=length(max(d,0.))+min(max(d.x,d.y),0.)-.086;
  float angle=atan(p.y,p.x);
  float wave=pow(.5+.5*cos(angle-age*1.48),6.);
  float tiers=exp(-abs(r)*30.)+.37*exp(-abs(r+.024)*90.);
  float cells=.56+.44*pow(.5+.5*cos(angle*224.),5.);
  float pulse=.68+.32*cos(age*3.-r*14.);
  float a=beat*tiers*cells*(.16+.84*wave)+together*pulse*(.54*tiers+.22*exp(-abs(r)*7.));
  gl_FragColor=vec4(mix(vec3(.12,.42,1.),vec3(.75,.93,1.),wave),min(.91,a));
 }`
}));
stadiumLight.renderOrder=-3;scene.add(stadiumLight);
function standWave(angle,t,s){
 return Math.pow(.5+.5*Math.cos(angle-t*1.48),6)*(1-smooth(10.24,11.86,s))
    +smooth(10.24,11.86,s)*(.65+.35*Math.cos(t*3))
}
function stadiumFrame(t,s,vw,vh,offset,focus){
 transition(vw,vh,s,offset,focus);
 cheers.visible=s>8.35&&s<13.43;
 bowl.age.value=t;
 bowl.beat.value=smooth(6.23,7.77,s)*(1-smooth(10.37,12.15,s));
 bowl.together.value=smooth(10.28,11.82,s)*(1-smooth(12.26,13.72,s));
 stadiumLight.visible=s>6.23&&s<13.72;stadiumLight.scale.set(vw,vh,1);
}
const stadium=placeArt(1);
const blue=blobs(0x2984ff,scene,n);
const sole=tex(c=>{
 c.fillStyle='white';c.beginPath();c.ellipse(16,21,11,18,0,0,TAU);c.fill();
 c.beginPath();c.ellipse(16,51,8,10,0,0,TAU);c.fill()
},32,64);
const prints=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:sole,color:0x84d8ff,transparent:true,depthWrite:false}),n*9);
prints.frustumCulled=false;scene.add(prints);
for(const mesh of [prints,blue]){Object.assign(mesh.material,luminous);mesh.renderOrder=-2}
// Sample the cubic outlines of ../belonging/sportin-mark.svg on staggered rows.
const badge=(()=>{
 const outlines=["M155.297 47.8312C155.938 49.2677 155.626 49.7109 150.183 55.0829C147.579 57.6532 142.511 62.6569 138.92 66.2021C135.329 69.7474 129.746 75.2193 126.514 78.3627C123.281 81.5057 118.823 85.8567 116.607 88.0315C106.819 97.6379 104.218 100.179 99.3649 104.877C96.5287 107.622 93.4131 110.631 92.441 111.563C91.469 112.495 89.1124 114.793 87.2037 116.67C85.2951 118.547 83.3868 120.347 82.9633 120.669C80.9692 122.188 78.2204 122.838 75.8853 122.342C74.2387 121.992 72.9096 121.165 71.1589 119.4C69.5809 117.809 63.7293 111.716 61.1661 108.995C60.4606 108.247 59.0457 106.76 58.0214 105.692C52.7126 100.154 52.1769 99.5037 51.2742 97.4912C49.6343 93.8367 49.5699 88.5379 51.124 85.1966C51.911 83.5046 52.7081 82.3827 56.6665 77.3948C58.9242 74.5499 60.9882 71.9554 61.2537 71.6292C62.3985 70.2237 66.5265 64.9722 67.3568 63.8655C67.8553 63.2009 68.8435 61.9246 69.5525 61.0299C70.2616 60.1346 71.748 58.2176 72.8561 56.7692C76.7062 51.7368 77.4736 50.9108 79.7049 49.4005C81.93 47.8944 84.1706 46.9066 86.6342 46.3455C87.6414 46.116 91.2379 46.0818 120.234 46.0274C150.255 45.9703 152.759 45.9861 153.43 46.2349C154.287 46.5524 154.997 47.1599 155.297 47.8312Z", "M164.939 120.107C165.215 121.663 164.467 126.811 163.832 127.718C163.694 127.914 163.582 128.186 163.582 128.321C163.58 128.823 161.967 131.165 159.057 134.889C157.411 136.995 155.221 139.807 154.19 141.136C151.512 144.593 145.017 152.833 142.611 155.828C141.958 156.64 140.592 158.381 139.576 159.695C137.302 162.637 136 163.968 134.336 165.055C132.304 166.381 130.443 167.151 127.807 167.754C126.683 168.011 124.392 168.027 95.0134 167.98C64.8062 167.932 63.4033 167.917 62.8489 167.636C61.3454 166.872 61.143 164.974 62.4074 163.497C63.1677 162.61 82.266 143.398 112.27 113.338C127.579 98.0007 133.512 92.1568 134.188 91.7478C134.812 91.3704 135.569 91.0945 136.498 90.9043C138.207 90.5547 138.857 90.5482 140.089 90.8673C141.787 91.3072 142.519 91.8313 144.689 94.1611C145.804 95.3581 147.483 97.1392 148.421 98.1189C150.559 100.353 152.099 101.983 154.96 105.042C156.201 106.367 157.728 107.997 158.352 108.663C162.019 112.572 162.765 113.483 163.394 114.823C164.129 116.39 164.468 117.406 164.7 118.737C164.792 119.269 164.899 119.885 164.939 120.107Z"].map(d=>{
   const values=d.match(/[-.0-9]+/g).map(Number),points=[];
   let [x,y]=values;
   for(let j=2;j<values.length;j+=6){
     const [a,b,c,e,p,q]=values.slice(j,j+6);
     for(let l=0;l<12;l++){
       const u=l/12,v=1-u;
       points.push([v*v*v*x+3*v*v*u*a+3*v*u*u*c+u*u*u*p,v*v*v*y+3*v*v*u*b+3*v*u*u*e+u*u*u*q])
     }
     x=p;y=q
   }
   return points
 });
 const points=[];
 for(let j=0;j<93;j++){
   const y=46+j*1.32;
   for(const path of outlines){
     const cuts=[];
     path.forEach(([x0,y0],k)=>{
       const [x1,y1]=path[(k+1)%path.length];
       if((y0>y)!==(y1>y))cuts.push(x0+(x1-x0)*(y-y0)/(y1-y0))
     });
     cuts.sort((a,b)=>a-b);
     for(let k=0;k<cuts.length;k+=2){
       for(let x=cuts[k]+.45+.7*(j%2);x<cuts[k+1];x+=1.46)points.push([(x-107.5)/122,(107-y)/122])
     }
   }
 }
 // Distribute identities over both strokes without consuming the animation seed.
 return Array.from({length:capacity},(_,j)=>points[Math.floor((j*487%capacity)*points.length/capacity)])
})();
// The same three ribbons carry the competitors, scoreboard and calendar.
function season(k,u,z){
 const {vw,vh,s,t}=z;
 // Keep a full period across each UV seam. Paired loops share rails
 // and alternate their walkers once the six groups combine.
 const angle=TAU*u;
 const a=Math.sin(angle),b=Math.cos(angle);
 k=Math.floor(k/2);
 const unlock=smooth(58.22,61.97,s);
 const year=smooth(62.23,65.94,s);
 const bend=1/Math.pow(a**12+b**12,1/12);
 const x=vw*(.40+.021*k)*a*bend;
 const y=vh*((.36+.023*k)*b*bend-.027);
 const radius=mix(.315+.034*k,.31+.029*k,year);
 const rx=mix(vh*radius,Math.min(vw*.366,vh*.62)+vh*.024*k,year);
 const ry=vh*radius;
 const orbitX=rx*a,orbitY=ry*b-vh*.043*(1-year);
 if(s>66)return ticketOrbit(a,b,k,vw,vh,s);
 return [mix(x,orbitX,unlock),mix(y,orbitY,unlock)]
}
// The calendar travels with its walkers. New arrivals start in the
// three calendar lanes and peel away into the ticket on their own beat.
function ticketOrbit(a,b,k,vw,vh,s){
 const glide=smooth(66,98,s);
 const rx=Math.min(vw*.366,vh*.62)+vh*.024*k;
 const ry=vh*(.31+.029*k);
 const span=Math.min(vw*.416,vh*.669);
 const x=a*mix(rx,span*(.46+.025*k),glide);
 const y=b*mix(ry,span*(.226+.024*k),glide);
 return [vw*.23*glide+x-.29*glide*y,y+.29*glide*x]
}
function arrival(i,s){
 const a=stands[i];
 const wave=.45*a.stagger+.55*a.speed;
 return smooth(69+8*wave,94+8*wave,s)
}
// Negative space is unoccupied ground. Each silhouette is a set of
// destinations for the same people, with no additional image layer.
let formations;
function mapFormations(){
 const sq=x=>x*x;
 function box(x,y,w,h,r){
   const u=Math.max(0,Math.abs(x)-w+r),v=Math.max(0,Math.abs(y)-h+r);
   return u*u+v*v<=r*r
 }
 function ticket(X,Y){
   const x=.956*X+.294*Y,y=.956*Y-.294*X;
   if(!box(x,y,.457,.252,.047)||sq(Math.abs(x)-.46)+y*y<.084**2)return false;
   if(Math.abs(x-.197)<.022&&Math.abs(y-.098*Math.round(y/.098))<.032)return false;
   const a=x+.123,b=y+.012;
   const angle=mod(Math.atan2(a,b)+PI/5,TAU/5)-PI/5;
   return Math.hypot(a,b)*(.68*Math.cos(angle)+.99*Math.abs(Math.sin(angle)))>.119
 }
 function barbell(X,Y){
   const x=Math.abs(.878*X+.479*Y),y=.878*Y-.479*X;
   return box(x,y,.206,.054,.013)||box(x-.248,y,.067,.276,.034)||
     box(x-.419,y,.055,.192,.032)||box(x-.484,y,.033,.066,.015)
 }
 function heart(x,y){
   const a=x/.409,b=(y+.033+.048*Math.exp(-x*x*119))/.394;
   return (a*a+b*b-1)**3<a*a*b*b*b
 }
 function group(X,y){
   const x=Math.abs(X),side=x-.308;
   if(x*x+sq(y-.217)<.126**2||side*side+sq(y-.146)<.096**2)return true;
   const lobe=sq(x/.232)+sq((y+.22)/.252);
   if(y<-.307)return false;
   if(y<=-.22?x<.232:lobe<=1)return box(x,y+.094,.232,.213,.045);
   return x>.165&&y>-.254&&sq(side/.194)+sq((y+.205)/.207)<1&&
     (y<-.22?x>.268:sq(x/.272)+sq((y+.22)/.292)>1)
 }
 function gift(X,y){
   const x=Math.abs(X);
   if(box(x-.248,y+.259,.158,.152,.028)||box(x-.274,y+.001,.183,.068,.018)||box(x,y+.159,.051,.247,.012))return true;
   const a=x-.16,b=y-.231;
   const bow=sq((a*.805+b*.594)/.202)+sq((b*.805-a*.594)/.123);
   return y>.101&&((bow<1&&bow>.191)||box(x,y-.152,.076,.057,.032))
 }
 function globe(x,y){
   const r=x*x+y*y;
   if(r>.464**2)return false;
   const meridian=sq(x/.211)+sq(y/.44);
   return r>.409**2||Math.abs(y)<.025||Math.abs(Math.abs(y)-.234)<.024||
     Math.abs(meridian-1)<.25
 }
 // Staggered rows give an even density with no random holes. Adapt the
 // pitch to each shape before assigning exactly one destination per actor.
 function fill(inside){
   let best=[],step=.011;
   for(let pass=0;pass<6;pass++){
     const points=[];
     const count=Math.ceil(.53/step);
     for(let j=-count;j<=count;j++)for(let k=-count;k<=count;k++){
       const x=(k+.5*(j&1))*step,y=j*step*.907;
       if(inside(x,y))points.push([x,y])
     }
     if(points.length>=capacity&&(!best.length||points.length<best.length))best=points;
     if(best.length&&best.length<capacity+10)break;
     step*=Math.sqrt(points.length/(capacity+7))
   }
   return Array.from({length:capacity},(_,j)=>best[Math.floor((j+.5)*best.length/capacity)])
 }
 // Split both sets at the same medians. Neighbours move together and
 // return to their exact original place in the SportIn mark.
 function assign(mask){
   const out=[];
   function partition(ids,points,axis){
     if(ids.length===1){out[ids[0]]=points[0];return}
     ids.sort((a,b)=>badge[a][axis]-badge[b][axis]);
     points.sort((a,b)=>a[axis]-b[axis]);
     const mid=ids.length>>1;
     partition(ids.slice(0,mid),points.slice(0,mid),1-axis);
     partition(ids.slice(mid),points.slice(mid),1-axis)
   }
   partition(badge.map((_,i)=>i),fill(mask),0);
   return out
 }
 return [badge,...[ticket,barbell,heart,group,gift,globe].map(assign),badge]
}
function symbol(i,t,vw,vh,s){
 formations??=mapFormations();
 const a=stands[i];
 const stage=Math.max(0,Math.min(6,(s-103)/4));
 const k=Math.min(6,1+Math.floor(stage)),p=stage-k+1;
 const P=formations[k][i],Q=formations[k+1][i];
 const radius=Math.min(1,Math.hypot(P[0],P[1])*1.63);
 const side=k===2?-1:1;
 const sweep=.32*radius+.42*(.5-side*P[0])+.26*a.stagger;
 const opening=k===1||k===5;
 let u=smooth((opening?.23:.014)+.225*sweep,.824+.166*sweep,p);
 let x=P[0],y=P[1];
 // Pull the short end off the ticket along its perforation, then lift
 // the bow and lid clear of the gift before the globe expands.
 if(k===1){
   const stub=.956*x+.294*y>.197;
   const crack=smooth(.006,.286,p)*(1-smooth(.34,.79,p));
   x+=crack*(stub?.105:-.029);y+=crack*(stub?.042:-.014);
   if(stub){x+=.165*P[1]*crack;y-=.165*(P[0]-.2)*crack}
 }
 if(k===5){
   const lid=y>-.089;
   const lift=smooth(.002,.314,p)*(1-smooth(.33,.86,p));
   x+=lift*(lid?-.061-.14*y:.012);
   y+=lift*(lid?.097-.12*x:-.045)
 }
 if(k===4){
   // The three silhouettes walk out of the heart in successive files.
   u=smooth(.035+.183*sweep,.82+.16*sweep,p)
 }
 const curl=Math.sin(PI*u);
 const across=k===2||k===4;
 const bend=across?.16*curl*(P[1]+Q[1]):.088*curl*(k%2?1:-1);
 let px=mix(x,Q[0],u)-(Q[1]-P[1])*bend;
 let py=mix(y,Q[1],u)+(Q[0]-P[0])*bend;
 if(k===2){
   const split=smooth(.025,.36,p)*(1-smooth(.50,.96,p));
   px+=(Q[0]<0?-1:1)*.123*split;
   py+=.054*split
 }
 if(k===3){
   const trailing=smooth(.152,.255,Math.abs(Q[0]));
   const step=smooth(.04,.31,p)*(1-smooth(.38,.93,p));
   px+=Math.sign(Q[0])*.118*step*trailing;
   py-=.067*step*trailing
 }
 const beat=smooth(109.49,110.85,s)*(1-smooth(111.14,112.51,s));
 const rhythm=mod(t,1.42);
 const pulse=1+.009*Math.sin(t*1.67)+beat*(.047*Math.exp(-((rhythm-.32)**2)/.011)+.024*Math.exp(-((rhythm-.625)**2)/.021));
 const cx=j=>j>=6?0:j===3||j===4?-.23:.23;
 const cy=j=>j===6?-.06:j===7?.135:0;
 const width=j=>j===6?.711*vh:j===7?.552*vh:Math.min(vw*.416,vh*.669);
 const span=mix(width(k),width(k+1),u);
 const idle=1-.46*(k===6?u:0);
 let X=vw*mix(cx(k),cx(k+1),u)+(px*pulse+.0042*idle*Math.cos(a.theta+t*2))*span;
 let Y=vh*mix(cy(k),cy(k+1),u)+(py*pulse+.005*idle*Math.sin(a.theta+t*2))*span;
 if(k===6){
   // A brief, deterministic release. Aim back at the true logo coordinates.
   const burst=smooth(.008,.354,p)*(1-smooth(.384,.932,p));
   const theta=a.theta+.34*u;
   X+=burst*vh*.269*a.r*Math.sin(theta);
   Y+=burst*vh*.141*a.r*Math.cos(theta)
 }
 return {x:X,y:Y,size:span*(.021+.006*a.speed)}
}
// Reuse the same atlas and individual shadows inside the official silhouette.
function brand(t,s,vw,vh,i){
 const a=stands[i],to=symbol(i,t,vw,vh,s);
 const come=arrival(i,s);
 const angle=a.theta+.21*t;
 if(come===1)return {dx:to.x,dy:to.y,alpha:1,angle,size:to.size};
 const dest=formations[1][i];
 const way=Math.atan2(dest[0],dest[1]*1.6)+.16*Math.sin(.63*t+a.theta)+.47*(1-come);
 const [x,y]=ticketOrbit(Math.sin(way),Math.cos(way),i%3,vw,vh,s);
 const dx=mix(x,to.x,come),dy=mix(y,to.y,come);
 const alpha=smooth(70+16*a.stagger,82+15*a.stagger,s);
 return {dx,dy,alpha,angle,size:to.size}
}


// The calendar lanes continue beneath the crowd. Sample the painted routes
// once, then reuse their strip buffers for motion in either scroll direction.
function makeFinishCourse(){
 const steps=192,tracks=3,leaders=24,history=9;
 const count=tracks*(steps+1)+leaders*(history+1);
 const geometry=new T.BufferGeometry(),indices=[];
 const xyz=new T.BufferAttribute(new Float32Array(count*6),3).setUsage(T.DynamicDrawUsage);
 const uv=new T.BufferAttribute(new Float32Array(count*4),2);
 const lane=new T.BufferAttribute(new Float32Array(count*2),1);
 let start=0;
 for(let h=0;h<tracks+leaders;h++){
   const n=h<tracks?steps:history;
   for(let j=0;j<=n;j++){
     const a=2*(start+j);
     uv.setXY(a,j/n,-1);uv.setXY(a+1,j/n,1);
     lane.setX(a,h);lane.setX(a+1,h);
     if(j<n)indices.push(a,a+1,a+2,a+2,a+1,a+3)
   }
   start+=n+1
 }
 geometry.setIndex(indices);geometry.setAttribute('position',xyz);
 geometry.setAttribute('uv',uv);geometry.setAttribute('lane',lane);
 const u={age:{value:0},at:{value:0},strength:{value:0},flow:{value:0}};
 const mat=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,uniforms:u,
 vertexShader:`
  attribute float lane;
  varying vec3 v;
  void main(){v=vec3(uv,lane);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
 `,
 fragmentShader:`
  varying vec3 v;
  uniform float age,at,strength,flow;
  void main(){
   float a=abs(v.y);
   float edge=1.-smoothstep(.48,1.,a);
   vec3 azure=vec3(.22,.62,1.);
   vec3 gold=vec3(1.,.75,.34);
   float warm=(1.-smoothstep(66.,78.,at))+(smoothstep(113.,119.,at)-smoothstep(119.,122.,at));
   vec3 dye=mix(azure,gold,warm);
   if(v.z>2.5){
    float fade=(1.-v.x)*(1.-v.x);
    gl_FragColor=vec4(mix(dye,vec3(.86,.95,1.),.45),edge*fade*flow);
    return;
   }
   float x=v.x;
   float dir=v.z==1.?-1.:1.;
   float pass=fract(x*2.-age*.23*dir-at*.063+v.z*.24);
   float pace=smoothstep(.57,.98,pass)*(1.-smoothstep(.97,1.,pass));
   float ticks=smoothstep(.85,.96,fract(x*64.+.5));
   float dash=smoothstep(.42,.55,fract(x*24.+.24));
   // The lane opens at the same two places as the ticket perforation.
   float notch=abs(abs(x-.25)-.153);
   float tear=smoothstep(103.,103.75,at)*(1.-smoothstep(104.4,105.5,at));
   float detail=mix(.33+.32*dash,.72,step(1.5,v.z));
   float pigment=detail+.55*pace+.35*ticks;
   float wear=fract(52.982*fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.00584))));
   gl_FragColor=vec4(mix(dye,vec3(.88,.96,1.),pace*.72),edge*strength*pigment*(.72+.28*wear)*mix(1.,smoothstep(.013,.029,notch),tear));
  }`
 });
 mat.forceSinglePass=true;
 const mesh=new T.Mesh(geometry,mat);
 mesh.frustumCulled=false;mesh.renderOrder=-2;mesh.visible=false;scene.add(mesh);
 const rotate=(x,y,c,d)=>[x*c-y*d,y*c+x*d];
 // Closed routes share a clockwise winding. All coordinates use the
 // same centres and spans as symbol(), including the perforated stub.
 function shape(stage,lane,angle){
   const x=Math.sin(angle),y=Math.cos(angle),side=lane-1;
   const box=1/Math.pow(x**12+y**12,1/12);
   if(stage===1){
     const X=x*box*(.502+.021*side),Y=y*box*(.288+.021*side);
     const notch=Math.sqrt(Math.max(0,.075**2-Y*Y));
     return rotate(X-Math.sign(X)*notch,Y,.956,.294)
   }
   if(stage===2){
     const X=.332*side+x*box*(side?.226:.245);
     const Y=y*box*(side?.324:.096);
     return rotate(X,Y,.878,.479)
   }
   if(stage===3){
     // Intersect a radial ray with the same cubic used by the heart mask.
     let lo=0,hi=.8;
     for(let j=0;j<14;j++){
       const r=(lo+hi)/2,a=x*r/.409,b=(y*r+.033+.048*Math.exp(-119*(x*r)**2))/.394;
       if((a*a+b*b-1)**3<a*a*b*b*b)lo=r;else hi=r
     }
     return [(lo+.052+.019*side)*x,(lo+.052+.019*side)*y]
   }
   if(stage===4){
     return [side*.327+x*(side?.215:.288),y*(side?.302:.389)+.015]
   }
   if(stage===5){
     if(!side)return [.498*x*box,.295*y*box-.16];
     const [a,b]=rotate(x*.267,y*.157,.805,side*.594);
     return [side*.165+a,.232+b]
   }
   if(stage===6)return [x*(side===-1?.255:.503),y*(side===1?.26:.503)];
   return [x*.38,y*.38]
 }
 const guides=Array.from({length:tracks},(_,l)=>Array.from({length:8},(_,stage)=>
   Array.from({length:steps+1},(_,j)=>shape(stage,l,TAU*j/steps))));
 const coords=new Float32Array((steps+1)*2);
 function strip(offset,N,width){
   for(let j=0;j<=N;j++){
     const p=2*Math.max(j-1,0),q=2*Math.min(j+1,N);
     const dx=coords[q]-coords[p],dy=coords[q+1]-coords[p+1];
     const k=width/Math.max(.00001,Math.hypot(dx,dy));
     const x=coords[2*j],y=coords[2*j+1],i=2*(offset+j);
     xyz.setXYZ(i,x+dy*k,y-dx*k,0);xyz.setXYZ(i+1,x-dy*k,y+dx*k,0)
   }
 }
 let previous=-1,previousW=0,previousH=0,previousTime=-1;
 function paint(t,s,vw,vh){
   mesh.visible=s>62&&s<126.95;
   if(!mesh.visible){previous=-1;return}
   const age=t-previousTime,ds=previous<0?0:s-previous;
   const stage=Math.min(6,Math.max(1,1+Math.floor((s-103)/4)));
   const p=clamp((s-103)/4-stage+1);
   const span=Math.min(vw*.416,vh*.669);
   const size=k=>k===6?.711*vh:k===7?.552*vh:span;
   const center=k=>k>=6?0:k===3||k===4?-.23:.23;
   const height=k=>k===6?-.06:k===7?.135:0;
   const tear=smooth(.006,.286,p)*(1-smooth(.34,.79,p));
   const lift=smooth(.002,.314,p)*(1-smooth(.33,.86,p));
   const converge=smooth(123,126.7,s);
   u.age.value=t;u.at.value=s;
   u.strength.value=smooth(62,70,s)*(.82-.25*Math.sin(PI*p))*(1-converge);
   const moving=age>0&&age<.2&&Math.abs(ds)<3&&s>=98;
   u.flow.value=moving?.65*smooth(.1,2.4,Math.abs(ds)/age)*(1-smooth(126,126.95,s)):0;
   if(s===previous&&vw===previousW&&vh===previousH&&previousTime>=0){
     if(geometry.drawRange.count!==tracks*steps*6)geometry.setDrawRange(0,tracks*steps*6);
     previousTime=t;return
   }
   const pixel=vh/H,z={vw,vh,s,t};
   for(let l=0;l<tracks;l++){
     const path=guides[l][stage],target=guides[l][stage+1];
     const arrival=smooth(73+l*2,96+l*2,s);
     const delay=stage===1||stage===5?.23:.014;
     const b=smooth(delay+.09*l,.8+.084*l,p);
     const w=mix(size(stage),size(stage+1),b);
     const cx=vw*mix(center(stage),center(stage+1),b);
     const cy=vh*mix(height(stage),height(stage+1),b);
     for(let j=0;j<=steps;j++){
       let [x,y]=path[j];
       if(stage===1){
         const stub=smooth(.17,.22,.956*x+.294*y);
         x+=tear*(.134*stub-.029);y+=tear*(.056*stub-.014)
       }else if(stage===2){
         x+=(l-1)*.123*smooth(.025,.36,p)*(1-smooth(.50,.96,p))
       }else if(stage===5){
         x+=lift*(l===1?.012:-.061-.14*y);y+=lift*(l===1?-.045:.097-.12*x)
       }
       let X=cx+w*mix(x,target[j][0],b),Y=cy+w*mix(y,target[j][1],b);
       if(arrival<1){
         const [rx,ry]=season(2*l,j/steps,z);
         X=mix(rx,X,arrival);Y=mix(ry,Y,arrival)
       }
       coords[2*j]=X;coords[2*j+1]=Y
     }
     strip(l*(steps+1),steps,Math.max(1.52*pixel,.013))
   }
   let elements=tracks*steps*6;
   if(u.flow.value>.002){
     // Sample behind selected real walkers, never a saved frame queue.
     // Reversing immediately reverses the stroke. Seeking clears it.
     const reach=Math.sign(ds)*Math.min(.94,Math.abs(ds)*.13/age);
     for(let h=0;h<leaders;h++){
       const i=n+(h*131)%(capacity-n);
       for(let j=0;j<=history;j++){
         const pt=brand(t-.12*j/history,s-reach*j/history,vw,vh,i);
         coords[2*j]=pt.dx;coords[2*j+1]=pt.dy
       }
       strip(tracks*(steps+1)+h*(history+1),history,1.32*pixel)
     }
     elements+=6*leaders*history
   }
   geometry.setDrawRange(0,elements);xyz.needsUpdate=true;
   previous=s;previousTime=t;previousW=vw;previousH=vh
 }
 return paint
}
let finishCourse;

// Route one perimeter, clockwise, into the six medal courses.
const levels=makeLevels();
function makeLevels(){
 const root=new T.Group();scene.add(root);
 const order=[amber,white,...people.map((_,i)=>i).filter(i=>i!==amber&&i!==white)];
 const counts=[15,14,14,14,14,14],offsets=[0,15,29,43,57,71];
 const tiers=[0,1,2,5,4,3];
 const hues=tiers.map(i=>[[255,179,131],[202,229,255],[255,219,104],[116,237,221],[142,182,255],[214,155,255]][i].map(v=>v/255));
 const centers=tiers.map(i=>[.23+.27*(i%3),i<3?.34:.73]);
 const paths=[];
 const segments=192;
 function loop(){
  // A pair of vertices across the same strip at each route sample.
  // The triplet shares endpoints until the final three loops close.
  const u={arc:{value:vec()},segment:{value:paths.length},tone:{value:vec()},opacity:{value:0},fill:{value:0},age:{value:0},spark:{value:0},metal:{value:0},size:{value:1},sideWeight:{value:paths.length%2?1:-1},origin:{value:0},future:{value:0},year:{value:0},burst:{value:0}};
  const geo=new T.BufferGeometry(),indices=[];
  const xyz=new T.BufferAttribute(new Float32Array((segments+1)*6),3).setUsage(T.DynamicDrawUsage);
  const st=new T.BufferAttribute(new Float32Array((segments+1)*4),2);
  for(let i=0;i<=segments;i++){
    const j=i*2;
    st.setXY(j,i/segments,-.48);st.setXY(j+1,i/segments,.48);
    if(i<segments)indices.push(j,j+1,j+2,j+2,j+1,j+3)
  }
  geo.setAttribute('position',xyz);geo.setAttribute('uv',st);geo.setIndex(indices);
  const mesh=new T.Mesh(geo,new T.ShaderMaterial({
   transparent:true,depthWrite:false,side:T.DoubleSide,...luminous,uniforms:u,
   vertexShader:`
    varying vec2 route;
    void main(){route=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
   `,
   fragmentShader:`
    varying vec2 route;uniform vec3 tone,arc;uniform float segment;uniform float opacity,fill,age,spark,metal,size,origin,sideWeight,future,year,burst;
    float stroke(float d,float w){return 1.-smoothstep(w,w+fwidth(d),abs(d));}
    void main(){
     float d=route.y;
     float turn=fract(route.x+origin);
     float trail=.5+.5*cos((turn*3.-age*.23)*6.2831853);
     float reach=1.-smoothstep(fill,fill+.007,turn);
     float bright=.24+.54*reach+.18*pow(trail,8.);
     float edge=stroke(abs(d)-.167,.0045);
     float tick=stroke(fract(turn*64.+.5)-.5,.015)*smoothstep(.107,.119,abs(d));
     float core=exp(-abs(d)*11.);
     float rails=.43*edge+.33*tick+.65*stroke(d,.009)+.35*core;
     vec2 local=vec2(sin(turn*6.2831853),cos(turn*6.2831853))*(size+d);
     float gate=stroke(local.x,.019)*step(.2*size,local.y);
     float line=(rails*bright+gate*.83)*(1.-smoothstep(.175,.20,abs(d)));
     float echo=length(local-vec2(0.,size));
     float flash=spark*exp(-echo*3.1);
     float glow=.165*exp(-abs(d)*7.)*(1.-smoothstep(.3,.48,abs(d)));
     float head=pow(.5+.5*cos((route.x-age*.145)*6.2831853),64.)+pow(.5+.5*cos((route.x+age*.145)*6.2831853),64.);
     float path=.68*stroke(d,.006)+.50*exp(-abs(d)*25.)+.13*exp(-abs(d)*10.)+head*.74*exp(-abs(d)*13.);
     vec3 blue=vec3(.16,.60,1.)+head*vec3(.26,.26,.12);
     float days=abs(fract(turn*365.+.5)-.5);
     float month=abs(fract(turn*12.+.5)-.5);
     float ticks=year*(1.-smoothstep(.043,.16,days))*smoothstep(.024,.043,d)*(1.-smoothstep(.099,.119,d));
     float big=year*(1.-smoothstep(.003,.01,month))*smoothstep(.012,.036,d)*(1.-smoothstep(.16,.18,d));
     float launch=burst*exp(-abs(d)*6.)*(.44+.36*trail);
     path+=ticks*.75+big+.77*launch;
     vec3 col=mix(mix(blue,tone*(1.+head*.68)+vec3(.37*launch),future),tone+vec3(.29)*gate+vec3(flash*.48),metal);
     float flank=smoothstep(-.13,.13,sideWeight*sin(turn*6.2831853));
     // One thin stroke shared by all six strips before the routes split.
     if(arc.z<1.){
       float f=(segment+route.x)/6.;
       float side=fract(f+.25)-.5;
       float margin=min(side+arc.x,arc.y-side);
       float mask=mix(smoothstep(-.001,.001,margin),1.,smoothstep(.495,.5,arc.x));
       float gleam=exp(-abs(margin)*185.)*(1.-smoothstep(.45,.5,arc.x));
       float pearl=pow(.5+.5*cos((f-age*.064)*6.2831853),390.);
       float fine=.71*stroke(d,.0024)+.065*exp(-abs(d)*38.)+(.32*gleam+.14*pearl)*exp(-abs(d)*47.);
       col=mix(vec3(.16,.57,1.)+gleam*vec3(.39,.28,.05),col,arc.z);
       path=mix(fine*mask,path,arc.z);
     }
     gl_FragColor=vec4(col,clamp(mix(path,line+glow+flash,metal),0.,1.)*opacity*mix(1.,flank,future));
    }`
  }));
  mesh.material.forceSinglePass=true;mesh.frustumCulled=false;
  mesh.renderOrder=-3;root.add(mesh);paths.push({u,mesh,xyz});
 }
 for(let i=0;i<6;i++)loop();
 const state=people.map((_,i)=>{
   const rank=order.indexOf(i),k=offsets.findLastIndex(offset=>rank>=offset);
   return {rank,k,j:rank-offsets[k],phase:0}
 });
 let small=1,lapAngle=0;
 const lobes=[];
 // A rounded course first draws three inward notches. Each arc grows
 // around one medal, touches both neighbours, then loses its neck.
 function point(k,u){
   const z=lobes[k],angle=z.base+u*TAU;
   const ex=Math.sin(angle),ey=Math.cos(angle);
   const cx=z.cx+small*ex,cy=z.cy+small*ey;
   if(z.s>49.72){
     const f=smooth(49.72,53.97,z.s);
     const [a,b]=season(k,u+z.base/TAU,z);
     return [mix(cx,a,f),mix(cy,b,f)]
   }
   if(z.open===1)return [cx,cy];
   const slot=k+u;
   const rad=slot*TAU/6-PI/2;
   const a=Math.sin(rad),b=Math.cos(rad);
   const k4=Math.pow(a**4+b**4,-.25);
   const notch=Math.pow(.5+.5*Math.cos(TAU*u),4);
   const taper=1-z.bend*notch;
   const x0=z.vw*a*k4*(.337+.011*Math.sin(rad*3+z.t*.57))*taper;
   const y0=z.vh*b*k4*(.312+.014*Math.cos(rad*4+z.t*.51))*taper;
   if(z.s<28.48){
     const f=(k+u)/6,stretch=(f-.118)/.264;
     const a=pairPoint(z.s,z.t,z.vw,z.vh,amber),b=pairPoint(z.s,z.t,z.vw,z.vh,white);
     const arch=smooth(25.71,28.48,z.s);
     return [mix(mix(a.x,b.x,stretch),x0,arch),mix(a.y,y0,arch)]
   }
   // Pull only the inner edge toward the common meeting point.
   const neck=(1-z.open)*notch;
   return [mix(x0,cx-z.nx*neck,z.close),mix(y0,cy-z.ny*neck,z.close)]
 }
 function configure(t,s,vw,vh,elapsed){
  small=Math.min(vw*.115,vh*.152);
  root.visible=s>23.88&&s<102;
  if(!root.visible)return;
  // Freeze phase through the open-arc region. On reverse, the same
  // angular offset unwinds to the original seats before separation.
  if(s>=42.5&&elapsed>0)lapAngle=mod(lapAngle+.16*Math.min(.1,elapsed)/small*(1-.58*smooth(50,54,s)),TAU);
  paths.forEach(({mesh,u,xyz},k)=>{
   const [x,y]=centers[k],cx=vw*(x-.5),cy=vh*(.5-y);
   const origin=Math.atan2(-cx,-cy);
   const base=origin;
   const z=lobes[k]={base,cx,cy,vw,vh,t,s,
    nx:cx+small*Math.sin(base),ny:cy+small*Math.cos(base),
    bend:.112*smooth(34.15,38,s),
    close:smooth(37.96,40.44,s),open:smooth(40.44,41.58,s)};
   u.size.value=small;u.origin.value=base/TAU;
   const grow=.368*smooth(27.5,33.52,s);
   u.arc.value.set(.132+grow,-.132+.264*smooth(23.88,26.26,s)+grow,smooth(35.11,37.91,s));
   u.opacity.value=smooth(23.88,24.31,s)*(1-smooth(68,91,s))*(1-.25*smooth(58.25,61.99,s)*(1-smooth(62.1,65.94,s)));
   u.metal.value=smooth(39.66,42.5,s)*(1-smooth(49.72,53.16,s));
   u.future.value=smooth(49.72,53.16,s);
   u.year.value=k>=4?smooth(62.23,65.94,s):0;
   u.burst.value=smooth(59.15,61.74,s)*(1-smooth(62.3,64.7,s));
   u.age.value=t;u.tone.value.set(...hues[k]);
   if(s>49.72){
     const side=[[.19,.38,.96],[1,.25,.35],[.28,.8,.97],[1,.96,.71],[.19,.38,.96],[1,.25,.35]][k];
     const tone=side.map((z,j)=>mix(z,[.25,.67,1][j],smooth(54.21,57.96,s)));
     const reward=smooth(58.34,61.97,s)*(1-smooth(62.38,65.77,s));
     u.tone.value.set(...tone.map((v,j)=>mix(hues[k][j],mix(v,[1,.72,.24][j],reward),u.future.value)))
   }
   const finish=44+tiers[k];
   u.fill.value=smooth(42,finish,s);
   u.spark.value=smooth(finish-.15,finish,s)*(1-smooth(finish+.03,finish+.68,s))
  });
 }
 function paint(t,s,vw,vh){
   if(!root.visible)return;
   for(let k=0;k<6;k++){
     const {xyz}=paths[k];
     let prev;
     const sample=u=>point(k,u);
     prev=sample(-1/segments);
     let p=sample(0);
     for(let j=0;j<=segments;j++){
       const next=sample((j+1)/segments);
       const dx=next[0]-prev[0],dy=next[1]-prev[1];
       const norm=.48/Math.max(.0001,Math.hypot(dx,dy));
       xyz.setXYZ(j*2,p[0]+dy*norm,p[1]-dx*norm,0);
       xyz.setXYZ(j*2+1,p[0]-dy*norm,p[1]+dx*norm,0);
       prev=p;p=next
     }
     xyz.needsUpdate=true;
   }
 }
 function person(i,t,s,vw,vh,x,y){
   const {k,j}=state[i],friend=i===white;
   const join=smooth(34.15,37.91,s);
   const lift=smooth(40.44,42.48,s);
   const u=(j+.5+.39*Math.sin(.94*t+k*.65))/counts[k];
   if(s>=102)return {x,y,join:1,angle:0,lift:0};
   const [ax,ay]=point(k,u);
   const z=lobes[k];
   // In circle coordinates the first person is near the top arch.
   const drift=lapAngle+(s-(44+tiers[k]))*.218/small;
   const merged=smooth(49.72,53.97,s);
   const paired=2*Math.floor(k/2),total=counts[paired]+counts[paired+1];
   const lap=lapAngle+(Math.min(s,66)+.14*Math.max(0,s-66)-(44+tiers[paired]))*.218/small;
   const final=mix(TAU*j/counts[k]+drift,TAU*(j*2+k%2)/total+lap,merged);
   const startAngle=z.base+TAU*u;
   const offset=mod(lapAngle+(42.48-(44+tiers[k]))*.218/small-z.base+PI,TAU)-PI;
   const delta=TAU*j/counts[k]+z.base+offset+(s-42.48)*.218/small;
   const angle=lift===1?final:mix(startAngle,delta,lift);
   const extra=friend?smooth(42.74,43.94,s)*(1-smooth(44.06,45.15,s)):0;
   const walk=angle-extra*TAU/32;
   const bx=z.cx+(small+.19*extra)*Math.sin(walk);
   const by=z.cy+(small+.19*extra)*Math.cos(walk);
   let X=ax,Y=ay;
   if(s>40.44){
     const u2=mod((angle-z.base)/TAU,1);
     [X,Y]=z.open===1&&s<=49.72?[bx,by]:point(k,u2)
   }
   return {x:mix(x,X,join),y:mix(y,Y,join),join,angle:angle+PI/2,lift}
 }
 // The same strip coordinates determine both the path and each step.
 function gather(i,t,s){
   const {k,j,rank}=state[i],paired=rank<2;
   const dest=(k+(j+.5+.39*Math.sin(.94*t+k*.65))/counts[k])/6;
   const seat=mod(dest+.25-1/90,1);
   const shift=smooth(29.46,37.91,s);
   let fraction=mod(seat-(.25-1/90)*shift,1);
   if(paired){
     fraction=mix(rank===0?.118:.382,fraction,smooth(26.47,29.43,s))
   }
   const dist=Math.abs(mod(fraction+.25,1)-.5);
   const grow=.132+.368*smooth(27.5,33.52,s);
   const jitter=.31*(.5+.5*Math.sin(rank*31.871));
   const rise=smooth(27.73+jitter,28.77+jitter,s)*smooth(-.004,.033,grow-dist+.038*smooth(32.4,33.85,s));
   const slot=fraction*6,section=Math.floor(slot);
   const [x,y]=point(section,slot-section);
   return {x,y,alpha:paired?1:rise}
 }
 return {configure,person,state,paint,gather}
}
const signals=tex(()=>{},1280,720);
signals.generateMipmaps=false;signals.minFilter=T.LinearFilter;
const overlay=surface(signals,1,1,-2.97,-4);
// A shared position function keeps the thread sewn to the two walkers.
function pairPoint(s,t,vw,vh,i){
 const side=i===amber?-1:1;
 const travel=smooth(14,16.9,s),tension=smooth(16.93,21.29,s);
 // Only the thread recoils. Hold both endpoints through the scroll stop.
 const step=smooth(24.26,25.9,s);
 const idle=1-smooth(16.9,17.42,s)+smooth(24.26,25.9,s);
 const x=side*(mix(.068,.043,travel)+.227*tension)
   +(i===amber?.038*step:0)+.0023*idle*Math.sin(t*1.72+side);
 return {x:x*vw,y:vh*mix(-.071,.103,travel)}
}
function perimeter(i,t,s,vw,vh){
 if(s>23.88&&s<37.91)return levels.gather(i,t,s);
 if(s>=37.91)return {x:0,y:0,alpha:1};
 const r=runners[i],rank=levels.state[i].rank;
 const pair=rank<2, p=pairPoint(s,t,vw,vh,i);
 if(pair)return {...p,alpha:1};
 const dissolve=smooth(14.32+.63*r.seed,16.72,s);
 const phi=rank*2.39996323+.068*t+.028*Math.sin(t*.73+r.phase*8);
 const radius=.145+.855*Math.sqrt((rank-1)/n);
 const mx=.424*Math.cos(phi)*radius;
 const my=-.076+.268*Math.sin(phi)*radius;
 const disband=dissolve*(.035+.05*r.seed);
 return {x:vw*mx*(1+disband),y:vh*my*(1+disband),alpha:1-dissolve}
}
// Five independent glass cutouts. Render their bevel and reflected light
// once, then carry each silhouette between two moving atlas positions.
function glassSymbol(which){
 const shades=[
  ['#ffedf8','#ff7caf','#ef336f','#a30756'],
  ['#edffff','#68edff','#1cb5fa','#005994'],
  ['#eefaff','#74b6ff','#2873ff','#1d37a7'],
  ['#fff8df','#ffd881','#ff992d','#c25214'],
  ['#f5faff','#82e1ff','#5c93ff','#174fb4']
 ][which];
 return tex(c=>{
   c.scale(5,5);c.translate(2,2);c.lineJoin='round';c.lineCap='round';
   const shape=()=>{
     c.beginPath();
     if(which===0){
       c.moveTo(12,22);c.bezierCurveTo(8,19,1,14,1,8);
       c.bezierCurveTo(1,1.3,8.2,.3,12,5.5);c.bezierCurveTo(15.8,.3,23,1.3,23,8);
       c.bezierCurveTo(23,14,16,19,12,22);c.closePath()
     }else if(which===1){
       c.moveTo(12,2);c.bezierCurveTo(26,2,27,19,13.3,19.5);
       c.lineTo(10,19.4);c.quadraticCurveTo(7,22,3.8,22);
       c.lineTo(5.1,17.1);c.bezierCurveTo(-3,12,1.8,2,12,2);c.closePath()
     }else if(which===2){
       c.roundRect(1,10,4.7,11,1.3);
       c.moveTo(7.5,10);c.bezierCurveTo(12,7,10.6,1,13.6,1.4);
       c.bezierCurveTo(17,1.9,15.2,7.3,15.2,8.7);c.lineTo(20,8.7);
       c.quadraticCurveTo(24,8.7,22.5,13.5);c.lineTo(20.8,19.5);
       c.quadraticCurveTo(20,22,17.4,22);c.lineTo(12,22);
       c.lineTo(7.5,20.8);c.closePath()
     }else if(which===3){
       c.moveTo(3,18.3);c.quadraticCurveTo(.8,18,3.3,15.3);
       c.bezierCurveTo(6,12.7,2.4,5.7,10.2,3.6);
       c.bezierCurveTo(10.2,.2,13.8,.2,13.8,3.6);
       c.bezierCurveTo(21.6,5.7,18,12.7,20.7,15.3);
       c.quadraticCurveTo(23,18,21,18.3);c.closePath();
       c.moveTo(9,20);c.bezierCurveTo(9,24,15,24,15,20);c.closePath()
     }else{
       c.moveTo(1,20.7);c.bezierCurveTo(1.7,11,5.4,7.8,13.5,7.3);
       c.lineTo(13.5,2);c.lineTo(23.4,11);c.lineTo(13.5,20);
       c.lineTo(13.5,14.4);c.quadraticCurveTo(6.7,14,1,20.7);c.closePath()
     }
   };
   const face=c.createLinearGradient(4,1,18,22);
   [0,.28,.66,1].forEach((stop,i)=>face.addColorStop(stop,shades[i]));
   c.save();c.translate(0,.84);shape();c.fillStyle=shades[3];c.fill();c.restore();
   shape();c.fillStyle=face;c.fill();
   c.save();c.clip();c.lineWidth=3.1;c.strokeStyle='#ffffff38';c.stroke();
   c.fillStyle='#ffffff43';c.beginPath();c.ellipse(6,3,16,7,-.29,0,TAU);c.fill();
   c.fillStyle='#ffffffae';c.beginPath();c.ellipse(which===2?13:7,5.4,2.2,.91,-.6,0,TAU);c.fill();
   c.restore();shape();c.strokeStyle=shades[0];c.lineWidth=.68;c.stroke();
   if(which===1)for(const x of [7.6,12,16.4]){
     c.fillStyle='#083d79';c.beginPath();c.arc(x,10.74,1.28,0,TAU);c.fill()
   }
 },140,140)
}
const icons=Array.from({length:5},(_,i)=>glassSymbol(i));
// The symbol stays over the sender. Each pair occupies one angular sector
// of the seeded crowd, one short step apart in the same V67 mesh.
const reactions=[21,29,24,19,27,22,17,25,20,15,31,26].map((from,j)=>{
 const sprite=surface(icons[j%5],1,1,0,3);
 sprite.visible=false;
 return {from,to:from+21,sprite}
});
const reactionTypes=[0,2,1,0,2,0,3,2,0,4];
function exchange(c,t,vw,vh,gain){
 reactions.forEach(({from,to,sprite},j)=>{
   const phase=t*.386+j*7/12+.028*Math.sin(.82*t+j);
   const index=Math.floor(phase),u=phase-index;
   const a=trace[index%2?to:from],b=trace[index%2?from:to];
   const startX=a.x*1280,startY=a.y*720;
   const dx=b.x*1280-startX,dy=b.y*720-startY;
   const ratio=720*vw/vh/1280;
   const d=Math.hypot(dx*ratio,dy),range=167*Math.sqrt(ratio);
   const active=gain*a.alpha*b.alpha*(1-smooth(.83*range,range,d));
   const rise=smooth(.008,.1,u),end=1-smooth(.68,.87,u);
   const pop=Math.exp(-((u-.117)**2)/.00174);
   const size=(.0218+.0016*Math.sin(j*3.1))*(.76+.24*rise+.16*pop)*Math.min(vw,1.77*vh);
   sprite.position.set((a.x-.5)*vw,(.5-a.y)*vh+a.head+.50*size,0);
   sprite.scale.setScalar(size);
   sprite.material.opacity=.96*active*rise*end;
   sprite.visible=sprite.material.opacity>.001;
   sprite.material.map=icons[reactionTypes[mod(j+index*3,reactionTypes.length)]];
   if(u<=.22||u>=.963||active<.001)return;
   // The bright point and the fine edge share the exact same live endpoints.
   const run=clamp((u-.22)/.574),f=mix(run,smooth(0,1,run),.34);
   const x=startX+dx*f,y=startY+dy*f;
   const pulse=active*smooth(.22,.27,u)*(1-smooth(.79,.847,u));
   c.beginPath();c.moveTo(startX,startY);c.lineTo(startX+dx,startY+dy);
   c.globalAlpha=.83*pulse;c.lineWidth=.61;c.strokeStyle='#78d6ff';c.stroke();
   if(pulse>.001){
     c.globalAlpha=pulse*.32;c.fillStyle='#2487ff';c.beginPath();c.arc(x,y,4.2,0,TAU);c.fill();
     c.globalAlpha=pulse;c.fillStyle='#dcfbff';c.beginPath();c.arc(x,y,2.38,0,TAU);c.fill()
   }
   if(u>.785){
     const beat=smooth(.785,.963,u);
     c.globalAlpha=active*.86*Math.sin(PI*beat);c.lineWidth=1.13;
     c.strokeStyle='#8ce1ff';c.beginPath();c.arc(startX+dx,startY+dy,2.2+8.8*beat,0,TAU);c.stroke()
   }
 })
}
// Edges are weighted by projected distance, so moving neighbours connect
// and separate continuously without swapping a fixed nearest-neighbour list.
function constellation(t,s,vw,vh){
 const c=signals.image.getContext('2d');
 c.clearRect(0,0,1280,720);c.save();c.lineCap='round';
 const first=smooth(12.49,13.89,s)*(1-smooth(14.15,16.62,s));
 const gain=first,strokeScale=.2;
 const ratio=720*vw/vh/1280;
 c.globalCompositeOperation='lighter';
 if(gain>.001)for(let j=0;j<n;j++){
   const a=trace[j],x=a.x*1280,y=a.y*720;
   if(a.alpha<.001)continue;
   for(let b=j+1;b<n;b++){
     const other=trace[b];
     if(other.alpha<.001)continue;
     const dx=(other.x-a.x)*1280,dy=(other.y-a.y)*720;
     const d=Math.hypot(dx*ratio,dy);
     const range=167*Math.sqrt(ratio);
     if(d>range||d<1)continue;
     const power=gain*a.alpha*other.alpha*(1-smooth(range*.41,range,d));
     const id=j*137+b*89;
     const strength=(.43+.2*Math.sin(t*1.41+id))*power;
     const x1=x+dx,y1=y+dy;
     c.beginPath();c.moveTo(x,y);c.lineTo(x1,y1);
     c.globalAlpha=strength*.19;c.strokeStyle='#1264ff';c.lineWidth=4*strokeScale;c.stroke();
     c.globalAlpha=strength;c.strokeStyle=id%3?'#408bff':'#75e0ff';c.lineWidth=.98*strokeScale;c.stroke();
   }
 }
 if(first>0)exchange(c,t,vw,vh,first);
 c.restore();signals.needsUpdate=true
}
const trace=Array.from({length:n},()=>({}));
let lights=0,stepsDrawn=0;
function footprints(i,x,y,A,power,t,vh){
 const e=saved[i],hero=i===amber;
 const trail=e.trail||(e.trail=[]);
 const current=project(.5+x/sw,.5-y/sh,-.35-y/vh*3.1);
 const d=trail.length?current.distanceTo(trail[0].pos):0;
 if(d>.59||trail.length&&t<trail[0].time)trail.length=0;
 if(!trail.length||d>.113){
   const lateral=(e.left=!e.left)?.029:-.029;
   const point=current.clone();
   point.x+=Math.cos(A)*lateral;point.y+=Math.sin(A)*lateral;
   trail.unshift({pos:point,time:t,A});trail.length=Math.min(9,trail.length)
 }
 const intensity=power*(hero?1.63:1)*(.74+.17*Math.sin(2.4*t+i*.52));
 m.makeScale(.79*intensity,.79*intensity,1).setPosition(current);blue.setMatrixAt(lights++,m);
 trail.forEach((step,j)=>{
   const f=(1-j/10)*(1-smooth(1.3,5.1,t-step.time));
   const h=(hero?.153:.108)*f*power;
   flatQ.setFromAxisAngle(vecZ,step.A);
   m.compose(step.pos,flatQ,scl.set(.58*h,h,1));prints.setMatrixAt(stepsDrawn++,m)
 })
}
function finishGlow(){
 blue.count=lights;blue.material.opacity=.29;
 prints.count=stepsDrawn;prints.material.opacity=.93;
 blue.instanceMatrix.needsUpdate=prints.instanceMatrix.needsUpdate=true
}
// A single instanced crowd shares the original atlas, projected feet and shadows.
// The golden angle avoids repeated rows. Each ring drifts with its neighbours.
const stands=Array.from({length:capacity},(_,i)=>{
 const h=j=>mod(Math.sin(i*37.27+j*21.6)*22831.76,1);
 return {r:Math.sqrt((i+.5)/capacity),theta:2.39996323*i+.014*(h(1)-.5),
  stagger:h(2),speed:h(3),scale:.234+.064*h(4),phase:h(5),white:h(6)>.46,
  style:{mono:1,color:7,walk:true,mix:0,bright:.88+.36*h(7),alpha:0}}
});
function gather(t,s,vw,vh,i){
 const a=stands[i],r=a.r;
 const angle=a.theta+.058*t+.022*Math.sin(t*.51+8*r+a.stagger);
 const x=Math.cos(angle),y=Math.sin(angle);
 const shape=1+.026*Math.sin(5*angle+.48*t)+.028*Math.cos(3*angle)+.017*Math.sin(8*angle+5*r);
 const radius=shape*(.187+.813*Math.pow(r,1.22));
 const outer=1/Math.pow(x**6+y**6,1/6);
 const join=smooth(12.02+.47*a.stagger,13.5+.45*a.speed,s);
 const leave=smooth(14.06+.29*a.stagger,16.47,s);
 const dx=vw*(mix(.414*outer,.408*radius,join)+.30*leave)*x;
 const dy=vh*(mix(.37*outer,.294*radius,join)*y-(.014+.077*r)*join+.29*leave*y);
 const alpha=smooth(12.08+.88*a.stagger,13.43+.4*a.speed,s)
      *(1-smooth(14.38+.74*a.speed,15.54+.92*a.stagger,s));
 return {dx,dy,alpha,join,angle}
}
// Six tiers around the existing broadcast pitch. Keep two adjacent
// front-row places for the same pair who arrived on the painted road.
const firstPlayer=capacity-22;
const seats=Array.from({length:firstPlayer},(_,i)=>i*257%firstPlayer);
for(const [id,seat] of [[amber,106],[white,109]]){
 const j=seats.indexOf(seat);[seats[id],seats[j]]=[seat,seats[id]]
}
// Reserve the original walkers (including every cheering light). Each
// terrace has its own shuffled vacancies, bounded to four adjacent seats.
const vacantSeats=(()=>{
 const locked=new Set(seats.slice(0,n)),vacant=new Set();
 let key=51079;
 const random=()=>((key=Math.imul(key,1664525)+1013904223>>>0)/4294967296);
 for(let row=0;row<6;row++)for(const [start,count] of [[0,85],[85,85],[170,41],[211,42]]){
   const begin=row*253+start,end=begin+count;
   const picks=Array.from({length:count},(_,i)=>begin+i).filter(i=>!locked.has(i));
   for(let j=picks.length-1;j>0;j--){
     const k=Math.floor(random()*(j+1));[picks[j],picks[k]]=[picks[k],picks[j]]
   }
   let left=count===85?25+((row+start)%2):12+(start===211&&row!==2?1:0);
   for(const i of picks){
     if(!left)break;
     let lo=i,hi=i;
     while(lo>begin&&vacant.has(lo-1))lo--;
     while(hi+1<end&&vacant.has(hi+1))hi++;
     if(hi-lo<4){vacant.add(i);left--}
   }
 }
 return vacant
})();
// Deterministic ticket-level customization. Use a separate hash so neither
// resizing nor revisiting the stadium changes anyone else's choreography.
const visitors=seats.map((slot,i)=>{
 if(i===amber||i===white)return null;
 const roll=k=>mod(Math.sin(i*12.193+k*78.23)*43758.546,1);
 const seat=slot%253,home=seat<170?seat%85<43:seat<211;
 const club=home?[[.04,.28,1],[.12,.52,1],[.13,.72,1],[.36,.41,1]]:[[1,.98,.91],[.91,.94,1],[.86,.78,.97],[.75,.95,1]];
 const street=[[.98,.16,.28],[.98,.76,.08],[.16,.85,.58],[.04,.8,.86],[.66,.35,1],[.97,.35,.74],[.88,.75,.53],[.44,.55,.72],[.27,.83,.31]];
 const denim=[[.54,.63,.94],[1.68,1.93,2.4],[2.25,1.97,1.62],[.46,.57,.67],[1.12,1.64,1.55],[1.81,1.31,1.58]];
 const pick=(list,k)=>list[Math.floor(roll(k)*list.length)];
 const tee=roll(1)<.53?pick(club,2):pick(street,3);
 const contrast=roll(4)<.62?pick(club,5):pick(street,6);
 const body=roll(7),young=body<.095;
 const [width,chest,waist,head]=young?[1.09,.025,.02,.12]:body<.285?[.86,-.03,-.05,.05]:
   body<.51?[1.13,.11,.015,-.09]:body<.69?[1.22,.025,.17,-.13]:[1,.025,.03,0];
 const size=young?.123+.023*roll(8):.157+.053*roll(8);
 return {width,chest,waist,head,tee,contrast,pants:pick(denim,9),stripe:+(roll(10)<.32),size}
});
// Keep each person's atlas actor, changing the cut and dyes of their
// stadium kit continuously as they walk out into the network.
const streetLooks=people.map((person,i)=>{
 const fan=visitors[i];
 if(!fan)return null;
 const roll=k=>mod(Math.sin(i*17.151+k*83.139)*43598.18,1);
 const pick=(list,k)=>list[Math.floor(roll(k)*list.length)];
 const tops=[[1,.09,.19],[.04,.84,.68],[.23,.53,1],[1,.78,.05],[.76,.29,1],[.96,.97,1],[1,.35,.64],[.08,.8,1],[.59,.88,.14],[.99,.53,.42],[.46,.36,1],[.16,.22,.35],[.9,.76,.55]];
 const bottoms=[[.45,.54,.91],[1.24,2.38,3.8],[3.6,3.04,2.33],[.38,.42,.55],[.55,2.8,2.35],[3.65,1.3,1.85],[3.73,3.94,4.2],[1.95,1.32,3.5]];
 const tee=pick(tops,3),contrast=roll(4)<.28?tee:pick(tops,5);
 const size=person.child?.17+.034*roll(1):.221+.117*roll(1);
 const [width,chest,waist,head]=person.child?[1.04,.01,.025,.14]:pick([
   [.84,-.015,-.05,.08],[1.17,.145,-.045,-.1],[1.32,.055,.185,-.15],
   [1,.025,.015,0],[1.19,.035,.115,-.1],[.94,.09,-.03,.04]],2);
 const outfit={width,chest,waist,head,tee,contrast,pants:pick(bottoms,7),stripe:fan.stripe};
 const blend={stripe:fan.stripe,tee:[],contrast:[],pants:[]};
 return {size,at(w){
   if(w===1)return outfit;
   for(const key of ['width','chest','waist','head'])blend[key]=mix(fan[key],outfit[key],w);
   for(const key of ['tee','contrast','pants'])for(let k=0;k<3;k++)blend[key][k]=mix(fan[key][k],outfit[key][k],w);
   return blend
 }}
});
function supporter(i,t,vw,vh){
 const slot=seats[i],row=Math.floor(slot/253),seat=slot%253;
 const horizontal=seat<170,top=seat<85,left=seat<211;
 const column=horizontal?seat%85:left?seat-170:seat-211;
 const span=horizontal?84:left?40:41;
 const along=(column+.5*(row%2))/(span+.5)-.5;
 const curb=Math.max(0,Math.abs(along)-.4)*10;
 const outer=.374+.0163*row;
 const x=horizontal?along*.736:(left?-1:1)*(.388+.0116*row-.018*curb**2);
 const y=horizontal?(top?1:-1)*(outer-.019*curb**2):along*.702;
 const phase=Math.atan2(y,x)-1.67*t;
 const cheer=Math.pow(.5+.5*Math.cos(phase),19);
 const id=stands[i],jump=.045*cheer*(.52+.48*Math.sin(6.6*t+id.speed));
 const tilt=.041*Math.sin(2*t+id.theta);
 return {x:x*vw+.006*Math.sin(t*1.6+i),y:y*vh+jump+.005*Math.cos(t*2.7+i),
   look:Math.atan2(-x*vw,y*vh)+tilt,
   size:(visitors[i]?.size??.18)+.006*cheer,
   bright:(1.03+.35*id.speed)*(1+.68*cheer),
   home:x<0,phase:.013*Math.sin(1.7*t+id.theta)+.007*cheer}
}
const formation=[[.354,0],[.309,.119],[.26,.223],[.268,-.165],[.316,-.06],
 [.164,.263],[.12,-.228],[.03,.208],[.021,-.287],[-.066,.274],[-.16,-.209]];
function player(index,t,vw,vh){
 const j=index%11,side=index<11?-1:1,[x,y]=formation[j];
 const motion=motions[firstPlayer+index];
 const speed=.86+.28*motion.effort;
 const a=.92*t*speed+j*1.76+side,b=.85*t*speed+j*2.16;
 const rx=vw*side*(j?.022:.004),ry=vh*side*(j?.033:.046);
 return {x:vw*side*x+rx*Math.sin(a),y:vh*side*y+ry*Math.cos(b),
   look:facing(.92*rx*Math.cos(a),-.85*ry*Math.sin(b)),
   size:j?.238:.249,bright:1.55,home:index<11,keeper:!j}
}
const gameBall=surface(tex(c=>{
 const g=c.createRadialGradient(22,18,0,32,32,31);
 g.addColorStop(0,'#fff');g.addColorStop(.7,'#ebf3ff');g.addColorStop(1,'#a8b6c4');
 c.fillStyle=g;c.beginPath();c.arc(32,32,30,0,TAU);c.fill();
 c.fillStyle='#142437';
 for(let i=0;i<6;i++){
   const x=32+(i?26*Math.cos(i*TAU/5):0),y=32+(i?26*Math.sin(i*TAU/5):0);
   c.beginPath();for(let j=0;j<5;j++)c.lineTo(x+10*Math.cos(j*TAU/5),y+10*Math.sin(j*TAU/5));c.fill()
 }
},64,64),.106,.106,0,4);
const ballShadow=surface(spot,.18,.11,0,0);
ballShadow.material.color.setHex(0x000009);
const passes=[1,2,5,7,9,14,15,11,12,13,16,18,20,6,3,4,0];
// Match the planted foot by the shortest arc only on approach. Once
// blended, integrate the two clip velocities, avoiding phase-wrap pops.
function seatPose(a,from,to,amount){
 const old=a.blend;
 a.blend={from,to,amount,value:to};
 if(amount<=0)return a.blend.value=from;
 if(amount>=1)return to;
 if(!old)return a.blend.value=from+amount*(to-from-Math.round(to-from));
 const cycle=x=>x-Math.round(x);
 const v=old.value+mix(cycle(from-old.from),cycle(to-old.to),amount);
 const toward=amount>old.amount;
 const part=Math.abs(amount-old.amount)/Math.max(.0001,toward?1-old.amount:old.amount);
 return a.blend.value=v+part*cycle((toward?to:from)-v)
}
function playBall(t,s,vw,vh){
 const amount=smooth(5.1,5.91,s)*(1-smooth(12.07,13.13,s));
 gameBall.visible=ballShadow.visible=amount>0;
 if(!gameBall.visible)return;
 const time=mod(t/1.57,passes.length),seq=Math.floor(time);
 const u=clamp((time-seq-.21)/.79);
 const p=player(passes[seq],t,vw,vh),q=player(passes[(seq+1)%passes.length],t,vw,vh);
 const x=mix(p.x,q.x,u)+.074*Math.cos(t),y=mix(p.y,q.y,u)-.038;
 const lift=Math.sin(u*PI)*.18;
 gameBall.material.opacity=amount;gameBall.rotation.z=t*4.8;
 gameBall.position.set(x,y+lift,0);
 ballShadow.position.set(x-lift*.46,y-.016,0);ballShadow.material.opacity=amount*(.91-lift)
}

function drawStands(t,s,vw,vh,shadows,dt,jump){
 const logo=s>70;
 playBall(t,s,vw,vh);
 const match=s>4.35&&s<13.97;
 if(!logo&&(s<=4.35||s>=16.5))return shadows;
 flatQ.setFromAxisAngle(vecZ,.43);
 for(let i=n;i<capacity;i++){
   const a=stands[i],figure=logo?brand(t,s,vw,vh,i):gather(t,s,vw,vh,i);
   let {dx,dy,alpha,angle}=figure;
   const inSeat=match?1-figure.join:0;
   const fieldPlayer=i>=firstPlayer;
   const guest=inSeat?(fieldPlayer?player(i-firstPlayer,t,vw,vh):supporter(i,t,vw,vh)):null;
   if(guest){
     const intro=smooth(4.36+.63*a.stagger,5.63+.32*a.speed,s);
     dx=mix(dx,guest.x*(1+.11*(1-intro)),inSeat);
     dy=mix(dy,guest.y*(1+.11*(1-intro)),inSeat);
     alpha=vacantSeats.has(seats[i])?smooth(.07,.92,figure.join):intro
   }
   if(s>12&&s<16.5){
     const angle=a.theta+t*.065;
     const u=Math.sin(angle),v=Math.cos(angle),k=Math.pow(u**4+v**4,-.25);
     const radius=.377+.186*a.r;
     dx=mix(guest?guest.x:dx,vw*radius*u*k,figure.join);
     dy=mix(guest?guest.y:dy,vh*radius*v*k,figure.join);
     alpha*=1-smooth(12.1+.33*a.speed,13.83,s);
   }
   if(alpha<.001){a.live=false;continue}
   const size=guest?mix(a.scale,guest.size,inSeat):logo?figure.size:a.scale,style=a.style;
   style.mono=logo?0:1;style.mix=0;style.amount=fieldPlayer?0:inSeat;
   style.bright=(.88+.36*a.speed)*(logo?1.86:1);
   if(guest){
     style.mono=0;
     style.bright=mix(style.bright,guest.bright,inSeat);
     style.mix=guest.keeper?inSeat:0;
     style.color=guest.keeper?4:7
   }
   style.walk=!fieldPlayer||!guest||inSeat<.5;
   style.alpha=alpha;
   const tangent=Math.atan2(-vw*.408*Math.sin(angle),-vh*.294*Math.cos(angle));
   if(!a.live||jump||dt<0){
     a.angle=guest&&fieldPlayer?guest.look:tangent;a.live=true
   }else if(dt>0){
     const u=dx-a.x,v=dy-a.y;
     a.phase+=strideCycles(i,u,v,size,dy/vh,style.walk,dt);
     if(u*u+v*v>1e-10)a.angle=steerToward(a.angle,facing(u,v),dt,motions[i].response)
   }
   a.x=dx;a.y=dy;
   pos.copy(project(.5+dx/sw,.5-dy/sh,-.35-dy/vh*3.1));
   up.set(0,.78,.62).normalize();
   const look=guest&&!fieldPlayer?heading(a.angle,guest.look,inSeat):a.angle;
   forw.set(Math.sin(look),-Math.cos(look)*up.z,Math.cos(look)*up.y);
   right.copy(up).cross(forw).normalize();q.setFromRotationMatrix(axis.makeBasis(right,up,forw));
   const pose=fieldPlayer?a.phase:seatPose(a,a.phase,guest?guest.phase:a.phase,inSeat);
   pedestrians.set(i,pos,size,q,pose,style,guest?mix(+a.white,+!guest.home,inSeat):a.white);
   v.copy(pos);v.z-=.031;
   m.compose(v,flatQ,scl.set(.14*alpha,.073*alpha,1));foot.setMatrixAt(shadows,m);
   v.x-=.227*alpha;v.y-=.104*alpha;v.z-=.059;
   m.compose(v,flatQ,scl.set(.78*alpha,.025*alpha,1));nightShadows.setMatrixAt(shadows++,m)
 }
 return shadows
}
function draw(t,s,x=.5,y=.5,offset=0,scroll=0){
 const elapsed=t-lastDraw,travelDelta=Math.abs(s-lastScroll);
 const jump=lastDraw<0||elapsed<0||travelDelta>1.5;
 const first=clamp(scroll),second=clamp(scroll-1.55);
 const page=first+second;
 // Remain with the walker as the rest of the road slips away.

 if(lastDraw<0||elapsed<0){clock=0;simTick=-1}
 else clock+=Math.min(.1,elapsed)*(1-smooth(3.96,6.45,s));
 lastDraw=t;lastScroll=s;
 const width=canvas.clientWidth||innerWidth,height=canvas.clientHeight||innerHeight;
 if(width!==W||height!==H){
  measure=true;W=width;H=height;ratio=W/H;renderer.setPixelRatio(Math.min(1.5,devicePixelRatio,1750/W));renderer.setSize(W,H,false);
  sizeCourse(W,H);
  camera.aspect=ratio;camera.fov=360/PI*Math.atan(Math.max(sh,sw/ratio)/2/cz)
 }
 if(measure)anchorLetters();
 camera.position.set(0,0,cz);camera.updateProjectionMatrix();camera.updateMatrixWorld();
 const vh=Math.max(sh,sw/ratio),vw=vh*ratio;
 const px=(x-.5)*sw,py=(.5-y)*sh,mouse=Math.abs(x-.5)+Math.abs(y-.5)>.003;
 hover+=((mouse?1:0)-hover)*(1-Math.exp(-Math.max(0,elapsed)*6));
 cursor.visible=hover>.001;cursor.material.opacity=.129*hover*(1-smooth(4,6,s));
 m.makeScale(2.4,2.4,1).setPosition(px*vw/sw,py*vh/sh,0);
 cursor.setMatrixAt(0,m);cursor.instanceMatrix.needsUpdate=true;
 updateSeeds(clock,px,py,hover);
 const focus=smooth(14.4,16.9,s),swarm=smooth(12,13.97,s);
 const leadLight=(1-smooth(12.02,12.49,s)*(1-smooth(16.62,16.9,s)))*(1-smooth(23.88,25.9,s)*(1-smooth(35.11,37.91,s)));
 poolPower.value=0;
 pool.visible=false;
 nightShadows.material.opacity=.65;foot.material.opacity=.81;
 track.position.y=-vh*offset*(1-track.position.z/cz);
 bends.material.opacity=1-smooth(2.7,3.8,s);
 track.visible=bends.material.opacity>.001;
 const room=smooth(2.7,4,s),field=smooth(4.15,5.86,s);
 overlay.visible=s>12.49&&s<16.62;
 if(overlay.visible)overlay.scale.set(vw,vh,1);
 const rejoin=1;
 levels.configure(t,s,vw,vh,elapsed);
 stadiumFrame(t,s,vw,vh,offset,focus);
 lights=stepsDrawn=0;
 if(s<14)for(const e of saved)e.trail=undefined;
 thread.visible=false;
 snapLight.visible=false;
 threadUniforms.opening.value=0;
 threadUniforms.seconds.value=t;
 if(s>14&&s<=23.35){
   const a=pairPoint(s,t,vw,vh,amber),b=pairPoint(s,t,vw,vh,white);
   const broken=smooth(21.22,22.26,s),heal=smooth(23.88,26.36,s);
   thread.visible=true;
   thread.position.set((a.x+b.x)*.5,a.y,0);
   thread.scale.x=b.x-a.x;
   threadUniforms.opening.value=s>23.35?2:1;
   threadUniforms.pixel.value=vh/H;
   threadUniforms.tension.value=s>23.35?heal:smooth(16.95,21.21,s);
   threadUniforms.snap.value=s>23.35?0:broken;
   threadUniforms.power.value=s>23.35?smooth(23.88,24.41,s)*(1-smooth(26.55,27.15,s)):smooth(14.03,15.78,s)*(1-smooth(22.21,22.64,s));
   snapLight.visible=s>21.01&&s<22.59;
   snapLight.position.set(0,a.y,0);
   snapLight.material.uniforms.power.value=.92*smooth(21.01,21.27,s)*(1-smooth(21.27,22.59,s))
 }
 const waiting=smooth(15.7,16.56,s);
 let shadows=0;
 for(let i=0;i<n;i++){
   const a=people[i],b=a.parent||a,r=runners[i],entry=saved[i],style=entry.style;
   const rank=leads.indexOf(i);
   const advance=rank>=0?.13+.015*(rank%5):(b.key-.62)*.42;
   const progress=first+advance*Math.sin(PI*first);
   const inward=smooth(.03,.93,progress);
   let lift=progress-first;
   // Fade the opening cut before the stadium kit and street looks take over.
   const opening=i===amber?0:1-smooth(2.7,4,s),profile=motions[i];
   style.shoulders=opening*profile.shoulders;style.waist=opening*profile.waist;
   let scale=i===amber?.297:(.228+r.seed*.035)*(a.child?.71:1)*mix(1,profile.reach,opening);
   const paired=i===amber||i===white,whiteTee=i===white;
   let [dx,dy,A]=roadPosition(i,progress,inward,vw,vh);
   let phase=r.phase,presence=1;
   style.amount=0;style.team=0;style.mono=i===amber?0:swarm*(1-smooth(16.55,16.9,s));style.walk=b.walk;style.mix=+!whiteTee;style.bright=paired?1.36:1;
   if(rank>=0)style.bright=1+.22*(1-inward);
   style.color=paired?5:homeColors[i];
   if(s>2.7){
    const j=i===amber?36:i===36?amber:i,side=j%2?1:-1;
    const slot=j%12,desk=Math.floor(j/12),theta=j*2.4+t*.38;
    const ox=side*(.29+.065*Math.floor(slot/4))+.027*Math.cos(theta);
    const oy=.368-.12*desk+.026*Math.sin(theta)+(slot%4<2?.026:-.026);
    const section=(Math.floor(j/2)+.55)/43;
    const angle=(.5-section)*PI+.045*Math.sin(.82*t+j);
    const ex=Math.cos(angle),ey=Math.sin(angle);
    const radius=1/Math.pow(ex**6+ey**6,1/6);
    const band=.915+.13*r.seed;
    const fx=side*.415*radius*ex*band,fy=.369*radius*ey*band;
    dx=mix(dx,vw*mix(ox,fx,field),room);
    dy=mix(dy,vh*mix(oy,fy,field),room);
    style.walk=i===amber||room<.6?b.walk:true;
    if(!paired && field>.55)style.color=7;
    const wave=standWave(Math.atan2(fy,fx),t,s);
    const answer=smooth(8.35,9.82,s)*(1-smooth(11.9,13.43,s));
    if(!paired)style.bright=(1+1.6*wave*answer)*(1-.5*smooth(12.4,14.6,s));
    if(s>8.35&&s<13.43){
      const cheer=wave*answer;
      dy+=.086*cheer;
      const seat=supporter(i,t,vw,vh);
      m.makeScale(.33*cheer,.33*cheer,1).setPosition(seat.x,seat.y+.08,0);
      cheers.setMatrixAt(i,m)
    }
    if(i===amber){
     // Follow the same person in the left aisle throughout the waves.
     const path=.39*t+.32*(s-4);
     dx=mix(dx,vw*(-.314+.03*Math.cos(path)),room);
     dy=mix(dy,vh*(.021+.066*Math.sin(path)),room);
    }
    if(s>12&&s<=25.25){
      const edge=perimeter(i,t,s,vw,vh);
      dx=edge.x;dy=edge.y;presence=edge.alpha;
      style.walk=true;
      style.mono=0;
      style.bright=.95+.26*r.seed;
    }
   }
   if(i===amber){
    style.walk=true;
    style.bright=1.44;
    style.color=5
   }
   if(s>25.25){
     const point=perimeter(i,t,s,vw,vh);
     dx=point.x;dy=point.y;presence=point.alpha;
     style.mono=0;
     if(!paired)style.bright=.95+.26*r.seed;
     style.walk=true;
     let lift=0,turn=A;
     if(s>32.06){
       const route=levels.person(i,t,s,vw,vh,dx,dy);
       dx=route.x;dy=route.y;turn=route.angle;lift=route.lift;
       presence=mix(presence,1,route.join);
       if(!paired)style.bright=mix(style.bright,1,route.join)
     }
     if(s>49.72){
       lift*=1-smooth(49.72,53,s);
       if(i!==amber&&i!==white){
         const team=levels.state[i].k%4;
         style.team=smooth(49.72,53.42,s)*(1-smooth(77.8,81.89,s));
         style.teamColor=[7,0,2,3][team];
         style.mix=team===2?mix(1,.06,style.team):1
       }
       if(s>66){
         const u=arrival(i,s),to=symbol(i,t,vw,vh,s);
         dx=mix(dx,to.x,u);dy=mix(dy,to.y,u);
         scale=mix(scale,to.size,u);
         // Leave team colors behind as the orbit carries everyone into
         // one blue and white crowd, using the same kit as the new arrivals.
         style.mix*=1-smooth(66,70,s);
         style.bright=mix(style.bright,(.88+.36*stands[i].speed)*1.86,u)
       }
     }
     const flow=entry.flow;
     if(flow&&elapsed>0&&!jump){
       const u=dx-flow.x,v=dy-flow.y;
       flow.phase+=strideCycles(i,u,v,scale,dy/vh,true,elapsed);
       if(u*u+v*v>1e-10)flow.dir=steerToward(flow.dir,facing(u,v),elapsed,motions[i].response)
     }else entry.flow={phase:0,dir:A};
     A=heading(A,entry.flow.dir,i===amber?rejoin:1);
     A=heading(A,turn,lift);
     entry.flow.x=dx;entry.flow.y=dy;phase+=entry.flow.phase;
     const point2=trace[levels.state[i].rank];
     point2.x=.5+dx/vw;point2.y=.5-dy/vh
   }else{
     if(entry.flow&&!jump)entry.gait+=entry.flow.phase;
     entry.flow=null;
   }
   if(s>12.49&&s<38){
     const signal=trace[levels.state[i].rank];
     signal.x=.5+dx/vw;signal.y=.5-dy/vh;signal.alpha=presence;signal.head=.82*scale/(1+(.35+dy/vh*3.1)/cz);
   }
   if(s>35.11&&s<42.76&&presence>.001){
     const relight=smooth(35.11,37.91,s)*(i===amber?1.34:.86)*(1-smooth(41.55,42.76,s));
     if(relight>.001)footprints(i,dx,dy,A,relight*presence,t,vh)
   }
   // Measure the route in ground coordinates. Scrubbing back retraces
   // the stride while idle motion continues to walk forward. Limit gait
   // frequency on quick wheel gestures so feet remain readable.
   const groundY=dy-(page+lift)*vh;
   if(jump || entry.px===undefined){
     entry.gait=0;entry.vx=0;entry.vy=0
   }else if(s<=25.25&&elapsed>0){
     const u=dx-entry.px,v=groundY-entry.py,ds=page-entry.page;
     const backwards=ds<-.00001;
     entry.gait+=(backwards?-1:1)*strideCycles(i,u,v,scale,dy/vh,style.walk,elapsed);
     const follow=1-Math.exp(-elapsed*13),sign=backwards?-1:1;
     entry.vx=mix(entry.vx,sign*u/elapsed,follow);
     entry.vy=mix(entry.vy,sign*v/elapsed,follow);
   }
   if((s<16.6||(!paired&&s<=25.25))&&Math.hypot(entry.vx,entry.vy)>.006)
     A=heading(A,facing(entry.vx,entry.vy),!paired?1:1-smooth(i===amber?14.36:16.1,i===amber?14.8:16.55,s));
   if(paired&&s>14&&s<27.4){
     const together=smooth(14,15.9,s)*(1-smooth(25.15,27.4,s));
     const turn=smooth(16.95,18,s)*(1-smooth(23.75,24.36,s));
     const inward=i===amber?1:-1;
     A=heading(A,inward*PI*(.5-turn),together)
   }
   entry.px=dx;entry.py=groundY;entry.page=page;
   phase+=entry.gait;
   let fanWhite=s>66?mix(+whiteTee,+stands[i].white,smooth(66,70,s)):whiteTee;
   if(s>4.35&&s<13.97){
     const guest=supporter(i,t,vw,vh);
     const join=swarm;
     const seated=smooth(4.35,5.86,s)*(1-join);
     dx=mix(dx,guest.x,seated);dy=mix(dy,guest.y,seated);
     A=heading(A,guest.look,seated);
     phase=seatPose(entry,phase,guest.phase,seated);
     if(!paired){
       style.amount=seated;scale=mix(scale,guest.size,seated);
       style.mix=1-seated;
       fanWhite=mix(+whiteTee,+!guest.home,seated);
       style.bright=mix(style.bright,guest.bright,seated);
       style.mono=0;
     }else{
       style.bright=mix(style.bright,i===amber?2:1.55,seated);
       scale=mix(scale,.292,seated)
     }
   }
   style.outfit=null;
   if(!paired&&s>12&&s<16.9){
     const w=smooth(12.45,13.97,s)*(1-smooth(15.98,16.76,s));
     if(w>0){
       const look=streetLooks[i];
       style.outfit=look.at(w);
       style.amount=mix(style.amount,1,w);
       style.bright=mix(style.bright,1.21+.15*r.seed,w);
       scale=mix(scale,look.size,w);
       trace[levels.state[i].rank].head=.82*scale/(1+(.35+dy/vh*3.1)/cz);
     }
   }
   if(paired)style.breath=smooth(22.36,23.13,s)*(1-smooth(23.51,23.75,s))
     *Math.sin(i===amber?t*1.63:t*1.87+1.4);
   const shiftY=lift;
   if(i===amber)pool.position.copy(project(.5+dx/sw,.5+(shiftY*vh-dy)/sh,-2.9));
   style.alpha=presence;
   pos.copy(project(.5+dx/sw,.5+(shiftY*vh-dy)/sh,-.35-dy/vh*3.1));
   up.set(0,.78,.62).normalize();forw.set(Math.sin(A),-Math.cos(A)*up.z,Math.cos(A)*up.y);
   right.copy(up).cross(forw).normalize();q.setFromRotationMatrix(axis.makeBasis(right,up,forw));
   if(!entry.heading)entry.heading=q.clone();
   else if(elapsed>0&&elapsed<.14&&travelDelta<.4&&!(paired&&s>17.9&&s<24.8)){entry.heading.rotateTowards(q,elapsed*6*motions[i].response+travelDelta*.44);q.copy(entry.heading)}
   else entry.heading.copy(q);
   const reach=presence*(a.child?.71:1)*(1-.5*smooth(82,86,s)),stretch=(.89+.19*r.seed)*reach,angle=.43+(1-smooth(3.98,6.48,s))*Math.sin(r.sway)*.16;
   flatQ.setFromAxisAngle(vecZ,angle);v.copy(pos);v.z-=.031;
   m.compose(v,flatQ,scl.set(.14*reach,.073*reach,1));foot.setMatrixAt(shadows,m);
   v.x-=Math.cos(angle)*.25*stretch;v.y-=Math.sin(angle)*.25*stretch;v.z-=.059;
   m.compose(v,flatQ,scl.set(.78*stretch,.069*reach*.36,1));nightShadows.setMatrixAt(shadows++,m);
   if(paired){
    const {halo,steps,marks}=duo[+whiteTee];
    halo.visible=marks.visible=presence>.015&&leadLight>0;
    // Crossfade the small tracking light into the spotlight instead of
    // stacking an extra amber patch over the person's feet.
    const blend=(whiteTee?1-style.mono:1-smooth(0,.35,poolPower.value))*(1-smooth(66,70,s));
    halo.material.uniforms.power.value=leadLight*presence*blend*(.39+.08*Math.sin(t*2.39)**2);
    halo.position.copy(pos);halo.scale.setScalar(1-pos.z/cz);
    const ground=shiftY-page-lift;
    if(elapsed<0||travelDelta>.42||!halo.visible)steps.length=0;
    for(const step of steps){
      step.point.y-=(ground-step.page)*vh*(1-step.point.z/cz);
      step.page=ground;
    }
    if(!steps.length||steps[0].point.distanceTo(pos)>.128){
     steps.unshift({point:pos.clone(),at:t,page:ground});steps.length=Math.min(9,steps.length)
    }
    marks.material.opacity=.47*leadLight*presence*(1-style.mono)*(1-smooth(66,70,s));marks.count=steps.length;
    steps.forEach((step,j)=>{
     const f=(1-j/9)*(1-smooth(.26,1.97,t-step.at));
     m.makeScale(.069*f,.046*f,1).setPosition(step.point);
     marks.setMatrixAt(j,m)
    });
    marks.instanceMatrix.needsUpdate=true
   }
   if(style.alpha>.001)pedestrians.set(i,pos,scale,q,phase,style,fanWhite);
 }
 shadows=drawStands(t,s,vw,vh,shadows,elapsed,jump);
 if(s>12.49&&s<16.62)constellation(t,s,vw,vh);
 if(s<=12.49||s>=16.62)for(const {sprite} of reactions)sprite.visible=false;
 levels.paint(t,s,vw,vh);
 if(s>62||finishCourse)(finishCourse??=makeFinishCourse())(t,s,vw,vh);
 finishGlow();
 cheers.instanceMatrix.needsUpdate=true;
 foot.count=nightShadows.count=shadows;
 foot.instanceMatrix.needsUpdate=nightShadows.instanceMatrix.needsUpdate=true;
 pedestrians.update(t);renderer.render(scene,camera)
}

draw.upgradeAtlas=pedestrians.upgradeAtlas;
return draw
};
