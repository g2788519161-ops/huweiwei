(() => {
  'use strict';

  // Wind, canopy rustle and wildlife levels, in route order.
  const levels = [
    [0.60, 0.17, 0.62], [0.55, 0.21, 0.80], [0.82, 0.13, 0.45],
    [0.38, 0.09, 0.38], [0.58, 0.12, 0]
  ];
  let ctx, master, wind, canopy, wildlife, noise;
  let enabled = false, away = false, index = 0;
  let callTimer, sleepTimer, lastTap = -1;
  const random = (a, b) => a + Math.random() * (b - a);
  const audible = () => enabled && !away && !document.hidden;

  function gain(parent, value) {
    const node = ctx.createGain();
    node.gain.value = value;
    node.connect(parent);
    return node;
  }

  function fade(node, value, seconds) {
    const now = ctx.currentTime;
    const param = node.gain;
    const previous = param.value;
    param.cancelScheduledValues(now);
    param.setValueAtTime(previous, now);
    param.setTargetAtTime(value, now, seconds);
  }

  function breeze(hz, rate, depth) {
    const level = gain(master, 0);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = hz;
    filter.Q.value = 0.68;
    noise.connect(filter);
    filter.connect(level);
    const lfo = ctx.createOscillator();
    lfo.frequency.value = rate;
    lfo.connect(gain(filter.frequency, depth));
    lfo.start();
    return level;
  }

  function init() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return false;
    try {
      ctx = new Audio();
      master = gain(ctx.destination, 0);
      wildlife = gain(master, 0);
      const buffer = ctx.createBuffer(1, ctx.sampleRate * 7, ctx.sampleRate);
      const samples = buffer.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = random(-1, 1);
      noise = ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;
      wind = breeze(380, 0.093, 135);
      canopy = breeze(1750, 0.151, 520);
      noise.start();
      return true;
    } catch (_) {
      if (ctx && ctx.close) ctx.close().catch(() => {});
      ctx = null;
      return false;
    }
  }

  // Each note has a soft attack and a short exponential tail.
  function tone(bus, delay, duration, from, to, volume, attack = 0.012) {
    const start = ctx.currentTime + delay;
    const end = start + duration;
    const env = gain(bus, 0);
    const voice = ctx.createOscillator();
    voice.frequency.setValueAtTime(from, start);
    voice.frequency.exponentialRampToValueAtTime(to, end);
    env.gain.setValueAtTime(0, start);
    env.gain.linearRampToValueAtTime(volume, start + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, end);
    voice.connect(env);
    voice.onended = () => {
      voice.disconnect();
      env.disconnect();
    };
    voice.start(start);
    voice.stop(end);
  }

  function calls(delay) {
    clearTimeout(callTimer);
    if (!audible() || index === 4) return;
    callTimer = setTimeout(() => {
      if (!audible() || index === 4) return;
      const night = index === 3;
      if (ctx.state === 'running') {
        if (night) {
          const pitch = random(3450, 3850);
          const count = Math.floor(random(3, 6));
          for (let i = 0; i < count; i++) {
            tone(wildlife, i * 0.082, 0.068, pitch, pitch * 1.04, 0.068, 0.018);
          }
        } else {
          const pitch = random(1450, 2160);
          const gap = random(0.13, 0.21);
          tone(wildlife, 0, 0.14, pitch, pitch * 1.53, 0.069, 0.04);
          tone(wildlife, gap, 0.20, pitch * 1.38, pitch * 0.89, 0.060, 0.031);
          if (Math.random() < 0.36) {
            tone(wildlife, gap + 0.22, 0.12, pitch * 1.1, pitch * 1.45, 0.045, 0.025);
          }
        }
      }
      calls(night ? random(2100, 5800) : random(6700, 14800));
    }, delay);
  }

  function mix() {
    const [low, high, animals] = levels[index];
    fade(wind, low, 0.7);
    fade(canopy, high, 0.65);
    fade(wildlife, animals, 0.12);
    calls(random(1300, 3600));
  }

  function resume() {
    if (ctx && audible() && ctx.state !== 'running' && ctx.resume) {
      ctx.resume().catch(() => {});
    }
  }

  function sync() {
    if (!ctx) return;
    clearTimeout(sleepTimer);
    clearTimeout(callTimer);
    if (audible()) {
      resume();
      mix();
      fade(master, 0.17, 0.24);
    } else {
      const suspend = () => {
        if (!audible() && ctx.suspend) ctx.suspend().catch(() => {});
      };
      if (away || document.hidden) {
        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.setValueAtTime(0, ctx.currentTime);
        suspend();
      } else {
        fade(master, 0, 0.014);
        sleepTimer = setTimeout(suspend, 95);
      }
    }
  }

  window.forestAudio = {
    toggle() {
      if (!ctx && !init()) return false;
      enabled = !enabled;
      sync();
      return enabled;
    },
    scene(i) {
      if (!Number.isInteger(i) || !levels[i] || i === index) return;
      index = i;
      if (audible()) mix();
    },
    play(kind) {
      if (!audible() || !ctx) return;
      resume();
      if (kind === 'stamp') {
        tone(master, 0, 0.16, 205, 66, 0.46, 0.003);
        tone(master, 0, 0.05, 790, 260, 0.18, 0.002);
        tone(master, 0.09, 0.33, 988, 988, 0.11);
        tone(master, 0.18, 0.43, 1319, 1319, 0.09);
      } else if (kind === 'hello') {
        tone(master, 0, 0.22, 523, 659, 0.18);
        tone(master, 0.115, 0.29, 784, 880, 0.15);
      } else if (kind === 'tap' && ctx.currentTime - lastTap > 0.06) {
        lastTap = ctx.currentTime;
        tone(master, 0, 0.095, 650, 490, 0.16, 0.004);
      }
    }
  };

  document.addEventListener('visibilitychange', sync);
  window.addEventListener('pagehide', () => { away = true; sync(); });
  window.addEventListener('pageshow', () => { away = false; sync(); });
  // Safari can require a fresh gesture after system audio interruptions.
  for (const event of ['touchend', 'pointerdown', 'keydown']) {
    window.addEventListener(event, resume, { passive: true, capture: true });
  }
})();

