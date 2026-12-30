// Drive actual controls, sample the posed meshes, then render through WebGL.
const {chromium}=require('playwright-core'),fs=require('node:fs'),path=require('node:path')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
const dir='qa/v7/test/'
fs.mkdirSync(dir,{recursive:true})
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
 const errors=[]
 try{
  const p=await browser.newPage({viewport:{width:1280,height:800}})
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-460))})
  const avatar=process.argv[2]||'boy'
  const external=['girl','man'].includes(avatar)
  const file=external||process.env.OFFLINE?'圆明园·水法遗梦.html':'圆明园.html'
  await p.goto(pathToFileURL(path.resolve(file)).href+'?scene=海晏堂&audit&avatar='+avatar,{timeout:120000})
  await p.waitForFunction(()=>!!window.testWorld,null,{timeout:90000})
  if(external)await p.waitForFunction(()=>!!testWorld.actor.external,null,{timeout:90000})
  await p.evaluate(()=>{testWorld.paused=true;window.w=testWorld;window.key=(code,v=true)=>window.dispatchEvent(new KeyboardEvent(v?'keydown':'keyup',{code}))})
  if(avatar==='boy'){
   const labels=await p.evaluate(()=>{
    w.setPos(2);w.walk(0);key('KeyI');key('KeyI',false)
    const sequence=[]
    for(let i=0;i<12;i++){
     w.walk(.02)
     sequence.push(document.getElementById('specimen').textContent)
     if(w.actor.root.visible||document.getElementById('caption').hidden)throw Error('lens')
     key('ArrowRight');key('ArrowRight',false)
    }
    w.walk(.02);w.frame()
    return sequence
   })
   assert.equal(new Set(labels).size,12)
   assert.equal(labels.filter(x=>x.includes('传世')).length,7)
   await p.screenshot({path:dir+'lens.jpg',quality:94,timeout:60000})
   await p.keyboard.press('Escape')
   assert(await p.locator('#caption').isHidden())
  }
  const results=await p.evaluate(()=>{
   w.stand(-38,48,Math.PI)
   const r=w.actor.rowing
   const gaps=[0,0],depth=[Infinity,-Infinity]
   let dips=0,turn=0,wet=false
   key('KeyW')
   for(let j=0;j<195;j++){
    if(j===155)key('KeyD')
    w.advance(1/60)
    if(!w.state.boating)throw Error('lost the boat')
    for(const [i,o] of r.oars.entries()){
     const tip=o.tip.getWorldPosition(o.point.clone())
     depth[0]=Math.min(depth[0],tip.y);depth[1]=Math.max(depth[1],tip.y)
     if(!o.palm)throw Error('no grip target')
     gaps[i]=Math.max(gaps[i],o.grip.getWorldPosition(tip).distanceTo(o.palm))
    }
    if(!wet&&r.oars[0].wet)dips++
    wet=r.oars[0].wet;turn=Math.max(turn,Math.abs(r.turn))
   }
   key('KeyD',false);key('KeyW',false)
   return {gaps,depth,dips,turn,pos:w.state.pos}
  })
  console.log(avatar,JSON.stringify(results))
  for(let [i,angle] of [0,1.09,1.59].entries()){
   const data=await p.evaluate(a=>{
    const [x,y,z]=w.state.pos,t=w.actor.boat.rotation.y+a
    w.view(x+Math.sin(t)*2.26,y+1.14,z+Math.cos(t)*2.26,x,y+.54,z,43,true)
    if(w.renderer.getContext().getError())throw Error('WebGL error')
    return w.renderer.domElement.toDataURL('image/jpeg',.95).split(',')[1]
   },angle)
   fs.writeFileSync(dir+avatar+i+'.jpg',Buffer.from(data,'base64'))
  }
  assert(results.dips>=2&&results.depth[0]<-.59&&results.depth[1]>-.48)
  assert(results.turn>.08)
  assert(Math.max(...results.gaps)<.012,'palm separated from handle')
  await p.evaluate(()=>{
   for(let j=0;j<125;j++)w.advance(1/60)
   if(w.actor.rowing.effort>.01||w.actor.rowing.oars.some(o=>o.wet))throw Error('not at rest')
   w.stand(-91,13,Math.PI)
   if(w.state.boating||w.actor.boat.visible)throw Error('disembark')
   key('Space');key('Space',false);w.advance(.04)
   if(!w.state.air)throw Error('jump after landing')
   w.frame()
  })
  assert.deepEqual(errors,[])
  console.log('Stroke, recovery, turn, rest and disembark passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
