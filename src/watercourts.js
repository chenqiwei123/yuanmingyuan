import * as T from 'three'
import {bridgeProfile} from './park.js'
const {sin,cos,PI}=Math

// 曲院风荷. Nine real openings, a continuous intrados and a ring of cut voussoirs.
// The count comes from the painting. Rise, pier spacing and carvings are interpretive.
export function lotusBridge(len,{stamp,box,cyl,ball,block}){
 const y=z=>bridgeProfile(z,len),pitch=len/9,r=pitch*.421
 const side=new T.Shape()
 side.moveTo(-len/2,-1.42)
 for(let i=-4;i<=4;i++){
  const center=i*pitch,rise=y(center)+.053
  side.lineTo(center-r,-1.42)
  for(let j=0;j<=17;j++){
   const a=PI*j/17,b=PI*(j+1)/17
   const u=center-r*cos(a),v=-.622+rise*sin(a)
   side.lineTo(u,v)
   if(j===17)continue
   const U=center-r*cos(b),V=-.622+rise*sin(b)
   const slope=Math.atan2(V-v,U-u)
   for(const s of [-1,1]){
    const h=j===8?.309:.256
    box(s*2.532,(v+V+h*cos(slope))*.5,(u+U-h*sin(slope))*.5,
     .196,h,Math.hypot(U-u,V-v)-.013,j===8?0xffefd0:j%2?0xe4dac3:0xd8ceba,0,-slope)
   }
  }
  side.lineTo(center+r,-1.42)
 }
 side.lineTo(len/2,-1.42)
 for(let i=72;i>=0;i--){
  const z=len*(i/72-.5)
  side.lineTo(z,y(z)-.16)
 }
 side.closePath()
 const stone=new T.ExtrudeGeometry(side,{bevelEnabled:false,depth:5.04})
 stone.translate(0,0,-2.52)
 stamp(stone,0,0,0,1,1,1,0xb9ae99,-PI/2)
 for(let i=0;i<=36;i++){
  const z=len*(i/36-.5),Z=z+len/36,h=y(z),H=y(Z)
  for(const s of [-1,1]){
   const x=s*2.44
   box(x,h+.475,z,.254,.95,.241,0xd5cbb5)
   box(x,h+.932,z,.314,.092,.307,0xe8dec8)
   cyl(x,h+1.042,z,.136,.15,0xdad0b9,.75,12)
   ball(x,h+1.141,z,.118,.134,.118,0xe8dfce)
   if(i%4===0){
    box(s*2.606,(h-1.4)/2,z,.379,h+1.12,.556,0xbeb39d)
    box(s*2.62,h-.341,z,.465,.128,.616,0xeadecc)
   }
   if(i===36)continue
   const a=-Math.atan2(H-h,Z-z),mid=(h+H)/2,m=(z+Z)/2,d=Math.hypot(H-h,Z-z)
   if(s===1)box(0,mid-.089,m,5.45,.178,d+.001,i%3?0xded2bf:0xe3dbc9,0,a)
   box(x,mid+.146,m,.229,.198,d-.22,0xc1b6a0,0,a)
   box(x,mid+.77,m,.177,.132,d-.218,0xe5deca,0,a)
   for(const t of [-.24,0,.24]){
    const Y=mid+(H-h)*t,q=m+(Z-z)*t
    cyl(x,Y+.475,q,.068,.491,0xe8dfcf,.8,8)
    cyl(x,Y+.394,q,.083,.207,0xd2c6b4,.64,8)
   }
  }
 }
 for(const s of [-1,1])block(s*2.45,0,.246,len,2.7)
}

