window.createScene=function(canvas,sheet){
'use strict';
const T=THREE,PI=Math.PI,TAU=PI*2,vec=(...v)=>new T.Vector3(...v),quat=()=>new T.Quaternion(),m4=()=>new T.Matrix4(),mix=(a,b,t)=>a+(b-a)*t,clamp=x=>Math.min(1,Math.max(0,x)),smooth=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
let seed=151;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:false});
const scene=new T.Scene(),camera=new T.PerspectiveCamera(39,16/9,.025,80);
const sw=14,sh=7.875,cx=.5,cz=11;
const project=(x,y,z)=>vec((x-cx)*sw*(1-z/cz),(.5-y)*sh*(1-z/cz),z);
function tex(make,w,h){
 let cv=document.createElement('canvas');cv.width=w;cv.height=h;make(cv.getContext('2d'),w,h);let map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;return map
}
const n=85,capacity=1540,runners=[];
function makePedestrians(image){
 // The phone atlas is prefiltered to 32×40 per pose, preserving all 16 angles.
 const count=image.naturalWidth/(16*32);
 if(image.naturalHeight!==1600||!Number.isInteger(count)||count<1)throw Error('Unexpected crowd atlas dimensions');
 const map=new T.Texture(image);map.flipY=false;map.premultiplyAlpha=true;
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.needsUpdate=true;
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
  update(){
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
const ux=.904,uy=Math.sqrt(1-ux*ux),length=10.4,sx=-ux*length/2,sy=-uy*length/2;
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
 const unit=w/sw,extent=3.45*h;
 const maxSide=Math.min(4096,renderer.capabilities?.maxTextureSize||4096);
 const resolution=Math.min(1.5,maxSide/Math.max(w,extent),Math.sqrt(7500000/(w*extent)));
 const planeScale=(1-track.position.z/cz)*5.8/w;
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
     const lateral=-1.52+i*.38,k=i/8,outer=i===0||i===8;
     const edge=outer?.82:.61,head=.112+.776*k,side=.06+.88*k;
     const point=s=>[w/2+unit*((s-length/2)*ux+lateral*uy),3.05*h+unit*(-(s-length/2)*uy+lateral*ux)];
     const [x,y]=point(upper);
     ctx.lineWidth=(outer?.058:.036)*unit;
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
  const y=(.5-(box.top+.56*box.height)/H)*sh;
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
 const x=side*2.71+2.06*Math.cos(bend);
 const y=side*1.84-.35*Math.sin(bend)+.32*Math.cos(bend);
 if(u===1)return [x,y];
 const anchor=anchors[index]||{x:(index-5)*.57,y:-.54,width:.47,height:1.28};
 // Slow on the long downstroke and round each end without stopping.
 // Different strides keep narrow letters from acting as metronomes.
 const rate=(naturalWalk[id]?.54:.87)*motion.pace;
 const angle=(time-.85)*rate+.77*Math.sin(2.42*index);
 const arc=Math.min(.32,.33*anchor.width);
 const lap=angle-.17*Math.sin(2*angle);
 const startX=anchor.x+(index%2?1:-1)*arc*(Math.cos(lap)-.27);
 const startY=anchor.y-Math.min(.23,.36*anchor.height)*Math.sin(lap);
 return [mix(startX,x,u),mix(startY,y,u)]
}
const heading=(from,to,amount)=>from+Math.atan2(Math.sin(to-from),Math.cos(to-from))*amount;
function roadPosition(i,progress,inward,vw,vh){
   const a=people[i],b=a.parent||a,rank=leads.indexOf(i);
   let A=b.direction,dx=b.x+Math.cos(A)*a.offset,dy=b.y+Math.sin(A)*a.offset;
   // Use the long dimension for travel and keep a clear centre for copy.
   const cross=dy/sh,along=dx/sw;
   dx=vw*cross*.97;dy=-vh*along*.86;
   const shoulder=smooth(.125,.263,Math.abs(along));
   const side=Math.sign(cross)||1;
   const outside=.402+.151*Math.abs(cross);
   const clear=.066*(1-inward)*(1-smooth(.09,.148,Math.abs(along)));
   dx=mix(side*vw*Math.min(.476,outside+clear),dx,shoulder);
   dx+=Math.sin(PI*progress)*vw*.024*Math.sin(b.theta);
   if(rank>=0){
    const [rx,ry]=printedRoute(rank,clock,inward);
    const [aheadX,aheadY]=printedRoute(rank,clock+.02,inward);
    dx=rx*vw/sw;dy=ry*vh/sh;
    A=facing((aheadX-rx)*vw/sw,(aheadY-ry)*vh/sh)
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
const chalkMap=tex(()=>{},780,1688);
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
 stadium.rotation.z=-PI/2;
 stadium.scale.set(pitchH,pitchW,1);stadium.material.opacity=reveal;
 const ink=incoming?(track.visible?0:1-smooth(5.47,5.86,s)):
   0;
 chalkPlane.visible=ink>.001;
 if(!chalkPlane.visible)return;
 chalkPlane.scale.set(vw,vh,1);chalkPlane.material.opacity=ink;
 const key=[W,H,s,offset].join('/');
 if(key===chalkKey)return;
 chalkKey=key;
 const c=chalkMap.image.getContext('2d');
 c.setTransform(780/1600,0,0,1688/900,0,0);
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
   c.lineWidth=mix((outer?.058:.036)*size,width,f);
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
     // Rotate each sampled stroke about midfield, leaving avatars upright.
     const bx=layer===4?mix(boundary.x,b.x,.15+.85*smooth(4.96,5.74,s)):b.x;
     const by=layer===4?boundary.y:b.y;
     const endX=800+(450-by)*(1600/900)*pitchW/vw;
     const endY=450+(bx-800)*(900/1600)*pitchH/vh;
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
const stadium=placeArt(1);
let pitchW,pitchH;
// A single instanced crowd shares the original atlas, projected feet and shadows.
// The golden angle avoids repeated rows. Each ring drifts with its neighbours.
const stands=Array.from({length:capacity},(_,i)=>{
 const h=j=>mod(Math.sin(i*37.27+j*21.6)*22831.76,1);
 return {r:Math.sqrt((i+.5)/capacity),theta:2.39996323*i+.014*(h(1)-.5),
  stagger:h(2),speed:h(3),scale:.234+.064*h(4),phase:h(5),white:h(6)>.46,
  style:{mono:1,color:7,walk:true,mix:0,bright:.88+.36*h(7),alpha:0}}
});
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
 return {x:y*pitchW+.003*Math.sin(t*1.6+i),y:-x*pitchH+jump*.5+.003*Math.cos(t*2.7+i),
   look:Math.atan2(-y*pitchW,-x*pitchH)+tilt,
   size:(visitors[i]?.size??.18)*.59+.003*cheer,
   bright:(1.03+.35*id.speed)*(1+.68*cheer),
   home:x<0,phase:.013*Math.sin(1.7*t+id.theta)+.007*cheer}
}
// Four defenders, three midfielders and three forwards in each half.
const formation=[[.354,0],[.27,.086],[.25,.25],[.25,-.25],[.27,-.086],
 [.155,.223],[.155,-.223],[.14,0],[.033,-.18],[.033,.18],[.01,0]];
function player(index,t,vw,vh){
 const j=index%11,side=index<11?-1:1,[x,y]=formation[j];
 const motion=motions[firstPlayer+index];
 const speed=.86+.28*motion.effort;
 const a=.92*t*speed+j*1.76+side,b=.85*t*speed+j*2.16;
 const rx=pitchH*side*(j?.014:.004),ry=pitchW*side*(j?.033:.046);
 const depth=.136+.60*Math.abs(x);
 return {x:pitchW*side*y+ry*Math.cos(b),y:-pitchH*side*depth-rx*Math.sin(a),
   look:facing(-.85*ry*Math.sin(b),-.92*rx*Math.cos(a)),
   size:j?.214:.225,bright:1.55,home:index<11,keeper:!j}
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
 const y=mix(p.y,q.y,u)-.038;
 const wing=1-smooth(.068,.147,Math.abs(y)/pitchH);
 const x=mix(mix(p.x,q.x,u)+.074*Math.cos(t),(seq%2?1:-1)*pitchW*.296,wing);
 const lift=Math.sin(u*PI)*.18;
 gameBall.material.opacity=amount;gameBall.rotation.z=t*4.8;
 gameBall.position.set(x,y+lift,0);
 ballShadow.position.set(x-lift*.46,y-.016,0);ballShadow.material.opacity=amount*(.91-lift)
}

function drawStands(t,s,vw,vh,shadows,dt,jump){

 playBall(t,s,vw,vh);
 const match=s>4.35&&s<13.97;
 if(!match)return shadows;
 flatQ.setFromAxisAngle(vecZ,.43);
 for(let i=n;i<capacity;i++){
   const a=stands[i];
   const fieldPlayer=i>=firstPlayer;
   if(!fieldPlayer&&vacantSeats.has(seats[i]))continue;
   const alpha=smooth(4.36+.63*a.stagger,5.63+.32*a.speed,s);
   if(alpha<.001){a.live=false;continue}
   const guest=fieldPlayer?player(i-firstPlayer,t,vw,vh):supporter(i,t,vw,vh);
   const dx=guest.x*(1+.063*(1-alpha)),dy=guest.y*(1+.063*(1-alpha));
   const size=guest.size,style=a.style;
   style.mono=0;style.mix=+!!guest.keeper;style.amount=fieldPlayer?0:1;
   style.bright=guest.bright;style.color=guest.keeper?4:7;
   style.walk=!fieldPlayer;style.alpha=alpha;

   if(fieldPlayer&&(!a.live||jump||dt<0)){
     a.angle=guest.look;a.live=true
   }else if(fieldPlayer&&dt>0){
     const u=dx-a.x,v=dy-a.y;
     a.phase+=strideCycles(i,u,v,size,dy/vh,style.walk,dt);
     if(u*u+v*v>1e-10)a.angle=steerToward(a.angle,facing(u,v),dt,motions[i].response)
   }
   a.x=dx;a.y=dy;
   pos.copy(project(.5+dx/sw,.5-dy/sh,-.35-dy/vh*3.1));
   up.set(0,.78,.62).normalize();
   const look=fieldPlayer?a.angle:guest.look;
   forw.set(Math.sin(look),-Math.cos(look)*up.z,Math.cos(look)*up.y);
   right.copy(up).cross(forw).normalize();q.setFromRotationMatrix(axis.makeBasis(right,up,forw));
   const pose=fieldPlayer?a.phase:guest.phase;
   pedestrians.set(i,pos,size,q,pose,style,!guest.home);
   v.copy(pos);v.z-=.031;
   const reach=alpha*size/.24;
   m.compose(v,flatQ,scl.set(.14*reach,.073*reach,1));foot.setMatrixAt(shadows,m);
   v.x-=.227*reach;v.y-=.104*reach;v.z-=.059;
   m.compose(v,flatQ,scl.set(.78*reach,.025*reach,1));nightShadows.setMatrixAt(shadows++,m)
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
  measure=true;W=width;H=height;ratio=W/H;renderer.setPixelRatio(Math.min(2,devicePixelRatio,1800/H));renderer.setSize(W,H,false);
  sizeCourse(W,H);
  camera.aspect=ratio;camera.fov=360/PI*Math.atan(5.8/ratio/2/cz)
 }
 if(measure)anchorLetters();
 camera.position.set(0,0,cz);camera.updateProjectionMatrix();camera.updateMatrixWorld();
 const vw=5.8,vh=vw/ratio;
 pitchW=Math.min(vw*.99,vh*.81*9/16);pitchH=pitchW*16/9;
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
 transition(vw,vh,s,offset,focus);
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
    const ox=side*(.34+.052*Math.floor(slot/4))+.011*Math.cos(theta);
    const oy=.328-.107*desk+.012*Math.sin(theta)+(slot%4-1.5)*.022;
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

    if(i===amber){
     // Follow the same person in the left aisle throughout the waves.
     const path=.39*t+.32*(s-4);
     dx=mix(dx,vw*(-.388+.021*Math.cos(path)),room);
     dy=mix(dy,vh*(.021+.066*Math.sin(path)),room);
    }
   }
   if(i===amber){
    style.walk=true;
    style.bright=1.44;
    style.color=5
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
       scale=mix(scale,.174,seated)
     }
   }
   style.outfit=null;
   const shiftY=lift;
   if(i===amber)pool.position.copy(project(.5+dx/sw,.5+(shiftY*vh-dy)/sh,-2.9));
   style.alpha=presence;
   pos.copy(project(.5+dx/sw,.5+(shiftY*vh-dy)/sh,-.35-dy/vh*3.1));
   up.set(0,.78,.62).normalize();forw.set(Math.sin(A),-Math.cos(A)*up.z,Math.cos(A)*up.y);
   right.copy(up).cross(forw).normalize();q.setFromRotationMatrix(axis.makeBasis(right,up,forw));
   if(!entry.heading)entry.heading=q.clone();
   else if(elapsed>0&&elapsed<.14&&travelDelta<.4&&!(paired&&s>17.9&&s<24.8)){entry.heading.rotateTowards(q,elapsed*6*motions[i].response+travelDelta*.44);q.copy(entry.heading)}
   else entry.heading.copy(q);
   const reach=presence*scale/.246,stretch=(.89+.19*r.seed)*reach,angle=.43+(1-smooth(3.98,6.48,s))*Math.sin(r.sway)*.16;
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
 foot.count=nightShadows.count=shadows;
 foot.instanceMatrix.needsUpdate=nightShadows.instanceMatrix.needsUpdate=true;
 pedestrians.update();renderer.render(scene,camera)
}

return draw
};