'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],world=$('#world'),land=$('#land'),caption=$('#caption'),dlg=$('#dialog'),panel=$('#panel'),reduce=matchMedia('(prefers-reduced-motion:reduce)'),aud=window.forestAudio||{play(){},scene(){},toggle(){return false}};
const route=[
 ['lookout','瞭望塔','虎威威在瞭望塔上远眺青山','FOREST PATROL',30,34],
 ['gate','检查站','虎威威在检查站和游客打招呼','TRAILHEAD','45','44','火种留山外','出发前，先和我检查一下背包。','打开背包'],
 ['report','巡山路','虎威威发现山谷里升起一缕烟','MOUNTAIN WATCH',40,33,'山谷有烟','顺着我的手势，看看远方的树林。','举起望远镜'],
 ['camp','星空营地','虎威威与小朋友在星空下露营','NIGHT CAMP',35,33,'星光作伴','不点篝火，也能照亮营地。','寻找营灯'],
 ['fire','消防一线','虎威威穿着战训服执行任务','FOREST CREW',66,67,'致敬守护者','戴上头盔，我又多了一身装备。','认认装备']
];
const faces=['wave','laugh','roger','cheer','thanks','hmph','morning','night','meal','yummy','protect','patrolling','teach','nosmoke','flammable','nofire','alert','duty'],moods=['你好呀','哈哈哈','收到','加油','谢谢你','哼','早上好','晚安','沉浸式干饭','真香','守护森林','巡逻中','防火科普','禁止吸烟','禁止易燃物','火源不进山','发现火情','坚守一线'],prints=['巡山汇报','空中巡护','防火宣传','森林消防'],sentences=['山路绕过小屋，巡护员的对讲机响了。','跟着无人机的视角，从树梢看见整座山。','小小扩音器，把防火提醒送到林间。','每一次平安归来，都值得庆祝。'];
const iconPaths=['M8 20h32v20H8z M17 20v-7q0-4 4-4h6q4 0 4 4v7 M8 29h32 M18 28v5m12-5v5','M4 34 14 12l10 17 7-12 13 22H4Z M11 19l6 1','M12 14h24l-3 23H15z M12 39h24 M20 14V9a4 4 0 0 1 8 0v5 M24 22v8m-4-4h8','M5 19q16-6 38 0l-4 13q-9 6-15-1-7 7-15 1z M10 22h28 M4 22v4m40-4v4'];
let index=0,face=-1,marks=[],feedbackTimer,change=0,prev=0,pointer,lock=false;
try{marks=JSON.parse(localStorage.getItem('hww-patrol-1')||'[]').filter(v=>[1,2,3,4].includes(v))}catch{}
marks=[...new Set(marks)];
const svg=d=>'<svg viewBox="0 0 48 48" aria-hidden="true"><path d="'+d+'"/></svg>',stamp=n=>'<span class="stamp">'+svg(iconPaths[n-1])+'</span>';
function notify(t){clearTimeout(feedbackTimer);let v=$('#notice');v.textContent=t;v.classList.add('show');feedbackTimer=setTimeout(()=>v.classList.remove('show'),2200)}
function head(k,title,sub=''){return '<div class="panelhead"><small class="eyebrow">'+k+'</small><h2 id="panelTitle">'+title+'</h2>'+(sub?'<p>'+sub+'</p>':'')+'</div>'}
function button(t,act,c='more',n=''){return '<button class="'+c+'" data-do="'+act+'" data-n="'+n+'">'+t+'</button>'}
function play(v){if(!v)return;v.muted=true;v.playsInline=true;v.play().catch(()=>{v.controls=true})}
const bubble=$('#greet video');let timer;
function answer(n){face=n;clearTimeout(timer);let b=$('#greet');b.classList.add('respond');b.querySelector('b').textContent=moods[n]+'！';bubble.src='assets/'+faces[n]+'.mp4';bubble.poster='assets/'+faces[n]+'.webp';play(bubble);aud.play('hello');timer=setTimeout(()=>{b.classList.remove('respond');b.querySelector('b').textContent='和我打招呼';bubble.pause();bubble.removeAttribute('src');bubble.poster='assets/hello.webp';bubble.load()},4500)}
function mapbar(){
 $('#stops').innerHTML=route.map(([key,name],i)=>'<button aria-label="'+name+'" class="station'+(index===i?' active':'')+(marks.includes(i)?' done':'')+'" data-do="jump" data-n="'+i+'" '+(index===i?'aria-current="step"':'')+'><img alt="" src="assets/sm-'+key+'.webp">'+name+'</button>').join('');
 $('#count').textContent=marks.length+'/4'; $('.passport').setAttribute('aria-label','巡护印章 '+marks.length+'/4');
}
function modal(html){panel.innerHTML=html;if(!dlg.open)dlg.showModal();dlg.scrollTop=0;$('#dismiss').focus({preventScroll:true});bubble.pause()}
function closePanel(){dlg.close();panel.replaceChildren();lock=false}
dlg.addEventListener('cancel',e=>{e.preventDefault();closePanel()});dlg.addEventListener('click',e=>{if(e.target===dlg){let r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closePanel()}});

