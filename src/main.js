import {movingShadow} from './silhouette.js'
import {lighting} from './illumination.js'
import {motion,arrival} from './motion.js'
import {plotMap,mapBody} from './atlas.js'
import {places,regions,parcels,regionAt,bridgeY} from './park.js'
import * as T from 'three'
import {build} from './world.js'
const $=id=>document.getElementById(id), view=$('view'),home=$('home'),hud=$('hud'),overlay=$('overlay')
let renderer
try{renderer=new T.WebGLRenderer({canvas:view,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:true})}catch(e){$('loading').textContent='未能启动 WebGL 2。请在 Chrome 或 Edge 中启用图形加速后重新打开。';throw e}
const scene=new T.Scene(),camera=new T.PerspectiveCamera(53,1,.19,650)
function resize(){
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
 const desktop=matchMedia('(pointer:fine)').matches&&!new URLSearchParams(location.search).has('lite')
 renderer.setPixelRatio(Math.min(Math.max(devicePixelRatio,desktop?1.17:1),2,2560/innerWidth))
 renderer.setSize(innerWidth,innerHeight,false)
}
window.onresize=resize;resize()
const world=build(scene,renderer),draw=lighting(renderer,scene,camera)
// 角色专用摄影棚反射：让眼球、发丝、金属发饰和丝绸有真实高光，不影响场景材质。
{
 const pmrem=new T.PMREMGenerator(renderer)
 const room=new RoomEnvironment()
 setHeroEnvironment(pmrem.fromScene(room,.04).texture)
 room.dispose?.();pmrem.dispose()
}
// 跟随机位的柔和面光与暖色轮廓光（仅桌面精细指针设备，避免移动端额外光照开销）。
const heroLights=[]
if(window.matchMedia('(pointer:fine)').matches){
 const fill=new T.SpotLight(0xdfe9ff,9,9,.9,1,2)
 const rim=new T.SpotLight(0xffd2a0,15,10,.95,1,2)
 scene.add(fill,fill.target,rim,rim.target)
 heroLights.push({l:fill,k:1},{l:rim,k:-1})
}
function updateHeroLights(){
 if(!heroLights.length)return
 const visible=mode!==1&&playing
 const dx=camera.position.x-pos.x,dz=camera.position.z-pos.z
 const len=Math.hypot(dx,dz)||1,ux=dx/len,uz=dz/len
 for(const h of heroLights){
  const s=h.l;s.visible=visible;s.intensity=(h.k>0?9:15)*(actor.boy?.266:1)
  if(h.k>0)s.position.set(pos.x+ux*2.3+1.1,pos.y+(actor.boy?1.83:2.25),pos.z+uz*2.3+.7)
  else s.position.set(pos.x-ux*2.7,pos.y+2.95,pos.z-uz*2.7)
  s.target.position.set(pos.x,pos.y+(actor.boy?.94:1.28),pos.z)
  s.target.updateMatrixWorld()
 }
}
let hero=0,time=0
const shots=[
 [-5,7,36,-16,6.2,98,41],
 [87,5.5,14,75,4.5,-19,62],
 [-92,5,27,-101,7.2,-15,54],
 [-40,4,-17,3,5,-30,52]
]
function display(t){
 let [x,y,z,a,b,c,f]=shots[hero];camera.fov=camera.aspect<1.35?f+9:f;camera.updateProjectionMatrix()
 camera.position.set(x+Math.sin(t*.11)*1.7,y,z)
 camera.lookAt(a-(hero===0?1:-1)*Math.max(0,1.55-camera.aspect)*13,b,c)
}
world.ruins.visible=false

