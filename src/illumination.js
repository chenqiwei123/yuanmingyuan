import * as T from 'three'

// Resolve geometric contact shadows in camera space. Only the main view uses
// this pass: mirrors keep their own colour/depth buffers and projection.
export function lighting(renderer,scene,camera){
 const size=new T.Vector2()
 const depth=new T.DepthTexture(1,1,T.UnsignedIntType)
 const target=new T.WebGLRenderTarget(1,1,{depthTexture:depth,samples:2,colorSpace:T.SRGBColorSpace})
 const fullscreen=new T.Scene(),eye=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const material=new T.ShaderMaterial({
  depthTest:false,depthWrite:false,
  uniforms:{focus:{value:0},colorImage:{value:target.texture},zBuffer:{value:depth},pixel:{value:new T.Vector2()},inv:{value:camera.projectionMatrixInverse},focal:{value:0}},
  vertexShader:`varying vec2 st;
  void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`varying vec2 st;
  uniform sampler2D colorImage,zBuffer;
  uniform mat4 inv;
  uniform vec2 pixel;
  uniform float focal,focus;
  vec3 unproject(vec2 uv){
   vec4 p=inv*vec4(uv*2.-1.,texture2D(zBuffer,uv).x*2.-1.,1.);
   return p.xyz/p.w;
  }
  vec3 slope(vec3 center,vec2 axis){
   vec3 lo=center-unproject(st-axis),hi=unproject(st+axis)-center;
   return abs(lo.z)<abs(hi.z)?lo:hi;
  }
  float contact(vec3 p){
   vec3 N=normalize(cross(slope(p,vec2(pixel.x,0.)),slope(p,vec2(0.,pixel.y))));
   float radius=clamp(-.037*p.z,.028,1.1);
   float reach=clamp(focal*radius/(-p.z),3.,34.);
   float total=0.;
   vec2 dir=vec2(.819,.574);
   for(int i=0;i<16;i++){
    dir=mat2(-.737,.676,-.676,-.737)*dir;
    float f=(float(i)+.75)/16.;
    vec2 at=st+pixel*floor(.5+dir*(1.4+reach*f*f));
    vec3 delta=unproject(at)-p;
    float d=max(length(delta),.00001);
    float occ=max(dot(N,delta)/d-.112,0.);
    total+=occ*(1.-smoothstep(radius*.18,radius*1.24,d));
   }
   return min(total*.145,.64)*(1.-smoothstep(58.,110.,-p.z));
  }
  void main(){
   vec3 c=texture2D(colorImage,st).rgb;
   vec3 p=unproject(st);
   if(focus>0.&&-p.z>focus+.22){
    float blur=smoothstep(.22,2.8,-p.z-focus)*min(7.,.008/pixel.y);
    float count=1.;
    vec2 dir=vec2(1.,0.);
    for(int i=0;i<25;i++){
     dir=mat2(-.737,.676,-.676,-.737)*dir;
     vec2 at=st+dir*sqrt((float(i)+.5)*.04)*pixel*blur;
     if(-unproject(at).z>focus+.2){c+=texture2D(colorImage,at).rgb;count+=1.;}
    }
    c/=count;
   }
   if(p.z> -110.)c*=1.-contact(p);
   float lum=dot(c,vec3(.2126,.7152,.0722));
   c=mix(vec3(lum),c,.924);
   c=c*(1.115-.106*c);
   c*=1.-.32*dot(st-.5,st-.5);
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
  }`
 })
 fullscreen.add(new T.Mesh(new T.PlaneGeometry(2,2),material))
 const enabled=!new URLSearchParams(location.search).has('lite')
 return function draw(focus=0){
  material.uniforms.focus.value=focus
  if(!enabled){renderer.render(scene,camera);return}
  renderer.getDrawingBufferSize(size)
  target.setSize(size.x,size.y)
  material.uniforms.pixel.value.set(1/size.x,1/size.y)
  material.uniforms.focal.value=size.y*camera.projectionMatrix.elements[5]*.5
  renderer.setRenderTarget(target)
  renderer.render(scene,camera)
  renderer.setRenderTarget(null)
  renderer.render(fullscreen,eye)
 }
}