const rescuePrints = [['patrol','山路巡查'],['fire','专业灭火'],['rescue','水空协作']];
function gallery(){
 const patrolCards = prints.map((t,i)=>button('<img src="assets/poster'+i+'.webp" alt=""><b>'+t+'</b>','print','print',i)).join('');
 const rescueCards = rescuePrints.map(([key,title],i)=>button('<img src="assets/chapter-'+key+'.webp" loading="lazy" alt=""><b>'+title+'</b>','rescuePrint','print',i)).join('');
 modal(head('FOREST PATROL','虎威威画廊','')+'<h3 class="gallery-heading">救援行动</h3><div class="islands rescue-prints">'+rescueCards+'</div><h3 class="gallery-heading">森林浮岛</h3><div class="islands">'+patrolCards+'</div>');
}
function rescuePrint(n){
 const entry=rescuePrints[n];
 if(!entry)return gallery();
 const [key,title]=entry;
 modal('<div class="fullArt"><img src="assets/chapter-'+key+'.webp" alt="'+title+'"><div>'+head('救援行动',title,'')+button('玩森林防火游戏','game','more')+button('回到画廊','gallery','more light')+'</div></div>');
}
function poster(n){modal('<div class="fullArt"><img src="assets/poster'+n+'.webp" alt="'+prints[n]+'"><div>'+head('FOREST PATROL',prints[n],sentences[n])+button('下一张','print','more',(n+1)%4)+button('回到画廊','gallery','more light')+'</div></div>')}
function pass(){modal(head('PATROL PASSPORT','我的巡护印章','已经收集 '+marks.length+' 枚。'+(marks.length===4?'四站任务全部完成，给自己留张纪念卡吧。':'点击印章前往对应的巡护站点。'))+'<div class="stamps">'+route.slice(1).map((r,i)=>button(stamp(i+1)+r[1]+'<small>'+(marks.includes(i+1)?'已收集':'待探索')+'</small>','jump',marks.includes(i+1)?'earned':'unearned',i+1)).join('')+'</div><div class="panelBottom">'+button(marks.length===4?'制作纪念卡':'去下一站','next')+button('回到瞭望塔','home','more light')+button('重玩巡护','restart','more light')+'</div>')}
function next(){if(marks.length===4){souvenir();return}let order=[1,2,3,4].map(v=>(index+v-1)%4+1);go(order.find(n=>!marks.includes(n)))}
function task(){if(index===1||index===4){
 let gate=index===1,opts=gate?['水壶','打火机','望远镜']:['护目镜','对讲机','反光带'];
 let paths=gate?['M18 5h12v8l5 6v21H13V19l5-6z M17 13h14 M13 24h22 M13 34h22','M15 14h18v28H15z M15 23h18 M19 14V8h8v6m2 0v-3h4v3','M5 33l6-23h7l3 23M27 33l3-23h7l6 23M20 22h8M21 33a8 8 0 1 1-16 0 8 8 0 1 1 16 0 M43 33a8 8 0 1 1-16 0 8 8 0 1 1 16 0']: [iconPaths[3],'M14 15h20v26H14z M18 15V5m3 18h7m-7 6h7m-7 6h3','M6 16h36v17H6z M11 30l9-11m0 11 9-11m0 11 9-11'];
 modal(head(route[index][3],gate?'哪件物品要留在山外？':'虎威威用什么保护眼睛？',gate?'翻翻背包，选出需要寄存的物品。':'仔细看看森林消防员的装备。')+'<div class="options">'+opts.map((t,i)=>button(svg(paths[i])+t,'pick','choice',i)).join('')+'</div><p class="response" role="status"></p>');
 }else{let watch=index===2;modal(head(route[index][3],watch?'找到林间的烟柱':'点亮桌上的营灯',watch?'轻触远处冒烟的位置，给虎威威指出方向。':'找到小朋友和虎威威之间的灯，轻点一下。')+'<div class="field '+(watch?'locate':'')+'"><img draggable="false" src="'+sceneFile(index)+'" alt="'+route[index][2]+'"><button class="target '+(watch?'hiddenRing':'lamp')+'" style="left:'+(watch?66:53.4)+'%;top:'+(watch?33:68)+'%" aria-label="'+(watch?'标记烟柱':'点亮营灯')+'" data-do="hit"></button></div><p class="response" role="status"></p>');let f=$('.field');f.onclick=e=>{if(e.target.closest('button')||lock)return;let b=f.getBoundingClientRect(),x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height;if(watch&&x>.594&&x<.762&&y<.535&&y>.025)return win();$('.response').textContent=watch?'再往虎威威指尖的右上方看看。':'留意桌面上暖黄色的光。';if(watch)$('.target').classList.remove('hiddenRing')}}}
