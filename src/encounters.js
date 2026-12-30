import * as T from 'three'
import {traveller} from './actor.js'

// 虚构的“画中人”奇遇。位置均避开六章自动走查路径的中轴，且不写碰撞体。
export const ENCOUNTERS=[
 {
  id:'craftsman', name:'工匠手札', role:'谐奇趣 · 弧廊', x:-83.2, z:12.6, yaw:2.1, color:0x8a5a34,
  text:'木案上摊着一页工匠的手札。“从池边向两头望，弧廊尽头各立一座八角楼。人在池边走，楼、廊与水面也跟着移换。”',
  ask:'你合上手札，听见水珠落进石池。向这座园子的匠人行个礼吧。',
  cta:{label:'拱手作揖',act:'bow',reply:'向营造这座园子的匠人致意。'},
  note:'谐奇趣以弯廊连接两座八角亭，围合中央喷泉；西式柱廊之上覆中式屋顶，是中西合璧的水法殿宇。'
 },
 {
  id:'maid', name:'灯儿', role:'黄花阵宫女', x:-99.4, z:-29.6, yaw:-1.2, color:0x9c5a63,
  text:'“中秋夜的黄花阵最热闹！”宫女向南门一指，“我们从四门进去，谁先摸到中央圆亭，谁就赢。阵墙约有一米二高，看得见亭顶，却看不清脚下的路——越急越绕不出去。”',
  ask:'她眨眨眼：“对了，海晏堂的兽首里，‘午’对应的正是马。您可别记错了时辰。”',
  cta:{label:'挥手道别',act:'wave',reply:'“顺着水声往东，就是海晏堂。祝您一眼认出那匹午马！”'},
  note:'黄花阵又称万花阵，是仿欧式迷宫的矮墙花园；中秋夜曾有宫女持莲花灯竞速至中央圆亭。'
 },
 {
  id:'boatman', name:'渡口手札', role:'长春园 · 北岸', x:-31.6, z:34.2, yaw:-2.4, color:0x46587a,
  text:'岸边留着一张航图。“从北岸码头登舟，向南行，越过荷塘，便是海岳开襟。岛上圆台居中，四方各有码头、牌楼。”',
  ask:'案头有一盏纸莲花，上船前把它放到水面吧。',
  cta:{label:'放一盏荷灯',act:'lamp',reply:'一盏荷灯向南漂进荷塘。'},
  note:'海岳开襟是长春园中的湖心圆岛，圆台之上居中建阁，四方设码头与牌楼；今存岸石与台基可辨旧界。'
 }
]

// Two readable scrolls replace the low-detail human meshes without invalidating saved entries.
function readingDesk(scene){
 const root=new T.Group()
 const wood=new T.MeshStandardMaterial({color:0x592f20,roughness:.61})
 const gold=new T.MeshStandardMaterial({color:0xd8a65c,metalness:.4})
 const paper=new T.MeshStandardMaterial({color:0xf4dda7})
 function put(geometry,material,x,y,z){
  const m=new T.Mesh(geometry,material)
  m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;root.add(m);return m
 }
 function box(x,y,z,w,h,d,m=wood){return put(new T.BoxGeometry(w,h,d),m,x,y,z)}
 for(const s of [-1,1]){
  for(const k of [-1,1]){
   box(.393*s,.36,.205*k,.055,.719,.055)
   box(.393*s,.082,.205*k,.066,.028,.067,gold)
   box(.393*s,.624,.205*k,.072,.036,.07,gold)
  }
  box(0,.663,.203*s,.81,.056,.042)
  box(s*.394,.266,0,.033,.042,.4)
  box(0,.73,.274*s,.956,.01,.004,gold)
 }
 box(0,.723,0,.954,.06,.546)
 box(0,.76,0,.65,.012,.37,paper)
 for(const s of [-1,1]){
  put(new T.CylinderGeometry(.04,.04,.414,24),paper,.33*s,.792,0).rotation.x=Math.PI/2
  put(new T.CylinderGeometry(.019,.019,.486,20),gold,.33*s,.792,0).rotation.x=Math.PI/2
 }
 for(let j=-5;j<=5;j++)for(let i=0;i<6;i++)box(.048*j,.768,i*.039-.11,.019+.009*Math.sin(i+j),.003,.019)
 box(.229,.769,.118,.072,.005,.06,new T.MeshStandardMaterial({color:0x992617}))
 scene.add(root)
 return {root}
}
export function createEncounters(scene,surface){
 const layer=new T.Group();scene.add(layer)
 const markerGeo=new T.OctahedronGeometry(.17)
 const markerMat=new T.MeshBasicMaterial({color:0xffd98a})
 const ringGeo=new T.RingGeometry(.52,.66,36)
 const ringMat=new T.MeshBasicMaterial({color:0xf2d394,transparent:true,opacity:.72,side:T.DoubleSide,depthWrite:false})
 const list=ENCOUNTERS.map((d,i)=>{
  const npc=d.id==='maid'?traveller(scene,false,d.color):readingDesk(scene)
  if(npc.boat)scene.remove(npc.boat)
  const y=surface?surface(d.x,d.z):0
  npc.root.position.set(d.x,y,d.z)
  if(!npc.step)npc.root.position.x+=1.09
  npc.root.rotation.y=d.yaw
  npc.root.scale.setScalar(.96+(i%3)*.03)
  const mark=new T.Mesh(markerGeo,markerMat)
  mark.position.y=2.22;npc.root.add(mark)
  const ring=new T.Mesh(ringGeo,ringMat)
  ring.rotation.x=-Math.PI/2;ring.position.y=.035;npc.root.add(ring)
  return {d,npc,mark,ring}
 })
 function angleLerp(a,b,t){
  let d=(b-a)%(Math.PI*2)
  if(d>Math.PI)d-=Math.PI*2
  if(d<-Math.PI)d+=Math.PI*2
  return a+d*t
 }
 return {
  tick(dt,t,pos){
   for(let i=0;i<list.length;i++){
    const e=list[i],{npc,d,mark,ring}=e
    npc.step?.(dt,0,t,null)
    mark.rotation.y=t*1.6
    mark.position.y=(npc.step?2.05:1.18)+Math.sin(t*2.1+i)*.09
    ring.material.opacity=.5+.28*Math.sin(t*2.4+i)
    const dist=Math.hypot(pos.x-d.x,pos.z-d.z)
    if(npc.step&&dist<7.5){
     const target=Math.atan2(-(pos.x-d.x),-(pos.z-d.z))
     npc.root.rotation.y=angleLerp(npc.root.rotation.y,target,Math.min(1,dt*5))
    }
   }
  },
  nearest(pos){
   let best=3.0,hit=null
   for(const e of list){
    const dist=Math.hypot(pos.x-e.npc.root.position.x,pos.z-e.npc.root.position.z)
    if(dist<best){best=dist;hit=e}
   }
   return hit
  },
  setMet(id,met){
   const e=list.find(q=>q.d.id===id)
   if(e){e.mark.visible=!met;e.ring.visible=!met}
  }
 }
}
