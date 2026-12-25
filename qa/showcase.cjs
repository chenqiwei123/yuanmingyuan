// Offline visual regression views. With "film", render deterministic frames for Blender's video sequencer.
const {chromium}=require('playwright-core'),fs=require('fs'),{pathToFileURL}=require('url'),path=require('path')
const dest='qa/v4/'
const views={
 face:[-91.15,1.61,12.62,-91,1.585,12.04,34,true],
 profile:[-91.46,1.57,12.21,-91,1.586,12.03,39,true],
 rear:[-90.64,1.63,11.34,-91,1.439,12,53,true],
 dress:[-91.83,1.27,14.2,-91,.92,12,49,true],
 lantern:[-89.32,1.32,16.12,-91,1.03,18,48,true],
 jump:[-87.21,1.75,20,-91,1.44,16.9,40,true],
 haiyan:[-35,4,-13,2,5,-15,52],
 window:[-10.3,2.3,-.9,-3,3,1,46],
 fountain:[87,4.4,13,87,5,-26,55],
 pavilion:[-4,5,62,-38,5,97,47],
 xie:[-91,2.2,18,-91,5,-11,55],
 hall:[-577,2.6,423,-574,2.8,417,55],
 play:null,portrait:null
}
;(async()=>{
 fs.mkdirSync(dest,{recursive:true})
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 const args=process.argv.slice(2),film=args.includes('film')
 const p=await b.newPage({viewport:{width:1280,height:720}})
 const errors=[]
 p.on('pageerror',e=>{console.error(e);errors.push(e.message)})
 p.on('console',msg=>{if(msg.type()==='error'||/no image data found|NaN/.test(msg.text())){errors.push(msg.text());console.log(msg.text().slice(0,900))}})
 await p.goto(pathToFileURL(path.resolve('圆明园·水法遗梦.html')).href+'?audit&scene=海晏堂')
 await p.waitForFunction(()=>window.testWorld,null,{timeout:18000})
 await p.evaluate(async()=>{
  const w=testWorld;w.paused=true
  const images=new Set()
  w.scene.traverse(o=>{for(const m of [o.material?.map,o.material?.normalMap])if(m?.image?.decode)images.add(m.image)})
  await Promise.all(Array.from(images,i=>i.decode()))
  const unique=new Set()
  w.scene.traverse(o=>{
   if(o.geometry)unique.add(o.geometry)
  })
  for(let g of unique)for(let attr of Object.values(g.attributes)){
   if(!attr.array.every(Number.isFinite))throw Error('Invalid vertex '+g.name)
  }
  w.renderer.shadowMap.needsUpdate=true
  window.press=(code,on=true)=>window.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code}))
  window.snap=()=>w.renderer.domElement.toDataURL('image/jpeg',.956).split(',')[1]
 })
 for(const name of args.length?args:Object.keys(views)){
  if(name==='film')continue
  let data=await p.evaluate(([n,v])=>{
   const w=testWorld
   w.setPos(0);w.walk(0)
   if(['face','profile','rear','dress'].includes(n))w.stand(-91,12,Math.PI)
   if(n==='lantern'||n==='jump'){
    press('KeyF');press('KeyF',false)
    for(let i=0;i<10;i++)w.walk(.05)
    if(n==='jump'){
     press('Space');press('KeyW')
     for(let i=0;i<8;i++)w.walk(.04)
     press('Space',false);press('KeyW',false)
    }
   }
   if(n==='portrait'){press('KeyO');press('KeyO',false);w.walk(0)}
   if(v)w.view(...v);else w.frame()
   if(w.renderer.getContext().getError())throw Error('WebGL render failure: '+n)
   return [snap(),w.state.pos]
  },[name,views[name]])
  fs.writeFileSync(dest+name+'.jpg',Buffer.from(data[0],'base64'));console.log(name,data[1])
 }
 if(film){
  fs.mkdirSync(dest+'frames',{recursive:true})
  for(let i=0;i<288;i++){
   let data=await p.evaluate(i=>{
    const w=testWorld
    const shot=Math.floor(i/72),j=i%72,t=j/71,s=t*t*(3-2*t)
    if(!j){
     if(shot===0)w.stand(-91,12,Math.PI)
     if(shot===1){w.setPos(0);w.walk(0);press('KeyF');press('KeyF',false)}
     if(shot===2)w.setPos(2)
     w.renderer.shadowMap.needsUpdate=true
    }
    if(shot===1){
     if(j===14)press('KeyW')
     if(j===29){press('Space');press('Space',false)}
     if(j===55)press('KeyW',false)
    }
    w.advance(1/24)
    const [x,y,z]=w.state.pos
    if(shot===0){
     const a=-.61+.85*s,r=.68+.81*s
     w.view(x+r*Math.sin(a),1.63-.21*s,z+r*Math.cos(a),x,1.574-.26*s,z,36,true)
    }else if(shot===1){
     const r=1.65+2.18*s,a=.44+2.33*s
     w.view(x+r*Math.sin(a),1.54+.57*s,z-r*Math.cos(a),x,1.15-.21*s+y*.74,z,44,true)
    }else if(shot===2){
     w.view(-12-2*s,6.5+3.85*s,3.9-5*s,-3.3,7.4+s,-2.2-7*s,48)
    }else{
     w.view(-32-6*s,2.8+2.56*s,-12-3*s,2,5.26,-15,54)
    }
    if(w.renderer.getContext().getError())throw Error('WebGL error in frame '+i)
    return snap()
   },i)
   fs.writeFileSync(dest+'frames/'+String(i).padStart(3,'0')+'.jpg',Buffer.from(data,'base64'))
   if(i%12===0)console.log('frame',i)
  }
 }
 if(errors.length)throw Error(errors[0])
 }finally{await b.close()}
})()