function hit(){if(lock)return;if(index===3){lock=true;const lamp=$('.lamp');$('.lamp').style.cssText+=';box-shadow:0 0 85px 38px #ffb623b0;border:0;';$('.response').textContent='营灯亮了！';setTimeout(()=>{lock=false;if(index===3&&dlg.open&&lamp.isConnected)win()},750)}else win()}
function win(){if(!index||lock||!$('.response'))return;let n=index;aud.play('stamp');if(!marks.includes(n))marks.push(n);try{localStorage.setItem('hww-patrol-1',JSON.stringify(marks))}catch{}render();let msg=['','火种留在山外，谢谢你认真检查！','你看到了山谷里的烟。发现烟火，及时报告。','灯光照亮了小桌，星星照亮了山林。','护目镜保护眼睛。谢谢每一位守护山林的消防员。'][n];let id=['','thanks','roger','night','cheer'][n];
 modal('<div class="success"><video autoplay muted playsinline src="assets/'+id+'.mp4" poster="assets/'+id+'.webp"></video><div class="eyebrow">FOREST PATROL &nbsp; • &nbsp; '+marks.length+' / 4</div><h2 id="panelTitle">'+['','入山检查','林间观察','无火露营','装备识别'][n]+'章到手！</h2><p>'+msg+'</p>'+button(marks.length===4?'领取纪念卡':'前往下一站','next','primary collect')+button('查看印章','pass','more light')+(marks.length===4?button('再玩一次','restart','more light'):'')+'</div>');play($('.success video'))}
