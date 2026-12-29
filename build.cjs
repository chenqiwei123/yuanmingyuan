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
 fs.copyFileSync('docs/gallery/showcase.mp4','dist/showcase.mp4')
 for(const name of files)fs.copyFileSync('assets/'+name+'.jpg','dist/assets/'+name+'.jpg')
}
if(process.argv.includes('--offline')){
 let refs=files.map(f=>{let b=fs.readFileSync('assets/'+f+'.jpg');if(b.readUInt16BE(b.length-2)!==0xffd9) throw Error('Invalid image '+f);return 'data:image/jpeg;base64,'+b.toString('base64')})
 fs.writeFileSync('圆明园·水法遗梦.html',html.replace('window.plates=null',()=> 'window.plates='+JSON.stringify(refs)))
}
