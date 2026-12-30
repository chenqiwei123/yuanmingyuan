import {installSculls,rowPose} from './rowing.js'
import {skiff} from './details.js'
import {dress} from './wardrobe.js'
import {loadHeroAvatar} from './external-avatar.js'
import * as T from 'three'

const FILE_PROTOCOL = typeof location !== 'undefined' && location.protocol === 'file:'
export const GIRL_MODEL_URL = globalThis.MODERN_GIRL_GLB || (!FILE_PROTOCOL ? 'assets/avatar/uniform-girl.glb' : null)
export const MAN_MODEL_URL = globalThis.MODERN_MAN_GLB || (!FILE_PROTOCOL ? 'assets/avatar/coat-man.glb' : null)

const blendPose=(obj,prop,target,k)=>{obj.rotation[prop]=T.MathUtils.lerp(obj.rotation[prop],target,k)}
function applyLifePose(rig,life,t){
 if(!life)return
 const {arms,body}=rig
 const e=T.MathUtils.clamp(life.k??1,0,1)
 if(e<=0)return
 const name=life.name||'stand'
 if(name==='greet'){
  const q=(t%3.6)/3.6,bow=Math.sin(q*Math.PI)
  blendPose(body,'x',body.rotation.x+.28*bow*e,1)
  blendPose(arms[0],'x',.72+.42*bow,e)
  blendPose(arms[1],'x',.72+.42*bow,e)
  blendPose(arms[0],'z',.28+.34*bow,e)
  blendPose(arms[1],'z',-.28-.34*bow,e)
 }else if(name==='talk'){
  const s=Math.max(0,Math.sin(t*2.55))
  blendPose(arms[1],'x',.58+.22*s,e)
  blendPose(arms[1],'z',-.34-.12*s,e)
  blendPose(arms[0],'x',.68,e)
  blendPose(arms[0],'z',.25,e)
  body.rotation.y+=.08*Math.sin(t*1.2)*e
 }else{
  blendPose(arms[0],'x',.70,e)
  blendPose(arms[1],'x',.70,e)
  blendPose(arms[0],'z',.27,e)
  blendPose(arms[1],'z',-.27,e)
 }
}
export function traveller(scene,hero=true,tone,modelURL=null){
 const root=new T.Group(),boat=new T.Group(),body=new T.Group(),legs=[],arms=[]
 const avatar=new URLSearchParams(globalThis.location?.search).get('avatar')
 const boy=hero&&avatar!=='old'&&avatar!=='girl'&&avatar!=='man'&&avatar!=='glb'&&!globalThis.HERO_GLB
 const scale=boy?.71:1
 body.scale.setScalar(scale)
 scene.add(root,boat);root.add(body)
 for(let k of [-1,1]){
  const leg=new T.Group(),arm=new T.Group()
  leg.position.set(k*(boy?.098:.086),.77,0);arm.position.set(k*.178,1.322,0);arm.rotation.z=k*.078
  body.add(leg,arm);legs.push(leg);arms.push(arm)
 }
 const mask=document.createElement('canvas');mask.width=mask.height=128
 const ctx=mask.getContext('2d'),falloff=ctx.createRadialGradient(64,64,0,64,64,64)
 falloff.addColorStop(0,'#000000');falloff.addColorStop(.42,'#000000a1');falloff.addColorStop(1,'#00000000')
 ctx.fillStyle=falloff;ctx.fillRect(0,0,128,128)
 const shade=new T.Mesh(new T.PlaneGeometry(1.34,1.34),new T.MeshBasicMaterial({map:new T.CanvasTexture(mask),transparent:true,opacity:.65,depthWrite:false}))
 shade.rotation.x=-Math.PI/2;shade.position.y=.015;shade.scale.y=.67;root.add(shade)
 if(hero)skiff(boat)
 const rowing=hero?installSculls(boat,boy):null
 boat.visible=false
 const cast=shade.clone()
 if(hero){scene.add(cast);cast.visible=false}
 let phase=0;const drape=dress(body,arms,legs,hero,tone,boy)
 body.rotation.y=0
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
    const wrist=boat.visible&&y<-.536
    const taper=wrist?1-T.MathUtils.smoothstep(-y,.536,.584):1
    const dy=wrist?Math.max(y,-.572)+.282:y+.282+.034*f*f
    const X=wrist?T.MathUtils.lerp((i?1:-1)*.042,x,taper):x-f*.029
    p.setXYZ(j,X,y+w*(c*dy-s*z*taper-.282-y),z+w*(s*dy+(c*taper-1)*z))
    const ny=norm[idx+1],nz=norm[idx+2]
    n.setXYZ(j,norm[idx],ny+w*((c-1)*ny-s*nz),nz+w*(s*ny+(c-1)*nz))
   }
   p.needsUpdate=n.needsUpdate=true
   if(i&&!externalSlot.current)hand.position.set(.032,-.282-.337*c+.015*s,-.337*s-.015*c)
  }
 })
 let airPose=0,v=0,rest=0,relax=0
 const sole=new T.Vector3(),{lerp}=T.MathUtils
 const externalSlot={current:null}
 let externalURL=modelURL
 let proceduralExternal=!!modelURL
 if(hero){
  if(window.HERO_GLB){
   externalURL=window.HERO_GLB
   proceduralExternal=window.HERO_PROCEDURAL===true||avatar==='girl'||avatar==='man'
  }else if(avatar==='girl'&&GIRL_MODEL_URL){
   externalURL=GIRL_MODEL_URL;proceduralExternal=true
  }else if(avatar==='man'&&MAN_MODEL_URL){
   externalURL=MAN_MODEL_URL;proceduralExternal=true
  }else if(avatar==='glb'&&!FILE_PROTOCOL){
   externalURL='assets/avatar/hero-rigged.glb';proceduralExternal=false
  }
 }
 if(externalURL){
  const coatPalette=externalURL===MAN_MODEL_URL||String(externalURL).includes('coat-man')
  loadHeroAvatar(externalURL,hand,{procedural:proceduralExternal,palette:coatPalette?'coat':null}).then(rig=>{
   externalSlot.current=rig
   root.add(rig.holder)
   body.visible=false
  }).catch(error=>{
   console.warn('外部角色加载失败，继续使用内置角色：',error)
  })
 }
 return {root,boat,rowing,hand,cast,body,boy,get external(){return externalSlot.current},step(dt,speed,t,move,dist=0,life=null){
  if(move&&rowing)rowing.update(root,dt,move,t)
  const {air=false,grip=0,h,land=0,foot}=move||{}
  if(move){
   shade.position.y=.016+h-root.position.y
   const flat=!boat.visible&&Math.abs(foot(root.position.x+.55,root.position.z-.7)-h)<.02
   cast.visible=flat
   cast.position.set(root.position.x+.71,h+.009,root.position.z-.91)
   shade.material.opacity=.69/(1+Math.max(0,root.position.y-h)*2.4)
  }
  if(boat.visible){cast.visible=shade.visible=false}else shade.visible=true
  if(externalSlot.current){
   externalSlot.current.update(dt,{speed,boat:boat.visible,rowing,life,...(move||{})})
   return
  }
  if(!dt){airPose=Number(air);v=0;phase=rest=0}
  rest=air||speed>.02||grip>.02?0:rest+dt
  const running=T.MathUtils.smoothstep(speed,3.8,7.2)
  v+=(Math.min(1,speed*.7)-v)*(1-Math.exp(-dt*14))
  phase+=dt*(4.76+Math.min(speed,4)*1.25+running*3.45)*v*(boy?1.23:1)
  airPose+=(Number(air)-airPose)*(1-Math.exp(-dt*19))
  const bend=.055*Math.sin(land/.19*Math.PI),swing=Math.sin(phase),breath=Math.sin(t*2.17)
  body.position.y=.024*(1-Math.abs(swing))*v+.0026*breath-.005+airPose*.023-bend
  const pause=T.MathUtils.smoothstep(rest,.45,1.5)*(1-v)
  relax+=((pause*(.72+.28*Math.sin(t*.82)))-relax)*(1-Math.exp(-dt*10))
  if(!dt)relax=0
  const idle=relax*(1-grip)*(1-(move?.emote?.k||0))
  body.position.x=.016*Math.cos(phase)*v+.007*Math.sin(t*.93)+.019*idle
  const bow=move?.emote?.name==='bow'?move.emote.k:0
  body.rotation.x=-.014*speed-.046*airPose-bend-.385*bow
  // Rotate about the hips so the feet remain planted when the player bows.
  body.position.z=-.77*scale*Math.sin(body.rotation.x)
  body.position.y+=.77*scale*(1-Math.cos(body.rotation.x))
  body.rotation.y=-.081*swing*v+.022*Math.sin(t*1.28)
  body.rotation.z=.028*v*Math.cos(phase)+.012*Math.sin(.95*t)
  for(let i=0;i<2;i++){
   const arm=arms[i],leg=legs[i],side=i?1:-1,carry=i?grip:0
   if(arm.userData.grasp)arm.userData.grasp.visible=false
   const a=phase+i*Math.PI,stride=Math.sin(a)*v
   const flex=Math.max(0,Math.cos(a+.43))*v
   const sit=move?.emote?.name==='sit'?move.emote.k:0
   const knee=flex*flex*(.39+.32*running)+airPose*(i?.57:.29)
   const flexion=lerp(knee,1.53,sit)
   leg.rotation.y=-body.rotation.y
   leg.rotation.x=lerp(stride*(.401+.163*running),i?.48:-.36,airPose)-knee*.48
   leg.position.y=.77+airPose*(i?.088:.047)+.086*knee-.042*stride*stride
   const shoe=leg.children[0]
   shoe.position.y=0
   shoe.rotation.x=-.52*knee+.17*Math.max(0,Math.cos(a+1.42))*v
   shoe.position.z=.47*shoe.rotation.x
   if(boy){
    leg.rotation.x+=knee*.91-body.rotation.x
    leg.userData.bend(-flexion)
    shoe.rotation.x=-flexion
    shoe.position.y=.35*(Math.cos(flexion)-1)
    shoe.position.z=-.35*Math.sin(flexion)
   }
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
   if(move&&!air&&!boat.visible&&!sit){
    sole.set(0,-.765,-.058)
    shoe.localToWorld(sole)
    const rise=foot(sole.x,sole.z)-sole.y
    if(rise>0&&rise<.37)leg.position.y+=rise/scale
   }
  }
  if(boat.visible&&rowing)rowPose(rowing,body,arms,legs,sleeves,boy)
  drape(phase,v,t,airPose,dist,boat.visible)
  if(move&&move.emote){
   const {name,k}=move.emote
   if(name==='bow'){
    if(!boy)for(const leg of legs)leg.rotation.x-=body.rotation.x
    arms[0].rotation.x=T.MathUtils.lerp(arms[0].rotation.x,1.02,k)
    arms[1].rotation.x=T.MathUtils.lerp(arms[1].rotation.x,1.16,k)
    arms[0].rotation.z=T.MathUtils.lerp(arms[0].rotation.z,.62,k)
    arms[1].rotation.z=T.MathUtils.lerp(arms[1].rotation.z,-.62,k)
    arms[1].rotation.y=T.MathUtils.lerp(arms[1].rotation.y,-.34,k)
   }else if(name==='wave'){
    arms[1].rotation.z=T.MathUtils.lerp(arms[1].rotation.z,2.32,k)
    arms[1].rotation.x=T.MathUtils.lerp(arms[1].rotation.x,-.28,k)
    arms[1].rotation.y=.42*Math.sin(t*9)*k
   }else if(name==='sit'){
    body.position.y-=.33*k*scale
    for(let i=0;i<2;i++){
     legs[i].rotation.x=T.MathUtils.lerp(legs[i].rotation.x,1.42,k)
     arms[i].rotation.x=T.MathUtils.lerp(arms[i].rotation.x,.52,k)
    }
   }
  }
  applyLifePose({arms,body},life,t)
 }}
}

