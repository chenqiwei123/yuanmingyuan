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
