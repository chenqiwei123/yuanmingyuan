const {chromium}=require('playwright-core'),fs=require('fs'),{pathToFileURL}=require('url'),path=require('path')
;(async()=>{
 const pack=require('esbuild').buildSync({stdin:{contents:`
  import * as T from 'three'
  import {build} from './src/world.js'
  import {places} from './src/park.js'
  import {traveller} from './src/actor.js'
  let scene=new T.Scene(),w=build(scene,{shadowMap:{}}),avatar=traveller(scene)
  w.common=scene.children[0];avatar.root.position.set(-91,.044,6.3);avatar.step(0,0,0);avatar.boat.position.set(-38,-.44,48)
  // Resting sculls must point away from opposite sides of the boat.
  for(const {oar,k} of avatar.rowing.oars)oar.rotation.set(0,k>0?0:Math.PI,-.236,'YXZ')
  scene.updateMatrixWorld(true)
  function b64(arr){
    let a=new Uint8Array(arr.buffer),v=''
    for(let i=0;i<a.length;i+=16000)v+=String.fromCharCode(...a.subarray(i,i+16000))
    return btoa(v)
  }

  async function snapshot(){
  await new Promise((resolve,reject)=>{T.DefaultLoadingManager.onLoad=resolve;T.DefaultLoadingManager.onError=()=>reject(Error('Surface load failed'))})
  const out={geos:{},mats:{},batches:[],textures:{},places}
  scene.traverse(o=>{
   const jet=o.geometry?.hasAttribute('flow')
   if(!o.isMesh||!o.visible||(!jet&&((o.material.transparent&&!o.material.alphaTest)||o.material.isShaderMaterial&&!o.isReflector)))return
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
   if(o.isReflector)label='06 水面'
   if(jet)label='07 正午水柱'
   if(!out.geos[g.id]){
    let p=g.attributes
    out.geos[g.id]={tag:g.name,positions:b64(p.position.array),uv:p.uv?b64(p.uv.array):'',colors:p.color?b64(p.color.array):'',faces:b64(Uint32Array.from(g.index?.array||Array.from({length:p.position.count},(_,i)=>i)))}
   }
   if(!out.mats[m.id]){
    let t=m.map,tex=t?.source.uuid,normal=m.normalMap?.source.uuid
    if(normal&&!out.textures[normal])out.textures[normal]=m.normalMap.image.src.split(',')[1]
    if(t&&!out.textures[tex])out.textures[tex]=(t.image.toDataURL?t.image.toDataURL():t.image.src).split(',')[1]
    out.mats[m.id]={tex,normal,strength:m.normalScale?.x,gain:m.map?m.color.toArray():[1,1,1],repeat:t?.repeat.toArray()||[1,1],alpha:m.alphaTest>0,water:!!o.isReflector,jet,roughness:m.roughness,metal:m.metalness}
   }
   out.batches.push({g:g.id,m:m.id,label,matrices:b64(o.instanceMatrix?.array||Float32Array.from(o.matrixWorld.elements)),colors:b64(o.instanceColor?.array||Float32Array.from(jet?[.71,.91,.97]:o.isReflector?[.048,.24,.21]:m.map?[1,1,1]:m.color.toArray()))})
  })
  window.out=JSON.stringify(out)
  }
  window.ready=snapshot()
 `,resolveDir:process.cwd()},bundle:true,loader:{'.jpg':'dataurl','.hdr':'dataurl','.png':'dataurl'},write:false,minify:true}).outputFiles[0].text
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
 const p=await b.newPage()
 p.on('pageerror',e=>console.error(e))
 await p.addScriptTag({content:pack})
 const json=await p.evaluate(async()=>{await window.ready;return window.out})
 fs.mkdirSync('qa/working',{recursive:true})
 fs.writeFileSync('qa/working/mesh.json',json)
 console.log('Packed game world',json.length)
 }finally{await b.close()}
})()
