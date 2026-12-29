/* SportIn / Articulated crowd. One indexed draw, low-poly cross sections and
   periodic inverse kinematics baked into three position and one normal harmonic. */
window.createCrowd=function createCrowd(scene,count){
const T=THREE,{PI,sin,cos,sqrt,max,min}=Math,tau=PI*2,frames=28;
const hash=i=>((Math.imul(i+351,1274126177)>>>0)/4294967296);
function batch(kind,limit,walk=false,child=false){
const near=kind>=0, woman=kind%2===1, tank=kind===1||kind===4,sportCap=kind===2||kind===5;
const indices=[],parts=[],uvs=[];
const stream=Array.from({length:12},()=>[]);
const V=(x,y,z)=>new T.Vector3(x,y,z);
const lerp=(a,b,t)=>a.clone().lerp(b,t);
const joint=(a,b,l,m)=>{
 const y=b.y-a.y,z=b.z-a.z,d=Math.hypot(y,z),r=(d*d+l*l-m*m)/(2*d),h=sqrt(max(0,l*l-r*r));
 return V((a.x+b.x)*.5,a.y+(y*r+z*h)/d,a.z+(z*r-y*h)/d);
};
const path=[[.042,.118],[.043,.005],[.042,-.119],[.089,-.218],[.232,-.28],[.326,-.238],[.284,-.125],[.209,.013],[.14,.11],[.068,.173]];
function ankle(u,n){
 if(walk){
  const swing=max(0,(u-.58)/.42);
  if(n===0)return .043+.066*sin(PI*swing);
  return u<.58?.164-.328*u/.58:-.164*cos(PI*swing);
 }
 const a=u*path.length,i=Math.floor(a),t=a-i,s=k=>path[(i+k+path.length)%path.length][n];
 return s(0)+.5*t*((s(1)-s(-1))+t*((2*s(-1)-5*s(0)+4*s(1)-s(2))+t*(3*s(0)-3*s(1)+s(2)-s(-1))));
}
function pose(u,first){
 let offset=0;
 function add(p,n,type,U=0,Vv=0){if(first)uvs.push(U,Vv);
  if(first)parts.push(type);
  if(child){
   const skull=max(0,min(1,(p.y-.78)*14));
   p.x*=1+.31*skull;
   p.z+=(p.z-.075)*.25*skull;
   p.y=p.y-.052*min(1,p.y/.49)+.44*skull*(p.y-.817);
  }
  for(let k=0;k<12;k++){
   const j=k<7?k:k-7,v=k<7?p:n,f=j===0?1/frames:2/frames*(j%2?cos(tau*u*((j+1)>>1)):sin(tau*u*(j>>1)));
   const out=stream[k],ix=offset*3;
   out[ix]=(out[ix]||0)+f*v.x;out[ix+1]=(out[ix+1]||0)+f*v.y;out[ix+2]=(out[ix+2]||0)+f*v.z;
  }
  offset++;
 }
 // Consecutive elliptical rings. Right handed basis x, cross(x,axis), axis.
 function tube(a,b,rows,N,part){
  const axis=b.clone().sub(a).normalize(),side=V(1,0,0),front=V(0,0,0).crossVectors(side,axis).normalize();
  side.crossVectors(axis,front).normalize();
  const start=offset;
  for(let k=0;k<rows.length;k++){
   const [q,w,r,bend,shift=0]=rows[k],base=lerp(a,b,q).addScaledVector(front,shift);
   for(let j=0;j<N;j++){
    const x=cos(tau*j/N),z=sin(tau*j/N);
    const p=base.clone().addScaledVector(side,x*w).addScaledVector(front,z*r);
    const n=side.clone().multiplyScalar(x).addScaledVector(front,z*w/r).addScaledVector(axis,bend).normalize();
    add(p,n,part);
    if(k&&first){
     let a=start+(k-1)*N+j,b=start+(k-1)*N+(j+1)%N;
     indices.push(a,a+N,b,b,a+N,b+N);
    }
   }
  }
  if(first)for(let j=1;j<N-1;j++){
   const i=start+(rows.length-1)*N;
   indices.push(start,start+j,start+j+1,i,i+j+1,i+j);
  }
 }
 if(near){
 const armT=tau*u, lean=[.058,.047,.068,.052,.079,.06][kind],rot=sin(armT-.24)*.22;
 const b=walk?.521-.012*cos(armT*2):.51-.019*cos(armT*2-1.42),hip0=V(.009*cos(armT),b,0),should=V(-.013*cos(armT),b+.273,lean),head=should.clone().add(V(.003,.101,lean*.52));
 const broad=[1.06,.87,.94,.88,1.087,.93][kind];
 const point=(h,x=0,z=0)=>lerp(hip0,should,h).add(V(x*cos(rot)-z*sin(rot),0,z*cos(rot)+x*sin(rot)));
 const sphere=(p,w,h,d,id,N=8)=>tube(p.clone().add(V(0,-h,0)),p.clone().add(V(0,h,0)),[[0,.2*w,.2*d,-4],[.18,.79*w,.79*d,-.8],[.49,w,d,0],[.82,.78*w,.78*d,.82],[1,.22*w,.22*d,4]],N,id);
 // Waistband, spine and folded performance jersey
 sphere(hip0,.098,.067,.067,1,10);
 const cross=[[-.03,.099,.071,-.6],[.013,.102,.069,.17],[.065,.096,.068,.22],[.089,.091,.063,-.32],[.125,.096,.066,.15],[.19,.089,.061,.17],[.31,woman?.077:.088,.059,.03],[.5,.095,.07,-.19],[.69,.107,.079,-.04],[.795,.109,.074,.09],[.86,.11,.07,.07],[.93,tank?.088:.116,.062,.27],[.98,tank?.072:.11,.054,.52],[1.028,.065,.044,.85],[1.065,.041,.039,1.1]];
 const start=offset,seg=14;
 cross.forEach(([h,w,r,slope],k)=>{
 for(let j=0;j<seg;j++){
  const theta=tau*j/seg,X=cos(theta),Z=sin(theta),fold=.0038*sin(12*theta+15*h+armT)*sin(3*h+.1);
  const pos=point(h,X*(w*broad+fold),Z*(r+fold)+.004*sin(h*7));
  const normal=V(.84*X-Z*sin(rot),slope-Z*lean*3.1+.055*cos(13*theta+h*31),Z+X*sin(rot)).normalize();
  add(pos,normal,0,X*.5+.5,h);
  if(k){let ai=start+(k-1)*seg+j,bi=start+(k-1)*seg+(j+1)%seg;indices.push(ai,ai+seg,bi,bi,ai+seg,bi+seg)}
 }
 });
 tube(should,head,[[0,.041,.041,-.28],[.28,.035,.038,.12],[.72,.037,.039,0]],8,2);
 tube(head.clone().add(V(0,-.063,.01)),head,[[0,.025,.032,-1,.012],[.165,.038,.046,-.66,.01],[.45,.048,.057,-.2],[1,.051,.062,.03],[1.6,.044,.054,.52],[1.9,.023,.031,1.45]],10,2);
 for(const d of [-1,1])sphere(head.clone().add(V(d*.05,-.005,0)),.01,.018,.012,2,6);
 sphere(head.clone().add(V(0,-.009,.057)),.011,.015,.013,2,6);
 if(kind!==4){
  tube(head,head.clone().add(V(0,.068,0)),[[-.56,.036,.027,-1,-.027],[-.25,.049,.043,-.15,-.02],[.14,.055,.061,.07,-.006],[.56,.05,.058,.5,-.004],[.84,.036,.045,.93,-.003],[.99,.018,.024,2]],10,3);
  if(woman){
   const bun=head.clone().add(V(0,.022,-.061));
   sphere(bun,.035,.034,.034,3);
   if(kind!==3){
    const sw=sin(armT*2+.7);
    const tip=bun.clone().add(V(.033*cos(armT),-.084+.025*sw,-.098-.02*sw));
    tube(bun,tip,[[0,.021,.022,-.2],[.4,.03,.03,.05],[.79,.022,.023,.2],[1,.008,.01,.3]],7,3)
   }
  }
  if(sportCap){
   tube(head,head.clone().add(V(0,.07,0)),[[.06,.056,.069,-.12],[.49,.056,.066,.22],[.89,.038,.041,1.05],[1,.015,.018,2.4]],10,4);
   sphere(head.clone().add(V(0,.007,.061)),.053,.007,.064,4);
  }
 }
 for(const side of [-1,1]){
 const h=(u+(side===1?.5:0))%1;
 const hip=hip0.clone().add(V(.048*side,0,.013*cos(armT+1.31)*side));
 const foot=V(.036*side,ankle(h,0),ankle(h,1)*(.93+kind*.018));
 const knee=joint(hip,foot,.241,.25);
 const short=woman?.51:.34;
 tube(knee,hip,[[-.093,.025,.024,-.7],[.02,.034,.036,-.1],[.18,.036,.036,-.11],[.38,.043,.045,-.2],[.73,.053,.054,0]],8,2);
 tube(knee,hip,[[short,.05,.052,-.15],[short+.025,.051,.054,0],[.73,.057,.063,-.13],[.93,.058,.068,0],[1.14,.05,.053,.8]],9,1);
 tube(foot,knee,[[.03,.019,.018,-.22],[.25,.021,.022,-.03],[.55,.032,.033,-.18,.009],[.68,.035,.036,0,.01],[.84,.032,.032,.24,.006],[1,.03,.029,.15]],8,2);
 tube(foot,knee,[[-.04,.022,.023,-.4],[.09,.023,.024,0],[.16+(kind%3)*.07,.024,.024,.1]],7,4);
 const pitch=walk?.62*max(0,sin(tau*(h-.49))):1.36*max(0,sin(tau*(h-.2)));
 const toe=foot.clone().add(V(.005*side,-.012-.08*sin(pitch),.082*cos(pitch)));
 const sole=V(0,-.021*cos(pitch),-.021*sin(pitch));
 tube(foot,toe,[[-.41,.024,.025,-.67],[-.16,.031,.034,0],[.24,.032,.036,0],[.62,.035,.023,.3],[1.08,.031,.015,.23],[1.23,.019,.011,.97]],7,5);
 tube(foot.clone().add(sole),toe.clone().add(sole),[[-.42,.03,.012,-.52],[.04,.034,.014,0],[.83,.038,.009,0],[1.2,.032,.008,.32,-.008]],7,4);
 const arm=point(.92,side*broad*.106);
 const a=walk?-.18-.42*cos(tau*h):-.32+(.64+kind*.04)*cos(tau*(h-.22));
 const elbow=arm.clone().add(V(.034*side,-.174*cos(a),.174*sin(a)));
 const bend=walk?a+.43:a+1.61+.15*sin(tau*h);
 const wrist=elbow.clone().add(V(-.048*side,-.151*cos(bend),.151*sin(bend)));
 tube(elbow,arm,[[-.09,.019,.018,-.92],[0,.025,.025,-.05],[.28,.028,.03,-.12],[.57,.032,.034,0],[.82,.037,.04,-.2],[1,.039,.042,.38],[1.17,.029,.03,1],[1.23,.013,.014,2.3]],8,2);
 if(!tank)tube(elbow,arm,[[kind===2?.22:.47,.037,.04,-.1],[.57,.038,.042,0],[.92,.044,.048,.18],[1.13,.036,.039,.76],[1.25,.019,.023,1.56]],8,0);
 tube(wrist,elbow,[[-.02,.016,.018,-.12],[.23,.018,.02,-.1],[.67,.027,.029,-.05],[.9,.026,.027,.15],[1.04,.022,.021,.68]],7,2);
 if(side===-1)tube(wrist,elbow,[[.03,.02,.021,0],[.14,.021,.022,0]],7,1);
 const fist=lerp(elbow,wrist,1.22);
 sphere(fist,.024,.03,.027,2,7);
 sphere(fist.clone().add(V(-.017*side,.015,.008)),.012,.019,.013,2,5);
 }
 return;
 }
 const wave=sin(tau*u),swing=cos(tau*(u+.19)),bob=-.022*cos(tau*2*(u-.108)),waist=.506+bob;
 const center=V(.009*wave,waist,0),shoulder=V(-.013*wave,waist+.266,.05),head=V(-.011*wave,waist+.37,.076);
 tube(center,shoulder,[[-.067,.095,.07,-.4],[.22,.087,.06,0],[.75,.109,.078,0],[.963,.134,.07,.28],[1.06,.049,.045,1]],7,0);
 tube(center.clone().add(V(0,-.055,0)),center,[[0,.092,.063,-.44],[1,.09,.062,.1]],6,1);
 tube(shoulder,head,[[.09,.042,.044,-.1],[.69,.035,.038,.06]],5,2);
 tube(head.clone().add(V(0,-.06,0)),head,[[0,.032,.03,-.83,.018],[.69,.052,.059,-.23],[1.47,.05,.058,.24]],6,2);
 tube(head,head.clone().add(V(0,.068,0)),[[-.15,.048,.042,-.45,-.02],[.43,.055,.062,0,-.005],[.92,.036,.042,1]],6,3);
 for(const side of [-1,1]){
  const h=(u+(side===1?.5:0))%1;
  const hip=center.clone().add(V(.048*side,0,.014*swing*side));
  const foot=V(.043*side,ankle(h,0),ankle(h,1));
  const knee=joint(hip,foot,.24,.247);
  const thigh=lerp(hip,knee,.46);
  tube(knee,thigh,[[-.05,.031,.034,-.2],[1.05,.049,.048,.1]],4,2);
  tube(thigh,hip,[[-.08,.055,.058,-.1],[1.12,.06,.065,.23]],5,1);
  tube(foot,knee,[[.14,.019,.02,-.17],[.63,.036,.035,0,.008],[1.09,.029,.03,.22]],5,2);
  tube(foot,knee,[[-.03,.024,.024,-.3],[.25,.025,.025,.17]],4,4);
  const pitch=.01+1.25*Math.max(0,sin(tau*(h-.2)));
  const toe=foot.clone().add(V(.008*side,-.012-.06*sin(pitch),.078*cos(pitch)));
  tube(foot,toe,[[-.29,.032,.034,-.5],[.32,.033,.031,0],[1.11,.029,.019,.45]],5,4);
  const arm=shoulder.clone().add(V(.119*side,-.007,-.021*swing*side));
  const a=-.32+.73*cos(tau*(h-.24));
  const elbow=arm.clone().add(V(.019*side,-.167*cos(a),.167*sin(a)));
  const b=a+1.65+.13*sin(tau*h);
  const wrist=elbow.clone().add(V(-.05*side,-.15*cos(b),.15*sin(b)));
  tube(elbow,arm,[[-.08,.024,.025,-.3],[.66,.034,.036,.2]],4,2);
  tube(elbow,arm,[[.46,.041,.04,-.2],[1,.046,.048,.2],[1.18,.026,.031,1]],5,0);
  tube(wrist,elbow,[[-.01,.018,.018,-.22],[.72,.029,.03,0],[1.08,.024,.023,.34]],4,2);
  tube(elbow,wrist,[[.97,.018,.022,-.2],[1.23,.024,.027,0],[1.36,.018,.019,.65]],4,2);
 }
}
for(let j=0;j<frames;j++)pose(j/frames,j===0);
const geo=new T.BufferGeometry();
const put=(key,values,len)=>geo.setAttribute(key,new T.BufferAttribute(new Float32Array(values),len));
['position','a1','b1','a2','b2','a3','b3','normal','c1','d1'].forEach((key,i)=>put(key,stream[i],3));
geo.setIndex(indices);
// Anatomical palette slot packed into mean normal length, keeping 14 attributes total.
const normal=geo.getAttribute('normal');
for(let j=0;j<parts.length;j++){
 const n=V().fromBufferAttribute(normal,j).normalize().multiplyScalar(parts[j]+1);
 normal.setXYZ(j,n.x,n.y,n.z);
}
put("uv",uvs,2);
const lanes=new T.InstancedBufferAttribute(new Float32Array(limit*2),2).setUsage(T.DynamicDrawUsage);
geo.setAttribute("lane",lanes);
const mat=new T.ShaderMaterial({
 uniforms:{elapsed:{value:0},night:{value:0}},
 vertexShader:`
 uniform float elapsed,night;
 attribute vec2 lane;
 attribute vec3 a1,b1,a2,b2,a3,b3,c1,d1;

 varying vec3 vLight;
 void main(){
  vec4 athlete=vec4(instanceMatrix[0].w,instanceMatrix[1].w,instanceMatrix[2].w,instanceMatrix[3].w);
  float a=6.2831853*(elapsed*(${walk?"0.84":"1.34"}+.24*athlete.w)+athlete.x);
  float ca=cos(a),sa=sin(a),cc=ca*ca-sa*sa,ss=2.*ca*sa;
  vec3 p=position+a1*ca+b1*sa+a2*cc+b2*ss+a3*(cc*ca-ss*sa)+b3*(ss*ca+cc*sa);
  float part=floor(length(normal)+.5);
  vec3 n=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*(normalize(normal)+c1*ca+d1*sa));
  vec4 world=modelMatrix*vec4((instanceMatrix*vec4(p,1.)).xyz,1.);
  vec3 view=normalize(cameraPosition-world.xyz);
  vec3 top=mix(vec3(.006,.069,.86),vec3(.99,.995,1.),athlete.y);
  float k=lane.x;
  vec3 tint=k<.5?vec3(1.,.026,.041):k<1.5?vec3(1.,.65,.006):k<2.5?vec3(.01,.58,.52):k<3.5?vec3(.48,.032,.92):k<4.5?vec3(.18,.95,.46):k<5.5?vec3(1.,.23,.024):k<6.5?vec3(.96,.074,.37):vec3(.024,.55,1.);
  top=mix(top,tint,lane.y);
  vec3 skin=mix(vec3(.14,.052,.026),vec3(.93,.57,.34),athlete.z);
  vec3 base=part<1.5?top:part<2.5?mix(vec3(.012,.023,.052),vec3(.008,.051,.37),athlete.w):part<3.5?skin:part<4.5?mix(vec3(.015,.009,.006),vec3(.18,.075,.026),athlete.w*athlete.w):vec3(.92,.96,1.);
  if(part>5.5)base=mix(vec3(.01,.08,.72),vec3(.95,.28,.05),athlete.z);
 
  float key=max(0.,dot(n,normalize(vec3(-5.,8.,7.))));
  float edge=max(0.,dot(n,normalize(vec3(6.,3.,-7.))));
  float fres=pow(max(0.,1.-max(0.,dot(n,view))),2.);
  vec3 day=base*(vec3(.36,.43,.57)+n.y*.12+vec3(1.,.92,.89)*key+.35*edge)+vec3(.12,.14,.22)*fres*edge;
  float moon=max(0.,dot(n,normalize(vec3(5.,8.,-2.))));
  vec3 lit=base*(vec3(.08,.14,.32)+vec3(.88,1.15,1.75)*moon)+vec3(.34,.55,1.)*fres*moon*.93;
  if(part<1.5)lit+=base*vec3(.25,.36,.78)+vec3(.012,.041,.125);
  float z=-(viewMatrix*world).z;
  float mid=smoothstep(.22,.44,night)*(1.-smoothstep(.555,.74,night));
  vec3 rimLight=normalize(mat3(viewMatrix)*n);
  float warm=max(0.,dot(rimLight,normalize(vec3(-.84,.62,-.52))));
  vec3 studio=base*(vec3(.29,.32,.41)+.29*max(0.,rimLight.y)+vec3(1.6,1.13,.67)*warm)+pow(warm,3.)*vec3(.72,.39,.2)*fres;
  if(part>2.5&&part<3.5)studio*=vec3(1.32,1.08,.85);
  studio=mix(studio,vec3(.84,.72,.63),.45*smoothstep(2.,7.,z));
  vec3 flood=base*(vec3(.42,.43,.48)+1.12*max(0.,dot(n,normalize(vec3(2.,6.,-1.)))))+.15*vec3(.65,.77,1.)*fres;
  vLight=mix(mix(mix(day,lit,night),studio,mid),flood,.82*lane.y);
  gl_Position=projectionMatrix*viewMatrix*world;
 }`,
 fragmentShader:`
 varying vec3 vLight;
 void main(){
  vec3 color=vLight;
  gl_FragColor=vec4(color,1.);
  #include <colorspace_fragment>
 }`
});
const mesh=new T.InstancedMesh(geo,mat,limit);
mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;scene.add(mesh);
// Project the same posed mesh to the ground. LessDepth prevents double-dark seams.
let cast=null,vis=0;
if(near){
 const shadow=new T.ShaderMaterial({
  uniforms:mat.uniforms,transparent:true,side:T.DoubleSide,depthWrite:true,depthFunc:T.LessDepth,
  vertexShader:mat.vertexShader.slice(0,mat.vertexShader.indexOf("  float part="))+`
   vec3 delta=mat3(instanceMatrix)*p;
   float h=max(0.,delta.z);
   vec3 world=instanceMatrix[3].xyz+vec3(delta.xy-vec2(1.69,.87)*h,-.006);
   vLight=vec3(lane.y*(.65-.45*smoothstep(0.,1.,p.y)));
   gl_Position=projectionMatrix*modelViewMatrix*vec4(world,1.);
  }`,
  fragmentShader:`varying vec3 vLight;
  void main(){if(vLight.x<.006)discard;gl_FragColor=vec4(.001,.002,.009,vLight.x);}`
 });
 shadow.forceSinglePass=true;
 cast=new T.InstancedMesh(geo,shadow,limit);cast.instanceMatrix=mesh.instanceMatrix;cast.frustumCulled=false;cast.renderOrder=1;scene.add(cast)
}
let current=0;
return {mesh,set(i,matrix4,white,phase,options){
 if(current>=limit)return false;
 vis=max(vis,options?.mix??0);lanes.setXY(current,options?.color??0,options?.mix??0);mesh.setMatrixAt(current,matrix4);const a=mesh.instanceMatrix.array,k=current++*16;a[k+3]=phase;a[k+7]=white?1:0;a[k+11]=hash(i);a[k+15]=hash(i*79);return true;
},update(t,p){
 mat.uniforms.elapsed.value=t;mat.uniforms.night.value=p;
 if(cast){cast.visible=vis>.01&&current>0;cast.count=current;vis=0}lanes.needsUpdate=true;mesh.count=current;current=0;mesh.instanceMatrix.needsUpdate=true;
}};
}
const far=batch(-1,count),near=Array.from({length:6},(_,i)=>batch(i,90));
const walkers=[batch(0,100,true),batch(3,100,true),batch(5,100,true)];
const kids=[batch(1,60,false,true),batch(2,60,false,true),batch(1,60,true,true),batch(2,60,true,true)];
const batches=[far,...near,...walkers,...kids];
return {mesh:far.mesh,set(i,matrix4,white,phase,hero,options){
 const k=Math.floor(hash(i*137+991)*6);
 const detail=options?.child?kids[(options.walk?2:0)+k%2]:options?.walk?walkers[k%3]:near[k];
 if(!hero||!detail.set(i,matrix4,white,phase,options))far.set(i,matrix4,white,phase,options);
},update(t,p){batches.forEach(a=>a.update(t,p))}};
};