async function souvenir(){modal(head('FOREST PATROL','山林守护者纪念卡','长按图片或点下方按钮保存。')+'<div id="souvenir" style="text-align:center">正在盖章…</div>');let im=new Image();im.src='assets/poster0.webp';
 const slot=$('#souvenir');
 try { await im.decode() } catch { slot.innerHTML=button('重试制作','next')+button('重玩巡护','restart','more light');return }
 if(!slot.isConnected)return;
 const can=document.createElement('canvas');can.width=1080;can.height=1560;let ctx=can.getContext('2d');ctx.drawImage(im,0,0,1080,1440);let grad=ctx.createLinearGradient(0,925,0,1350);grad.addColorStop(0,'#073e3400');grad.addColorStop(1,'#073e34');ctx.fillStyle=grad;ctx.fillRect(0,920,1080,430);ctx.fillStyle='#073e34';ctx.fillRect(0,1345,1080,215);ctx.fillStyle='#D8F638';ctx.font='bold 34px Arial';ctx.fillText('HU WEIWEI     /     FOREST PATROL',70,84);ctx.fillStyle='#fff9e9';ctx.font='900 85px sans-serif';ctx.fillText('绿水青山守护者',67,1230);ctx.fillStyle='#d8f638';ctx.font='bold 36px sans-serif';ctx.fillText('虎威威   /   四站巡护完成',72,1300);
 iconPaths.forEach((d,j)=>{ctx.save();ctx.translate(160+254*j,1420);ctx.strokeStyle='#d8f638';ctx.lineWidth=5;ctx.beginPath();ctx.arc(0,0,74,0,Math.PI*2);ctx.stroke();ctx.scale(2.2,2.2);ctx.lineJoin='round';ctx.lineCap='round';ctx.translate(-24,-24);ctx.lineWidth=3;ctx.stroke(new Path2D(d));ctx.restore()});
 let src;try{src=can.toDataURL('image/jpeg',.94)}catch{src='assets/poster0.webp'}$('#souvenir').innerHTML='<img class="souvenir" alt="绿水青山守护者纪念卡" src="'+src+'"><a class="stampbtn" href="'+src+'" download="虎威威-山林守护者.jpg">保存纪念卡</a> '+button('重玩巡护','restart','more light')+button('回到首页','home','more light')}

