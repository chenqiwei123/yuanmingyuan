import {skiff} from './details.js'
import {dress} from './workshop.js'
import * as T from 'three'
export function traveller(scene,hero=true){
 const root=new T.Group(),boat=new T.Group(),body=new T.Group(),legs=[],arms=[]
 scene.add(root,boat);root.add(body)
 function part(parent,geo,color,x,y,z,w,h,d,rot=0){
  let ob=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:.72}))
  ob.position.set(x,y,z);ob.scale.set(w,h,d);ob.rotation.z=rot
  parent.add(ob);return ob
 }
 const sphere=new T.SphereGeometry(1,18,12),cube=new T.BoxGeometry(),tube=(t=1)=>new T.CylinderGeometry(t,1,1,20)
 const green=0x195956,jade=0x337970,ink=0x172d35,dark=0x1c191e,skin=0xe0ab7f,gold=0xe4b768,rust=0xa33829
 for(let k of [-1,1]){
  let leg=new T.Group();leg.position.set(k*.114,.77,0);body.add(leg);legs.push(leg)
  part(leg,tube(),ink,0,-.33,0,.088,.65,.09)
  part(leg,sphere,dark,0,-.67,-.04,.087,.095,.153)
  let arm=new T.Group();arm.position.set(k*.214,1.38,0);body.add(arm);arms.push(arm)
  arm.rotation.z=k*.18
  part(arm,sphere,green,0,-.09,0,.099,.154,.135)
  part(arm,tube(.68),jade,0,-.31,0,.14,.47,.156)
  part(arm,tube(),ink,0,-.53,0,.148,.09,.164)
  part(arm,tube(),gold,0,-.48,0,.15,.022,.165)
  part(arm,sphere,skin,0,-.613,-.02,.061,.104,.061)
 }
 part(body,tube(.64),green,0,.7,0,.34,.77,.25)
 part(body,tube(),ink,0,.341,0,.35,.1,.26)
 part(body,tube(),gold,0,.397,0,.34,.018,.256)
 part(body,tube(1.29),jade,0,1.197,0,.205,.49,.152)
 part(body,tube(.46),green,0,1.45,0,.269,.15,.19)
 part(body,tube(),ink,0,1.015,0,.236,.105,.183)
 part(body,tube(),gold,0,1.052,0,.24,.012,.186)
 part(body,tube(),0xf5ebc9,0,1.52,0,.127,.048,.124)
 part(body,sphere,skin,0,1.699,-.037,.148,.197,.153)
 part(body,sphere,dark,0,1.765,.007,.173,.192,.171)
 part(body,sphere,dark,0,1.927,.065,.113,.116,.103)
 for(let k of [-1,1])part(body,sphere,dark,k*.061,1.68,-.179,.015,.009,.009)
 part(body,tube(),rust,0,1.916,.05,.119,.045,.116)
 part(body,cube,gold,0,1.935,.097,.39,.019,.019,.15)
 part(body,cube,rust,-.066,1.712,.173,.05,.439,.026,-.29)
 part(body,cube,0x71432b,0,1.24,.188,.053,.62,.034,.83)
 part(body,tube(),0x935a2c,.132,1.094,.227,.082,.58,.082,-.51)
 for(let k of [-1,1])part(body,tube(),gold,.132+.127*k,1.094+.227*k,.228,.088,.049,.088,-.51)
 part(body,sphere,gold,-.19,.95,.13,.057,.068,.037)
 const shade=new T.Mesh(new T.CircleGeometry(.47,32),new T.MeshBasicMaterial({color:0x271b10,transparent:true,opacity:.29,depthWrite:false}))
 shade.rotation.x=-Math.PI/2;shade.position.y=.015;shade.scale.y=.67;root.add(shade)
 if(hero)skiff(boat)
 boat.visible=false
 let phase=0;const drape=hero?dress(body,arms):null
 const hand=new T.Object3D();hand.position.set(.063,-.614,-.016);arms[1].add(hand)
 let fingers,rest
 if(hero){
  const sleeve=arms[1].children[0]
  sleeve.geometry=sleeve.geometry.clone()
  fingers=sleeve.geometry.attributes.position;rest=fingers.array.slice()
  part(arms[1],sphere,skin,.051,-.579,-.042,.016,.043,.022,-.49)
 }
 let airPose=0,previousGrip=-1
 const sole=new T.Vector3()
 return {root,boat,hand,step(dt,speed,t,move){
  phase+=dt*speed*2.23
  let v=Math.min(1,speed*.42)
  legs.forEach((leg,i)=>{leg.rotation.x=Math.sin(phase+i*Math.PI)*(hero?.334:.56)*v;arms[i].rotation.x=-leg.rotation.x*.81+.08})
  if(drape)drape(phase,v,t,airPose)
  body.position.y=.027*Math.abs(Math.sin(phase))*v+.006*Math.sin(t*2.3)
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
     if(f)fingers.setXYZ(i,x-grip*f*.056,y+grip*f*f*.039,z)
    }
    fingers.needsUpdate=true;previousGrip=grip
   }
   shade.position.y=.016+h-root.position.y
   shade.material.opacity=.28/(1+Math.max(0,root.position.y-h)*2.4)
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
   let npc=traveller(scene,false)
   scene.remove(npc.boat)
   npc.root.scale.setScalar(.89+(i%4)*.029)
   npc.root.traverse(ob=>{
    if(!ob.material)return
    let c=ob.material.color.getHex()
    if([0x195956,0x337970].includes(c)){
     ob.material.color.setHex(col);if(c===0x195956)ob.material.color.multiplyScalar(.77)
    }
    if([0x935a2c,0x71432b,0xe4b768].includes(c))ob.visible=false
   })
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
   if(npc.root.visible)npc.step(dt,1.65,t+offset)
  })
  flock.position.set(-23+89*Math.cos(.077*t),19+Math.sin(t*.44)*1.44,7+75*Math.sin(t*.077))
  flock.rotation.y=-.077*t+Math.PI
  flock.children.forEach((bird,i)=>bird.children.forEach((m,j)=>m.rotation.z=(j?-1:1)*(.26+.58*Math.sin(t*5.2+i*1.7))))
 }
}
