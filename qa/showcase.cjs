// Offline visual regression views. With "film", render deterministic frames for Blender's video sequencer.
const {chromium}=require('playwright-core'),fs=require('fs'),{pathToFileURL}=require('url'),path=require('path')
const dest='qa/v5/'
const views={
 front:[-91,6.4,31,-91,6,-11,53],
 water:[-93,2.04,7.25,-91,2.15,-1.1,59],
 stonefish:[-93.59,1.88,1.03,-95.94,1.55,-1.02,39],
 face:[-91.267,1.173,12.668,-91,1.139,12.04,32,true],
 profile:[-91.55,1.16,12.21,-91,1.139,12.03,39,true],
 rear:[-90.64,1.16,11.34,-91,1.051,12,53,true],
 dress:[-91.83,1.04,14.09,-91,.712,12,39,true],
 lantern:[-89.71,1.11,16.49,-91,.749,18,42,true],
 jump:[-88.24,1.63,18.1,-91,1.359,16.9,44,true],
 haiyan:[-35,4,-13,2,5,-15,52],
 window:[-10.3,2.3,-.9,-3,3,1,46],
 fountain:[87,4.4,13,87,5,-26,55],
 pavilion:[6,8,50,-38,8.5,97,41],
 island:[-38,3,60,-38,7,97,54],
 court:[-554,33,383,-571,2,345,51],
 rearhall:[-570,2.5,337,-571,4.7,327,68],
 idle:[-91.72,.978,14.06,-91,.7,12,39,true],
 screen:[87,2.69,-.9,87,3,18.7,56],
 stonework:[87,2.69,-.9,87,3,18.7,56],
 antlers:[91,3.17,-4.63,87,3.8,-12.4,56],
 lanternMaze:[-84,8.3,-28,-91,3.7,-55,53],
 north:[-89.24,2.98,-30.81,-91,1.12,-27.31,68],
 balcony:[-10.816,7.081,-9.32,-3.139,7.631,-5.717,54],
 clock:[-29,2.57,-7,-13,2.88,-15,59],
 lake:[-49,2.2,26,-88,2.9,37,53],
 horse:[-17.28,2.42,-10.1,-17.04,2.34,-7.51,31],
 zodiac:[-18.82,2.45,-11.97,-17.04,2.24,-7.74,34],
 xie:[-91,4.8,28,-91,7,-11,54],
 hall:[-577,2.6,423,-574,2.8,417,55],
 play:null,portrait:null,sunset:[-60,2.9,37,-38,6.4,97,39]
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
 await p.waitForFunction(()=>window.testWorld,null,{timeout:55000})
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
   if(n==='idle'){
    w.stand(-91,12,Math.PI)
    for(let j=0;j<41;j++)w.advance(.05)
   }
   if(n==='lantern'||n==='jump'){
    press('KeyF');press('KeyF',false)
    for(let i=0;i<10;i++)w.walk(.05)
    if(n==='jump'){
     press('Space');press('KeyW')
     for(let i=0;i<8;i++)w.walk(.04)
     press('Space',false);press('KeyW',false)
    }
   }
   if(n==='stonework')w.eraSet(true)
   if(n==='haiyan')w.world.hydraulics.setHour(-1)
   if(n==='clock'){w.setPos(2);w.walk(0);w.world.hydraulics.setHour(-1);press('KeyY');press('KeyY',false)}
   if(n==='sunset'){w.setPos(5);w.walk(0);press('KeyT');press('KeyT',false)}
   if(n==='portrait'){press('KeyO');press('KeyO',false);w.walk(0)}
   if(v)w.view(...v);else w.frame()
   if(n==='clock')w.world.hydraulics.setHour(-1)
   if(n==='stonework')w.eraSet(false)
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
     if(shot===2)w.setPos(3)
     if(shot===3)w.setPos(2)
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
     w.view(x+r*Math.sin(a),1.18-.145*s,z+r*Math.cos(a),x,1.138-.226*s,z,36,true)
    }else if(shot===1){
     const r=1.65+2.18*s,a=.44+2.33*s
     w.view(x+r*Math.sin(a),1.145+.604*s,z-r*Math.cos(a),x,.851-.18*s+y*.74,z,44,true)
    }else if(shot===2){
     w.view(91.6-4.6*s,3.19+1.84*s,-4.7+12.8*s,87,3.82+1.12*s,-13-5*s,56)
    }else{
     w.view(-29.5-6.8*s,3.35+2.36*s,-10-5*s,1,5.83,-15,55)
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
