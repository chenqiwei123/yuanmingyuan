import {skiff} from './details.js'
import {dress} from './wardrobe.js'
import * as T from 'three'
export function traveller(scene,hero=true,tone){
 const root=new T.Group(),boat=new T.Group(),body=new T.Group(),legs=[],arms=[]
 scene.add(root,boat);root.add(body)
 for(let k of [-1,1]){
  const leg=new T.Group(),arm=new T.Group()
  leg.position.set(k*.086,.77,0);arm.position.set(k*.178,1.322,0);arm.rotation.z=k*.078
  body.add(leg,arm);legs.push(leg);arms.push(arm)
 }
 const mask=document.createElement('canvas');mask.width=mask.height=128
 const ctx=mask.getContext('2d'),falloff=ctx.createRadialGradient(64,64,0,64,64,64)
 falloff.addColorStop(0,'#000000');falloff.addColorStop(.42,'#000000a1');falloff.addColorStop(1,'#00000000')
 ctx.fillStyle=falloff;ctx.fillRect(0,0,128,128)
 const shade=new T.Mesh(new T.PlaneGeometry(1.34,1.34),new T.MeshBasicMaterial({map:new T.CanvasTexture(mask),transparent:true,opacity:.65,depthWrite:false}))
 shade.rotation.x=-Math.PI/2;shade.position.y=.015;shade.scale.y=.67;root.add(shade)
 if(hero)skiff(boat)
 boat.visible=false
 // The garden's static shadow atlas is cached. Keep a soft moving footprint
 // on flat paths without re-rendering every building whenever a joint moves.
 const cast=shade.clone()
 if(hero){
  const shape=document.createElement('canvas');shape.width=128;shape.height=256
  const pen=shape.getContext('2d')
  pen.filter='blur(6px)';pen.fillStyle='#131921'
  pen.beginPath();pen.moveTo(21,24);pen.lineTo(111,24);pen.lineTo(85,146);pen.lineTo(91,191);pen.lineTo(38,191);pen.lineTo(42,147);pen.closePath();pen.fill()
  pen.beginPath();pen.ellipse(64,209,18,22,0,0,Math.PI*2);pen.fill()
  cast.geometry=new T.PlaneGeometry(1.02,2.11)
  cast.material=new T.MeshBasicMaterial({map:new T.CanvasTexture(shape),depthWrite:false,transparent:true,opacity:.28})
  scene.add(cast);cast.visible=false
 }
 let phase=0;const drape=dress(body,arms,legs,hero,tone)
 const hand=new T.Object3D();hand.position.set(.032,-.619,-.015);arms[1].add(hand)
 let fingers,rest
 if(hero){
  const sleeve=arms[1].children[0]
  sleeve.geometry=sleeve.geometry.clone()
  fingers=sleeve.geometry.attributes.position;rest=fingers.array.slice()
 }
 let airPose=0,previousGrip=-1
 const sole=new T.Vector3()
 return {root,boat,hand,cast,step(dt,speed,t,move,dist){
  if(!dt&&move&&!move.air)airPose=0
  phase+=dt*speed*2.23
  let v=Math.min(1,speed*.42)
  legs.forEach((leg,i)=>{leg.rotation.x=Math.sin(phase+i*Math.PI)*(hero?.334:.35)*v;arms[i].rotation.x=-leg.rotation.x*.81+.08})
  drape(phase,v,t,airPose,dist)
  body.position.y=.011*Math.abs(Math.sin(phase))*v+.003*Math.sin(t*2.3)-.013
  body.rotation.x=-.014*speed
  if(move){
   let {air,velocity,grip,h,land,foot}=move
   airPose+=((air?1:0)-airPose)*(1-Math.exp(-dt*19))
   const bend=.065*Math.sin(land/.19*Math.PI)
   body.rotation.x-=.046*airPose+bend
   body.position.y+=airPose*.041-bend
   for(let i=0;i<2;i++){
    const arm=arms[i],leg=legs[i],side=i?1:-1
    leg.rotation.x=T.MathUtils.lerp(leg.rotation.x,i?.34:-.29,airPose)
    leg.position.y=.77+airPose*(i?.079:.042)
    arm.rotation.z=side*(.082+.9*airPose)
    arm.rotation.x=T.MathUtils.lerp(arm.rotation.x,i?.91:-.45,airPose)
    if(i){
     arm.rotation.x=T.MathUtils.lerp(arm.rotation.x,1.42+.04*Math.sin(t*3.9),grip)
     arm.rotation.z=T.MathUtils.lerp(arm.rotation.z,.29,grip)
     arm.rotation.y=-.48*grip
    }
    if(!air&&!boat.visible){
     sole.set(0,-.755,-.09)
     leg.localToWorld(sole)
     let rise=foot(sole.x,sole.z)-sole.y
     if(rise>0&&rise<.37)leg.position.y+=rise
    }
   }
   if(grip!==previousGrip){
    for(let i=0;i<fingers.count;i++){
     let x=rest[3*i],y=rest[3*i+1],z=rest[3*i+2],f=Math.max(0,(-y-.598)/.062)
     if(f)fingers.setXYZ(i,x-grip*f*.031,y+grip*f*f*.036,z)
    }
    fingers.needsUpdate=true;previousGrip=grip
   }
   shade.position.y=.016+h-root.position.y
   const flat=!boat.visible&&Math.abs(foot(root.position.x+.55,root.position.z-.7)-h)<.02
   cast.visible=flat&&root.visible
   const shift=.83+Math.max(0,root.position.y-h)
   cast.rotation.set(-Math.PI/2,0,2.484)
   cast.position.set(root.position.x+.61*shift,h+.009,root.position.z-.79*shift)
   cast.material.opacity=.285/(1+Math.max(0,root.position.y-h))
   shade.material.opacity=.69/(1+Math.max(0,root.position.y-h)*2.4)
  }
  boat.rotation.z=.024*Math.sin(t*2.6)
 }}
}

