import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'
const {cos,sin,PI,sqrt}=Math
const tau=2*PI
const level=.514
// A hollow masonry cross-section. All bands share edges, never overlapping caps.
// The plan, mirror and collision surface use one polar outline.
export function petal(angle,count){
 if(!count)return 1
 const notch=(1-Math.cos(angle*count))*.5
 return 1-(count===4?.209:.096)*notch**1.8
}
export function basin(parent,w,d,x,z,lobes=0){
 const pos=[],idx=[],colors=[],uv=[]
 const segments=192
 const profile=[[-.06,-.03,0x85745b],[-.06,.072,0xc2ac89],[-.026,.11,0xf5e6cc],[.018,.113,0xd5bc91],[.027,.146,0xf5dfbc],[.072,.187,0xc5ac8a],[.072,.372,0xdec9ab],[.04,.398,0x9f8c70],[.045,.425,0xc4ab80],[-.054,.456,0xe9d7b9],[-.096,.49,0xc8b897],[-.106,.586,0xf4e4c8],[-.093,.612,0xf3dec0],[-.061,.63,0xffefd4],[.272,.63,0xf2e6ce],[.305,.617,0xf8e5c9],[.325,.58,0xd5bfa0],[.325,.24,0x7d8476]]
 const tone=new T.Color()
 for(let i=0;i<=segments;i++){
  let a=tau*i/segments
  profile.forEach(([r,y,c],j)=>{
   let k=pos.length/3
   const f=petal(a,lobes)
   pos.push(x+(w*f-r)*sin(a),y,z+(d*f-r)*cos(a))
   tone.setHex(c);colors.push(tone.r,tone.g,tone.b)
   uv.push(i/segments*48,y+Math.max(0,r))
   let l=k-profile.length
   if(i&&j)idx.push(l-1,k-1,k,l-1,k,l)
  })
 }
 const geo=geometry(pos,idx)
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.computeVertexNormals()
 const stone=new T.MeshStandardMaterial({vertexColors:true,roughness:.78,side:T.DoubleSide})
 stone.onBeforeCompile=s=>{
  s.vertexShader='varying vec2 tileUV;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n tileUV=uv;')
  s.fragmentShader='varying vec2 tileUV;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   float edge=abs(fract(tileUV.x+.5)-.5);
   float fw=max(.003,fwidth(tileUV.x));
   float seam=1.-smoothstep(.003,.006+fw,edge);
   float vein=sin(tileUV.x*24.+tileUV.y*36.+2.3*sin(tileUV.x*17.-tileUV.y*4.));
   diffuseColor.rgb*=.986+.021*vein-.41*seam*min(1.,.011/fw)+.045*sin(floor(tileUV.x)*39.);
  `)
 }
 let rim=new T.Mesh(geo,stone);rim.receiveShadow=true;rim.castShadow=true;parent.add(rim)
}
function geometry(pos,idx){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 if(idx)g.setIndex(idx)
 return g
}
function attribute(g,name,data,n){g.setAttribute(name,new T.Float32BufferAttribute(data,n))}
export function waterworks(ancient,pools,jets,lake){
 let time={value:0},dusk={value:0},hour={value:-1}
 // One mirror for every basin at this elevation. Exclude the lake to prevent nested reflections.
 let vertices=[],coords=[],faces=[]
 for(let [x,z,w,d,lobes] of pools){
  let start=vertices.length/3
  vertices.push(x,-z,0);coords.push(0,0)
  for(let j=0;j<=192;j++){
   let a=tau*j/192,f=petal(a,lobes);vertices.push(x+(w*f-.307)*cos(a),-z+(d*f-.307)*sin(a),0);coords.push(cos(a),sin(a))
   if(j)faces.push(start,start+j,start+j+1)
  }
 }
 const flat=geometry(vertices,faces)
 attribute(flat,'uv',coords,2);flat.computeVertexNormals()
 const mirror=new Reflector(flat,{textureWidth:768,textureHeight:432,multisample:0,clipBias:.001})
 mirror.rotation.x=-PI/2;mirror.position.y=level
 ancient.add(mirror)
 let draw=mirror.onBeforeRender
 mirror.onBeforeRender=function(...args){
  let visible=lake.visible;lake.visible=false
  draw.apply(this,args);lake.visible=visible
 }
 let showLake=lake.onBeforeRender
 lake.onBeforeRender=function(...args){
  let visible=mirror.visible;mirror.visible=false
  showLake.apply(this,args);mirror.visible=visible
 }
 let m=mirror.material
 m.uniforms.time=time;m.uniforms.dusk=dusk
 m.vertexShader='varying vec2 wp,edge;\n'+m.vertexShader.replace('vUv =','wp=vec2(position.x,-position.y);edge=uv;vUv =')
 m.fragmentShader=`varying vec2 wp,edge;
 uniform float time,dusk;
 uniform sampler2D tDiffuse;
 varying vec4 vUv;
 void main(){
 vec2 u=wp;
 float a=u.x*5.+u.y*8.+time*1.9+sin(u.y*6.+time)*.42;
 float b=u.x*9.-u.y*4.-time*1.6+sin(u.x*4.3-time)*.7;
 float c=u.x*22.+u.y*15.+time*3.1;
 vec2 n=vec2(cos(a)+sin(c)*.33,cos(b)+cos(c)*.32)*.013;
 vec2 proj=vUv.xy/vUv.w;
 vec3 env=texture2D(tDiffuse,clamp(proj+n,.002,.998)).rgb;
 float f=1.-abs(normalize(cameraPosition-vec3(u.x,.514,u.y)).y);
 float ripple=pow(.5+.5*sin(a+cos(b)*1.9),9.)+pow(.5+.5*sin(b*1.4+sin(a)),11.);
 vec3 bottom=vec3(.038,.221,.204)*(.87+.26*ripple);
 vec3 color=mix(bottom,env*vec3(.76,.95,.92),.24+.59*f*f);
 color+=vec3(.35,.38,.36)*smoothstep(1.53,2.48,cos(a)+cos(b)+.59*sin(c));
 color*=1.-.38*smoothstep(.92,1.,length(edge));
 gl_FragColor=vec4(color*mix(vec3(1.),vec3(.76,.63,.61),dusk),1.);
 #include <colorspace_fragment>
 }`
 // Launch velocities satisfy the ballistic equation with the specified apex and impact point.
 const pts=[],uv=[],index=[],orig=[],velocity=[],phases=[],impact=[],ringUV=[],phaseRing=[],ri=[]
 const groups=[]
 let seed=53
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const drop=(p,v,life,delay,w,fade,kind)=>{
  orig.push(p.x,p.y,p.z);velocity.push(...v);phases.push(life,delay,w,fade);impact.push(kind)
 }
 for(let [a,end,h,slot=-1] of jets){
  const group={slot,tri:index.length,drop:orig.length/3,ring:ri.length}
  groups.push(group)
  let b=end.clone();if(b.y<.65)b.y=level+.006
  let height=Math.max(a.y,b.y)+Math.max(.006,h*.81)
  let vy=sqrt(19.62*(height-a.y)),duration=vy/9.81+sqrt(2*(height-b.y)/9.81)
  let vx=(b.x-a.x)/duration,vz=(b.z-a.z)/duration
  let width=h>4?.058:h>2?.034:h<.07?.036:.021
  const small=h<.47
  let radial=new T.Vector3(-vz,0,vx)
  if(radial.lengthSq()<.00001)radial.set(1,0,0)
  radial.normalize()
  let pos=t=>new T.Vector3(a.x+vx*t,a.y+vy*t-4.905*t*t,a.z+vz*t)
  let phase=rand()*tau
  for(let j=0;j<=36;j++){
   let f=j/36,t=f*duration,p=pos(t)
   let normal=new T.Vector3(vx,vy-9.81*t,vz).normalize().cross(radial).normalize()
   let r=width*(1+.33*sin(f*PI))*(1-.65*f**4)
   for(let i=0;i<=6;i++){
    let angle=tau*i/6,pt=p.clone().addScaledVector(radial,cos(angle)*r).addScaledVector(normal,sin(angle)*r)
    let k=pts.length/3
    pts.push(pt.x,pt.y,pt.z);uv.push(f,i/6,phase)
    if(j&&i)index.push(k-8,k-7,k,k-8,k,k-1)
   }
  }
  for(let i=0;i<(small?26:104);i++){
   let jitter=(i%3?.059:.189),q=(rand()-.5)*jitter
   drop(a,[vx+q,vy+(rand()-.5)*jitter,vz+(rand()-.5)*jitter],duration,rand(),.018+rand()*.063,.74,0)
  }
  for(let j=0;j<(small?15:64);j++){
   let t=rand()*tau,k=rand(),v=(.31+rand()*1.07)*(small?.26:1),Y=(.35+2.78*k*k)*(small?.33:1)
   drop(b,[v*cos(t),Y,v*sin(t)],Y/4.905,rand(),.018+rand()*.053,.49+.45*rand(),1)
  }
  for(let j=0;j<(small?1:9);j++)drop(b,[(rand()-.5)*.55,rand()*.32,(rand()-.5)*.55],.54+rand()*.25,rand(),.19+.36*rand(),.106,2)
  for(let [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
   phaseRing.push(b.x+u*(small?.136:.71),b.y+.009,b.z+v*(small?.136:.71));ringUV.push(u,v,phase)
  }
  let k=phaseRing.length/3;ri.push(k-4,k-3,k-2,k-4,k-2,k-1)
 }
 const translucent={transparent:true,side:T.DoubleSide,depthWrite:false,uniforms:{time,dusk}}
 const pipe=geometry(pts,index)
 attribute(pipe,'flow',uv,3)
 const stream=new T.Mesh(pipe,new T.ShaderMaterial({...translucent,
 vertexShader:`uniform float time;attribute vec3 flow;varying vec3 q;
 void main(){q=flow;vec3 p=position;p.xz+=sin(flow.x*3.14159)*vec2(cos(flow.x*29.-time*9.+flow.z),sin(flow.x*22.-time*10.+flow.z))*.012;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
 fragmentShader:`uniform float time,dusk;varying vec3 q;
 void main(){
 float v=.5+.5*cos(q.x*103.-time*23.+q.z+sin(71.*q.x-17.*time));
 float shine=pow(abs(cos(q.y*6.283+q.z)),4.);
 gl_FragColor=vec4(mix(vec3(.53,.82,.88),vec3(1.),.28+shine*.5+v*.2),(.186+shine*.269+v*.191)*(1.-q.x*q.x*.64));
 }`}))
 stream.renderOrder=2;ancient.add(stream)
 const g=geometry(orig);attribute(g,'launch',velocity,3);attribute(g,'spec',phases,4);attribute(g,'kind',impact,1)
 const mist=new T.Points(g,new T.ShaderMaterial({...translucent,
 vertexShader:`uniform float time;attribute vec3 launch;attribute vec4 spec;attribute float kind;varying float opacity;
 void main(){
 float phase=fract(time/spec.x+spec.y);float t=phase*spec.x;
 vec3 p=position+launch*t;
 if(kind<1.5)p.y-=4.905*t*t;
 vec4 q=modelViewMatrix*vec4(p,1.);
 gl_Position=projectionMatrix*q;
 gl_PointSize=clamp(spec.z*690./max(.01,-q.z),1.,82.);
 opacity=spec.w*(kind>1.5?sin(phase*3.14159):kind>.5?1.-phase*.66:.5+.5*phase);
 }`,
 fragmentShader:`varying float opacity;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(.94,.99,1.,opacity*(1.-smoothstep(.01,.5,d)));}`}))
 mist.frustumCulled=false;mist.renderOrder=4;ancient.add(mist)
 let gg=geometry(phaseRing,ri);attribute(gg,'q',ringUV,3)
 const foam=new T.Mesh(gg,new T.ShaderMaterial({...translucent,
 vertexShader:'attribute vec3 q;varying vec3 v;void main(){v=q;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform float time;varying vec3 v;void main(){
 float r=length(v.xy);float f=sin(v.x*38.+time*4.)*cos(v.y*29.-time*3.);
 float ring=pow(.5+.5*sin(r*28.-time*9.+v.z+f*.34),7.);
 float foam=(.61+.27*f)*(1.-smoothstep(.07,.32,r+f*.09));
 gl_FragColor=vec4(.83,.98,1.,foam+ring*(1.-r)*.68);
 }`}))
 foam.renderOrder=3;ancient.add(foam)
 // Only rebuild indices when the visitor selects a different watch.
 groups.push({tri:index.length,drop:orig.length/3,ring:ri.length})
 function setHour(value){
  hour.value=value
  for(const [geom,source,key] of [[pipe,index,'tri'],[gg,ri,'ring'],[g,null,'drop']]){
   const visible=[]
   for(let i=0;i<groups.length-1;i++){
    const {slot}=groups[i]
    if(value!==-1&&slot!==-1&&slot!==value)continue
    for(let n=groups[i][key];n<groups[i+1][key];n++)visible.push(source?source[n]:n)
   }
   if(!geom.index)geom.setIndex(Array.from({length:orig.length/3},(_,i)=>i))
   geom.index.array.set(visible);geom.index.needsUpdate=true;geom.setDrawRange(0,visible.length)
  }
 }
 return {time,dusk,mirror,hour,setHour,update(t,camera){
  time.value=t
  let close=ancient.visible&&pools.some(([x,z])=>Math.hypot(camera.position.x-x,camera.position.z-z)<85)
  mirror.visible=close;stream.visible=close;mist.visible=close;foam.visible=close
 }}
}
