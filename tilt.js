'use strict';
(()=>{
 const gyro=document.getElementById('gyro'),root=document.documentElement,dialog=document.getElementById('dialog'),cap=(v,m=1)=>Math.min(m,Math.max(-m,v));
 let listening=false,origin=null,wanted=[0,0],current=[0,0],timer=0,raf=0,active=false,using='',pending=false;
 function apply(x,y){
  const X=cap(x),Y=cap(y);
  for(const [k,v] of Object.entries({tx:X*9+'px',ty:Y*6+'px',rx:-Y*3.8+'deg',ry:X*5+'deg',cx:50+X*37+'%',cy:50+Y*36+'%',lx:(X+1)*50+'%',ly:(1+Y)*50+'%'}))root.style.setProperty('--'+k,v)
 }
 function smooth(){raf=0;if(!listening||!active||document.hidden)return;let moved=false;for(let i=0;i<2;i++){let d=wanted[i]-current[i];current[i]+=d*.16;if(Math.abs(d)>.005)moved=true}apply(...current);if(moved)raf=requestAnimationFrame(smooth)}
 function base(){origin=null;wanted=[0,0];current=[0,0];apply(0,0)}
 function input(x,y,source){
  if(!listening||document.hidden||!Number.isFinite(x)||!Number.isFinite(y))return;
  if(using&&using!==source)return;
  if(!origin){using=source;origin=[x,y];clearTimeout(timer);if(!active)notify('体感已开启，试着轻轻倾斜手机');active=true;root.classList.add('tilt-on');gyro.setAttribute('aria-pressed','true');gyro.setAttribute('aria-label','关闭体感');return}
  let angle=(screen.orientation?.angle??window.orientation??0)*Math.PI/180;
  let dx=((x-origin[0]+540)%360-180),dy=((y-origin[1]+540)%360-180);
  if(Math.abs(dx)>80||Math.abs(dy)>80){base();return}
  let x1=dx*Math.cos(angle)+dy*Math.sin(angle),y1=dy*Math.cos(angle)-dx*Math.sin(angle);
  wanted=[cap(x1/21),cap(y1/18)];if(!raf)raf=requestAnimationFrame(smooth)
 }
 function orient(e){input(e.gamma,e.beta,'orientation')}
 function motion(e){let g=e.accelerationIncludingGravity;if(!g||g.x==null||g.y==null||g.z==null)return;input(Math.atan2(g.x,Math.hypot(g.y,g.z))*180/Math.PI,Math.atan2(-g.y,Math.abs(g.z))*180/Math.PI,'gravity')}
 function reset(){clearTimeout(timer);cancelAnimationFrame(raf);raf=0;listening=active=false;using='';window.removeEventListener('deviceorientation',orient);window.removeEventListener('devicemotion',motion);base();root.classList.remove('tilt-on');gyro.setAttribute('aria-pressed','false');gyro.setAttribute('aria-label','开启体感')}
 gyro.addEventListener('click',async()=>{
  if(pending)return;if(listening){reset();notify('已关闭体感');return}
  const sensor=window.DeviceOrientationEvent||window.DeviceMotionEvent;
  if(!sensor||!window.isSecureContext){notify('此浏览器不支持体感，可用手指滑动');return}
  pending=true;
  try{if(typeof sensor.requestPermission==='function'&&await sensor.requestPermission()!=='granted')throw Error('not granted');
  listening=true;notify('请自然握住手机，正在校准');window.addEventListener('deviceorientation',orient,{passive:true});window.addEventListener('devicemotion',motion,{passive:true});
  timer=setTimeout(()=>{if(!active){reset();notify('未收到感应数据，仍可触摸操作')}},3200)
  }catch{reset();notify('体感未开启，可继续触摸操作')}finally{pending=false}
 });
 window.addEventListener('orientationchange',base);screen.orientation?.addEventListener?.('change',base);document.addEventListener('visibilitychange',base);
 const obs=new MutationObserver(()=>{
  let f=dialog.querySelector('.field');if(!f||f.querySelector('.aim'))return;
  const a=document.createElement('button');a.className='aim';a.type='button';a.setAttribute('aria-label','瞄准后确认');a.innerHTML='<span>+</span>';
  a.onclick=e=>{e.stopPropagation();if(!active)return;let x=.50+.37*current[0],y=.50+.36*current[1];if((index===2&&x>.59&&x<.76&&y<.54)||(index===3&&Math.abs(x-.534)<.09&&Math.abs(y-.68)<.15))hit();else $('.response').textContent='再移动一点，或直接点选目标。'};
  f.append(a);if(active)$('.response').textContent='倾斜手机，瞄准后点取景框。'
 });obs.observe(panel,{childList:true});
})();
