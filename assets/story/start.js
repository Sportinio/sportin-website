(()=>{
  'use strict';
  const root=document.documentElement;
  const desktop=matchMedia('(min-width: 1024px) and (min-height: 570px) and (min-aspect-ratio: 6/5) and (prefers-reduced-motion: no-preference)');
  const preview='/assets/story/optimized/atlas-preview.2cd09df017ab.webp';
  if(desktop.matches){
    const link=document.createElement('link');
    link.rel='preload';link.as='image';link.fetchPriority='high';link.href=preview;
    document.head.append(link);
  }
  let started=false,failed=false;
  // Reserve the first animated opening before the consent widget's timer
  // starts. A deep link, restored scroll position or static page skips it.
  const key='sportin-story-sound';
  let preference=null;
  try{preference=sessionStorage.getItem(key)}catch{}
  if(desktop.matches&&(!location.hash||location.hash==='#opening')&&scrollY<=1&&
     preference!=='sound'&&preference!=='silent'&&window.HTMLDialogElement){
    root.classList.add('sound-pending');
  }
  function releaseWelcome(){
    if(!root.classList.contains('sound-pending'))return;
    const dialog=document.getElementById('sound-welcome');
    if(dialog?.open)dialog.close();
    root.classList.remove('sound-pending');
    document.dispatchEvent(new Event('sportin:welcome-done'));
  }
  window.storySound={
    enabled:preference==='sound',
    save(enabled){
      try{sessionStorage.setItem(key,enabled?'sound':'silent')}catch{}
    },
    releaseWelcome
  };
  window.showStaticStory=()=>{
    failed=true;
    root.classList.remove('desktop-active');
    releaseWelcome();
    if(location.hash==='#contact')document.getElementById('contact')?.scrollIntoView();
  };
  function prepare(){
    root.classList.toggle('desktop-active',desktop.matches&&!failed);
    if(!desktop.matches)releaseWelcome();
    if(!desktop.matches||failed||document.readyState==='loading'||started)return;
    const canvas=document.querySelector('#desktop-story canvas');
    if(!canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:true})){
      window.showStaticStory();
      return;
    }
    started=true;
    const sheet=document.getElementById('people-atlas');
    sheet.src=preview;
    canvas.addEventListener('webglcontextlost',window.showStaticStory);
    const scripts=[
      '/assets/story/three.min.js?v=170c6789f432',
      '/assets/story/scene.js?v=220322ce3036',
      '/assets/story/product.js?v=dae77cdd24ce',
      '/assets/story/story.js?v=82f92990d174'
    ];
    for(const src of scripts){
      const script=document.createElement('script');
      script.async=false;
      script.src=src;
      script.onerror=window.showStaticStory;
      document.head.append(script);
    }
  }
  // Scroll sets the destination. Limit forward playback so Page Down and
  // a trackpad flick still show the full entrance. Reverse follows the user.
  function setupClosing() {
    const footer=document.getElementById('contact');
    if(!footer)return;
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const duration=1350;
    let time=0,frame=0,last=0;
    function tick(now){
      frame=0;
      const visible=1-footer.getBoundingClientRect().top/innerHeight;
      const target=Math.min(1,Math.max(0,visible/.92))*duration;
      const skip=reduced.matches||footer.matches(':focus-within');
      time=skip?duration:Math.min(target,time+Math.min(50,Math.max(0,now-last)));
      last=now;
      footer.style.setProperty('--closing-time',time+'ms');
      footer.classList.toggle('closing-motion',time<duration);
      if(time<target)frame=requestAnimationFrame(tick);
    }
    function update(){
      if(frame)return;
      last=performance.now();
      frame=requestAnimationFrame(tick);
    }
    window.addEventListener('scroll',update,{passive:true});
    window.addEventListener('resize',update);
    footer.addEventListener('focusin',update);
    footer.addEventListener('focusout',update);
    reduced.addEventListener('change',update);
    update();
  }
  document.addEventListener('DOMContentLoaded',setupClosing,{once:true});
  desktop.addEventListener('change',prepare);
  document.addEventListener('DOMContentLoaded',prepare,{once:true});
  prepare();
})();