import {traveller,populate} from './actor.js'
import {setHeroEnvironment} from './wardrobe.js'
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js'
import {stops,plates,sources} from './story.js'
import {createEncounters,ENCOUNTERS} from './encounters.js'
import {travelCard,lotusFleet} from './effects.js'
const populateTick=populate(scene),actor=traveller(scene),pos=actor.root.position,keys=new Set(),pi=Math.PI
const player=motion(scene,world,actor,toast)
const updateShadow=movingShadow(renderer,actor,player.lamps)
const npcLayer=createEncounters(scene,(x,z)=>player.surface(x,z))
const lotus=lotusFleet(scene)
let nearNpc=null,activeNpc=null
let metEnc={}
try{metEnc=JSON.parse(localStorage.getItem('ymyEnc')||'{}')||{}}catch{}
for(const e of ENCOUNTERS)npcLayer.setMet(e.id,!!metEnc[e.id])
const metCount=()=>ENCOUNTERS.filter(e=>metEnc[e.id]).length
const pad=n=>String(n).padStart(2,'0'),clamp=T.MathUtils.clamp
const icon={
 logo:'M1 21h30M4 18h24M6 18V9m5 9V9m10 9V9m5 9V9M2 7q5 1 14-5 9 6 14 5l-3 3H5ZM16 2V0M14 18v-5h4v5',
 walk:'M3 20l6-14 4 8 3-5 5 11zM18 3v3m-1.5-1.5h3',
 book:'M12 6C8 3 6 3 2 4v15c4-1 6-1 10 2 4-3 6-3 10-2V4c-4-1-6-1-10 2v15',
 map:'M2 6l7-3 6 3 7-3v15l-7 3-6-3-7 3ZM9 3v15m6-12v15',
 era:'M12 2a10 10 0 1 1-10 10C2 6.5 6.5 2 12 2v20M7 6v12M5 9v6M9 4v16',
 help:'M12 2a10 10 0 1 1-10 10A10 10 0 0 1 12 2zM9 9a3 3 0 1 1 5 2.3c-1.2 1-2 1.1-2 2.7m0 3v.2',
 expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
 close:'M5 5l14 14M5 19L19 5',left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',
 camera:'M2 7h5l2-3h6l2 3h5v13H2zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 menu:'M3 6h18M3 12h18M3 18h18',sky:'M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10l2 2M5 19l2-2M17 7l2-2M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0'
}
const svg=k=>'<svg viewBox="0 0 '+(k==='logo'?'32 23':'24 24')+'" aria-hidden="true"><path d="'+icon[k]+'"/></svg>'
const btn=(id,title,k,cl='circle')=>`<button data-action="${id}" class="${cl}" title="${title}" aria-label="${title}">${k?svg(k):''}${cl.includes('circle')?'':title}</button>`
const act=(id,txt,cl='sub')=>btn(id,txt,null,cl)
const refs=arr=>arr.map(i=>`<a rel="noopener" target="_blank" href="${sources[i][1]}">${sources[i][0]} ↗</a>`).join('<br>')
let racing=false, elapsed=0, best=0, beforeRace=false
try{best=Number(localStorage.getItem('ymybest'))||0}catch{}
let step=0,playing=false,free=false,mode=0,yaw=0,pitch=.18,radius=4.5,night=false,era=false,near=-1,dialog='',timer,stick=[0,0],drag=null,boating=false
try{step=clamp(Number(localStorage.getItem('ymystory1'))||0,0,6)}catch{}
const imageURL=i=>window.plates?.[i]||'assets/'+(i===6?'photo':plates[i][1])+'.jpg'
const names=['海岳开襟','大水法','谐奇趣','海晏堂']
function page(){
 home.innerHTML=`
 <div class="top"><div class="brand">${svg('logo')}圆明三园<span></span><small>三维游园志</small></div>
 <div class="actions">${btn('help','操作指南','help')}${btn('full','全屏切换','expand')}</div></div>
 <div class="front"><div class="title">圆明园<i class="seal">御园</i></div>
 <div class="line">水法遗梦</div>
 <p>循着六幅铜版画，寻访西洋楼。<br>在盛景与遗址之间，读懂一座园林。</p>
 <div class="mainbuttons">${btn('play',step===6?'重游圆明园':step?'继续寻迹':'启程寻迹','walk','primary')}${btn('archive','图录与史料','book','sub')}</div></div>
 <div class="footer">圆明三园　·　艺术复原　/　非实测地图</div>
 <div class="pager"><b>${names[hero]}</b><small>0${hero+1} / 04</small>${btn('prev','上一景','left')}${btn('next','下一景','right')}</div>`
}
page()
hud.innerHTML=`<div class="top"><button id="quest" data-action="quest"></button>
 <div class="actions">${[['era','era','时代 Q'],['map','map','地图 M'],['archive','book','图录 J'],['light','sky','日暮切换 T'],['photo','camera','拍照 P'],['menu','menu','菜单 Esc']].map(([id,k,n])=>`<button title="${n}" aria-label="${n}" data-action="${id}">${svg(k)}<b id="${id}Label">${id==='era'?'盛景':id==='map'?'地图':id==='archive'?'图录':''}</b></button>`).join('')}</div></div>
 <button data-action="map" title="打开地图" id="mini"><canvas width="380" height="380" id="radar"></canvas></button>
 <div class="keys"><kbd>WASD</kbd> 移动 <kbd>Shift</kbd> 奔跑 <kbd>空格</kbd> 跳跃 <kbd>F</kbd> 抓握 <kbd>V</kbd> 视点</div>
 <button id="inspect" data-action="inspect" hidden><kbd>I</kbd> 赏兽首</button><div id="caption" hidden><button aria-label="上一尊" data-action="previousHead">‹</button><div><strong id="specimen"></strong><span id="note"></span></div><button aria-label="下一尊" data-action="nextHead">›</button></div><button id="watch" data-action="watch" title="切换水钟时辰 Y" hidden></button><button id="race" data-action="endRace" hidden></button><div id="locale"></div><div id="target"><span></span><i></i></div><button id="use" data-action="use" hidden></button><div id="pad"><i></i></div><button id="grab" data-action="grab" hidden></button><div id="extra"><button class="circle emote" data-action="bow">揖</button><button class="circle emote" data-action="sit">坐</button><button class="circle emote" data-action="wave">招</button><button class="circle" data-action="jump">跳</button><button class="circle" data-action="grab">抓</button>${btn('camera','切换视点','walk')}</div>`
