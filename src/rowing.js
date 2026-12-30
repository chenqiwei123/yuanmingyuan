import * as T from 'three'
const {sin,cos,PI}=Math
const V=(...p)=>new T.Vector3(...p)
const up=V(0,1,0)
const smooth=T.MathUtils.smoothstep
// A grasp is a separate pose of the hand. Keep its fingers around the
// handle while the blade feathers below the wrists.
function makeGrip(k,scale){
 const hand=new T.Group()
 const skin=new T.MeshStandardMaterial({color:0xe2ab88,roughness:.68})
 function flesh(g,x=0,y=0,z=0){
  const obj=new T.Mesh(g,skin)
  obj.position.set(x,y,z*k);hand.add(obj)
  return obj
 }
 function finger(points,r){
  const path=new T.CatmullRomCurve3(points.map(([x,y,z])=>V(x,y,z*k)))
  flesh(new T.TubeGeometry(path,20,r,9,false))
  const [x,y,z]=points.at(-1)
  flesh(new T.SphereGeometry(r,10,8),x,y,z)
 }
 const palm=flesh(new T.SphereGeometry(1,24,14),0,.015,-.015)
 palm.scale.set(.034,.014,.026)
 const heel=flesh(new T.SphereGeometry(1,20,12),.002,.001,-.031)
 heel.scale.set(.028,.018,.019)
 for(let j=0;j<4;j++){
  const x=(j-1.5)*.014,r=.0073-.00055*Math.abs(j-1)
  finger([[x,.021,-.014],[x,.023,.006],[x,.014,.019],[x,.002,.022],[x,-.013,.017],[x,-.018,.007+j*.002]],r)
 }
 finger([[-.009,.006,-.031],[-.022,-.009,-.024],[-.028,-.019,-.008],[-.019,-.021,.005]],.0096)
 hand.scale.setScalar(scale)
 return hand
}
// The skiff heads down local -Z. The sculler faces +Z, pulling both
// handles to the chest while the blades push the water aft.
export function installSculls(boat,child){
 const wood=new T.MeshStandardMaterial({color:0xbc8240,roughness:.44})
 const dark=new T.MeshStandardMaterial({color:0x5b321e,roughness:.52})
 const brass=new T.MeshStandardMaterial({color:0xc09655,metalness:.63,roughness:.31})
 const wrap=new T.MeshStandardMaterial({color:0xe2bf82,roughness:.85})
 const seat=child?.319:.405
 function add(g,m,x,y,z,parent=boat){
  const o=new T.Mesh(g,m);o.position.set(x,y,z);parent.add(o);o.receiveShadow=true;return o
 }
 const box=(x,y,z,a,b,c,m)=>add(new T.BoxGeometry(a,b,c),m,x,y,z)
 // Raised thwart, support cleats, footboard and pins.
 for(let i=-1;i<=1;i++)box(0,seat-.024,-.05+i*.118,1.47,.048,.115,i?wood:dark)
 box(0,.132,child?.369:.519,.81,.084,.098,dark)
 const oars=[]
 for(const k of [-1,1]){
  box(k*.671,(seat+.046)/2,-.05,.079,seat-.133,.335,dark)
  box(k*.73,seat-.065,-.05,.087,.09,.364,dark)
  for(let j=-1;j<=1;j++)add(new T.CylinderGeometry(.012,.012,.004,12),brass,k*.662,seat+.001,-.05+j*.118)
  const y=child?.486:.595,z=child?.245:.328
  add(new T.CylinderGeometry(.036,.048,y-.37,16),brass,.772*k,(y+.37)/2,z)
  const lock=add(new T.TorusGeometry(.051,.012,10,32),brass,.772*k,y,z)
  lock.rotation.y=PI/2
  const oar=new T.Group()
  oar.name=k>0?'starboard':'port'
  boat.add(oar);oar.position.copy(lock.position)
  function rod(a,b,r,s,m){
   const stick=add(new T.CylinderGeometry(s,r,b-a,20),m,(a+b)/2,0,0,oar)
   stick.rotation.z=-PI/2
  }
  const length=child?.651:.594
  rod(-length-.077,-length+.127,child?.0145:.017,child?.016:.019,dark)
  rod(-length+.127,.19,.022,.036,wood)
  rod(.19,1.24,.036,.025,wood)
  rod(-.06,.06,.037,.037,dark)
  for(const x of [-length+.112,-.072,.061,1.114])rod(x,x+.012,.038,.038,brass)
  for(let j=0;j<8;j++)rod(.093+j*.009,.1+j*.009,.038,.0385,wrap)
  // Lenticular section with a stiff central spine and a rounded paddle tip.
  const blade=new T.LatheGeometry([[.023,1.14],[.046,1.229],[.079,1.301],[.104,1.62],[.108,1.772],[.09,1.81],[.053,1.825],[0,1.83]].map(([x,y])=>new T.Vector2(x,y)),32)
  blade.rotateZ(-PI/2);blade.scale(1,1,.195)
  add(blade,wood,0,0,0,oar)
  rod(1.19,1.692,.027,.009,dark)
  const grip=new T.Object3D(),tip=new T.Object3D()
  grip.position.x=-length;tip.position.x=1.76;oar.add(grip,tip)
  oars.push({k,oar,lock,grip,tip,wet:false})
 }
 let phase=0,effort=0,lastHeading=0,steer=0,active=false
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const rig={oars,effort:0,roll:0,pitch:0,lean:0,hip:seat-.13+(child?.068:.095),turn:0,
 update(root,dt,move,t){
  const heading=root.rotation.y
  boat.visible=!!move.boat
  if(!move.boat){
   active=false;effort=phase=steer=rig.effort=0
   for(const o of oars)o.wet=false
   return
  }
  if(!active||!dt)lastHeading=heading
  const delta=heading-lastHeading
  steer+=((dt?T.MathUtils.clamp(Math.atan2(sin(delta),cos(delta))/dt,-1,1):0)-steer)*(1-Math.exp(-dt*6))
  lastHeading=heading;active=true
  const speed=move.rowSpeed
  effort+=(Math.min(1,speed/1.8)-effort)*(1-Math.exp(-dt*(speed>0?8:4.8)))
  phase=(phase+dt*(3.2+.55*speed)*Math.min(1,effort*3))%(2*PI)
  const reach=cos(phase),drive=sin(phase)
  rig.lean=-.062-effort*(.271*reach-.028*drive)
  rig.effort=effort;rig.turn=steer;rig.phase=phase
  rig.pitch=reduced?0:.008*sin(t*1.88)+.011*effort*reach
  rig.roll=reduced?0:.013*sin(t*2.12)+.022*steer
  boat.position.copy(root.position);boat.position.y-=.13
  boat.rotation.set(rig.pitch,heading,rig.roll,'YXZ')
  for(const o of oars){
   const arc=(.042+.304*reach)*effort*(1-.36*Math.max(0,o.k*steer))
   const catchAngle=child?.419:.489
   const high=child?.236:.278
   const dip=high+(catchAngle-high)*smooth(drive,-.19,.36)*effort
   const direction=V(o.k*cos(arc)*cos(dip),-sin(dip),-sin(arc)*cos(dip))
   const vertical=up.clone().addScaledVector(direction,-direction.y).normalize()
   o.oar.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(direction,vertical,direction.clone().cross(vertical)))
   o.handleOrientation??=new T.Quaternion()
   o.handleOrientation.copy(o.oar.quaternion)
   o.lock.rotation.y=PI/2+arc*o.k
   o.oar.rotateX(o.k*1.36*(1-smooth(drive,-.84,.07)))
   o.tip.getWorldPosition(o.point??=V())
   o.wet=o.point.y<-.56
  }
 }}
 return rig
}

