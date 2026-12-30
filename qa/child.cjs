// Deterministic views of the visitor; sample the mesh and action paths of the real game.
const fs=require('fs'),path=require('path'),{pathToFileURL}=require('url'),{chromium}=require('playwright-core')
const dir='qa/v7/child/'
;(async()=>{
 fs.mkdirSync(dir,{recursive:true})
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage({viewport:{width:1024,height:768}})
  const errors=[]
  p.on('pageerror',e=>{console.error(e);errors.push(e.message)})
  p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text().slice(0,420))}})
  await p.goto(pathToFileURL(path.resolve(process.env.OFFLINE?'圆明园·水法遗梦.html':'圆明园.html')).href+'?scene=谐奇趣&audit',{timeout:90000})
  await p.waitForFunction(()=>!!window.testWorld,null,{timeout:70000})
  const names=await p.evaluate(()=>{
   const w=testWorld
   w.paused=true
   w.stand(-91,13,Math.PI)
   window.press=(code,v=true)=>window.dispatchEvent(new KeyboardEvent(v?'keydown':'keyup',{code}))
   let count=0,parts=[]
   if(!w.actor.boy)throw Error('wrong default')
   w.actor.body.traverse(o=>{
    if(!o.isMesh)return
    const g=o.geometry
    g.computeBoundingBox()
    if(!g.attributes.position.array.every(Number.isFinite))throw Error('bad '+o.name)
    parts.push(o.name);count+=g.index.count/3
   })
   if(parts.filter(x=>x==='trouser').length!==2||!parts.includes('pin'))throw Error('missing parts')
   if(w.actor.body.scale.y!==.71||count<200000)throw Error('unexpected size or mesh')
   return {count,parts}
  })
  console.log(names)
  const shots=['front','side','back','face','start','walk','run','lift','jump','land','bow','sit','wave']
  for(const n of shots){
   const jpg=await p.evaluate(n=>{
    const w=testWorld
    function advance(frames){for(let i=0;i<frames;i++)w.advance(1/60)}
    if(n==='start'){w.setPos(0);w.walk(0)}
    if(n==='walk'){press('KeyW');advance(14)}
    if(n==='run'){press('ShiftLeft');advance(17);press('KeyW',false);press('ShiftLeft',false)}
    if(n==='lift'){w.setPos(0);w.walk(0);press('KeyF');press('KeyF',false);advance(33);if(!w.state.carried)throw Error('pickup')}
    if(n==='jump'){press('Space');press('Space',false);advance(19);if(!w.state.air)throw Error('jump')}
    if(n==='land'){advance(31);if(w.state.air)throw Error('landing')}
    if(['bow','sit','wave'].includes(n)){w.setPos(0);w.walk(0);w.player.playEmote(n);advance(n==='sit'?24:39)}
    if(w.state.carried&&Math.hypot(...w.state.hand.map((v,i)=>v-w.state.lamp[i]))>.005)throw Error('lamp detached '+n)
    const [x,y,z]=w.state.pos,front=['front','side','face','back'].includes(n)
    let a=({front:0,face:.24,side:1.57,back:3.22,walk:2.31,run:1.22,sit:1.58})[n]??2.7
    let r=n==='face'?.625:2.24
    const height=n==='face'?1.112:.657
    w.view(x+r*Math.sin(a),y+height+.087,z+r*Math.cos(a),x,y+height,z,n==='face'?35:39,true)
    if(w.renderer.getContext().getError())throw Error('GL error '+n)
    return w.renderer.domElement.toDataURL('image/jpeg',.94).split(',')[1]
   },n)
   fs.writeFileSync(dir+n+'.jpg',Buffer.from(jpg,'base64'))
  }
  if(errors.length)throw Error(errors[0])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
