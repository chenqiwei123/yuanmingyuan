import {petal} from './water.js'
// Local tread footprints are registered while building the matching stonework.
// Index both raised ground and obstacles to avoid scanning the entire park per substep.
export function footways(at,current,blocks){
 const cells=new Map(),flights=[]
 const key=(x,z)=>Math.floor(x/8)*1024+Math.floor(z/8)
 function index(o,r){
  for(let i=Math.floor((o.x-r)/8);i<=Math.floor((o.x+r)/8);i++)
   for(let j=Math.floor((o.z-r)/8);j<=Math.floor((o.z+r)/8);j++){
    const k=i*1024+j
    if(!cells.has(k))cells.set(k,[])
    cells.get(k).push(o)
   }
 }
 function platform(x,z,w,d,h,round=false){
  const p=at(x,h,z),dir=at(x+1,h,z).sub(p)
  index({x:p.x,z:p.z,dx:dir.x,dz:dir.z,rx:w/2,rz:d/2,height:p.y,round,group:current()},Math.hypot(w,d)/2+.4)
 }
 // A quarter-circle flight, mirrored about the front door.
 function fan(sign,cx,cz,r,width,n,height){
  const p=at(cx,0,cz),dir=at(cx+1,0,cz).sub(p)
  index({x:p.x,z:p.z,dx:dir.x,dz:dir.z,sign,r,width,n,height,group:current()},r+width)
  flight(Array.from({length:n+2},(_,i)=>{
   const t=(i-.5)*Math.PI/(2*n)
   return at(cx+sign*r*Math.sin(t),height*Math.min(1,1-(i-1)/n),cz-r*Math.cos(t))
  }))
 }
 function flight(points){flights.push(points.map(p=>p.toArray()))}
 function finish(){
  for(const o of blocks)index(o,Math.max(o.rx,o.rz)+.6)
 }
 const empty=[]
 function floor(x,z){
  let top=0
  for(const o of cells.get(key(x,z))||empty){
   if(!o.height||!o.group.visible)continue
   const X=x-o.x,Z=z-o.z,u=X*o.dx+Z*o.dz,v=Z*o.dx-X*o.dz
   if(o.sign){
    const len=Math.hypot(u,v)
    if(u*o.sign<0||v>0||Math.abs(len-o.r)>o.width/2+.002)continue
    const j=Math.min(o.n-1,Math.floor(Math.atan2(u*o.sign,-v)*2/Math.PI*o.n))
    top=Math.max(top,o.height*(1-j/o.n))
   }else if(o.round?u*u+v*v<=o.rx*o.rx:Math.abs(u)<=o.rx+.001&&Math.abs(v)<=o.rz+.001)top=Math.max(top,o.height)
  }
  return top
 }
 function hit(x,z,b=.29,y=0){
  for(const o of cells.get(key(x,z))||empty){
   if(!o.h||!o.group.visible||o.h<=y)continue
   if(o.lobes){
    const dx=(x-o.x)/(o.rx+b),dz=(z-o.z)/(o.rz+b)
    if(Math.hypot(dx,dz)<petal(Math.atan2(dx,dz),o.lobes))return true
    continue
   }
   if(o.ellipse?((x-o.x)/(o.rx+b))**2+((z-o.z)/(o.rz+b))**2<1:Math.abs(x-o.x)<o.rx+b&&Math.abs(z-o.z)<o.rz+b)return true
  }
  return false
 }
 return {platform,flight,fan,flights,floor,hit,finish}
}

// Curved treads are annular sectors. Separate cap mouldings follow both arcs.
export function sweepingStairs(T,kit,s){
 const {ground,box,beam,ball,cyl,block,stamp,jet,stone}=kit
 const x0=s*2.35,z0=17.55,r=9,width=3,n=30,H=5.86
 const pos=[],idx=[],tex=[],colors=[],tone=new T.Color()
 function point(t,r,h){return [x0+s*r*Math.sin(t),h,z0-r*Math.cos(t)]}
 function slab(t,u,a,b,y,h,c){
  const corners=[point(t,a,y),point(u,a,y),point(u,b,y),point(t,b,y),point(t,a,h),point(u,a,h),point(u,b,h),point(t,b,h)]
  for(const face of [[4,5,6,7],[1,0,3,2],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]]){
   const k=pos.length/3
   tone.setHex(c)
   for(let i of face){const [X,Y,Z]=corners[i];tex.push((s*X+Z)/3.4,Y/3+(Z-s*X)*.19);pos.push(...corners[i]);colors.push(tone.r,tone.g,tone.b)}
   if(s>0)idx.push(k,k+2,k+1,k,k+3,k+2)
   else idx.push(k,k+1,k+2,k,k+2,k+3)
  }
 }
 ground.fan(s,x0,z0,r,width,n,H)
 for(let i=0;i<n;i++){
  let t=i*Math.PI/(2*n),u=(i+1)*Math.PI/(2*n),h=H*(1-i/n)
  slab(t,u,7.5,10.5,0,h-.072,i%2?0xd7d1c7:0xd6d0c4)
  slab(t,u+.002,7.47,10.53,h-.072,h,0xf3eee5)
  // Stone courses extend around the concave face and follow the treads.
  for(let j=0;j<(h-.18)/.537;j++){
   const y=j*.537
   slab(t+.0009,u-.0009,7.442,7.502,y,Math.min(y+.519,h-.103),
    [0xd0c7b9,0xe3d8c7,0xdad2c5,0xe5dbcf][(i*17+j*7)%4])
  }
  if(h>.43)slab(t,u,7.351,7.494,.14,.351,0xaca293)
  for(let edge of [7.57,10.43]){
   slab(t,u,edge-.12,edge+.12,h,h+.16,0xb0a89d)
   let [x,,z]=point((t+u)/2,edge,h)
   block(x,z,.28,.28,h+1)
   cyl(x,h+.45,z,.08,.61,0xe0dad1,.67,12)
   ball(x,h+.43,z,.106,.158,.106,0xf8e7c6)
   beam(...point(t,edge,h+.91),...point(u,edge,h+.91-H/n),.103,0xf8e7c6)
   if(i%5===0||i===n-1){
    box(x,h+.51,z,.29,.96,.29,0xe2ddd4,-s*t)
    cyl(x,h+.99,z,.212,.08,0xb09364)
    if(edge<9){
     cyl(x,h+1.082,z,.107,.129,0xcfc4af,2.08,24)
     cyl(x,h+1.158,z,.241,.057,0xf3e6ce,1,26)
     cyl(x,h+1.192,z,.217,.027,0x637e78,1,26)
     jet(x,h+1.21,z,x+.107*s,h+1.214,z+.06,.386)
    }else ball(x,h+1.17,z,.145,.183,.145,0xd5a553)
   }
  }
 }
 const g=new T.BufferGeometry()
 g.setIndex(idx);g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals()
 g.setAttribute('uv',new T.Float32BufferAttribute(tex,2))
 const finish=stone.clone()
 finish.vertexColors=true;finish.onBeforeCompile=stone.onBeforeCompile
 stamp(g,0,0,0,1,1,1,0xffffff,0,0,0,finish)
}
