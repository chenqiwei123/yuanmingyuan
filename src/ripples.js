import * as T from 'three'

// Periodic, band-limited wave slopes. Unlike per-frame noise this texture
// can use mip filtering, so ripples disappear smoothly at grazing angles.
function capillaries(){
 const size=256,rgba=new Uint8Array(size*size*4)
 const waves=[[3,1,1],[2,-4,.83],[1,6,.6],[7,-3,.46],[9,5,.33],[7,14,.33],[-19,8,.18],[26,-15,.13],[11,36,.083]]
 const table=Array.from({length:size},(_,i)=>Math.cos(i*2*Math.PI/size))
 for(let j=0;j<size;j++)for(let i=0;i<size;i++){
  let dx=0,dz=0,h=0
  for(const [x,z,w] of waves){
   const a=x*i+z*j+13*x*z
   dx+=w*x*table[a&255];dz+=w*z*table[a&255];h+=w*table[(a-64)&255]
  }
  const k=(i+size*j)*4
  rgba[k]=128+dx*5.1;rgba[k+1]=128+dz*5.1;rgba[k+2]=128+h*28;rgba[k+3]=255
 }
 const map=new T.DataTexture(rgba,size,size)
 map.wrapS=map.wrapT=T.RepeatWrapping;map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
 map.generateMipmaps=true;map.needsUpdate=true
 return map
}

const optics=`
 uniform float time,dusk;
 uniform sampler2D tDiffuse,slopes;
 varying vec4 vUv;
 varying vec2 wp;
 vec3 waves(vec2 p){
  vec3 a=texture2D(slopes,p*vec2(.215,.395)+time*vec2(-.049,.018)).xyz-.5;
  vec3 b=texture2D(slopes,p.yx*vec2(.504,-.33)+time*vec2(.049,.021)).yxz-.5;
  vec3 c=texture2D(slopes,p*vec2(.836,1.783)+time*vec2(.067,-.122)).xyz-.5;
  return a+b*vec3(.66,-.7,.66)+.36*c;
 }
 vec3 surface(vec2 slope,vec3 eye,vec3 depth,float foam,float sky){
  vec3 N=normalize(vec3(slope.x,1.,slope.y));
  float facing=clamp(dot(eye,N),0.,1.);
  float fresnel=.027+.973*pow(1.-facing,5.);
  vec2 proj=vUv.xy/vUv.w;
  vec3 vn=mat3(viewMatrix)*vec3(slope.x,0.,slope.y);
  vec2 bend=vn.xy*vec2(.056,.071)+vec2(0.,vn.z*.138);
  vec2 uv=clamp(proj+bend,.002,.998);
  vec3 reflection=texture2D(tDiffuse,uv).rgb;
  vec3 sun=normalize(vec3(-.65,mix(.94,.31,dusk),.87));
  vec3 H=normalize(sun+eye);
  float spec=pow(max(dot(N,H),0.),485.);
  float sheen=pow(max(dot(N,H),0.),39.);
  vec3 col=mix(depth,reflection*vec3(.87,.974,.961),mix(sky,.975,fresnel));
  col+=vec3(1.,.875,.652)*(spec*1.45+.064*sheen);
  return mix(col,vec3(.68,.86,.815),clamp(foam,0.,.83))*mix(vec3(1.),vec3(.82,.65,.6),dusk);
 }`

