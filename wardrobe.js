(()=>{
const root=document.createElement('dialog');
root.id='kit3d';
root.setAttribute('aria-label','虎威威 360° 装备间');
document.body.append(root);
const options=[
 ['帽子','巡护帽','消防头盔','不戴帽'],
 ['护目镜','无','透明镜','烟灰镜','抬至帽檐'],
 ['上衣','巡护服','消防服','山林绿装'],
 ['手套','无','防护黑','消防橙'],
 ['裤装','巡护长裤','消防长裤','深绿工装'],
 ['鞋靴','黑色短靴','高筒靴','棕色登山靴'],
 ['背负','无','巡护背包','风力灭火机'],
 ['随身','无','对讲机','水壶','双挂件'],
 ['照明','无','头灯','肩灯'],
 ['场景','晴日山巅','林间步道','星空营地']
];
const presets=[[0,0,0,0,0,0,0,0,0,0],[1,1,1,0,1,1,2,0,0,1],[1,0,1,0,1,1,0,0,0,0]];
const buttons=(data,arr)=>arr.map((x,i)=>'<button data-'+data+'="'+i+'">'+x+'</button>').join('');
root.innerHTML=`<div class="kt-bar"><b>虎威威　/　装备间</b><button data-k="original">原稿三视图</button><button data-k="exit">返回主页</button></div>
<div class="kt-view"><div class="kt-notice" role="status"><span>正在加载三维模型…</span><button data-k="retry" hidden>重试</button></div><div class="kt-legend">拖动旋转 · 滚轮缩放</div><div class="kt-orbit"><button data-k="spin">自动旋转</button><button data-k="front">正面</button><button data-k="side">侧面</button><button data-k="back">背面</button><button data-k="zoom">放大</button></div></div>
<div class="kt-edit"><div class="kt-looks">${buttons('look',['日常巡护','灭火行动','消防服'])}</div><div class="kt-tabs">${buttons('tab',options.map(a=>a[0]))}</div>
<div class="kt-choices"></div><p></p><div class="kt-end"><button data-k="random">随机搭配</button><button data-k="undo">撤销</button><button data-k="save">保存角色卡</button></div></div>
<div class="kt-sheet" hidden><button data-k="dismiss">返回搭配</button><div></div></div>`;
const q=s=>root.querySelector(s),view=q('.kt-view'),sheet=q('.kt-sheet');
let renderer,scene,camera,actor,T,angle=0,pitch=0,zoom=1,spin=false,raf,config,tab=0,historyStack=[],start,look=0;

let pending;
const assets='assets/wardrobe/';
async function loadModel(){
 const loader=new T.TextureLoader();
 const textures={};
 const names=['coat','eye','crest','patch','letters'];
 const req=fetch(assets+'tiger.bin?v=6').then(async response=>{
  if(!response.ok)throw Error(response.status);
  let raw=await response.arrayBuffer();
  if(new Uint8Array(raw)[0]===31)raw=await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  return raw
 });
 const [raw]=await Promise.all([req,...names.map(async key=>{
  const map=await loader.loadAsync(assets+key+'.webp?v=6');map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;textures[key]=map;
 })]);
 let size=new DataView(raw).getUint32(0,true);
 let [materials,list]=JSON.parse(new TextDecoder().decode(new Uint8Array(raw,4,size)));
 const cache={};const model=new T.Group();
 for(const [key,id,count,length,offset] of list){
  const [color,roughness,metalness,tex,alpha,glow,bump]=materials[id];
  let at=4+size+(size%2)+offset;
  const geo=new T.BufferGeometry();
  const pos=Float32Array.from(new Int16Array(raw,at,3*count),x=>x/3000);at+=count*6;
  geo.setAttribute('position',new T.BufferAttribute(pos,3));
  geo.setAttribute('normal',new T.BufferAttribute(new Int8Array(raw,at,3*count),3,true));at+=count*3;
  const ao=new Uint8Array(raw,at,count);at+=count;
  const colors=new Uint8Array(3*count);for(let i=0;i<count;i++)colors.fill(ao[i],i*3,i*3+3);
  geo.setAttribute('color',new T.BufferAttribute(colors,3,true));
  if(tex){geo.setAttribute('uv',new T.BufferAttribute(new Uint16Array(raw,at,count*2),2,true));at+=count*4}
  geo.setIndex(new T.BufferAttribute(new Uint16Array(raw,at,length),1));
  if(!cache[id]){
   cache[id]=new T.MeshStandardMaterial({color:tex?0xffffff:color,roughness,metalness:metalness*.55,map:textures[tex]||null,vertexColors:true,transparent:alpha<1,opacity:alpha,depthWrite:alpha===1,side:alpha<1?T.FrontSide:T.DoubleSide,alphaTest:tex==='patch'?.46:0,emissive:glow?color:0,emissiveIntensity:glow});
   textureMaterial(cache[id],bump,alpha<1);
  }
  const obj=new T.Mesh(geo,cache[id]);obj.name=key;obj.userData.base=pos;obj.position.y=-4;obj.frustumCulled=false;model.add(obj)
 }
 actor=model;scene.add(actor);
}
// Independent vertex scaling follows the two proportions in the source sheets.
function profile(y,stops){
 if(y<=stops[0])return stops[1];
 for(let i=2;i<stops.length;i+=2)if(y<=stops[i]){
  const a=(y-stops[i-2])/(stops[i]-stops[i-2]);
  return stops[i-1]*(1-a)+stops[i+1]*a
 }
 return stops[stops.length-1]
}
const widths=[50,.88,150,.87,260,.84,345,.83,390,.9,480,.96,565,.94,690,.99,806,1.03];
const depths=[100,.91,320,.89,400,.96,565,.99];
const heights=[0,0,47,47,150,146,258,229,388,334,435,395,520,496,570,556,694,682,806,806,830,830];
function fit(o,fire){
 const [hat,goggles]=config;
 if(o.name==='g3'){
  o.position.y=-4-(hat===2 ? .46:0);
  o.scale.z=hat===2 ? .83:hat===0 ? .93:1;
  o.scale.x=hat===2 ? .97:hat===0 ? .87:1;
 }
 if(o.name==='l1'){
  o.position.z=(goggles===3?(hat===2?-.30:0):hat===2?-.55:hat===1?-.14:0)*(fire ? .91:1);
  o.position.y=-4-(hat===2 ? .13:hat===1 ? .08:0);
 }
 if(o.userData.fire===fire)return;
 const base=o.userData.base;
 if(fire&&!o.userData.raised){
  const p=base.slice();
  for(let i=0;i<p.length;i+=3){
   const y=806-p[i+1]*100;
   p[i]*=o.name==='r2'&&p[i+2]<0 ? .99 : profile(y,widths);
   p[i+1]=(806-profile(y,heights))*.01;
   p[i+2]*=profile(y,depths)
  }
  o.userData.raised=p
 }
 o.geometry.attributes.position.array=fire?o.userData.raised:base;
 o.geometry.attributes.position.needsUpdate=true;o.userData.fire=fire
}

function build(){
 if(!actor)return;
 let [hat,goggle,shirt,glove,pants,boots,pack,tool,light]=config,fire=pack===2;
 hatState.value=hat;fireState.value=Number(fire);
 let active=new Set(['body','h'+hat,'g'+goggle,'s'+shirt,(fire?'f':'a')+shirt,(fire?'w':'d')+glove,'p'+pants,'b'+boots,'r'+pack,'t'+tool,'l'+light]);
 if(tool===3){active.add('t1');active.add('t2')}
 for(const o of actor.children){
  o.visible=active.has(o.name);
  if(o.visible)fit(o,fire)
 }

 draw()
}


// The Blender export includes contact shading per vertex. Keep close-up cloth
// and fur detail stable on the mesh by sampling noise in model coordinates.
const hatState={value:0},fireState={value:0};
let fiberMap;
function textureMaterial(material,kind,lens){
 if(!fiberMap){
  const size=256,pixels=new Uint8Array(size*size*4);
  let seed=18;
  for(let i=0;i<pixels.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;pixels[i]=seed>>>24}
  fiberMap=new T.DataTexture(pixels,size,size,T.RGBAFormat);
  fiberMap.wrapS=fiberMap.wrapT=T.RepeatWrapping;
  fiberMap.magFilter=T.LinearFilter;fiberMap.minFilter=T.LinearMipmapLinearFilter;fiberMap.generateMipmaps=true;fiberMap.needsUpdate=true
 }
 if(!kind&&!lens)return;
 material.customProgramCacheKey=()=>lens?'glass':kind===2?'fur':'fabric';
 material.onBeforeCompile=shader=>{
  const glsl='varying vec3 surfacePoint;\n';
  shader.uniforms.fibers={value:fiberMap};shader.uniforms.hatStyle=hatState;shader.uniforms.inFireSuit=fireState;
  shader.vertexShader=glsl+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n surfacePoint=position;');
  shader.fragmentShader=glsl+'uniform sampler2D fibers; uniform float hatStyle; uniform float inFireSuit;\n'+shader.fragmentShader;
  if(lens){
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    float sheen=1.-abs(normal.z);
    float reflectLine=abs(normal.x+.27-normal.y*.14);
    float glare=(1.-smoothstep(.01,.13,reflectLine))*.13+smoothstep(.1,.45,sheen)*.35;
    diffuseColor.a+=glare*(1.-diffuseColor.a);
    outgoingLight=mix(outgoingLight,vec3(.98,.99,1.),glare);
    #include <opaque_fragment>
   `);
   return
  }
  const needle=kind===2?`
   vec2 grainAxis=vec2(surfacePoint.x+surfacePoint.z*.72,surfacePoint.y);
   vec2 spin=normalize(vec2(-surfacePoint.x,.1+(5.5-surfacePoint.y)*.4)+vec2(.0001));
   vec2 furUV=vec2(dot(grainAxis,spin),dot(grainAxis,vec2(-spin.y,spin.x)));
   vec4 grain=texture2D(fibers,furUV*vec2(.18,.76));
   float weave=(grain.r-.5)*.12+(grain.g-.5)*.065;
   float forehead=surfacePoint.y-inFireSuit*.16+abs(surfacePoint.x)*.20;
   float occlusion=smoothstep(6.0,6.95,forehead)*smoothstep(0.,.96,surfacePoint.z)*step(1.,2.-hatStyle);
   diffuseColor.rgb*=vec3(1.)-vec3(.28,.39,.53)*occlusion;
   `:`
   vec2 clothUV=vec2(surfacePoint.x+.8*surfacePoint.z,surfacePoint.y+.5*surfacePoint.z);
   vec4 grain=texture2D(fibers,clothUV*.47);
   float weave=(grain.r-.5)*.092+(grain.g-.5)*.06;
   `;
  shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+needle+'\n diffuseColor.rgb*=1.+weave;\n')
 }
}


const legend=q('.kt-legend'),saveButton=q('[data-k=save]'),pointer=new Map();
const refNames=['patrol','rescue','training'];
const idlePitch=.034;
let renderTick=0,openToken=0,canRender=false;
function message(status,content){
 root.dataset.state=status;
 q('.kt-notice span').textContent=content;
 q('[data-k=retry]').hidden=status!=='error';
 q('.kt-notice').hidden=status==='ready';
 saveButton.disabled=status!=='ready';
 q('.kt-orbit').inert=status!=='ready'
}
function zoomTo(n){
 zoom=Math.max(.82,Math.min(2.35,n));if(Math.abs(zoom-1)<.015)zoom=1;
 q('[data-k=zoom]').textContent=zoom===1?'放大':'还原';
 draw()
}
function draw(card=false){
 if(!root.open||!actor||!canRender)return;
 const w=card?1080:view.clientWidth,h=card?1180:view.clientHeight;
 if(!w||!h)return;
 const top=card?48:legend.offsetTop+legend.offsetHeight+9;
 const bottom=card?48:h-q('.kt-orbit').offsetTop+11;
 const z=card?1:zoom;
 const safeHeight=Math.max(h-bottom-top,1);
 const scale=Math.min(safeHeight/7.92,w/7.6)*z;
 const halfWidth=w/(2*scale),halfHeight=h/(2*scale);
 const focus=[2.6,1.72,-.62,-1.4,-2.35,-3,-.5,-1.15,2.2,1.7][tab];
 const target=-.165+Math.min(1,Math.max(0,z-1))*focus;
 camera.left=-halfWidth;camera.right=halfWidth;camera.top=halfHeight;camera.bottom=-halfHeight;
 camera.position.set(0,target+(top-bottom)/(2*scale),14);camera.updateProjectionMatrix();
 actor.rotation.set(pitch,angle,0,'XYZ');
 if(!card){
  view.style.setProperty('--foot',Math.round(h/2-(top-bottom)/2+(-4-target)*scale)+'px');
  view.style.setProperty('--pad',Math.round(scale*4.8)+'px')
 }
 renderer.render(scene,camera)
}
function redraw(){
 if(!spin&&!renderTick)renderTick=requestAnimationFrame(()=>{renderTick=0;draw()})
}
function resize(){
 if(root.open&&renderer){
  const w=view.clientWidth,h=view.clientHeight;if(!w||!h)return;
  renderer.setDrawingBufferSize(w,h,Math.max(1,Math.min(2,devicePixelRatio,Math.sqrt(2400000/(w*h)))));draw()
 }
}
function rotate(on){
 spin=on;cancelAnimationFrame(raf);const button=q('[data-k=spin]');
 button.textContent=on?'停止旋转':'自动旋转';button.setAttribute('aria-pressed',on);
 let last=performance.now();
 function frame(now){
  angle=(angle+Math.min(90,now-last)*.00065)%(Math.PI*2);last=now;draw();raf=requestAnimationFrame(frame)
 }
 if(on)raf=requestAnimationFrame(frame)
}
function face(a=0){
 rotate(false);angle=a;pitch=idlePitch;draw()
}
function init(){
 T=window.THREE;
 renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'});
 const canvas=renderer.domElement;
 canvas.setAttribute('aria-label','虎威威立体模型，拖动旋转，也可使用左右方向键');canvas.tabIndex=0;
 view.prepend(canvas);scene=new T.Scene();camera=new T.OrthographicCamera(-4,4,4,-4,.1,40);
 scene.add(new T.HemisphereLight(0xfff9f2,0xffe4cc,1.33));
 for(const [x,y,z,intensity,color] of [[-4,6,6,1.65,0xfff8e9],[5,2,5,.83,0xf0f5ff],[2,5,-6,2.1,0xfff5e7]]){
  const l=new T.DirectionalLight(color,intensity);l.position.set(x,y,z);scene.add(l)
 }
 function capture(){
  const points=[...pointer.values()];
  if(points.length===0){start=null;return}
  if(points.length===1){start={x:points[0].x,y:points[0].y,angle,pitch};return}
  start={dist:Math.max(1,Math.hypot(points[0].x-points[1].x,points[0].y-points[1].y)),zoom}
 }
 canvas.onpointerdown=e=>{
  if(e.button!==0||!actor)return;
  rotate(false);canvas.setPointerCapture(e.pointerId);pointer.set(e.pointerId,e);capture()
 };
 canvas.onpointermove=e=>{
  if(!start||!pointer.has(e.pointerId))return;
  pointer.set(e.pointerId,e);
  if(pointer.size>1){const [a,b]=pointer.values();zoomTo(start.zoom*Math.hypot(a.x-b.x,a.y-b.y)/start.dist);return}
  angle=start.angle+(e.x-start.x)*Math.PI*2/canvas.clientWidth;
  pitch=Math.max(-.3,Math.min(.32,start.pitch+(e.y-start.y)*.003));redraw()
 };
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{pointer.delete(e.pointerId);capture()};
 canvas.onwheel=e=>{e.preventDefault();zoomTo(zoom-e.deltaY*(e.deltaMode ? .03 : .001))};
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();canRender=false;rotate(false);message('loading','正在恢复三维显示…')});
 canvas.addEventListener('webglcontextrestored',()=>{canRender=true;if(root.open&&actor){resize();message('ready','')}});
 new ResizeObserver(resize).observe(view);
 canRender=true
}
async function enter(){
 const token=++openToken;
 message('loading','正在加载三维模型…');
 try{
  if(!renderer)init();
  if(!actor){
   if(!pending)pending=loadModel().finally(()=>{pending=null});
   await pending
  }
  if(!root.open||openToken!==token)return;
  build();resize();message('ready','');
 }catch(err){
  if(openToken!==token)return;
  console.error(err);message('error',renderer?'模型加载失败，请检查网络或更新浏览器。':'此浏览器无法显示三维模型，请检查硬件加速。')
 }
}



function refresh(){
 q('.kt-choices').innerHTML=buttons('pick',options[tab].slice(1));
 root.querySelectorAll('[data-tab]').forEach((b,i)=>{
  b.setAttribute('aria-pressed',tab===i);b.innerHTML=options[i][0]+'<small>'+options[i][config[i]+1]+'</small>'
 });
 root.querySelectorAll('[data-pick]').forEach((b,i)=>b.setAttribute('aria-pressed',config[tab]===i));
 root.querySelectorAll('[data-look]').forEach((b,i)=>b.setAttribute('aria-pressed',presets[i].join()===config.join()));
 q('[data-k=undo]').disabled=!historyStack.length;
 q('p').textContent=['帽徽朝前。试试搭配头灯和护目镜。','护目镜能挡住飞屑，不能过滤浓烟。','反光带有助于在暗处识别队友。','手套和上衣可以分别选择。','长裤色彩可与上衣分开搭配。','转动角色，观察靴筒和鞋带。','装上风力灭火机，虎威威会双手握管。仅限专业人员使用。','可同时携带对讲机与水壶。','夜间巡护可搭配肩灯或头灯。','场景仅改变展示背景。'][tab];
 view.style.setProperty('--forest','url('+background(config)+')')
}
function background(state){
 return assets+['ridge','trail','night'][state[9]]+'.webp'
}
function change(next,origin=look,undo=false){
 if(!undo&&config.join()!==next.join()){
  historyStack.push({state:config,origin:look});
  if(historyStack.length>100)historyStack.shift()
 }
 config=next;look=origin;refresh();build();
 try{localStorage.setItem('hww-kit-v2',JSON.stringify({state:config,origin:look}))}catch{}
}
function original(){
 rotate(false);
 const name=['日常巡护','灭火行动','消防服'][look];
 sheet.hidden=false;q('.kt-sheet div').innerHTML='<h2>'+name+' · 原稿三视图</h2><div class="kt-triptych">'+['front','side','back'].map((id,i)=>'<img alt="'+name+'原稿'+['正面','侧面','背面'][i]+'" src="'+assets+refNames[look]+'-'+id+'.webp">').join('')+'</div>';
 q('[data-k=dismiss]').focus()
}
async function save(){
 if(!actor||!canRender||saveButton.disabled)return;
 saveButton.disabled=true;rotate(false);
 const token=openToken,state=config.slice(),cv=document.createElement('canvas');
 cv.width=1080;cv.height=1440;
 const g=cv.getContext('2d'),bg=new Image();
 bg.src=background(state);
 const figure=document.createElement('canvas');figure.width=1080;figure.height=1180;
 try{
  try{
   renderer.setDrawingBufferSize(1080,1180,1);draw(true);figure.getContext('2d').drawImage(renderer.domElement,0,0)
  }finally{resize()}
  g.fillStyle='#083b31';g.fillRect(0,0,1080,1440);
  await bg.decode().catch(()=>{});
  if(token!==openToken||!root.open||!sheet.hidden)return;
  if(bg.naturalWidth){
   const s=Math.max(1080/bg.width,1180/bg.height);
   g.save();g.beginPath();g.rect(0,0,1080,1180);g.clip();
   g.drawImage(bg,(1080-bg.width*s)/2,(1180-bg.height*s)/2,bg.width*s,bg.height*s);
   const tint=g.createLinearGradient(0,0,0,1180);tint.addColorStop(0,'#062f2633');tint.addColorStop(1,'#00251bd4');g.fillStyle=tint;g.fillRect(0,0,1080,1180);g.restore()
  }
  g.save();g.translate(540,1111);g.scale(1,.16);
  const shade=g.createRadialGradient(0,0,12,0,0,352);shade.addColorStop(0,'#001e18c0');shade.addColorStop(1,'#001e1800');
  g.fillStyle=shade;g.fillRect(-360,-360,720,720);g.restore();
  g.drawImage(figure,0,0);g.fillStyle='#d8f638';g.font='bold 58px Microsoft YaHei';g.fillText('虎威威  /  森林草原防火',62,1260);
  g.fillStyle='#fff';g.font='32px Microsoft YaHei';for(let i=0;i<2;i++)g.fillText(options.map((a,j)=>a[state[j]+1]).slice(i*5,i*5+5).filter(x=>x!=='无').join(' · '),62,1330+i*53,960);
  const src=cv.toDataURL('image/jpeg',.95);sheet.hidden=false;
  q('.kt-sheet div').innerHTML='<img class="kt-card" alt="角色卡" src="'+src+'"><a download="虎威威装备卡.jpg" href="'+src+'">下载角色卡</a>';
  q('[data-k=dismiss]').focus()
 }finally{if(openToken===token)saveButton.disabled=!canRender}
}
root.onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 const {k,look:l,tab:t,pick:p}=b.dataset;
 if(k==='exit'){root.close();history.replaceState(null,'',location.pathname+location.search);window.openHWW('home');return}
 if(k==='dismiss'){sheet.hidden=true;return}
 if(k==='original'){original();return}
 if(k==='retry'){enter();return}
 if(l!=null){tab=0;rotate(false);angle=0;pitch=idlePitch;zoom=1;q('[data-k=zoom]').textContent='放大';change(presets[+l].slice(),+l)}
 if(t!=null){tab=+t;refresh();if(tab!==9)face(tab===6?Math.PI:0)}
 if(p!=null){const next=config.slice();next[tab]=+p;change(next)}
 if(k==='spin')rotate(!spin);
 if(k==='front'||k==='side'||k==='back')face(k==='front'?0:k==='side'?-1.365:Math.PI);
 if(k==='zoom')zoomTo(zoom===1?1.55:1);
 if(k==='undo'&&historyStack.length){let {state,origin}=historyStack.pop();change(state,origin,true)}
 if(k==='random')change(options.map(a=>Math.floor(Math.random()*(a.length-1))));
 if(k==='save')save().catch(()=>q('p').textContent='角色卡暂时无法保存，请重试。')
};
root.onkeydown=e=>{if(actor&&sheet.hidden&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();rotate(false);angle+=e.key==='ArrowLeft'?-.2:.2;redraw()}};
root.oncancel=e=>{if(!sheet.hidden){sheet.hidden=true;e.preventDefault()}};
root.onclose=()=>{if(root.open)return;openToken++;pointer.clear();rotate(false);cancelAnimationFrame(renderTick);renderTick=0};
window.HWWWardrobe={open(n){
 if(!root.open)root.showModal();sheet.hidden=true;look=Number.isInteger(n)&&n>=0&&n<3?n:0;angle=tab=0;pitch=idlePitch;zoom=1;
 q('[data-k=zoom]').textContent='放大';rotate(false);
 config=presets[look].slice();
 try{
  const old=JSON.parse(localStorage.getItem('hww-kit-v2'));
  if(n==null&&Array.isArray(old?.state)&&old.state.length===options.length&&old.state.every((v,i)=>Number.isInteger(v)&&v>=0&&v<options[i].length-1)){
   config=old.state;if([0,1,2].includes(old.origin))look=old.origin
  }
 }catch{}
 historyStack=[];refresh();enter()
}};
})();

