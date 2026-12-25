import {canopy} from './surfaces.js'
import * as T from 'three'
import {MarchingCubes} from 'three/addons/objects/MarchingCubes.js'
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js'
const {sin,cos,abs,PI,sqrt}=Math,tau=PI*2
const pigment=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
const mix=(a,b,t)=>new T.Color(a).lerp(new T.Color(b),t)
function patchwork(){
 const p=[],c=[],indices=[]
 function surface(rows,cols,vertex){
  for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
   let k=p.length/3,[x,y,z,col]=vertex(i/rows,j/cols)
   p.push(x,y,z);c.push(col.r,col.g,col.b)
   if(i*j)indices.push(k-cols-2,k-cols-1,k,k-cols-2,k,k-1)
  }
 }
 function finish(name){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('color',new T.Float32BufferAttribute(c,3))
  g.setIndex(indices);g.computeVertexNormals();g.name=name;return g
 }
 return {surface,finish}
}

// Folded blades, a slightly bent stem, three overlapping whorls and gold stamens.
function flowering(kind){
 const {surface,finish}=patchwork()
 const lotus=kind===3,rose=kind<3,base=[0x9b1735,0xd25963,0xbb671d,0xe75b89][kind]
 const tip=[0xff8191,0xfff4ef,0xffdb6a,0xfff4fa][kind]
 const h=lotus?.57:.77,lean=lotus?.023:.083
 surface(6,6,(t,u)=>[lean*t*t+.013*cos(tau*u),h*t,.013*sin(tau*u),mix(0x26411f,0x91a146,t)])
 if(rose)for(let i=0;i<15;i++){
  const a=i*2.4,t0=.089+i*.039,len=.42-.012*i+.051*cos(i)
  surface(6,4,(t,u)=>{
   const v=2*u-1,d=len*t,w=.107*v*(.75+.25*cos(i))*sin(t*PI)**.77*(1+.12*sin(t*17))
   const y=h*t0+.16*sin(t*2.76)-.051*t+.32*t0*t-.043*abs(v)*sin(t*PI)
   return [lean*t0*t0+d*cos(a)-w*sin(a),y,d*sin(a)+w*cos(a),mix(0x183d20,i%3?0x749438:0x97ad4a,.24+t*.51+.19*(v===0?1:0))]
  })
 }
 for(let row=0;row<3;row++){
  const n=(lotus?8:10)-row*2
  for(let i=0;i<n;i++){
   let a=tau*i/n+row*.74,r=(.172-.044*row)*(1+.086*sin(8*a+row))
   surface(6,8,(t,u)=>{
    const v=u*2-1,w=v*r*(lotus?.55:.65)*Math.pow(sin(t*(lotus?3.12:2.69)),.67)
    const d=.014+r*(t+.14*sin(t*PI))*(1-.19*v*v)
    const y=h+r*(.63*t-.36*t*t+.14*v*v*sin(t*2.4))+.045*row*t+(lotus?.12:.016)*t*t+.004*sin(a*3+v*5)*t*t
    return [lean+d*cos(a)-w*sin(a),y,d*sin(a)+w*cos(a),mix(base,tip,Math.min(1,t**1.5*.88+.1*abs(v)+.037*sin(a*8)))]
   })
  }
 }
 for(let i=0;i<19;i++){
  let a=i*2.4,d=.036*sqrt(i/19)
  surface(3,4,(t,u)=>{
   let r=.003+.0058*(t>.45?sin((t-.42)*5.34):0)
   return [lean+d*(1+t*.38)*cos(a)+r*cos(tau*u),h+(.122+.013*cos(5*a))*t,d*(1+t*.38)*sin(a)+r*sin(tau*u),mix(0xcd6519,0xffed7d,t)]
  })
 }
 return finish(lotus?'荷花':kind===2?'金盏':'芍药')
}
function pad(){
 const {surface,finish}=patchwork()
 surface(5,28,(t,u)=>{
  let a=u*(tau-.3),r=t*(.956+.037*cos(6*a)+.014*sin(a*15))
  return [cos(a)*r,.112*t*t+.047*sin(a*3)*t+.018*cos(a*7)*t,sin(a)*r,mix(0x365b2d,0x94b747,.21+.41*t+(Math.round(u*28)%2===0?.21:0))]
 })
 return finish('荷叶')
}
function tuft(){
 const {surface,finish}=patchwork()
 for(let i=0;i<34;i++){
  let a=i*2.399,high=.26+.39*abs(sin(i*6.13)),len=.77-high*.76
  surface(5,2,(t,u)=>{
   let w=.045*(1-t*t)*(2*u-1),d=len*(t**1.7+.12)
   return [d*cos(a)+w*sin(a),high*(1.66*t-.73*t*t)-abs(w)*.42,d*sin(a)-w*cos(a),mix(0x203921,i%4?0x95ad47:0xe1c552,t*.85)]
  })
 }
 return finish('萱草')
}