// A small cast of fictional guides, using the same rig as the visitor.
export function populate(scene){
 // The four detailed, contemporary visitors only appear on the present-day trail.
 const walkers=[
  [-61,17,18,17,'greet'],[36,15,74,15,'patrol'],
  [-70,27,-45,27,'wait'],[-34,-6,-34,-29,'greet']
 ].map(([x,z,X,Z,role],i)=>{
   const npc=traveller(scene,false,0x795847,GIRL_MODEL_URL)
   scene.remove(npc.boat)
   npc.root.visible=false
   npc.root.scale.setScalar(.92+i*.024)
   return {npc,x,z,X,Z,len:Math.hypot(X-x,Z-z),role,
    u:(i*.243)%1,dir:i%2?1:-1,mode:'walk',waitElapsed:0,dwell:3.4+(i%3)*.7}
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
 const tick=function tick(dt,t,pos,ruins=false){
  walkers.forEach(w=>{
   const {npc,x,z,X,Z,len,role}=w
   if(!ruins||!npc.external){npc.root.visible=false;return}
   let speed=0,life=null
   if(w.mode==='wait'){
    w.waitElapsed+=dt
    if(w.waitElapsed>=w.dwell){
     w.mode='walk';w.u=w.dir>0?.001:.999;w.waitElapsed=0;w.dir*=-1
    }else{
     const fadeIn=Math.min(1,w.waitElapsed/.42)
     const fadeOut=Math.min(1,(w.dwell-w.waitElapsed)/.42)
     const k=Math.max(0,Math.min(fadeIn,fadeOut))
     life={name:role==='greet'?'greet':'stand',k}
    }
   }
   if(w.mode==='walk'){
    w.u+=w.dir*dt*1.42/len
    if(w.u>=1){w.u=1;w.mode='wait';w.waitElapsed=0}
    if(w.u<=0){w.u=0;w.mode='wait';w.waitElapsed=0}
    speed=1.42
   }
   const k=T.MathUtils.clamp(w.u,0,1)
   npc.root.position.set(x+(X-x)*k,.047,z+(Z-z)*k)
   npc.root.visible=pos.distanceTo(npc.root.position)<65
   const side=T.MathUtils.smoothstep(Math.min(k,1-k)*len,0,.72)
   npc.root.rotation.y=Math.atan2(x-X,z-Z)+Math.PI*((w.dir<0?1:0)+w.dir*(k>.5?1:-1)*(1-side)*.5)
   if(npc.root.visible)npc.step(dt,speed*side,t+w.u*len,null,pos.distanceTo(npc.root.position),life)
  })
  flock.position.set(-23+89*Math.cos(.077*t),19+Math.sin(t*.44)*1.44,7+75*Math.sin(t*.077))
  flock.rotation.y=-.077*t+Math.PI
  flock.children.forEach((bird,i)=>bird.children.forEach((m,j)=>m.rotation.z=(j?-1:1)*(.26+.58*Math.sin(t*5.2+i*1.7))))
 }
 tick.walkers=walkers
 return tick
}
