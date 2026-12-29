import * as T from 'three'

// Project the current pose and carried lantern onto flat ground. This small
// mask is independent of the garden's much larger cached shadow atlas.
export function movingShadow(renderer,actor,lamps){
 const plane=actor.cast,origin=plane.position
 const scene=new T.Scene(),camera=new T.Camera()
 const target=new T.WebGLRenderTarget(256,256,{depthBuffer:false})
 const ink=new T.ShaderMaterial({
  uniforms:{origin:{value:origin}},depthTest:false,depthWrite:false,side:T.DoubleSide,
  vertexShader:`uniform vec3 origin;
   #include <skinning_pars_vertex>
   void main(){
    vec3 transformed=position;
    #include <skinbase_vertex>
    #include <skinning_vertex>
    vec3 p=(modelMatrix*vec4(transformed,1.)).xyz-origin;
    vec2 ground=p.xz+p.y*vec2(.67327,-.87129);
    gl_Position=vec4(ground*vec2(.4,-.4),0.,1.);
   }`,
  fragmentShader:'void main(){gl_FragColor=vec4(1.);}'
 })
 function proxy(source){
  const mesh=source.isSkinnedMesh?new T.SkinnedMesh(source.geometry,ink):new T.Mesh(source.geometry,ink)
  if(source.isSkinnedMesh){
   mesh.skeleton=source.skeleton
   mesh.bindMatrix=source.bindMatrix
   mesh.bindMatrixInverse=source.bindMatrixInverse
  }
  mesh.frustumCulled=false;mesh.matrixWorldAutoUpdate=false
  mesh.matrixWorld=source.matrixWorld
  scene.add(mesh)
  return mesh
 }
 let subject
 const silhouette=[]
 function follow(body){
  if(subject===body)return
  subject=body
  for(const m of silhouette)scene.remove(m)
  silhouette.length=0
  body.traverseVisible(o=>{if(o.isMesh&&o.name!=='brows'&&o.name!=='lashes')silhouette.push(proxy(o))})
 }
 const lamp=lamps[0].children.map(proxy)
 plane.geometry=new T.PlaneGeometry(5,5)
 plane.scale.setScalar(1)
 plane.material=new T.ShaderMaterial({
  uniforms:{mask:{value:target.texture},spread:{value:.005}},
  transparent:true,depthWrite:false,
  vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform sampler2D mask;uniform float spread;varying vec2 st;
   void main(){
    vec2 d=vec2(.84,.542);
    float amount=0.;
    for(int i=0;i<16;i++){
     d=mat2(-.737,.676,-.676,-.737)*d;
     amount+=texture2D(mask,st+d*spread*sqrt(float(i)/16.)).r;
    }
    gl_FragColor=vec4(.019,.025,.036,amount*.032);
    #include <colorspace_fragment>
   }`
 })
 const clear=new T.Color()
 return held=>{
  if(!plane.visible||!actor.root.visible||actor.boat.visible){plane.visible=false;return}
  follow(actor.external?.model||actor.body)
  actor.root.updateMatrixWorld()
  if(held)held.updateMatrixWorld()
  for(let i=0;i<lamp.length;i++){
   lamp[i].visible=!!held
   if(held)lamp[i].matrixWorld=held.children[i].matrixWorld
  }
  plane.material.uniforms.spread.value=.007+.016*Math.max(0,actor.root.position.y-origin.y)
  const previous=renderer.getRenderTarget(),alpha=renderer.getClearAlpha(),shadows=renderer.shadowMap.enabled
  renderer.getClearColor(clear)
  renderer.shadowMap.enabled=false
  renderer.setRenderTarget(target)
  renderer.setClearColor(0,1);renderer.render(scene,camera)
  renderer.setRenderTarget(previous);renderer.setClearColor(clear,alpha)
  renderer.shadowMap.enabled=shadows
 }
}
