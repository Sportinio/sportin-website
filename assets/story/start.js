(()=>{
  'use strict';
  const root=document.documentElement;
  const desktop=matchMedia('(min-width: 1024px) and (min-height: 570px) and (min-aspect-ratio: 6/5) and (prefers-reduced-motion: no-preference)');
  let started=false,failed=false;
  window.showStaticStory=()=>{
    failed=true;
    root.classList.remove('desktop-active');
    if(location.hash==='#contact')document.getElementById('contact')?.scrollIntoView();
  };
  function prepare(){
    root.classList.toggle('desktop-active',desktop.matches&&!failed);
    if(!desktop.matches||failed||document.readyState==='loading'||started)return;
    const canvas=document.querySelector('#desktop-story canvas');
    if(!canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:true})){
      window.showStaticStory();
      return;
    }
    started=true;
    const sheet=document.getElementById('people-atlas');
    sheet.src=sheet.dataset.src;
    canvas.addEventListener('webglcontextlost',window.showStaticStory);
    for(const src of ['three.min','scene','product','story']){
      const script=document.createElement('script');
      script.async=false;
      script.src='/assets/story/'+src+'.js';
      script.onerror=window.showStaticStory;
      document.head.append(script);
    }
  }
  desktop.addEventListener('change',prepare);
  document.addEventListener('DOMContentLoaded',prepare,{once:true});
  prepare();
})();
