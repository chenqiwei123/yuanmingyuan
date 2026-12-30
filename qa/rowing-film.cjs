const {chromium}=require("playwright-core"),fs=require("fs"),{pathToFileURL}=require("url"),path=require("path")
const dir="qa/v7/frames/";fs.mkdirSync(dir,{recursive:true})
;(async()=>{
const br=await chromium.launch({channel:"chrome",headless:true,args:['--enable-unsafe-swiftshader']})
try{
const p=await br.newPage({viewport:{width:1280,height:720}})
const err=[]
p.on('console',m=>{if(m.type()==="error")err.push(m.text().slice(-500))})
p.on('pageerror',e=>{err.push(e.message);console.error(e.message)})
await p.goto(pathToFileURL(path.resolve('圆明园.html')).href+"?scene=谐奇趣&audit",{timeout:90000})
await p.waitForFunction(()=>!!window.testWorld,null,{timeout:80000})
await p.evaluate(()=>{
window.w=testWorld
w.paused=true
window.go=(code,b=true)=>window.dispatchEvent(new KeyboardEvent(b?'keydown':'keyup',{code}))
window.steps=(n)=>{for(let i=0;i<n;i++)w.advance(1/60)}
w.renderer.setPixelRatio(1);w.renderer.setSize(1280,720,false)
w.camera.aspect=16/9
w.stand(-38,45,Math.PI);go('KeyW');steps(25)

})

for(let i=0;i<96;i++){
 const jpg=await p.evaluate(i=>{
  const motion=n=>n*n*(3-2*n)
  if(i===30)go('KeyD')
  if(i===36)go('KeyD',false)
  for(let t=0;t<3;t++)w.advance(1/72)
  const [x,y,z]=w.state.pos
  const f=motion(i/95),d=2.61+4.48*f,a=.57+1.94*f,h=1.06+3.12*f
  w.view(x-Math.sin(a)*d,y+h,z-Math.cos(a)*d,x,y+.61-.71*f,z-.87*f,46+6*f,true)
  if(w.renderer.getContext().getError())throw Error("WebGL "+i)
  return w.renderer.domElement.toDataURL('image/jpeg',.953).split(',')[1]
 },i)
 fs.writeFileSync(dir+String(i).padStart(3,'0')+'.jpg',Buffer.from(jpg,'base64'));if(i%12===0)console.log(i)
}
if(err.length)throw Error(err[0])
}finally{await br.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
