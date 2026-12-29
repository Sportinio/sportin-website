// Cyclists. Periodic pedalling IK and subtle shoulder rotation baked into vertex harmonics.
window.createCycles=function(scene,count=85){
const T=THREE,{PI,sin,cos,sqrt,max,min}=Math,tau=PI*2,frames=18;
const indices=[],parts=[],uvs=[];
const stream=Array.from({length:12},()=>[]);
const V=(x,y,z)=>new T.Vector3(x,y,z);
const lerp=(a,b,t)=>a.clone().lerp(b,t);
const joint=(a,b,l,m)=>{
 const y=b.y-a.y,z=b.z-a.z,d=Math.hypot(y,z),r=(d*d+l*l-m*m)/(2*d),h=sqrt(max(0,l*l-r*r));
 return V((a.x+b.x)*.5,a.y+(y*r+z*h)/d,a.z+(z*r-y*h)/d);
};
function pose(u,first){
 let offset=0;
 function add(p,n,type,U=0,Vv=0){if(first)uvs.push(U,Vv);
  if(first)parts.push(type);
  for(let k=0;k<12;k++){
   const j=k<7?k:k-7,v=k<7?p:n,f=j===0?1/frames:2/frames*(j%2?cos(tau*u*((j+1)>>1)):sin(tau*u*(j>>1)));
   const out=stream[k],ix=offset*3;
   out[ix]=(out[ix]||0)+f*v.x;out[ix+1]=(out[ix+1]||0)+f*v.y;out[ix+2]=(out[ix+2]||0)+f*v.z;
  }
  offset++;
 }
 // Consecutive elliptical rings. Right handed basis x, cross(x,axis), axis.
 function tube(a,b,rows,N,part){
  const axis=b.clone().sub(a).normalize(),side=Math.abs(axis.x)>.95?V(0,0,1):V(1,0,0),front=V(0,0,0).crossVectors(side,axis).normalize();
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
 const bar=(a,b,r,t)=>tube(a,b,[[0,r,r,0],[1,r,r,0]],5,t);
 const ball=(p,w,h,d,id)=>tube(p.clone().add(V(0,-h,0)),p.clone().add(V(0,h,0)),[[0,.24*w,.24*d,-4],[.18,.79*w,.79*d,-.8],[.49,w,d,0],[.82,.78*w,.78*d,.82],[1,.22*w,.22*d,4]],8,id);
 const th=tau*u,seat=V(0,.582,-.107),crank=V(0,.162,-.013),fork=V(0,.488,.195),back=V(0,.192,-.308),front=V(0,.192,.308);
 // Rubber, polished rims, hubs and radial spokes.
 for(const hub of [front,back]){
  const M=26,N=6,base=offset;
  for(let i=0;i<M;i++){
   const a=tau*i/M;
   for(let j=0;j<N;j++){
    const c=tau*j/N,n=V(sin(c),cos(c)*cos(a),cos(c)*sin(a));
    const p=hub.clone().add(V(0,.18*cos(a),.18*sin(a))).addScaledVector(n,.013);
    add(p,n,j===1||j===5?5:1);
    if(first){
     const x=base+i*N+j,y=base+((i+1)%M)*N+j,xx=base+i*N+(j+1)%N,yy=base+((i+1)%M)*N+(j+1)%N;
     indices.push(x,y,xx,y,yy,xx)
    }
   }
  }
  for(let j=0;j<7;j++){
   const a=tau*j/7;
   bar(hub,hub.clone().add(V(0,.181*cos(a),.181*sin(a))),.0034,5)
  }
  bar(hub.clone().add(V(-.033,0,0)),hub.clone().add(V(.033,0,0)),.016,4)
 }
 const stem=V(0,.546,.189),post=lerp(crank,seat,.82);
 bar(crank,seat,.014,4);bar(back,crank,.012,4);bar(back,post,.012,4);bar(post,fork,.015,0);bar(crank,fork,.019,0);bar(fork,front,.015,4);bar(fork,stem,.014,1);bar(stem,V(0,.563,.26),.012,5);
 bar(V(-.121,.563,.26),V(.121,.563,.26),.011,1);
 ball(seat,.065,.022,.09,1);ball(crank,.034,.054,.054,4);
 const hip=V(.009*sin(th),.63+.007*cos(2*th),-.093),chest=V(-.014*sin(th),.826+.007*cos(2*th),.112),head=chest.clone().add(V(0,.09,.079));
 ball(hip,.105,.068,.094,1);
 tube(hip,chest,[[-.02,.105,.082,-.3],[.22,.088,.07,.07],[.46,.092,.073,-.1],[.74,.111,.08,-.09],[.89,.121,.071,.11],[.96,.122,.063,.52],[1.055,.058,.048,.8]],10,0);
 tube(hip,chest,[[.11,.1,.078,.1],[.14,.097,.076,.1]],9,4);
 bar(chest,head,.039,2);
 ball(head,.052,.065,.066,2);
 ball(head.clone().add(V(0,.004,-.027)),.054,.057,.044,3);
 ball(head.clone().add(V(0,.039,-.013)),.068,.051,.089,4);
 ball(head.clone().add(V(0,.015,.05)),.055,.017,.024,1);
 for(const side of [-1,1]){
  const s=V(side*.054,0,0);
  const pedal=crank.clone().add(V(side*.066,side*.098*cos(th),side*.098*sin(th)));
  const foot=pedal.clone().add(V(0,.035,-.028));
  bar(crank,pedal,.01,5);
  ball(pedal,.036,.009,.025,1);
  ball(pedal.clone().add(V(0,.022,.002)),.034,.024,.073,4);
  const thigh=hip.clone().add(s),knee=joint(thigh,foot,.255,.255);
  knee.x+=side*.014;
  tube(knee,thigh,[[-.08,.022,.031,-.44],[.12,.036,.038,-.18],[.5,.05,.05,-.2],[.86,.058,.058,.25]],7,2);
  tube(knee,thigh,[[.29,.047,.05,0],[.74,.062,.068,.04],[1.1,.056,.058,.48]],7,1);
  tube(foot,knee,[[-.01,.021,.022,-.2],[.28,.022,.025,0],[.62,.035,.038,-.04,.006],[.77,.035,.035,.05],[1.025,.032,.032,.19]],6,2);
  bar(foot,lerp(foot,knee,.18),.025,4);
  const shoulder=chest.clone().add(V(.103*side,-.012,.013*side*cos(th)));
  const elbow=V(.161*side,.662,.132);
  const hand=V(.103*side,.562,.26);
  tube(elbow,shoulder,[[-.065,.024,.025,-.55],[.2,.03,.03,-.08],[.63,.036,.038,0],[1,.042,.044,.33]],7,2);
  tube(elbow,shoulder,[[.34,.04,.04,-.2],[.78,.047,.046,0],[1,.046,.048,.24],[1.2,.028,.03,1]],7,0);
  tube(hand,elbow,[[0,.019,.02,-.1],[.6,.03,.03,-.1],[1.06,.023,.024,.52]],6,2);
  ball(hand,.027,.023,.033,1);
 }
}
for(let j=0;j<frames;j++)pose(j/frames,j===0);
const geo=new T.InstancedBufferGeometry();
geo.setIndex(indices);
['position','a1','b1','a2','b2','a3','b3','normal','c1','d1'].forEach((key,i)=>geo.setAttribute(key,new T.Float32BufferAttribute(stream[i],3)));
geo.setAttribute('part',new T.Float32BufferAttribute(parts,1));
function attr(name){
 const a=new T.InstancedBufferAttribute(new Float32Array(count*4),4).setUsage(T.DynamicDrawUsage);
 geo.setAttribute(name,a);return a;
}
const origin=attr('origin'),poseData=attr('poseData'),colorData=attr('colorData');
const colors=[[1,.18,.17],[1,.81,.11],[.03,.86,.89],[.72,.46,1],[.21,1,.65],[1,.42,.09],[1,.29,.67],[.41,.7,1]];
const vertexShader=`
 attribute vec3 a1,b1,a2,b2,a3,b3,c1,d1;
 attribute float part;
 attribute vec4 origin,poseData,colorData;
 uniform float shade;
 varying vec4 pigment;
 void main(){
  float ca=cos(poseData.y),sa=sin(poseData.y),cc=ca*ca-sa*sa,ss=2.*ca*sa;
  vec3 p=position+a1*ca+b1*sa+a2*cc+b2*ss+a3*(cc*ca-ss*sa)+b3*(ss*ca+cc*sa);
  vec3 up=normalize(vec3(0.,.78,.62)),f=vec3(sin(poseData.x),-cos(poseData.x)*up.z,cos(poseData.x)*up.y);
  mat3 basis=mat3(cross(up,f),up,f);
  vec3 n=normalize(basis*(normal+c1*ca+d1*sa));
  vec3 delta=basis*p;
  if(shade>.5){
   delta-=p.y*up;delta.xy-=vec2(1.48,.71)*p.y;delta.z=-.014;
   pigment=vec4(.001,.002,.009,(.47-.25*p.y)*colorData.a);
  }else{
   vec3 tint=part<.5?colorData.rgb:part<1.5?vec3(.084,.114,.17):part<2.5?mix(vec3(.47,.29,.19),vec3(.98,.75,.53),poseData.w):part<3.5?vec3(.108,.076,.062):part<4.5?vec3(.95,.97,1.):vec3(.47,.55,.69);
   float lum=.55+.65*max(dot(n,normalize(vec3(.44,.82,.39))),0.);
   float rim=.55*pow(max(0.,dot(n,normalize(vec3(-.72,.62,-.3)))),3.);
   pigment=vec4((tint*lum+rim*vec3(.8,.88,1.))*poseData.z,colorData.a);
  }
  gl_Position=projectionMatrix*viewMatrix*vec4(origin.xyz+delta*origin.w,1.);
 }`;
for(const shade of [1,0]){
 const material=new T.ShaderMaterial({vertexShader,fragmentShader:`varying vec4 pigment;void main(){if(pigment.a<.004)discard;gl_FragColor=pigment;}`,uniforms:{shade:{value:shade}},transparent:true,side:T.DoubleSide,depthWrite:true,depthFunc:T.LessDepth});
 material.forceSinglePass=true;
 const mesh=new T.Mesh(geo,material);mesh.frustumCulled=false;mesh.renderOrder=shade?1:2;scene.add(mesh);
}
let used=0;geo.instanceCount=0;
return {set(i,pos,scale,heading,cycles,style={}){
 if(used>=count||style.opacity<=0||scale<=0)return;
 const c=colors[style.color]||colors[7];
 origin.setXYZW(used,pos.x,pos.y,pos.z,scale);
 poseData.setXYZW(used,heading,cycles*tau,style.bright??1,(.36+i*.618)%1);
 colorData.setXYZW(used,c[0],c[1],c[2],style.opacity??1);
 used++;
},update(){
 geo.instanceCount=used;used=0;
 origin.needsUpdate=poseData.needsUpdate=colorData.needsUpdate=true
}};
};
