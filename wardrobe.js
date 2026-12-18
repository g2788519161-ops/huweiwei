(()=>{
const root=document.createElement('dialog');
root.id='kit3d';
root.setAttribute('aria-label','虎威威 360° 装备间');
document.body.append(root);
const options=[
 ['帽子','巡护帽','消防头盔','不戴帽'],
 ['护目镜','无','透明镜','烟灰镜','抬至帽檐'],
 ['上衣','巡护短袖','消防服','巡护马甲'],
 ['手套','无','防护黑','消防橙'],
 ['裤装','巡护长裤','消防长裤','深绿工装'],
 ['鞋靴','黑色短靴','高筒靴','棕色登山靴'],
 ['背负','无','巡护背包','风力灭火机'],
 ['随身','无','对讲机','水壶','双挂件'],
 ['照明','无','头灯','肩灯'],
 ['场景','晴日山巅','林间步道','星空营地']
];
const presets=[[0,0,0,0,0,0,0,0,0,0],[1,1,1,1,1,1,2,1,0,1],[2,0,1,2,1,1,0,0,0,0]];
const buttons=(data,arr)=>arr.map((x,i)=>'<button data-'+data+'="'+i+'">'+x+'</button>').join('');
root.innerHTML=`<div class="kt-bar"><b>虎威威　/　装备间</b><button data-k="original">原稿三视图</button><button data-k="exit">返回主页</button></div>
<div class="kt-view"><div class="kt-legend">拖动旋转 · 滚轮缩放</div><div class="kt-orbit"><button data-k="spin">自动旋转</button><button data-k="front">正面</button><button data-k="back">背面</button><button data-k="zoom">放大</button></div></div>
<div class="kt-edit"><div class="kt-looks">${buttons('look',['日常巡护','火情响应','消防服'])}</div><div class="kt-tabs">${buttons('tab',options.map(a=>a[0]))}</div>
<div class="kt-choices"></div><p></p><div class="kt-end"><button data-k="random">随机搭配</button><button data-k="undo">撤销</button><button data-k="save">保存角色卡</button></div></div>
<div class="kt-sheet" hidden><button data-k="dismiss">返回搭配</button><div></div></div>`;
const q=s=>root.querySelector(s),view=q('.kt-view'),sheet=q('.kt-sheet');
let renderer,scene,camera,actor,T,angle=0,pitch=0,zoom=1,spin=false,raf,config,tab=0,historyStack=[],start,look=0,logo;
const orange=0xff650f,gold=0xffaf1c,brown=0x572407,cream=0xfff0d9,black=0x22262a,lime=0xe1fa25,red=0xe4390c,green=0x155546;
function mesh(geo,color,x,y,z,parent=actor){
 const obj=new T.Mesh(geo,color.isMaterial?color:new T.MeshStandardMaterial({color,roughness:.64}));
 obj.position.set(x,y,z);parent.add(obj);return obj
}
function ball(c,x,y,z,w,h=w,d=w,parent){
 let o=mesh(new T.SphereGeometry(1,36,24),c,x,y,z,parent);o.scale.set(w,h,d);return o
}
function cyl(c,x,y,z,top,bot,h,parent){return mesh(new T.CylinderGeometry(top,bot,h,44),c,x,y,z,parent)}
function cub(c,x,y,z,w,h,d,parent){return mesh(new T.BoxGeometry(w,h,d),c,x,y,z,parent)}
function tube(c,points,r,parent){
 let path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
 return mesh(new T.TubeGeometry(path,Math.max(points.length*4,12),r,10,false),c,0,0,0,parent)
}
function decal(text,x,y,z,w,h,back=false){
 let cv=document.createElement('canvas');cv.width=512;cv.height=100;
 const g=cv.getContext('2d');g.fillStyle=back?'#fff6ab':'#192820';g.textAlign='center';g.font='900 86px Microsoft YaHei, Arial';g.fillText(text,256,83,500);
 let map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;
 let m=mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true}),x,y,z);
 if(back)m.rotation.y=Math.PI;
}
function badge(x,y,z,r){
 let m=mesh(new T.CircleGeometry(r,40),new T.MeshBasicMaterial({map:logo}),x,y,z);return m
}
function build(){
 if(actor){
   scene.remove(actor);actor.traverse(o=>{if(o.geometry){o.geometry.dispose();if(o.material.map&&o.material.map!==logo)o.material.map.dispose();o.material.dispose()}})
 }
 actor=new T.Group();scene.add(actor);
 const [hat,glasses,shirt,glove,pants,boots,pack,tool,light]=config;
 const fabric=[orange,0xf54b0e,green][shirt],trouser=[orange,0xe94a0a,green][pants],shoe=boots===2?0x74452a:black;
 // Stripes follow the surface of the head.
 ball(gold,0,4.27,0,1.43,1.23,1.12);
 function stroke(xs){
  let verts=[],idx=[];
  xs.forEach(([a,b,r],i)=>{
   for(let v of [-1,1]){
     const y=b+v*r,k=Math.sqrt(Math.max(0,1-y*y));
     verts.push(1.444*Math.sin(a)*k,4.27+1.244*y,1.135*Math.cos(a)*k)
   }
   if(i){let n=i*2;idx.push(n-2,n-1,n,n,n-1,n+1)}
  });
  let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex(idx);geo.computeVertexNormals();
  mesh(geo,new T.MeshStandardMaterial({color:brown,side:T.DoubleSide}),0,0,0)
 }
 for(let s of [-1,1]){
   for(let i=0;i<3;i++){
     let pts=[];for(let j=0;j<=35;j++){let p=j/35;pts.push([s*(.88+i*.07+p*1.84),-.13-i*.17+p*.44,.07*Math.sin(Math.PI*p)**.65])}stroke(pts)
   }
   ball(gold,s*1.15,5.08,-.07,.43,.46,.25);
   ball(0xde7417,s*1.15,5.08,.096,.315,.33,.145);
   ball(0xffdbad,s*1.15,5.06,.15,.235,.24,.12);
   ball(cream,s*.376,3.844,.927,.56,.383,.265);
   ball(0x321a0c,s*.497,4.33,1.025,.283,.357,.107);
   ball(0xfff9ed,s*.497,4.31,1.047,.27,.332,.127);
   ball(0x008ada,s*.465,4.294,1.148,.203,.264,.088);
   ball(0x05182c,s*.465,4.31,1.205,.15,.21,.065);
   ball(0xffffff,s*.405,4.428,1.266,.058);
   ball(0xcff7ff,s*.562,4.17,1.25,.025);
   tube(brown,[[s*.28,4.763,1.02],[s*.49,4.856,.967],[s*.69,4.81,.916]],.047)
 }
 for(let i=0;i<3;i++){
   let pts=[];for(let j=-14;j<=14;j++){let p=j/14;pts.push([p*(.38-i*.103),.75-.134*i-.047*p*p,.087*Math.sqrt(1-p*p)])}stroke(pts)
 }
 ball(cream,0,3.716,.844,.68,.423,.326);
 ball(0x531612,0,3.749,1.137,.385,.239,.058);
 ball(0xff796d,0,3.605,1.17,.213,.075,.034);
 for(let s of [-1,1])ball(cream,s*.225,3.952,1.116,.308,.193,.165);
 ball(0x512615,0,4.073,1.258,.23,.125,.113);
 ball(0x996046,-.041,4.122,1.352,.087,.027,.018);
 if(hat!==2){
   let helmet=hat===1;
   let y=helmet?4.93:5.057,w=helmet?1.47:1.13;
   let dome=mesh(new T.SphereGeometry(1,52,24,0,Math.PI*2,0,Math.PI/2),helmet?red:orange,0,y,0);
   dome.scale.set(w,.83,helmet?1.22:1.04);
   if(helmet){
     ball(red,0,y,0,1.585,.089,1.362);
     cyl(lime,0,y+.15,0,1.46,1.48,.115).scale.z=.845;
     for(let s of [-1,1])ball(red,s*.37,y+.46,0,.074,.389,.921)
   }else{
     ball(orange,0,y,1.026,1.04,.08,.6);
     ball(orange,0,y+.833,0,.088,.045,.088)
   }
   badge(0,y+.332,helmet?1.26:1.098,.218)
 }
 if(glasses){
   let y=glasses===3?5.345:4.32,z=glasses===3?1.25:1.338;
   cyl(black,0,y,0,glasses===3?1.35:1.464,glasses===3?1.35:1.464,.17).scale.z=.84;
   for(let s of [-1,1]){
    let rim=mesh(new T.TorusGeometry(.406,.058,12,42),black,s*.47,y,z);rim.scale.x=1.12;
    ball(new T.MeshPhysicalMaterial({color:glasses===2?0x073145:0x69dbff,transparent:true,opacity:glasses===2?.85:.26,roughness:.18}),s*.47,y,z,.448,.396,.109);
    tube(black,[[s*.913,y,z],[s*1.22,y,.95],[s*1.414,y,.18]],.078)
   }
   cub(black,0,y+.04,z,.183,.13,.1)
 }
 // Jacket, belt and stitched detailing
 cyl(fabric,0,2.658,0,.701,.836,1.496).scale.z=.775;
 ball(fabric,0,3.275,0,.76,.266,.556);
 cyl(lime,0,2.752,0,.781,.798,.236).scale.z=.803;
 cyl(black,0,2.355,0,.813,.83,.18).scale.z=.8;
 cub(0xb6b4aa,0,2.36,.67,.34,.211,.074);
 decal('CFGFP',0,2.757,.65,.918,.194);
 decal('森林消防',0,3,-.615,1,.208,true);
 for(let s of [-1,1]){
   let lapel=cub(fabric,s*.215,3.11,.62,.356,.21,.08);lapel.rotation.z=s*.53;
   cub(fabric,s*.429,2.105,.527,.344,.182,.07);
   let arm=new T.Group();actor.add(arm);arm.position.set(.686*s,3.218,0);arm.rotation.z=.308*s;
   ball(fabric,0,-.205,0,.302,.396,.363,arm);
   cyl(fabric,0,-.49,0,.305,.267,.621,arm);
   cyl(lime,0,-.682,0,.3,.299,.132,arm);
   cyl(shirt===0?gold:orange,0,-.976,0,.255,.221,.42,arm);
   if(shirt!==0)cyl(black,0,-1.113,0,.248,.249,.096,arm);
   let hand=[gold,black,orange][glove];
   ball(hand,0,-1.303,.045,.271,.319,.26,arm);ball(hand,-s*.193,-1.314,.18,.12,.163,.138,arm);
   let x=s*.433;
   cyl(trouser,x,1.521,0,.418,.371,.99).scale.z=1.16;
   cub(trouser,s*.793,1.57,.043,.14,.343,.4);
   cyl(lime,x,1.138,0,.393,.39,.146).scale.z=1.16;
   cyl(shoe,x,.741,0,.365,.375,boots===1?.836:.594);
   ball(shoe,x,.38,.173,.424,.299,.628);
   ball(0x16191b,x,.175,.17,.442,.148,.651);
   for(let j=0;j<3;j++)cub(orange,x,.574+j*.099,.593-j*.115,.295,.035,.054)
 }
 let tail=new T.CatmullRomCurve3([new T.Vector3(0,1.96,-.49),new T.Vector3(-.93,1.48,-.811),new T.Vector3(-1.593,1.796,-.671),new T.Vector3(-1.785,2.392,-.491)]);
 for(let j=0;j<10;j++){
 const color=j%2?brown:gold;
 tube(color,[0,.5,1].map(i=>tail.getPointAt((j+i)/10).toArray()),.194);
 if(j===9)ball(color,...tail.getPoint(1).toArray(),.194)
 }
 if(pack){
   const c=pack===1?green:red;
   cub(black,0,2.717,-.689,1.22,1.36,.315);
   if(pack===1){
     ball(c,0,2.72,-.921,.734,.906,.424);
     cub(green,0,2.491,-1.277,.9,.523,.168);
     cub(lime,0,2.545,-1.37,.9,.076,.023)
   }else{
     cyl(red,0,2.662,-.958,.656,.656,.515).rotation.x=Math.PI/2;
     cyl(black,0,2.662,-1.24,.456,.456,.11).rotation.x=Math.PI/2;
     for(let j=0;j<8;j++)cub(0x777677,0,2.662,-1.307,.855,.022,.018).rotation.z=j*Math.PI/8;
     tube(black,[[.51,2.61,-.977],[1.365,2.26,-.807],[1.37,1.877,.098],[1.32,1.63,1.056]],.163);
     cyl(black,1.32,1.529,1.471,.167,.137,.998).rotation.x=-1.34
   }
   for(let s of [-1,1])tube(black,[[s*.512,2.46,.488],[s*.51,3.267,.436],[s*.51,3.498,0],[s*.51,3,-.811]],.073)
 }
 if(tool%2){cub(black,-.638,2.444,.52,.286,.486,.178);cub(black,-.724,2.863,.53,.037,.394,.036);cub(lime,-.64,2.51,.618,.167,.051,.023)}
 if(tool>=2){cyl(0x1999bd,.656,2.19,.574,.158,.158,.524);cyl(black,.656,2.498,.574,.106,.103,.109)}
 if(light){
   let x=light===1?0:.789,y=light===1?(hat===2?5.12:5.589):3.244,z=light===1?(hat===2?.87:1.02):.4;
   cub(black,x,y,z,.393,.25,.257);ball(new T.MeshBasicMaterial({color:0xfffca6}),x,y,z+.13,.122,.101,.043)
 }
 view.style.backgroundImage='linear-gradient(#06433420,#002b275c),url(assets/wardrobe/'+['ridge','trail','night'][config[9]]+'.webp)';
 draw()
}
function draw(){
 if(!root.open||!actor)return;
 const w=view.clientWidth,h=view.clientHeight,ratio=w/h;
 let size=Math.max(3.74,2.32/ratio)/zoom;
 camera.left=-size*ratio;camera.right=size*ratio;camera.top=size;camera.bottom=-size;camera.updateProjectionMatrix();
 camera.position.set(0,3+(zoom-1)*1.83,12);actor.rotation.set(pitch,angle,0,'YXZ');
 renderer.render(scene,camera)
}
function resize(){
 if(root.open&&renderer){renderer.setSize(view.clientWidth,view.clientHeight,false);draw()}
}
function rotate(on){
 spin=on;cancelAnimationFrame(raf);q('[data-k=spin]').textContent=on?'停止旋转':'自动旋转';
 let last=performance.now();
 function frame(now){angle+=Math.min(50,now-last)*.0008;last=now;draw();raf=requestAnimationFrame(frame)}
 if(on)raf=requestAnimationFrame(frame)
}
function init(){
 T=window.THREE;
 renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
 renderer.setPixelRatio(Math.min(2,devicePixelRatio));const canvas=renderer.domElement;
 view.prepend(canvas);scene=new T.Scene();camera=new T.OrthographicCamera(-3,3,3,-3,.1,50);
 scene.add(new T.HemisphereLight(0xfffaff,0xffdeb6,1.83));
 for(let [x,y,z,intensity] of [[4,8,5,1.95],[-4,3,-4,2.8],[-3,1,4,.8]]){
 let l=new T.DirectionalLight(0xfff9ed,intensity);l.position.set(x,y,z);scene.add(l)
 }
 const badgeCanvas=document.createElement('canvas');badgeCanvas.width=128;badgeCanvas.height=128;
 logo=new T.CanvasTexture(badgeCanvas);logo.colorSpace=T.SRGBColorSpace;
 let img=new Image();img.onload=()=>{let f=img.width/300;badgeCanvas.getContext('2d').drawImage(img,133*f,8*f,33*f,33*f,0,0,128,128);logo.needsUpdate=true;draw()};img.src='assets/wardrobe/patrol-front.webp';
 canvas.onpointerdown=e=>{rotate(false);canvas.setPointerCapture(e.pointerId);start=[e.clientX,e.clientY,angle,pitch]};
 canvas.onpointermove=e=>{if(start&&canvas.hasPointerCapture(e.pointerId)){angle=start[2]+(e.clientX-start[0])*Math.PI*2/canvas.clientWidth;pitch=Math.max(-.25,Math.min(.25,start[3]+(e.clientY-start[1])*.003));draw()}};
 canvas.onpointerup=canvas.onpointercancel=()=>start=null;
 canvas.onwheel=e=>{e.preventDefault();zoom=Math.max(.8,Math.min(1.85,zoom-e.deltaY*.001));draw()};
 new ResizeObserver(resize).observe(view)
}
function refresh(){
 q('.kt-choices').innerHTML=buttons('pick',options[tab].slice(1));
 root.querySelectorAll('[data-tab]').forEach((b,i)=>{
 b.setAttribute('aria-pressed',tab===i);b.innerHTML=options[i][0]+'<small>'+options[i][config[i]+1]+'</small>'
 });
 root.querySelectorAll('[data-pick]').forEach((b,i)=>b.setAttribute('aria-pressed',config[tab]===i));
 root.querySelectorAll('[data-look]').forEach((b,i)=>b.setAttribute('aria-pressed',presets[i].join()===config.join()));
 q('[data-k=undo]').disabled=!historyStack.length;
 q('p').textContent=['帽徽朝前。试试搭配头灯和护目镜。','护目镜能挡住飞屑，不能过滤浓烟。','反光带有助于在暗处识别队友。','手套和上衣可以分别选择。','长裤色彩可与上衣分开搭配。','转动角色，观察靴筒和鞋带。','转到背面查看背包。灭火机由专业人员使用。','可同时携带对讲机与水壶。','夜间巡护可搭配肩灯或头灯。','场景仅改变展示背景。'][tab]
}
function change(next){
 historyStack.push(config.slice());config=next;refresh();build();
 try{localStorage.setItem('hww-kit-v1',JSON.stringify(config))}catch{}
}
function original(){
 sheet.hidden=false;q('.kt-sheet div').innerHTML='<h2>虎威威 · 原稿三视图</h2>'+['front','side','back'].map(i=>'<img alt="原稿" src="assets/wardrobe/'+['patrol','rescue','training'][look]+'-'+i+'.webp">').join('')
}
async function save(){
 draw();let cv=document.createElement('canvas');cv.width=1080;cv.height=1440;let g=cv.getContext('2d');
 g.fillStyle='#083b31';g.fillRect(0,0,1080,1440);
 const bg=new Image();bg.src='assets/wardrobe/'+['ridge','trail','night'][config[9]]+'.webp';await bg.decode().catch(()=>{});
 if(bg.naturalWidth){let s=Math.max(1080/bg.width,1180/bg.height);g.drawImage(bg,(1080-bg.width*s)/2,(1180-bg.height*s)/2,bg.width*s,bg.height*s)}
 let can=renderer.domElement,scale=Math.min(1180/can.height,1080/can.width);
 g.drawImage(can,(1080-can.width*scale)/2,0,can.width*scale,can.height*scale);
 g.fillStyle='#d8f638';g.font='bold 58px Microsoft YaHei';g.fillText('虎威威  /  森林草原防火',62,1260);
 g.fillStyle='#fff';g.font='32px Microsoft YaHei';for(let i=0;i<2;i++)g.fillText(options.map((a,j)=>a[config[j]+1]).slice(i*5,i*5+5).join(' · '),62,1330+i*53,960);
 const src=cv.toDataURL('image/jpeg',.94);sheet.hidden=false;
 q('.kt-sheet div').innerHTML='<img class="kt-card" alt="角色卡" src="'+src+'"><a download="虎威威装备卡.jpg" href="'+src+'">下载角色卡</a>'
}
root.onclick=e=>{
 let b=e.target.closest('button');if(!b)return;
 let {k,look:l,tab:t,pick:p}=b.dataset;
 if(k==='exit'){root.close();history.replaceState(null,'',location.pathname+location.search);window.openHWW('home');return}
 if(k==='dismiss'){sheet.hidden=true;return}
 if(k==='original'){original();return}
 if(!renderer)return;
 if(l!=null){look=+l;change(presets[look].slice())}
 if(t!=null){tab=+t;refresh();if(tab===6){angle=Math.PI;rotate(false)}else if(tab!==9){angle=0;rotate(false)}draw()}
 if(p!=null){let next=config.slice();next[tab]=+p;change(next)}
 if(k==='spin')rotate(!spin);
 if(k==='front'||k==='back'){rotate(false);angle=k==='front'?0:Math.PI;pitch=0;draw()}
 if(k==='zoom'){zoom=zoom===1?1.45:1;b.textContent=zoom===1?'放大':'还原';draw()}
 if(k==='undo'&&historyStack.length){let previous=historyStack.pop();change(previous);historyStack.pop();refresh()}
 if(k==='random')change(options.map(a=>Math.floor(Math.random()*(a.length-1))));
 if(k==='save')save().catch(()=>q('p').textContent='角色卡暂时无法保存，请重试。')
};
root.onkeydown=e=>{if(renderer&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();rotate(false);angle+=e.key==='ArrowLeft'?-.2:.2;draw()}};
root.oncancel=e=>{if(!sheet.hidden){sheet.hidden=true;e.preventDefault()}};
root.onclose=()=>rotate(false);
window.HWWWardrobe={open(n){
 root.showModal();sheet.hidden=true;look=n>=0&&n<3?n:0;angle=pitch=tab=0;zoom=1;q('[data-k=zoom]').textContent='放大';
 config=presets[look].slice();
 try{let old=JSON.parse(localStorage.getItem('hww-kit-v1'));if(n==null&&Array.isArray(old)&&old.length===options.length&&old.every((v,i)=>Number.isInteger(v)&&v>=0&&v<options[i].length-1))config=old}catch{}
 historyStack=[];
 try{if(!renderer)init();resize();refresh();build()}catch(err){console.error(err);q('.kt-legend').textContent='三维显示不可用，请开启硬件加速。';original()}
}};
})();
