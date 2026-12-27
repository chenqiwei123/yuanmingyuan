import * as T from 'three'
import shapes from './portrait.json'
import skin from '../assets/portrait/face.jpg'
import eyes from '../assets/portrait/eyes.jpg'
import brows from '../assets/portrait/eyebrow001.png'
import lashes from '../assets/portrait/eyelashes01.png'

const cache={},loader=new T.TextureLoader()
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
function meshData(id){
 if(cache[id])return cache[id]
 const [v,f]=shapes[id],data=new DataView(bytes(v).buffer),p=[],n=[],tint=[],uv=[]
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
 return cache[id]=g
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
 for(let row=0;row<9;row++)for(let j=0;j<8;j++){
  c.save();c.translate((j+.5*(row%2))*192,134+row*134)
  c.globalAlpha=row===1||row===4||row===8?.92:.34
  c.strokeStyle='#82602e';c.lineWidth=2.4
  c.beginPath();c.moveTo(-93,35);c.bezierCurveTo(-32,46,-28,-63,55,-37);c.quadraticCurveTo(92,-18,60,9);c.stroke()
  for(let i=0;i<6;i++)leaf(-75+i*13,33-i*9,(i%2?1:-1)*1.18,5,15,i%2?'#476358':'#987837')
  flower(19,-38,16,'#be6453');flower(56,8,10,'#c49651');flower(-54,19,9,'#f4dc95')
  c.restore()
 }
 for(let v of [.133,.171,.52,.54,.863]){
  let y=1536*(1-v)
  for(let i=0;i<48;i++){c.strokeStyle='#be8a45';c.lineWidth=3;c.strokeRect(i*32,y,27,14);c.strokeRect(i*32+7,y+4,12,5)}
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
 face:material(skin,.6,{emissive:0x2a1712,emissiveIntensity:.2,clearcoat:.08,clearcoatRoughness:.62,sheen:.22,sheenColor:new T.Color(0xffd8c2),sheenRoughness:.85,envMapIntensity:.45}),
 eyes:material(eyes,.1,{clearcoat:1,clearcoatRoughness:.04,envMapIntensity:1.35}),
 lashes:material(lashes,.6,{alphaTest:.19}),
 brows:material(brows,.69,{alphaTest:.04,transparent:true,opacity:.88}),
 hair:material(null,.4,{clearcoat:.34,clearcoatRoughness:.32,sheen:.4,sheenColor:new T.Color(0x7a5c3c),sheenRoughness:.55,envMapIntensity:.8}),
 pin:material(null,.26,{metalness:.62,envMapIntensity:1.25}),
 shoe:material(null,.5,{envMapIntensity:.4}),
 robe:material(thread,.55,{sheen:.9,sheenColor:new T.Color(0xdcc88e),sheenRoughness:.6,envMapIntensity:.42})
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
export function dress(body,arms,legs,hero,tone){
 const head=new T.Group()
 head.position.y=1.425;body.add(head)
 function part(parent,id,mat=mats[id]){
  let g=meshData(id)
  if(tone&&mat===mats.robe){
   g=g.clone()
   const c=g.attributes.color,base=new T.Color(tone)
   for(let i=0;i<c.count;i++)if(c.getZ(i)>c.getX(i)*1.02){
    const a=c.getY(i)
    c.setXYZ(i,base.r*3*a,base.g*3*a,base.b*3*a)
   }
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
   const x=open.getX(j),y=open.getY(j),z=open.getZ(j),dx=(Math.abs(x)-.031)/.0168
   const dy=y-1.5487-.0011*dx
   if(i===1){closed.setZ(j,z+.006);continue}
   const weight=(1-T.MathUtils.smoothstep(Math.abs(dx),.69,1.08))*(1-T.MathUtils.smoothstep(Math.abs(dy),.0044,.013))*T.MathUtils.smoothstep(-z,.099,.107)
   closed.setY(j,y-weight*(dy+.0022))
   closed.setZ(j,z-weight*.0019)
  }
  geom.morphAttributes.position=[closed]
  ob.geometry=geom;ob.updateMorphTargets();blinking.push(ob)
 }
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches
 const robe=part(body,'robe')
 let base=robe.geometry.attributes.position.array.slice()
 if(hero)robe.geometry=robe.geometry.clone()
 arms.forEach((a,i)=>{
  part(a,i?'right':'left',mats.robe)
  part(legs[i],'shoe')
 })
 return function animate(phase,v,t,air=0,dist=0){
  if(!reduced){
   const blink=1-T.MathUtils.smoothstep(Math.abs((t%4.23)-3.51),.015,.126)
   for(const ob of blinking)ob.morphTargetInfluences[0]=blink
  }
  head.rotation.y=.056*Math.sin(1.6*t)+.049*v*Math.cos(phase)
  head.rotation.x=.017*Math.cos(t*1.9)-.063*air
  if(!hero){
   crown[0].geometry=meshData(dist>15?'faceDistant':'face')
   crown[4].geometry=meshData(dist>15?'hairDistant':'hair')
   for(let i of [1,2,3,5])crown[i].visible=dist<=15
   if(dist>24)return
  }
  const p=robe.geometry.attributes.position,stride=Math.sin(phase)*v
  for(let i=0;i<p.count;i++){
   const x=base[i*3],y=base[i*3+1],z=base[i*3+2]
   if(y>.9)continue
   const f=Math.max(0,(.86-y)/.74),flow=(1-air)*stride-air
   p.setXYZ(i,x*(1+.05*v*f+.045*air*f),y+f*(air*.049+Math.abs(stride)*.013),z*(1+f*(.215*air+.237*Math.abs(flow)))+f*(.195*flow*x/.29+.012*Math.sin(t*2+9*x)))
  }
  p.needsUpdate=true
 }
}