function relief(g,name,leaf=false){
 const p=g.attributes.position,c=[],uv=[]
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  let a=sin(6*x+sin(z*8))*cos(y*7-x)*cos(6*z)+.42*sin(x*13+y*22)*sin(15*z-y*4)
  let b=sin(38*x+29*y+sin(15*z))*cos(z*27-9*y)
  const s=1+(leaf?.152:.049)*a+(leaf?.043:.016)*b
  p.setXYZ(i,x*s,y*s,z*s)
  uv.push(x+.67*z,y+.35*z-.17*x)
  const v=.61+.18*y+.13*a+.119*b
  const color=leaf?mix(0x162f1d,0x7d9943,v):mix(0x383b38,0xc9c8b9,v)
  if(!leaf){
   const veins=abs(sin(y*19+2.27*sin(x*4+z*2)+.32*b))
   color.multiplyScalar(.84+.19*veins)
   if(y>.31&&a>.21)color.lerp(new T.Color(0x778544),Math.min(.79,a))
  }
  c.push(color.r,color.g,color.b)
 }
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();g.name=name
 return g
}
function crag(f){
 const m=new MarchingCubes(29,pigment,false,false,11000)
 m.isolation=0
 for(let i=0;i<m.field.length;i++){
  const x=(i%29-14.5)/14.5,y=(Math.floor(i/29)%29-14.5)/14.5,z=(Math.floor(i/841)-14.5)/14.5
  let X=x-.105*sin(y*6+f),Z=z-.077*sin(4*y+f)
  const ridge=.11*sin(7*y+x*6+f)*cos(z*7)+.065*cos(y*19+z*9)*sin(12*x)+.027*sin(y*28+27*z)*cos(x*29)
  let shell=.66-Math.hypot(X,.79*y,Z*1.19)+ridge
  // Scoop passages from two directions so that sky is visible through the rock.
  let hole1=Math.hypot(x+.16*cos(f)+.075*sin(z*7),y-.21)-.19
  let hole2=Math.hypot(x-.26,y+.28+.07*sin(z*6))-.142
  let hole3=Math.hypot(z-.135*cos(x*7),y+.155)-.14
  m.field[i]=Math.min(.815-Math.max(abs(x),abs(y),abs(z)),shell,hole1,hole2,hole3)
 }
 m.update()
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(m.geometry.attributes.position.array.slice(0,3*m.count),3))
 m.geometry.dispose()
 return relief(mergeVertices(g,.0004),'玲珑湖石')
}
function boulder(leaf=false){
 let g=new T.IcosahedronGeometry(1,leaf?6:4)
 g.deleteAttribute('normal');g.deleteAttribute('uv')
 return relief(mergeVertices(g),leaf?'修剪灌木':'溪石',leaf)
}