const smallScreen = matchMedia('(max-width:780px)');
const scenery = $('#scenery');
const stages = $('#stops');
const assetPrefix = 'assets/';
function sceneFile(n) {
  return assetPrefix + route[n][0] + (smallScreen.matches ? '-compact' : '') + '.webp';
}

function render() {
  const station = route[index];
  const mainTitle = '<div class="over">HU WEIWEI &nbsp; / &nbsp; FOREST PATROL</div>' +
    '<img class="word" src="assets/word.svg" alt="虎威威"><h1>绿水青山守护者</h1>';
  const missionTitle = '<div class="over">' + station[3] + '</div><h1>' + station[6] +
    '</h1><p>' + station[7] + '</p>';
  const action = index ? (marks.includes(index) ? '已盖章 · 再体验' : station[8]) :
    (marks.length === 4 ? '查看纪念卡' : marks.length ? '继续巡护' : '开始巡护');
  const start = button('<img src="assets/paw.svg" alt="">' + action, index ? 'task' : 'next', 'primary');
  const challenge = button('<span class="game-icon" aria-hidden="true">▶</span><span><strong>玩森林防火游戏</strong><small>备物、报警、撤离救援</small></span><span class="game-arrow" aria-hidden="true">↗</span>', 'game', 'challenge');
  caption.innerHTML = '<div class="copy ' + (index ? 'mission' : '') + '">' +
    (index ? missionTitle : mainTitle) + '<div class="actions">' +
    (index ? '' : challenge) + start + '</div></div>';
  mapbar();
}

function swapImage(position, url, token) {
  const image = new Image();
  const delayed = setTimeout(() => {
    if (token === change) world.classList.add('loading-scene');
  }, 350);
  const finish = () => {
    clearTimeout(delayed);
    if (token === change) world.classList.remove('loading-scene');
  };
  image.onload = () => {
    finish();
    if (token !== change) return;
    scenery.src = url;
    scenery.alt = route[position][2];
    land.classList.remove('enter');
    void land.offsetWidth;
    land.classList.add('enter');
  };
  image.onerror = () => {
    finish();
    if (token === change) notify('画面加载较慢，点击站点可重试');
  };
  image.src = url;
}

function go(n) {
  if (dlg.open) closePanel();
  index = (n + route.length) % route.length;
  const current = route[index];
  world.classList.remove('loading-scene');
  world.dataset.scene = index;
  world.style.setProperty('--pos', current[4] + '%');
  world.style.setProperty('--anchor', current[5] + '%');
  world.classList.toggle('left', index === 1 || index === 4);
  world.style.setProperty('--accent', index === 4 || index === 3 ? '#ffcb44' : '#d8f638');
  aud.scene(index);
  scenery.removeAttribute('srcset');
  scenery.alt = current[2];
  scenery.src = 'assets/sm-' + current[0] + '.webp';
  swapImage(index, sceneFile(index), ++change);
  render();
}

function restart() {
  if (marks.length === 0) return go(1);
  const description = '本轮已获得 ' + marks.length + ' 枚印章。重玩会清空本轮印章，回到第一站。';
  modal('<div class="restartBox"><img src="assets/hello.webp" alt="">' +
    head('FOREST PATROL', '重新开始巡护？', description) +
    button('保留进度', 'close', 'more light') + button('确认重玩', 'reset') + '</div>');
}
function resetPatrol() {
  marks = [];
  try {
    localStorage.removeItem('hww-patrol-1');
  } catch { /* Progress stays in memory when storage is blocked. */ }
  go(1);
  notify('新的巡护开始了！');
}

