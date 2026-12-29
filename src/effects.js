import * as T from 'three'

// 全屏“穿越”年代卡：水墨晕开 + 标题浮现，纯展示、不拦截鼠标。
export function travelCard(kicker,title,sub=''){
 let el=document.getElementById('travelCard')
 if(!el){
  el=document.createElement('div');el.id='travelCard'
  document.body.appendChild(el)
 }
 el.innerHTML=`<div class="tc-veil"></div>
  <div class="tc-copy"><small>${kicker}</small><b>${title}</b>${sub?`<i>${sub}</i>`:''}</div>`
 el.classList.remove('show')
 void el.offsetWidth
 el.classList.add('show')
 clearTimeout(el._timer)
 el._timer=setTimeout(()=>el.classList.remove('show'),2400)
}

function glowTexture(){
 const c=document.createElement('canvas');c.width=c.height=128
 const g=c.getContext('2d')
 const r=g.createRadialGradient(64,64,0,64,64,64)
 r.addColorStop(0,'rgba(255,224,150,.95)')
 r.addColorStop(.35,'rgba(255,170,80,.45)')
 r.addColorStop(1,'rgba(255,150,60,0)')
 g.fillStyle=r;g.fillRect(0,0,128,128)
 return new T.CanvasTexture(c)
}

// 玩家在湖面释放的荷花灯：共享几何材质，暖光用加法贴片，避免动态点光源开销。
export function lotusFleet(scene){
 const petalGeo=new T.SphereGeometry(.2,8,6)
 const petalMat=new T.MeshStandardMaterial({color:0xf0a4c0,roughness:.55,side:T.DoubleSide,emissive:0x5a1f33,emissiveIntensity:.3})
 const coreMat=new T.MeshBasicMaterial({color:0xffe6a3})
 const glow=glowTexture()
 const items=[]
 function release(x,z){
  const g=new T.Group()
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4
   const p=new T.Mesh(petalGeo,petalMat)
   p.scale.set(1,.42,1.5)
   p.position.set(Math.cos(a)*.21,.05,Math.sin(a)*.21)
   p.rotation.y=-a
   g.add(p)
  }
  const core=new T.Mesh(new T.SphereGeometry(.09,10,8),coreMat)
  core.position.y=.1;g.add(core)
  const halo=new T.Sprite(new T.SpriteMaterial({map:glow,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
  halo.scale.set(1.25,1.25,1);halo.position.y=.14;g.add(halo)
  g.position.set(x,-.28,z)
  scene.add(g)
  items.push({g,age:0,phase:Math.random()*6.28})
  while(items.length>8)scene.remove(items.shift().g)
 }
 function update(dt,t){
  for(let i=items.length-1;i>=0;i--){
   const it=items[i]
   it.age+=dt
   it.g.position.z+=dt*.55
   it.g.position.y=-.28+Math.sin(t*2+it.phase)*.035
   it.g.rotation.y+=dt*.18
   it.g.scale.setScalar(Math.min(1,it.age*.9))
   if(it.age>28){scene.remove(it.g);items.splice(i,1)}
  }
 }
 return {release,update}
}
