'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],world=$('#world'),land=$('#land'),caption=$('#caption'),dlg=$('#dialog'),panel=$('#panel'),reduce=matchMedia('(prefers-reduced-motion:reduce)'),aud=window.forestAudio||{play(){},scene(){},toggle(){return false}};
const route=[
 ['lookout','瞭望塔','虎威威在瞭望塔上远眺青山','FOREST PATROL',30,34],
 ['gate','检查站','虎威威在检查站和游客打招呼','TRAILHEAD','45','44','火种留山外','出发前，先和我检查一下背包。','打开背包'],
 ['report','巡山路','虎威威发现山谷里升起一缕烟','MOUNTAIN WATCH',40,33,'山谷有烟','顺着我的手势，看看远方的树林。','举起望远镜'],
 ['camp','星空营地','虎威威与小朋友在星空下露营','NIGHT CAMP',35,33,'星光作伴','不点篝火，也能照亮营地。','寻找营灯'],
 ['fire','消防一线','虎威威穿着战训服执行任务','FOREST CREW',66,67,'致敬守护者','戴上头盔，我又多了一身装备。','认认装备']
];
const faces=['wave','laugh','roger','cheer','thanks','hmph','morning','night'],moods=['你好呀','哈哈哈','收到','加油','谢谢你','哼','早上好','晚安'],prints=['巡山汇报','空中巡护','防火宣传','森林消防'],sentences=['山路绕过小屋，巡护员的对讲机响了。','跟着无人机的视角，从树梢看见整座山。','小小扩音器，把防火提醒送到林间。','每一次平安归来，都值得庆祝。'];
const iconPaths=['M8 20h32v20H8z M17 20v-7q0-4 4-4h6q4 0 4 4v7 M8 29h32 M18 28v5m12-5v5','M4 34 14 12l10 17 7-12 13 22H4Z M11 19l6 1','M12 14h24l-3 23H15z M12 39h24 M20 14V9a4 4 0 0 1 8 0v5 M24 22v8m-4-4h8','M5 19q16-6 38 0l-4 13q-9 6-15-1-7 7-15 1z M10 22h28 M4 22v4m40-4v4'];
let index=0,face=0,marks=[],feedbackTimer,change=0,prev=0,pointer,lock=false;
try{marks=JSON.parse(localStorage.getItem('hww-patrol-1')||'[]').filter(v=>[1,2,3,4].includes(v))}catch{}
const svg=d=>'<svg viewBox="0 0 48 48" aria-hidden="true"><path d="'+d+'"/></svg>',stamp=n=>'<span class="stamp">'+svg(iconPaths[n-1])+'</span>';
function notify(t){clearTimeout(feedbackTimer);let v=$('#notice');v.textContent=t;v.classList.add('show');feedbackTimer=setTimeout(()=>v.classList.remove('show'),2200)}
function head(k,title,sub=''){return '<div class="panelhead"><small class="eyebrow">'+k+'</small><h2 id="panelTitle">'+title+'</h2>'+(sub?'<p>'+sub+'</p>':'')+'</div>'}
function button(t,act,c='more',n=''){return '<button class="'+c+'" data-do="'+act+'" data-n="'+n+'">'+t+'</button>'}
function play(v){if(!v)return;v.muted=true;v.playsInline=true;v.play().catch(()=>{v.controls=true})}
const bubble=$('#greet video');let timer;
function answer(n){face=n;clearTimeout(timer);let b=$('#greet');b.classList.add('respond');b.querySelector('b').textContent=moods[n]+'！';bubble.src='assets/'+faces[n]+'.mp4';bubble.poster='assets/'+faces[n]+'.webp';play(bubble);aud.play('hello');timer=setTimeout(()=>{b.classList.remove('respond');b.querySelector('b').textContent='和我打招呼';bubble.pause();bubble.removeAttribute('src');bubble.poster='assets/wave.webp';bubble.load()},4500)}
function mapbar(){
 $('#stops').innerHTML=route.map(([key,name],i)=>'<button aria-label="'+name+'" class="station'+(index===i?' active':'')+(marks.includes(i)?' done':'')+'" data-do="jump" data-n="'+i+'" '+(index===i?'aria-current="step"':'')+'><img alt="" src="assets/sm-'+key+'.webp">'+name+'</button>').join('');
 $('#count').textContent=marks.length+'/4';
}
function render(){
 let r=route[index],done=marks.includes(index),isHome=!index;
 let intro='<div class="over">HU WEIWEI &nbsp; / &nbsp; FOREST PATROL</div><img class="word" src="assets/word.svg" alt="虎威威"><h1>绿水青山守护者</h1>';
 caption.innerHTML='<div class="copy '+(isHome?'':'mission')+'">'+(isHome?intro:'<div class="over">'+r[3]+'</div><h1>'+r[6]+'</h1><p>'+r[7]+'</p>')+button('<img src="assets/paw.svg" alt="">'+(isHome?(marks.length===4?'查看巡护纪念卡':marks.length?'继续巡护':'开始巡护'):done?'已盖章 · 再体验':r[8]),isHome?'next':'task','primary')+'</div>';mapbar()
}
function go(n){if(dlg.open)closePanel();if(n<0)n=4;if(n>4)n=0;let r=route[n];let token=++change;
 let show=()=>{if(change!==token)return;index=n;world.dataset.scene=n;world.style.setProperty('--pos',r[4]+'%');world.style.setProperty('--anchor',r[5]+'%');world.classList.toggle('left',n===1||n===4);
 world.style.setProperty('--accent',n===4||n===3?'#ffcb44':'#d8f638');aud.scene(n);let scene=$('#scenery');scene.src='assets/'+r[0]+'.webp';scene.alt=r[2];land.classList.remove('enter');void land.offsetWidth;land.classList.add('enter');render()};
 let temp=new Image();temp.onload=show;temp.onerror=()=>notify('画面暂时未加载，请重试');temp.src='assets/'+r[0]+'.webp'
}
function modal(html){panel.innerHTML=html;if(!dlg.open)dlg.showModal();dlg.scrollTop=0;$('#dismiss').focus({preventScroll:true});bubble.pause()}
function closePanel(){dlg.close();panel.replaceChildren()}
dlg.addEventListener('cancel',e=>{e.preventDefault();closePanel()});dlg.addEventListener('click',e=>{if(e.target===dlg){let r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closePanel()}});
function theatre(n=0){modal(head('EXPRESSION STUDIO','虎威威的表情剧场','选一个心情，看看虎威威怎么回应。')+'<div class="theatre"><button class="screen" data-do="replay" aria-label="重播"><video playsinline muted poster="assets/'+faces[n]+'.webp" src="assets/'+faces[n]+'.mp4"></video><span>重播</span></button><div class="emotes">'+faces.map((id,j)=>button('<img src="assets/'+id+'.webp" alt="">'+moods[j],'face','emotion'+(n===j?' selected':''),j)).join('')+'</div></div>');play($('.screen video'))}
function gallery(){modal(head('FLOATING ISLANDS','森林浮岛画廊','轻触一座岛，看看虎威威今天去了哪里。')+'<div class="islands">'+prints.map((t,i)=>button('<img src="assets/poster'+i+'.webp" alt=""><b>'+t+'</b>','print','print',i)).join('')+'</div>')}
function poster(n){modal('<div class="fullArt"><img src="assets/poster'+n+'.webp" alt="'+prints[n]+'"><div>'+head('FOREST PATROL',prints[n],sentences[n])+button('下一张','print','more',(n+1)%4)+button('回到画廊','gallery','more light')+'</div></div>')}
function pass(){modal(head('PATROL PASSPORT','我的巡护印章','已经收集 '+marks.length+' 枚。'+(marks.length===4?'四站任务全部完成，给自己留张纪念卡吧。':'点击印章前往对应的巡护站点。'))+'<div class="stamps">'+route.slice(1).map((r,i)=>button(stamp(i+1)+r[1]+'<small>'+(marks.includes(i+1)?'已收集':'待探索')+'</small>','jump',marks.includes(i+1)?'earned':'unearned',i+1)).join('')+'</div><div class="panelBottom">'+button(marks.length===4?'制作纪念卡':'去下一站','next')+button('回到瞭望塔','home','more light')+'</div>')}
function next(){if(marks.length===4){souvenir();return}let order=[1,2,3,4].map(v=>(index+v-1)%4+1);go(order.find(n=>!marks.includes(n)))}
function task(){if(index===1||index===4){
 let gate=index===1,opts=gate?['水壶','打火机','望远镜']:['护目镜','对讲机','反光带'];
 let paths=gate?['M18 5h12v8l5 6v21H13V19l5-6z M17 13h14 M13 24h22 M13 34h22','M15 14h18v28H15z M15 23h18 M19 14V8h8v6m2 0v-3h4v3','M5 33l6-23h7l3 23M27 33l3-23h7l6 23M20 22h8M21 33a8 8 0 1 1-16 0 8 8 0 1 1 16 0 M43 33a8 8 0 1 1-16 0 8 8 0 1 1 16 0']: [iconPaths[3],'M14 15h20v26H14z M18 15V5m3 18h7m-7 6h7m-7 6h3','M6 16h36v17H6z M11 30l9-11m0 11 9-11m0 11 9-11'];
 modal(head(route[index][3],gate?'哪件物品要留在山外？':'虎威威用什么保护眼睛？',gate?'翻翻背包，选出需要寄存的物品。':'仔细看看森林消防员的装备。')+'<div class="options">'+opts.map((t,i)=>button(svg(paths[i])+t,'pick','choice',i)).join('')+'</div><p class="response" role="status"></p>');
 }else{let watch=index===2;modal(head(route[index][3],watch?'找到林间的烟柱':'点亮桌上的营灯',watch?'轻触远处冒烟的位置，给虎威威指出方向。':'找到小朋友和虎威威之间的灯，轻点一下。')+'<div class="field '+(watch?'locate':'')+'"><img draggable="false" src="assets/'+route[index][0]+'.webp" alt="'+route[index][2]+'"><button class="target '+(watch?'hiddenRing':'lamp')+'" style="left:'+(watch?66:53.4)+'%;top:'+(watch?33:68)+'%" aria-label="'+(watch?'标记烟柱':'点亮营灯')+'" data-do="hit"></button></div><p class="response" role="status"></p>');let f=$('.field');f.onclick=e=>{if(e.target.closest('button')||lock)return;let b=f.getBoundingClientRect(),x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height;if(watch&&x>.594&&x<.762&&y<.535&&y>.025)return win();$('.response').textContent=watch?'再往虎威威指尖的右上方看看。':'留意桌面上暖黄色的光。';if(watch)$('.target').classList.remove('hiddenRing')}}}
