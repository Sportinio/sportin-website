/* SportIn cookie consent "climber", shared by every page (Adrian 2026-12-09).
   A rendered cookie character climbs up over the bottom edge of the window, asks in a speech bubble,
   and climbs back down after a choice. Choice in localStorage 'sportin-consent' (12 months),
   window.spConsent + 'sportin:consent' event. ?cookie=1 forces it, ?still=1 shows the still pose.
   Include with <script src="/cookie-consent.js" defer></script>. Source of truth: this file. */
(function(){
  if(document.getElementById('ckc'))return;
  // Local Google Fonts Latin subsets under the OFL in /assets/consent/.
  // Private family names avoid redefining fonts on other pages.
  var fonts="@font-face{font-family:'Cookie Instrument Sans';src:url('/assets/consent/instrument-sans.woff2?v=6219bc4bfdfc') format('woff2');font-weight:400 600;font-display:swap}"+
    "@font-face{font-family:'Cookie Fustat';src:url('/assets/consent/fustat-600.woff2?v=3eb118e5a587') format('woff2');font-weight:600;font-display:swap}";
  var st=document.createElement('style');st.id='ckStyle';st.textContent=fonts+"\n.ckc{position:fixed;left:max(16px,calc(50% - 562px));bottom:0;width:256px;height:230px;z-index:60;pointer-events:none;overflow:hidden}\n.ckc[hidden],.ckb[hidden]{display:none}\n.ckc video,.ckc img{position:absolute;inset:0;width:100%;height:100%;display:block;opacity:0}\n.ckc .on{opacity:1}\n.ckc .fade{transition:opacity .18s cubic-bezier(.23,1,.32,1)}\n.ckb{position:fixed;left:calc(max(16px,calc(50% - 562px)) + 228px);bottom:120px;z-index:61;width:min(440px,calc(100vw - 210px));box-sizing:border-box;\n  padding:20px 22px 18px;border-radius:16px;background:#fff;color:#0A1020;font-family:'Cookie Instrument Sans','Helvetica Neue',Arial,sans-serif;\n  box-shadow:0 0 0 1px rgba(10,16,32,.07),0 12px 24px -12px rgba(10,16,32,.25);\n  opacity:0;transform:scale(.96);transform-origin:-4px calc(100% - 30px);transition:opacity .28s cubic-bezier(.23,1,.32,1),transform .28s cubic-bezier(.23,1,.32,1)}\n.ckb.in{opacity:1;transform:none}\n.ckb.leave{opacity:0;transform:scale(.98);transition:opacity .15s cubic-bezier(.23,1,.32,1),transform .15s cubic-bezier(.23,1,.32,1)}\n.ckb::before{content:\"\";position:absolute;left:-10px;bottom:22px;width:11px;height:16px;background:#fff;clip-path:polygon(100% 0,0 70%,100% 100%)}\n.ckb h2{margin:0;font:600 20px/26px 'Cookie Fustat','Helvetica Neue',Arial,sans-serif;letter-spacing:-.01em}\n.ckb > p{margin:6px 0 0;font:400 15px/22px 'Cookie Instrument Sans','Helvetica Neue',Arial,sans-serif;color:rgba(10,16,32,.72)}\n.ckb a{color:#0751FB;text-underline-offset:3px}\n.ckb .act{display:flex;align-items:center;gap:10px;margin-top:16px}\n.ckb .act button{white-space:nowrap;height:44px;flex:1;padding:0 16px;border:0;border-radius:8px;font:600 15px/1 'Cookie Instrument Sans','Helvetica Neue',Arial,sans-serif;cursor:pointer;transition:transform .2s cubic-bezier(.22,1,.28,1)}\n.ckb .act button:active{transform:scale(.97)}\n.ckb .b-yes{background:#0751FB;color:#fff}\n.ckb .b-no{background:#0A1020;color:#fff}\n.ckb .act .b-pick{flex:none;padding:0 6px;background:none;color:#0751FB;text-decoration:underline;text-underline-offset:3px}\n.ckb .pick{display:none;flex-direction:column;gap:10px;margin-top:10px}\n.ckb.choosing .pick{display:flex}\n.ckb.choosing > p{display:none}\n.ckb .pick label{display:flex;align-items:center;gap:10px;font:500 14px/20px 'Cookie Instrument Sans','Helvetica Neue',Arial,sans-serif;cursor:pointer}\n.ckb .pick label small{display:block;font:400 13px/18px 'Cookie Instrument Sans','Helvetica Neue',Arial,sans-serif;color:rgba(10,16,32,.6)}\n.ckb .pick input{appearance:none;flex:none;width:40px;height:24px;margin:0;border-radius:12px;background:rgba(10,16,32,.18);position:relative;cursor:pointer;transition:background-color .2s}\n.ckb .pick input::after{content:\"\";position:absolute;top:3px;left:3px;width:18px;height:18px;border-radius:50%;background:#fff;transition:transform .25s cubic-bezier(.22,1,.28,1)}\n.ckb .pick input:checked{background:#0751FB}\n.ckb .pick input:checked::after{transform:translateX(16px)}\n.ckb .pick input:focus-visible,.ckb button:focus-visible{outline:2px solid #0751FB;outline-offset:2px}\n/* phone: the cookie climbs the bottom-left corner, the bubble sits above it, full width, its tail pointing down at the cookie */\n@media(max-width:767px){\n  .ckc{left:4px;width:167px;height:150px}\n  .ckb{left:12px;right:12px;bottom:158px;width:auto;padding:16px 16px 14px;border-radius:14px;transform-origin:72px calc(100% + 10px)}\n  .ckb::before{left:62px;bottom:-10px;width:18px;height:11px;clip-path:polygon(0 0,100% 0,30% 100%)}\n  .ckb h2{font-size:18px;line-height:24px}\n  .ckb > p{font-size:14px;line-height:20px}\n  .ckb .act{gap:8px;margin-top:14px}\n  .ckb .act button{height:44px;padding:0 10px;font-size:14px}\n  .ckb .act .b-pick{padding:0 4px}\n}\n/* privacy policy, read in place: the /privacy-policy page's content in a modal dialog, so the visitor never leaves */\n.ckp{width:min(720px,calc(100vw - 32px));max-height:min(82vh,860px);padding:0;border:0;border-radius:16px;background:#fff;color:#0A1020;\n  box-shadow:0 0 0 1px rgba(10,16,32,.07),0 24px 48px -16px rgba(10,16,32,.35);overflow:hidden;opacity:0;transform:translateY(8px) scale(.98);\n  transition:opacity .22s cubic-bezier(.23,1,.32,1),transform .22s cubic-bezier(.23,1,.32,1),overlay .22s allow-discrete,display .22s allow-discrete}\n.ckp[open]{display:flex;flex-direction:column;opacity:1;transform:none}\n@starting-style{.ckp[open]{opacity:0;transform:translateY(8px) scale(.98)}}\n.ckp::backdrop{background:rgba(10,16,32,.4);transition:background-color .22s}\n.ckp .hd{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 16px 14px 24px;border-bottom:1px solid rgba(10,16,32,.08)}\n.ckp .hd b{font:600 16px/22px 'Cookie Fustat','Helvetica Neue',Arial,sans-serif}\n.ckp .x{width:40px;height:40px;border:0;border-radius:8px;background:rgba(10,16,32,.06);color:#0A1020;font:400 22px/1 'Cookie Instrument Sans','Helvetica Neue',Arial,sans-serif;cursor:pointer}\n.ckp .x:focus-visible{outline:2px solid #0751FB;outline-offset:2px}\n.ckp .bd{overflow:auto;overscroll-behavior:contain;padding:8px 24px 28px;font:400 15px/24px 'Cookie Instrument Sans','Helvetica Neue',Arial,sans-serif;color:rgba(10,16,32,.8)}\n.ckp .bd h1{margin:12px 0 4px;font:600 26px/32px 'Cookie Fustat','Helvetica Neue',Arial,sans-serif;color:#0A1020}\n.ckp .bd h2{margin:28px 0 8px;font:600 18px/24px 'Cookie Fustat','Helvetica Neue',Arial,sans-serif;color:#0A1020;scroll-margin-top:12px}\n.ckp .bd h3,.ckp .bd h4{margin:20px 0 6px;font:600 15px/22px 'Cookie Instrument Sans','Helvetica Neue',Arial,sans-serif;color:#0A1020}\n.ckp .bd p,.ckp .bd ul,.ckp .bd ol{margin:0 0 12px}\n.ckp .bd ul,.ckp .bd ol{padding-left:20px}\n.ckp .bd a{color:#0751FB;text-underline-offset:3px}\n.ckp .bd table{width:100%;border-collapse:collapse;margin:0 0 16px;font-size:14px;line-height:20px}\n.ckp .bd th,.ckp .bd td{text-align:left;vertical-align:top;padding:8px;border-bottom:1px solid rgba(10,16,32,.1)}\n.ckp .bd .meta,.ckp .bd .versioning{font-size:13px;color:rgba(10,16,32,.55)}\n.ckp .bd .toc{margin:16px 0;padding:14px 16px;border-radius:12px;background:rgba(10,16,32,.04)}\n.ckp .bd .toc ol{margin:0;columns:2;column-gap:24px}\n@media(max-width:767px){.ckp{width:100vw;max-width:100vw;max-height:88vh;margin:auto 0 0;border-radius:16px 16px 0 0}.ckp .bd{padding:4px 18px 24px}.ckp .bd .toc ol{columns:1}}\n@media(prefers-reduced-motion:reduce){.ckp{transition:opacity .15s}}\n@media(prefers-reduced-motion:reduce){.ckb,.ckb.leave{transition:opacity .2s}.ckb{transform:none}}\n";document.head.appendChild(st);
  var box=document.createElement('div');box.innerHTML="<div class=\"ckc\" id=\"ckc\" aria-hidden=\"true\" hidden>\n  <video id=\"ckV1\" muted playsinline preload=\"none\"><source src=\"/media/cookie/climb.mov\" type='video/quicktime; codecs=\"hvc1\"'><source src=\"/media/cookie/climb.webm\" type=\"video/webm\"></video>\n  <video id=\"ckV2\" muted playsinline loop preload=\"none\"><source src=\"/media/cookie/idle.mov\" type='video/quicktime; codecs=\"hvc1\"'><source src=\"/media/cookie/idle.webm\" type=\"video/webm\"></video>\n  <video id=\"ckV3\" muted playsinline preload=\"none\"><source src=\"/media/cookie/drop.mov\" type='video/quicktime; codecs=\"hvc1\"'><source src=\"/media/cookie/drop.webm\" type=\"video/webm\"></video>\n  <img id=\"ckStill\" src=\"\" data-src=\"/media/cookie/cookie-stand.webp\" alt=\"\">\n</div>\n<aside class=\"ckb\" id=\"ckb\" role=\"region\" aria-labelledby=\"ckbT\" hidden>\n  <h2 id=\"ckbT\">Psst. Steps, and a few cookies?</h2>\n  <p>With your OK, cookies show us what works on this site and let our ads find you again. Say no and we use only what the site needs to work. <a href=\"/privacy-policy\">Privacy policy</a></p>\n  <div class=\"pick\" role=\"group\" aria-label=\"Cookie choices\">\n    <label><input type=\"checkbox\" id=\"ckbA\"><span>Analytics<small>Which pages work</small></span></label>\n    <label><input type=\"checkbox\" id=\"ckbM\"><span>Marketing<small>Our ads, for past visitors</small></span></label>\n  </div>\n  <div class=\"act\">\n    <button type=\"button\" class=\"b-pick\" id=\"ckbPick\">Choose</button>\n    <button type=\"button\" class=\"b-no\" id=\"ckbNo\">No, thanks</button>\n    <button type=\"button\" class=\"b-yes\" id=\"ckbYes\">Accept cookies</button>\n  </div>\n</aside>\n<dialog class=\"ckp\" id=\"ckp\" aria-labelledby=\"ckpT\">\n  <div class=\"hd\"><b id=\"ckpT\">Privacy policy</b><button type=\"button\" class=\"x\" id=\"ckpX\" aria-label=\"Close privacy policy\">&times;</button></div>\n  <div class=\"bd\" id=\"ckpB\" tabindex=\"0\"><p>Loading\u2026</p></div>\n</dialog>";
  while(box.firstChild)document.body.appendChild(box.firstChild);
})();
(function(){
  var wrap=document.getElementById('ckc'),bub=document.getElementById('ckb');if(!wrap||!bub)return;
  var $=function(id){return document.getElementById(id)};
  // Only the homepage supplies this template. Keep the shared widget
  // and its original defaults on all other routes.
  var template=$('story-consent'),returnTo=null;
  if(template)bub.replaceChildren(template.content.cloneNode(true));
  function preferences(open){
    bub.classList.toggle('choosing',open);
    $('ckbPick').setAttribute('aria-expanded',String(open));
    $('ckbPreferences').inert=!open;
    $('ckbYes').textContent=open?'Save choices':'Accept all';
  }
  var V={climb:$('ckV1'),idle:$('ckV2'),drop:$('ckV3')},still=$('ckStill');
  var reduce=matchMedia('(prefers-reduced-motion:reduce)'),stillMode=/[?&]still=1/.test(location.search);
  /* The clips are framed so the ledge the cookie climbs is the bottom row of the video, and the video sits on the
     bottom of the window: the cookie climbs the real edge of the screen. */
  var bubT=0,cur=null,state='off',gen=0;
  var CLIMB_FROM=.6,BUBBLE_DELAY=200,DROP_RATE=1.5,DROP_STOP=4.3;
  function show(v){cur=v;[V.climb,V.idle,V.drop,still].forEach(function(x){x.classList.toggle('on',x===v)})}
  function want(v){if(v.preload!=='auto'){v.preload='auto';v.load()}}
  function quiet(){[V.climb,V.idle,V.drop].forEach(function(x){x.pause();x.onended=null;x.ontimeupdate=null;x.playbackRate=1})}
  function standStill(){quiet();cur=null;state='idle';still.src=still.dataset.src;[V.climb,V.idle,V.drop].forEach(function(x){x.classList.remove('on')});still.classList.add('on');bubbleIn()}
  function bubbleIn(){clearTimeout(bubT);bub.classList.remove('leave');bub.hidden=false;void bub.offsetWidth;bub.classList.add('in');if(returnTo&&document.activeElement===returnTo)bub.focus({preventScroll:true});if(!reduce.matches&&!stillMode)want(V.drop)}
  function firstFrame(v,cb){if(v.requestVideoFrameCallback)v.requestVideoFrameCallback(function(){cb()});else v.addEventListener('playing',function f(){v.removeEventListener('playing',f);cb()})}
  /* climb from a given time (0.6 s skips the hands-only opening; reopening during the exit resumes from the mirror frame) */
  function climb(from){
    var g=++gen;quiet();state='climb';
    want(V.climb);V.climb.addEventListener('canplaythrough',function(){want(V.idle)},{once:true});
    V.climb.currentTime=from;
    V.climb.onended=function(){if(g!==gen)return;toIdle(g)};
    var p=V.climb.play();if(p&&p.then)p.then(function(){if(g===gen)show(V.climb)},function(){if(g===gen)standStill()});else show(V.climb);
  }
  /* hold the last climb frame, start the loop, fade it in once its first frame is drawn */
  function toIdle(g){
    state='idle';V.idle.currentTime=0;V.idle.classList.add('fade');
    firstFrame(V.idle,function(){if(g!==gen)return;V.idle.classList.add('on');cur=V.idle;
      setTimeout(function(){if(g!==gen)return;V.climb.classList.remove('on');V.idle.classList.remove('fade')},200)});
    V.idle.play();
    /* the bubble only appears once the cookie has finished climbing and stands still */
    bubT=setTimeout(function(){if(g===gen)bubbleIn()},BUBBLE_DELAY);
  }
  /* exit: the climb reversed, 1.5x, stopped once the head is below the edge, then a short fade */
  function leave(done){
    var g=++gen;
    if(reduce.matches||stillMode||cur===null){state='off';wrap.style.transition='opacity .15s';wrap.style.opacity=0;setTimeout(function(){if(g===gen)done()},160);return}
    quiet();state='drop';
    var fin=function(){if(g!==gen)return;V.drop.ontimeupdate=null;V.drop.onended=null;V.drop.pause();
      wrap.style.transition='opacity .12s cubic-bezier(.23,1,.32,1)';wrap.style.opacity=0;
      setTimeout(function(){if(g!==gen)return;state='off';done()},130)};
    V.drop.currentTime=0;V.drop.playbackRate=DROP_RATE;
    V.drop.ontimeupdate=function(){if(V.drop.currentTime>=DROP_STOP)fin()};V.drop.onended=fin;
    var p=V.drop.play();var go=function(){if(g===gen)show(V.drop)};if(p&&p.then)p.then(go,fin);else go();
  }
  function start(event){
    if(template&&event&&event.currentTarget instanceof HTMLElement)returnTo=event.currentTarget;
    /* already open: leave it as it is */
    if(state==='climb'||state==='idle'){if(!bub.hidden)bub.focus();return}
    var from=CLIMB_FROM;
    if(state==='drop'&&V.climb.duration)from=Math.max(CLIMB_FROM,V.climb.duration-V.drop.currentTime);
    busy=false;clearTimeout(bubT);wrap.hidden=false;wrap.style.transition='';wrap.style.opacity='';
    bub.classList.remove('in','leave','choosing');bub.hidden=true;$('ckbPick').hidden=false;$('ckbYes').textContent='Accept cookies';
    if(template){bub.inert=false;preferences(false)}
    if(saved){A.checked=!!saved.analytics;M.checked=!!saved.marketing}
    if(reduce.matches||stillMode){standStill();return}
    climb(from);
  }
  /* consent */
  var K='sportin-consent',force=/[?&]cookie=1/.test(location.search),saved=null,busy=false,A=$('ckbA'),M=$('ckbM');
  try{saved=JSON.parse(localStorage.getItem(K)||'null')}catch(e){}
  if(saved&&Date.now()-saved.at>365*864e5)saved=null;
  function publish(c){window.spConsent={analytics:!!c.analytics,marketing:!!c.marketing};document.dispatchEvent(new CustomEvent('sportin:consent',{detail:window.spConsent}))}
  publish(saved||{});
  function close(c){if(busy)return;busy=true;
    saved={analytics:!!c.analytics,marketing:!!c.marketing,at:Date.now()};try{localStorage.setItem(K,JSON.stringify(saved))}catch(e){}publish(saved);
    if(template){
      if(bub.contains(document.activeElement)&&returnTo&&returnTo.isConnected)returnTo.focus({preventScroll:true});
      returnTo=null;bub.inert=true;
    }
    clearTimeout(bubT);bub.classList.remove('in');bub.classList.add('leave');bubT=setTimeout(function(){bub.hidden=true},template?220:160);
    leave(function(){wrap.hidden=true;busy=false})}
  $('ckbYes').addEventListener('click',function(){if(bub.classList.contains('choosing'))close({analytics:A.checked,marketing:M.checked});else close({analytics:1,marketing:1})});
  bub.tabIndex=-1;
  $('ckbNo').addEventListener('click',function(){close({})});
  $('ckbPick').addEventListener('click',function(){
    if(template){
      var open=!bub.classList.contains('choosing');
      preferences(open);
      if(open)A.focus({preventScroll:true});
      return;
    }
    bub.classList.add('choosing');this.hidden=true;$('ckbYes').textContent='Save choices';A.focus()});
  if(template)bub.addEventListener('keydown',function(e){
    if(e.key==='Escape'&&bub.classList.contains('choosing')){
      preferences(false);$('ckbPick').focus();
    }
  });
  /* privacy policy in a dialog: fetch the page once, show its main content, keep the visitor here */
  var pd=$('ckp'),pb=$('ckpB'),pLoaded=false;
  function openPolicy(e){
    if(/^\/privacy-policy\/?$/.test(location.pathname)){var c=document.getElementById('s10');if(c){e.preventDefault();c.scrollIntoView({behavior:'smooth',block:'start'})}return}
    if(!pd||!pd.showModal)return;e.preventDefault();
    if(!pLoaded){fetch('/privacy-policy/').then(function(r){return r.text()}).then(function(h){
        var d=new DOMParser().parseFromString(h,'text/html'),m=d.querySelector('main');if(!m)throw 0;
        m.querySelectorAll('script,style,link').forEach(function(x){x.remove()});
        pb.innerHTML=m.innerHTML;pLoaded=true;pb.scrollTop=0;
      }).catch(function(){pd.close();location.href='/privacy-policy'})}
    pd.showModal();pb.scrollTop=0;$('ckpX').focus();
  }
  if(pd&&template){
    // Route paging commands to the policy even when the close button has focus.
    pd.addEventListener('keydown',function(e){
      if(e.altKey||e.ctrlKey||e.metaKey||e.key===' '&&e.target.closest('button'))return;
      var page=pb.clientHeight*.86,delta={ArrowUp:-42,ArrowDown:42,PageUp:-page,PageDown:page,
        Home:-pb.scrollHeight,End:pb.scrollHeight,' ':e.shiftKey?-page:page}[e.key];
      if(typeof delta==='number'){e.preventDefault();pb.scrollTop+=delta}
    });
    pd.addEventListener('wheel',function(e){
      if(!e.ctrlKey&&(!pb.contains(e.target)||pb.scrollHeight<=pb.clientHeight))e.preventDefault();
    },{passive:false});
  }
  if(pd){
    bub.querySelector('a[href="/privacy-policy"]').addEventListener('click',openPolicy);
    $('ckpX').addEventListener('click',function(){pd.close()});
    pd.addEventListener('click',function(e){if(e.target===pd)pd.close()});
    pd.addEventListener('close',function(){var a=bub.querySelector('a[href="/privacy-policy"]');if(a&&!bub.hidden)a.focus()});
    /* contents links scroll inside the dialog instead of changing the page */
    pb.addEventListener('click',function(e){var a=e.target.closest('a[href^="#"]');if(!a)return;var s=pb.querySelector(a.getAttribute('href'));if(s){e.preventDefault();s.scrollIntoView({behavior:reduce.matches?'auto':'smooth',block:'start'})}});
  }
  window.spCookieSettings=start;
  function begin(){
    if(document.documentElement.classList.contains('sound-pending')){
      document.addEventListener('sportin:welcome-done',begin,{once:true});
      return;
    }
    if(document.visibilityState==='visible')start();
    else document.addEventListener('visibilitychange',begin,{once:true});
  }
  if(!saved||force){
    if(!reduce.matches&&!stillMode&&!document.documentElement.classList.contains('sound-pending'))want(V.climb);
    setTimeout(begin,force?600:1000)
  }
  document.querySelectorAll('[data-cookie-settings]').forEach(function(b){b.addEventListener('click',start)});
  var pl=document.querySelector('footer a[href="/privacy-policy"]')||(function(){var f=document.querySelectorAll('footer a');return f.length?f[f.length-1]:null})();
  if(pl&&!$('cknFoot')){var bt=document.createElement('button');bt.type='button';bt.id='cknFoot';bt.textContent='Cookie settings';bt.className=pl.className;
    bt.style.cssText='background:none;border:0;padding:0;font:inherit;color:inherit;cursor:pointer';bt.addEventListener('click',start);
    var li=pl.closest('li');if(li){var n=li.cloneNode(false);n.appendChild(bt);li.after(n)}else pl.after(bt)}
})();
