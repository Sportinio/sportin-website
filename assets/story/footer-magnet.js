(()=>{
  'use strict';
  const link=document.querySelector('#contact .foot-qr');
  const qr=link.querySelector('svg');
  const stores=document.querySelectorAll('#contact .fstore');
  const desktopUrl=link.href;
  const apple=/iPhone|iPad|iPod/.test(navigator.userAgent)||
    (navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  const mobileUrl=apple?stores[0].href:/Android/i.test(navigator.userAgent)?stores[1].href:desktopUrl;
  const label=link.querySelector('.magnet-label');
  const word=label.firstElementChild;
  const marker=label.querySelector('.magnet-baseline');

  const mobile=matchMedia('(max-width:900px)');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const canvas=document.createElement('canvas');
  canvas.setAttribute('aria-hidden','true');
  link.append(canvas);
  const ctx=canvas.getContext('2d');
  const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
  let progress=0,target=0,frame=0,last=0,hover=false;
  let points=null,unit=0;
  function sample(){
    const font=getComputedStyle(word);
    const box=canvas.getBoundingClientRect();
    const {width,height}=box;
    const dpr=Math.min(devicePixelRatio,2);
    canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
    ctx.setTransform(canvas.width/width,0,0,canvas.height/height,0,0);
    // Keep the text, arrow and QR in the same CSS coordinate space even when
    // the QR is wider than the label or the available width is fractional.
    const scratch=document.createElement('canvas');
    scratch.width=Math.ceil(width*2);scratch.height=Math.ceil(height*2);
    const c=scratch.getContext('2d');
    c.scale(2,2);
    c.font=font.fontWeight+' '+font.fontSize+' '+font.fontFamily;
    c.letterSpacing=font.letterSpacing;
    const x=word.getBoundingClientRect().left-box.left;
    const baseline=marker.getBoundingClientRect().top-box.top;
    c.fillText(word.textContent,x,baseline);
    const bounds=label.getBoundingClientRect();
    const arrow=getComputedStyle(label,'::after');
    const aw=parseFloat(arrow.width),ah=parseFloat(arrow.height);
    c.translate(bounds.right-box.left-aw,bounds.top-box.top+(bounds.height-ah)/2);
    c.scale(aw/16,ah/16);
    c.lineWidth=1.5;
    c.stroke(new Path2D('M3 13 13 3M3 3h10v10'));
    const mask=c.getImageData(0,0,scratch.width,scratch.height).data;
    const glyphs=[];
    for(let x=0;x<scratch.width;x+=2)for(let y=0;y<scratch.height;y+=2){
      if(mask[(y*scratch.width+x)*4+3]>64)glyphs.push([x/2,y/2]);
    }
    // Read every printed module from the very SVG that replaces the particles.
    const side=qr.viewBox.baseVal.width;
    const tile=qr.getBoundingClientRect();
    unit=tile.width/side;
    const map=new Path2D(qr.querySelector('path').getAttribute('d'));
    c.resetTransform();
    const cells=[];
    for(let x=0;x<side;x++)for(let y=0;y<side;y++)
      if(c.isPointInPath(map,x+.5,y+.5))cells.push([tile.left-box.left+(x+.5)*unit,tile.top-box.top+(y+.5)*unit]);
    if(!cells.length||!glyphs.length)return [];
    // A repeatable assignment keeps direction changes continuous.
    const count=cells.length*4;
    return Array.from({length:count},(_,i)=>{
      const [x,y]=glyphs[Math.floor(i*glyphs.length/count)];
      const [tx,ty]=cells[Math.floor(i/4)];
      const bend=Math.sin(i*12.971)*height*.33;
      const delay=.18*(1-i/count)+.09*(.5+.5*Math.sin(i*4.135));
      return {x,y,tx:tx+((i%2)-.5)*unit*.5,ty:ty+((i>>1)%2-.5)*unit*.5,bend,delay};
    });
  }
  function draw(){
    const p=progress;
    // During both crossfades every particle is already at its endpoint.
    const textFade=smooth(p/.14);
    const solid=smooth((p-.86)/.14);
    qr.style.opacity=solid;
    label.style.opacity=1-textFade;
    if(!ctx)return;
    ctx.clearRect(0,0,canvas.width,canvas.height);
    if(p===0||p===1)return;
    if(!points)points=sample();
    if(!points.length){qr.style.opacity=p;label.style.opacity=1-p;return}
    const travel=(p-.14)/.72;
    ctx.globalAlpha=textFade*(1-solid);
    ctx.fillStyle='#ceeaff';
    for(const a of points){
      const t=smooth((travel-a.delay)/.73);
      const arc=4*t*(1-t);
      const x=a.x+(a.tx-a.x)*t+arc*a.bend*.35;
      const y=a.y+(a.ty-a.y)*t+arc*a.bend;
      const r=.68+t*(unit/4-.68);
      ctx.fillRect(x-r,y-r,2*r,2*r);
    }
    ctx.globalAlpha=1;
  }
  function tick(now){
    const step=Math.min(50,now-last)/980;
    last=now;
    progress=target?Math.min(1,progress+step):Math.max(0,progress-step);
    draw();
    frame=progress===target?0:requestAnimationFrame(tick);
  }
  function update(){
    link.href=mobile.matches?mobileUrl:desktopUrl;
    target=Number(!mobile.matches&&(hover||link.matches(':focus-visible')));
    if(mobile.matches||reduced.matches||!ctx){
      cancelAnimationFrame(frame);frame=0;progress=target;draw();
    }else if(!frame&&progress!==target){
      last=performance.now();frame=requestAnimationFrame(tick);
    }
  }
  link.addEventListener('pointerenter',e=>{hover=e.pointerType!=='touch';update()});
  link.addEventListener('pointerleave',()=>{hover=false;update()});
  link.addEventListener('focus',update);
  link.addEventListener('blur',update);
  mobile.addEventListener('change',update);
  reduced.addEventListener('change',update);
  const resize=()=>{points=null;draw()};
  const observer=new ResizeObserver(resize);
  observer.observe(link);observer.observe(label);
  document.fonts.ready.then(resize);
  draw();update();
})();
