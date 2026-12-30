import * as T from 'three'
import {bridgeY,regionAt,places} from './park.js'
import {stops} from './story.js'

export function arrival(p){
 if(p.type==='lotus')return [-453,337,0]
 let d=p.name==='大宫门'?11:p.name==='正大光明'?14:p.type==='fairy'?28:
  ['wind','cross'].includes(p.type)?21:18
 return [p.x,p.z+d,0]
}

function handLantern(){
 const group=new T.Group()
 const bronze=new T.MeshStandardMaterial({color:0x713d1e,metalness:.31})
 const gold=new T.MeshStandardMaterial({color:0xf4be63,metalness:.32})
 const paper=document.createElement('canvas');paper.width=paper.height=384
 const pen=paper.getContext('2d'),glow=pen.createLinearGradient(0,0,0,384)
 for(const [at,c] of [[0,'#6d2010'],[.21,'#ec5722'],[.5,'#ffb24e'],[.84,'#da4518'],[1,'#872510']])glow.addColorStop(at,c)
 pen.fillStyle=glow;pen.fillRect(0,0,384,384)
 for(let j=0;j<384;j+=5){
  pen.fillStyle='#6f1e1242';pen.fillRect(0,j,384,1)
  pen.fillStyle='#fff6c71c';pen.fillRect(j,0,1,384)
 }
 const tex=new T.CanvasTexture(paper);tex.colorSpace=T.SRGBColorSpace
 const silk=new T.MeshStandardMaterial({map:tex,emissiveMap:tex,emissive:0xffbe77,emissiveIntensity:.63,roughness:.75})
 const light=new T.MeshBasicMaterial({color:0xffdf95})
 function shape(geo,mat,y){
  let o=new T.Mesh(geo,mat);o.position.y=y;group.add(o);return o
 }
 const disk=(r,h,y,m)=>shape(new T.CylinderGeometry(r,r,h,32),m,y)
 let handle=shape(new T.TorusGeometry(.118,.012,8,40),bronze,-.113)
 handle.rotation.y=Math.PI/2
 shape(new T.LatheGeometry([[.103,-.24],[.14,-.26],[.19,-.325],[.207,-.422],[.19,-.51],[.14,-.59],[.103,-.61]].map(([r,y])=>new T.Vector2(r,y)),48),silk,0).material.side=T.DoubleSide
 for(let j=0;j<12;j++){
  const a=j*Math.PI/6
  const curve=new T.CatmullRomCurve3([[.113,-.24],[.191,-.325],[.209,-.422],[.191,-.51],[.113,-.604]].map(([r,y])=>new T.Vector3(r*Math.cos(a),y,r*Math.sin(a))))
  shape(new T.TubeGeometry(curve,12,.005,5),gold,0)
  let bead=shape(new T.OctahedronGeometry(.027),light,-.423)
  bead.scale.y=1.92;bead.position.x=.208*Math.cos(a);bead.position.z=.208*Math.sin(a)
 }
 for(const y of [-.235,-.611]){
  disk(.134,.045,y,bronze);disk(.139,.012,y,gold)
 }
 disk(.074,.107,-.651,gold);disk(.092,.041,-.697,bronze)
 return group
}

