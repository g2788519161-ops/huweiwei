(() => {
  const d = document.createElement('dialog');
  d.id = 'fireGate';
  d.setAttribute('aria-label','森林防火挑战 · 火种留山外');
  document.body.append(d);
  const items = [
    ['打火机','<rect x="19" y="20" width="26" height="37" rx="5" fill="#fa6136"/><path fill="#ccd6ca" d="M19 23V10h15v7h11v6Z"/><circle cx="39" cy="12" r="5" fill="#879b92"/><path d="M25 30v17" stroke="white"/>'],
    ['火柴','<g transform="rotate(35 32 32)"><rect x="15" y="12" width="23" height="43" rx="3" fill="#ffca53"/><path fill="#f56a39" d="M15 20h23v26H15z"/><path d="M49 15v39" stroke-width="6"/><path d="M49 15v39" stroke="#ffd998"/><ellipse cx="49" cy="13" rx="4" ry="7" fill="#ed442b"/></g>'],
    ['烟花','<g transform="rotate(30 32 32)"><path d="M32 30v29M42 43q12 6 7 12"/><path fill="#fe573c" d="M21 20h22v24H21z"/><path fill="#ffc135" d="M14 20 32 3l18 17zM21 31l22-9v9l-22 9z"/></g>'],
    ['水壶','<rect x="24" y="7" width="16" height="12" rx="3" fill="#258db0"/><rect x="17" y="18" width="30" height="39" rx="9" fill="#4bd6ee"/><path stroke="white" d="M24 28v15"/>'],
    ['望远镜','<path fill="#6ebf92" d="M9 43l7-30h12l2 10h4l2-10h12l7 30Z"/><circle fill="#96ecfa" cx="19" cy="42" r="12"/><circle fill="#96ecfa" cx="45" cy="42" r="12"/><path d="M16 40l3-3m23 3 3-3" stroke="white"/>'],
    ['帽子','<path fill="#83cc58" d="M9 39Q9 12 32 12t23 27Z"/><path fill="#4eab67" d="M9 37h46l6 9q-30 11-58 0Z"/><path d="M32 13q-10 6-9 23"/><circle cx="32" cy="11" r="3" fill="#ffcf63"/>']
  ];
  const icon = i => '<svg viewBox="0 0 64 64" stroke="#13453d" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none">'+items[i][1]+'</svg>';
  d.innerHTML = '<div class="fg-wrap"><div class="fg-bar"><strong>森林防火挑战</strong><button data-g="pause">暂停</button><button data-g="exit">退出</button></div><div class="fg-road"><div class="fg-score"></div><div class="fg-drop"></div><div class="fg-box">寄存箱</div></div><div class="fg-tip" role="status"></div></div><div class="fg-cover"></div>';
  const get = s => d.querySelector('.fg-'+s);
  const road=get('road'), cover=get('cover'), drop=get('drop'), box=get('box');
  let frame, mode, demo, queue, lane, start, elapsed, errors, done;
  const btn = (a,t) => '<button data-g="'+a+'">'+t+'</button>';
  function card(title,html,buttons) {
    cover.hidden=false;
    cover.innerHTML='<div><small>HU WEIWEI　 /　入山检查站</small><h2>'+title+'</h2>'+html+buttons+'</div>';
    cover.querySelector('button').focus();
  }
  function move(n) {
    lane=Math.max(0,Math.min(n,2));
    box.style.left=(lane+.5)*100/3+'%';
  }
  function intro() {
    mode='ready';
    move(1);
    drop.hidden=true;
    get('score').textContent=get('tip').textContent='';
    card('火种留山外','<p>点按或拖动寄存箱，接住这三种物品</p><div class="fg-list">'+[0,1,2].map(i=>'<div>'+icon(i)+items[i][0]+'</div>').join('')+'</div><p>遇到水壶、望远镜、帽子就移开。<br>也可以用 ← → 键换道，空格暂停。</p>',btn('play','开始挑战')+btn('demo','看演示')+btn('exit','返回'));
  }
  function run(auto){
    demo=auto;
    queue=[];
    for(let r=0;r<(demo?1:2);r++){
      const pool=[0,1,2,3,4,5];
      while(pool.length)queue.push([pool.splice(Math.floor(Math.random()*pool.length),1)[0],Math.floor(Math.random()*3)]);
    }
    if(auto)queue=[[0,0],[3,0],[2,2]];
    done=0; errors=[]; move(1);
    get('tip').textContent=demo?'演示中 · 观察寄存箱的位置':'接住火种，避开日用品';
    nextDrop();
  }
  function nextDrop(){
    if(done===queue.length){
      mode='end';
      if(demo)return intro();
      const review=[...new Set(errors)];
      card(errors.length?'巡检完成':'全对！山林守护者','<p>正确判断 '+(done-errors.length)+' / '+done+'</p><p>'+(review.join('　')||'所有火种都留在了山外。')+'</p>',btn('play','再玩一局')+btn('exit','返回'));
      return;
    }
    const [i,x]=queue[done];
    get('score').textContent=(demo?'演示':'正确 '+(done-errors.length))+'　·　第 '+(done+1)+' / '+queue.length+' 件';
    drop.innerHTML=icon(i)+'<b>'+items[i][0]+'</b>';
    drop.style.left=(x+.5)*100/3+'%';
    drop.style.transform='none';drop.style.top='38px';
    drop.hidden=false;
    elapsed=0;
    resume();
  }
  function resume(){
    cover.hidden=true;
    d.focus({preventScroll:true});
    mode='run';
    start=performance.now()-elapsed;
    frame=requestAnimationFrame(tick);
  }
  function tick(now){
    const [i,x]=queue[done];
    const p=Math.max(0,(now-start)/(demo?2100:2450-done*95));
    if(demo && p>.36)move(i<3?x:(x+1)%3);
    drop.style.transform='translateY('+Math.min(p,1)*(box.offsetTop-drop.offsetHeight-38)+'px)';
    if(p<1){frame=requestAnimationFrame(tick);return}
    const ok=(x===lane)===(i<3);
    const label=items[i][0];
    if(!ok)errors.push((i<3?'漏拦':'误收')+label);
    get('tip').textContent=(ok?'✓ 正确　':'✗ 注意　')+label+(i<3?'要留在山外':'可以放行');
    get('tip').style.color=ok?'#dcff64':'#ffb191';
    drop.hidden=true;
    mode='feedback';
    done++;
    start=now;
    function wait(t){
      if(t-start>=800)nextDrop();
      else frame=requestAnimationFrame(wait);
    }
    frame=requestAnimationFrame(wait);
  }
  function pause(){
    if(mode==='feedback'){
      cancelAnimationFrame(frame);
      nextDrop();
    }
    if(mode!=='run')return;
    elapsed=performance.now()-start;
    cancelAnimationFrame(frame);
    mode='paused';
    card('巡检暂停','<p>已检查 '+done+' 件</p>',btn('resume','继续')+btn('play','重玩')+btn('exit','退出'));
  }
  d.onclick=e=>{
    const a=e.target.dataset.g;
    if(a==='exit')d.close();
    if(a==='pause')pause();
    if(a==='resume')resume();
    if(a==='play'||a==='demo'){get('tip').style.color='';run(a==='demo')}
  };
  d.onkeydown=e=>{
    if(e.code==='Space' && ['run','feedback','paused'].includes(mode)){
      e.preventDefault();
      if(!e.repeat)mode==='paused'?resume():pause();
    } else if(!demo && mode==='run' && ['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();move(lane+(e.key==='ArrowLeft'?-1:1));
    }
  };
  function point(e){
    const rect=road.getBoundingClientRect();
    if(!demo && mode==='run')move(Math.floor((e.clientX-rect.left)*3/rect.width));
  }
  road.onpointerdown=e=>{road.setPointerCapture(e.pointerId);point(e)};
  road.onpointermove=e=>{if(road.hasPointerCapture(e.pointerId))point(e)};
  document.addEventListener('visibilitychange',()=>{if(d.open&&document.hidden)pause()});
  d.onclose=()=>{if(!d.open){cancelAnimationFrame(frame);mode='off'}};
  window.HWWGame={open(){cancelAnimationFrame(frame);d.showModal();intro()}};
})();