// Solve the two bones in the shoulder's local coordinate system. The elbow
// pole keeps it clear of the ribs and the fingers follow the real handle.
export function rowPose(rig,body,arms,legs,sleeves,boy){
 const s=body.scale.y,hip=.77*s
 const roll=rig.roll,lean=rig.lean-rig.pitch
 body.rotation.set(lean,PI+.042*rig.turn,-roll,'YXZ')
 body.position.set(0,rig.hip,-.05).sub(V(0,hip,0).applyQuaternion(body.quaternion))
 body.updateWorldMatrix(true,false)
 for(let i=0;i<2;i++){
  const arm=arms[i],leg=legs[i],side=i?1:-1,shoe=leg.children[0]
  const bend=1.484
  leg.rotation.set(bend-lean,-side*.093,0,'YXZ')
  leg.position.y=.77
  if(boy)leg.userData.bend(-1.323)
  shoe.rotation.x=-1.323
  shoe.position.y=.35*(cos(1.323)-1)
  shoe.position.z=-.35*sin(1.323)
  arm.position.y=1.322
  const o=rig.oars[1-i]
  const target=body.worldToLocal(o.grip.getWorldPosition(V())).sub(arm.position)
  // The mesh bends around y=-.282. Position the palm a little off-axis.
  const L=.282,R=.319
  const d=target.length(),dir=target.clone().normalize()
  const pole=V(.64*side,-1,.32)
  pole.addScaledVector(dir,-pole.dot(dir)).normalize()
  const normal=dir.clone().cross(pole).negate().normalize()
  const dx=.042*side
  const inPlane=dir.clone().multiplyScalar(Math.sqrt(Math.max(.0001,1-(dx/d)**2))).addScaledVector(normal,-dx/d)
  normal.multiplyScalar(Math.sqrt(1-(dx/d)**2)).addScaledVector(dir,dx/d)
  const perp=normal.clone().cross(inPlane).negate()
  const len=T.MathUtils.clamp(Math.sqrt(Math.max(.001,d*d-dx*dx)),.07,L+R-.0001)
  const a=(L*L+len*len-R*R)/(2*len)
  const upper=inPlane.clone().multiplyScalar(a).addScaledVector(perp,Math.sqrt(Math.max(0,L*L-a*a))).normalize()
  const localY=upper.negate(),localZ=normal.clone().cross(localY)
  arm.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(normal,localY,localZ))
  const elbow=Math.acos(T.MathUtils.clamp((len*len-L*L-R*R)/(2*L*R),-1,1))
  sleeves[i](elbow,1)
  o.palm=arm.localToWorld(V(dx,-L-R*cos(elbow),-R*sin(elbow)))
  if(!arm.userData.grasp){
   arm.userData.grasp=makeGrip(o.k,boy?1.4:1.18)
   arm.add(arm.userData.grasp)
  }
  const grasp=arm.userData.grasp
  grasp.visible=true
  grasp.position.copy(arm.worldToLocal(o.palm.clone()))
  grasp.quaternion.copy(arm.getWorldQuaternion(new T.Quaternion()).invert())
   .multiply(o.oar.parent.getWorldQuaternion(new T.Quaternion())).multiply(o.handleOrientation)
 }
}
// The uniform's hanging skirt has no seated shape key in the source rig.
// A pleated lap panel covers the stretched section between the bent thighs.
function skirtPanel(){
 const points=[],indices=[],n=64
 for(let j=0;j<=15;j++)for(let i=0;i<=n;i++){
  const u=i/n,t=j/15,a=(u-.5)*PI*1.19
  const fold=.006*cos(16*a)*(.28+.72*t)
  const w=.174+.073*t+fold,h=.115+fold
  const y=cos(a)*h+.07*(1-t)**4-.037*t-.018*t**8
  const z=-.105+t*.465-.045*(1-cos(a))
  points.push(w*sin(a),y,z)
  const b=points.length/3-1
  if(i*j)indices.push(b-n-2,b-1,b,b-n-2,b,b-n-1)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(indices);g.computeVertexNormals()
 const panel=new T.Mesh(g,new T.MeshStandardMaterial({color:0x343142,side:T.DoubleSide,roughness:.83}))
 panel.receiveShadow=true
 return panel
}

// The optional visitors use Mixamo and Rigify axes. Aim a measured bone
// segment in world space rather than assuming one skeleton's local axes.
export function adaptSculler(holder){
 const bones=[]
 holder.traverse(o=>{if(o.isBone)bones.push(o)})
 const find=(key,side,alt)=>bones.find(b=>{
  const n=b.name.toLowerCase().replace(/[^a-z0-9]/g,'')
  return n===key+side[0]||n.replace(/[0-9]+$/,'').endsWith(side+alt)
 })
 const chains=['left','right'].map(s=>({
  hip:find('thigh',s,'upleg'),knee:find('shin',s,'leg'),foot:find('foot',s,'foot'),
  arm:find('upperarm',s,'arm'),elbow:find('forearm',s,'forearm'),hand:find('hand',s,'hand')
 }))
 if(!chains.every(c=>Object.values(c).every(Boolean)))return ()=>{}
 // In Rigify the hand control also carries skin weights at the cuff.
 for(const c of chains)if(c.hand.parent!==c.elbow)c.hand=c.hand.parent
 const fingers=bones.filter(b=>/^f_(index|middle|pinky|ring)0[123][LR]$/.test(b.name))
 const original=chains.flatMap(c=>Object.values(c)).concat(fingers).map(o=>[o,o.position.clone(),o.quaternion.clone()])
 const world=o=>o.getWorldPosition(V())
 const rotation=o=>o.getWorldQuaternion(new T.Quaternion())
 const local=o=>holder.worldToLocal(world(o))
 const aim=(joint,segment,target)=>{
  const delta=new T.Quaternion().setFromUnitVectors(segment.normalize(),target.normalize())
  joint.quaternion.copy(rotation(joint.parent).invert().multiply(delta).multiply(rotation(joint)))
 }
 let active=false,panel
 return rig=>{
  if(!active&&!rig)return
  for(const [o,p,q] of original){o.position.copy(p);o.quaternion.copy(q)}
  holder.rotation.set(0,rig?0:PI,0)
  holder.position.set(0,0,0)
  active=!!rig
  if(panel)panel.visible=active
  if(!rig)return
  if(fingers.length){
   if(!panel){panel=skirtPanel();holder.parent.add(panel)}
   panel.position.y=rig.hip;panel.rotation.set(rig.pitch,0,rig.roll)
  }
  for(const f of fingers)f.rotateX(.86)
  const mid=local(chains[0].hip).lerp(local(chains[1].hip),.5)
  holder.rotation.set(-rig.lean,0,rig.roll,'YXZ')
  holder.position.set(0,rig.hip,-.05).sub(mid.applyQuaternion(holder.quaternion))
  const root=holder.parent
  const along=(x,y,z)=>V(x,y,z).applyQuaternion(rotation(root))
  for(const {hip,knee,foot,arm,elbow,hand} of chains){
   const sign=Math.sign(local(hip).x)
   const ankle=rotation(foot)
   aim(hip,world(knee).sub(world(hip)),along(.097*sign,-.076,1))
   aim(knee,world(foot).sub(world(knee)),along(0,-1,.214))
   foot.quaternion.copy(rotation(foot.parent).invert().multiply(ankle))
   const oar=rig.oars[Number(local(arm).x>0)]
   const grip=world(oar.grip),start=world(arm)
   const a=world(elbow).sub(start),b=world(hand).sub(world(elbow))
   const L=a.length(),R=b.length()+.057
   const axis=grip.clone().sub(start),d=T.MathUtils.clamp(axis.length(),Math.abs(L-R)+.0001,L+R-.0001)
   axis.normalize()
   const pole=along(.52*sign,-1,-.22)
   pole.addScaledVector(axis,-axis.dot(pole)).normalize()
   const tangent=(d*d+L*L-R*R)/(2*d)
   const upper=axis.clone().multiplyScalar(tangent).addScaledVector(pole,Math.sqrt(Math.max(0,L*L-tangent**2)))
   const qArm=rotation(arm).invert()
   aim(arm,a,upper.clone())
   const lower=grip.clone().sub(world(elbow))
   const q=rotation(arm).multiply(qArm)
   b.applyQuaternion(q)
   const qElbow=rotation(elbow).invert()
   aim(elbow,b,lower.clone())
   const wrist=grip.clone().addScaledVector(lower.normalize(),-.057)
   // Rigify exports the hand controls as separate children of the spine.
   if(hand.parent!==elbow){
    const turn=rotation(elbow).multiply(qElbow).multiply(q)
    hand.position.copy(hand.parent.worldToLocal(wrist))
    hand.quaternion.copy(rotation(hand.parent).invert().multiply(turn).multiply(rotation(hand)))
   }
   oar.palm=world(hand).addScaledVector(lower,.057)
  }
 }
}