export function motion(scene,world,actor,toast){
 const {floor,hit}=world.ground,pos=actor.root.position
 const deck=(x,z)=>Math.abs(x+38)<2.67&&z<36&&z>29.82
 function water(x,z){return !floor(x,z)&&!bridgeY(x,z)&&!deck(x,z)&&world.plan.wet(x,z)}
 function surface(x,z){
  const base=deck(x,z)?.144:Math.hypot(x+38,z-97)<31?.097:.044
  return Math.max(floor(x,z)+.008,bridgeY(x,z),base)
 }
 const lamps=[],model=handLantern()
 const size=actor.boy?.71:1,handleHeight=.717*size
 model.scale.setScalar(size)
 const glow=new T.PointLight(0xff9847,0,4.8,1.7)
 scene.add(glow)
 for(const [x,z,yaw] of [...stops.map(s=>s.spawn),...places.map(arrival)]){
  let lamp=model.clone();lamp.visible=false
  outer:for(let r of [1.43,2.4,3.5,5,8,10,13,15,19])for(let i=0;i<20;i++){
   const a=yaw+1.14+i*.314159
   const X=x+Math.sin(a)*r,Z=z-Math.cos(a)*r
   if(!water(X,Z)&&!hit(X,Z,.36)&&regionAt(X,Z)>=0){
    lamp.position.set(X,surface(X,Z)+handleHeight,Z)
    break outer
   }
  }
  lamp.home=lamp.position.clone()
  scene.add(lamp);lamps.push(lamp)
 }
 let velocity=0,air=false,groundedAt=0,land=0,grip=0,gesture=0,carried=null,nearest=null,boat=false
 let emote=null
 let origin=new T.Vector3(),hand=new T.Vector3(),transition=0,releasing=null
 function reset(){
  velocity=land=gesture=grip=transition=0;air=false;carried=releasing=null;emote=null
  for(const l of lamps){l.position.copy(l.home);l.position.y=surface(l.position.x,l.position.z)+handleHeight;l.rotation.set(0,0,0)}
  groundedAt=pos.y=surface(pos.x,pos.z);boat=water(pos.x,pos.z)
  nearest=null;glow.intensity=0
 }
 function jump(){
  if(air||boat)return
  velocity=5.32;air=true;land=0;emote=null
 }
 // 礼仪与休憩动作：bow 作揖、wave 招手为定时动作，sit 保持到移动或再次触发。
 function playEmote(name){
  if(air||boat)return false
  if(name==='sit'){
   emote=emote&&emote.name==='sit'?null:{name:'sit',t:0,k:0}
   return true
  }
  if(!['bow','wave'].includes(name))return false
  emote={name,t:0,dur:name==='bow'?1.7:2.1}
  return true
 }
 function cancelEmote(){emote=null}
 function grab(){
  if(boat||air||transition>0)return
  if(carried){
   const a=actor.root.rotation.y
   for(const side of [.37,0,-.37,.96,-.96,1.68,-1.68,Math.PI]){
    const X=pos.x+Math.sin(side-a)*.82,Z=pos.z-Math.cos(side-a)*.82
    if(regionAt(X,Z)<0||hit(X,Z,.24)||water(X,Z)||Math.abs(surface(X,Z)-pos.y)>.32)continue
    releasing=carried;carried=null
    origin.copy(releasing.position);releasing.to=new T.Vector3(X,surface(X,Z)+handleHeight,Z)
    transition=1;return
   }
   toast('请到平坦处放下提灯')
  }else if(nearest){
   carried=nearest;nearest=null
   const dx=carried.position.x-pos.x,dz=carried.position.z-pos.z
   actor.root.rotation.y=Math.atan2(-dx,-dz)+.51
   origin.copy(carried.position);transition=1
  }else{
   gesture=.66;toast('靠近橙色提灯，按 F 抓取')
  }
 }
 function canMove(x,z){
  if(regionAt(x,z)<0||hit(x,z))return false
  if(boat||water(x,z))return true
  const dy=surface(x,z)-(air?pos.y:surface(pos.x,pos.z))
  return dy<=(air?.075:.315)&&(air||dy>=-.39)
 }
 function update(dt,speed,t){
  let h=surface(pos.x,pos.z)
  if(air){
   pos.y+=velocity*dt-7.8*dt*dt;velocity-=15.6*dt
   if(pos.y<=h&&velocity<=0){air=false;land=.19;velocity=0}
  }
  boat=!air&&water(pos.x,pos.z)
  if(!air)pos.y=boat?-.34+Math.sin(t*2.7)*.036:h
  land=Math.max(0,land-dt)
  // Smooth the camera only. Shoe soles remain planted on the current tread.
  groundedAt+=(pos.y-groundedAt)*(1-Math.exp(-dt*18))
  if(!dt||Math.abs(pos.y-groundedAt)>1.3)groundedAt=pos.y
  transition=Math.max(0,transition-dt*2.9)
  gesture=Math.max(0,gesture-dt)
  if((air||boat)&&emote)emote=null
  let emoteState=null
  if(emote){
   emote.t+=dt
   if(emote.name==='sit'){
    emote.k=Math.min(1,(emote.k||0)+dt*4)
    emoteState={name:'sit',k:emote.k}
   }else{
    const p=Math.min(1,emote.t/emote.dur),k=Math.sin(Math.PI*p)
    emoteState={name:emote.name,k}
    if(p>=1)emote=null
   }
  }
  const reach=carried?1:gesture>0?Math.sin(gesture*Math.PI/.66):0
  grip+=T.MathUtils.clamp(reach-grip,-dt*4.4,dt*4.4)
  actor.step(dt,boat?0:speed,t,{boat,rowSpeed:speed,grip:boat?0:grip,air,velocity,h:boat?pos.y:h,land,foot:surface,emote:emoteState})
  nearest=null
  let best=1.87
  for(const l of lamps){
   if(l===carried||l===releasing)continue
   const d=Math.hypot(pos.x-l.position.x,pos.z-l.position.z)
   l.visible=d<48
   if(d<best&&Math.abs(l.position.y-handleHeight-pos.y)<.54&&!boat&&!air){nearest=l;best=d}
  }
  const smooth=transition*transition*(3-2*transition)
  if(carried){
   if(boat){hand.set(0,.386+handleHeight,-1.68);actor.boat.localToWorld(hand)}
   else actor.hand.getWorldPosition(hand)
   carried.position.copy(hand).lerp(origin,smooth)
   carried.rotation.set(boat?.013*Math.sin(t*2):.12*Math.sin(t*6)*Math.min(1,speed/3),actor.root.rotation.y,.08*Math.sin(t*3.7))
  }
  if(releasing){
   releasing.position.copy(releasing.to).lerp(origin,smooth)
   releasing.rotation.z*=smooth;releasing.rotation.x*=smooth
   if(!transition)releasing=null
  }
  const light=carried||releasing||nearest
  glow.intensity=light?1.45:0
  if(light){glow.position.copy(light.position);glow.position.y-=.42*size}
  return boat
 }
 return {update,canMove,reset,jump,grab,playEmote,cancelEmote,surface,isWater:water,lamps,get held(){return carried},
  get cameraHeight(){return groundedAt},
  get prompt(){return air||boat||transition?'':carried?'放下提灯':nearest?'抓起提灯':''},
  get debug(){return {air,grip,velocity,carried:!!carried,emote:emote?.name||null,lamp:(carried||nearest)?.position.toArray(),hand:actor.hand.getWorldPosition(hand).toArray(),surface:surface(pos.x,pos.z)}}}
}
