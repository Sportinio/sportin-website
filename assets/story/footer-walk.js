(()=>{
  'use strict';
  const footer=document.getElementById('contact');
  const apps=footer.querySelector('.foot-apps');
  apps.querySelector('.foot-d').textContent='Take it with you.';
  const qr=apps.querySelector('.foot-qr');
  const stores=apps.querySelector('.foot-stores');
  const links=stores.querySelectorAll('a');
  const apple=/iPhone|iPad|iPod/.test(navigator.userAgent)||
    (navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  const install=document.createElement('a');
  install.className='foot-install';
  install.textContent='Get SportIn ↗';
  install.href=apple?links[0].href:/Android/i.test(navigator.userAgent)?links[1].href:qr.href;
  stores.before(install);

  const mobile=matchMedia('(max-width:900px)');
  const canvas=document.createElement('canvas');
  canvas.className='foot-walk';
  canvas.setAttribute('aria-hidden','true');
  footer.appendChild(canvas);
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
  const strip=document.createElement('canvas');
  const shade=document.createElement('canvas');
  const actor=new Image();
  let ready=false;
  // Actor 55 uses Carlos, heading 4. The strip is a lossless crop of
  // atlas.webp at (5376,0), 64×1600, with all 20 original walking poses.
  actor.onload=()=>{
    strip.width=shade.width=64;
    strip.height=shade.height=1600;
    const brush=strip.getContext('2d');
    brush.drawImage(actor,0,0);
    const pixels=brush.getImageData(0,0,64,1600),p=pixels.data;
    const tint=[1,.42,.09],light=[1.02,1.04,1.10];
    for(let i=0;i<p.length;i+=4){
      if(!p[i+3])continue;
      const green=Math.max(0,p[i+1]-Math.max(p[i],p[i+2]));
      const fabric=smooth((green/255-.04)/.15),base=Math.min(p[i],p[i+2])*.74;
      for(let j=0;j<3;j++)
        p[i+j]=((1-fabric)*p[i+j]+fabric*(tint[j]*green*1.14+base))*1.36*light[j];
    }
    brush.putImageData(pixels,0,0);
    const shadow=shade.getContext('2d');
    shadow.drawImage(strip,0,0);
    shadow.globalCompositeOperation='source-in';
    shadow.fillStyle='#000615';
    shadow.fillRect(0,0,64,1600);
    ready=true;
    paint();
  };

  let elapsed=0,still=false;
  function paint(){
    const w=footer.clientWidth,h=footer.clientHeight;
    const dpr=Math.min(devicePixelRatio,2);
    if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
      canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    }
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,w,h);
    const small=mobile.matches;
    const duration=small?2850:4600;
    const progress=Math.min(1,Math.max(0,(elapsed-620)/duration));
    const reveal=still?1:smooth((elapsed-(small?1600:2300))/850);
    apps.style.setProperty('--handoff',reveal);
    apps.classList.toggle('handoff-pending',reveal===0);
    if(!progress||still)return;
    const top=footer.getBoundingClientRect().top;
    const goal=(small?apps:qr).getBoundingClientRect();
    const x1=goal.left+goal.width*.5;
    const y1=goal.top-top-(small?18:22);
    const size=small?34:Math.max(38,Math.min(59,h*.067));
    const x0=small?w*.09:Math.max(w*.41,x1-Math.min(w*.45,640));
    const y0=footer.querySelector('.foot-actions').getBoundingClientRect().bottom-top+size+18;
    const u=progress<.88?progress/.94:(.88+.12*(1-(1-progress)/.12)*(1+(1-progress)/.12)*.5)/.94;
    const lineY=t=>y0+(y1-y0)*t+Math.sin(2*Math.PI*t)*Math.min(27,Math.abs(y1-y0)*.26);
    const x=x0+(x1-x0)*u,y=lineY(u);
    const gradient=ctx.createLinearGradient(x0,0,x1,0);
    gradient.addColorStop(0,'rgba(75,159,255,0)');
    gradient.addColorStop(.35,'rgba(75,159,255,.52)');
    gradient.addColorStop(1,'#80cfff');
    ctx.beginPath();
    for(let i=0;i<=100;i++){
      const t=u*i/100;
      ctx.lineTo(x0+(x1-x0)*t,lineY(t));
    }
    ctx.strokeStyle=gradient;
    ctx.lineWidth=1.5;
    ctx.lineCap='round';
    ctx.stroke();
    if(!ready)return;
    const cycles=Math.round((x1-x0)/(.92*size));
    const frame=Math.round(u*cycles*20+5)%20;
    ctx.translate(x,y);
    ctx.scale(size/67,size/67);
    ctx.save();
    ctx.transform(1,0,1.85,-.9,0,0);
    ctx.globalAlpha=.6*smooth(progress/.1);
    ctx.drawImage(shade,0,frame*80,64,80,-32,-65.6,64,80);
    ctx.restore();
    ctx.globalAlpha=smooth(progress/.1);
    ctx.drawImage(strip,0,frame*80,64,80,-32,-65.6,64,80);
    ctx.globalAlpha=1;
  }
  window.paintFooterWalk=(_,time,reduced)=>{
    if(!reduced&&!actor.src)actor.src='/assets/story/optimized/footer-walk.2bc87b6a5788.webp';
    elapsed=time;still=reduced;
    paint();
  };
})();
