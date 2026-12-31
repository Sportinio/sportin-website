(()=>{
  // Unlock one shared audio graph inside the first real touch. All five
  // phrases and both stadium loops then use this same Web Audio context.
  const files=['line-1.wav?v=ae2e7f1b7487','line-2.wav?v=18e97022b6e6','line-3.wav?v=807cb9cd16d9','common.mp3?v=675478c40316','need.mp3?v=bb413c78883b','stadium49.mp3?v=3898019c46c0','drums50.mp3?v=a23e43b7fc31'];
  const loudness=[-22.44,-21.30,-26.51,-24.98,-24.32];
  const button=document.querySelector('#voice');
  const dialog=document.querySelector('#sound-welcome');
  let context,buffers,enabled=false,index=0,token=0,spoken=null,bed=[],level=0;
  function paint(){
    button.setAttribute('aria-pressed',String(enabled));
    button.setAttribute('aria-label',button.title=enabled?'Mute sound':'Enable sound');
    button.classList.toggle('live',enabled);
  }
  function stop(){
    ++token;
    if(!spoken)return;
    const {gain,source}=spoken,now=context.currentTime;
    if(!enabled){source.stop();spoken=null;return}
    gain.gain.setTargetAtTime(0,now,.018);
    source.stop(now+.09);spoken=null;
  }
  function play(buffer,loop){
    const source=context.createBufferSource(),gain=context.createGain();
    source.buffer=buffer;source.loop=loop;gain.gain.value=0;
    source.connect(gain).connect(context.destination);source.start();
    return {gain,source};
  }
  async function narrate(){
    if(!enabled||index<0||!buffers)return;
    const request=++token;
    const buffer=await buffers[index];
    if(request!==token||!buffer)return;
    spoken=play(buffer,false);
    spoken.gain.gain.setTargetAtTime(10**((-27.31-loudness[index])/20),context.currentTime,.009);
    spoken.source.onended=()=>{if(token===request)spoken=null};
  }
  function enable(){
    try{
      if(!context){
        context=new (window.AudioContext||window.webkitAudioContext)();
        const prime=context.createBufferSource();
        prime.buffer=context.createBuffer(1,1,context.sampleRate);prime.connect(context.destination);prime.start();
        buffers=files.map(async file=>{
          try{
            const res=await fetch('/assets/story/audio/'+file);
            return await context.decodeAudioData(await res.arrayBuffer());
          }catch(error){console.warn(file,error);return null}
        });
        buffers.slice(5).forEach((promise,i)=>promise.then(buffer=>{if(buffer)bed[i]=play(buffer,true)}));
      }
      enabled=true;
      context.resume().catch(()=>{enabled=false;paint()});
      if(!spoken)narrate();
    }catch(error){enabled=false;console.warn(error)}
    paint();
  }
  button.onclick=()=>{
    dismiss();
    if(!enabled){enable();return}
    enabled=false;context.suspend();paint();
  };
  document.addEventListener('visibilitychange',()=>{
    if(!context||!enabled)return;
    if(document.hidden)context.suspend();else context.resume();
  });
  function dismiss(){
    if(!dialog.open||dialog.classList.contains('leaving'))return;
    dialog.classList.add('leaving');
    setTimeout(()=>dialog.close(),320);
  }
  document.querySelector('#enter-sound').onclick=()=>{
    if(dialog.classList.contains('leaving'))return;
    dismiss();enable();
  };
  document.querySelector('#enter-silent').onclick=document.querySelector('#close-welcome').onclick=dismiss;
  addEventListener('keydown',e=>{if(e.key==='Escape')dismiss()});
  paint();dialog.open=true;
  window.phoneAudio={
    dismiss,
    cue(next){
      if(index===next)return;
      stop();index=next;
        narrate();
    },
    stadium(amount){
      if(!context||!enabled)return;
      const next=amount*(spoken?.105:.25);
      if(next===level&&bed.every(track=>track.target===next))return;
      level=next;
      bed.forEach((track,i)=>{
        track.target=next;
        track.gain.gain.setTargetAtTime(level*(i?.55:1),context.currentTime,.095);
      });
    }
  };
})();
