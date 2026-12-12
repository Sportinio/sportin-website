/* Followers page motion (prototype, 2026-12-08). Uses the homepage spBuild (copied in unchanged by build-followers.py).
   Reduced motion: nothing here animates; every piece shows its finished state, tabs still work by click; the gathering shows its finished team. */
(function(){
  var RM=matchMedia('(prefers-reduced-motion:reduce)').matches,root=document.documentElement;

  /* entrance, as the homepage does it (its board script is not copied, so this page removes "pre" itself) */
  var shown=false;function enter(){if(shown)return;shown=true;root.classList.remove('pre');setTimeout(function(){root.classList.add('done')},1200)}
  requestAnimationFrame(function(){requestAnimationFrame(enter)});setTimeout(enter,1000);

  /* stagger index for small pieces that come in one after another */
  ['.ijoin img','.res li','.lgr','.tiers img','.dmed img'].forEach(function(s){
    [].forEach.call(document.querySelectorAll(s),function(e){
      var p=e.parentNode,i=[].indexOf.call(p.children,e);e.style.setProperty('--n',i);
      [].forEach.call(e.querySelectorAll('i,.rl i,.ok,.ko'),function(c){c.style.setProperty('--n',i)});
    });
  });

  /* Conquer drawing: a seeded city grid with some landmarks claimed (illustration) */
  var cq=document.querySelector('.cq');
  if(cq){var s=7,k=0;function r(){s=(s*9301+49297)%233280;return s/233280}
    for(var i=0;i<40;i++){var e=document.createElement('i'),v=r();if(v>.72){e.className='c';e.style.setProperty('--n',k++)}else if(v>.6){e.className='c2';e.style.setProperty('--n',k++)}cq.appendChild(e)}}

  /* hero headline, word by word (gojiberry) */
  var h=document.querySelector('.wrv');
  if(h&&!RM){var words=h.textContent.trim().split(/\s+/);h.setAttribute('aria-label',h.textContent.trim());
    h.innerHTML=words.map(function(w,i){return '<span class="w" aria-hidden="true" style="--i:'+i+'">'+w+'</span>'}).join(' ');
    requestAnimationFrame(function(){h.classList.add('go')});}

  /* frames draw in with spBuild, as the homepage cards do, once their top passes 80% of the screen.
     Frames already on screen at load are left alone. Keyboard focus inside a held frame opens it. */
  if(!RM&&window.spBuild&&window.requestAnimationFrame){
    var items=[].slice.call(document.querySelectorAll('[data-build]')).filter(function(el){
      return el.getBoundingClientRect().top>innerHeight*.9;
    }).map(function(el){
      var host=el.parentNode;if(getComputedStyle(host).position==='static')host.style.position='relative';
      return {el:el,b:spBuild({el:el,host:host,guides:'v',dur:900,gap:100,rdur:420}),go:false};
    });
    function check(){
      var lastT=-1,delay=0;
      items.forEach(function(it){
        if(it.go)return;var t=it.el.getBoundingClientRect().top;
        if(t<innerHeight*.8){it.go=true;delay=(Math.abs(t-lastT)<4)?delay+160:(lastT<0?0:delay+160);lastT=t;setTimeout(it.b.start,delay)}
      });
    }
    addEventListener('scroll',check,{passive:true});addEventListener('resize',check);check();
    document.addEventListener('focusin',function(e){items.forEach(function(it){if(it.el.contains(e.target)){it.go=true;it.b.finish()}})});
  }

  /* how it works: tabs with a filling underline that move on by themselves every 6 s, with a pause button */
  var tf=document.querySelector('.ftabs');
  if(tf){
    var tabs=[].slice.call(tf.querySelectorAll('.tb')),pans=[].slice.call(tf.querySelectorAll('.tpan')),pz=tf.querySelector('.fpz'),
        cur=0,t0=0,raf=0,paused=RM,seen=false,DUR=6000;
    function show(n,focus){
      cur=n;tabs.forEach(function(t,i){var on=i===n;t.classList.toggle('on',on);t.setAttribute('aria-selected',on);t.tabIndex=on?0:-1;t.style.removeProperty('--tp')});
      pans.forEach(function(p,i){p.hidden=i!==n;p.classList.toggle('on',i===n)});
      if(focus)tabs[n].focus();t0=0;
    }
    function tick(now){
      if(paused||!seen){raf=0;return}
      if(!t0)t0=now;var p=Math.min(1,(now-t0)/DUR);tabs[cur].style.setProperty('--tp',(p*100).toFixed(1)+'%');
      if(p>=1)show((cur+1)%tabs.length);
      raf=requestAnimationFrame(tick);
    }
    function run(){if(!raf&&!paused&&seen){t0=0;raf=requestAnimationFrame(tick)}}
    function stop(){paused=true;tf.classList.remove('auto');pz.setAttribute('aria-pressed','true');pz.setAttribute('aria-label','Play the steps');tabs[cur].style.removeProperty('--tp')}
    tabs.forEach(function(t,i){
      t.addEventListener('click',function(){show(i);stop()});
      t.addEventListener('keydown',function(e){var d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(d){e.preventDefault();show((i+d+tabs.length)%tabs.length,true);stop()}});
    });
    if(RM){pz.hidden=true}else{
      tf.classList.add('auto');
      pz.addEventListener('click',function(){
        if(paused){paused=false;tf.classList.add('auto');pz.setAttribute('aria-pressed','false');pz.setAttribute('aria-label','Pause the steps');run()}else stop();
      });
      new IntersectionObserver(function(es){seen=es[0].isIntersecting;if(seen)run()},{threshold:.4}).observe(tf);
      tf.addEventListener('focusin',function(e){if(e.target!==pz&&!paused)stop()});
    }
  }

  /* NGO card video: loads and plays only while on screen; pause button stops it */
  [].forEach.call(document.querySelectorAll('.dfoot'),function(a){
    var v=a.querySelector('video'),b=a.querySelector('.vpz'),vis=false,paused=false;if(!v)return;
    if(RM){if(b)b.hidden=true;return}
    function sync(){if(vis&&!paused){if(!v.src)v.src=v.dataset.src;var p=v.play();if(p&&p.catch)p.catch(function(){})}else v.pause()}
    new IntersectionObserver(function(es){vis=es[0].isIntersecting;sync()},{threshold:.3}).observe(a);
    if(b)b.addEventListener('click',function(){paused=!paused;b.setAttribute('aria-pressed',paused);b.setAttribute('aria-label',paused?'Play the video':'Pause the video');sync()});
  });

  /* signature: scattered grey followers gather into one blue team as the section scrolls through */
  var st=document.querySelector('.gstage'),gc=document.getElementById('gcrowd');
  if(st&&gc){
    var AV=['female_1','male_1','female_2','male_2','female_3','male_3'],N=36,COLS=9,S=52,G=8,ds=[],sd=11;
    function rr(){sd=(sd*9301+49297)%233280;return sd/233280}
    for(var j=0;j<N;j++){var im=document.createElement('img');im.className='ga';im.alt='';im.width=52;im.height=52;
      im.src='/proto/media/app/default_avatar_'+AV[j%6]+'.png';gc.appendChild(im);
      ds.push({el:im,sx:rr(),sy:rr(),sc:.6+rr()*.5,rot:(rr()-.5)*30})}
    function lay(){
      var W=st.clientWidth,H=st.clientHeight,tw=COLS*S+(COLS-1)*G,rows=Math.ceil(N/COLS),th=rows*S+(rows-1)*G,
          tx0=Math.round(W*.74-tw/2),ty0=Math.round((H-90-th)/2+20),gt=st.querySelector('.gteam');
      if(gt){gt.style.left=tx0+'px';gt.style.width=tw+'px';gt.style.right='auto'}
      ds.forEach(function(d,i){d.ax=40+d.sx*(W*.44-S);d.ay=64+d.sy*(H-140-S);d.bx=tx0+(i%COLS)*(S+G);d.by=ty0+Math.floor(i/COLS)*(S+G)});
    }
    function ease(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}
    function draw(){
      var r=st.getBoundingClientRect(),p=RM?1:Math.max(0,Math.min(1,(innerHeight*.92-r.top)/(innerHeight*.42+r.height*.5)));
      ds.forEach(function(d,i){
        var q=ease(Math.max(0,Math.min(1,p*1.25-(i%COLS)*.03-Math.floor(i/COLS)*.02))),
            x=d.ax+(d.bx-d.ax)*q,y=d.ay+(d.by-d.ay)*q,sc=d.sc+(1-d.sc)*q,ro=d.rot*(1-q);
        d.el.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) scale('+sc.toFixed(3)+') rotate('+ro.toFixed(1)+'deg)';
        d.el.style.filter='grayscale('+(1-q).toFixed(2)+')';d.el.style.opacity=(.45+.55*q).toFixed(2);
      });
      st.style.setProperty('--gp',ease(Math.max(0,Math.min(1,p*1.3-.25))).toFixed(3));
    }
    lay();draw();var tk=0;
    if(!RM)addEventListener('scroll',function(){if(!tk){tk=requestAnimationFrame(function(){tk=0;draw()})}},{passive:true});
    addEventListener('resize',function(){lay();draw()});
  }

  /* draft marker opens and closes the open questions; Escape closes */
  var db=document.querySelector('.draft'),dn=document.getElementById('dnotes');
  if(db&&dn){
    function tg(o){dn.hidden=!o;db.setAttribute('aria-expanded',o)}
    db.addEventListener('click',function(){tg(dn.hidden)});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!dn.hidden){tg(false);db.focus()}});
  }
})();
