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
   if(o.ellipse?((x-o.x)/(o.rx+b))**2+((z-o.z)/(o.rz+b))**2<1:Math.abs(x-o.x)<o.rx+b&&Math.abs(z-o.z)<o.rz+b)return true
  }
  return false
 }
 return {platform,flight,fan,flights,floor,hit,finish}
}

// Curved treads are annular sectors. Separate cap mouldings follow both arcs.
export function sweepingStairs(T,kit,s){
 const {ground,box,beam,ball,cyl,block,stamp}=kit
 const x0=s*2.35,z0=17.55,r=9,width=3,n=30,H=5.86
 const pos=[],idx=[],colors=[],tone=new T.Color()
 function point(t,r,h){return [x0+s*r*Math.sin(t),h,z0-r*Math.cos(t)]}
 function slab(t,u,a,b,y,h,c){
  const corners=[point(t,a,y),point(u,a,y),point(u,b,y),point(t,b,y),point(t,a,h),point(u,a,h),point(u,b,h),point(t,b,h)]
  for(const face of [[4,5,6,7],[1,0,3,2],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]]){
   const k=pos.length/3
   tone.setHex(c)
   for(let i of face){pos.push(...corners[i]);colors.push(tone.r,tone.g,tone.b)}
   if(s>0)idx.push(k,k+2,k+1,k,k+3,k+2)
   else idx.push(k,k+1,k+2,k,k+2,k+3)
  }
 }
 ground.fan(s,x0,z0,r,width,n,H)
 for(let i=0;i<n;i++){
  let t=i*Math.PI/(2*n),u=(i+1)*Math.PI/(2*n),h=H*(1-i/n)
  slab(t,u,7.5,10.5,0,h-.072,i%2?0xe1cda8:0xe5d2b6)
  slab(t,u+.002,7.47,10.53,h-.072,h,0xffefd7)
  for(let edge of [7.57,10.43]){
   slab(t,u,edge-.12,edge+.12,h,h+.16,0xc7af87)
   let [x,,z]=point((t+u)/2,edge,h)
   block(x,z,.28,.28,h+1)
   cyl(x,h+.45,z,.08,.61,0xe6d4b1,.67,12)
   ball(x,h+.43,z,.106,.158,.106,0xf8e7c6)
   beam(...point(t,edge,h+.91),...point(u,edge,h+.91-H/n),.103,0xf8e7c6)
   if(i%5===0||i===n-1){
    box(x,h+.51,z,.29,.96,.29,0xf1dab5,-s*t)
    cyl(x,h+.99,z,.212,.08,0xb09364)
    ball(x,h+1.17,z,.145,.183,.145,0xd5a553)
   }
  }
 }
 const g=new T.BufferGeometry()
 g.setIndex(idx);g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals()
 stamp(g,0,0,0,1,1,1,0xffffff,0,0,0,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}))
}
