const {chromium}=require('playwright-core')
const {createServer}=require('node:http')
const assert=require('node:assert/strict')
const fs=require('node:fs')

async function check(){
 const live=process.argv.includes('--live')
 const prefix='/yuanmingyuan/'
 let base='https://chenqiwei123.github.io'+prefix,server,browser
 try{
  if(!live){
   server=createServer((req,res)=>{
    const path=new URL(req.url,'http://127.0.0.1').pathname
    const file=path===prefix?'index.html':path.slice(prefix.length)
    if(!path.startsWith(prefix)||!/^index\.html$|^assets\/[a-z]+\.jpg$|^assets\/avatar\/(uniform-girl|coat-man)\.glb$/.test(file)||!fs.existsSync('dist/'+file)){
     res.writeHead(404);res.end();return
    }
    res.setHeader('Content-Type',file.endsWith('.html')?'text/html; charset=utf-8':file.endsWith('.glb')?'model/gltf-binary':'image/jpeg')
    fs.createReadStream('dist/'+file).pipe(res)
   })
   await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
   base='http://127.0.0.1:'+server.address().port+prefix
  }
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
  const p=await browser.newPage({viewport:{width:1280,height:720}})
  // Inspect real animation frames, including the first frame after WebGL setup.
  await p.addInitScript(()=>{
   window.initialGrips=[]
   function sample(){
    if(window.testWorld)initialGrips.push(testWorld.state.grip)
    if(initialGrips.length<4)requestAnimationFrame(sample)
   }
   requestAnimationFrame(sample)
  })
  const errors=[]
  p.on('pageerror',err=>errors.push(err.message))
  p.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url()])})
  const action=id=>p.locator('[data-action="'+id+'"]').first().click({timeout:30000})
  const visit=async query=>{
   const r=await p.goto(base+query,{timeout:90000})
   assert.equal(r.status(),200)
   await p.waitForFunction(()=>!!window.testWorld,null,{timeout:60000})
   return p.evaluate(()=>testWorld.state)
  }
  await visit('?scene=谐奇趣&audit')
  const model=await p.evaluate(()=>{
   const w=testWorld;w.advance(.02)
   const names=[]
   w.actor.body.traverse(o=>{if(o.isMesh)names.push(o.name)})
   return [w.actor.boy,w.actor.body.visible,names.filter(n=>n==='trouser').length,w.crowd.walkers.filter(r=>r.npc.root.visible).length]
  })
  assert.deepEqual(model,[true,true,2,0])
  console.log('Default boy, both legs and historic scene OK')
  await visit('')
  assert(await p.locator('#home').isVisible())
  await action('play');await action('close')
  await p.keyboard.press('m')
  await p.waitForSelector('#map')
  await p.keyboard.press('Escape')
  await p.keyboard.press('j')
  for(const id of [0,1,2,3,4,5,7]){
   if(id)await action('tab'+id)
   const width=await p.locator('.folio img').evaluate(async el=>{await el.decode();return el.naturalWidth})
   assert(width>1000)
  }
  console.log('Home, start, map and seven plates OK',base)
  await p.evaluate(()=>localStorage.setItem('ymystory1','2'))
  for(const [q,ok] of [
   ['?scene=海晏堂',s=>s.pos[0]===-33&&s.pos[2]===-15],
   ['?scene=观水法&era=ruins',s=>s.era&&s.near===4],
   ['?scene=方壶胜境&time=dusk',s=>s.locale==='方壶胜境'&&s.region===0],
   ['?scene=曲院风荷',s=>s.locale==='曲院风荷'&&s.region===0&&!s.boating&&Math.abs(s.pos[1]-1.52)<.02],
   ['?scene=鉴碧亭',s=>s.locale==='鉴碧亭'&&s.region===2]
  ]){
   await visit(q)
   await p.waitForFunction(()=>initialGrips.length===4,null,{timeout:60000})
   const s=await p.evaluate(()=>testWorld.state)
   assert(ok(s)&&s.step===2&&!s.blocked,q+JSON.stringify(s))
   assert(await p.locator('#hud').isVisible())
   assert.deepEqual(await p.evaluate(()=>initialGrips),[0,0,0,0],'uncommanded grip on arrival at '+q)
   assert.match(await p.locator('#quest').innerText(),/自由游园/)
   assert.equal(await p.evaluate(()=>localStorage.getItem('ymystory1')),'2')
   if(q==='?scene=海晏堂'){
    fs.mkdirSync('qa/working',{recursive:true})
    await p.screenshot({path:'qa/working/'+(live?'live':'local')+'-pages.jpg',quality:90})
    {
     const watch=p.locator('#watch')
     assert.equal(await watch.getAttribute('data-hour'),'-1')
     await watch.click()
     assert.equal(await watch.getAttribute('data-hour'),'0')
     await p.keyboard.press('y')
     assert.equal(await watch.getAttribute('data-hour'),'1')
    }
    await p.keyboard.press('o')
    assert.match(await p.locator('#toast').textContent(),/人物特写/)
    await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
    await p.screenshot({path:'qa/working/'+(live?'live':'local')+'-portrait.jpg',quality:90})
    await p.keyboard.press('o')
    assert.match(await p.locator('#toast').textContent(),/回到跟随视角/)
    console.log('Portrait camera and return to follow view OK')
   }
   console.log('Direct visit OK',q)
  }
  for(const model of ['girl','man']){
   await visit('?scene=谐奇趣&avatar='+model+'&audit')
   await p.waitForFunction(()=>testWorld.actor.external?.kind==='procedural-glb',null,{timeout:60000})
   await p.evaluate(()=>{testWorld.walk(.02);testWorld.frame()})
   const state=await p.evaluate(()=>[testWorld.actor.body.visible,testWorld.renderer.getContext().getError(),testWorld.world.wildlife.update.birds.length])
   assert(!state[0]&&state[1]===0&&state[2]>0,'avatar or wildlife '+model+' '+state)
   console.log('Avatar and waterfowl OK',model,state[2])
  }
  await visit('?scene=unknown')
  assert(await p.locator('#home').isVisible())
  assert.deepEqual(errors,[])
  console.log('Pages smoke test passed')
 }finally{if(browser)await browser.close();if(server)server.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1})