// A small cast of fictional guides, using the same rig as the visitor.
export function populate(scene){
 const walkers=[
  [-120,14,-66,14,0xab4c37],[-61,17,18,17,0x6f5775],
  [-53,-18,-53,10,0x57688a],[36,15,74,15,0xac6351],
  [50,27,107,27,0x405d68],[-70,27,-45,27,0x886444],
  [-34,-6,-34,-29,0xb56837],[108,9,108,-23,0x6b4140]
 ].map(([x,z,X,Z,col],i)=>{
   let npc=traveller(scene,false,col)
   scene.remove(npc.boat)
   npc.root.scale.setScalar(.89+(i%4)*.029)
   let len=Math.hypot(X-x,Z-z)
   return {npc,x,z,X,Z,len,offset:.31+i*.267}
 })
 const flock=new T.Group()
 const wing=new T.BufferGeometry()
 wing.setAttribute('position',new T.Float32BufferAttribute([0,0,0,.29,.09,-.18,.87,-.08,.17,.29,.09,-.18,0,0,0,.28,.06,.09],3))
 const mat=new T.MeshBasicMaterial({color:0x3b423e,side:T.DoubleSide})
 for(let i=0;i<8;i++){
  let bird=new T.Group()
  for(let s of [-1,1]){
   let m=new T.Mesh(wing,mat);m.scale.x=s;bird.add(m)
  }
  bird.position.set((i%2?1:-1)*i*1.81,Math.sin(1.7*i),i*1.93)
  flock.add(bird)
 }
 scene.add(flock)
 return function tick(dt,t,pos){
  walkers.forEach(({npc,x,z,X,Z,len,offset})=>{
   let q=(offset+t*1.13/len)%2,k=q>1?2-q:q
   npc.root.position.set(x+(X-x)*k,.047,z+(Z-z)*k)
   npc.root.visible=pos.distanceTo(npc.root.position)<65
   npc.root.rotation.y=Math.atan2(x-X,z-Z)+(q>1?Math.PI:0)
   if(npc.root.visible)npc.step(dt,1.65,t+offset,null,pos.distanceTo(npc.root.position))
  })
  flock.position.set(-23+89*Math.cos(.077*t),19+Math.sin(t*.44)*1.44,7+75*Math.sin(t*.077))
  flock.rotation.y=-.077*t+Math.PI
  flock.children.forEach((bird,i)=>bird.children.forEach((m,j)=>m.rotation.z=(j?-1:1)*(.26+.58*Math.sin(t*5.2+i*1.7))))
 }
}
