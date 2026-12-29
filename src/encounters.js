import * as T from 'three'
import {traveller, GIRL_MODEL_URL, MAN_MODEL_URL} from './actor.js'

// 虚构的“画中人”奇遇。位置均避开六章自动走查路径的中轴，且不写碰撞体。
export const ENCOUNTERS=[
 {
  id:'craftsman', name:'陆师傅', role:'样式房老工匠', x:-83.2, z:12.6, yaw:2.1, color:0x8a5a34,
  text:'“您是从画外来的吧？”老人拍了拍谐奇趣的白石栏杆，“这楼左右伸出弯廊，各接一座八角亭，三面围合，才把中央的喷泉让出来。西式柱廊上头，盖的仍是中式灰瓦屋顶——这便是乾隆年间的西洋楼。”',
  ask:'他拱手笑道：“游园先学礼。可愿随我拱手一揖，敬这一池水声？”',
  cta:{label:'当面作揖',act:'bow',reply:'老人含笑回礼：“有礼，有礼。这卷谐奇趣的图，您算读进门道了。”'},
  note:'谐奇趣以弯廊连接两座八角亭，围合中央喷泉；西式柱廊之上覆中式屋顶，是中西合璧的水法殿宇。'
 },
 {
  id:'maid', name:'灯儿', role:'黄花阵宫女', x:-99.4, z:-29.6, yaw:-1.2, color:0x9c5a63,
  text:'“中秋夜的黄花阵最热闹！”宫女提着并不存在的莲花灯，“我们从四门进去，谁先摸到中央圆亭，谁就赢。阵墙只有一人多高，看得见亭顶，却看不清脚下的路——越急越绕不出去。”',
  ask:'她眨眨眼：“对了，海晏堂的兽首里，‘午’对应的正是马。您可别记错了时辰。”',
  cta:{label:'挥手道别',act:'wave',reply:'“顺着水声往东，就是海晏堂。祝您一眼认出那匹午马！”'},
  note:'黄花阵又称万花阵，是仿欧式迷宫的矮墙花园；中秋夜曾有宫女持莲花灯竞速至中央圆亭。'
 },
 {
  id:'boatman', name:'德顺', role:'湖岸守船内侍', x:-31.6, z:34.2, yaw:-2.4, color:0x46587a,
  text:'“客官要去海岳开襟？这一带水面阔，登舟后一直向北，望见圆岛上的方阁与牌楼，便是了。”他把缆绳往桩上一绕，“旧年这岛四面临水，圆台居中，四方都有码头牌坊。”',
  ask:'“上船前，不妨放一盏荷灯。”他递来一盏粉莲灯，“顺着水漂，也算替这卷画留个念想。”',
  cta:{label:'放一盏荷灯',act:'lamp',reply:'荷灯入水，随波向北漂去。“走吧，湖上的晚霞不等人。”'},
  note:'海岳开襟是长春园中的湖心圆岛，圆台之上居中建阁，四方设码头与牌楼；今存岸石与台基可辨旧界。'
 }
]

export function createEncounters(scene,surface){
 const layer=new T.Group();scene.add(layer)
 const markerGeo=new T.OctahedronGeometry(.17)
 const markerMat=new T.MeshBasicMaterial({color:0xffd98a})
 const ringGeo=new T.RingGeometry(.52,.66,36)
 const ringMat=new T.MeshBasicMaterial({color:0xf2d394,transparent:true,opacity:.72,side:T.DoubleSide,depthWrite:false})
 const list=ENCOUNTERS.map((d,i)=>{
  const modelURL=d.id==='maid'?GIRL_MODEL_URL:MAN_MODEL_URL
  const npc=traveller(scene,false,d.color,modelURL)
  scene.remove(npc.boat)
  const y=surface?surface(d.x,d.z):0
  npc.root.position.set(d.x,y,d.z)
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
    npc.step(dt,0,t,null)
    mark.rotation.y=t*1.6
    mark.position.y=2.22+Math.sin(t*2.1+i)*.09
    ring.material.opacity=.5+.28*Math.sin(t*2.4+i)
    const dist=Math.hypot(pos.x-d.x,pos.z-d.z)
    if(dist<7.5){
     const target=Math.atan2(-(pos.x-d.x),-(pos.z-d.z))
     npc.root.rotation.y=angleLerp(npc.root.rotation.y,target,Math.min(1,dt*5))
    }
   }
  },
  nearest(pos){
   let best=3.0,hit=null
   for(const e of list){
    const dist=Math.hypot(pos.x-e.d.x,pos.z-e.d.z)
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
