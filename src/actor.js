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
 const cast=shade.clone()
 if(hero){scene.add(cast);cast.visible=false}
 let phase=0;const drape=dress(body,arms,legs,hero,tone)
 const hand=new T.Object3D();hand.position.set(.032,-.619,-.015);arms[1].add(hand)
 // Blend across the elbow instead of pivoting a straight sleeve at the shoulder.
 const sleeves=arms.map((arm,i)=>{
  const mesh=arm.children[0],g=mesh.geometry=mesh.geometry.clone()
  const p=g.attributes.position,n=g.attributes.normal,base=p.array.slice(),norm=n.array.slice()
  const weight=Float32Array.from({length:p.count},(_,j)=>T.MathUtils.smoothstep(-p.getY(j),.19,.37))
  return (angle,grip)=>{
   const c=Math.cos(angle),s=Math.sin(angle)
   for(let j=0;j<p.count;j++){
    const w=weight[j]
    if(!w)continue
    const idx=j*3,x=base[idx],y=base[idx+1],z=base[idx+2]
    const f=T.MathUtils.clamp((-y-.598)/.062,0,1)*grip
    const dy=y+.282+.034*f*f
    p.setXYZ(j,x-f*.029,y+w*(c*dy-s*z-.282-y),z+w*(s*dy+(c-1)*z))
    const ny=norm[idx+1],nz=norm[idx+2]
    n.setXYZ(j,norm[idx],ny+w*((c-1)*ny-s*nz),nz+w*(s*ny+(c-1)*nz))
   }
   p.needsUpdate=n.needsUpdate=true
   if(i)hand.position.set(.032,-.282-.337*c+.015*s,-.337*s-.015*c)
  }
 })
 let airPose=0,v=0,rest=0,relax=0
 const sole=new T.Vector3(),{lerp}=T.MathUtils
 return {root,boat,hand,cast,body,step(dt,speed,t,move,dist){
  const {air=false,grip=0,h,land=0,foot}=move||{}
  if(!dt){airPose=Number(air);v=0;phase=rest=0}
  rest=air||speed>.02||grip>.02?0:rest+dt
  const running=T.MathUtils.smoothstep(speed,3.8,7.2)
  v+=(Math.min(1,speed*.7)-v)*(1-Math.exp(-dt*14))
  phase+=dt*(4.76+Math.min(speed,4)*1.25+running*3.45)*v
  airPose+=(Number(air)-airPose)*(1-Math.exp(-dt*19))
  const bend=.055*Math.sin(land/.19*Math.PI),swing=Math.sin(phase),breath=Math.sin(t*2.17)
  body.position.y=.024*(1-Math.abs(swing))*v+.0026*breath-.005+airPose*.023-bend
  const pause=T.MathUtils.smoothstep(rest,.45,1.5)*(1-v)
  relax+=((pause*(.72+.28*Math.sin(t*.82)))-relax)*(1-Math.exp(-dt*10))
  if(!dt)relax=0
  const idle=relax*(1-grip)
  body.position.x=.016*Math.cos(phase)*v+.007*Math.sin(t*.93)+.019*idle
  body.rotation.x=-.014*speed-.046*airPose-bend
  body.rotation.y=-.081*swing*v+.022*Math.sin(t*1.28)
  body.rotation.z=.028*v*Math.cos(phase)+.012*Math.sin(.95*t)
  for(let i=0;i<2;i++){
   const arm=arms[i],leg=legs[i],side=i?1:-1,carry=i?grip:0
   const a=phase+i*Math.PI,stride=Math.sin(a)*v
   const flex=Math.max(0,Math.cos(a+.43))*v
   const knee=flex*flex*(.39+.32*running)+airPose*(i?.57:.29)
   leg.rotation.y=-body.rotation.y
   leg.rotation.x=lerp(stride*(.401+.163*running),i?.48:-.36,airPose)-knee*.48
   leg.position.y=.77+airPose*(i?.088:.047)+.086*knee-.042*stride*stride
   const shoe=leg.children[0]
   shoe.rotation.x=-.52*knee+.17*Math.max(0,Math.cos(a+1.42))*v
   shoe.position.z=.47*shoe.rotation.x
   arm.rotation.z=side*lerp(.114+.019*breath+.029*v+.64*airPose,.238,carry)
   arm.rotation.x=lerp(lerp(-stride*(.285+.175*running)-.078+.021*breath,i?.55:-.54,airPose),.427+.03*Math.sin(t*3.9),carry)
   arm.rotation.y=-side*(.071+.16*carry)
   arm.position.y=1.322+.006*Math.cos(a)*v+.002*breath
   // Bring the hands up gradually when pausing to look at a view.
   const settle=hero?idle:.16+.04*Math.sin(t)
   arm.rotation.order='YXZ'
   arm.rotation.x+=settle*(.186+.056*side)
   arm.rotation.y+=side*.739*settle
   arm.rotation.z-=side*.088*settle
   arm.position.y-=.015*settle*(i?.33:1)
   const elbow=.19+.832*settle+.038*Math.cos(t*1.82+i)+.42*running+.215*Math.max(0,-stride)+.27*airPose
   if(hero||dist<19)sleeves[i](lerp(elbow,1.109+.032*breath,carry),carry)
   if(move&&!air&&!boat.visible){
    sole.set(0,-.765,-.058)
    shoe.localToWorld(sole)
    const rise=foot(sole.x,sole.z)-sole.y
    if(rise>0&&rise<.37)leg.position.y+=rise
   }
  }
  drape(phase,v,t,airPose,dist)
  if(move){
   shade.position.y=.016+h-root.position.y
   const flat=!boat.visible&&Math.abs(foot(root.position.x+.55,root.position.z-.7)-h)<.02
   cast.visible=flat
   cast.position.set(root.position.x+.71,h+.009,root.position.z-.91)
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
   const turn=Math.min(k,1-k)*len
   const side=T.MathUtils.smoothstep(turn,0,.72)
   npc.root.rotation.y=Math.atan2(x-X,z-Z)+Math.PI*((q>1?1:0)+(q>1?-1:1)*(k>.5?1:-1)*(1-side)*.5)
   if(npc.root.visible)npc.step(dt,1.13*side,t+offset,null,pos.distanceTo(npc.root.position))
  })
  flock.position.set(-23+89*Math.cos(.077*t),19+Math.sin(t*.44)*1.44,7+75*Math.sin(t*.077))
  flock.rotation.y=-.077*t+Math.PI
  flock.children.forEach((bird,i)=>bird.children.forEach((m,j)=>m.rotation.z=(j?-1:1)*(.26+.58*Math.sin(t*5.2+i*1.7))))
 }
}
