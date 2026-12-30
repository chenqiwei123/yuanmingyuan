import * as T from 'three'
import shapes from './portrait.json'
import child from './boy.json'
import skin from '../assets/portrait/face.jpg'
import eyes from '../assets/portrait/eyes.jpg'
import brows from '../assets/portrait/eyebrow001.png'
import lashes from '../assets/portrait/eyelashes01.png'

const cache={},loader=new T.TextureLoader()
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
function meshData(id,boy=false){
 const key=boy?'boy/'+id:id
 if(cache[key])return cache[key]
 const [v,f]=(boy?child:shapes)[id],data=new DataView(bytes(v).buffer),p=[],n=[],tint=[],uv=[]
 for(let i=0;i<data.byteLength;i+=22){
  for(let j=0;j<3;j++){
   p.push(data.getFloat32(i+j*4,true))
   n.push(data.getInt8(i+12+j)/127)
   tint.push((data.getUint8(i+15+j)/255)**2.2)
  }
  uv.push(data.getUint16(i+18,true)/65535,data.getUint16(i+20,true)/65535)
 }
 const g=new T.BufferGeometry()
 for(const [key,arr] of Object.entries({position:p,normal:n,color:tint,uv}))g.setAttribute(key,new T.Float32BufferAttribute(arr,key==='uv'?2:3))
 g.setIndex(new T.BufferAttribute(new Uint16Array(bytes(f).buffer),1))
 return cache[key]=g
}
// Thread, tendrils and embroidered plum blossoms in the robe's own UV space.
function brocade(){
 const el=document.createElement('canvas');el.width=el.height=1536
 const c=el.getContext('2d'),pi=Math.PI
 c.fillStyle='#fffdf7';c.fillRect(0,0,1536,1536)
 for(let i=0;i<1536;i+=2){
  c.fillStyle='rgba(46,42,27,.045)';c.fillRect(0,i,1536,1);c.fillRect(i,0,1,1536)
 }
 function leaf(x,y,a,w,h,fill){
  c.save();c.translate(x,y);c.rotate(a);c.fillStyle=fill;c.beginPath();c.ellipse(0,-h,w,h,0,0,2*pi);c.fill()
  c.lineWidth=1;c.strokeStyle='#f5df9a';c.stroke();c.restore()
 }
 function flower(x,y,r,shade){
  for(let i=0;i<6;i++)leaf(x,y,i*pi/3,.39*r,.64*r,shade)
  for(let i=0;i<6;i++)leaf(x,y,i*pi/3+.27,.18*r,.32*r,'#f3bc66')
  leaf(x,y+2,0,3,2,'#79362a')
 }
 // Separate sprays and paired wings instead of horizontal tiling at the bust.
 for(let i=0;i<52;i++){
  const x=90+i%7*221+46*Math.cos(i*4),y=134+Math.floor(i/7)*166+52*Math.sin(i*6.7)
  c.save();c.translate(x,y);c.rotate(1.45*Math.cos(i*2.9))
  c.globalAlpha=.77
  if(i%4===1){
   for(let k of [-1,1]){
    leaf(0,0,k*.96,13,22,'#3c6073');leaf(0,0,k*2.11,11,14,'#956137')
    leaf(0,-2,k*.96,8,18,'#c7a051');leaf(2*k,0,k*2.11,7,12,'#899e9e')
    for(let j=0;j<4;j++)leaf(k*(13+j*6),-15-j*2,0,1.7,2,'#583e2a')
    c.strokeStyle='#604632';c.lineWidth=1.7;c.beginPath();c.moveTo(0,-5);c.quadraticCurveTo(0,-19,k*9,-24);c.stroke()
   }
   leaf(0,13,0,3,11,'#533e2c')
  }else{
   c.strokeStyle='#716641';c.lineWidth=2
   c.beginPath();c.moveTo(-38,48);c.quadraticCurveTo(26,19,6,-34);c.moveTo(-16,34);c.quadraticCurveTo(-34,9,-27,-7);c.stroke()
   for(let k=0;k<4;k++)leaf(9-k*k*3,-12+k*12,(k%2?1:-1)*1.2,5,15,k%2?'#355d55':'#77834c')
   leaf(-24,16,-1.12,5.3,12,'#607454')
   flower(5,-33,17+i%8,['#b44343','#e3b569','#994654'][i%3])
   flower(-27,-7,10,'#e1937c');flower(32,-1,8,'#c6974d')
  }
  c.restore()
 }
 for(let i=0;i<48;i++){
  c.strokeStyle='#dcad66';c.lineWidth=2.7;c.strokeRect(i*32,1331,27,21);c.strokeRect(i*32+7,1336,13,10)
 }
 return new T.CanvasTexture(el)
}
const thread=brocade()
thread.colorSpace=T.SRGBColorSpace;thread.anisotropy=4
function material(map,r=.58,extra={}){
 if(typeof map==='string'){map=loader.load(map);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8}
 return new T.MeshPhysicalMaterial({map,roughness:r,vertexColors:true,side:T.DoubleSide,...extra})
}
const mats={
 face:material(skin,.67,{emissive:0x2a1712,emissiveIntensity:.2,clearcoat:.08,clearcoatRoughness:.62,sheen:.22,sheenColor:new T.Color(0xffd8c2),sheenRoughness:.85,envMapIntensity:.45}),
 eyes:material(eyes,.1,{clearcoat:.61,clearcoatRoughness:.104,envMapIntensity:.87}),
 lashes:material(lashes,.69,{alphaTest:.064,transparent:true,depthWrite:false,opacity:.81}),
 brows:material(brows,.69,{alphaTest:.04,transparent:true,opacity:.88}),
 hair:material(null,.48,{clearcoat:.17,clearcoatRoughness:.32,sheen:.4,sheenColor:new T.Color(0x7a5c3c),sheenRoughness:.55,envMapIntensity:.8}),
 pin:material(null,.26,{metalness:.62,envMapIntensity:1.25}),
 shoe:material(null,.5,{envMapIntensity:.4}),
 robe:material(thread,.55,{sheen:.9,sheenColor:new T.Color(0xdcc88e),sheenRoughness:.6,envMapIntensity:.42})
}
// Subtle variation in skin and soft light through the edge of the cheeks.
mats.face.onBeforeCompile=shader=>{
 shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
  float edge=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);
  float pore=fract(sin(dot(floor(vMapUv*3490.),vec2(.1613,1.7648)))*2153.34);
  vec3 warmth=vec3(1.,.965,.925);
  // Soft highlight rolloff retains the eyebrows and nose in daylight.
  vec3 adjusted=outgoingLight*warmth;
  outgoingLight=adjusted*(.984+.032*pore)/(1.+.27*adjusted)+edge*vec3(.041,.017,.01);
  #include <opaque_fragment>`)
}
// 由主控注入室内摄影棚环境贴图（PMREM），只作用于角色材质，不改变全园光照。
let heroEnvironment=null
export function setHeroEnvironment(env){
 heroEnvironment=env
 for(const m of Object.values(mats)){m.envMap=env;m.needsUpdate=true}
}
export function getHeroEnvironment(){return heroEnvironment}
mats.brows.onBeforeCompile=shader=>{
 shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',
  '#include <map_fragment>\n diffuseColor.a=1.0-pow(1.0-diffuseColor.a,5.5);')
}
// Undyed tabby weave for the child's tunic and leg bindings.
const weave=document.createElement('canvas');weave.width=weave.height=256
const warp=weave.getContext('2d')
warp.fillStyle='#fffcf7';warp.fillRect(0,0,256,256)
for(let i=0;i<256;i+=2){
 warp.fillStyle='rgba(61,40,23,'+(.048+.038*Math.sin(i*31))+')'
 warp.fillRect(i,0,1,256);warp.fillRect(0,i,256,1)
}
const cloth=mats.robe.clone()
cloth.map=new T.CanvasTexture(weave)
cloth.map.wrapS=cloth.map.wrapT=T.RepeatWrapping;cloth.map.repeat.set(5,6)
cloth.map.colorSpace=T.SRGBColorSpace;cloth.map.anisotropy=4
cloth.roughness=.83;cloth.sheen=.19;cloth.color.setHex(0xeee8df)
mats.linen=cloth
export function dress(body,arms,legs,hero,tone,boy=false){
 const head=new T.Group()
 head.position.y=1.425;body.add(head)
 if(!hero){
  const k=(tone%31)/30
  head.scale.set(.943+k*.106,.975+.052*(1-k),.989+.026*k)
 }
 function part(parent,id,mat=mats[id]){
  let g=meshData(id,boy)
  if(boy&&mat===mats.robe)mat=cloth
  if(tone&&mat===mats.robe){
   g=g.clone()
   const c=g.attributes.color,base=new T.Color(tone)
   for(let i=0;i<c.count;i++)if(c.getZ(i)>c.getX(i)*1.02&&c.getY(i)>.19){
    const a=c.getY(i)
    c.setXYZ(i,base.r*1.5*a,base.g*1.5*a,base.b*1.5*a)
   }
  }
  if(!hero&&(mat===mats.face||mat===mats.hair)){
   mat=mat.clone()
   mat.color.setHex(id==='face'?[0xf4d2bd,0xeec6a9,0xffeddf,0xffe0c9][tone%4]:[0xe7cabc,0xf6ece5,0xfff3e6][tone%3])
  }
  const ob=new T.Mesh(g,mat)
  ob.receiveShadow=true;ob.name=id;parent.add(ob)
  return ob
 }
 const crown=['face','eyes','lashes','brows','hair','pin'].map(id=>{
  let ob=part(head,id);ob.position.y=-head.position.y;return ob
 })
 // Shape keys follow the eyelid rims. Move the lashes with the lids and
 // retract the iris slightly at closure so it remains behind the upper lid.
 const blinking=[]
 if(hero)for(const [i,ob] of crown.entries()){
  if(![0,1,2].includes(i))continue
  const geom=ob.geometry.clone(),open=geom.attributes.position,closed=open.clone()
  for(let j=0;j<open.count;j++){
   const x=open.getX(j)/(boy?1.389:1),y=open.getY(j),z=open.getZ(j)/(boy?1.224:1),dx=(Math.abs(x)-.031)/.0168
   const dy=y-(boy?1.556:1.5487)-.0011*dx
   if(i===1){closed.setZ(j,open.getZ(j)+.006);continue}
   const weight=(1-T.MathUtils.smoothstep(Math.abs(dx),.69,1.08))*(1-T.MathUtils.smoothstep(Math.abs(dy),.0044,.013))*T.MathUtils.smoothstep(-z,.099,.107)
   closed.setY(j,y-weight*(dy+.0022))
   closed.setZ(j,open.getZ(j)-weight*.0019)
  }
  geom.morphAttributes.position=[closed]
  ob.geometry=geom;ob.updateMorphTargets();blinking.push(ob)
 }
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches
 const robe=part(body,'robe')
 let base=robe.geometry.attributes.position.array.slice()
 robe.geometry=robe.geometry.clone()
 arms.forEach((a,i)=>{
  part(a,i?'right':'left',mats.robe)
  part(legs[i],'shoe')
  if(boy){
   const pants=part(legs[i],'trouser',cloth)
   pants.geometry=pants.geometry.clone()
   const {position:p,normal:n}=pants.geometry.attributes
   const original=p.array.slice(),normals=n.array.slice()
   legs[i].userData.bend=(angle)=>{
    const c=Math.cos(angle),s=Math.sin(angle)
    for(let j=0;j<p.count;j++){
     const k=j*3,y=original[k+1],z=original[k+2],w=T.MathUtils.smoothstep(-y,.255,.44)
     if(!w)continue
     const ny=normals[k+1],nz=normals[k+2]
     p.setY(j,y+w*((c-1)*(y+.35)-s*z));p.setZ(j,z+w*(s*(y+.35)+(c-1)*z))
     n.setY(j,ny+w*((c-1)*ny-s*nz));n.setZ(j,nz+w*(s*ny+(c-1)*nz))
    }
    p.needsUpdate=n.needsUpdate=true
   }
  }
 })
 return function animate(phase,v,t,air=0,dist=0,seated=false){
  if(!reduced){
   const blink=1-T.MathUtils.smoothstep(Math.abs((t%4.23)-3.51),.015,.126)
   for(const ob of blinking)ob.morphTargetInfluences[0]=blink
  }
  const glance=reduced?0:Math.sin(.83*t)*Math.sin(t*.53)
  head.rotation.y=.224*glance+.062*v*Math.sin(phase-.25)
  head.rotation.z=.031*Math.sin(.84*t)-body.rotation.z*.77
  head.rotation.x=.019*Math.cos(t*1.9)-.063*air-.59*body.rotation.x
  crown[1].position.x=.00081*glance
  // A slight lag in the hanging beads follows the turn without moving the bun.
  if(!boy)crown[5].rotation.z=.0041*Math.sin(phase-.32)*v+.0018*glance
  crown[5].position.x=1.559*crown[5].rotation.z
  if(!hero){
   crown[0].geometry=meshData(dist>15?'faceDistant':'face')
   crown[4].geometry=meshData(dist>15?'hairDistant':'hair')
   for(let i of [1,2,3,5])crown[i].visible=dist<=15
   if(dist>24)return
  }
  const p=robe.geometry.attributes.position,stride=Math.sin(phase-.21)*v
  for(let i=0;i<p.count;i++){
   const x=base[i*3],y=base[i*3+1],z=base[i*3+2]
   if(y>.9)continue
   if(seated){
    const w=T.MathUtils.smoothstep(.92-y,0,boy?.34:.8)
    const front=T.MathUtils.smoothstep(-z,-.052,.124)
    const dy=boy?(.102+.174*front):.51
    const tint=robe.geometry.attributes.color
    const tie=boy&&tint.getZ(i)>tint.getX(i)
    const lift=tie?.027*T.MathUtils.smoothstep(.926-y,0,.093):0
    const Y=y+dy*w+.046*front*Math.sin(w*Math.PI)-.77+lift
    const Z=z-w*(boy?.075+front*.215:.427)-lift
    const lean=body.rotation.x*w
    p.setXYZ(i,x*(1+w*.107),.77+Y*Math.cos(lean)+Z*Math.sin(lean),Z*Math.cos(lean)-Y*Math.sin(lean))
    continue
   }
   if(boy){
    const weight=T.MathUtils.smoothstep(.96-y,0,.38)
    const speed=v*Math.sin(phase-3*y)
    const spread=air*.49+Math.abs(stride)*.4
    p.setXYZ(i,x*(1+.04*weight*v),y+weight*(air*.082+Math.abs(stride)*.024),z*(1+weight*spread)+weight*(.17*stride*x+.016*speed-.05*air))
    continue
   }
   const f=Math.max(0,(.86-y)/.74),flow=(1-air)*stride-air
   p.setXYZ(i,x*(1+.05*v*f+.045*air*f),y+f*(air*.049+Math.abs(stride)*.013),z*(1+f*(.39*air+.39*Math.abs(flow)))+f*(.203*flow*x/.27+.008*Math.sin(t*2+9*x)+.018*v*Math.cos(phase-4*y)))
  }
  p.needsUpdate=true
 }
}