export function planting({texture,stamp,block,ao,box,beam,ball,cyl,local}){
 const blooms=[0,1,2,3].map(flowering),rocks=[crag(0),crag(2)],pebble=boulder(),bush=boulder(true)
 const lily=pad(),grass=tuft()
 let seed=301
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function grain(leaf){
  const map=texture(512,(ctx,n)=>{
   let im=ctx.createImageData(n,n),a=im.data
   let seed=505,rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
   const noise=Float32Array.from({length:256*256},()=>rand()-.5)
   function field(x,y,k){
    x*=k;y*=k
    const i=x|0,j=y|0,u=x-i,v=y-j,I=(i+1)%k,J=(j+1)%k
    return (noise[i+j*256]*(1-u)+noise[I+j*256]*u)*(1-v)+(noise[i+J*256]*(1-u)+noise[I+J*256]*u)*v
   }
   for(let i=0;i<n*n;i++){
    const x=i%n/n,y=(i/n|0)/n
    const folds=field(x,y,5)+field(x,y,13)*.46+field(x,y,32)*.29
    const grain=field(x,y,77)+field(x,y,235)*.71
    const fissure=abs(sin(tau*(x+2*y+.31*folds+.026*grain)))
    let tone=leaf?181+folds*96+grain*117+rand()*39:208+folds*76+grain*55-(fissure<.102?55:0)+rand()*23
    a[4*i]=tone;a[4*i+1]=tone;a[4*i+2]=tone;a[4*i+3]=255
   }
   ctx.putImageData(im,0,0)
   if(leaf)for(let i=0;i<15938;i++){
    let s=166+rand()*88
    ctx.fillStyle='rgb('+s+','+s+','+(s*.83)+')';ctx.beginPath();ctx.ellipse(rand()*n,rand()*n,2+rand()*4,1+rand()*1.8,rand()*PI,0,tau);ctx.fill()
   }
  },leaf?1.28:1.16)
  return new T.MeshStandardMaterial({map,vertexColors:true,roughness:.86,bumpMap:map,bumpScale:leaf?.013:.036,side:T.DoubleSide})
 }
 const tuftCard=new T.PlaneGeometry(),leafSpray=new T.MeshLambertMaterial({map:texture(512,canopy),side:T.DoubleSide,alphaTest:.43})
 const weathered=grain(false),needles=grain(true)
 function stone(x,y,z,w,h,d,c){
  stamp(pebble,x,y,z,w,h,d,new T.Color(c).multiplyScalar(1.46),random()*PI,random()*.39,random()*.3,weathered)
 }
 function scholar(x,y,z,w,h,d,a=0){
  stamp(rocks[Math.floor(random()*2)],x,y,z,w,h,d,0xffffff,a,0,.09*sin(x),weathered)
  ao(x,z,w*2.38,d*2.14)
  block(x,z,w*.87,d*.78,y+h*.66)
 }
 function flower(x,y,z,s,kind=0,a=random()*tau){
  stamp(blooms[kind],x,y,z,s,s,s,0xffffff,a,0,(random()-.5)*.32,pigment)
 }
 function reed(x,z,s=1,y=.024){
  stamp(grass,x,y,z,s,s,s,0xffffff,random()*tau,0,0,pigment)
 }
 function lotus(x,z,s,bloom){
  stamp(lily,x,-.537+random()*.063,z,s,s,s,0xffffff,random()*tau,.029,0,pigment)
  if(bloom)flower(x,-.508,z,.94+random()*.56,3)
 }
 function bed(x,z,kind=0,n=8,size=1){
  ao(x,z,3.57*size,2.46*size)
  cyl(x,.058,z,1.19*size,.112,0x907a5e,.98,36,.868*size)
  cyl(x,.117,z,1.084*size,.024,0x564a32,1,36,.786*size)
  for(let i=0;i<16;i++){
   let a=i*PI/8
   stone(x+1.133*size*cos(a),.116,z+.833*size*sin(a),.262*size,.089,.196*size,i%3?0xc6b698:0x9e9177)
  }
  for(let j=0;j<n;j++){
   let a=2.399*j,b=Math.sqrt(j/n)*size
   const u=x+b*cos(a)*1.06,v=z+b*sin(a)*.75
   flower(u,.117,v,(.79+random()*.47)*size,j%5===3?(kind+1)%3:kind)
   if(j%2===0)reed(u,v,size*(.6+random()*.66),.113)
  }
  for(let k of [-1,1])stone(x+size*.84*k,.096,z+.6*size,.37*size,.234*size,.27*size,0xd7cbb7)
 }
 function topiary(x,z,s=1,n=4){
  local(x,z,random()*PI,()=>{
   cyl(0,.094*s,0,.67*s,.18*s,0xaf9a77,.98,32)
   cyl(0,.463*s,0,.475*s,.64*s,0xe8dac0,1.42,32)
   for(let [y,r,h,c] of [[.205,.55,.07,0xf9efd8],[.249,.543,.033,0x967b57],[.75,.693,.061,0xc5a271],[.824,.721,.091,0xffefd7],[.863,.615,.033,0x513c27]]){
    cyl(0,y*s,0,r*s,h*s,c,1,36)
   }
   for(let j=0;j<20;j++){
    const a=tau*j/20,u=cos(a)*s,v=sin(a)*s
    beam(.51*u,.29*s,.51*v,.663*u,.71*s,.663*v,.033*s,0xfff7de)
   }
   beam(0,.84*s,0,.076*s,2.43*s,0,.133*s,0x523a27,.53)
   for(let j=0;j<n+1;j++){
    const a=2.39*j,w=(.81-.075*j)*s,h=(1.55+.437*j)*s
    const X=cos(a)*.316*s,Z=sin(a)*.316*s
    beam(0,1.22*s,0,X,h,Z,.069*s,0x714c32,.57)
    stamp(bush,X,h,Z,w*.85,w*.57,w*.85,0xabbdb6,a,.1,0,needles)
    for(let k=0;k<5;k++){
     const b=k*tau/5+a
     stamp(bush,X+.63*w*cos(b),h+.136*w*sin(k*3),Z+.63*w*sin(b),w*.39,w*.32,w*.4,0x90a68b,b,0,0,needles)
     for(let t=0;t<4;t++){
      const q=b+t*.53
      stamp(tuftCard,X+.725*w*cos(q),h+w*(.22+.23*sin(t*4+k)),Z+.725*w*sin(q),w*1.16,w*.862,1,[0x65813c,0x547136,0x3a5726,0x617c40][t],-q,1.13-.53*t,b,leafSpray)
     }
    }
   }
   for(let j=0;j<3;j++)reed(.32*s*cos(2.1*j),.32*s*sin(2.1*j),.69*s,.86*s)
   ao(0,0,3.73*s,3.73*s);block(0,0,s*1.26,s*1.26,4.5*s)
  })
 }
 return {topiary,bed,reed,flower,lotus,stone,scholar}
}
