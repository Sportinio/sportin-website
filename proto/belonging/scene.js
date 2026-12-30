window.createScene=function(canvas,sheet){
'use strict';
const T=THREE,PI=Math.PI,TAU=PI*2,vec=(...v)=>new T.Vector3(...v),quat=()=>new T.Quaternion(),m4=()=>new T.Matrix4(),mix=(a,b,t)=>a+(b-a)*t,clamp=x=>Math.min(1,Math.max(0,x)),smooth=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
let seed=151;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:true});
const scene=new T.Scene(),camera=new T.PerspectiveCamera(39,16/9,.025,80);
const sw=14,sh=7.875,cx=.69,cz=11;
const project=(x,y,z)=>vec((x-cx)*sw*(1-z/cz),(.5-y)*sh*(1-z/cz),z);
function tex(make,w,h){
 let cv=document.createElement('canvas');cv.width=w;cv.height=h;make(cv.getContext('2d'),w,h);let map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;return map
}
const n=85,runners=[];
function makePedestrians(image){
 const count=image.naturalWidth/(16*64);
 if(image.naturalHeight!==3200||!Number.isInteger(count)||count<1)throw Error('Unexpected crowd atlas dimensions');
 const map=new T.Texture(image);map.flipY=false;map.premultiplyAlpha=true;
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.needsUpdate=true;
 const quad=new T.PlaneGeometry(1,1);
 const g=new T.InstancedBufferGeometry();
 g.setIndex(quad.index);g.setAttribute('position',quad.getAttribute('position'));g.setAttribute('uv',quad.getAttribute('uv'));
 function stream(key,width){
  const v=new T.InstancedBufferAttribute(new Float32Array(85*width),width).setUsage(T.DynamicDrawUsage);
  g.setAttribute(key,v);return v;
 }
 const footPos=stream('footPos',4),pose=stream('pose',4),top=stream('suit',4),alpha=stream('alphaFactor',1);
 const vertexShader=`
 attribute vec4 footPos,pose;
 attribute vec4 suit;
 attribute float alphaFactor;
 uniform float shade;
 varying vec2 coord;
 varying vec4 style;
 varying vec4 dye;
 varying float opacity;
 void main(){
   coord=vec2(uv.x,1.-uv.y);
   style=pose;dye=suit;opacity=alphaFactor;
   vec2 local=(uv-vec2(.5,.18))*vec2(.8,1.)/.84;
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
 uniform float cols,shade;
 varying vec2 coord;
 varying vec4 style;
 varying vec4 dye;
 varying float opacity;
 vec4 sampleFrame(float heading,float key){
  vec2 tile=vec2(style.x*16.+mod(heading,16.),style.y+mod(key,20.));
  // Constrain the footprint inside a tile at every mip level. RGB is
  // premultiplied before sampling, so transparent edges stay neutral.
  vec2 cell=clamp(coord,vec2(.036,.029),vec2(.964,.971));
  vec4 p=texture2D(frames,(tile+cell)/vec2(cols,40.),-.32);
  if(shade<.5){
   float green=max(0.,p.g-max(p.r,p.b));
   float fabric=smoothstep(.04,.19,green/max(p.a,.003));
   vec3 tint=dye.rgb*(green*1.14)+vec3(min(p.r,p.b))*.74;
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
    gl_FragColor=vec4(min(vec3(1.),rgb*dye.a*vec3(1.02,1.04,1.10)),opacity*min(1.,sampleColor.a*1.11));
  }
 }`;
 function pass(shade){
  let mat=new T.ShaderMaterial({vertexShader,fragmentShader,uniforms:{frames:{value:map},cols:{value:16*count},shade:{value:shade}},transparent:true,side:shade?T.BackSide:T.FrontSide,depthWrite:false});
  const m=new T.Mesh(g,mat);m.frustumCulled=false;m.renderOrder=shade?1:2;scene.add(m);
 }
 pass(1);pass(0);
 const colors=[[1,.18,.17],[1,.81,.11],[.03,.86,.89],[.72,.46,1],[.21,1,.65],[1,.42,.09],[1,.29,.67],[.41,.7,1]];
 const order=[],entries=Array.from({length:85},()=>({}));
 return {
  set(i,pos,scale,orientation,cycle,options,white){
   const person=entries[i];
   // Local forward +Z turns toward +X as heading increases. Undo
   // foreshortening of the ground axis before selecting a camera.
   const dir=forw.set(0,0,1).applyQuaternion(orientation);
   person.heading=mod(Math.atan2(dir.x,dir.z/.78)*16/TAU,16);
   person.frame=mod(cycle,1)*20;
   person.actor=(i*3+Math.floor(i/5)*2)%count;
   person.options=options;person.white=white;
   person.x=pos.x;person.y=pos.y;person.z=pos.z;person.size=scale;
   order.push(person)
  },
  update(){
   order.sort((a,b)=>a.z-b.z);
   g.instanceCount=order.length;
   for(let j=0;j<order.length;j++){
    const a=order[j],o=a.options,shade=colors[o.color],f=smooth(.08,.84,o.mix);
    footPos.setXYZW(j,a.x,a.y,a.z,a.size);
    pose.setXYZW(j,a.actor,o.walk?0:20,a.heading,a.frame);
    alpha.setX(j,o.alpha);top.setXYZW(j,mix(a.white?1:.08,shade[0],f),mix(a.white?1:.35,shade[1],f),mix(1,shade[2],f),o.bright);
   }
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
const nightShadows=blobs(0x00010d,scene,n),foot=blobs(0x00010a,scene,n);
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
  ax=(.439+rand()*.554-cx)*sw;ay=(.416-.828*rand())*sh;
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
// Each person stays on one continuous path. Turns beyond the frame keep
// arrivals and departures connected, including when a pair leaves the scene.
const hz=60,dt=1/hz,west=(.43-cx)*sw;
let simTick=-1,lastDraw=-1,lastScroll=0;
const naturalWalk=saved.map(e=>e.style.walk);
function resetSeeds(){
 for(const g of groups){
  g.walk=naturalWalk[people.indexOf(g)];
  g.cruise=g.walk?.14+.03*g.key:.398+.101*g.key;
  g.x=g.ax;g.y=g.ay;
  g.direction=g.theta;
  if(g.x<west+.61&&Math.sin(g.theta)<0)g.direction=-g.theta;
  g.turn=0;g.speed=g.cruise;
  g.vx=Math.sin(g.direction)*g.speed;g.vy=-Math.cos(g.direction)*g.speed;
  g.leg=0;g.exit=-1;g.exitHeading=g.direction;
 }
 people.forEach((a,i)=>{
  a.stride=(.228+runners[i].seed*.035)*(a.child?.71:1)*(naturalWalk[i]?1.45/1.68:2.25/1.68);
  a.cycles=0;

 });
 simTick=0;
}
function integrateSeeds(px,py,pointer){
 const t=simTick*dt;
 for(const g of groups){
  const u=Math.sin(g.direction),v=-Math.cos(g.direction);
  g.bias=.052*Math.sin(t*.8+g.id*2.7)+.031*Math.sin(t*1.36+g.theta);
  g.brake=1;
  // A soft exclusion zone leaves the headline clear. Nobody bounces off it.
  const margin=g.x-west+g.offset;
  if(margin<.88){
   const push=1-smooth(.11,.88,margin);
   g.bias+=push*(v>0?-1:1)*1.6*clamp(.65-u);
   if(u<0)g.brake=Math.min(g.brake,.12+.88*smooth(.06,.68,margin));
  }
  // Keep the opening pair in shot, including on a long idle visit.
  if(g===people[amber]){
   const ox=g.x-.43,oy=g.y;
   const proximity=Math.max(Math.abs(ox)/2.86,Math.abs(oy)/2.72);
   const target=Math.atan2(-ox,oy);
   const delta=target-g.direction;
   g.bias+=smooth(.54,.91,proximity)*2.3*Math.atan2(Math.sin(delta),Math.cos(delta));
  }
  // Choose an inward heading only after passing beyond a masked edge.
  if(g.exit<0&&(g.x>4.84||Math.abs(g.y)>4.47)){
   g.leg++;
   const targetX=.11+2.35*Math.sin(2.29*g.leg+.7*g.id);
   const targetY=2.74*Math.cos(1.81*g.leg+1.3*g.id);
   g.exitHeading=Math.atan2(targetX-g.x,g.y-targetY);
   g.exit=Math.sign(Math.sin(g.exitHeading-g.direction))>0?1:0;
  }
  if(g.exit>=0){
   const delta=Math.atan2(Math.sin(g.exitHeading-g.direction),Math.cos(g.exitHeading-g.direction));
   if(Math.abs(delta)>.09){
    g.bias=(g.exit?1:-1)*Math.min(1.55,Math.abs(delta)*2.1);
    g.brake=Math.max(.31,1-Math.abs(delta)*.39)
   }else if(g.x<4.64&&Math.abs(g.y)<4.34)g.exit=-1;
   else g.bias=delta*1.6
  }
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
    if(g.exit>=0)continue;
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
  const turnLimit=g.walk?.93:1.29,turnRate=g.walk?1.62:2.33;
  const target=Math.max(-turnLimit,Math.min(turnLimit,g.bias));
  g.turn+=Math.max(-turnRate*dt,Math.min(turnRate*dt,(target-g.turn)*dt*5.8));
  let desired=g.cruise*g.brake*(1-.225*Math.abs(g.turn));
  const dv=(g.walk?.29:.69)*dt;
  g.speed+=Math.max(-dv,Math.min(dv,(desired-g.speed)*dt*6.8));
  g.direction+=g.turn*dt;
  g.vx=Math.sin(g.direction)*g.speed;g.vy=-Math.cos(g.direction)*g.speed;
  g.x+=g.vx*dt;g.y+=g.vy*dt;
 }
 for(const a of people){
  const g=a.parent||a;
  // Outside partners travel farther through a turn. Count each footfall
  // from that person's own travel rather than the group's average speed.
  a.cycles+=Math.abs(g.speed-a.offset*g.turn)*dt/a.stride;
 }
 simTick++;
}
function updateSeeds(t,px=0,py=0,pointer=0){
 const target=Math.max(0,Math.floor(t*hz+1e-7));
 if(simTick<0||target<simTick)resetSeeds();
 while(simTick<target)integrateSeeds(px,py,pointer);
}
// A single ground-space coordinate system ties the linework and feet together.
const ux=.698,uy=Math.sqrt(1-ux*ux),sx=-1.24,sy=-1.52,length=4.96;
function lane(s,l){return [sx+s*ux+l*uy,sy+s*uy-l*ux]}
function surface(texture,w,h,z,order){
 const tile=new T.Mesh(new T.PlaneGeometry(w*(1-z/cz),h*(1-z/cz)),new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false}));
 tile.renderOrder=order;tile.position.z=z;scene.add(tile);return tile
}
const track=surface(tex((c,w,h)=>{
 c.translate(w*.5,h*.5);c.scale(w/12,w/12);c.translate(sx,-sy);c.rotate(-Math.atan2(uy,ux));
 const fill=(color,x,y,a,b)=>{c.fillStyle=color;c.fillRect(x,y,a,b)};
 for(let i=0;i<8;i++){
   const y=-2.08+i*.52;
   fill(i%2?'#5087ff22':'#5d97ff18',-5,y,16,.52);
   c.font='600 .235px sans-serif';c.textAlign='center';c.textBaseline='middle';
   c.save();c.translate(-1.16,y+.26);c.rotate(Math.PI/2);c.fillStyle='#cee7ffa8';c.fillText(String(i+1),0,0);c.restore();
   for(let j=0;j<10;j++)fill('#d4edff99',j*.496,y,.011,.049);
 }
 for(let i=0;i<=8;i++){
   let edge=i===0||i===8;
   fill(edge?'#c9e8ffca':'#c6def379',-5,-2.08+i*.52,16,edge?.017:.01)
 }
 for(let x of [.14,length]){
   c.shadowColor='#2392ff';c.shadowBlur=27;fill('#61baff',x-.03,-2.1,.06,4.2);
   c.shadowBlur=10;fill('#edfcff',x-.02,-2.1,.04,4.2);c.shadowBlur=0
 }
 for(let i=0;i<64;i++)for(let j=0;j<2;j++)fill((i+j)%2?'#0c203b':'#f3fcff',length+.025+j*.065,-2.08+i*.065,.065,.065);
 const fade=c.createLinearGradient(-1.95,0,6.12,0);
 fade.addColorStop(0,'transparent');fade.addColorStop(.21,'white');fade.addColorStop(.86,'white');fade.addColorStop(1,'transparent');
 c.globalCompositeOperation='destination-in';fill(fade,-6,-5,18,10)
},3072,2304),12,9,-3,-4);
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
let clock=0,arranged=false,hover=0;
function pin(array,person,test){
 const j=array.findIndex(test);
 [array[j],array[person]]=[array[person],array[j]]
}
function organize(){
 // Pair nearby people to grid positions, then uncross their routes.
 const places=people.map((a,i)=>{
   const row=i%4,col=i>>2,r=runners[i],side=(col-10.35)*.19+(row%2)*.058;
   const start=-.1-row*.208-.035*r.seed;
   const [x,y]=lane(start,side);
   const focus=col===5&&row===3;
   const distance=focus?1.13:5.65-row*.91-.98*r.seed-.44*(.5+.5*Math.sin(col*2.7));
   return {i,x,y,start,side,focus,distance:i===27?2.36:distance,delay:.329+.023*r.phase+.006*row,drift:(r.phase-.5)*.136};
 });
 const origins=people.map(a=>{let b=a.parent||a;return [b.x+Math.cos(b.direction)*a.offset,b.y+Math.sin(b.direction)*a.offset]});
 for(let k=0;k<16;k++){
  let changed=false;
  for(let i=0;i<n;i++)for(let j=0;j<i;j++){
   const a=places[i],b=places[j],u=origins[i],v=origins[j];
   if((a.x-b.x)*(u[0]-v[0])+(a.y-b.y)*(u[1]-v[1])<0){
    places[i]=b;places[j]=a;changed=true
   }
  }
  if(!changed)break;
 }
 pin(places,amber,a=>a.focus);pin(places,white,a=>a.i===27);
 people.forEach((a,i)=>{a.place=places[i]});
 arranged=true
}
// The three circuits are arc-length parametrized. Both ribbons and athletes
// sample the same ground curves, so they stay aligned even on a bend.
const bikes=window.createCycles?.(scene,24);
const rad=.626,straight=4.62,lap=2*straight+TAU*rad,corner=PI*rad*.5;
function circuit(k,d){
 let s=mod(d+lap-corner,lap),x,y;
 if(s<straight){x=s-straight*.5;y=rad}
 else if(s<straight+corner*2){
  let a=(s-straight)/rad;x=straight*.5+rad*Math.sin(a);y=rad*Math.cos(a);
 }else if(s<2*straight+corner*2){x=1.5*straight+2*corner-s;y=-rad}
 else{let a=(s-2*straight-2*corner)/rad;x=-straight*.5-rad*Math.sin(a);y=-rad*Math.cos(a)}
 const wave=.105*Math.sin(.93*x+k*.45)+.037*x;
 return [.518+x,(.255-.26*k)*sh+y+wave]
}
const colors=[[.24,.81,1],[.20,.46,1],[.49,.42,1]];
const circuits=[],branches=[];
function ribbon(path,color,branch){
 const geo=new T.PlaneGeometry(1,1,320,1),points=geo.attributes.position;
 for(let j=0;j<=320;j++){
  const u=j/320,[x,y]=path(u),[x1,y1]=path(u+.0002),[x0,y0]=path(u-.0002);
  const a=Math.atan2(y1-y0,x1-x0);
  for(let row=0;row<2;row++){
   const off=(row-.5)*(branch?.64:.94);
   points.setXYZ(j+row*321,(x-off*Math.sin(a))*(1+2.7/cz),(y+off*Math.cos(a))*(1+2.7/cz),-2.7)
  }
 }
 const uniforms={tone:{value:vec(...color)},open:{value:0},amount:{value:0},flow:{value:0},goal:{value:0},target:{value:.29},hit:{value:0},medal:{value:vec()},race:{value:0},spur:{value:+branch}};
 const material=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,...luminous,
 vertexShader:'varying vec2 tile; void main(){tile=uv; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
 fragmentShader:`
 varying vec2 tile; uniform vec3 tone; uniform float open,amount,flow,goal,spur,target,hit,race;uniform vec3 medal;
 float line(float d,float w){return 1.-smoothstep(w,w+fwidth(d)*.94,d);}
 void main(){
   float u=tile.x,v=abs(tile.y-.5)*2.;
   float head=abs(u-open);
   float vis=1.-smoothstep(open-.041,open+.005,u);
   float progress=target;
   float on=1.-smoothstep(progress-.02,progress+.006,u);
   float train=pow(.5+.5*cos((u-flow)*18.849556),9.);
   float beam=exp(-v*5.);
   float pulse=exp(-head*54.)*(1.-smoothstep(.97,1.03,open));
   vec3 tint=tone;
   float light=beam*(.17+.28*train+.23*on)+line(v,.009)*(.37+.44*on)+pulse*beam*3.5;
   if(spur<.5){
     float edge=line(abs(v-.36),.005);
     float tick=line(abs(fract(u*72.+.5)-.5),.014)*smoothstep(.24,.26,v)*(1.-smoothstep(.36,.39,v));
     float gate=line(abs(u-progress),.0014)*(1.-smoothstep(.36,.42,v));
     light+=edge*(.23+.36*on)+tick*.7+gate*.88+.07*(1.-smoothstep(.36,.38,v));
     light+=.66*exp(-abs(u-progress)*155.-v*2.);
     tint+=vec3(.36,.27,.15)*(train+gate);
     float reach=abs(fract(u-progress+.5)-.5);
     float wave=exp(-abs(reach-hit*.28)*70.)*(1.-smoothstep(.18,1.,hit))*smoothstep(.0,.09,hit);
     tint=mix(tint,medal+vec3(.19,.12,.08)*gate,race*max(wave,exp(-reach*75.)));
     light+=race*(wave*(beam+.31*edge)+.24*exp(-reach*90.)*beam);
     float squares=mod(floor(tile.y*22.)+floor((u-progress)*720.),2.);
     light+=race*line(abs(u-progress),.0032)*(1.-smoothstep(.34,.38,v))*(.21+.53*squares);
   }else{
     tint=mix(vec3(1.,.51,.12),tone,smoothstep(.22,.91,u));
     light+=.44*beam+.24*line(v,.018);light*=.27+.73*smoothstep(.00,.14,u);
   }
   float opacity=clamp(light,0.,1.)*(1.-smoothstep(.62,1.,v));
   gl_FragColor=vec4(tint*min(1.44,max(light,1.)),amount*vis*opacity);
 }`});
 const mesh=new T.Mesh(geo,material);mesh.frustumCulled=false;mesh.renderOrder=-3;scene.add(mesh);
 return {mesh,uniforms}
}
const spotlight=lane(-.1-3*.208-.035*runners[23].seed+1.13,(5-10.35)*.19+.058);
function branchPoint(k,u){
 const [x0,y0]=spotlight,[ex,ey]=circuit(k,0);
 const v=1-u,depth=[1.05,.045,-.56][k];
 return [x0*v**3+3*(x0+[.38,-.27,-.02][k])*u*v*v+3*(ex+[ -.18,.18,.11][k])*u*u*v+ex*u**3,
  y0*v**3+3*(y0+[.59,.18,-.51][k])*u*v*v+3*(ey-depth)*u*u*v+ey*u**3];
}
for(let k=0;k<3;k++){
 circuits.push(ribbon(u=>circuit(k,u*lap),colors[k],false));
 branches.push(ribbon(u=>branchPoint(k,u),colors[k],true))
}
const speeds=[.178,.454,.878],offsets=[0,0,0],counts=[32,29,24];
const medals=[[1,.56,.20],[.79,.9,1],[1,.81,.21]],crossings=[1.89,1.985,2.071],lead=[0,6,9];
const pace=[.211,.188,.196],echoes=[];
function marker(k,j){return lap*(j+.087*Math.sin(j*13.4))/counts[k]}
// The three arrivals are keyed to distance, including the acceleration out
// of the branch. Scrubbing back through a finish rewinds the same steps.
function travelTo(p,k){
 const u=Math.min(p,2.4498),s=Math.max(0,u-1.548);
 const x=clamp((u-2.16)/.29),blend=.29*x*x*x*(1-.5*x);
 return 15.35*(pace[k]*(s<.08?s*s/.16:s-.04)+(speeds[k]-pace[k])*blend);
}
const gates=lead.map((j,k)=>marker(k,j)+travelTo(crossings[k],k));
for(let k=0;k<3;k++){
 const [x,y]=circuit(k,gates[k]);
 const uniforms={tint:{value:vec(...medals[k])},age:{value:0},fade:{value:0}};
 const mat=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,...luminous,
   vertexShader:'varying vec2 tile;void main(){tile=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`
    varying vec2 tile;uniform vec3 tint;uniform float age,fade;
    void main(){
     vec2 p=tile*2.-1.;float d=length(p);
     float halo=exp(-5.3*d);
     float r=.052+.83*(1.-pow(1.-age,2.));
     float ripple=(exp(-abs(d-r)*86.)+.36*exp(-abs(d-r*.74)*105.))*(1.-smoothstep(.21,1.,age));
     float glow=halo*(1.+.39*(1.-age))+.83*ripple;
     gl_FragColor=vec4(tint+vec3(.19,.12,.07)*ripple,fade*min(1.,glow)*(1.-smoothstep(.86,1.,d)));
    }`});
 const mesh=new T.Mesh(new T.PlaneGeometry(1.97,1.97),mat);
 mesh.position.copy(project(cx+x/sw,.5-y/sh,-2.61));mesh.renderOrder=-2;scene.add(mesh);
 echoes.push({mesh,uniforms});
}
function distribute(){
 const targets=[];
 for(let k=0;k<3;k++)for(let j=0;j<counts[k];j++){
  const distance=marker(k,j);
  const [x,y]=circuit(k,distance);targets.push({k,j,x,y,distance})
 }
 const origins=people.map(a=>lane(a.place.start+a.place.distance,a.place.side));
 const hero=people.findIndex(a=>a.place.focus);
 [targets[hero],targets[0]]=[targets[0],targets[hero]];
 for(let pass=0;pass<24;pass++){
  let changed=false;
  for(let i=0;i<n;i++)for(let j=0;j<i;j++){
   if(i===hero||j===hero)continue;
   const a=targets[i],b=targets[j],u=origins[i],v=origins[j];
   const gain=(a.x-b.x)*(u[0]-v[0])+(a.y-b.y)*(u[1]-v[1]);
   if(gain<-.00001){targets[i]=b;targets[j]=a;changed=true}
  }
  if(!changed)break;
 }
 pin(targets,white,a=>a.k===0&&a.j===31);
 people.forEach((a,i)=>{a.target=targets[i];a.extra=0;a.prev=null});
 offsets.fill(0)
}
// Story progress is separate from the original race clock. Pausing the race
// preserves every foot position as the connections between people disappear.
const paths=new T.BufferGeometry(),edges=new T.LineSegments(paths,new T.LineBasicMaterial({color:0x72baff,transparent:true,opacity:0,depthWrite:false}));
edges.frustumCulled=false;edges.renderOrder=-2;scene.add(edges);
const bluewave=surface(tex((c,w,h)=>{
 const g=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);
 ['#329aff00','#2090ff21','#6bcfffc7','#1857f900'].forEach((col,i)=>g.addColorStop([0,.81,.925,1][i],col));
 c.fillStyle=g;c.fillRect(0,0,w,h)
},512,512),1,1,-2.62,-2);
Object.assign(bluewave.material,luminous);
const glow=blobs(0x408fff,scene,n);
Object.assign(glow.material,luminous);
function connections(){
 const origins=people.map(a=>lane(a.place.start+a.place.distance,a.place.side));
 const hero=people.findIndex(a=>a.place.focus),coords=[];
 people.forEach(a=>{a.partner=0});
 origins.forEach(([x,y],i)=>{
  const neighbors=origins.map(([x0,y0],j)=>({j,r:Math.hypot(x0-x,y0-y)})).sort((a,b)=>a.r-b.r);
  const a=people[i];
  a.distanceToLight=Math.hypot(x-spotlight[0],y-spotlight[1]);
  a.shade??=saved[i].style.color;

  if(i===hero){
   people[neighbors[1].j].partner=1;
   people[neighbors[2].j].partner=2
  }
  for(const near of neighbors.slice(1,4)){
   const [u,v]=origins[near.j];
   if(near.r<1.17)coords.push(x,y,-2.5,u,v,-2.5)
  }
 });
 const factor=1+2.5/cz;
 for(let j=0;j<coords.length;j++)if(j%3!==2)coords[j]*=factor;
 paths.setAttribute('position',new T.Float32BufferAttribute(coords,3));
}
function ring(k,u){
 const a=TAU*u;
 return [.42-(3.04+(k-1)*.201)*Math.cos(a),(2.37+(k-1)*.197)*Math.sin(a)]
}
const teamLoop=ribbon(u=>ring(1,u),[.18,.53,1],false);
const teamColors=[[.19,.74,1],[1,.44,.12]];
const bands=[0,2].map((k,i)=>ribbon(u=>ring(k,u),teamColors[i],false));
let print;
function makePrint(){
 const n=1800,per=150,grooves=20,arches=[],runners=[],group=new T.Group();
 scene.add(group);
 const glows=blobs(0x3a6fff,group,n),shadows=blobs(0x00010d,group,n),crowd=window.createCrowd(group,n);
 let seed=151;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const finger=vec(),q2=quat();
for(let j=0;j<grooves;j++){
 const r=.017+j*.027;
 let pts=[];
 for(let k=0;k<=128;k++){
  const u=k/128,theta=clamp((u-.25)*2)*PI,a=Math.max(0,(.25-u)*4),b=Math.max(0,(u-.75)*4);
  let d=a+b,h=.61-Math.sin(theta)*r*1.48+d*.65;
  let x=.879-r*.795*Math.cos(theta)-d*.113-.155*(h-.61)+.039*Math.sin(7*h+1.6*r)+.034*Math.cos(5*h+1.5*r);
  pts.push(project(x,h,-.35+(.5-h)*-3.1));
 }
 let curve=new T.CatmullRomCurve3(pts),g=[];
 for(let k=0;k<=256;k++){
  const s=k/256,point=curve.getPointAt(s),D=curve.getTangentAt(s).multiplyScalar(j%2?-1:1);
  const F=vec(D.x,D.y,D.z-.38*D.y).normalize(),R=vec(0,.78,.62).cross(F).normalize(),N=F.clone().cross(R);
  const q=quat().setFromRotationMatrix(axis.makeBasis(R,N,F));g.push({point,q})
 }
 arches.push(g)
}
for(let i=0;i<n;i++){
 let l=i%12,j=Math.floor(i/12),g=i%grooves,k=Math.floor(i/grooves),wave=2.35*Math.sin(j*.067);
 const white=rand()<.067||Math.abs(l-5-wave)<1.54||((l===10||l===11)&&rand()<.65);
 runners.push({s:(j+(l%2)*.49+rand()*.28)/per,dl:(l-5.5)*.11+.018*(rand()-.5),scale:.225+rand()*.035,white,phase:rand(),arch:g,seq:(k+rand()*.34+3.16*Math.sin(g))/90,seed:rand(),night:g%5===1||rand()<.286});
}

 for(let i=0;i<n;i++)runners[i].source=vec(...ring(i%3,i*.618034),0);
 return function show(t,s){
  group.visible=s>6.015;
  if(!group.visible)return;
  const amount=smooth(6.015,6.53,s);
  glows.material.opacity=.21*amount;shadows.material.opacity=.59*amount;
  let idx=0;
  for(let i=0;i<n;i++){
   const a=runners[i];
   const r=smooth(6.015+a.seed*.241,6.346+a.phase*.192,s);
   if(r<.012)continue;
  const lane=arches[a.arch],slot=((a.seq+1+t*.0058*(a.arch%2?-1:1))%1+1)%1*256;
  const k=Math.floor(slot),j=slot-k,from=lane[k],to=lane[k+1];
  finger.copy(from.point).lerp(to.point,j);
  q2.copy(from.q).slerp(to.q,j);
  // Close the route below the frame. A raw modulo wrap would teleport
  // a pedestrian during a partially completed scroll transition.
  if(slot<10||slot>246){
   const f=smooth(246,266,slot<10?slot+256:slot);
   finger.copy(lane[246].point).lerp(lane[10].point,f);
   q2.copy(lane[246].q).slerp(lane[10].q,f);
  }
  finger.x+=(a.seed-.5)*.029;finger.y+=.016*Math.sin(t+a.seed*6);

   const scale=(.228+a.seed*.035)*Math.sqrt(r);
   pos.copy(a.source).lerp(finger,r);
   const px=pos.x-pointer.x,py=pos.y-pointer.y,radius=Math.hypot(px,py);
   const spread=hover*amount*Math.exp(-radius*radius*1.27);
   pos.x+=spread*.5*px/(.17+radius);
   pos.y+=spread*.5*py/(.17+radius);
   const wave=smooth(6.45,6.53,s)*(1-smooth(6.56,6.82,s))*
     Math.exp(-4*Math.abs(Math.hypot(pos.x-.46,pos.y+.21)-Math.max(0,s-6.46)*15));
   m.compose(pos,q2,scl.setScalar(scale));
   crowd.set(i,m,a.night,a.phase,false);
   m.makeScale((.24+.52*spread+.58*wave)*r,(.24+.52*spread+.58*wave)*r,1).setPosition(pos);glows.setMatrixAt(idx,m);
   v.copy(pos);v.x-=.207*r;v.y-=.107*r;v.z-=.09;
   flatQ.setFromAxisAngle(vecZ,.43);
   m.compose(v,flatQ,scl.set(.736*r,.068*r,1));shadows.setMatrixAt(idx++,m)
  }
  glows.count=shadows.count=idx;
  glows.instanceMatrix.needsUpdate=shadows.instanceMatrix.needsUpdate=true;
  crowd.update(t,1)
 }
}
function draw(t,p,x=.5,y=.5,levels=[0,0,0],s=p>1?p+2:p){
 const elapsed=t-lastDraw,travelDelta=Math.abs(p-lastScroll),reverse=p<lastScroll;
 const slew=elapsed>0&&elapsed<.14&&travelDelta<.12;
 if(lastDraw<0||elapsed<0){clock=t;arranged=false;simTick=-1}
 else clock+=elapsed*(1-smooth(.036,.088,p));
 lastDraw=t;lastScroll=p;
 const width=canvas.clientWidth||innerWidth,height=canvas.clientHeight||innerHeight;
 if(width!==W||height!==H){
  W=width;H=height;ratio=W/H;renderer.setPixelRatio(Math.min(1.5,devicePixelRatio,1750/W));renderer.setSize(W,H,false);
  camera.aspect=ratio;camera.fov=360/PI*Math.atan(Math.max(sh,sw/ratio)/2/cz);
 }
 camera.setViewOffset(W,H,-(cx-.5)*W,0,W,H);
 camera.position.set(0,0,cz);camera.updateProjectionMatrix();camera.updateMatrixWorld();

 const lit=smooth(.74,.97,p),ready=smooth(.04,.31,p);
 track.material.opacity=smooth(.04,.25,p)*(1-.84*lit);track.visible=track.material.opacity>0;
 poolPower.value=lit*.667;pool.visible=lit>0;
 nightShadows.material.opacity=.65;foot.material.opacity=.81;
 updateSeeds(clock,(x-cx)*sw,(.5-y)*sh,1-smooth(.015,.16,p));
 if(p<=.04)arranged=false;
 else if(!arranged){organize();distribute();connections()}
 const focusProgress=smooth(1.015,1.589,p),sports=smooth(2.16,2.45,p);
 const dissolve=smooth(1.05,1.38,p);
 track.material.opacity*=1-dissolve;
 poolPower.value*=1-.24*smooth(1.29,1.73,p);
 for(let k=0;k<3;k++){
   const branch=branches[k],loop=circuits[k],a=branch.uniforms,b=loop.uniforms;
   a.open.value=k===0?focusProgress:smooth(1.23+.045*k,1.4+.045*k,p);
   a.amount.value=smooth(1,1.12,p)*(1-smooth(1.505,1.63,p));
   a.flow.value=t*.32;
   b.open.value=1.055*smooth(1.27+.057*k,1.537+.04*k,p);
   b.amount.value=smooth(1.27+.057*k,1.38+.057*k,p);
   b.goal.value+=(levels[k]-b.goal.value)*(elapsed<=0?1:1-Math.exp(-elapsed*9));
   branch.mesh.visible=a.amount.value>0;loop.mesh.visible=b.amount.value>0;
   const stamp=crossings[k],flash=echoes[k];
   b.medal.value.set(...medals[k]);b.race.value=1-sports;
   b.target.value=mix(gates[k]/lap,.29+.284*b.goal.value,sports);
   b.hit.value=clamp((p-stamp)/.154);
   flash.uniforms.age.value=clamp((p-stamp)/.112);
   flash.uniforms.fade.value=smooth(stamp-.009,stamp+.005,p)*(1-.68*smooth(stamp+.032,stamp+.123,p))*(1-sports);
   flash.mesh.visible=flash.uniforms.fade.value>0;
   if(p<=2.13)offsets[k]=0;
   else if(p>=2.4498&&elapsed>=0&&elapsed<.2)offsets[k]+=elapsed*speeds[k];
   const shift=mod(offsets[k]+lap*.5,lap)-lap*.5;
   loop.distance=travelTo(p,k)+smooth(2.13,2.4498,p)*shift;
   b.flow.value=loop.distance/lap+.026*t;
 }
 const isolation=s>1&&s<3;
 pointer.set((x-cx)*Math.max(sw,sh*ratio),(.5-y)*Math.max(sh,sw/ratio),0);
 const moved=Math.abs(x-.5)+Math.abs(y-.5)>.004&&x>.43;
 hover+=((moved?1:0)-hover)*(1-Math.exp(-Math.max(0,elapsed)*6));
 cursor.visible=hover>.001;cursor.material.opacity=.127*hover;
 m.makeScale(2.42,2.42,1).setPosition(pointer.x,pointer.y,-.4);
 cursor.setMatrixAt(0,m);cursor.instanceMatrix.needsUpdate=true;
 // Rewind the same field of entrants along their original paths.
 const race=p<.318||p>=.8?p:p<.442?mix(.318,.8,(p-.318)/.124)
   :p<.484?mix(.8,.318,smooth(.442,.484,p))
   :p<.565?mix(.318,.8,(p-.484)/.081)
   :p<.62?mix(.8,.318,smooth(.565,.62,p)):mix(.318,.8,(p-.62)/.18);
 const attention=smooth(2.396,2.52,s)*(1-smooth(2.56,2.719,s));
 const reconnect=smooth(2.72,2.998,s);
 const team=smooth(4.466,4.914,s),match=smooth(4.968,5.25,s);
 const closing=smooth(5.975,6.385,s);
 const links=smooth(1.025,1.235,s)*(1-smooth(1.345,1.7,s));
 const signal=smooth(2.702,2.789,s)*(1-smooth(2.925,3,s));
 edges.visible=isolation&&links+signal>0;edges.material.opacity=.39*links+.43*signal;
 bluewave.visible=signal>0;
 if(bluewave.visible){
   bluewave.position.copy(project(cx+spotlight[0]/sw,.5-spotlight[1]/sh,-2.62));
   bluewave.scale.setScalar((.085+14.2*reconnect)*(1+2.62/cz));
   bluewave.material.opacity=.74*signal
 }
 glow.visible=isolation;glow.material.opacity=.46*links+.54*signal+.48*attention;
 track.material.opacity*=1-smooth(1.078,1.52,s)*(1-smooth(2.929,3,s));
 poolPower.value*=(1-.84*team)*(1-closing);
 for(const loop of circuits)loop.uniforms.amount.value*=1-team;
 [teamLoop,...bands].forEach((loop,index)=>{
   const u=loop.uniforms;
   u.open.value=1.055;u.goal.value=0;
   u.amount.value=team*(1-closing)*(index===0?1-.87*match:.88*match);
   u.flow.value=t*(index===2?.055:.045);
   u.target.value=index===0?.73:index===1?.79:.61;
   loop.mesh.visible=u.amount.value>0
 });
 const along=Math.atan2(ux,-uy);
 for(let i=0;i<n;i++){
   const a=people[i],b=a.parent||a,r=runners[i],entry=saved[i],style=entry.style;
   const scale=(.228+r.seed*.035)*(a.child?.71:1);
   let A=b.direction,dx=b.x+Math.cos(A)*a.offset,dy=b.y+Math.sin(A)*a.offset;
   let phase=r.phase+a.cycles;
   style.walk=b.walk;style.bright=1;style.alpha=1;style.cycle=0;
   let presence=1;
   if(arranged){
    const l=a.place,dist=Math.hypot(l.x-dx,l.y-dy);
    const form=smooth(.04+.014*r.seed,.263+.016*r.phase,p);
    const face=Math.atan2(l.x-dx,dy-l.y);
    const bearing=face+Math.atan2(Math.sin(along-face),Math.cos(along-face))*smooth(.21,.279,p);
    A+=Math.atan2(Math.sin(bearing-A),Math.cos(bearing-A))*smooth(.04,.085,p);
    const u=clamp((race-l.delay)/(l.focus?.275:.753+.035*r.phase-l.delay-.014*smooth(5.26,5.40,l.start+l.distance)));
    const progress=u*u*(3-2*u);
    const travel=l.distance*progress;
    const [tx,ty]=lane(l.start+travel,l.side+l.drift*Math.sin(progress*PI));
    dx=mix(dx,tx,form);dy=mix(dy,ty,form);
    const gathering=dist>1.3,walking=l.focus||l.distance<2.1;
    const step=scale*(gathering?2.25:1.45)/1.68;
    phase+=dist*form/step+travel/(scale*(walking?1.45:2.25)/1.68);
    style.walk=p<.065?b.walk:p<.28?!gathering:race<l.delay||walking||u>.948;
    if(p>1){
     const {k,j,distance}=a.target;
     const formStart=1.244+k*.034+r.seed*.045;
     const formEnd=1.595+k*.034+r.phase*.038;
     const join=smooth(formStart,formEnd,p);
     const d=distance+circuits[k].distance+(i===white?.132*smooth(1.626,1.886,p):0);
     let [fx,fy]=circuit(k,d),[tx,ty]=circuit(k,d+.008);
     if(team>0){
       const [rx,ry]=ring(k,d/lap),[nx,ny]=ring(k,(d+.008)/lap);
       fx=mix(fx,rx,team);fy=mix(fy,ry,team);
       tx=mix(tx,nx,team);ty=mix(ty,ny,team);
     }
     const tangent=Math.atan2(tx-fx,fy-ty);
     if(l.focus){
       const [bx,by]=branchPoint(0,focusProgress),[nx,ny]=branchPoint(0,focusProgress+.001);
       dx=bx+focusProgress*(fx-a.target.x);dy=by+focusProgress*(fy-a.target.y);
       const turn=Math.atan2(nx-bx,by-ny);
       A=turn+Math.atan2(Math.sin(tangent-turn),Math.cos(tangent-turn))*smooth(1.52,1.607,p)
     }else{
       const approach=Math.atan2(fx-dx,dy-fy);
       A+=Math.atan2(Math.sin(approach-A),Math.cos(approach-A))*smooth(formStart-.04,formStart+.06,p);
       A+=Math.atan2(Math.sin(tangent-A),Math.cos(tangent-A))*smooth(formEnd-.082,formEnd,p);
       dx=mix(dx,fx,join);dy=mix(dy,fy,join)
     }
     style.walk=k===0||sports<.26+r.phase*.37;
     const cycle=k===2&&bikes?smooth(.15+.18*r.seed,.77+.18*r.seed,sports):0;
     style.cycle=cycle;style.alpha=1-cycle;
     const before=a.prev||lane(l.start+l.distance,l.side);
     const displacement=Math.hypot(dx-before[0],dy-before[1]);
     const stride=scale*mix(style.walk?1.45/1.68:2.25/1.68,2.85,cycle);
     a.extra+=(reverse&&p<2.4498?-1:1)*displacement/stride;
     if(p<1.12)a.extra-=Math.round(a.extra);
     a.prev=[dx,dy];phase+=p<1.12?(a.extra-Math.round(a.extra)) * smooth(1,1.095,p):a.extra;
     if(!l.focus){
       style.bright=1;
       if(j===lead[k])style.bright+=.61*smooth(crossings[k]-.06,crossings[k],p)*(1-smooth(crossings[k]+.022,crossings[k]+.096,p));
     }
    }else if(a.target){a.prev=null;a.extra=0}
    if(l.focus){
      pool.position.copy(project(cx+dx/sw,.5-dy/sh,-2.9));style.bright+=lit*.48
    }else style.bright-=lit*(1-smooth(1.22+r.phase*.085,1.54+r.phase*.1,p))*(.45+.32*smooth(1.3,4.6,l.distance));
   }
   if(arranged){
    style.color=a.shade;
    if(isolation){
      const dim=smooth(1.004,1.26,s)*(1-smooth(2.9,3,s));
      const fall=smooth(1.136+.703*r.seed,1.416+.703*r.seed,s);
      presence=1-fall;
      if(a.partner&&i!==white){
        const departure=1.69+.118*a.partner;
        const leaving=smooth(departure,departure+.277,s);
        dx+=.49*leaving;dy+=.41*leaving;
        phase+=.629*leaving/(scale*.863);
        presence=1-smooth(departure+.107,departure+.294,s)
      }
      if(i===white){
       const leaving=smooth(1.894,2.201,s);
       A+=1.02*smooth(1.64,1.73,s)-1.04*smooth(1.82,1.947,s);
       dx+=1.25*leaving;dy+=1.12*leaving;
       phase+=1.68*leaving/(scale*.863);
       presence=1-smooth(2.007,2.21,s)
      }
      if(a.place.focus)presence=1;
      const response=smooth(a.distanceToLight-.51,a.distanceToLight+.16,reconnect*6.8);
      if(i!==white)presence=mix(presence,1,Math.max(attention,response));
      style.bright=mix(style.bright,a.place.focus?1.48:a.partner?1.37:1.04,dim);
      v.copy(project(cx+dx/sw,.5-dy/sh,-2.6));
      const pulse=signal*Math.exp(-Math.abs(reconnect*6.8-a.distanceToLight)*2.1);
      const size=(.26+.79*pulse+.14*attention)*presence;
      m.makeScale(size,size,1).setPosition(v);glow.setMatrixAt(i,m);
    }
    if(team>0){
      const side=a.target.k===1?a.target.j%2:a.target.k/2;
      if(match>r.seed)style.color=side?5:7;
      style.bright+=.18*team;
      presence=1-smooth(6.028+.07*r.phase,6.257+.065*r.phase,s)
    }
   }
   const paired=i===amber||i===white;
   style.mix=1;
   let whiteTee=false;
   if(paired){
    const isWhite=i===white;
    style.mix=+!isWhite;whiteTee=isWhite;
    style.color=5;style.bright=1.36;
    if(isWhite&&s>1.92&&s<3.6)presence=Math.min(presence,1-smooth(2.007,2.21,s)+smooth(3.32,3.568,s));
    if(s>=6){
     const into=smooth(6.054,6.527,s);
     presence=1-smooth(6.517,6.649,s);
     dx=mix(dx,isWhite?.59:.31,into);dy=mix(dy,-.21,into)
    }
   }
   style.alpha*=presence;
   pos.copy(project(cx+dx/sw,.5-dy/sh,-.35-dy/sh*3.1));
   up.set(0,.78,.62).normalize();forw.set(Math.sin(A),-Math.cos(A)*up.z,Math.cos(A)*up.y);
   right.copy(up).cross(forw).normalize();q.setFromRotationMatrix(axis.makeBasis(right,up,forw));
   if(!entry.heading)entry.heading=q.clone();
   else if(slew){entry.heading.rotateTowards(q,elapsed*4.55+travelDelta*6);q.copy(entry.heading)}
   else entry.heading.copy(q);
   const reach=presence*(a.child?.71:1),stretch=(.89+.19*r.seed)*(.96+.04*ready)*reach,angle=.43+(1-ready)*Math.sin(r.sway)*.16;
   flatQ.setFromAxisAngle(vecZ,angle);v.copy(pos);v.z-=.031;
   m.compose(v,flatQ,scl.set(.14*reach,.073*reach,1));foot.setMatrixAt(i,m);
   v.x-=Math.cos(angle)*.25*stretch;v.y-=Math.sin(angle)*.25*stretch;v.z-=.059;
   m.compose(v,flatQ,scl.set(.78*stretch,.069*reach*.36,1));nightShadows.setMatrixAt(i,m);
   if(paired){
    const {halo,steps,marks}=duo[+whiteTee];
    halo.visible=marks.visible=presence>.015;
    // Crossfade the small tracking light into the spotlight instead of
    // stacking an extra amber patch over the person's feet.
    const blend=whiteTee?1:1-smooth(0,.35,poolPower.value);
    halo.material.uniforms.power.value=presence*blend*(.39+.08*Math.sin(t*2.39)**2);
    halo.position.copy(pos);halo.scale.setScalar(1-pos.z/cz);
    if(elapsed<0||travelDelta>.072||!halo.visible)steps.length=0;
    if(!steps.length||steps[0].point.distanceTo(pos)>.128){
     steps.unshift({point:pos.clone(),at:t});steps.length=Math.min(9,steps.length)
    }
    marks.material.opacity=.47*presence;marks.count=steps.length;
    steps.forEach((step,j)=>{
     const f=(1-j/9)*(1-smooth(.26,1.97,t-step.at));
     m.makeScale(.069*f,.046*f,1).setPosition(step.point);
     marks.setMatrixAt(j,m)
    });
    marks.instanceMatrix.needsUpdate=true
   }
   if(style.alpha>.001)pedestrians.set(i,pos,scale,q,phase,style,whiteTee);
   if(style.cycle>0&&presence>0&&bikes){
    style.opacity=style.cycle*presence;
    const dir=forw.set(0,0,1).applyQuaternion(q);
    bikes.set(a.target.j,pos,scale,Math.atan2(dir.x,dir.z/.78),phase,style)
   }
 }
 foot.instanceMatrix.needsUpdate=nightShadows.instanceMatrix.needsUpdate=true;
 if(isolation)glow.instanceMatrix.needsUpdate=true;
 if(s>6.015&&!print)print=makePrint();
 print?.(t,s);
 pedestrians.update();bikes?.update();renderer.render(scene,camera)
}
return draw
};
