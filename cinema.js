'use strict';
const films=['防火检查员','防火宣传员','巡山护林员','森林消防员'];
const len=['00:31','00:34','00:28','00:35'];
let wasOn=false;
function cinema(n=0,auto=false){
 if(!dlg.classList.contains('cinema')){
  wasOn=$('.sound').getAttribute('aria-pressed')==='true';if(wasOn)aud.toggle()
 }
 dlg.classList.add('cinema');
 modal(head('HU WEIWEI   /   FOREST CINEMA','森林防火短片剧场')+'<div class="filmrow"><div><div class="player"><video preload="metadata" src="assets/film'+n+'.mp4" controls playsinline webkit-playsinline x5-playsinline poster="assets/film'+n+'.webp" aria-label="'+films[n]+'"></video></div><div class="now"><h3>'+films[n]+'</h3>'+button(n==3?'回到第一集':'播放下一集','episode','episode',(n+1)%4)+'</div></div><div class="list">'+films.map((s,i)=>button('<img alt="" src="assets/film'+i+'.webp"><span>'+s+'<small>'+(i===n?'当前选集 · ':'')+len[i]+'</small></span>','episode','film'+(i===n?' showing':''),i)).join('')+'</div></div>');
 const v=$('.player video');if(auto)v.play().catch(()=>{});v.addEventListener('ended',()=>{$('.now .episode').classList.add('attention')});v.addEventListener('error',()=>{$('.player').innerHTML='<a class="episode" href="assets/film'+n+'.mp4">用系统播放器观看'+films[n]+'</a>'},{once:true})
}
document.addEventListener('click',e=>{let el=e.target.closest('[data-do]');if(!el)return;if(el.dataset.do==='cinema')cinema(0,true);if(el.dataset.do==='episode')cinema(+el.dataset.n,true)});
dlg.addEventListener('close',()=>{if(dlg.classList.contains('cinema')){dlg.classList.remove('cinema');if(wasOn)aud.toggle();wasOn=false}});
document.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||reduce.matches)return;let p=e.target.closest('.print');if(!p)return;let b=p.getBoundingClientRect();p.style.setProperty('--turn',((e.clientX-b.left)/b.width-.5)*15+'deg');p.style.setProperty('--lean',((e.clientY-b.top)/b.height-.5)*-11+'deg')});
document.addEventListener('pointerout',e=>{let p=e.target.closest('.print');if(p&&!p.contains(e.relatedTarget)){p.style.removeProperty('--turn');p.style.removeProperty('--lean')}});

