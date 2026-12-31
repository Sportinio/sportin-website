// The same six strands carry the walkers from the levels through the finale.
// Paths use local drawing units. Sample by arc length once, never during a frame.
window.createTouchFormations=function(){
 const TAU=Math.PI*2,blend=(a,b,u)=>a+(b-a)*u;
 const ellipse=(rx,ry,cx=0,cy=0)=>'M'+(cx-rx)+' '+cy+'a'+rx+' '+ry+' 0 1 0 '+2*rx+' 0a'+rx+' '+ry+' 0 1 0 '+(-2*rx)+' 0z';
 const path=document.createElementNS('http://www.w3.org/2000/svg','path');
 function sample(d,parts=1,mark=false){
  path.setAttribute('d',d);
  const length=path.getTotalLength(),result=[];
  for(let i=0;i<parts;i++){
   const xy=new Float32Array(2*97);
   for(let j=0;j<=96;j++){
    const pt=path.getPointAtLength(length*(i+j/96)/parts);
    xy[j*2]=mark?(pt.x-107.5)*1.64:pt.x;
    xy[j*2+1]=mark?(pt.y-107)*1.64:pt.y;
   }
   result.push(xy);
  }
  return result;
 }
 const mark=["M155.297 47.8312C155.938 49.2677 155.626 49.7109 150.183 55.0829C147.579 57.6532 142.511 62.6569 138.92 66.2021C135.329 69.7474 129.746 75.2193 126.514 78.3627C123.281 81.5057 118.823 85.8567 116.607 88.0315C106.819 97.6379 104.218 100.179 99.3649 104.877C96.5287 107.622 93.4131 110.631 92.441 111.563C91.469 112.495 89.1124 114.793 87.2037 116.67C85.2951 118.547 83.3868 120.347 82.9633 120.669C80.9692 122.188 78.2204 122.838 75.8853 122.342C74.2387 121.992 72.9096 121.165 71.1589 119.4C69.5809 117.809 63.7293 111.716 61.1661 108.995C60.4606 108.247 59.0457 106.76 58.0214 105.692C52.7126 100.154 52.1769 99.5037 51.2742 97.4912C49.6343 93.8367 49.5699 88.5379 51.124 85.1966C51.911 83.5046 52.7081 82.3827 56.6665 77.3948C58.9242 74.5499 60.9882 71.9554 61.2537 71.6292C62.3985 70.2237 66.5265 64.9722 67.3568 63.8655C67.8553 63.2009 68.8435 61.9246 69.5525 61.0299C70.2616 60.1346 71.748 58.2176 72.8561 56.7692C76.7062 51.7368 77.4736 50.9108 79.7049 49.4005C81.93 47.8944 84.1706 46.9066 86.6342 46.3455C87.6414 46.116 91.2379 46.0818 120.234 46.0274C150.255 45.9703 152.759 45.9861 153.43 46.2349C154.287 46.5524 154.997 47.1599 155.297 47.8312Z", "M164.939 120.107C165.215 121.663 164.467 126.811 163.832 127.718C163.694 127.914 163.582 128.186 163.582 128.321C163.58 128.823 161.967 131.165 159.057 134.889C157.411 136.995 155.221 139.807 154.19 141.136C151.512 144.593 145.017 152.833 142.611 155.828C141.958 156.64 140.592 158.381 139.576 159.695C137.302 162.637 136 163.968 134.336 165.055C132.304 166.381 130.443 167.151 127.807 167.754C126.683 168.011 124.392 168.027 95.0134 167.98C64.8062 167.932 63.4033 167.917 62.8489 167.636C61.3454 166.872 61.143 164.974 62.4074 163.497C63.1677 162.61 82.266 143.398 112.27 113.338C127.579 98.0007 133.512 92.1568 134.188 91.7478C134.812 91.3704 135.569 91.0945 136.498 90.9043C138.207 90.5547 138.857 90.5482 140.089 90.8673C141.787 91.3072 142.519 91.8313 144.689 94.1611C145.804 95.3581 147.483 97.1392 148.421 98.1189C150.559 100.353 152.099 101.983 154.96 105.042C156.201 106.367 157.728 107.997 158.352 108.663C162.019 112.572 162.765 113.483 163.394 114.823C164.129 116.39 164.468 117.406 164.7 118.737C164.792 119.269 164.899 119.885 164.939 120.107Z"];
 const shapes={
   9:[...sample(ellipse(94,94),3),...sample(ellipse(79,79),2),...sample('M-42 -47L0 0L42 -19')],
   10:[...sample('M-94 -54Q-94 -61 -87 -61H87Q94 -61 94 -54V-17C72 -17 72 17 94 17V54Q94 61 87 61H-87Q-94 61 -94 54V17C-72 17 -72 -17 -94 -17Z',4),
       ...sample('M44 -61V61'),...sample('M-24 -35L-16 -12L10 -11L-11 5L-4 30L-24 15L-45 30L-37 5L-58 -11L-32 -12Z')],
   11:[...sample('M-68 -52H-49Q-43 -52 -43 -45V45Q-43 52 -49 52H-68Z'),...sample('M-68 -35H-87V35H-68'),
       ...sample('M-43 -9H43'),...sample('M-43 9H43'),...sample('M68 -52H49Q43 -52 43 -45V45Q43 52 49 52H68Z'),...sample('M68 -35H87V35H68')],
   12:[...sample(ellipse(26,26,0,-38)),...sample('M-48 54V36C-48 -14 48 -14 48 36V54Z'),
       ...sample(ellipse(18,18,-65,-18)),...sample('M-54 44H-95V31Q-95 4 -58 8'),...sample(ellipse(18,18,65,-18)),...sample('M54 44H95V31Q95 4 58 8')],
   13:sample('M0 85C-28 55 -94 12 -94 -35C-94 -88 -29 -103 0 -55C29 -103 94 -88 94 -35C94 12 28 55 0 85Z',6),
   14:[...sample('M-74 -9V81H74V-9',2),...sample('M-84 -9V-38H84V-9Z',2),...sample('M0 81V-38C-72 -127 -95 -38 0 -38'),...sample('M0 81V-38C72 -127 95 -38 0 -38')],
   15:[...sample(ellipse(96,96),2),...sample(ellipse(48,96),2),...sample('M-84 -46Q0 -22 84 -46'),...sample('M-84 46Q0 22 84 46')],
   16:[...sample(mark[0],3,true),...sample(mark[1],3,true)]
 };
 const pt={},next={};
 function pointAt(w,h,index,slot,u,lane,out){
  const left=slot<3,side=left?-1:1,band=slot%3;
  const edge=(.5+side*.451)*w,gap=(lane-2)*.003*w;
  if(index<=8||index===17){
   const f=(band+u)/3;
   const angle=TAU*f;
   let px=edge+gap,py=h*(.12+.76*f);
   if(index===6){
    const corner=Math.max(0,1-Math.min(f,1-f)*10);
    px-=side*w*.11*corner*corner;
    py+=h*(f<.5?-1:1)*.025*corner;
   }else if(index===7){
    px+=Math.sin(angle*1.5)*w*.009;
   }else if(index===8){
    px+=side*w*.015*Math.cos(angle*3);
   }else{
    px+=side*w*.019*Math.sin(angle*1.5);
    py=h*(.055+.89*f);
   }
   out.x=px;out.y=py;return;
  }
  const arr=shapes[index][slot],j=Math.min(95,Math.floor(u*96)),f=u*96-j;
  const x=blend(arr[2*j],arr[2*j+2],f),y=blend(arr[2*j+1],arr[2*j+3],f);
  const size=Math.min(.397*w,(index===16?.192:.216)*h);
  const angle=index===10?-.17:index===11?-.29:0;
  const scale=size*(1+(lane-2)*.013)*.01;
  out.x=.5*w+scale*(x*Math.cos(angle)-y*Math.sin(angle));
  out.y=h*(index===16?.38:.58)+scale*(y*Math.cos(angle)+x*Math.sin(angle));
 }
 // Sector order from the original flower, starting at its rightmost petal.
 const slots=[4,5,2,1,0,3];
 function shape(w,h,progress,sector,lane,u,out){
  const base=Math.min(16,Math.floor(progress)),v=Math.min(1,progress-base),t=v*v*(3-2*v);
  const slot=slots[sector];
  if(base===5){pt.x=out.x;pt.y=out.y}
  else pointAt(w,h,base,slot,u,lane,pt);
  pointAt(w,h,base+1,slot,u,lane,next);
  const arc=Math.sin(t*Math.PI)*(slot%2?1:-1)*(base>=6&&base<8?.012:.088);
  out.x=blend(pt.x,next.x,t)-(next.y-pt.y)*arc;
  out.y=blend(pt.y,next.y,t)+(next.x-pt.x)*arc;
  return out;
 }
 // Fill the two official paths with a staggered crowd; leave a narrow
 // margin around the original 118 walkers defining the silhouette.
 shape.interior=()=>{
  const ctx=document.createElement('canvas').getContext('2d');
  const outline=new Path2D(mark.join(' ')),spots=[];
  for(let row=0;row<23;row++){
   const y=50+row*5.25;
   for(let x=53+(row%2)*2.1;x<164;x+=4.2){
    if(ctx.isPointInPath(outline,x-2,y)&&ctx.isPointInPath(outline,x+2,y)
       &&ctx.isPointInPath(outline,x,y-3)&&ctx.isPointInPath(outline,x,y+3)){
     spots.push([(x-107.5)*1.64,(y-107)*1.64]);
    }
   }
  }
  return spots;
 };
 return shape;
};
