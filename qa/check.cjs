const {chromium}=require('playwright-core'),fs=require("fs"),{pathToFileURL}=require('url'),path=require("path")
;(async()=>{
for (const folder of ['qa/v2','qa/v3','qa/v5'])fs.mkdirSync(folder,{recursive:true})
let b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--disable-background-timer-throttling',]})
try{
let p=await b.newPage({viewport:{width:1280,height:720},acceptDownloads:true})
p.on('console',m=>console.log(m.text().slice(0,280)))
p.on('pageerror',m=>console.log(m.stack))
let snap=async n=>p.screenshot({path:'qa/'+n+'.jpg',quality:91,timeout:60000}),wait=ms=>p.waitForTimeout(ms),key=k=>p.keyboard.press(k),click=s=>p.locator(s).first().click({timeout:20000})
if(process.argv[2]=='refs'){
await p.setViewportSize({width:1320,height:1170})
await p.goto(pathToFileURL(path.resolve('assets')).href+'/')
await p.evaluate(urls=>document.body.innerHTML=urls.map(u=>'<img width="650" src="'+u+'">').join(''),fs.readdirSync('assets'))
await wait(600);await snap('refs')
}else{
await p.goto(pathToFileURL(path.resolve(process.env.OFFLINE?'圆明园·水法遗梦.html':'圆明园.html')).href+(['motion','survey','detail','clock'].includes(process.argv[2])?'?audit':''),{timeout:90000})
await p.waitForFunction(()=>window.testWorld,{},{timeout:60000})
let suite=process.argv[2]||'story'
if(!['story','controls','screens','pools','atlas','traverse','motion','survey','detail','clock','immersion'].includes(suite))throw Error('unknown test')
if(['motion','survey','detail','clock'].includes(suite)){
 await p.evaluate(()=>{
  document.querySelector('[data-action=play]').click()
  document.querySelector('[data-action=close]').click()
  testWorld.paused=true
 })
}
await require('./'+suite+'.cjs')({p,snap,key,wait,click,fs})
}
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
