import {sculpt} from './heads.js'
import * as T from 'three'
const {sin,cos,PI}=Math,TAU=2*PI
const limestone=new T.MeshStandardMaterial({vertexColors:true,roughness:.824,side:T.DoubleSide})
const cast=new T.MeshStandardMaterial({vertexColors:true,metalness:.605,roughness:.341,envMapIntensity:1.23,side:T.DoubleSide})
// The moulded patina is attached to local coordinates so turning the camera
// does not move the cast grain or the faint mineral streaks.
cast.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 localCast;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocalCast=position;')
 s.fragmentShader='varying vec3 localCast;\n'+s.fragmentShader.replace('#include <color_fragment>',`
  #include <color_fragment>
  vec3 p=localCast;
  float m=sin(36.*p.x+sin(p.z*48.))*sin(p.y*59.+p.z*51.)+.46*sin(dot(p,vec3(135.,128.,166.)));
  float grain=sin(dot(p,vec3(547.,234.,310.)))*cos(dot(p,vec3(120.,765.,267.))+m*5.);
  diffuseColor.rgb*=.936+.083*m+.09*grain;
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.053,.097,.064),smoothstep(.72,1.31,m+grain*.48)*.54);
  `).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor+=.054*m+.07*grain;')
}
// Curved sections run from the nape to the water outlet. Colour and relief
// share the local coordinates, so the patina follows each casting.
export function effigy(stamp,id){
 const p=[],idx=[],col=[],v=(...a)=>new T.Vector3(...a)
 const bronze=0x81503c
 const attire=0xd4c8b3,fold=0xf4ebd8
 function finish(material){
  const geo=new T.BufferGeometry()
  geo.name=(material===cast?'铜首':'石身')+'鼠牛虎兔龙蛇马羊猴鸡狗猪'[id]
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(col,3))
  geo.setIndex(idx);geo.computeVertexNormals()
  stamp(geo,0,0,0,1,1,1,0xffffff,0,0,0,material)
  p.length=idx.length=col.length=0
 }
 function grid(n,m,tone,fn,wear=0){
  const base=p.length/3
  const tint=new T.Color(tone),oxide=new T.Color(0x527268)
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
   const a=i/n,b=j/m,q=fn(a,b)
   p.push(q.x,q.y,q.z)
   const grain=sin(q.x*64+cos(q.z*78))*cos(q.y*45+sin(q.x*44))+.39*sin(q.y*181+q.z*123)
   col.push(...tint.clone().lerp(oxide,wear*Math.max(0,grain)).multiplyScalar(.94+.089*grain).toArray())
   const k=base+j*(n+1)+i
   if(i*j)idx.push(k-n-2,k-n-1,k,k-n-2,k,k-1)
  }
 }
 function ell(x,y,z,w,h,d,tone,r=0){
  grid(w>.075?32:16,w>.075?20:10,tone,(a,b)=>{
   const t=TAU*a,f=PI*(b-.5),X=w*cos(f)*sin(t),Y=h*sin(f)
   return v(x+X*cos(r)-Y*sin(r),y+Y*cos(r)+X*sin(r),z+d*cos(t)*cos(f))
  },.15)
 }
 function line(path,size,tone,n=12,sides=6){
  const curve=new T.CatmullRomCurve3(path.map(q=>v(...q)))
  const {normals,binormals}=curve.computeFrenetFrames(n,false)
  grid(sides,n,tone,(a,b)=>{
   const j=Math.round(b*n),r=typeof size==='function'?size(b):size
   return curve.getPointAt(b).addScaledVector(normals[j],r*sin(TAU*a)).addScaledVector(binormals[j],r*cos(TAU*a))
  },.12)
 }
 function profile(rows,tone,pleat=0){
  const section=new T.CatmullRomCurve3(rows.map(q=>v(...q)))
  grid(64,32,tone,(a,b)=>{
   const q=section.getPoint(b),t=a*TAU
   const fl=pleat*(cos(11*t+4*b)*.65+sin(22*t-7*b)*.32+sin(31*t+b)*.15)
   return v((q.x+fl)*sin(t),q.y,(q.z+fl)*cos(t))
  },.35)
 }
 // Seated figure in a crossed robe, with raised knees, draped sleeves and fingers.
 profile([[.43,1.39,.38],[.409,1.457,.356],[.293,1.569,.319],[.238,1.742,.236],[.321,1.941,.213],[.2,2.024,.174],[.138,2.081,.139]],attire,.024)
 for(let k of [-1,1]){
  ell(.251*k,1.551,.177,.196,.154,.207,attire)
  for(let j=0;j<4;j++){
   line([[.407*k,1.57,.228],[.322*k,1.514+j*.026,.38],[.15*k,1.46+j*.038,.371]],.008,fold)
  }
  line([[.199*k,1.944,-.011],[.339*k,1.891,.043],[.382*k,1.727,.124],[.254*k,1.667,.298],[.139*k,1.695,.358]],t=>.109+.029*sin(PI*t)+t*.018,attire,28,18)
  for(let j=0;j<4;j++)line([[.29*k,1.991-j*.021,.068],[.406*k,1.831-j*.023,.221],[.303*k,1.777-j*.049,.412],[.173*k,1.764-j*.038,.476]],.0075,fold)
  ell(.129*k,1.702,.376,.074,.148,.143,fold,.12*k)
  ell(.093*k,1.696,.402,.079,.095,.089,0xb4a78e)
  for(let j=0;j<4;j++)line([[.104*k,1.662+j*.023,.443],[.068*k,1.657+j*.023,.473],[.006*k,1.661+j*.023,.465]],.0146,attire,8)
  line([[.126*k,2.048,.096],[.122*k,1.966,.21],[0,1.827,.251],[-.097*k,1.755,.237]],.023,fold)
 }
 // The surviving heads are copper. Their seated bodies were carved stone.
 finish(limestone)
 profile([[.16,1.977,.136],[.166,2.047,.161],[.186,2.16,.178],[.163,2.274,.131]],bronze)
 sculpt(id,{ell,line,grid,v})
 finish(cast)
}