function toast(txt){clearTimeout(timer);$('toast').textContent=txt;$('toast').style.opacity=1;timer=setTimeout(()=>$('toast').style.opacity=0,1850)}
function release(){keys.clear();drag=null;stick=[0,0];$('pad').firstChild.style.transform=''}
function close(){dialog='';overlay.hidden=true;overlay.innerHTML='';release()}
function panel(name,label,title,content,wide=false){
 $('toast').style.opacity=0;release();dialog=name;overlay.hidden=false
 overlay.innerHTML=`<section class="panel${wide?' wide':''}">${btn('close','关闭','close','circle close')}<div class="eyebrow">${label}</div><h2>${title}</h2>${content}</section>`
}
function guide(){
 panel('help','游园须知','操作指南',`<div class="guide">${[
 ['W A S D','在陆地步行，入水后坐下划船。按住 Shift 加速，松开方向键收桨'],['空格','在陆地起跳，搭配方向键可向前跳跃'],['F','伸手抓握。走近橙色提灯按 F 拿起，再按 F 放下。传送或切换时代后提灯归位'],['鼠标拖动','环顾四周，滚轮调整距离，方向键也可转向'],['E','在金色标记旁查看线索，或在金色标记旁读手札、与灯儿交谈'],['B / X / N','作揖行礼、坐下休憩、招手示意；移动会自动结束动作'],['M','打开地图，查看三园全图，点击地名快速前往'],['V','切换跟随、第一人称和高空俯瞰'],['O','人物特写。拖动旋转镜头，滚轮变焦，再按 O 退出'],['I','海晏堂赏兽首，左右键换一尊，拖动旋转，滚轮变焦'],['Y','在盛景海晏堂切换十二时辰，观察兽首轮流喷水，再回到正午齐喷'],['Q / T','切换盛景与遗址，或切换日景与晚霞'],['J / P','打开铜版画图录，或保存无界面照片'],['Esc','关闭窗口或打开暂停菜单，挑战莲灯竞走']].map(a=>'<kbd>'+a[0]+'</kbd><div>'+a[1]+'</div>').join('')}</div><p class="desc small">暂停菜单可挑战黄花阵莲灯竞走。走入湖面自动乘舟，靠岸自动登岸。触屏使用左下摇杆，滑动画面转向。点击任务可查看提示。</p>
 <div class="row">${act('close','知道了','primary')}${act('full','切换全屏')}</div>`)
}
function archive(i=0){
 let s=stops[[0,1,2,3,3,4,5][i]]
 let tabs=plates.map(p=>p[0].split(' ·')[0]).concat(['海岳开襟','遗址实景','史料说明'])
 let body=i===7?`<div class="folio"><div><img data-action="zoom6" src="${imageURL(6)}" alt="大水法遗址实景"><small>摄于 2019 年 8 月 4 日　/　一懒众山小<br><a rel="noopener" target="_blank" href="https://commons.wikimedia.org/wiki/File:圆明园大水法遗址图.jpg">《圆明园大水法遗址图》↗</a>　<a rel="noopener" target="_blank" href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0 ↗</a>　缩略版，未改图</small></div>
  <div><p>石拱下已经透空。对照《大水法正面》，可以从拱顶的卷纹、右侧石柱和低处的弧形残件辨认喷泉的轮廓。后方高台上的断柱属于远瀛观。</p><p class="small">${refs([11,6])}</p>${act('tab4','对照清代图版','primary')}</div></div>`:i===8?`<p>圆明园由圆明、长春、绮春三园组成，占地约 350 公顷。1860 年 10 月，英法联军劫掠并焚毁圆明园，此后园内建筑又经历了拆取和流失。今天的遗址公园保护了仍存的山水、台基与石构遗迹。</p>
 <p>乾隆十年刊刻的《御制圆明园四十景诗》记录了中式园林诸景。此处采用的六幅西洋楼铜版画出自另一组二十景图，绘制于 1781 至 1786 年间。点击图版可查看大图。</p>
 <p class="small">三园全图按代表性景群绘制，西洋楼为主要细化区，其他园景使用可复用的建筑构件概括。建筑朝向、空间关系和特征依据图文提炼。道路、湖岸、迷宫路径、比例、色彩、植栽、生肖造型和水流均作了简化，遗址模式概括多时期遗存。海岳开襟取乾隆时期形制，瓦色、树位和尺度为推断。对岸出发码头与方亭为游玩设置。束发童子的交领衣、绑腿和侧背面按正面参考推演，属于虚构游园装束。月白袍的领襟与花蝶纹参考故宫藏品。角色、行人、画师批注、收集与计时任务均为虚构。模型不用于测绘或实地导航。</p>
 <div class="desc small">${refs(sources.map((_,n)=>n))}</div>`:
 `<div class="folio">${i<6?`<div><img data-action="zoom${i}" src="${imageURL(i)}" alt="${plates[i][0]}"><small>清 · 西洋楼铜版画　/　点击放大　 <a target="_blank" rel="noopener" href="https://commons.wikimedia.org/wiki/File:${plates[i][2]}">公共领域图版 ↗</a></small></div>`:`<div><p>乾隆时期的长春园里，湖中圆岛与北面的西洋楼，是两种不同的赏水方式。前者借船移动视线，后者常把人安放在一个等待水花升起的位置。</p><p>从北岸向南行舟，试着把牌楼、方亭和主阁依次收入眼中。</p></div>`}
 <div><p>${s.text}</p><p class="desc small">${refs(s.refs)}</p>${playing?act('go'+stops.indexOf(s),'前往此景','primary'):act('tab8','查阅来源')}</div></div>`
 panel('archive','长春园　/　图录与史料',i<6?plates[i][0]:tabs[i],'<div class="tabs">'+tabs.map((t,n)=>act('tab'+n,t,n===i?'active':'')).join('')+'</div>'+body,true)
}
function questUI(){
 let s=stops[step]
 $('quest').innerHTML=free||!s?`<small>${!s?'六章已集齐':'自由游园'}</small><b>三园漫游</b><span>点击查看主线</span>`:
 `<small>主线　${pad(step+1)} / 06</small><b>${s.title}</b><span>${s.hint}</span>`
}
// The lens references the actual fountain outlets, including their staggered plan.
const notes=['圆耳、细吻与口须','横展的耳朵与向前回弯的牛角','额头「王」纹与狮形颊鬃','长耳内凹，口鼻短于鼠首','分叉角与长须','低扁颅顶与鳞纹','额鬃、长鼻梁与张开的鼻翼','后卷角与下颌','桃形面廓与眉弓','鸡冠、尖喙与肉垂','折耳与短毛','下折的大耳与外露的獠牙']
let study=-1,azimuth=.7,elevation=.12,magnification=1
function studyHead(i){
 study=i
 hud.classList.toggle('studying',i!==-1)
 $('caption').hidden=i===-1
 $('inspect').innerHTML='<kbd>I</kbd> '+(i===-1?'赏兽首':'返回游园')
 if(i===-1)return
 const record=[0,1,2,3,6,8,11].includes(i)?'参照传世铜像':'形制推演'
 $('specimen').textContent='鼠牛虎兔龙蛇马羊猴鸡狗猪'[i]+'首　·　'+record
 $('note').textContent=notes[i]
}
function lens(){
 const mouth=world.hydraulics.outlets[study],side=study%2?-1:1
 const extra=[.04,.12,.05,.28,.18,0,.164,.046,.03,.023,.046,.048][study]
 const center=mouth.clone()
 center.z+=side*.371;center.y+=.092+extra*.57
 const r=(1.36+extra*1.89)*magnification*Math.max(1,.99/camera.aspect)
 camera.position.set(center.x-r*Math.sin(azimuth)*Math.cos(elevation),center.y+r*Math.sin(elevation),center.z-side*r*Math.cos(azimuth)*Math.cos(elevation))
 center.y-=.075*magnification
 camera.lookAt(center);camera.fov=39;camera.updateProjectionMatrix();camera.updateMatrixWorld()
 actor.root.visible=actor.cast.visible=false
}
function nearClock(){
 return !era&&Math.hypot(pos.x+15,pos.z+15)<27
}
function refreshClock(){
 const watch=$('watch'),h=world.hydraulics.hour.value
 $('inspect').hidden=watch.hidden=!nearClock()
 if(watch.hidden&&study>=0)studyHead(-1)
 const caption=h<0?'正午齐喷':'子丑寅卯辰巳午未申酉戌亥'[h]+'时 · '+'鼠牛虎兔龙蛇马羊猴鸡狗猪'[h]+'首'
 if(watch.dataset.hour!==String(h)){
  watch.dataset.hour=h
  watch.innerHTML='<kbd>Y</kbd> 水钟　'+caption+'　›'
 }
 return caption
}
function eraSet(v){
 era=v;world.ancient.visible=!v;world.ruins.visible=v
 refreshClock()
 if(playing&&hit(pos.x,pos.z)){
  outer:for(let d=.45;d<30;d+=.45)for(let j=0;j<32;j++){
   let x=pos.x+d*Math.cos(j*pi/16),z=pos.z+d*Math.sin(j*pi/16)
   if(regionAt(x,z)>=0&&!hit(x,z)){pos.set(x,pos.y,z);break outer}
  }
 }
 renderer.shadowMap.needsUpdate=true
 player.reset()
 $('eraLabel').textContent=v?'遗址':'盛景'
}
function setPos(i){
 if(racing)finishRace()
 close()
 const [x,z,a]=stops[i].spawn
 pos.set(x,.08,z);yaw=a;pitch=.18;radius=4.5;mode=0;actor.root.rotation.y=-yaw
 player.reset()
 if(i===0){pitch=.098;radius=actor.boy?3.19:4.5}
 if(i===1)pitch=.47
 if(i===2||i===3){pitch=.1;radius=6.8}
 if(i===2&&world.hydraulics.hour.value!==-1)world.hydraulics.setHour(-1)
 if(i===4){yaw=0;pitch=.04;mode=1}
 if(i===5){yaw=pi;pitch=.115}
}
function begin(roam=false){
 playing=true;free=roam;home.hidden=true;hud.hidden=false
 setPos(step===6?0:step);questUI()
 if(!roam)travelCard('乾隆年间 · 盛景','穿越入画','循着水声，走进六幅铜版画')
 if(step===0&&!roam)panel('start','序章　/　虚构故事','一卷散落的水法图',`<p>你是来园里访古的小游客。六幅西洋楼铜版画里夹着一张未署名的便笺。</p><p>“水法，便是喷泉。沿水声去寻，先到谐奇趣的弧廊之下。读完这六张图，替我补上湖心的一页。”</p><p class="desc small">按 W 走向金色标记，按 E 读图。拖动鼠标环顾，按 M 打开地图。每完成一章自动记录进度。</p><div class="row">${act('close','接下画卷','primary')}${act('free','自由游园')}</div>`)
}
function complete(){
 if(step>=6)return
 let s=stops[step++]
 try{localStorage.setItem('ymystory1',String(step))}catch{}
 questUI()
 panel('done','卷 '+pad(step)+'　/　'+(step===6?'全卷完成':'已收录'),step===6?'水法遗梦 · 卷成':s.name,`<p>${s.tale}</p><p class="small desc">${step===6?'六章已完成。你可以自由游园，按 P 拍摄无界面的园景。':'下一章　'+stops[step].title+'　·　'+stops[step].hint}</p><div class="row">${act('close',step===6?'继续漫游':'继续寻迹','primary')}${act('map','打开地图')}${act('tab'+(s.plate??6),'查阅图录')}</div>`)
}
function use(){
 if(near<0&&!racing&&nearNpc){talk(nearNpc.d);return}
 if(near<0&&nearbyPark){let p=nearbyPark;let ref=({'方壶胜境':16,'万方安和':17,'杏花春馆':18,'鉴碧亭':19,'涵秋馆':20,'凤麟洲':21,'含经堂':22,'狮子林':23,'如园':24,'九洲清晏':26,'曲院风荷':32,'澹泊宁静':33,'大宫门':34,'正大光明':35})[p.name]??14;panel('visit',regions[p.region]+'　/　游园札记',p.name,'<p>'+p.note+'</p><p class="small desc">此处为景观示意。建筑和地形作了概括，按 V 可切换俯瞰视角。<br>'+refs([ref])+'</p><div class="row">'+act('close','继续游园','primary')+act('map','三园舆图')+'</div>');return}
 if(near<0)return
 let s=stops[near]
 if(near!==step||free)return archive(s.plate??6)
 if(step===4&&!era||step!==4&&era){if(near===4){mode=1;pitch=.037;yaw=0}eraSet(!era);travelCard(era?'遗址 · 今朝':'乾隆 · 盛景',era?'石龛与残柱':'喷泉与楼阁',era?'1860 年后的变迁与今日遗址':'据清代铜版画与档案演绎');toast(era?'遗址示意 · 对照石龛与残柱':'已回到盛景复原');return}
 panel('read','第 '+pad(step+1)+' 章　/　'+s.name,s.title,`<p>${s.text}</p>${s.question?'<p class="desc">'+s.question+'</p><div class="row">'+s.options.map((o,i)=>act('answer'+i,o)).join('')+'</div><p id="clue" style="margin-top:14px"></p>':'<div class="row">'+act('complete',step===5?'补全画卷':'记录此景','primary')+act('tab'+(s.plate??6),'对照图录')+(step===4?act('tab7','查看遗址实景'):'')+'</div>'}`)
}
function releaseLamp(){
 let x=-38,z=37.5,found=false
 const sy=actor.root.rotation.y
 for(let dd=2;dd<=10;dd+=.5){
  const X=pos.x+Math.sin(sy)*dd,Z=pos.z-Math.cos(sy)*dd
  if(Z>36&&player.isWater(X,Z)){x=X;z=Z;found=true;break}
 }
 lotus.release(x,z)
 toast('荷灯漂向湖心')
}
function talk(d){
 activeNpc=d
 const done=!!metEnc[d.id]
 const body=`<p>${d.text}</p>${done?`<p class="small desc">${d.note}</p>`:`<p class="desc">${d.ask}</p>`}
 <div class="row">${!done&&d.cta?act('encAct',d.cta.label,'primary'):act('encDone',done?'合上':'记下见闻','primary')}${!done&&d.cta?act('encDone','先记下'):''}</div>`
 panel('enc','画中相遇　/　'+d.role,d.name,body)
}
function finishEnc(withAction){
 const d=activeNpc
 if(!d){close();return}
 const first=!metEnc[d.id]
 if(first){
  metEnc[d.id]=true
  try{localStorage.setItem('ymyEnc',JSON.stringify(metEnc))}catch{}
  npcLayer.setMet(d.id,true)
 }
 const cta=d.cta
 close()
 if(withAction&&cta){
  if(cta.act==='bow')player.playEmote('bow')
  else if(cta.act==='wave')player.playEmote('wave')
  else if(cta.act==='lamp')releaseLamp()
  setTimeout(()=>toast(cta.reply),250)
 }else if(first){
  toast(`收入游园见闻 ${metCount()}/${ENCOUNTERS.length}`)
 }
 if(metCount()===ENCOUNTERS.length)setTimeout(()=>toast('三段见闻已集齐，可在菜单“奇遇手札”回看'),2800)
 activeNpc=null
}
function handbook(){
 panel('encBook','画中奇遇　/　游园见闻',`奇遇手札 ${metCount()}/${ENCOUNTERS.length}`,
 `<div class="sites">${ENCOUNTERS.map((d,i)=>{
  const got=!!metEnc[d.id]
  return `<button data-action="${got?'encView'+i:'encLocked'}"><span>${got?'已收录 · '+d.role:'尚未收录'}</span>${got?d.name:'？？？'}</button>`
 }).join('')}</div>
 <p class="small desc">在谐奇趣翻读工匠手札，到黄花阵与灯儿道别，最后在渡口读航图、放荷灯。人物与对话均为虚构，形制参考清代图档与考古资料。</p>
 <div class="row">${act('close','继续游园','primary')}</div>`)
}
function showTask(){
 if(step===6)return menu()
 const s=stops[step]
 panel('task','主线　/　'+pad(step+1)+' · 06',s.title,`<p>${s.hint}。</p><p>${['走到两座八角楼之间，在喷泉南侧停下。','从南门进阵，沿环道向东或向西找缺口，再交替转向南北和东西。按 V 两次可俯瞰迷宫。','向西的主楼正门前有一对弧形台阶。找一找哪只生肖代表午时。','从海晏堂南侧道路向东走，到成对水塔之间向北转。','从喷泉向南走到石屏前，转身北望，按 Q 切换遗址。','从湖边码头向南走会自动登舟。向圆岛北面的牌楼前进，到岛上再读最后一页。'][step]}</p><div class="row">${act('resume','追踪主线','primary')}${act('map','查看地图')}${act('free','自由游园')}</div>`)
}
function finishRace(){
 racing=false;free=beforeRace;$('race').hidden=true;questUI()
}
function raceTime(){
 let done=distance(stops[1])<4.12
 $('race').textContent='莲灯竞走  '+elapsed.toFixed(1)+' 秒　×'
 if(done){
  let pb=!best||elapsed<best
  if(pb){best=elapsed;try{localStorage.setItem('ymybest',String(best))}catch{}}
  finishRace()
  panel('finished','黄花阵　/　莲灯竞走',pb?'新纪录':'到达八方亭','<p>本次用时 '+elapsed.toFixed(2)+' 秒　·　最快 '+best.toFixed(2)+' 秒</p><p>本次计时是游戏设计。清代中秋的黄花阵灯会以先到圆亭为胜。</p><div class="row">'+act('race','再来一次','primary')+act('close','结束竞走')+'</div>')
 }
}
function menu(){
 panel('menu','圆明三园　/　暂停','游园菜单',`<p>已完成 ${step} / 6 章　·　${era?'遗址示意':'盛景复原'}</p>
 <div class="row">${act('close','继续游戏','primary')}${act('help','操作指南')}${act('map','地图')}${act('archive','图录与史料')}${act('encBook','奇遇手札 '+metCount()+'/3')}${act('full','切换全屏')}${step===6||racing?'':free?act('resume','追踪主线'):act('free','自由游园')}${racing?act('endRace','结束竞走'):act('raceInfo','莲灯竞走')}${act('restart','重开主线')}${act('home','回到首页')}</div>`)
}
function paintMap(canvas,mini=false,region=0){
 plotMap(canvas,world.plan,pos,yaw,free?6:step,mini,region)
}
function showMap(region=0){
 panel('map','御园地理　/　景点索引','圆明三园舆图',mapBody(step,region),true)
 overlay.firstChild.classList.add('atlasPanel')
 paintMap($('map'),false,region)
}
let nearbyPark=null
function visit(index){
 if(racing)finishRace()
 let p=places[index];close()
 const [x,z,a]=arrival(p)
 pos.set(x,.09,z);mode=0;yaw=a;pitch=.052;radius=p.name==='正大光明'?8.2:7.3;actor.root.rotation.y=-yaw
 if(regionAt(pos.x,pos.z)<0||hit(pos.x,pos.z)){
  for(let t=0;t<25;t+=.25)if(regionAt(p.x,z-t)>=0&&!hit(p.x,z-t)){pos.z=z-t;break}
 }
 player.reset()
 toast(regions[p.region]+' · '+p.name)
}
function action(id){
 if(!id)return
 if(id==='inspect'){
  if(nearClock()){
   release();azimuth=.7;elevation=.12;magnification=1
   studyHead(study>=0?-1:world.hydraulics.hour.value<0?6:world.hydraulics.hour.value)
  }
  return
 }
 if(study>=0){
  if(id==='previousHead'||id==='nextHead'){studyHead((study+(id==='previousHead'?11:1))%12);return}
  if(!['watch','photo','light'].includes(id))studyHead(-1)
 }
 if(id.startsWith('zone'))return showMap(+id.slice(4))
 if(id.startsWith('place'))return visit(+id.slice(5))
 if(id.startsWith('tab'))return archive(+id.slice(3))
 if(id.startsWith('zoom')){
  let i=+id.slice(4);dialog='zoom'+i
  overlay.innerHTML=`<div class="bigimg"><img data-action="tab${i===6?7:i}" src="${imageURL(i)}" alt="点击返回图录"></div>${btn('tab'+(i===6?7:i),'返回图录','close','circle closeLarge')}`;return
 }
 if(id.startsWith('go')){setPos(+id.slice(2));toast('已抵达 · '+(+id.slice(2)===5?'湖岸码头':stops[+id.slice(2)].name));return}
 if(id.startsWith('encView')){talk(ENCOUNTERS[+id.slice(7)]);return}
 if(id==='encLocked'){toast('先在园中寻找对应的金色标记');return}
 if(id.startsWith('answer')){
  if(+id.slice(6)===stops[step].answer)complete();else $('clue').textContent=stops[step].clue
  return
 }
 switch(id){
  case 'raceInfo':panel('info','支线　/　黄花阵','莲灯竞走','<p>从南门出发，绕过四重阵墙，找到中央八方亭的莲花灯。按住 Shift 奔跑，按 V 两次俯瞰迷阵。打开地图传送会退出计时。</p><p class="small">'+(best?'个人最佳　'+best.toFixed(2)+' 秒':'首次完成后记录个人最佳时间')+'</p><div class="row">'+act('race','开始计时','primary')+act('menu','返回')+'</div>');break
  case 'race':if(racing)finishRace();setPos(1);beforeRace=free;racing=true;elapsed=0;free=true;$('race').hidden=false;$('quest').innerHTML='<small>支线　/　黄花阵</small><b>莲灯竞走</b><span>抵达中央八方亭</span>';break
  case 'endRace':finishRace();close();break
  case 'play':begin();break
  case 'help':guide();break
  case 'full':(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>toast('请使用浏览器的全屏功能'));break
  case 'next':case 'prev':hero=(hero+(id==='next'?1:3))%4;page();break
  case 'map':showMap();break
  case 'close':close();break
  case 'quest':racing?menu():showTask();break
  case 'menu':menu();break
  case 'archive':archive(playing?stops[near===-1?Math.min(step,5):near].plate??6:0);break
  case 'complete':complete();break
  case 'jump':player.jump();break
  case 'grab':player.grab();break
  case 'use':use();break
  case 'home':if(racing)finishRace();close();playing=false;home.hidden=false;hud.hidden=true;eraSet(false);night=false;world.light(false);page();break
  case 'free':case 'resume':free=id==='free';close();questUI();break
  case 'restart':panel('restart','主线进度','从第一章重新开始？','<p>本机保存的主线章节进度将重置。</p><div class="row">'+act('reset','确认重开','primary')+act('close','取消')+'</div>');break
  case 'reset':step=0;try{localStorage.removeItem('ymystory1')}catch{}eraSet(false);begin();break
  case 'era':if(near===4){mode=1;pitch=.037;yaw=0}eraSet(!era);travelCard(era?'遗址 · 今朝':'乾隆 · 盛景',era?'残柱与保护':'水法与楼阁','');toast(era?'遗址示意 · 历经焚毁、流失与保护':'盛景复原 · 据清代图档演绎');break
  case 'bow':player.playEmote('bow');break
  case 'sit':player.playEmote('sit');break
  case 'wave':player.playEmote('wave');break
  case 'encAct':finishEnc(true);break
  case 'encDone':finishEnc(false);break
  case 'encBook':handbook();break
  case 'watch':{
   if(!nearClock()){toast('请在盛景模式下前往海晏堂查看水钟');break}
   const h=(world.hydraulics.hour.value+2)%13-1
   world.hydraulics.setHour(h)
   if(study>=0&&h>=0)studyHead(h)
   const title=refreshClock()
   toast(h<0?'正午 · 十二兽首齐喷':title+'喷水')
   break
  }
  case 'light':world.light(night=!night);toast(night?'暮色':'晴昼');break
  case 'portrait':{
   if(mode===0&&radius<2.4){yaw=-actor.root.rotation.y;pitch=.18;radius=actor.boy?3.19:4.35;toast('回到跟随视角')}
   else{mode=0;yaw=(boating?0:Math.PI)-actor.root.rotation.y;pitch=.046;radius=actor.boy?.783:1.05;toast('人物特写 · 拖动旋转，按 O 返回')}
   break
  }
  case 'camera':if(radius<2.4){radius=4.35;yaw=-actor.root.rotation.y}mode=(mode+1)%3;toast(['跟随视角','第一人称','高空俯瞰'][mode]);break
  case 'photo':{
   let a=document.createElement('a');a.href=view.toDataURL('image/jpeg',.95);a.download='圆明园-'+Date.now()+'.jpg';a.click();toast('园景照片已生成');break
  }
 }
}
document.addEventListener('click',e=>{if(e.target===overlay)close();else action(e.target.closest('[data-action]')?.dataset.action)})
window.onkeydown=e=>{
 const k=e.code
 if(study>=0&&['Escape','ArrowLeft','ArrowRight'].includes(k)){if(!e.repeat)action(k==='Escape'?'inspect':k==='ArrowLeft'?'previousHead':'nextHead');return}
 if(k==='Escape'&&!e.repeat){if(dialog.startsWith('zoom'))archive(dialog==='zoom6'?7:+dialog.slice(4));else if(dialog)close();else if(playing)menu();return}
 if(dialog){if(!e.repeat&&((dialog==='map'&&k==='KeyM')||(dialog==='archive'&&k==='KeyJ')))close();return}
 if(!playing){if(k==='ArrowRight'||k==='ArrowLeft')action(k==='ArrowLeft'?'prev':'next');return}
 if(k==='Space')e.preventDefault()
 keys.add(k)
 if(e.repeat)return
 action(({Space:'jump',KeyF:'grab',KeyE:'use',KeyQ:'era',KeyM:'map',KeyJ:'archive',KeyT:'light',KeyV:'camera',KeyI:'inspect',KeyY:'watch',KeyO:'portrait',KeyP:'photo',KeyH:'help',KeyB:'bow',KeyX:'sit',KeyN:'wave'})[k])
}
window.onkeyup=e=>keys.delete(e.code)
window.onblur=release
view.onpointerdown=e=>{drag=[e.clientX,e.clientY,e.pointerId];view.setPointerCapture(e.pointerId)}
view.onpointermove=e=>{
 if(!drag||e.pointerId!==drag[2]||!playing||dialog)return
 if(study>=0){azimuth=clamp(azimuth+(e.clientX-drag[0])*.007,-1.47,1.47);elevation=clamp(elevation+(e.clientY-drag[1])*.006,-.4,.93);drag=[e.clientX,e.clientY,e.pointerId];return}
 yaw+=(e.clientX-drag[0])*.005;pitch=clamp(pitch+(e.clientY-drag[1])*.004,-.55,1.12)
 drag=[e.clientX,e.clientY,e.pointerId]
}
view.onlostpointercapture=()=>drag=null
view.onwheel=e=>{if(study>=0){magnification=clamp(magnification+e.deltaY*.00087,.59,1.37);return}if(!playing||dialog||mode!==0)return;radius=clamp(radius+e.deltaY*(radius<2.4?.0017:.005),.48,11)}
const joystick=$('pad')
joystick.onpointerdown=e=>{joystick.setPointerCapture(e.pointerId);joystick.onpointermove(e)}
joystick.onpointermove=e=>{
 if(!joystick.hasPointerCapture(e.pointerId))return
 let r=joystick.getBoundingClientRect(),x=e.clientX-r.left-58,z=e.clientY-r.top-58,n=Math.max(38,Math.hypot(x,z))
 stick=[x/n,-z/n];joystick.firstChild.style.transform='translate('+stick[0]*38+'px,'+-stick[1]*38+'px)'
}
joystick.onlostpointercapture=()=>{stick=[0,0];joystick.firstChild.style.transform=''}
const hit=world.ground.hit
const distance=s=>Math.hypot(s.pos[0]-pos.x,s.pos[1]-pos.z)
const held=k=>keys.has(k)?1:0
let lastMap=-10
function walk(dt){
 yaw+=dt*1.78*(held('ArrowRight')-held('ArrowLeft'))
 pitch=clamp(pitch+dt*(held('ArrowDown')-held('ArrowUp')),-.55,1.12)
 let u=held('KeyD')-held('KeyA')+stick[0],v=held('KeyW')-held('KeyS')+stick[1],mag=Math.hypot(u,v)
 if(study>=0&&(mag>0||!nearClock()))studyHead(-1)
 let speed=(boating?(keys.has('ShiftLeft')||keys.has('ShiftRight')?3.9:2.35):keys.has('ShiftLeft')||keys.has('ShiftRight')||Math.hypot(...stick)>.91?7.2:3.78)*Math.min(1,mag)
 if(speed>0){
  player.cancelEmote()
  let x=(Math.cos(yaw)*u+Math.sin(yaw)*v)/mag,z=(Math.sin(yaw)*u-Math.cos(yaw)*v)/mag
  let angle=Math.atan2(-x,-z)-actor.root.rotation.y
  actor.root.rotation.y+=Math.atan2(Math.sin(angle),Math.cos(angle))*Math.min(1,dt*(boating?4.6:14))
  let n=Math.max(1,Math.ceil(dt*speed/.19))
  for(let i=0;i<n;i++){
   let X=clamp(pos.x+x*dt*speed/n,-881,223),Z=clamp(pos.z+z*dt*speed/n,-115,685)
   if(player.canMove(X,pos.z))pos.x=X
   if(player.canMove(pos.x,Z))pos.z=Z
  }
 }
 boating=player.update(dt,speed,time)
 lotus.update(dt,time)
 npcLayer.tick(dt,time,pos)
 let grab=$('grab')
 grab.hidden=!player.prompt
 if(grab.dataset.txt!==player.prompt){grab.dataset.txt=player.prompt;grab.innerHTML='<kbd>F</kbd> '+player.prompt}
 world.hydraulics.stroke(actor.boat,actor.rowing,time,dt)
 actor.root.visible=mode!==1
 const portrait=mode===0?clamp((2.4-radius)/1.6,0,1):0
 const focus=pos.clone();focus.y=player.cameraHeight+(actor.boy?(mode===1?1.11:1.04+.057*portrait):(mode===1?1.58:1.37+.16*portrait))
 if(boating)focus.y-=actor.boy?.245:.346
 let r=mode===2?43:mode===1?0:boating&&radius>=2.4?radius+.86:radius
 let a=mode===2?1.33:pitch+(boating&&!mode&&radius>=2.4?.149:0)
 const forward=new T.Vector3(Math.sin(yaw)*Math.cos(a),-Math.sin(a),-Math.cos(yaw)*Math.cos(a))
 if(!mode){
  for(let j=.2;j<r;j+=.2)if(hit(focus.x-j*forward.x,focus.z-j*forward.z,.08,focus.y-j*forward.y)||world.ground.floor(focus.x-j*forward.x,focus.z-j*forward.z)>focus.y-j*forward.y-.21){r=j-.12;break}
  if(r<Math.min(1.1,radius*.8))actor.root.visible=false
 }
 camera.position.copy(focus).addScaledVector(forward,-r)
 camera.position.y=Math.max(camera.position.y,.55)
 camera.lookAt(focus.addScaledVector(forward,mode===1?10:1.7))
 let fov=mode===1?73:mode===2?56:61-25*portrait
 if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix()}
 camera.updateMatrixWorld()
 if(study>=0)lens()
 updateHeroLights()
 if(lastMap+.08<time||!dt){paintMap($('radar'),true);lastMap=time}
 near=stops.findIndex((s,i)=>distance(s)<(i===1?4.12:(i===0||i===2)?4.75:3.35))
 let active=near===step&&!free
  nearbyPark=null
 let closest=30
 for(let p of places){let dist=Math.hypot(p.x-pos.x,p.z-pos.z);if(dist<closest){nearbyPark=p;closest=dist}}
 let locale=regions[regionAt(pos.x,pos.z)]||'御园'
 if(nearbyPark)locale+=' · '+nearbyPark.name
 if($('locale').textContent!==locale)$('locale').textContent=locale
 refreshClock()
 const npcHit=npcLayer.nearest(pos)
 nearNpc=near<0?npcHit:null
 $('use').hidden=near<0&&!nearbyPark&&!nearNpc
 if(near<0&&nearNpc){
  let prompt='<kbd>E</kbd>'+(nearNpc.d.id==='maid'?'交谈':'读手札')+' · '+nearNpc.d.name
  if($('use').innerHTML!==prompt)$('use').innerHTML=prompt
 }else if(near<0&&nearbyPark){
  let prompt='<kbd>E</kbd>了解 · '+nearbyPark.name
  if($('use').innerHTML!==prompt)$('use').innerHTML=prompt
 }
 if(near>=0){
  let verb=active?(step===4&&!era?'切换遗址':step!==4&&era?'切回盛景':'记录'):'查看'
  let html='<kbd>E</kbd>'+verb+' · '+stops[near].name
  if($('use').innerHTML!==html)$('use').innerHTML=html
 }
 let target=$('target'),s=stops[step]
 target.hidden=free||!s||active
 if(target.hidden)return
 let [x,z]=s.pos,dist=distance(s)
 let a1=Math.atan2(x-pos.x,pos.z-z)-yaw,angle=Math.atan2(Math.sin(a1),Math.cos(a1))
 let projected=new T.Vector3(x,2.48+.23*Math.sin(time*2.5),z).project(camera)
 let X=(.5+projected.x/2)*innerWidth,Y=(.5-projected.y/2)*innerHeight
 let off=projected.z>1||X<77||X>innerWidth-77
 if(off){X=angle<0?82:innerWidth-82;Y=innerHeight*.55}
 target.style.left=X+'px';target.style.top=clamp(Y,147,innerHeight-92)+'px'
 let text=(off&&angle<0?'← ':'')+s.name+' · '+Math.round(dist)+' m'+(off&&angle>=0?' →':'')
 if(target.firstChild.textContent!==text)target.firstChild.textContent=text
}
function renderView(){
 updateShadow(player.held)
 const p=camera.position
 const distance=actor.root.visible?Math.hypot(p.x-pos.x,p.y-pos.y-(actor.boy?1.1:1.54),p.z-pos.z):Infinity
 draw(study>=0?camera.position.distanceTo(world.hydraulics.outlets[study])+.44:distance<2.48?distance:0)
}
let last=performance.now()
function animate(now){
 requestAnimationFrame(animate)
 // The first RAF timestamp can precede the synchronous WebGL setup.
 const dt=clamp((now-last)/1000,0,.09)
 last=Math.max(last,now)
 if(document.hidden||dialog||window.testWorld?.paused)return
 time+=dt
 if(!playing){actor.cast.visible=actor.root.visible=actor.boat.visible=false;display(time)}
 else {walk(dt);if(racing){elapsed+=dt;raceTime()}}
 populateTick(dt,time,playing?pos:camera.position,era)
 world.tick(time,camera);renderView()
}
// Gallery links open free exploration without changing the story save.
function openPreview(query){
 const name=query.get('scene')
 if(!name)return
 const storySite=stops.findIndex(s=>s.name===name)
 const parkSite=places.findIndex(p=>p.name===name)
 if(storySite<0&&parkSite<0)return
 begin(true)
 if(storySite>=0)setPos(storySite)
 else visit(parkSite)
 if(query.get('era')==='ruins')eraSet(true)
 if(nearClock()&&query.has('head')){
  const name=query.get('head'),index='鼠牛虎兔龙蛇马羊猴鸡狗猪'.indexOf(name)
  if(index>=0&&name.length===1)studyHead(index)
 }
 if(query.get('time')==='dusk')action('light')
}
// TextureLoader decodes the embedded JPEGs asynchronously, including offline.
T.DefaultLoadingManager.onLoad=()=>{
 T.DefaultLoadingManager.onLoad=undefined
 openPreview(new URLSearchParams(location.search))
 last=performance.now();animate(last);$('loading').hidden=true
 setupDiagnostics()
}
function setupDiagnostics(){
window.testWorld={get state(){return {...player.debug,step,near,dialog,era,boating,pos:pos.toArray(),hero,mode,blocked:hit(pos.x,pos.z),region:regionAt(pos.x,pos.z),locale:nearbyPark?.name,npc:nearNpc?.d.id??null}},get maze(){return world.maze},walk,
  teleport(x,z,face){pos.set(x,player.surface(x,z),z);if(face!==undefined)yaw=face;player.reset();walk(0)}}
if(location.search.includes('audit'))Object.assign(window.testWorld,{
 world,actor,player,places,stops,scene,camera,renderer,eraSet,visit,setPos,crowd:populateTick,
 stand(x,z,a=0){keys.clear();pos.set(x,0,z);yaw=a;actor.root.rotation.y=-a;player.reset();walk(0)},
 advance(dt){time+=dt;walk(dt);populateTick(dt,time,pos,era)},
 frame(){world.tick(time,camera);renderView()},
 view(x,y,z,X,Y,Z,f=57,self=false){
  actor.cast.visible=self&&actor.cast.visible;actor.root.visible=self
  camera.fov=f;camera.position.set(x,y,z);camera.lookAt(X,Y,Z);camera.updateProjectionMatrix();camera.updateMatrixWorld()
  this.frame()
 }
})
}
