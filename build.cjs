const fs=require('fs'),esbuild=require('esbuild')
const js=esbuild.buildSync({entryPoints:['src/main.js'],bundle:true,loader:{'.jpg':'dataurl','.hdr':'dataurl','.png':'dataurl'},write:false,format:'iife',target:'es2020',minify:true,legalComments:'none'}).outputFiles[0].text
const read=f=>fs.readFileSync(f,'utf8')
let html=read('src/index.html').replace('/*CSS*/',()=>read('src/style.css')).replace('/*JS*/',()=>js)
html=html.replace('</html>',()=>'<!--\n'+read('node_modules/three/LICENSE')+'-->\n</html>')
fs.writeFileSync('圆明园.html',html)
const files=['xie','maze','haiyan','yuan','dashuifa','guan','photo']
if(process.argv.includes('--pages')){
 fs.mkdirSync('dist/assets',{recursive:true})
 fs.writeFileSync('dist/index.html',html)
 fs.mkdirSync('dist/assets/avatar',{recursive:true})
 for(const name of ['uniform-girl.glb','coat-man.glb']){
  fs.copyFileSync('assets/avatar/'+name,'dist/assets/avatar/'+name)
 }
 for(const name of ['showcase.mp4','rowing.mp4']){
  fs.copyFileSync('docs/gallery/'+name,'dist/'+name)
 }
 for(const name of files)fs.copyFileSync('assets/'+name+'.jpg','dist/assets/'+name+'.jpg')
}
if(process.argv.includes('--offline')){
 let refs=files.map(f=>{let b=fs.readFileSync('assets/'+f+'.jpg');if(b.readUInt16BE(b.length-2)!==0xffd9) throw Error('Invalid image '+f);return 'data:image/jpeg;base64,'+b.toString('base64')})
 let offlineHtml=html.replace('window.plates=null',()=> 'window.plates='+JSON.stringify(refs))
 const heroPath='assets/avatar/hero-rigged.glb'
 // The current auto-rigged high-poly hero is experimental and visually
 // mismatched with the stylized scene. Only inline it for explicit builds.
 if(process.argv.includes('--with-hero')&&fs.existsSync(heroPath)){
  const hero=fs.readFileSync(heroPath)
  if(hero.toString('ascii',0,4)!=='glTF')throw Error('Invalid hero GLB magic')
  const heroURL='data:model/gltf-binary;base64,'+hero.toString('base64')
  offlineHtml=offlineHtml.replace('window.HERO_GLB=null',()=> 'window.HERO_GLB='+JSON.stringify(heroURL))
  console.log('Inlined hero GLB:',(hero.length/1048576).toFixed(1)+' MB')
 }
 const modernModels=[
  ['window.MODERN_GIRL_GLB=null','assets/avatar/uniform-girl.glb','现代女性角色'],
  ['window.MODERN_MAN_GLB=null','assets/avatar/coat-man.glb','现代男性角色']
 ]
 for(const [placeholder,modelPath,label] of modernModels){
  if(!fs.existsSync(modelPath))continue
  const model=fs.readFileSync(modelPath)
  if(model.toString('ascii',0,4)!=='glTF')throw Error('Invalid GLB magic: '+modelPath)
  const modelURL='data:model/gltf-binary;base64,'+model.toString('base64')
  offlineHtml=offlineHtml.replace(placeholder,()=>placeholder.split('=')[0]+'='+JSON.stringify(modelURL))
  console.log('Inlined '+label+':',(model.length/1048576).toFixed(1)+' MB')
 }
 fs.writeFileSync('圆明园·水法遗梦.html',offlineHtml)
}
