import {RGBELoader} from 'three/addons/loaders/RGBELoader.js'
import skies from '../assets/surfaces/kloppenheim_06_puresky_2k.hdr'
import {groves} from './grove.js'
import {westCourt,carp} from './western.js'
import {masonry,tileRows} from './masonry.js'
import {finishes,canopy} from './surfaces.js'
import {craft} from './craft.js'
import {planting} from './flora.js'
import {footways,sweepingStairs} from './ground.js'
import {detailing} from './details.js'
import {layout,terrain,places} from './park.js'
import {gardens} from './gardens.js'
import {basin,waterworks} from './water.js'
import {viewingCourt} from './viewcourt.js'
import {waterfowl} from './wildlife.js'
import {model,carved} from './workshop.js'
import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'
const pi=Math.PI, tau=2*pi, {sin,cos,abs,sqrt}=Math
let seed=183
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
function texture(n,draw,repeat=1){
 const canvas=document.createElement('canvas'); canvas.width=canvas.height=n
 const ctx=canvas.getContext('2d');draw(ctx,n)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace; map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(repeat,repeat);map.anisotropy=4
 return map
}
function noise(c,n,amt){
 let im=c.getImageData(0,0,n,n)
 for(let i=0;i<im.data.length;i+=4){
  let d=(rand()-.5)*amt
  for(let j=0;j<3;j++)im.data[i+j]+=d
 }
 c.putImageData(im,0,0)
}
const white=0xe6e1d8,lit=0xfff8ec,trim=0xb4aaa0,shade=0x8f877f,bronze=0x534738,
gold=0xe9b656,red=0xa73924,teal=0x14635d,roof=0x324e53,black=0x213239,glass=0x304743
export function build(scene,renderer){
 const ancient=new T.Group(),ruins=new T.Group(),common=new T.Group()
 scene.add(common,ancient,ruins)
 let group=common,zone='core'
 const plan=layout(),districts=new Map()
 const meshZone=(x,z)=>zone=x===undefined?'core':Math.floor(x/125)+','+Math.floor(z/125)
 const batches=new Map(),geos={},obj=new T.Object3D(),base=new T.Matrix4()
 const sphere=new T.SphereGeometry(1,10,7),cube=new T.BoxGeometry(),quad=new T.PlaneGeometry()
 const surface=finishes(),solid=surface.stone
 const matte=new T.MeshLambertMaterial({side:T.DoubleSide})
 const brass=new T.MeshStandardMaterial({roughness:.36,metalness:.26})
 const lantern=new T.MeshBasicMaterial()
 const cylinder=(n=12,t=1)=>geos[n+'-'+t]??=new T.CylinderGeometry(t,1,1,n)
 const stamp=(geo,x,y,z,w,h,d,c,a=0,b=0,r=0,m=solid)=>{
  obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(b,a,r,'YXZ');obj.updateMatrix()
  const matrix=new T.Matrix4().multiplyMatrices(base,obj.matrix)
  const cell=geo.name?'near,'+Math.floor(matrix.elements[12]/40)+','+Math.floor(matrix.elements[14]/40):zone
  let key=cell+'_'+group.id+'-'+geo.id+'-'+m.id
  if(!batches.has(key))batches.set(key,{zone:cell,group,geo,m,values:[]})
  batches.get(key).values.push([matrix,c])
 }
 function local(x,z,a,f,y=0){
  const old=base.clone()
  base.multiply(new T.Matrix4().makeTranslation(x,y,z)).multiply(new T.Matrix4().makeRotationY(a))
  f();base.copy(old)
 }
 function at(x,y,z){return new T.Vector3(x,y,z).applyMatrix4(base)}
 const box=(x,y,z,w,h,d,c,a=0,b=0,r=0,m)=>stamp(cube,x,y,z,w,h,d,c,a,b,r,m)
 const cyl=(x,y,z,w,h,c,t=1,n=12,d=w,m)=>stamp(cylinder(n,t),x,y,z,w,h,d,c,0,0,0,m)
 const ball=(x,y,z,w,h,d,c,a=0,b=0,r=0,m=matte)=>stamp(sphere,x,y,z,w,h,d,c,a,b,r,m)
 const {frieze,lantern:hang}=detailing(texture,stamp,quad,cube,box,cyl,ball)
 const {bay,baluster,rosette,screen}=masonry({stamp,box,texture,quad})
 const tileGlaze=new T.MeshStandardMaterial({roughness:.37,side:T.DoubleSide})
 const pools=[],blocks=[],jets=[],maze=[],trees=[]
 function block(x,z,w,d,h=8){
  const p=at(x,0,z),e=base.elements
  blocks.push({x:p.x,z:p.z,rx:(abs(e[0])*w+abs(e[8])*d)/2,rz:(abs(e[8])*w+abs(e[0])*d)/2,h,group})
 }
 const ground=footways(at,()=>group,blocks),{platform}=ground
 const turf=surface.grass,paveM={}
 function pave(x,z,w,d,c=0xd7c6a6,y=.016){
  let key=w+'-'+d
  if(!paveM[key])paveM[key]=surface.paving(w,d)
  stamp(quad,x,y,z,w,d,1,new T.Color(c).lerp(new T.Color(0xe3ddd6),.77),0,-pi/2,0,paveM[key])
 }
 const shadow=new T.MeshBasicMaterial({map:texture(128,(c,n)=>{
  let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#111913c0');g.addColorStop(.57,'#18190f68');g.addColorStop(1,'#16190900');c.fillStyle=g;c.fillRect(0,0,n,n)
 }),transparent:true,depthWrite:false})
 const ao=(x,z,w,d,y=.064)=>stamp(quad,x,y,z,w,d,1,0xffffff,0,-pi/2,0,shadow)
 function sign(str,x,y,z,w,h){
  const map=texture(256,(c,n)=>{
   c.fillStyle='#0e3139';c.fillRect(0,0,n,n);c.lineWidth=6;c.strokeStyle=c.fillStyle='#ffe7a0';c.strokeRect(4,8,248,240)
   c.scale(1,w/h);c.font='bold '+Math.round(218/str.length)+'px STKaiti,KaiTi,serif';c.textAlign='center';c.textBaseline='middle';c.fillText(str,128,134*h/w)
  })
  stamp(quad,x,y,z,w,h,1,0xffffff,0,0,0,new T.MeshBasicMaterial({map}))
 }
 // Profiled hip roofs, with upward swept corners and individual ridge tiles.
 function hip(w,d,y,h,color=roof,ridge=.3){
  const key=[w,d,h,ridge].join('/')
  if(!geos[key]){
   const points=[],uv=[],idx=[],rows=8,cols=24
   for(let side=0;side<4;side++){
    let start=points.length/3
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
     let u=i/cols*2-1,t=j/rows,rx=w*.5*(1-t*(1-ridge)),rz=d*.5*(1-t*.998)
     let x=[u,1,-u,-1][side]*rx,z=[1,-u,-1,u][side]*rz
     let yy=h*(.59*t+.41*t*t+.21*Math.pow(abs(u),4)*(1-t)**2)
     points.push(x,yy,z);uv.push(i/cols,j/rows)
     let p=start+i+j*(cols+1);if(i*j)idx.push(p-cols-2,p-cols-1,p,p-cols-2,p,p-1)
    }
   }
   let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(points,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals()
   geos[key]=geo
   geos[key+'tiles']=tileRows(w,d,h,ridge)
  }
  stamp(geos[key],0,y,0,1,1,1,color,0,0,0,tiles)
  stamp(geos[key+'tiles'],0,y,0,1,1,1,new T.Color(color).multiplyScalar(1.47),0,0,0,tileGlaze)
  box(0,y+h+.111,0,w*ridge+.18,.095,.253,new T.Color(color).multiplyScalar(1.27))
  box(0,y+h,0,w*ridge+.1,.19,.22,color)
  for(let s of [-1,1]){
   ball(s*w*ridge/2,y+h+.12,0,.13,.23,.13,gold)
   for(let k of [-1,1]){
    let x=s*w/2,z=k*d/2
    for(let j=1;j<=8;j++){
     let t=j/8,tx=s*w*.5*(1-t*(1-ridge)),tz=k*d*.5*(1-t)
     let v=t=>y+h*(.59*t+.41*t*t+.21*(1-t)**2)+.05
     beam(x,v(t-.125),z,tx,v(t),tz,.087,color);x=tx;z=tz
    }
    ball(s*w/2,y+h*.21+.07,k*d/2,.1,.19,.1,gold)
   }
  }
  if(!ridge){
   cyl(0,y+h+.36,0,.25,.71,gold,.25)
   cyl(0,y+h+.17,0,.344,.11,0x895126)
   ball(0,y+h+.73,0,.146,.219,.146,gold)
  }
  for(let j=0;j<4;j++)local(0,0,j*pi/2,()=>{
   const width=j%2?d:w,depth=j%2?w:d
   let n=Math.ceil(width/.29)
   for(let i=0;i<n;i++){
    let u=2*(i+.5)/n-1,X=u*width*.5,Y=y+.21*h*u**4
    box(X,Y-.068,depth*.5-.12,width/n+.006,.116,.32,0x273c3d)
    box(X,Y-.098,depth*.5+.041,width/n,.042,.022,0xb69854)
   }
  })
 }
 const tiles=new T.MeshStandardMaterial({roughness:.48,side:T.DoubleSide,map:texture(512,(c,n)=>{
  for(let i=0;i<64;i++){let x=i*8,g=c.createLinearGradient(x,0,x+8,0);g.addColorStop(0,'#8d8880');g.addColorStop(.43,'#ffffff');g.addColorStop(.75,'#efede2');g.addColorStop(1,'#8d8880');c.fillStyle=g;c.fillRect(x,0,8,n)}
  for(let j=0;j<16;j++){c.fillStyle='#49453d66';c.fillRect(0,j*32,n,2)}
  noise(c,n,15)
 })})
 function beam(x,y,z,X,Y,Z,r,c,t=1){
  let dx=X-x,dy=Y-y,dz=Z-z,l=Math.hypot(dx,dy,dz)
  stamp(cylinder(7,t),(x+X)/2,(y+Y)/2,(z+Z)/2,r,l+.02,r,c,Math.atan2(dx,dz),Math.acos(dy/l),0,matte)
 }
 function pillar(x,z,y,h,r=.3,c=white){
  if(h>3.2&&r>.216)stamp(model("capital"),x,y+h-r*2.24,z,r,1.73*r,r,0xffffff,0,0,0,carved)
  if(y<.9)block(x,z,r*2,r*2,h)
  cyl(x,y+h*.5,z,r,h,c,.87,16)
  for(let t of [0,1]){
   let b=y+t*h,k=t?-1:1
   box(x,b+k*.13,z,3.25*r,.26,3.25*r,c)
   cyl(x,b+k*.3,z,1.55*r,.18,lit,t?1.18:.78)
   cyl(x,b+k*.46,z,r*1.12,.13,trim)
  }
 }
 function stair(x,z,y,w,n,ds=.33){
  const path=[at(x,y,z-ds)]
  for(let j=0;j<n;j++){
   const h=y*(1-j/n),Z=z+j*ds
   box(x,(h-.058)/2,Z,w,h-.058,ds,white)
   box(x,h-.029,Z,w+.06,.058,ds+.014,lit)
   box(x,h-.078,Z+ds/2,w,.029,.014,trim)
   platform(x,Z,w+.06,ds+.014,h)
   path.push(at(x,h,Z))
   for(const k of [-1,1]){
    box(x+k*(w/2+.111),h*.5+.043,Z,.198,h+.086,ds,trim)
    box(x+k*(w/2+.111),h+.117,Z,.243,.073,ds+.004,lit)
   }
  }
  path.push(at(x,0,z+n*ds));ground.flight(path)
 }
 function rail(x,z,w,y,c=white){
  box(x,y+.81,z,w,.14,.22,c);box(x,y+.09,z,w,.17,.25,c)
  let n=Math.ceil(w/.58)
  for(let j=0;j<=n;j++){
   let u=x+w*(j/n-.5)
   baluster(u,y+.14,z)
   if(j%5===0||j===n){box(u,y+.53,z,.29,1.05,.29,c);ball(u,y+1.15,z,.16,.19,.16,c)}
  }
 }
 function ornament(x,y,z,s=1){
  for(let j=0;j<10;j++){
   let a=j*pi*.2
   ball(x+cos(a)*s*.48,y+sin(a)*s*.48,z,.38*s,.15*s,.14*s,lit,0,0,a)
  }
  ball(x,y,z+.05*s,s*.33,s*.33,s*.21,trim)
 }
 function curl(x,y,z,s,dir){
  for(let j=0;j<27;j++){
   const point=t=>[x+dir*(1-.033*t)*cos(t*.337)*s,y+(1-.033*t)*sin(t*.337)*s]
   const [u,v]=point(j),[X,Y]=point(j+1)
   beam(u,v,z,X,Y,z,.117*s,lit)
  }
 }
 function arch(x,y,z,r,d,c,n=19){
  for(let j=0;j<n;j++){
   let t=pi*(j+.5)/n
   box(x+r*cos(t),y+r*sin(t),z,r*pi/n*1.08,j===n>>1?d*1.3:d,d,c,0,0,t-pi/2)
  }
 }
 function vase(x,y,z,s=1){
  cyl(x,y+.18*s,z,.3*s,.35*s,trim,.6)
  ball(x,y+.54*s,z,.35*s,.43*s,.35*s,white)
  cyl(x,y+.88*s,z,.26*s,.23*s,lit,1.33)
  ball(x,y+1.14*s,z,.18*s,.28*s,.18*s,gold)
 }
 function palace(n,w,d,h,floors,name,style){
  let width=n*w
  const sea=name==='海晏堂'
  // A projecting centre and end pavilions, recessed intermediate bays.
  const offset=i=>sea&&((i>=2&&i<4)||(i>=7&&i<9))?-1.175:0
  block(0,0,width+.9,d+1,h+3);ao(0,0,width*1.65,d*2)
  function mass(cx,len,t){
   box(cx,h*.5,t/2,len,h,d+t,sea?0xc4b9a7:0xcfc5b7)
   for(let f=0;f<=floors;f++){
    const y=f*h/floors
    for(let [dy,high,b,c] of [[.14,.28,.78,lit],[-.13,.26,.43,trim],[-.38,.16,.64,white]]){
     box(cx,y+dy,t/2,len+.012,high,d+t+b,c)
    }
   }
  }
  if(!sea)mass(0,width,0)
  else{
   for(let [a,b] of [[0,2],[2,4],[4,7],[7,9],[9,11]])mass(((a+b)/2-5.5)*w,(b-a)*w,offset(a))
   for(let s of [-1,1]){
    for(let col of [1.5,3.5]){
     const x=s*w*col
     for(let f=0;f<2;f++){
      const y=f*h*.5+.3
      for(let k=0;k<3;k++){
       const z=d*.5-.273-k*.406
       cyl(x,y+2.476,z,.143,4.928,white,.926,16)
       stamp(model('capital'),x,y+4.654,z,.137,.24,.134,0xffffff,0,0,0,carved)
      }
     }
    }
   }
  }
  for(let j=0;j<4;j++)local(0,0,j*pi/2,()=>{
   let l=j%2?d:width,plane=(j%2?width:d)/2,k=j%2?Math.round(d/w):n
   for(let i=0;i<=k;i++){
    const x=l*(i/k-.5),z=plane+(j===0?Math.max(offset(i),offset(i-1)):0),face=plane+(j===0?offset(i):0)
    if(name==='海晏堂'&&![5,6].includes(i)){
     box(x,h*.5,z+.112,.63,h-.29,.26,0xb9b0a6)
     const courses=Math.floor(h/.533)
     for(let row=0;row<courses;row++){
      const Y=(row+.5)*h/courses
      box(x,Y,z+.25,.672,h/courses-.023,.32,row%3?white:0xd9d4ca)
      box(x,Y,z+.423,.483,h/courses-.117,.047,0xbdb5a8)
      box(x,Y,z+.451,.399,h/courses-.175,.035,0xd4cabe)
     }
     for(let y of [h*.5,h]){
      box(x,y-.51,z+.32,.93,.18,.592,lit)
      stamp(model('capital'),x,y-1.048,z+.275,.342,.596,.34,0xffffff,0,0,0,carved)
     }
    }else pillar(x,z+.29,.26,h-.66,.31)
    if(j%2===0&&i%2===0&&name!=='海晏堂')vase(x,h+.2,z)
    if(j===0){
     if(name!=='海晏堂')for(let k=-1;k<=1;k++)box(x+k*.156,h*.49,z+.554,.047,h-2.2,.05,0xfff4db)
     for(let s of [-1,1])curl(x+s*.29,h-.97,z+.58,.21,s)
     if(i<k){
      for(let q=0;q<9;q++)box(x+l/k*(q+.5)/9,h-.37,face+.37,.17,.25,.22,lit)
      if(floors===2){
       let m=x+l/k/2
       box(m,h*.5-.43,face+.1,l/k-.82,.56,.22,trim)
       rosette(m,h*.5-.43,face+.31,.482,.34)
       for(let s of [-1,1])box(m+s*.96,h*.5-.42,face+.29,1,.08,.1,lit)
      }
     }
    }
    if(i<k)for(let f=0;f<floors;f++){
     if(j===0&&name==='海晏堂'&&i===5)continue
     const arched=sea&&j===0&&face<plane&&f===1
     bay(x+l/k/2,.27+h*f/floors,face,l/k,h/floors-.55,!arched&&(f>0||floors===1),j===0&&sea&&f===1&&(i===1||i===9))
     if(arched){
      const cx=x+l/k/2
      for(let k=0;k<=22;k++){
       const a=k*pi/22
       box(cx+1.386*cos(a),h-1.116+.735*sin(a),face+.517,.217,.159,.256,lit,0,0,Math.atan2(-.735*cos(a),1.386*sin(a)))
      }
      rosette(cx,h-.821,face+.593,.324,.27)
     }
    }
   }
  })
  if(name==='海晏堂'){
   for(let s of [-1,1])local(16.43*s,0,0,()=>hip(8.75,d+1.42,h+.43,2.18,0x376c72,.17))
   box(0,h+1.14,d/2-.42,8.9,2.41,1.34,white)
   for(let s of [-1,1]){
    for(const x of [1.65,2.2]){
     cyl(x*s,8.73,d/2+.695,.203,5.78,lit,.92,28)
     stamp(model('capital'),x*s,10.974,d/2+.695,.238,.47,.238,0xffffff,0,0,0,carved)
     for(let Y of [6.22,11.49])box(x*s,Y,d/2+.695,.566,.156,.602,lit)
    }
    for(let i=0;i<2;i++)vase(s*(2.184+i*2),h+2.36,d*.5)
   }
   for(let i=-3;i<=3;i++){
    const t=Math.abs(i)/3
    box(i*.484,h+2.414+.541*(1-t*t),d/2+.263,.566,.798,.632,white)
    rosette(i*.484,h+2.34+.542*(1-t*t),d/2+.6,.248)
   }
   for(let j=-4;j<=4;j++){
    box(j,h+1.23,d/2+.27,.794,1.76,.14,trim)
    box(j,h+1.23,d/2+.34,.643,1.56,.16,white);rosette(j,h+1.23,d/2+.426,.31,.642)
   }
   box(0,h+2.27,d/2,9.3,.18,1.19,lit)
   for(let k of [-1,1]){curl(k*.917,h+1.93,d/2+.657,.91,k);curl(k*1.35,h+.884,d/2+.613,.48,k)}
   rosette(0,h+1.72,d/2+.72,.83,.925)
   stamp(model('shell'),0,h+2.28,d/2+.6,.821,.91,.81,0xffffff,0,0,0,carved)
  }
  if(style===1){
   rail(0,d/2,width,h+.18)
   hip(width*.56,d+.94,h+.75,3.8,0x466e68,.34)
   for(let s of [-1,1])local(s*(width/2-2.4),0,0,()=>{
    box(0,h+1.58,0,4,3,4,white)
    for(let i=0;i<4;i++)local(0,0,pi*i/2,()=>{ball(0,h+1.61,2,.87,.87,.13,trim);ball(0,h+1.61,2.1,.62,.62,.14,glass);box(0,h+1.61,2.26,.1,1.24,.06,white);box(0,h+1.61,2.26,1.24,.1,.06,white)})
    hip(5,5,h+3,2.5,roof,0)
   })
   arch(0,h+.22,d*.5+.7,2,.6,lit)
   ball(0,h+.33,d*.5+.47,1.88,1.88,.28,white)
   ball(0,h+.6,d*.5+.75,1.03,1.03,.12,trim)
   for(let i=0;i<12;i++)ball(.71*cos(i*pi/6),h+.6+.71*sin(i*pi/6),d*.5+.93,.16,.36,.09,lit,0,0,i*pi/6-pi/2)
  }else hip(26.17,d+.78,h+.34,1.847,0x365b5e,.97)
  if(name)stamp(model('shell'),0,h+.16,d*.5+.81,1.43,1.69,1.37,0xffffff,0,0,0,carved)
  if(name)sign(name,0,h-.654,d/2+1.045,2.87,.757)
 }
 function rubble(x,z,w,d,count){
  for(let i=0;i<count;i++){
   let a=(rand()-.5)*w+x,b=(rand()-.5)*d+z,c=rand()>.5?0xdacbb2:0xb6aba0
   if(i%2)box(a,.19,b,rand()*1.75+.5,.26+rand()*.55,.87,c,rand()*3,rand()*.38,rand()*.43)
   else stone(a,.18,b,.27+rand(),.15+rand()*.62,.28+rand(),c)
  }
 }
 function floorRuins(w,d){
  box(0,.18,0,w,.47,d,0xa29985);block(0,0,w,d,.6);rubble(0,0,w,d,Math.round(w*2))
  for(let i=0;i<=6;i++){
   let x=w*(i/6-.5)
   box(x,.65,d/2,1,.88,1,trim)
   cyl(x,1.04,d/2,.56,.19,white)
   if(i%3===1)stamp(cylinder(10),x,1,d/2+1,.42,3,.42,white,.2,.44,1.34)
  }
 }
 function jet(x,y,z,X,Y,Z,h,slot=-1){
  jets.push([at(x,y,z),at(X,Y,Z),h,slot])
 }
 function pool(x,z,w,d,lobes=0){
  const p=at(x,0,z),swap=Math.abs(base.elements[0])<.5
  let W=swap?d:w,D=swap?w:d
  basin(group,W,D,p.x,p.z,lobes);pools.push([p.x,p.z,W,D,lobes])
  blocks.push({x:p.x,z:p.z,rx:W+.11,rz:D+.11,h:.64,ellipse:true,lobes,group})
  ao(x,z,2.65*w,2.65*d)
 }
 const {stone,bed,reed,flower,topiary,lotus,scholar}=planting({texture,stamp,block,ao,box,beam,ball,cyl,local})
 const detail=craft({stamp,local,box,cyl,ball,beam,block,ao,bed,reed,flower,frieze,hang,hip,sign})
 const furnishings=['海棠池、弧廊与八角楼','树圈、八方石亭与莲灯','铜首石身水钟、弧梯与蚌壳泉','鹿角八水、十犬与卷尾兽','五扇石屏、双塔与西洋门','牌楼、重檐配殿与白皮松']
 function sprays(x,z,r,n,h){
  for(let i=0;i<n;i++){
   let a=i*tau/n
   jet(x+r*cos(a),.6,z+r*sin(a),x+r*.57*cos(a),.58,z+r*.57*sin(a),h)
  }
 }
 function octagon(x,z,h=6){
  platform(x,z,7.92,7.92,.56,true);platform(x,z,7.1,7.1,.7,true)
  cyl(x,.14,z,4.14,.28,trim,1,48);platform(x,z,8.28,8.28,.28,true)
  cyl(x,.28,z,3.96,.56,white,1,32)
  cyl(x,.62,z,3.55,.16,lit,1,32)
  for(let i=0;i<8;i++)pillar(x+2.8*cos(i*pi/4+pi/8),z+2.8*sin(i*pi/4+pi/8),.64,h-.7,.23)
  cyl(x,h,z,3.57,.51,white,1,8)
  cyl(x,h+.36,z,3.88,.28,trim,1,8)
  for(let i=0;i<8;i++){
   const a=i*pi/4
   local(x,z,a,()=>{
    box(0,h-.29,2.57,2.29,.33,.32,trim)
    frieze(0,h-.29,2.752,2.24,.296)
    beam(0,h+.49,3.69,0,h+2.158,2.04,.087,0x976928)
    beam(0,h+2.158,2.04,0,h+3.43,.247,.083,0x976928)
    vase(0,h+.429,3.69,.48)
    if(i%2===1)hang(0,h-1.36,2.29,.72)
   })
  }
  cyl(x,h+1.3,z,3.68,1.66,teal,.54,8)
  cyl(x,h+2.77,z,2.04,1.3,roof,.13,8);vase(x,h+3.42,z)
 }
 // Xieqiqu
 local(-91,-18,0,()=>{
  pave(0,8,57,40);group=ancient
  westCourt({stamp,cylinder,local,box,cyl,ball,beam,block,platform,stair,hip,rosette,rail,baluster,arch,sign,jet,pool,bay,curl,ao,bed,vase})
  group=ruins;floorRuins(31,10);rubble(0,14,37,11,28)
  for(let s of [-1,1])for(let j=0;j<5;j++)pillar(s*(21-j*.56),6+j*2.4,0,rand()*3+.66)
  group=common
 })
 // Shortened, symmetric maze with a guaranteed route from each gate
 local(-91,-55,0,()=>{
  pave(0,0,42,46,0xd3be92)
  function wall(x,z,w,d){
   box(x,.558,z,w,1.116,d,0x777f78);box(x,1.154,z,w+.12,.092,d+.12,lit)
   box(x,.15,z,w+.13,.27,d+.13,trim);block(x,z,w,d,1.3)
   maze.push([x-91,z-55,w,d])
   let n=Math.ceil(Math.max(w,d)/2.4)
   for(let i=0;i<=n;i++){
    let X=x+(w>d?w*(i/n-.5):0),Z=z+(w<d?d*(i/n-.5):0)
    box(X,.621,Z,.514,1.198,.514,0xb6b2a2);box(X,1.242,Z,.612,.095,.612,trim)
    if(i<n){
     const length=Math.max(w,d)/n
     local(X+(w>d?length/2:0),Z+(w<d?length/2:0),w>d?0:pi/2,()=>{
      for(let s of [-1,1])for(let k=0;k<3;k++)for(let m of [-1,1]){
       const xx=(k-1)*(length-.466)/3
       box(xx,.694,.225*s,.42,.057,.041,0xb6b6a4,0,0,m*pi/4)
       box(xx,.694+.219*m,.223*s,.358,.044,.044,0xbcbdae)
      }
     })
    }
   }
  }
  for(let side=0;side<4;side++){
   // Each successive ring has openings on alternating axes
   let h=20-side*4
   for(let a of [-1,1]){
    if(side===0||side===2)for(let k of [-1,1])wall(k*(h+1.7)/2,a*h,h-1.7,.42)
    else wall(0,a*h,h*2,.42)
    if(side!==2)for(let k of [-1,1])wall(a*h,k*(h+1.7)/2,.42,h-1.7)
    else wall(a*h,0,.42,2*h)
    for(let k of [-1,1]){
     if(side===0||side===2)wall(a*8,k*(h-.79),.43,1.58)
     else wall(a*(h-.79),k*7,1.58,.43)
    }
   }
  }
  for(let s of [-1,1]){
   detail.guard(6.4*s,21.48,.93)
   bed(4.1*s,21.29,2,9)
   pillar(2.32*s,20,0,3.2);vase(s*2.32,3.2,20,.8);if(s==1)arch(0,2.8,20,2.29,.55,lit)
  }
  // Corner tree rings and three-tier shrubs in the engraved south view.
  for(const sx of [-1,1])for(const sz of [-1,1]){
   const x=sx*14.34,z=sz*14.34
   local(x,z,0,()=>{
    cyl(0,.19,0,.766,.38,trim,1,8)
    cyl(0,.389,0,.827,.094,white,1,8)
    cyl(0,.438,0,.683,.043,0x554438,1,8)
    block(0,0,1.436,1.436,1.25)
    topiary(0,0,.986,5)
   })
  }
  for(const s of [-1,1])for(const h of [8,12,16,20])for(const k of [-1,1]){
   const x=k*(h-2.43)
   local(x,s*h,0,()=>{
    cyl(0,1.746,0,.027,.971,0x543520)
    for(let j=0;j<3;j++)ball(0,1.529+j*.246,0,.246-.043*j,.158-.016*j,.246-.043*j,0x4b6532)
   })
  }
  octagon(0,0)
  cyl(0,1.16,0,.32,.96,bronze,.51)
  cyl(0,1.6,0,.64,.17,gold)
  for(let j=0;j<12;j++){
   let t=j*tau/12
   ball(.4*cos(t),1.87,.4*sin(t),.16,.36,.165,j%2?0xffbf41:0xff8b26,-t,0,-.72,lantern)
  }
  ball(0,2.21,0,.19,.39,.19,0xffef86,0,0,0,lantern)
  sign('黄花阵',0,5.9,3.65,2.8,.86)
 })

 // Haiyantang, eleven bays facing west
 local(3,-15,-pi/2,()=>{
  pave(0,7,57,44)
  group=ancient
  palace(11,3.67,13,11.7,2,'海晏堂',2)
  pool(0,17.46,8.4,6.85)
  // Raised shell and wave reliefs along the curved lip in the west view.
  for(let i=-5;i<=5;i++){
   const a=i*.111
   local(8.366*sin(a),17.46+6.849*cos(a),Math.atan2(6.85*sin(a),8.4*cos(a)),()=>{
    const s=i===0?1.11:i%2?.59:.791
    stamp(model('shell'),0,.652,.018,s*.336,s*.403,s*.297,0xffffff,0,0,0,carved)
    for(let k of [-1,1]){
     curl(k*.29,.672,.059,.177*s,k)
     ball(k*.206,.627,.044,.265,.052,.075,lit,0,0,-k*.277)
    }
   })
  }
  for(let s of [-1,1]){
   sweepingStairs(T,{ground,box,beam,ball,cyl,block,stamp,jet,stone:solid},s)
   for(let i=0;i<6;i++)local(s*(7.6-.36*(i-2.5)**2),15.6+i*1.48,-s*pi/2,()=>{
    block(0,0,1.22,1.25,2.95)
    box(0,.64,0,1.14,1.24,1.19,white)
    box(0,1.31,0,1.29,.16,1.31,trim)
    let idx=i*2+(s===-1?1:0)
    detail.zodiac(idx)
    sign('鼠牛虎兔龙蛇马羊猴鸡狗猪'[idx],0,.82,-.0+.679,.53,.53)
    // Angular stone aprons link adjacent pedestals. Only one outlet is
    // enabled at each watch, apart from the all-on noon display.
    if(i<5){
     const dx=-.36*(2*i-4),len=Math.hypot(1.48,dx)
     local(.74*s,-.5*dx,Math.atan2(dx*s,1.48),()=>{
      box(0,.704,0,len,1.183,.852,0xbab0a4)
      box(0,1.246,0,len,.104,1.087,lit)
      box(0,.209,0,len,.121,1.013,white)
     })
    }
    const tx=7.6-.36*(i-2.5)**2
    jet(0,2.188,.481,s*(18.85-15.6-i*1.48),1.453,tx,1.018,idx)
   })
   topiary(s*16,17,1.52);topiary(s*13,23)
   for(let j=0;j<3;j++){
    bed(s*(14.28+j*2.64),20.56+j*.6,j,10)
    bed(s*(17+j*2.21),11.9,j,8,.98)
   }
   scholar(19*s,1.2,19.35,1.66,2.13,1.4,s*.96)
   stone(18*s,.31,19,.73,.6,.82,0xbeb8a9)
   reed(18.1*s,19.71,1.36);reed(19.94*s,19.5,1.61)
   detail.vat(s*12.2,24.1,.8)
  }
  box(0,2.81,8.13,4.69,5.62,3.77,trim)
  // The left and right corners of the fountain court are planted.
  for(let k of [-1,1]){
   for(let j=0;j<3;j++)scholar(k*(18.16+j*.863),.83+j*.32,15.65-.624*j,.923,1.259+j*.478,.78,j*1.28)
   for(let j=0;j<5;j++)reed(k*(17.512+j*.851),16.4+.42*sin(j),1.074+.327*cos(j))
  }
  // Carved frontispiece and stone-lined niche below the west landing.
  for(let s of [-1,1]){
   box(1.979*s,2.914,10.11,.591,5.24,.494,white)
   box(1.973*s,2.947,10.38,.358,3.826,.11,trim)
   for(let j=0;j<6;j++)rosette(s*1.976,1.52+j*.591,10.46,.188,.247)
   for(let H of [.51,.96,4.882,5.166])box(s*1.975,H,10.189,.795,.164,.691,lit)
   curl(s*1.43,4.997,10.423,.476,s)
  }
  box(0,2.49,10.036,3.467,3.85,.108,0x736f64)
  box(0,5.36,10.26,4.764,.173,.538,white)
  box(0,5.46,10.23,4.824,.061,.658,lit)
  stamp(model('shell'),0,4.004,10.14,1.45,1.15,1.155,0xffffff,0,0,0,carved)
  for(let j=0;j<=26;j++){
   const a=j*pi/26
   box(1.654*cos(a),4.02+.641*sin(a),10.319,.235,.214,.342,white,0,0,Math.atan2(-.641*cos(a),1.654*sin(a)))
  }
  box(0,5.74,8.22,4.7,.24,3.68,lit)
  platform(0,8.22,4.7,3.68,5.86)
  block(0,10.61,2.72,1.17,6.21)
  box(0,7.86,6.64,2.73,4,.17,0x334243)
  for(let s of [-1,1]){
   box(s*.663,7.82,6.84,1.287,3.92,.13,0x68402e)
   for(let j=0;j<3;j++){
    box(s*.663,6.56+j*1.23,6.912,1.1,1.1,.09,0xc19a5b)
    box(s*.663,6.56+j*1.23,6.96,.99,.99,.05,0x80472a)
   }
   ball(s*.17,7.28,7.08,.073,.094,.083,gold)
  }
  for(let s of [-1,1])curl(1.5*s,5.72,9.96,.77,s)
  // Paired fish, overflow lip, shell and the flower-shaped receiving bowl.
  for(let s of [-1,1]){
   stamp(carp(),s*.538,5.59,10.25,.69,.69,.74,white,s*1.157,0,s*.151,carved)
   for(let j=0;j<13;j++)stone(s*(.413+.131*j),.672+.489*cos(j*.12),11.4+.517*sin(j*2.3),.461,.67,.558,0x787368)
  }
  ball(0,4.897,10.509,.425,.425,.164,trim)
  ball(0,4.897,10.659,.23,.23,.109,0x584d42)
  jet(0,4.89,10.777,0,3.17,11.246,.013)
  for(let j=-9;j<=9;j++){
   const a=j*pi/21
   ball(1.74*sin(a),3.006,10.458+1.421*cos(a),.236,.194,.599,lit,-a,.251,0)
   jet(1.54*sin(a),3.093,10.664+1.537*cos(a),1.85*sin(a),.53,11.219+1.879*cos(a),.017)
  }
  for(let [r,y,h,t,c] of [[.951,.511,.277,1.059,trim],[.832,.731,.19,.694,white],[.558,.913,.216,1.13,trim],[.673,1.134,.257,1.4,white],[.97,1.34,.182,1.148,lit],[.921,1.406,.064,1,0x51716a]])cyl(0,y,18.85,r,h,c,t,48)
  for(let j=0;j<26;j++){
   const a=j*tau/26
   ball(.814*sin(a),1.144,18.85+.814*cos(a),.087,.21,.105,lit,a,.4)
   if(j%2===0)jet(1.081*sin(a),1.414,18.85+1.081*cos(a),1.267*sin(a),.526,18.85+1.267*cos(a),.021)
  }
  jet(.01,1.421,18.85,0,1.449,18.714,3.668)
  group=ruins;floorRuins(40,13);rubble(0,12,30,9,46)
  box(0,2,-3,13,4,7,0x9f7758)
  group=common
 })
 // Great fountain, Yuanyingguan terrace and viewing screen
 local(87,-21,0,()=>{
  pave(0,0,56,86)
  group=ancient
  box(0,1.62,-21,43,3.35,22,trim);platform(0,-21,43,22,3.295)
  rail(0,-10,22,3.31);block(0,-10,22,.23,4.19)
  local(0,-25,0,()=>palace(5,5.8,11,8.8,1,'远瀛观',1),3.3)
  for(let s of [-1,1]){
   local(21.3*s,-19,pi/2,()=>rail(0,0,18,3.37))
   rail(20.18*s,-10,2.36,3.31);block(20.18*s,-10,2.36,.22,4.19)
   block(21.3*s,-19,.21,18,4.23)
   stair(s*15,-9.811,3.295,7,17,.38)
  }
  group=ruins
  local(0,-25,0,()=>{
   floorRuins(31,12)
   box(0,1.2,0,30,2.45,11,shade)
   for(let i of [-13,-8,-6,3,9,12])pillar(i,5,2.46,i===-6?7:rand()*5+2,.48)
  })
  rubble(0,0,25,10,53)
  group=common
  for(let s of [-1,1]){
   box(s*2.63,3.65,0,1.35,7.3,1.46,white)
   box(s*2.63,.84,0,2,1.7,1.86,trim)
   for(let h of [1.7,5.8,6.4])box(s*2.63,h,0,1.71,.26,1.73,lit)
   box(s*2.62,3.73,.73,.65,3.46,.11,trim)
   ball(s*2.17,6.47,.9,.61,.68,.26,trim)
   ball(s*2.17,6.47,1.1,.4,.44,.16,lit)
   box(s*6.7,1.34,.1,1.93,2.68,1.92,white)
   box(s*6.7,2.62,.1,2.2,.27,2.22,trim)
   for(let i=0;i<16;i++){
    let t=i/15,u=7.52+6.46*t,v=1.55+1.22*cos(t*pi)
    box(u*s,v,0,.64,1.24,1.2,white,0,0,-s*.51*sin(t*pi))
    ball(u*s,v+.63,.57,.32,.16,.18,lit)
    ball(u*s,v-.53,.57,.32,.17,.19,trim)
    if(i%2===0)ball(u*s,v,.65,.17,.37,.16,lit,0,0,s*.54)
   }
   curl(s*8.52,2.49,.83,.94,-s);curl(s*13.64,.57,.84,.7,s)
   for(let i=0;i<3;i++){
    let x=2.58+i*2.05
    box(s*x,1.21,.04,1.91,2.32,1.32,white)
    ornament(s*x,1.07,.83,.87)
    for(let k of [-1,1]){
     curl(s*x+k*.62,1.66,.82,.61,k)
     beam(s*x+k*.79,1.85,.88,s*x+k*.99,2.79,.88,.12,lit)
    }
   }
   for(let k of [-1,1]){
    box(s*2.65+k*.48,4.21,.84,.16,3.79,.19,lit)
    box(s*2.65+k*.64,4.2,.76,.14,3.78,.19,trim)
   }
   ornament(s*2.62,5.39,.96,.41)
   for(let j=0;j<4;j++)ball(s*2.62,4.91-j*.26,.93,.105-j*.013,.15,.11,lit)
   curl(s*2.19,6.45,1.26,.61,s)
   box(s*2.6,6.12,.12,2.27,.21,1.55,lit)
   box(s*2.6,5.86,.12,2.03,.14,1.48,trim)
   group=ruins
   if(s===1){
    box(6.7,4.41,0,2.11,3.6,1.84,white)
    for(let j=-2;j<=2;j++)box(6.7+j*.4,4.46,.96,.19,3.48,.26,lit)
    for(let j=0;j<3;j++)box(6.7,6.14+j*.16,0,2.34+j*.23,.18,2.22+j*.16,white)
    ornament(6.7,5.56,1.19,.54)
   }else{
    box(-6.7,3.02,0,1.78,.81,1.73,white,0,0,.12)
   }
   group=common
  }
  arch(0,6.35,0,2.52,1.4,white);arch(0,6.35,.74,2.73,.22,lit)
  arch(0,6.35,.75,2.14,.24,trim);ball(0,8.78,1,.53,.8,.28,lit)
  stamp(model("shell"),0,8.02,1.29,1.39,1.37,1.3,0xffffff,0,0,0,carved)
  box(0,7.32,0,4.26,.53,1.23,white)
  box(0,7.61,0,3.91,.19,1.33,trim)
  for(let k of [-1,1]){
   for(let j=0;j<5;j++)ball(k*(1.5-j*.21),6.82+j*.18,.89,.103,.23,.12,lit,0,0,k*.79)
   for(let j=0;j<9;j++)box(k*(1.4+j*.13),6-j*.17,.1,.26,.32,.98,white)
  }
  block(0,0,28,2,9)
  group=ruins
  for(let i=0;i<54;i++){
   let t=i*tau/54,x=7.2*cos(t),z=9+5.14*sin(t)
   if(i%7!==0)box(x,.25,z,.89,.48+rand()*.22,.76,i%4?0xc1b69f:0x9a907f,-t,rand()*.16,rand()*.14)
   if(i%3!==0)rockBed(x,z)
  }
  function rockBed(x,z){stone(x,.32,z,rand()*.79,.54,rand()*.56,0x98907c)}
  for(let i=0;i<5;i++)cyl(0,.24+i*.35,9,2.1-i*.22,.4,0xbcb09e,1,24)
  for(let i=0;i<135;i++){
   let x=rand()*37-18,z=rand()*13
   if(rand()<.65)stone(x,.12,z,.99,.17+rand()*.21,.86,0x6c813d)
   if(i%2)rockBed(x,z)
  }
  for(let j=-9;j<=9;j++)box(j*2.36,1.08,-13,2.35,2.21+rand()*.29,4.22,0x847663)
  for(let k of [-1,1])for(let j=0;j<38;j++){
   let a=j*tau/38
   box(k*16+4.52*cos(a),.31,20+4.52*sin(a),.92,.59,.61,white,pi/2-a)
  }
  for(let j=-14;j<=14;j++){
   cyl(j*1.89,.43,17,.042,.86,bronze)
   if(j<14)box(j*1.89+.946,.77,17,1.89,.038,.042,bronze)
  }
  group=ancient
  for(let s of [-1,1]){
   pillar(s*6.7,0,2.68,4.54,.65);vase(s*6.7,7.1,0,1.84)
   box(s*5,1.3,0,4,2.6,1.04,white)
   arch(s*5,1.85,.55,1.55,.36,trim)
   bed(s*10.7,12.7,1,10);bed(s*11.4,25.6,0,10)
   topiary(s*8.7,10,1.37);topiary(s*6.9,15,.94);topiary(s*8.68,22,1.87,7)
   pool(s*16,20,4.6,4.6);sprays(s*16,20,4,20,3)
   box(s*16,1.65,20,3,2.48,3,white)
   for(let i=0;i<13;i++){
    let w=2.49-i*.164
    box(s*16,3+i*.71,20,w,.74,w,trim)
    box(s*16,2.68+i*.71,20,w+.31,.15,w+.31,lit)
   }
   for(let i=0;i<8;i++)jet(s*16,12,20,s*16+3.22*cos(i*pi/4),.63,20+3.22*sin(i*pi/4),3.7)
  }
  box(0,3.7,-.35,5.1,7.4,.69,trim)
  for(let i=-6;i<=6;i++)ball(i*.24,9.37-abs(i)*.14,.22,.28,1.11,.43,lit,0,0,-i*.16)
  ball(0,9.1,.7,.86,.95,.34,trim);vase(0,9.92,0)
  for(let i=-5;i<=5;i++)jet(i*.21,6.55-abs(i)*.31,.66,i*.46,.6,6,1.45)
  pool(0,9,7.81,5.6,24)
  function animal(deer,curled=false){
   let c=deer?0x854f29:0x49372c
   ball(0,1,0,.24,.33,.76,c)
   if(curled){
    for(let j=0;j<15;j++){
     const tail=t=>[.083*sin(t*6),1.38-.246*cos(t*5.5),-.74-.248*sin(t*5.5)]
     beam(...tail(j/15),...tail((j+1)/15),.082-.002*j,c,.94)
    }
    for(let j=0;j<9;j++)ball(.207*sin(j*.698),1.351+.21*cos(j*.698),.54,.085,.123,.144,c)
   }else beam(0,1.14,-.53,.08,1.24,-1.18,.088,c,.16)
   for(let k of [-1,1]){
    ball(k*.153,1.65,.97,.053,.05,.048,0x17120e)
    ball(k*.134,.91,.37,.14,.27,.21,c)
    ball(k*.123,.91,-.41,.15,.25,.23,c)
   }
   ball(0,1.57,1.18,.125,.081,.084,0x191816)
   for(let k of [-1,1])for(let j of [-1,1]){
    const ankle=j*(.556+.107*k),knee=j*.371+(j<0?-.18:.036)
    beam(.148*k,.99,j*.43,.17*k,.702,knee,.107,c,.61)
    ball(.17*k,.702,knee,.076,.081,.081,c)
    beam(.17*k,.702,knee,.19*k,.406,ankle,.059,c,.648)
    ball(.19*k,.378,ankle+.027,.074,.061,.113,c)
   }
   beam(0,1,.4,0,1.6,.77,.23,c,.63)
   ball(0,1.6,.86,.21,.22,.37,c)
   for(let k of [-1,1]){
    ball(.16*k,1.74,.76,.079,.15,.095,c,0,0,-k*.52)
    if(deer){
     beam(k*.12,1.74,.71,k*.53,2.62,.37,.076,c,.31)
     for(let j=0;j<3;j++)beam(k*(.23+j*.086),2.04+j*.17,.58-j*.068,k*(.36+j*.13),2.29+j*.19,.9-j*.1,.042,c,.31)
    }
   }
  }
  local(0,9,0,()=>{cyl(0,.234,0,1.42,1.282,white,.8);local(0,0,-1.03,()=>animal(true),.55)},.73)
  for(let i=0;i<10;i++){
   let t=tau*i/10
   local(6.61*sin(t),9+4.53*cos(t),t+pi,()=>{cyl(0,.18,0,.78,.29,trim,1,10,.96);animal(false);jet(0,1.57,1.18,0,.17,2.58+1.648*sin(t)**2,1.58)},.35)
  }
  for(const s of [-1,1])local(s*6.77,9,-s*pi/2,()=>{
   cyl(0,.17,0,.78,.34,trim,1,16,1.003);animal(false,true)
   jet(0,1.57,1.18,0,.18,4.59,1.91)
  },.34)
  // The bronze stag's antlers provide four outlets each.
  for(const s of [-1,1])for(let i=0;i<4;i++){
   const target=at(s*(2.37+i*.606),.52,6.76+i*1.53)
   local(0,9,-1.03,()=>{
    const x=i===3?.53:.36+i*.13,y=i===3?2.62:2.29+i*.19,z=i===3?.37:.9-i*.1
    const a=at(s*x,y,z)
    jets.push([a,target,2.76+i*.54])
   },1.28)
  }
  viewingCourt({local,box,cyl,beam,ball,block,platform,stair,pillar,vase,arch,rosette,common,ancient,layer:v=>{group=v}})
  group=common
 })
 // Lakeside buildings
 function pavilion(w,y,h,open=true,double=true,bays=4,glaze=0x324b4d){
  let r=w*.5,span=w/bays
  if(open){
   platform(0,0,w+.83,w+.83,y+.36)
   box(0,y+.08,0,w+1.52,.19,w+1.52,trim)
   platform(0,0,w+1.52,w+1.52,y+.175)
  }
  box(0,y+.18,0,w+.83,.36,w+.83,white)
  for(let i=0;i<4;i++)local(0,0,i*pi/2,()=>{
   for(let j=0;j<bays;j++){
    let x=span*j-r
    if(open&&j===2)continue
    if(open)block(x,r,.44,.44,h+y)
    cyl(x,y+h/2,r,.125+w*.009,h,red,1,12)
    cyl(x,y+.52,r,.32,.34,white)
    box(x,y+h-.66,r,.91,.25,.72,teal);box(x,y+h-.42,r,1.15,.22,.91,red)
    if(!open){
     let u=x+span/2
     box(u,y+h/2,r-.35,span,h,.21,red)
     box(u,y+h*.54,r-.22,span*.86,h*.69,.08,black)
     screen(u,y+h*.584,r-.166,span*.82,h*.537,1)
     for(let s of [-1,1]){
      box(u+s*.201*span,y+h*.218,r-.148,span*.382,.59,.112,0x643a27)
      box(u+s*.201*span,y+h*.218,r-.084,span*.328,.456,.064,0xa63724)
     }
     box(u,y+h*.54,r-.112,.07,h*.68,.085,0xc99858)
    }
   }
   box(0,y+h-.16,r,w,.56,.52,teal);for(let i=0;i<bays;i++)frieze(span*(i+.5)-r,y+h-.16,r+.27,span,.48);box(0,y+h+.05,r,w+.65,.12,.68,gold)
   if(w>5){
    hang(r-.55,y+h-1.34,r+.38,1.05)
   }
  })
  hip(w+3,w+3,y+h+.13,w*.33,glaze,0)
  if(double){
   box(0,y+h+w*.21,0,w*.69,w*.24,w*.69,red)
   for(let i=0;i<4;i++)local(0,0,i*pi/2,()=>{
    for(let j=0;j<5;j++){
     let x=(j-2)*w*.13
     box(x,y+h+w*.213,w*.351,w*.097,w*.116,.081,0x233d3a)
     for(let s of [-1,1])box(x+w*.021*s,y+h+w*.213,w*.361,.039,w*.121,.061,gold)
     box(x,y+h+w*.213,w*.363,w*.115,.051,.038,gold)
    }
   })
   box(0,y+h+w*.305,0,w*.76,.44,w*.76,teal)
   hip(w+.53,w+.53,y+h+w*.32,w*.46,0x2b4b50,0)
  }
 }
 local(-38,97,0,()=>{
  cyl(0,-.61,0,31,1.18,trim,1,100)
  cyl(0,-.05,0,30.93,.16,0xd9ccb2,1,100)
  cyl(0,.02,0,25.4,.09,0x97a360,1,80)
  pave(0,0,6,61,white,.09);pave(0,0,61,6,white,.092)
  group=ancient
  cyl(0,.56,0,12.6,1.05,white,1,64);block(0,0,18,18,21)
  platform(0,0,25.2,25.2,1.085,true)
  // Qianlong layout. The three roofs overlap the next storey at their inner slopes.
  const ochre=0xb07c31
  for(let [w,y,h] of [[12.94,7.88,2.42],[8.87,14.71,2.59]]){
   box(0,y,0,w,h,w,0x743326)
   box(0,y+.5*h-.24,0,w+.68,.391,w+.68,teal)
   box(0,y+.5*h-.051,0,w+1.12,.151,w+1.12,white)
  }
  pavilion(17,1,5.6,false,false,5,ochre)
  pavilion(13.3,9,4.31,false,false,3,ochre)
  pavilion(9.32,15.88,3.9,false,false,3,ochre)
  for(let k=0;k<64;k++){
   const a=tau*k/64
   if(k%16<3||k%16>13)continue
   local(12.37*sin(a),12.37*cos(a),a,()=>rail(0,0,1.18,1.096))
  }
  for(let i=0;i<4;i++)local(0,0,pi*i/2,()=>{
   for(let k of [-1,1]){if(i%2)bed(5.2*k,19.9,1,9);detail.ceramics(4.08*k,24.2,1,.94,.084)}
   box(0,-.161,30.22,5.84,.529,1.979,trim)
   for(let k of [-1,1])for(let i=0;i<3;i++){
    cyl(k*2.67,.348,29.86+i*.566,.147,.561,white,1,16)
    ball(k*2.67,.69,29.86+i*.566,.14,.177,.14,lit)
   }
   stair(0,12.59,1.085,4.4,6,.36)
   box(0,.542,12.23,4.42,1.084,.62,lit);platform(0,12.23,4.42,.62,1.084)
   // Projecting central portico. Leave a clear passage on each axis.
   local(0,9.72,0,()=>{
    for(let s of [-1,1]){
     cyl(s*2.79,3.39,1.54,.208,4.69,red)
     cyl(s*2.79,1.32,1.54,.314,.47,white)
     block(s*2.79,1.54,.41,.41,6.2)
     rail(s*5.552,-.53,5.26,1.083)
    }
    box(0,5.74,1.55,6.68,.61,.64,teal)
    frieze(0,5.74,1.886,6.55,.51)
    hip(7.65,4.87,6.04,2.11,ochre,.52)
    sign('海岳开襟',0,5.14,1.921,3.2,1.11)
   })
   rail(0,6.99,13,9.25);rail(0,5,9.8,16.1)
   if(i%2===0)local(0,19.58,0,()=>{
    for(let k of [-1,1]){
     for(let j of [-1,1])for(let a of [1.88,5.29]){
      cyl(k*a,2.184,j*2.28,.179,4.21,red)
      block(k*a,j*2.28,.37,.37,5.12)
      cyl(k*a,.289,j*2.28,.281,.425,white)
     }
     box(k*3.58,2.05,0,3.33,3.88,4.284,red)
     block(k*3.58,0,3.33,4.284,6.15)
     for(let j of [-1,1])screen(k*3.58,2.52,2.157*j,2.82,2.33,j)
     box(0,4.023,k*2.313,11.78,.584,.52,teal)
     for(let j of [-1,0,1])frieze(j*3.65,4.091,k*2.608,3.48,.418)
    }
    hip(13.28,6.92,4.29,2.37,ochre,.63)
    box(0,5.904,0,9.28,1.626,3.95,red)
    box(0,6.614,0,9.84,.484,4.28,teal)
    hip(11.77,6.11,6.796,2.85,ochre,.63)
   })
   local(14.75,14.75,0,()=>pavilion(5.78,.12,3.99))
   for(let k of [-1,1]){
    block(k*3,27,.46,.46,6.44);block(k*5.56,27,.38,.38,5.1);block(k*10.5,22,6.44,.22,1)
    cyl(k*3,3.22,27,.23,6.44,red)
    cyl(k*5.56,2.55,27,.19,5.1,red)
    box(k*4.29,4.16,27,2.64,.73,.5,teal)
    local(k*4.31,27,0,()=>hip(3.36,2.23,4.52,1.3,roof,.53))
    rail(k*10.5,22,6.44,.08)
   }
   box(0,5.49,27,6.91,1.14,.61,teal);box(0,4.89,27,7.4,.19,.72,red)
   local(0,27,0,()=>hip(8,3,6,1.8,roof,.56))
   sign('海岳开襟',0,5.48,27.34,3.1,.93)
  })
  for(const k of [-1,1])detail.vat(k*9.4,11.6,.8,1.085)
  group=ruins;floorRuins(17,17);group=common
 })
 local(-38,26,0,()=>pavilion(6,0,3.6))
 for(let i=0;i<11;i++)box(-38,.02,31+i*.5,5.4,.24,.47,0x896447)
 for(let k of [-1,1])for(let i=0;i<3;i++)cyl(-38+k*2.68,.07,31+i*2,.15,1.78,bronze)

 // Shore and formal gardens
 terrain(T,scene,plan,turf)
 box(0,-.61,31.02,276,1.18,2,shade)
 box(0,-.11,31.23,276,.22,1.68,trim)
 pave(-1,16,280,7,0xcfb992,.012)
 pave(0,28,282,3.4,trim,.014)
 for(let x of [-55,42])pave(x,-28,5,106,trim,.01)
 pave(0,-65,274,4,trim,.011)
 pave(-36,-15,39,7,0xd4c4a5,.013)
 pave(-91,15,6,27,white,.024)
 for(let x of [-133,133]){
  for(let [mid,len] of [[-37,88],[26,10]]){
    box(x,1.57,mid,1,3.16,len,0xc4b699)
    box(x,3.2,mid,1.36,.26,len,roof)
    block(x,mid,1,len,3.4)
  }
 }
 box(0,2,-81,267,4,.87,0xc0b296);box(0,4.15,-81,268,.46,1.38,roof)
 for(let x of [-122,-60,31,55,118])for(let i=0;i<8;i++)topiary(x,8-i*8,1+rand()*.54)
 // Clustered leaf cards with branching trunks
 const leaves=new T.MeshLambertMaterial({map:texture(768,canopy),alphaTest:.43,side:T.DoubleSide})
 const palette=[0x395332,0x657731,0x496938,0x6e853b,0x335536,0x809441,0x577444,0x978338,0x486539]
 function tree(x,z,h,far=false,col=palette[Math.floor(rand()*palette.length)]){
  if(!far){ao(x,z,h*1.3,h);trees.push([x,z,h])}
  let r=h*.31
  cyl(x,h*.3,z,h*.024,h*.66,0xfff6f1,.47,far?8:16,h*.024,surface.bark)
  if(!far){
   cyl(x,h*.046,z,h*.038,h*.104,0xf6eeeb,.59,16,h*.038,surface.bark)
   for(let j=0;j<5;j++)beam(x,h*.08,z,x+h*.059*cos(2.51*j),-.05,z+h*.059*sin(2.51*j),.014*h,0x524834,.26)
  }
  for(let i=0;i<(far?3:9);i++){
   let t=i*2.39,d=i?r*(.42+rand()*.52):0
   let X=x+d*cos(t),Z=z+d*sin(t),y=h*(i?(.54+rand()*.33):.88)
   let w=r*(1.14+rand()*.73)
   if(!far){
    let ax=x+.62*(X-x),az=z+.62*(Z-z),ay=y*.79
    beam(x,h*(.21+.19*rand()),z,ax,ay,az,h*.016,0x524737,.53)
    beam(ax,ay,az,X,y,Z,h*.0093,0x564739,.25)
    beam(ax,ay,az,X+.12*h*sin(t),y*.965,Z-.12*h*cos(t),h*.006,0x584835,.24)
   }
   for(let j=0;j<(far?2:3);j++)stamp(quad,X,y,Z,w*1.22,w,1,col,t+j*1.07,(rand()-.5)*1.98,rand()*.46-.23,leaves)
  }
 }
 for(let i=0;i<450;i++){
  let x=rand()*362-181,z=rand()*302-127
  if(abs(x)<138&&z>-87&&z<163||plan.wet(x,z))continue
  if(places.some(p=>Math.hypot(p.x-x,p.z-z)<24))continue
  tree(x,z,8+rand()*14,true)
 }
 for(let i=0;i<140;i++){
  let x=rand()*254-127,z=rand()*87-77
  if((x< -57&&x> -122)||(x> -28&&x<32&&z> -46)||(x>52&&x<119))continue
  tree(x,z,5+rand()*8)
 }
 for(let i=0;i<31;i++){
  let x=rand()*258-129
  if(abs(x+38)>11&&abs(x+91)>7&&abs(x-87)>12)tree(x,22+rand()*3,5+rand()*7)
 }
 const grove=groves({stamp,ao,trees})
 // Group broad crowns and layered evergreens behind the ornamental rockwork.
 for(let k of [-1,1]){
  for(let [x,z,h] of [[24.56,2.43,13.62],[26.89,-4.36,14.719],[22.56,-8.44,10.19],[18.07,-22.47,11.41]]){
   tree(-91+k*x,z,h*(1+.084*k),false,k<0?0x476039:0x657c3d)
  }
  tree(-7.129,-15+k*16.6,9.24+.514*k,false,0x59713b)
  tree(-12.1,-15+k*20.195,10.66-.731*k,false,0x72873f)
  tree(-5.76,-15+k*8.62,6.728+.49*k,false,0x748243)
  grove.plant(-91+k*24.68,5.41,10.24,k*1.91,true)
  for(let j=0;j<4;j++){
   const x=-91+k*(23.6+.981*j)
   scholar(x,1.33+.309*j,5.94+1.024*sin(j),1.05,1.601+j*.67,.868,j*.61)
   reed(x,7.034+.633*sin(j),1.043+.23*cos(j))
  }
 }
 for(let i=0;i<108;i++){
  const t=i*2.399
  if(Math.min(abs(cos(t)),abs(sin(t)))<.125)continue
  const r=30.994+.31*sin(i*1.394)
  stone(-38+cos(t)*r,-.452,97+sin(t)*r,.57+.45*cos(i)**2,.57+.26*sin(i*2),.794,0x837e73)
  if(i%3===1)reed(-38+cos(t)*30.2,97+sin(t)*30.2,.87+.44*sin(t*5))
 }
 for(let quadrant=0;quadrant<4;quadrant++)for(let j=0;j<6;j++){
  const a=quadrant*pi/2+.276+j*.201,r=26.4+1.31*sin(j*4.31+quadrant)
  grove.plant(-38+r*cos(a),97+r*sin(a),6.31+1.44*sin(a*7),a,true)
 }
 for(let [i,x] of [-118,-103,-82,-70,-57,-46,-29,-18,2,19,34,62,78,99,116].entries()){
  const a=2.4*i
  grove.plant(x,30.684+.41*cos(a),8.352+1.47*cos(3*a),a)
  for(let j=-8;j<=8;j++){
   reed(x+j*.561,31.398+.536*cos(j*4.41+i),.876+.267*sin(i+j))
   if(j%2===0)stone(x+j*.54,.002,31.294+.356*sin(i+j),.466,.217+.113*cos(i+j),.43,0x8c8873)
  }
 }
 for(let [x,z] of [[-590,326],[-556,322],[-551,342],[-594,346],[-586,369],[-554,368],[-650,237],[-661,255],[-469,201],[-495,206],[-490,294],[-713,157],[-315,157],[-107,375],[-142,334],[-205,570],[-216,566]])grove.plant(x,z,7.322+2.71*sin(x),x*2.39)
 for(let x of [-52,-22,43,123,-11])for(let j=0;j<9;j++)tree(x+rand()*8,21+rand()*3,1.75+rand())
 // Planted borders are kept clear of the main paths.
 for(let x of [-116,-110,-71,-66,-45,-40,-35,-29,-24,-19,-14,-9,-4,1,6,11,16,21,26,35,48,53,115,121,126]){
  const z=7.3+1.05*sin(x)
  bed(x,z,Math.abs(x)%3,9,1.08)
  stone(x-1.49,.19,z-.39,.85,.52,.69,0xbab9aa)
  reed(x-1.24,z+.34,1.04)
 }
 for(let j=0;j<520;j++){
  let x=rand()*273-136,z=32.31+rand()*1.8
  if(abs(x+38)>4)stone(x,-.55,z,rand()*1.3,.27+rand()*.88,rand(),rand()>.5?0x8d8776:0xb5ae97)
 }
 for(let i=0;i<68;i++){
  let a=rand()*tau,d=34+rand()*24,X=-38+cos(a)*d,Z=97+sin(a)*d
  for(let j=0;j<22;j++){
   let x=X+rand()*8-4,z=Z+rand()*6-3
   if(Math.hypot(x+38,z-97)<31||abs(x+38)<4)continue
   let s=.24+rand()*.38
   lotus(x,z,s,j%11===0)
  }
 }
 gardens(plan,{stamp,screen,timber:surface.timber,furnishings,detail,ao,scholar,bed,flower,reed,lotus,platform,frieze,hang,local,box,beam,hip,rail,stone,tree,sign,block,pave,cyl,ball,rand,pavilion,stair,layer:v=>{group=v},meshZone,ancient,common,ruins})
 const mountains=new T.Group();scene.add(mountains)
 // Distant ridgelines
 for(let i=0;i<3;i++){

  const positions=[],indices=[]
  for(let j=0;j<=600;j++){
   let t=j*tau/600,r=218+i*38
   let h=17+i*12+sin(t*6+i*7)*8+sin(t*11+i)*4+cos(t*26+i*13)*3+cos(t*43)*2+rand()*1.8
   positions.push(r*cos(t),h,r*sin(t),r*cos(t),-12,r*sin(t))
   let a=j*2;if(j)indices.push(a-2,a-1,a,a,a-1,a+1)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setIndex(indices)
  mountains.add(new T.Mesh(g,new T.MeshBasicMaterial({color:[0x67877e,0x91aaa3,0xa0b7ae][i],side:T.DoubleSide})))

 }
 // Bake repeated elements into instanced draws
 for(let {zone,group,geo,m,values} of batches.values()){
  let mesh=new T.InstancedMesh(geo,m,values.length)
  values.forEach(([matrix,c],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,new T.Color(c))})
  mesh.castShadow=m!==shadow&&m!==turf&&m!==lantern&&m.type!=='MeshBasicMaterial'
  mesh.receiveShadow=m!==shadow
  const key=group.id+'_'+zone
  if(!districts.has(key)){
   let root=new T.Group()
   group.add(root);districts.set(key,{root,zone})
  }
  districts.get(key).root.add(mesh)
 }
 batches.clear()
 const shimmer=texture(256,(c,n)=>{
  c.fillStyle='#888888';c.fillRect(0,0,n,n);noise(c,n,230)
 });shimmer.colorSpace=T.NoColorSpace
 const lake=new Reflector(new T.PlaneGeometry(1170,860),{textureWidth:768,textureHeight:440,multisample:0,clipBias:.001})
 lake.rotation.x=-pi/2;lake.position.set(-330,-.56,270)
 let lm=lake.material
 lm.uniforms.time={value:0};lm.uniforms.wave={value:shimmer}
 lm.vertexShader='varying vec2 loc;\n'+lm.vertexShader.replace('vUv =','loc=position.xy;vUv =')
 lm.fragmentShader='varying vec2 loc;uniform float time;uniform sampler2D wave;\n'+lm.fragmentShader.replace('vec4 base = texture2DProj( tDiffuse, vUv );',`
   vec2 st=loc*vec2(.022,.068);
   float w=texture2D(wave,st*.38+time*.006).r+texture2D(wave,st*.16-time*.005).r-1.;
   vec4 base=texture2D(tDiffuse,vUv.xy/vUv.w+vec2(.008,.037)*w);
   float glint=smoothstep(.45,.69,w);
 `).replace('blendOverlay( base.rgb, color )','mix(vec3(.025,.168,.152),base.rgb*vec3(.83,.94,.92),clamp(.68+w*.16,.32,.8))+glint*.7')
 scene.add(lake)
 const hydraulics=waterworks(ancient,pools,jets,lake)
 const skyAtlas=new RGBELoader().load(skies,tex=>{
  tex.mapping=T.EquirectangularReflectionMapping
  scene.environment=tex
  renderer.shadowMap.needsUpdate=true
 })
 scene.environmentIntensity=.24
 const wildlife=waterfowl(scene)
 const sky=new T.Mesh(new T.SphereGeometry(470,36,22),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,
 uniforms:{atlas:{value:skyAtlas},cloud:{value:shimmer},time:{value:0},dusk:{value:0}},
 vertexShader:'varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 ray;uniform sampler2D atlas,cloud;uniform float time,dusk;
 float noise2(vec2 v){return texture2D(cloud,v).r;}
 void main(){
 vec3 d=normalize(ray);float h=max(0.,d.y);
 float light=max(0.,dot(d,normalize(vec3(-.53,.26,.83))));
 vec3 high=mix(vec3(.14,.42,.67),vec3(.025,.047,.13),dusk);
 vec3 low=mix(vec3(.81,.87,.96),vec3(.99,.37,.17),dusk);
 vec3 sky=mix(low,high,smoothstep(-.12,.48,h));
 vec2 uv=d.xz/(.1+h)*.008+time*.00012;
 float f=0.;for(int i=0;i<6;i++){f+=(noise2(uv)-.5)*pow(.62,float(i));uv=uv*2.22+.12;}
 sky=mix(sky,mix(vec3(1.,.98,.91),vec3(.87,.49,.32),dusk),smoothstep(-.01,.5,f)*smoothstep(.0,.21,h)*.86);
 sky+=vec3(1.,.78,.41)*(.43*pow(light,8.)+.53*pow(light,130.)+smoothstep(.9993,.9996,light));
 vec2 sphere=vec2(fract(atan(d.z,d.x)*.159155+.5+time*.000086),asin(max(0.,d.y))*.31831+.5);
 vec3 env=texture2D(atlas,sphere).rgb;
 vec3 daylight=env*1.36/(env+.76);
 sky=mix(sky,daylight,(.93-.59*dusk)*smoothstep(-.026,.075,d.y));
 gl_FragColor=vec4(sky,1.);
 #include <colorspace_fragment>
 }`
 }))
 scene.add(sky)
 const sun=new T.DirectionalLight(0xffefd9,2.88),ambient=new T.HemisphereLight(0xe5efff,0x918576,1.05)
 scene.add(ambient,sun,sun.target);sun.position.set(-80,90,64)
 sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-42,right:42,bottom:-42,top:42,near:2,far:360})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.mapSize.set(3072,3072);sun.shadow.normalBias=.026;sun.shadow.bias=-.000067;sun.shadow.radius=2.2;renderer.shadowMap.needsUpdate=true
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false
 scene.fog=new T.FogExp2(0xd0dae3,.0059)
 function light(dusk){
  hydraulics.dusk.value=sky.material.uniforms.dusk.value=Number(dusk)
  scene.environmentIntensity=dusk?.092:.24;ambient.intensity=dusk?.78:1.05;ambient.color.set(dusk?0xb7d2ff:0xe5efff)
  sun.intensity=dusk?2.21:2.88;sun.color.set(dusk?0xff9959:0xffefd9)
  scene.fog.color.set(dusk?0xcd9281:0xd0dae3)
 }
 let lastX=999,lastZ=999
 function tick(t,camera){
  grove.time.value=t;sky.position.copy(camera.position);sky.material.uniforms.time.value=lm.uniforms.time.value=t
  let {x,z}=camera.position
  mountains.position.set(x,0,z)
  for(let {root,zone} of districts.values()){
   if(zone.startsWith('near,')){
    const [,i,j]=zone.split(',')
    root.visible=Math.hypot(x-i*40-20,z-j*40-20)<97
    continue
   }
   if(zone==='core'){root.visible=x>-320&&x<340&&z<356&&z>-300;continue}
   const [i,j]=zone.split(',').map(Number)
   root.visible=Math.hypot(x-125*i-62.5,z-125*j-62.5)<274
  }
  if(Math.hypot(x-lastX,z-lastZ)>10){
   lastX=x;lastZ=z;const aim=camera.getWorldDirection(new T.Vector3()).multiplyScalar(15)
   sun.position.set(x+aim.x-68,101,z+aim.z+88);sun.target.position.set(x+aim.x,0,z+aim.z);renderer.shadowMap.needsUpdate=true
  }
  hydraulics.update(t,camera)
  wildlife.update(t,camera)
 }
 ground.finish()
 return {ancient,ruins,furnishings,hydraulics,ground,blocks,maze,trees,tick,light,lake,wildlife,plan}
}
