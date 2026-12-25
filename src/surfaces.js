import * as T from 'three'
import grain from '../assets/surfaces/rough_plaster_03_diff_1k.jpg'
import plaster from '../assets/surfaces/beige_wall_001_diff_1k.jpg'
import plasterN from '../assets/surfaces/beige_wall_001_nor_gl_1k.jpg'
import paving from '../assets/surfaces/monastery_stone_floor_diff_1k.jpg'
import pavingN from '../assets/surfaces/monastery_stone_floor_nor_gl_1k.jpg'
import bark from '../assets/surfaces/bark_brown_02_diff_1k.jpg'
import barkN from '../assets/surfaces/bark_brown_02_nor_gl_1k.jpg'
import grass from '../assets/surfaces/aerial_grass_rock_diff_1k.jpg'
import timber from '../assets/surfaces/wood_table_001_diff_1k.jpg'

export function finishes(){
 const loader=new T.TextureLoader()
 const maps=new Map()
 function scan(url,normal=false){
  if(!maps.has(url)){
   const t=loader.load(url)
   if(!normal)t.colorSpace=T.SRGBColorSpace
   t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;maps.set(url,t)
  }
  const t=maps.get(url).clone()
  return t
 }
 function pair(diff,nor,gain,strength=.45,rx=1,ry=1){
  const map=scan(diff),normalMap=nor?scan(nor,true):null
  for(let t of [map,normalMap])if(t)t.repeat.set(rx,ry)
  return new T.MeshStandardMaterial({map,normalMap,color:new T.Color(...gain),normalScale:new T.Vector2(strength,strength),roughness:.83,side:T.DoubleSide})
 }
 const stone=pair(plaster,plasterN,[2.54,3.23,4.25],.69)
 const fleck=scan(grain)
 // Object-size independent limestone variation on both faces of a wall.
 stone.onBeforeCompile=s=>{
  s.uniforms.patina={value:fleck}
  s.vertexShader='varying vec3 blockPos;\n'+s.vertexShader.replace('#include <project_vertex>',`
   #include <project_vertex>
   blockPos=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
  `)
  s.fragmentShader='uniform sampler2D patina; varying vec3 blockPos;\n'+s.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   vec2 plane=vec2(blockPos.x+blockPos.z*.92,blockPos.y+.33*blockPos.z-.38*blockPos.x);
   float mineral=texture2D(patina,plane*.54).g;
   float wear=texture2D(patina,plane*.119).r;
   diffuseColor.rgb*=clamp(.48+1.33*mineral+.8*wear,.55,1.26);
   diffuseColor.rgb*=.76+.24*smoothstep(.04,.59,blockPos.y);
  `)
 }
 return {
  stone,
  bark:pair(bark,barkN,[.92,.96,1.01],.8,1,3),
  timber:pair(timber,null,[4.3,3.8,3.1]),
  grass:pair(grass,null,[1.86,2.62,3.51]),
  paving:(x,z)=>pair(paving,pavingN,[3.12,4.34,6.48],.63,x/4.8,z/4.8)
 }
}

// Sprays of individual leaves with gaps between branchlets. A private seed
// keeps the garden's historical layout independent of the leaf density.
export function canopy(c,n){
 let seed=1797
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let j=0;j<126;j++){
  let a=j*2.39996,r=(.29+.687*rand())*n*.4,x=n*.5+r*Math.cos(a),y=n*.5+r*Math.sin(a)
  const lum=rand()*71+131-(y-n*.5)*.19
  c.beginPath();c.moveTo(.54*x+n*.23,.54*y+n*.23);c.lineTo(x,y);c.strokeStyle='#5d5040';c.lineWidth=1.7;c.stroke()
  for(let i=0;i<51;i++){
   let t=rand()*6.28,d=rand()*n*.108,u=x+d*Math.cos(t),v=y+d*Math.sin(t)*.74
   let b=Math.min(255,lum+rand()*60)
   c.fillStyle='rgb('+b+','+b+','+b+')'
   c.beginPath();c.ellipse(u,v,4+rand()*6,2.5+rand()*2,rand()*3.14,0,6.29);c.fill()
  }
 }
}