function hit(){if(index===3){lock=true;$('.lamp').style.cssText+=';box-shadow:0 0 85px 38px #ffb623b0;border:0;';$('.response').textContent='营灯亮了！';setTimeout(()=>{lock=false;if(index===3&&dlg.open&&$('.lamp'))win()},750)}else win()}
function win(){if(!index||lock)return;let n=index;aud.play('stamp');if(!marks.includes(n))marks.push(n);try{localStorage.setItem('hww-patrol-1',JSON.stringify(marks))}catch{}render();let msg=['','火种留在山外，谢谢你认真检查！','你看到了山谷里的烟。发现烟火，及时报告。','灯光照亮了小桌，星星照亮了山林。','护目镜保护眼睛。谢谢每一位守护山林的消防员。'][n];let id=['','thanks','roger','night','cheer'][n];
 modal('<div class="success"><video autoplay muted playsinline src="assets/'+id+'.mp4" poster="assets/'+id+'.webp"></video><div class="eyebrow">FOREST PATROL &nbsp; • &nbsp; '+marks.length+' / 4</div><h2 id="panelTitle">'+['','入山检查','林间观察','无火露营','装备识别'][n]+'章到手！</h2><p>'+msg+'</p>'+button(marks.length===4?'领取纪念卡':'前往下一站','next','primary collect')+button('查看印章','pass','more light')+'</div>');play($('.success video'))}
