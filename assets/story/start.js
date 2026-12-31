(()=>{
  'use strict';
  const root=document.documentElement;
  // The phone story is an enhancement of the same homepage. Keep the
  // server-rendered version for reduced motion, tablets and basic browsers.
  const phone=matchMedia('(max-width: 767px), (max-width: 980px) and (max-height: 500px)');
  const motion=matchMedia('(prefers-reduced-motion: no-preference)');
  if(phone.matches&&motion.matches&&window.HTMLDialogElement&&window.ResizeObserver&&
     CSS.supports('width','1cqw')&&new URLSearchParams(location.search).get('static')!=='1'){
    const atlas=document.createElement('link');
    atlas.rel='preload';atlas.as='image';atlas.href='/mobile-preview/atlas.webp?v=ef90aa75324b';atlas.fetchPriority='high';
    document.head.append(atlas);
    let failed=false;
    function fallback(){
      if(failed)return;
      failed=true;
      const url=new URL(location.href);
      url.searchParams.set('static','1');
      location.replace(url);
    }
    window.staticPhoneFallback=fallback;
    const timeout=setTimeout(fallback,12000);
    document.addEventListener('sportin:phone-ready',()=>clearTimeout(timeout),{once:true});
    const styles=['/touch/style.css?v=26d6e36f4a16','/touch/products.css?v=ef88b35c01d0'].map(href=>{
      const link=document.createElement('link');
      link.rel='stylesheet';link.href=href;link.media="not all";link.onerror=fallback;
      document.head.append(link);
      return link;
    });

    document.addEventListener('DOMContentLoaded',()=>{
      const phoneStory=document.getElementById('phone-story');
      if(!phoneStory)return fallback();
      const fragment=phoneStory.content.cloneNode(true);
      const main=fragment.querySelector('main');
      main.style.visibility='hidden';
      document.addEventListener('sportin:phone-ready',()=>{main.style.visibility=''}, {once:true});
      const canvas=fragment.querySelector('#people');
      if(!canvas.getContext('webgl2',{alpha:true,antialias:true}))return fallback();
      canvas.addEventListener('webglcontextlost',fallback);
      // Preserve the live widget and its listener from cookie-consent.js.
      const settings=document.getElementById('cknFoot');
      if(settings)fragment.querySelector('.legal a').after(settings);
      document.getElementById('desktop-story').remove();
      document.getElementById('mobile-story').remove();
      document.getElementById('contact').remove();
      phoneStory.replaceWith(fragment);
      scrollTo(0,0);
      for(const link of document.querySelectorAll('link[rel=stylesheet]')){
        if(/\/assets\/story\/(story|mobile|product|footer)\.css/.test(link.href))link.disabled=true;
      }
      for(const link of styles)link.media="all";
      const scripts=['/assets/story/three.min.js?v=170c6789f432','/touch/pitch.js?v=8ff732050d7c','/touch/formations.js?v=fb6e9c17798d',
        '/touch/crowd.js?v=f56fb38ab060','/touch/audio.js?v=9ea120b42672','/touch/products.js?v=c198e20cc881','/touch/app.js?v=188689f58485'];
      for(const src of scripts){
        const script=document.createElement('script');
        script.async=false;script.src=src;script.onerror=fallback;
        document.head.append(script);
      }
      motion.addEventListener('change',()=>location.reload(),{once:true});
      phone.addEventListener('change',()=>location.reload(),{once:true});
    },{once:true});
    return;
  }
  const footer=new URLSearchParams(location.search).get('footer');
  root.dataset.footer=['a','b','c','d','e','f'].includes(footer)?footer:'f';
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
  const variant=new URLSearchParams(location.search).get('sound');
  const previewSound=desktop.matches&&['a','b','c'].includes(variant);
  if(previewSound){
    if(!location.hash||location.hash==='#opening'){
      history.scrollRestoration='manual';
      scrollTo(0,0);
    }
  }else try{preference=sessionStorage.getItem(key)}catch{}
  const cookiePreview=new URLSearchParams(location.search).get('cookie')==='1';
  if(desktop.matches&&!cookiePreview&&(!location.hash||location.hash==='#opening')&&scrollY<=1&&
     preference!=='sound'&&preference!=='silent'&&window.HTMLDialogElement){
    root.dataset.soundPreview=previewSound?variant:'a';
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
    invite:!cookiePreview&&preference!=='sound'&&preference!=='silent',
    save(enabled){
      if(previewSound)return;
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
      '/assets/story/story.js?v=a188d97f2212'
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
    footer.querySelector('.foot-year').textContent=new Date().getFullYear();
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const duration=1350;
    let time=0,frame=0,last=0,walkTime=0;
    const handoff=root.dataset.footer==='e';
    if(root.dataset.footer==='f'){
      const magnetic=document.createElement('script');
      magnetic.src='/assets/story/footer-magnet.js?v=8bfa4c049b66';
      document.head.append(magnetic);
    }
    if(handoff){
      const script=document.createElement('script');
      script.src='/assets/story/footer-walk.js?v=0b7d54a6328c';
      script.onload=update;
      document.head.append(script);
    }
    function tick(now){
      frame=0;
      const visible=1-footer.getBoundingClientRect().top/innerHeight;
      const target=Math.min(1,Math.max(0,visible/.92))*duration;
      const skip=reduced.matches||footer.matches(':focus-within');
      const delta=Math.min(50,Math.max(0,now-last));
      time=skip?duration:Math.min(target,time+delta);
      last=now;
      footer.style.setProperty('--closing-time',time+'ms');
      footer.classList.toggle('closing-motion',time<duration);
      let walking=false;
      if(handoff&&window.paintFooterWalk){
        const end=5300;
        // Don't wait for a long mobile footer to fit fully on screen.
        const destination=Math.min(1,Math.max(0,visible/.85))*end;
        walkTime=skip?end:Math.min(destination,walkTime+delta);
        window.paintFooterWalk(footer,walkTime,reduced.matches);
        walking=walkTime<destination;
      }
      if(time<target||walking)frame=requestAnimationFrame(tick);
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
