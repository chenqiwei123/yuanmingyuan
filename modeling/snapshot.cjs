const {chromium}=require('playwright-core'),fs=require('fs'),{pathToFileURL}=require('url'),path=require('path')
;(async()=>{
 const pack=require('esbuild').buildSync({stdin:{contents:`
  import * as T from 'three'
  import {build} from './src/world.js'
  import {places} from './src/park.js'
  import {traveller} from './src/actor.js'
  let scene=new T.Scene(),w=build(scene,{shadowMap:{}}),avatar=traveller(scene)
  w.common=scene.children[0];avatar.root.position.set(-91,.065,6.3);avatar.boat.position.set(-38,-.44,48)
  scene.updateMatrixWorld(true)
  function b64(arr){
    let a=new Uint8Array(arr.buffer),v=''
    for(let i=0;i<a.length;i+=16000)v+=String.fromCharCode(...a.subarray(i,i+16000))
    return btoa(v)
  }
  const out={geos:{},mats:{},batches:[],textures:{},places}
  scene.traverse(o=>{
   if(!o.isMesh||!o.visible||o.material.transparent||o.material.isShaderMaterial&&!o.isReflector)return
   if(o.parent?.parent?.parent===w.ruins)return
   let ancestor=o,label="01 场地"
   while(ancestor){
    if(ancestor===w.ancient)label="03 盛景"
    if(ancestor===w.ruins)label="04 遗址"
    if(ancestor===w.common)label="02 园林"
    if(ancestor===avatar.root||ancestor===avatar.boat)label="05 人物与船"
    ancestor=ancestor.parent
   }
   let g=o.geometry,m=o.material
   if(label==="01 场地"&&!o.isReflector&&!m.vertexColors)return
   if(m.isShaderMaterial)label='06 水面'
   if(!out.geos[g.id]){
    let p=g.attributes
    out.geos[g.id]={tag:g.name,positions:b64(p.position.array),uv:p.uv?b64(p.uv.array):'',colors:p.color?b64(p.color.array):'',faces:b64(Uint32Array.from(g.index?.array||Array.from({length:p.position.count},(_,i)=>i)))}
   }
   if(!out.mats[m.id]){
    let t=m.map,tex=t?.source.uuid
    if(t&&!out.textures[tex])out.textures[tex]=t.image.toDataURL().split(',')[1]
    out.mats[m.id]={tex,repeat:t?.repeat.toArray()||[1,1],alpha:m.alphaTest>.1,water:!!o.isReflector}
   }
   out.batches.push({g:g.id,m:m.id,label,matrices:b64(o.instanceMatrix?.array||Float32Array.from(o.matrixWorld.elements)),colors:b64(o.instanceColor?.array||Float32Array.from(o.isReflector?[.048,.24,.21]:m.color.toArray()))})
  })
  window.out=JSON.stringify(out)
 `,resolveDir:process.cwd()},bundle:true,write:false,minify:true}).outputFiles[0].text
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
 const p=await b.newPage()
 p.on('pageerror',e=>console.error(e))
 await p.addScriptTag({content:pack})
 const json=await p.evaluate(()=>window.out)
 fs.mkdirSync('qa/working',{recursive:true})
 fs.writeFileSync('qa/working/mesh.json',json)
 console.log('Packed game world',json.length)
 }finally{await b.close()}
})()