async function souvenir(){modal(head('FOREST PATROL','山林守护者纪念卡','长按图片或点下方按钮保存。')+'<div id="souvenir" style="text-align:center">正在盖章…</div>');let im=new Image();im.src='assets/poster0.webp';await im.decode();if(!$('#souvenir'))return;
 const can=document.createElement('canvas');can.width=1080;can.height=1560;let ctx=can.getContext('2d');ctx.drawImage(im,0,0,1080,1440);let grad=ctx.createLinearGradient(0,925,0,1350);grad.addColorStop(0,'#073e3400');grad.addColorStop(1,'#073e34');ctx.fillStyle=grad;ctx.fillRect(0,920,1080,430);ctx.fillStyle='#073e34';ctx.fillRect(0,1345,1080,215);ctx.fillStyle='#D8F638';ctx.font='bold 34px Arial';ctx.fillText('HU WEIWEI     /     FOREST PATROL',70,84);ctx.fillStyle='#fff9e9';ctx.font='900 85px sans-serif';ctx.fillText('绿水青山守护者',67,1230);ctx.fillStyle='#d8f638';ctx.font='bold 36px sans-serif';ctx.fillText('虎威威   /   四站巡护完成',72,1300);
 iconPaths.forEach((d,j)=>{ctx.save();ctx.translate(160+254*j,1420);ctx.strokeStyle='#d8f638';ctx.lineWidth=5;ctx.beginPath();ctx.arc(0,0,74,0,Math.PI*2);ctx.stroke();ctx.scale(2.2,2.2);ctx.lineJoin='round';ctx.lineCap='round';ctx.translate(-24,-24);ctx.lineWidth=3;ctx.stroke(new Path2D(d));ctx.restore()});
 let src;try{src=can.toDataURL('image/jpeg',.94)}catch{src='assets/poster0.webp'}$('#souvenir').innerHTML='<img class="souvenir" alt="绿水青山守护者纪念卡" src="'+src+'"><a class="stampbtn" href="'+src+'" download="虎威威-山林守护者.jpg">保存纪念卡</a> '+button('回到首页','home','more light')}
