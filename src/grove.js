import * as T from 'three'
const {sin,cos,PI}=Math
// Reusable, forked lacebark pines and trailing willows. Coordinates are in
// tree heights. Each twig carries its own leaf angles and light variation.
function specimen(pine,variant){
 let seed=2167+variant*873
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const p=[],c=[],idx=[],uv=[]
 function point(x,y,z,t,u=0,v=0){
  p.push(x,y,z);c.push(t.r,t.g,t.b);uv.push(u,v)
 }
 function branch(a,b,r,s,col,n=6){
  const d=b.clone().sub(a).normalize()
  const axis=d.clone().cross(new T.Vector3(0,0,1)).normalize(),other=d.clone().cross(axis)
  const base=p.length/3
  for(let j=0;j<=n;j++){
   const angle=2*PI*j/n,offset=axis.clone().multiplyScalar(cos(angle)).addScaledVector(other,sin(angle))
   const t=new T.Color(col).multiplyScalar(.63+random()*.72)
   for(const [k,R] of [[a,r],[b,s]]){
    const q=k.clone().addScaledVector(offset,R)
    point(q.x,q.y,q.z,t)
   }
   let i=base+2*j
   if(j>0)idx.push(i-2,i,i-1,i,i+1,i-1)
  }
 }
 const tree=pine?0xaaa18a:0x645140
 const origin=new T.Vector3(),fork=new T.Vector3(.021+.08*random(),.26,.03)
 const foot=fork.clone().multiplyScalar(.33);foot.x-=.025
 branch(origin,foot,.049,.031,tree,13);branch(foot,fork,.032,.024,tree,13)
 for(let j=0;j<8;j++){
  const a=j*2.4
  branch(new T.Vector3(.076*sin(a),.002,.076*cos(a)),foot,.0046,.022,tree)
 }
 function blade(x,y,z,a,r,h,w,color){
  const j=p.length/3,dx=r*sin(a),dz=r*cos(a),wx=w*cos(a),wz=-w*sin(a)
  point(x,y,z,color)
  point(x+.42*dx+wx,y+h*.27,z+.42*dz+wz,color)
  point(x+dx,y+h,z+dz,color)
  point(x+.42*dx-wx,y+h*.27,z+.42*dz-wz,color)
  idx.push(j,j+1,j+2,j,j+2,j+3)
 }
 for(let i=0;i<13;i++){
  const angle=i*2.39996,level=i/13
  const dist=(.22+.152*random())*(1-.43*level)
  const tip=new T.Vector3(fork.x+dist*sin(angle),.52+.403*level+.04*random(),fork.z+dist*cos(angle))
  const mid=fork.clone().lerp(tip,.53)
  mid.x+=.072*(random()-.5);mid.y+=.06*random();mid.z+=.061*(random()-.5)
  branch(fork,mid,.021,.012,tree,8);branch(mid,tip,.013,.0043,tree)
  for(let j=0;j<5;j++){
   const a=j*1.81+angle
   const end=tip.clone().add(new T.Vector3(sin(a)*.134,.087*random(),cos(a)*.134))
   branch(mid.clone().lerp(tip,.79),end,.005,.0017,tree,4)
   if(pine){
    for(let m=0;m<60;m++){
     const theta=m*2.4,r=.105*random()
     const x=end.x+r*sin(theta),y=end.y+.049*random()-.37*r,z=end.z+r*cos(theta)
     const col=new T.Color(m%3?0x385939:0x607636).multiplyScalar((y+.31)*(.61+random()*.64))
     for(let k of [-1,1])blade(x,y,z,theta+k*.61,.049,.027*random(),.011,col)
    }
    continue
   }
   for(let k=0;k<5;k++){
    const b=a+k*1.27,length=.226+.234*random()
    const colour=new T.Color(k%2?0x829440:0x738536).multiplyScalar(.62+random()*.78)
    const off=.1*random(),root=end.clone()
    let prev=root
    for(let m=1;m<=16;m++){
     const v=m/16,drop=length*v,reach=off*(1-(1-v)**6)
     const x=root.x+reach*sin(b)+.075*v*v,z=root.z+reach*cos(b)+.018*sin(v*7+b)*v
     const y=root.y-drop*.85+.027*sin(PI*v)
     const now=new T.Vector3(x,y,z)
     if(m%4===0){
      branch(prev,now,.00093,.00054,0x736b39,3)
      prev=now
     }
     const col=colour.clone().multiplyScalar(.74+.38*v)
     blade(x,y,z,b+m*2.41,.021+random()*.013,-.032,.0032,col)
     blade(x,y,z,b+m*2.41+PI,.024,-.029,.0031,col)
    }
   }
  }
 }
 const g=new T.BufferGeometry()
 g.name=pine?'白皮松':'垂柳'
 for(const [key,data,size] of [['position',p,3],['color',c,3],['uv',uv,2]])g.setAttribute(key,new T.Float32BufferAttribute(data,size))
 g.setIndex(idx);g.computeVertexNormals()
 return g
}
export function groves({stamp,ao,trees}){
 const specimens={},time={value:0}
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 mat.onBeforeCompile=shader=>{
  shader.uniforms.breeze=time
  shader.vertexShader='uniform float breeze;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   float tip=smoothstep(.34,1.,position.y);
   float wind=breeze*1.8+instanceMatrix[3].x*.3+position.z*5.;
   transformed.x+=tip*(.007*sin(wind)+.003*sin(wind*1.7));
   transformed.z+=tip*.004*sin(wind*.91);
  `)
 }
 const plant=(x,z,h,theta,pine=false)=>{
  const variant=Math.round(Math.abs(theta*31))%2
  const geo=specimens[pine+'-'+variant]??=specimen(pine,variant)
  stamp(geo,x,0,z,h*(pine?.68:1),h,h*(pine?.68:1),0xffffff,theta,0,0,mat)
  ao(x,z,h*.84,h*.76);trees.push([x,z,h])
 }
 return {plant,time}
}