export function surfaceDetail(mirror,lake,time,dusk){
 const slopes={value:capillaries()}
 const dots=Array.from({length:10},()=>new T.Vector4(0,0,-100,0))
 const trace=new T.Vector4(),pace={value:0}
 for(const surface of [lake,mirror]){
  const m=surface.material
  Object.assign(m.uniforms,{time,dusk,slopes})
  m.vertexShader='varying vec2 wp,edge;\n'+m.vertexShader.replace('vUv =','wp=(modelMatrix*vec4(position,1.)).xz;edge=uv;vUv =')
 }
 Object.assign(lake.material.uniforms,{dots:{value:dots},trace:{value:trace},pace})
 lake.material.fragmentShader=optics+`
 uniform vec4 trace,dots[10];
 uniform float pace;
 void main(){
  vec3 v=cameraPosition-vec3(wp.x,-.56,wp.y);
  float rangeToEye=length(v);
  vec3 eye=normalize(v);
  vec3 w=waves(wp);
  vec2 slope=w.xy*.131+vec2(.017,.026)*sin(dot(wp,vec2(1.27,2.14))-time*2.17+w.z);
  float foam=0.;
  vec2 d=wp-trace.xy;
  if(dot(d,d)<210.&&pace>0.001){
   vec2 st=vec2(dot(d,vec2(trace.w,-trace.z)),dot(d,trace.zw));
   float a=abs(st.x),z=st.y;
   float tail=smoothstep(-2.48,-.85,z)*(1.-smoothstep(2.,11.,z))*pace;
   float rim=a-(.67+.235*max(0.,z+.55))+.068*w.z;
   float envelope=exp(-2.6*abs(rim))*tail;
   float k=rim*19.+1.1*w.z+time*1.86;
   slope+=vec2(sign(st.x)*trace.w,-sign(st.x)*trace.z)*cos(k)*envelope*.203;
   foam+=envelope*smoothstep(.43,1.,sin(k)+1.28*w.z)*.52;
   foam+=tail*exp(-abs(a-.47)*4.)*smoothstep(1.,2.4,z)*max(0.,w.z+.14)*.98;
   for(int i=0;i<10;i++){
    float age=time-dots[i].z;
    if(age<0.||age>2.25)continue;
    vec2 off=wp-dots[i].xy;
    float r=length(off)+.0001;
    float crest=r-.12-.571*age;
    float f=exp(-abs(crest)*7.)*(1.-age/2.25)*dots[i].w;
    slope+=off/r*(f*.14*cos(crest*31.+.57*w.z));
    foam+=f*smoothstep(.14,.99,cos(crest*24.)+w.z)*.39;
    foam+=exp(-r*4.-age*2.)*(.79+w.z);
   }
  }
  vec3 water=vec3(.018,.116,.107)+vec3(.02,.043,.021)*(.5+.5*sin(wp.x*.436+sin(wp.y*.37)));
  vec3 col=surface(slope,eye,water,foam,.243);
  col=mix(col,vec3(.51,.62,.68)*(1.-.4*dusk),smoothstep(65.,312.,rangeToEye)*.8);
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
 }`
 mirror.material.fragmentShader=optics+`
 varying vec2 edge;
 void main(){
  vec3 view=normalize(cameraPosition-vec3(wp.x,.514,wp.y));
  vec3 w=waves(wp*1.31);
  vec2 u=wp+w.xy*.069;
  float a=sin(dot(u,vec2(7.,14.))+time*.96+sin(u.x*6.-time));
  float b=cos(dot(u,vec2(-15.,8.))-time*.82+cos(u.y*8.+time*.53));
  float caustic=pow(1.-abs(a*b),14.);
  vec3 bottom=vec3(.056,.201,.164)*(.915+.24*caustic+.124*w.z);
  float rim=smoothstep(.9,1.,length(edge));
  vec3 col=surface(w.xy*.118,view,bottom,0.,.272)*(1.-.33*rim);
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
 }`
 // Spray on entry and droplets draining off the lifted blade. Store the
 // impulse in world space so rings and droplets stay behind in a turn.
 const pos=new T.BufferAttribute(new Float32Array(180*3),3)
 const g=new T.BufferGeometry();g.setAttribute('position',pos)
 const spray=new T.Points(g,new T.PointsMaterial({size:.026,transparent:true,opacity:.64,color:0xd0eff1,depthWrite:false}))
 spray.frustumCulled=false;spray.visible=false;lake.parent.add(spray)
 const drops=[]
 let i=0,last=[-10,-10]
 return function stroke(boat,rig,t,dt){
  if(!boat.visible||!dt||Math.hypot(trace.x-boat.position.x,trace.y-boat.position.z)>3){
   for(const dot of dots)dot.z=-100
   drops.length=0;spray.visible=false;pace.value=0;last=[-10,-10]
   if(!boat.visible)return
  }
  const a=boat.rotation.y
  trace.set(boat.position.x,boat.position.z,Math.sin(a),Math.cos(a))
  pace.value=Math.max(rig.effort,pace.value-dt*.56)
  rig.oars.forEach(({point,wet},side)=>{
   if(!wet||t-last[side]<.154)return
   last[side]=t
   dots[i++%dots.length].set(point.x,point.z,t,rig.effort)
   for(let j=0;j<14;j++){
    const angle=j*2.39+t
    drops.push({t,x:point.x,z:point.z,dx:.61*Math.sin(angle),dz:.58*Math.cos(angle),vy:.59+.94*((j*7)%13)/13})
   }
  })
  let n=0
  for(let j=drops.length-1;j>=0;j--){
   const q=drops[j],a=t-q.t,h=a*(q.vy-4.905*a)
   if(h<0){drops.splice(j,1);continue}
   pos.setXYZ(n++,q.x+q.dx*a,h-.549,q.z+q.dz*a)
  }
  spray.visible=n>0;pos.needsUpdate=true;g.setDrawRange(0,n)
 }
}