document.addEventListener('click',e=>{let el=e.target.closest('[data-do]');if(!el)return;let k=el.dataset.do,n=Number(el.dataset.n);if(k!=='sound')aud.play('tap');switch(k){case 'home':go(0);break;case 'jump':go(n);break;case 'next':next();break;case 'sound':{let v=aud.toggle();el.setAttribute('aria-pressed',String(v));el.setAttribute('aria-label',v?'关闭森林声音':'开启森林声音');notify(v?'林间声音已开启':'声音已关闭');break}case 'close':closePanel();break;case 'theatre':theatre();break;case 'face':theatre(n);break;case 'gallery':gallery();break;case 'print':poster(n);break;case 'pass':pass();break;case 'hello':answer((face+1)%8);break;case 'replay':{let v=$('.screen video');v.currentTime=0;play(v);break}case 'task':task();break;case 'hit':hit();break;case 'pick':if(n===(index===1?1:0))win();else{el.classList.add('nope');$('.response').textContent=index===1?'找找能点着火的物品。':'再看看虎威威的眼睛周围。'}break}});
window.addEventListener('keydown',e=>{if(dlg.open||e.altKey||e.ctrlKey||e.metaKey)return;if(e.key==='ArrowRight')go(index+1);if(e.key==='ArrowLeft')go(index-1)});
world.addEventListener('wheel',e=>{if(dlg.open||Math.abs(e.deltaY)<22||e.ctrlKey||Date.now()-prev<1000)return;prev=Date.now();go(index+(e.deltaY>0?1:-1))},{passive:true});
world.addEventListener('touchstart',e=>{pointer=e.touches[0]},{passive:true});world.addEventListener('touchend',e=>{if(!pointer||dlg.open)return;let d=e.changedTouches[0].clientX-pointer.clientX;if(Math.abs(d)>68)go(index+(d>0?-1:1));pointer=null});
world.addEventListener('pointermove',e=>{if(reduce.matches||e.pointerType!=='mouse')return;land.style.setProperty('--px',(e.clientX/innerWidth-.5)*-19+'px');land.style.setProperty('--py',(e.clientY/innerHeight-.5)*-12+'px')});
for(let i=0;i<14;i++){let a=document.createElement('i'),w=7+Math.random()*18;a.style.cssText='left:'+Math.random()*96+'%;width:'+w+'px;height:'+w*.42+'px;animation-duration:'+(7+Math.random()*9)+'s;animation-delay:-'+Math.random()*20+'s;filter:blur('+(w>18?2:.3)+'px)';$('#leaves').append(a)}
world.dataset.scene='0';render();if(!reduce.matches){bubble.play().catch(()=>{});bubble.addEventListener('ended',()=>{if(!$('#greet').classList.contains('respond')){bubble.removeAttribute('src');bubble.load()}},{once:true})}