// 澹泊宁静. Three rows of seven square bays plus six pairs linking them.
// 4.48 m bays, a 1.28 m gallery and four paved light wells based on the excavations.
export function fieldHouse({box,block,local,hip,platform,stair,cyl,sign,beam,stamp,pave}){
 const bay=4.48,L=bay*7,B=L/2+1.28,wood=0x78513c,wall=0xdbc7a4
 box(0,.245,0,B*2,.49,B*2,0x998978)
 box(0,.513,0,B*2+.14,.074,B*2+.14,0xd4c7b4)
 platform(0,0,B*2+.14,B*2+.14,.55)
 pave(0,0,B*2-.12,B*2-.12,0xa59b8d,.556)
 for(let s of [-1,1])for(let t of [-1,1]){
  local(s*1.5*bay,t*1.5*bay,0,()=>{
   box(0,.566,0,4.115,.017,4.115,0x4d4941)
   for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
    box(i*.76,.579,j*.76,.748,.028,.748,(i+j)%2?0xa59d8d:0xbcb3a4)
   }
  })
 }
 function row(n){
  const w=bay*n
  box(0,2.312,0,w,3.497,bay,wall)
  block(0,0,w,bay,5.24)
  for(let s of [-1,1])local(0,0,s===1?0:PI,()=>{
   for(let j=0;j<=n;j++){
    const x=j*bay-w/2
    cyl(x,2.35,3.283,.132,3.6,wood,.887,12)
    cyl(x,.716,3.283,.222,.32,0xb5afa0,.81,12)
    box(x,3.854,3.283,.424,.36,.33,0x543f32)
    box(x,2.283,2.236,.189,3.46,.207,wood)
    if(j===n)continue
    const X=x+bay/2,isDoor=j===(n-1)/2
    box(X,2.274,2.258,3.89,2.927,.093,wood)
    for(let k=-2;k<2;k++){
     const u=X+(k+.5)*.936
     box(u,2.617,2.323,.803,1.88,.058,0x324338)
     for(let h=-2;h<=2;h++){
      box(u+h*.154,2.617,2.37,.028,1.863,.048,0xb68858)
      box(u,2.617+h*.393,2.37,.801,.031,.049,0xb68858)
     }
     box(u,1.264,2.344,.793,.653,.086,0x976548)
     if(isDoor)box(u,.792,2.35,.819,.251,.086,wood)
    }
    if(!isDoor)box(X,.964,2.388,3.852,.774,.213,wall)
    box(X,3.99,3.28,bay,.282,.31,0x504a36)
   }
  })
  hip(w+2.93,7.41,4.03,2.04,0x545446,n===7?.872:.65)
 }
 for(let i=-1;i<=1;i++){
  local(0,i*bay*3,0,()=>row(7))
  for(const s of [-1,1])local(i*3*bay,s*bay*1.5,PI/2,()=>row(2))
 }
 for(let i=0;i<4;i++)local(0,0,i*PI/2,()=>stair(0,B+.226,.55,4.2,3,.36))
 box(0,3.709,B+.124,3.212,.884,.161,wood)
 sign('澹泊宁静',0,3.709,B+.214,2.975,.749)
 // A clump shares one mesh with all plants in the two northern plots.
 const pos=[],uv=[]
 for(let i=0;i<13;i++){
  let a=i*2.4,h=.518+.19*sin(5*i),spread=.116+.145*(.5+.5*cos(i*7))
  for(let j=0;j<3;j++){
   const point=(t,s)=>[spread*sin(a)*t*t+s*.024*cos(a)*(1-t),h*t*(1.26-.29*t),spread*cos(a)*t*t-s*.024*sin(a)*(1-t)]
   let t=j/3,u=(j+1)/3
   pos.push(...point(t,1),...point(t,-1),...point(u,1),...point(t,-1),...point(u,-1),...point(u,1))
   uv.push(0,t,1,t,0,u,1,t,1,u,0,u)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.computeVertexNormals()
 geo.name='稻丛'
 for(const s of [-1,1])local(s*8.66,-26,0,()=>{
  box(0,.028,0,15.8,.067,9.9,0x665436)
  for(const k of [-1,1]){
   box(0,.117,k*5.09,16.31,.265,.361,0x968352)
   box(k*7.99,.115,0,.31,.244,10,0x98874f)
  }
  for(let i=-15;i<=15;i++)for(let j=-9;j<=9;j++){
   const x=i*.498+.053*sin(i+j),z=j*.491,t=i*19.4+j*7.1
   stamp(geo,x,.062,z,1,.934+.155*cos(t),1,sin(t)>.2?0x969337:0x79812c,t)
   if(j%2===0)beam(x,.535,z,x+.138*cos(t),.762+.073*sin(t),z+.122*sin(t),.03,0xc59e48,.524)
  }
 })
}