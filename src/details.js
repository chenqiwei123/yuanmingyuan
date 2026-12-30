import * as T from 'three'
// Pigmented beam decoration. One atlas tile repeats over every bay.
export function detailing(texture,stamp,quad,cube,box,cyl,ball){
 const map=texture(512,(g,n)=>{
  g.fillStyle='#165965';g.fillRect(0,0,n,n)
  g.scale(1,4)
  for(let i of [0,127]){
   g.fillStyle='#c08d3e';g.fillRect(0,i?122:0,n,6)
   g.fillStyle='#63a897';g.fillRect(0,i?115:9,n,4)
   g.fillStyle='#0f3742';g.fillRect(0,i?110:15,n,3)
  }
  g.translate(256,64);g.fillStyle='#122f49';g.fillRect(-94,-41,188,82)
  for(let k of [-1,1]){
   g.save();g.scale(k,1)
   for(let j=0;j<2;j++){
    g.save();g.translate(130+j*74,0)
    g.strokeStyle='#e7bb65';g.lineWidth=3
    for(let l of [-1,1]){
     g.beginPath();g.moveTo(-38,0);g.quadraticCurveTo(-3,l*63,37,0);g.stroke()
    }
    g.fillStyle='#409477';g.beginPath();g.arc(0,0,18,0,Math.PI*2);g.fill()
    g.fillStyle='#eca853';g.beginPath();g.arc(0,0,8,0,Math.PI*2);g.fill()
    g.restore()
   }
   g.restore()
  }
  for(let j=0;j<12;j++){
   g.rotate(Math.PI/6)
   g.beginPath();g.ellipse(21,0,18,5,0,0,Math.PI*2)
   g.fillStyle=j%2?'#ce9d44':'#ffe391';g.fill()
  }
  g.beginPath();g.arc(0,0,10,0,Math.PI*2);g.fillStyle='#bc4932';g.fill()
 },1)
 const painted=new T.MeshLambertMaterial({map})
 function frieze(x,y,z,w,h){
  stamp(quad,x,y,z,w,h,1,0xffffff,0,0,0,painted)
 }
 function lantern(x,y,z,s){
  cyl(x,y+.68*s,z,.043*s,.55*s,0xb17c35)
  ball(x,y,z,.342*s,.465*s,.342*s,0xe34925)
  for(let j of [-1,1]){
   cyl(x,y+.423*s*j,z,.209*s,.096*s,0x773624)
   cyl(x,y+.39*s*j,z,.238*s,.043*s,0xffc768)
   cyl(x,y+.32*s*j,z,.261*s,.017*s,0xed993a)
  }
  for(let j=0;j<10;j++){
   const a=Math.PI*j/5
   for(let k=-2;k<=2;k++){
    const t=k*.36,r=.341*s*Math.cos(t)
    box(x+r*Math.sin(a),y+.46*s*Math.sin(t),z+r*Math.cos(a),.016*s,.182*s,.014*s,0xeeac54,a,-.74*t)
   }
  }
  cyl(x,y-.535*s,z,.07*s,.14*s,0xd6ac61)
  cyl(x,y-.736*s,z,.071*s,.33*s,0xbd3023,.47)
 }
 return {frieze,lantern}
}
export function skiff(boat){
 const oak=new T.MeshStandardMaterial({color:0x7c4323,roughness:.68})
 const rim=new T.MeshStandardMaterial({color:0xc39155,roughness:.54})
 const bronze=new T.MeshStandardMaterial({color:0x6d4929,metalness:.34})
 const bar=(x,y,z,w,h,d,m,b=0)=>{
  let a=new T.Mesh(new T.BoxGeometry(w,h,d),m);a.position.set(x,y,z);a.rotation.x=b;boat.add(a);return a
 }
 const beam=(a,b,d,m)=>{
  let u=new T.Vector3(...a),v=new T.Vector3(...b),p=new T.Mesh(new T.CylinderGeometry(d,d,v.distanceTo(u),10),m)
  p.position.copy(u).lerp(v,.5);p.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.sub(u).normalize());boat.add(p);return p
 }
 function shell(y,w,m,thick){
  for(let k of [-1,1]){
   let points=[],indices=[]
   for(let j=0;j<=36;j++){
    let t=j/18-1,bow=t*t*t*t,ww=w*(1-.77*bow)
    for(let [offset,H] of [[0,0],[.053,0],[.053,thick],[0,thick],[0,0]])
     points.push(k*(ww+offset+.16*H),y+H+.42*bow,t*2.6)
    if(j)for(let l=0;l<4;l++){
     let a=5*j+l;indices.push(a,a-5,a+1,a+1,a-5,a-4)
    }
   }
   let geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(points,3));geo.setIndex(indices);geo.computeVertexNormals()
   let rail=new T.Mesh(geo,m);m.side=T.DoubleSide;boat.add(rail)
  }
 }
 shell(-.22,.68,oak,.61);shell(.34,.77,rim,.064);shell(.006,.732,bronze,.046)
 for(let j=-13;j<=13;j++){
  let t=j/13
  bar(0,.041+.374*t**4,j*.193,(1-.69*t**4)*1.46,.1,.19,j%3?oak:rim,-.54*t**3)
 }
 for(let k of [-1,1]){
  bar(0,.327,k*1.17,1.51,.095,.34,rim)
  bar(0,.464,k*2.56,.46,.54,.062,oak)
  for(let j=0;j<4;j++)bar(0,.349,k*(1.4+.16*j),1.35-.097*j,.072,.153,oak)
 }
 // Hoop bands, strakes and the cabin sole. Running the grain along the
 // long plank axis keeps the highlights continuous over the curling bow.
 shell(.203,.748,rim,.019);shell(-.077,.714,bronze,.028)
 for(const m of [rim,oak]){
  m.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 stock;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nstock=position;')
   shader.fragmentShader='varying vec3 stock;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    float knot=sin(stock.z*3.+stock.y*8.);
    float t=stock.y*103.+stock.z*2.+2.*knot+sin(stock.x*16.);
    float grain=.067*cos(t)+.056*sin(3.*t+sin(t));
    diffuseColor.rgb*=.94+grain+.055*sin(t*.66+stock.x*6.);
   `)
  }
 }
 for(let k of [-1,1]){
  for(let j=-2;j<=2;j++){
   const z=j*.51
   beam([k*.659,.084,z],[k*.729,.359,z],.036,oak)
  }
  for(let i=-4;i<=4;i++){
   const f=(i*.485/2.6)**4,x=k*(.798-.593*f),y=.408+.42*f
   beam([x,y-.019,.485*i],[x,y,.485*i],.011,bronze)
  }
 }
}