const modules = {
  theatre: ['HWWFaces','表情剧场'],
  manual: ['HWWManual', '交互手册'],
  cinema: ['HWWCinema', '短片剧场'],
  wardrobe: ['HWWWardrobe', '角色换装'],
  game: ['HWWGame', '森林防火挑战']
};
const pending = new Map();
function loadPart(name, extension) {
  const id = name + '.' + extension;
  if (pending.has(id)) return pending.get(id);
  const loaded = new Promise((resolve, reject) => {
    const isStyle = extension === 'css';
    const node = document.createElement(isStyle ? 'link' : 'script');
    const version = name === 'wardrobe' ? 'forest10' : (isStyle ? 'forest7' : 'forest8');
    const source = id + '?v=' + version;
    if (isStyle) {
      node.rel = 'stylesheet';
      node.href = source;
    } else {
      node.src = source;
    }
    node.onload = resolve;
    node.onerror = () => {
      node.remove();
      pending.delete(id);
      reject(new Error(id));
    };
    document.head.append(node);
  });
  pending.set(id, loaded);
  return loaded;
}
let pendingView = 0;
const waitBox = document.createElement('dialog');
waitBox.id = 'loadingPanel';
document.body.append(waitBox);
waitBox.addEventListener('cancel', () => { pendingView++; });
waitBox.onclick = event => {
  if (!event.target.closest('button')) return;
  pendingView++;
  waitBox.close();
};
function moduleLoad(name) {
  return Promise.all([loadPart(name, 'css'), loadPart(name, 'js')]);
}
async function openSection(name, number, view) {
  const ticket = ++pendingView;
  if (dlg.open) closePanel();
  if (name === 'home') return go(0);
  if (name === 'gallery') return Number.isInteger(number) ? poster(number) : gallery();

  if (!Object.hasOwn(modules, name)) return;
  const [key, title] = modules[name];
  bubble.pause();
  const indicator = setTimeout(() => {
    if (ticket !== pendingView) return;
    waitBox.innerHTML = '<div class="loader"></div><span>正在打开' + title + '</span><button>取消</button>';
    waitBox.showModal();
  }, 240);
  try {
    await moduleLoad(name);
    if (ticket !== pendingView) return;
    if (waitBox.open) waitBox.close();
    if (name === 'wardrobe') window[key].open(number, view);
    else window[key].open(number);
    const active = document.querySelector('dialog[open]');
    if (active && name === 'cinema' && $('.sound').getAttribute('aria-pressed') === 'true') {
      aud.toggle();
      active.addEventListener('close', () => aud.toggle(), {once:true});
    }
  } catch (err) {
    if (ticket !== pendingView) return;
    if (waitBox.open) waitBox.close();
    modal(head('FOREST PATROL', '暂时无法打开' + title, '请检查网络后重试。') + button('重新加载', name));
    console.error(err);
  } finally {
    clearTimeout(indicator);
  }
}
window.openHWW = openSection;
function openFromLink() {
  const [name, part, view] = location.hash.slice(1).split('/');
  if (!Object.hasOwn(modules, name) && !['home', 'gallery'].includes(name)) return;
  if (world.inert) return;
  for (const active of document.querySelectorAll('dialog[open]')) active.close();
  const target = name === 'manual' ? part : ((name==='theatre'?/^(?:[0-9]|1[0-7])$/:/^[0-3]$/).test(part) ? Number(part) : undefined);
  openSection(name, target, view);
}
window.addEventListener('hashchange', openFromLink);
document.addEventListener('click', e => {
  const el = e.target.closest('[data-do]');
  if (!el || (!world.contains(el) && !dlg.contains(el))) return;
  const action = el.dataset.do;
  const n = Number(el.dataset.n);
  if (action !== 'sound') aud.play('tap');
  switch (action) {
    case 'jump': return go(n);
    case 'next': return next();
    case 'restart': return restart();
    case 'reset': return resetPatrol();
    case 'sound': {
      const enabled = aud.toggle();
      el.setAttribute('aria-pressed', enabled);
      el.setAttribute('aria-label', enabled ? '关闭森林声音' : '开启森林声音');
      notify(enabled ? '林间声音已开启' : '林间声音已关闭');
      return;
    }
    case 'close': return closePanel();
    case 'print': return poster(n);
    case 'rescuePrint': return rescuePrint(n);
    case 'pass': return pass();
    case 'hello': return answer((face + 1) % faces.length);
    case 'task': return task();
    case 'hit': return hit();
    case 'pick':
      if (n === (index === 1 ? 1 : 0)) return win();
      el.classList.add('nope');
      $('.response').textContent = index === 1 ? '找找能点着火的物品。' : '再看看虎威威的眼睛周围。';
      return;
    default: return openSection(action);
  }
});

