(() => {
  const root = document.createElement('dialog');
  root.id = 'emotionStage';
  root.setAttribute('aria-label','虎威威的表情剧场');
  root.innerHTML = `
    <div class="es-haze"></div>
    <div class="es-head"><strong><img src="assets/paw.svg" alt="">表情剧场</strong>
      <div class="es-tabs"><button data-group="0">全部 18</button><button data-group="1">日常互动</button><button data-group="2">森林防火</button></div>
      <div class="es-exits"><button data-act="home"><span aria-hidden="true">←</span> 返回主页</button><button data-act="close" aria-label="关闭表情剧场">×</button></div>
    </div>
    <div class="es-deck">
      <button data-act="prev" class="es-side"><img alt=""><span></span></button>
      <div class="es-main"><video muted playsinline loop></video><i></i></div>
      <button data-act="next" class="es-side"><img alt=""><span></span></button>
    </div>
    <div class="es-controls">
      <button data-act="prev" aria-label="上一个表情">←</button>
      <div aria-live="polite"><small></small><h2></h2></div>
      <button data-act="next" aria-label="下一个表情">→</button>
    </div>
    <div class="es-tools"><button data-act="play">暂停</button><button data-act="again">↻ 重播</button><button data-act="auto" aria-pressed="false">连续播放</button></div>
    <div class="es-strip" aria-label="表情列表"></div>`;
  document.body.append(root);
  const q=s=>root.querySelector(s), strip=q('.es-strip'), video=q('video'), toggle=q('[data-act=play]'), auto=q('[data-act=auto]');
  const names=moods.slice();
  names[0]='你好'; names[4]='感谢';
  const all=faces.map((_,i)=>i);
  const groups=[all,all.slice(0,10),all.slice(10)];
  const poster=i=>'assets/'+faces[i]+'.webp'+(faces[i]==='duty'?'?v=duty2':'');
  let list=all, current=0, startX, wheelTime=0, serial=0;
  const pad=n=>String(n).padStart(2,'0');
  function playClip(){
    const ticket=serial;
    video.play().catch(()=>{if(ticket===serial && video.paused) toggle.textContent=video.error?'重新加载':'播放'});
  }
  function step(offset){
    return list[(list.indexOf(current)+offset+list.length)%list.length];
  }
  function center(smooth=true){
    const active=strip.querySelector('[aria-pressed=true]');
    if(active)strip.scrollTo({left:active.offsetLeft+(active.offsetWidth-strip.clientWidth)/2,behavior:smooth&&!reduce.matches?'smooth':'instant'});
  }
  function show(i){
    current=i;
    serial++;
    const n=list.indexOf(i);
    q('.es-haze').style.backgroundImage='url('+poster(i)+')';
    q('small').textContent=(i<10?'日常互动':'森林防火')+'　/　'+pad(n+1)+' — '+pad(list.length);
    q('h2').textContent=names[i];
    root.querySelectorAll('.es-side').forEach((btn,k)=>{
      const id=step(k?1:-1);
      btn.querySelector('img').src=poster(id);
      btn.querySelector('span').textContent=names[id];
      btn.setAttribute('aria-label',(k?'下一个':'上一个')+'，'+names[id]);
    });
    [...strip.children].forEach((btn,j)=>btn.setAttribute('aria-pressed',j===n));
    center();
    video.poster=poster(i);
    video.src='assets/'+faces[i]+'.mp4'+(faces[i]==='duty'?'?v=duty2':'');
    q('.es-main i').style.transform='scaleX(0)';
    if(!reduce.matches)q('.es-main').animate([{opacity:.5,transform:'translateY(12px) scale(.96)'},{opacity:1,transform:'none'}],{duration:310,easing:'ease-out'});
    playClip();
  }
  function filter(group,id){
    list=groups[group];
    root.querySelectorAll('[data-group]').forEach((btn,j)=>btn.setAttribute('aria-pressed',j===group));
    strip.innerHTML=list.map(i=>'<button data-id="'+i+'"><img alt="" src="'+poster(i)+'"><span>'+names[i]+'</span></button>').join('');
    show(id??list[0]);
  }
  function advance(delta){show(step(delta))}
  function sequence(on){
    auto.setAttribute('aria-pressed',on);
    auto.textContent=on?'✓ 连续播放':'连续播放';
    video.loop=!on;
  }
  function pausePlay(){
    if(video.error)show(current);
    else if(video.paused)playClip();
    else video.pause();
  }
  root.onclick=e=>{
    const b=e.target.closest('button');
    if(!b)return;
    const {act,group,id}=b.dataset;
    if(group!=null)filter(Number(group));
    if(id!=null)show(Number(id));
    if(act==='home'){
      root.close();
      if(location.hash)history.replaceState(history.state,'',location.pathname+location.search);
      if(window.parent!==window){
        try {
          const outer=window.parent;
          if(window.frameElement?.matches('.phone-wall iframe') && outer.location.hash)
            outer.history.replaceState(outer.history.state,'',outer.location.pathname+outer.location.search);
        } catch {}
      }
      window.openHWW('home');
      document.querySelector('.brand').focus({preventScroll:true});
      return;
    }
    if(act==='close')root.close();
    if(act==='prev'||act==='next')advance(act==='prev'?-1:1);
    if(act==='play')pausePlay();
    if(act==='again'){video.currentTime=0;playClip()}
    if(act==='auto'){sequence(video.loop);if(video.paused)playClip()}
  };
  video.onplaying=()=>toggle.textContent='暂停';
  video.onpause=()=>toggle.textContent=video.error?'重新加载':'播放';
  video.onerror=()=>toggle.textContent='重新加载';
  video.onended=()=>{if(root.open&&!video.loop)advance(1)};
  video.ontimeupdate=()=>q('.es-main i').style.transform='scaleX('+(video.currentTime/video.duration||0)+')';
  root.onkeydown=e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();advance(e.key==='ArrowRight'?1:-1)}
    if(e.code==='Space'&&e.target===root){e.preventDefault();pausePlay()}
  };
  const deck=q('.es-deck');
  deck.onwheel=e=>{
    const delta=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;
    if(e.ctrlKey||Math.abs(delta)<15||performance.now()-wheelTime<480)return;
    wheelTime=performance.now();advance(Math.sign(delta));
  };
  video.onpointerdown=e=>{startX=e.clientX;video.setPointerCapture(e.pointerId)};
  video.onpointercancel=()=>startX=null;
  video.onpointerup=e=>{
    if(startX==null)return;
    const dx=e.clientX-startX;startX=null;
    if(Math.abs(dx)>35)advance(dx<0?1:-1);
    else pausePlay();
  };
  strip.onwheel=e=>{if(!e.ctrlKey&&Math.abs(e.deltaY)>Math.abs(e.deltaX))strip.scrollLeft+=e.deltaY};
  window.addEventListener('resize',()=>{if(root.open)center(false)});
  root.onclose=()=>{
    if(root.open)return;
    serial++;video.pause();video.removeAttribute('src');video.load();
  };
  window.HWWFaces={open(i=0){
    if(!root.open)root.showModal();
    sequence(false);filter(0,all.includes(i)?i:0);root.focus();
  }};
})();
