import * as T from 'three'
import models from './workshop.json'
const cache={}
const bytes=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0))
export function model(name){
 if(cache[name])return cache[name]
 const [body,faces]=models[name],data=new DataView(bytes(body).buffer),p=[],n=[],tint=[]
 for(let i=0;i<data.byteLength;i+=18){
  for(let j=0;j<3;j++){
   p.push(data.getFloat32(i+j*4,true))
   n.push(data.getInt8(i+12+j)/127)
   tint.push(Math.pow(data.getUint8(i+15+j)/255,2.2))
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geo.setAttribute('normal',new T.Float32BufferAttribute(n,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(tint,3))
 geo.setIndex(new T.BufferAttribute(new Uint16Array(bytes(faces).buffer),1))
 return cache[name]=geo
}
export const carved=new T.MeshStandardMaterial({vertexColors:true,roughness:.62,side:T.DoubleSide})
export function dress(body,arms){
 for(let child of body.children)if(child.isMesh)child.visible=false
 const robe=new T.Mesh(model('robe'),new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.72}))
 body.add(robe)
 let base=robe.geometry.attributes.position.array.slice()
 robe.geometry=robe.geometry.clone()
 arms.forEach((a,i)=>{
  a.clear();a.position.set(i?.19:-.19,1.332,0);a.rotation.z=i?.055:-.055
  a.add(new T.Mesh(model(i?'right':'left'),robe.material))
 })
 return function animate(phase,v,t,air=0){
  const p=robe.geometry.attributes.position
  const stride=Math.sin(phase)*v
  for(let i=0;i<p.count;i++){
   const x=base[i*3],y=base[i*3+1],z=base[i*3+2]
   if(y>.9)continue
   const f=Math.max(0,(.8-y)/.65)
   const lift=air*.076+Math.abs(stride)*.024
   const flow=(1-air)*stride+air
   p.setXYZ(i,x*(1+.05*v*f+.045*air*f),y+f*lift,z*(1+f*(.174*air+.17*Math.abs(flow)))+f*(.225*flow*x/.3+.015*Math.sin(t*2+9*x)))
  }
  p.needsUpdate=true
 }
}