function modalActive() {
  return world.inert || !!document.querySelector('dialog[open]');
}
window.addEventListener('keydown', e => {
  if (modalActive() || e.altKey || e.ctrlKey || e.metaKey || e.defaultPrevented) return;
  if (e.key === 'ArrowRight') go(index + 1);
  if (e.key === 'ArrowLeft') go(index - 1);
});
world.addEventListener('wheel', e => {
  if (modalActive() || Math.abs(e.deltaY) < 22 || e.ctrlKey || Date.now() - prev < 1000) return;
  prev = Date.now();
  go(index + (e.deltaY > 0 ? 1 : -1));
}, { passive:true });
world.addEventListener('touchstart', e => {
  pointer = e.touches.length === 1 ? e.touches[0] : null;
}, { passive:true });
world.addEventListener('touchend', e => {
  if (!pointer || modalActive()) return;
  const dx = e.changedTouches[0].clientX - pointer.clientX;
  const dy = e.changedTouches[0].clientY - pointer.clientY;
  if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy)) go(index + (dx > 0 ? -1 : 1));
  pointer = null;
}, { passive:true });
world.addEventListener('pointermove', e => {
  if (reduce.matches || e.pointerType !== 'mouse') return;
  land.style.setProperty('--px', (e.clientX / innerWidth - 0.5) * -19 + 'px');
  land.style.setProperty('--py', (e.clientY / innerHeight - 0.5) * -12 + 'px');
});
panel.addEventListener('pointermove', event => {
  const tile = event.target.closest('.print');
  if (!tile || reduce.matches || event.pointerType !== 'mouse') return;
  const bounds = tile.getBoundingClientRect();
  tile.style.setProperty('--turn', ((event.clientX-bounds.left) / bounds.width - .5) * 24 + 'deg');
  tile.style.setProperty('--lean', (.5 - (event.clientY-bounds.top) / bounds.height) * 20 + 'deg');
});
panel.addEventListener('pointerout', event => {
  const tile = event.target.closest('.print');
  if (!tile || tile.contains(event.relatedTarget)) return;
  tile.style.removeProperty('--turn');
  tile.style.removeProperty('--lean');
});
for (let i = 0; i < 12; i++) {
  const leaf = document.createElement('i');
  const width = 6 + Math.random() * 17;
  leaf.style.left = Math.random() * 96 + '%';
  leaf.style.width = width + 'px';
  leaf.style.height = width * .42 + 'px';
  leaf.style.animationDuration = 7 + Math.random() * 9 + 's';
  leaf.style.animationDelay = -Math.random() * 20 + 's';
  $('#leaves').append(leaf);
}
smallScreen.addEventListener('change', () => {
  scenery.removeAttribute('srcset');
  swapImage(index, sceneFile(index), ++change);
});
scenery.addEventListener('error', () => {
  if (scenery.src.endsWith('sm-' + route[index][0] + '.webp')) return;
  scenery.removeAttribute('srcset');
  scenery.src = 'assets/sm-' + route[index][0] + '.webp';
});
world.dataset.scene = '0';
render();
window.addEventListener('DOMContentLoaded', openFromLink);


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
