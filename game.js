(()=>{
 const d=document.createElement('dialog');d.id='trailRescue';d.setAttribute('aria-label','森林防火挑战 · 青山救援');document.body.append(d);
 const gear=[
 ['手机','📱','报警并保持联络'],['步道图','🗺️','核对编号和位置'],['饮用水','💧','安全处补充水分'],['哨子','📣','协助救援队定位'],['充电宝','🔋','维持必要通话'],['手电筒','🔦','天暗后发信号'],['相机','📷','记录风景'],['零食','🍎','补充能量'],['打火机','🔥','火种禁止进山'],['烟花','🧨','火种禁止进山'],['野炊炉','🍳','林区不生火'],['香烟','🚬','林区禁止吸烟']
 ];
 const gearOrder=()=>gear.map((_,i)=>i).sort(()=>Math.random()-.5);
 const btn=(act,label,cl='')=>'<button data-r="'+act+'" class="'+cl+'">'+label+'</button>';
 const safe='演练不会拨打真实电话。遇到实际火情，优先远离危险并及时报警，听从现场指挥。';
 const scene=['gate','report','lookout','fire','camp','camp','gate'];
 const bundled = window.HWWGameMedia;
 const chapterArt = {
   patrol: ['山路巡查', '虎威威驾驶巡护车沿山路前进，远处山坡升起烟柱'],
   fire: ['专业灭火', '穿着消防装备的虎威威在火场处置火情'],
   rescue: ['水空协作', '虎威威在救援艇上联络空中队员，直升机正在作业']
 };
 function chapter(key) {
   const [title, alt] = chapterArt[key];
   const src = bundled?.[key] || 'assets/chapter-' + key + '.webp';
   return '<figure class="rs-chapter"><img src="' + src + '" alt="' + alt +
     '" width="1440" height="812"><figcaption>' + title + '</figcaption></figure>';
 }
 const stages=['入山准备','发现烟柱','报告位置','选择撤离路线','集合点联络','引导救援','平安会合'];
 let dial="",contact=false,bag,phase,order,seconds,timer,paused,feedback,errors,first,done,night,post,layout,remaining,points,spent;
 function stop(){clearInterval(timer)}
 function frame(title,body,n=0){
 const art = phase === -1 ? 'patrol' : n === 3 ? 'fire' : n === 5 ? 'rescue' : '';
 d.classList.toggle('rs-with-chapter', Boolean(art));
 const tint = 'linear-gradient(135deg,#072e28,#164f40)';
 d.style.backgroundImage = bundled || art ? tint :
   'linear-gradient(90deg,#001d1e3b,#00232291),url(assets/'+scene[n]+'-compact.webp)';
 d.innerHTML=`<div class="rs-bar"><strong>森林防火挑战</strong>${phase===0?btn('pause',paused?'继续':'暂停'):''}${phase>=0?btn('again','重玩'):''}${btn('exit','退出')}</div><div class="rs-body">${art ? chapter(art) : ''}${body}</div>`;
 }
 function intro(){
 stop();phase=-1;
 frame('',`<section class="rs-paper rs-intro"><small>青山步道　/　森林草原防火演练</small><h2>等到虎威威</h2><p>你和两名同伴在开放步道远足。用 <b>60 秒</b>装好 5 件物资，优先带手机、步道图和饮用水，再一起应对山火，抵达救援集合点。</p><div class="rs-line">01　收拾背包　 →　 02　撤离险区　 →　 03　救援会合</div>${btn('begin','开始 60 秒备物　→','rs-main')}${btn('free','不限时练习')}<footer>${safe}</footer></section>`)
 }
 function start(free){
 stop();phase=0;paused=false;seconds=free?null:60;bag=[];errors=[];order=gearOrder();points=0;spent=[];night=Math.random()>.5;post=['松岭 03','青溪 07','云杉 12'][Math.floor(Math.random()*3)];layout=Math.random()<.5;
 feedback='轻点装入，再点取出。火种和野炊炉留在山外。';pack();
 if(!free)timer=setInterval(()=>{if(!paused&&phase===0){seconds--;if(seconds<=0)leave();else d.querySelector('.rs-clock').textContent=seconds+' 秒'}},1000)
 }
 function inventory(){
 return '<div class="rs-bag">'+Array.from({length:5},(_,j)=>{
 const i=bag[j];return '<span class="'+(spent.includes(i)?'rs-used':'')+'">'+(i==null?'＋':gear[i][1]+' '+gear[i][0])+'</span>'}).join('')+'</div>'
 }
 function pack(){
 if(paused)return frame('',`<section class="rs-paper"><h2>备物暂停</h2>${btn('pause','继续整理','rs-main')}</section>`);
 frame('',`<section class="rs-paper rs-pack"><small>入山检查站　/　01</small><h2>准备背包 <b class="rs-clock">${seconds===null?'练习':seconds+' 秒'}</b></h2>
 <div class="rs-grid">${order.map(i=>btn('gear'+i,'<i>'+gear[i][1]+'</i>'+gear[i][0],bag.includes(i)?'chosen':'')).join('')}</div>
 <div class="rs-msg" role="status">${feedback}</div>${inventory()}${btn('leave','检查完毕，出发 →','rs-main')}</section>`)
 }
 function take(i){
 if(i>=8){feedback='✕ '+gear[i][0]+'不能带入。'+gear[i][2]+'。';if(!errors.includes(feedback))errors.push(feedback)}
 else if(bag.includes(i)){bag.splice(bag.indexOf(i),1);feedback='已取出'+gear[i][0]}
 else if(bag.length>=5)feedback='背包已满，先取出一件。';
 else{bag.push(i);feedback=gear[i][0]+'　·　'+gear[i][2]}
 pack()
 }
 function leave(){
 stop();
 if(!bag.includes(0)||!bag.includes(1)||!bag.includes(2)){
   phase=7;
   const missed=[0,1,2].filter(i=>!bag.includes(i)).map(i=>gear[i][0]);
   frame('', '<section class="rs-paper"><small>检查站 · 同伴提醒</small><h2>还缺少必备物品</h2>'+inventory()+'<p>先带好手机、步道图和饮用水。你还缺'+missed.join('、')+'。队友可以借你，腾出背包位置再出发。</p>'+btn('supply','补齐物资','rs-main')+btn('free','重新整理')+'</section>');return
 }
 contact=false;dial='';phase=1;remaining=5;feedback='';first=true;done=false;round()}
 function caseData(){
 const has=i=>bag.includes(i);
 return [
 null,
 ['林间出现烟柱','前方山坡冒出浓烟，风正把烟吹向步道。同行的两名伙伴还在身旁。',has(0)?'提醒同伴远离烟火，安全时拨 119':'提醒同伴撤离，请同行者立即拨 119','靠近烟柱拍照，确认火势','取水去扑火','游客应先避险、及时报警，不靠近火场，不参加扑救。',0],
 ['说清我们在哪里',has(1)?'你展开步道图，对照路牌。接警员询问位置和人数。':'同伴读出身边的路牌编号。接警员询问位置和人数。',post+'，北坡有烟，我们共 3 人','只说山里着火了就挂断','先绕到烟柱旁，测量火场大小','说明所在地区、步道编号、烟火方位、人数及联系方式，按接警员指示行动。',1],
 ['选一条撤离路线','救援人员确认图上标出的广场仍安全，通往广场的横向道路畅通。西侧火势向东蔓延。','沿指引横向撤离到开阔广场','向上跑到山顶看火势','顺着火势往东进入密林','远离火线和浓烟，不向山顶或狭谷跑。路线要根据现场火势及救援指引选择。',null],
 ['三人抵达集合点','你们已到指定广场，暂时远离火场。手机只剩 8% 的电，救援队要求保持联络。',has(4)?'接上充电宝，报告三人位置和状态':'开启省电模式，报告位置并保持联络','直播山火，等网友帮忙','分头回林中寻找遗落的物品','在确认安全的位置清点同伴，补充饮水、保持通信。若火势变化，及时更新位置，按指挥转移。',4],
 ['虎威威正在靠近',night?'天色渐暗，队员请你们从安全集合点发出信号。':'远处传来救援队的呼喊，队员请你们示意位置。',night&&has(5)?'按要求用手电筒示意':has(3)?'在集合点吹哨回应':'一起挥手呼喊，向队员确认位置','点燃枯枝制造烟雾','翻过隔离带迎接队员','在安全处用声音、手势或灯光示意，绝不用明火。跟随救援队离开。',night&&has(5)?5:3]
 ][phase]
 }
 function diagram(){
 let y=layout?30:174;
 return `<svg class="rs-map" viewBox="0 0 360 210" aria-label="演练路线示意图"><defs><pattern id="rTrees" width="25" height="25" patternUnits="userSpaceOnUse"><path d="M5 21L12 6L19 21" stroke="#b4de83" stroke-width="3" opacity=".23"/></pattern></defs><rect width="360" height="210" fill="#124638"/><rect width="360" height="210" fill="url(#rTrees)"/><path d="M8 82Q60 39 110 89T160 150L0 186" fill="#db552a"/><path d="M80 107h64l-11-9m11 9-11 9" fill="none" stroke="#fff" stroke-width="3"/><text x="28" y="110">火势</text><path d="M193 108L284 108L315 125M193 108L210 ${y}H265" stroke="#fff6" stroke-width="7" stroke-linejoin="round" fill="none"/><path d="M193 108L210 ${y}H265" stroke="#d8f638" stroke-width="5" stroke-dasharray="7 5" fill="none"/><rect x="248" y="${y-19}" rx="10" width="104" height="38" fill="#d8f638"/><text x="257" y="${y+5}" style="fill:#073e34">开阔广场</text><text x="280" y="94">密林</text><text x="143" y="${layout?151:80}">${post}</text><circle cx="${phase>3?243:193}" cy="${phase>3?y:108}" r="8" fill="white" stroke="#0098cd" stroke-width="4"/></svg>`
 }
 function phone(){
 frame('', '<div class="rs-mission"><aside><small>模拟通话　/　不会拨出</small><h3>火警电话</h3><output>'+(dial||'— — —')+'</output><div class="rs-pad">'+['1','2','3','4','5','6','7','8','9','清除','0','呼叫'].map(x=>btn('dial'+x,x)).join('')+'</div></aside><section class="rs-paper"><small>报告火情</small><h2>现在拨哪个号码？</h2><p>你们已远离烟火。请用背包里的手机拨打火警电话，准备说明所在地区和步道标记。</p>'+inventory()+'<div class="rs-msg" role="status">'+feedback+'</div>'+btn('help','提示')+'</section></div>',1)
}
function locate(){
 frame('', '<section class="rs-paper"><small>模拟报警 · 步道图</small><h2>标出你的位置</h2><p>接警员正在确认位置。轻点图中你们所在的蓝边白点，核对身旁的路牌。</p><div class="rs-fix">'+diagram()+btn('pin','<span>我在这里</span>')+'</div><div class="rs-msg">'+feedback+'</div></section>',2)
}
function signal(){
 const ids=bag.filter(i=>i===3||i===5||i===0);
 frame('', '<section class="rs-paper"><small>指定集合点　/　'+(night?'夜间':'白天')+'</small><h2>发出会合信号</h2><p>虎威威已经到达广场另一侧。请用背包中合适的物品回应队员。</p>'+ids.map(i=>btn('signal'+i,gear[i][1]+'　'+['拨电话报告位置','','','吹哨回应','','按指引闪灯示意'][i],'rs-option')).join('')+'</section>',5)
}
function round(){
 const [title,desc,a,b,c,tip,item]=caseData();
 if(first)order=[0,1,2].sort(()=>Math.random()-.5);
 frame('',`<div class="rs-mission"><aside><small>救援记录　 /　 ${phase} · 05</small><h3>${stages[phase]}</h3>${diagram()}<div>同行 3 人　·　已完成 ${5-remaining} / 5</div>${inventory()}</aside><section class="rs-paper"><small>青山步道　/　${post}</small><h2>${title}</h2><p>${desc}</p>
 ${done?'<div class="rs-lesson">✓ '+a+'<p>'+tip+'</p></div>'+btn('next',phase===5?'与虎威威会合':'继续行动 →','rs-main'):order.map((i,j)=>btn('answer'+i,'<b>'+('ABC'[j])+'</b>'+[a,b,c][i],'rs-option')).join('')+'<div role="status" class="rs-msg">'+feedback+'</div>'}</section></div>`,phase)
 }
 function answer(i){
 if(done)return;
 const data=caseData();
 if(i!==0){if(first)errors.push(data[0]+' · '+data[5]);first=false;feedback='再想一想。'+data[5];round();return}
 done=true;remaining--;if(first)points++;
 if(bag.includes(data[6]))spent.push(data[6]);if(phase===4&&bag.includes(2))spent.push(2);if(phase===1&&!contact){feedback="";phone();return}if(phase===5){spent=spent.filter(i=>i!==3&&i!==5);signal();return}
 round()
 }
 function finish(){
 phase=6;
 frame('',`<section class="rs-paper"><img class="rs-tiger" alt="虎威威" src="${bundled?.cheer || 'assets/cheer.webp'}"><small>救援完成　/　3 人平安</small><h2>跟着虎威威下山</h2><p>救援队核对人数，带大家离开险区。首次判断正确 ${points} / 5，使用了 ${spent.length} 件物资。</p>${inventory()}<div class="rs-lesson">${errors.length?'复盘<p>'+errors.join('</p><p>')+'</p>':'全程判断正确！进山不带火种，遇险远离烟火，及时报警。'}</div>${btn('begin','再玩一局','rs-main')}${btn('exit','返回')}<footer>${safe}</footer></section>`,6)
 }
 d.onclick=e=>{
 let b=e.target.closest('[data-r]');if(!b)return;
 let k=b.dataset.r;
 if(k==='exit')d.close();
 if(k==='again')intro();
 if(k==='pause'){paused=!paused;pack()}
 if(k==='begin'||k==='free')start(k==='free');
 if(k.startsWith('gear'))take(+k.slice(4));
 if(k==='leave')leave();if(k==='supply'){bag=[0,1,2,...bag.filter(i=>i>2)].slice(0,5);leave()}
 if(k.startsWith('answer'))answer(+k.slice(6));
 if(k==='help'){feedback='火警电话是 119。';phone()}
 if(k.startsWith('dial')){
 const key=k.slice(4);
 if(key==='清除'){dial='';feedback=''}
 else if(key==='呼叫'){
 if(dial==='119'||dial==='12119'){contact=true;round();return}
 feedback='演练请拨 119。';dial='';if(!errors.includes(feedback))errors.push(feedback)
 }else if(dial.length<5)dial+=key;
 phone()
 }
 if(k==='pin'){feedback='路牌已确认：'+post;round()}
 if(k.startsWith('signal')){const i=+k.slice(6);if(!spent.includes(i))spent.push(i);finish();return}
 if(k==='next'){if(phase===5)return finish();phase++;done=false;feedback='';first=true;if(phase===2)return locate();round()}
 };
 d.onclose=stop;
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&d.open&&phase===0){paused=true;pack()}});
 window.HWWGame={open(){intro();d.showModal()}}
})();
