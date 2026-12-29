// Local game coordinates, metres in the western-palace area only. North is -Z.
export const regions=['圆明园','长春园','绮春园']
export const parcels=[
 [[-880,-51],[-171,-113],[-145,290],[-409,302],[-402,434],[-546,453],[-614,454],[-823,461]],
 [[-171,-113],[-128,-116],[-125,-82],[182,-82],[222,289],[160,300],[155,375],[43,379],[30,300],[-145,290]],
 [[-269,295],[-145,290],[25,296],[84,550],[-124,609],[-216,683],[-325,686],[-341,562],[-395,555],[-394,461],[-263,405]]
]
export const places=[
 [0,'大宫门',-571,438,'gate','从南侧进入宫廷区。向北是御园的前朝中轴。'],
 [0,'正大光明',-571,408,'court','处理政务和举行典礼的正殿。沿中轴往北，越过前湖便是寝宫区。'],
 [0,'九洲清晏',-571,357,'imperial','从前湖往北，依次是圆明园殿、奉三无私殿和九洲清晏殿。沿侧院走，留意原木色的中殿和后殿的红柱绿门。'],
 [0,'上下天光',-565,229,'tower','在后湖北岸回望湖面和对岸的九洲清晏。'],
 [0,'杏花春馆',-646,251,'orchard','后湖西北角的园林以田园风物见长。这里用成片春花提示其意境。'],
 [0,'万方安和',-703,249,'wind','从上空看，四翼各折向一侧。建筑四面临水，旧称万字房。'],
 [0,'山高水长',-757,352,'open','长水面旁的开阔场地。楼前的空地为远眺留出了视线。'],
 [0,'长春仙馆',-643,403,'court','宫廷区西侧的院落。可以沿水岸回到前湖。'],
 [0,'天然图画',-504,287,'rocks','沿后湖东侧赏景。转过假山，就能看到临水的亭阁。'],
 [0,'碧桐书院',-477,208,'court','临水书院，穿过树荫可以回望后湖一带。'],
 [0,'武陵春色',-712,172,'orchard','以桃源为意境的水边园景。沿溪岸寻访花木与小亭。'],
 [0,'水木明瑟',-673,79,'tower','水边楼阁与树林相映。穿过这片水网可往北部园景。'],
 [0,'澹泊宁静',-731,107,'cross','田字房有三十三间，围出四处天井。台基和开间参考考古发掘，屋顶与门窗按同类建筑推测。绕到北面可以看到稻田。'],
 [0,'北远山村',-446,-49,'village','北部田园风景。低矮院落与开阔田畴构成另一种御园景色。'],
 [0,'西峰秀色',-466,65,'rocks','从山石间的庭院出发，可以前往东边的福海。'],
 [0,'方壶胜境',-255,1,'fairy','福海东北湾的北岸。三座重檐亭以白石台基伸向水面，取仙山之意。'],
 [0,'蓬岛瑶台',-292,144,'isles','福海中央的三座小岛。泛舟一周，可以从不同角度看一池三山。'],
 [0,'平湖秋月',-383,66,'tower','福海西北一带的临湖楼台。面向开阔的湖水，试试切换暮色。'],
 [0,'别有洞天',-205,255,'rocks','福海东南角的园中园，沿水路向东可到长春园。'],
 [0,'曲院风荷',-452,317,'lotus','参考《圆明园四十景图咏》，九孔石桥横跨荷池。沿桥面走到两岸，回望北边的庭院。'],
 [1,'含经堂',32,165,'imperial','长春园中心的大型建筑群。乾隆时期添建淳化轩，回廊曾嵌刻石帖。'],
 [1,'狮子林',145,54,'rocks','长春园东北部的园中园。这里用叠石和曲折通路表现江南园林意趣。'],
 [1,'如园',151,251,'court','写仿南京瞻园的园中园，以水池、厅堂和叠山组织空间。'],
 [1,'长春园宫门',82,279,'gate','穿过宫门，向北可往含经堂和西洋楼。'],
 [1,'思永斋',118,161,'rocks','长春园东部的院落，水池、叠石与厅堂相间。'],
 [2,'绮春园宫门',-9,536,'gate','沿南侧宫门入园，向西是鉴碧亭与正觉寺。'],
 [2,'鉴碧亭',-77,510,'island','方岛上建重檐方亭。今天看到的亭子于 1993 年在原基址复建。'],
 [2,'正觉寺',-132,545,'temple','绮春园南部的寺院。沿院落纵深可看到层叠殿阁。'],
 [2,'敷春堂',-17,460,'court','凤麟洲湖面南岸的院落。往北走可以看到水上的双岛。'],
 [2,'凤麟洲',-33,375,'twin','两岛之间有桥相连。西岸为涵秋馆，南岸是敷春堂。'],
 [2,'涵秋馆',-161,392,'autumn','南北长岛上的园景。这里用枫树的红叶表现秋色。'],
 [2,'浩然亭',-37,333,'island','凤麟洲以北的重檐方亭。向北越过水岸可以进入长春园。']
].map(([region,name,x,z,type,note])=>({region,name,x,z,type,note}))
export function inside(x,z,polygon){
 let hit=false
 for(let i=0,j=polygon.length-1;i<polygon.length;j=i++){
  let [a,b]=polygon[i],[c,d]=polygon[j]
  if((b>z)!=(d>z)&&x<(c-a)*(z-b)/(d-b)+a)hit=!hit
 }
 return hit
}
export function regionAt(x,z){return parcels.findIndex(p=>inside(x,z,p))}
const boundary=[-930,-160,1220,900]
export function layout(){
 const [x0,z0,w,h]=boundary
 function canvas(){
  let c=document.createElement('canvas');c.width=w*2;c.height=h*2
  let g=c.getContext('2d',{willReadFrequently:true});g.scale(2,2);g.translate(-x0,-z0)
  g.lineCap='round';g.lineJoin='round';return g
 }
 let seed=629;let random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 let mask=canvas(),paths=canvas(),atlas=canvas()
 const ellipse=(c,x,z,a,b,t=0)=>{c.beginPath();c.ellipse(x,z,a,b,t,0,Math.PI*2);c.fill()}
 const polygon=(c,pts)=>{c.beginPath();pts.forEach(([x,z])=>c.lineTo(x,z));c.closePath()}
 const stroke=(c,line,size)=>{c.lineWidth=size;c.stroke(new Path2D(line))}
 mask.fillStyle=mask.strokeStyle='#fff'
 const water=(x,z,a,b,t=0)=>ellipse(mask,x,z,a,b,t)
 // The islands and canals of the Houhu district surround the central court axis.
 for(let [x,z,a,b,t] of [
  [-289,145,115,120],[-321,119,82,88],[-269,174,90,77],[-230,78,47,47],
  [-579,295,66,56],[-577,380,51,19],[-723,314,28,84],[-459,297,26,69],
  [-705,250,42,39],[-638,187,44,21,-.2],[-722,146,19,43],[-659,84,42,52],
  [-583,38,69,25],[-580,140,70,26],[-554,190,52,24],[-376,0,56,27],
  [-46,98,90,73],[84,81,81,59],[115,157,51,70],[-26,212,55,24],
  [-137,351,115,41],[-34,388,61,59],[-162,418,76,27],[-78,516,39,50],
  [-212,557,62,71],[-292,505,70,20],[-179,489,50,34,-.67],[-300,602,15,35]
 ])water(x,z,a,b,t)
 for(let [size,line] of [
  [15,'M-823 24 Q-720 0 -626 6 T-481 4 Q-388 -8 -375 52 M-762 18 Q-750 68 -772 117 T-712 213 Q-666 228 -715 273 M-790 104 Q-810 188 -730 175 T-630 220 Q-578 151 -504 230 Q-437 257 -524 335 Q-516 383 -579 380 L-705 382'],
  [13,'M-626 9 Q-692 77 -621 97 Q-602 177 -663 243 L-674 347 Q-671 398 -623 378 M-454 -47 Q-509 -1 -460 81 T-460 261 L-460 355 M-620 51 C-478 64 -482 170 -633 163 M-733 126 Q-540 102 -392 164'],
  [15,'M-832 57 Q-803 137 -824 223 L-805 420 M-780 153 Q-743 196 -750 247 M-806 394 Q-725 407 -692 358 M-396 235 C-463 175 -414 22 -357 8 Q-302 -8 -204 13 L-192 228 Q-179 258 -344 268'],
  [11,'M-716 -17 Q-593 -48 -491 -29 T-295 -58 Q-171 -81 -184 -12 L-174 226 M-204 218 Q-162 249 -143 218 T-74 128 M-396 232 Q-427 240 -465 316'],
  [16,'M-120 46 L-108 228 Q-29 269 68 223 T183 236 Q184 61 133 53 M-83 127 Q-62 235 23 222 Q91 200 45 83 M-71 53 Q9 30 160 33'],
  [14,'M-239 356 Q-239 455 -159 464 Q-109 452 -79 395 Q-9 370 -74 549 M-246 405 L-329 535 Q-341 574 -300 618 Q-227 693 -183 562 M-240 532 Q-131 505 -155 423']
 ])stroke(mask,line,size)
 mask.fillRect(-138,32,289,129)
 mask.clearRect(-134,-88,268,120)
 mask.fillStyle='#000'
 const islands=[[-571,338,28,25],[-38,97,31,31],[-316,138,8,7],[-268,149,7,9],[-70,378,13,11],[-7,373,12,12],[-218,586,20,12],[-622,289,8,21],[-524,308,11,21],[-324,1,9,5],[-315,272,26,6]]
 for(let p of islands)water(...p)
 for(let {x,z,type} of places){
  let [a,b]=({isles:[16,15],island:[12,12],twin:[19,17],wind:[20,21],imperial:[40,23],court:[32,24],fairy:[46,10],autumn:[24,35]})[type]||[22,20]
  water(x,z,a,b)
 }
 // Remove shallow overlaps on the original walking trail.
 mask.clearRect(-135,-85,270,117)
 mask.fillStyle='white'
 water(-252,23,53,12)
 mask.fillStyle='black'
 for(let j=-1;j<=1;j++)mask.fillRect(-261+j*18,-6,12,23-4*Math.abs(j))
 // The lotus pond spans both sides of the bridge. Bank shelves support its ends.
 mask.fillStyle='white'
 water(-453,341,24.2,14.4)
 mask.fillStyle='black'
 for(const s of [-1,1])water(-453+s*29,337,6.6,11)
 mask.fillRect(-751,73,40,58)
 const roadList=[
 'M-570 451 L-571 353 Q-525 336 -507 294 L-478 207 Q-414 183 -431 95 L-455 59 Q-424 3 -383 21 Q-303 -36 -224 7 L-173 -2 Q-167 144 -146 263 L-74 275 L82 279 L139 235 L128 145 L169 70 L124 24',
 'M-781 422 Q-713 387 -640 412 L-575 413 Q-504 410 -433 388 L-423 267 Q-431 94 -444 68 Q-503 1 -563 34 L-674 73 L-791 59 L-821 79 Q-786 216 -784 415',
 'M-814 196 Q-729 148 -711 171 L-643 252 Q-592 192 -564 230 L-483 212 M-717 171 L-705 252 L-755 351 M-775 352 L-577 356 M-644 249 L-651 352 M-468 72 L-452 -52 L-265 -43',
 'M-450 310 Q-435 274 -333 284 Q-232 293 -202 259 L-169 223 M-394 272 Q-434 152 -384 67 Q-359 19 -254 2',
 'M-140 15 L129 15 Q164 67 119 162 L151 247 M-91 13 L-132 23 L-133 182 Q-138 261 -61 269 L70 278 M32 147 L31 218 L89 276',
 'M-13 540 L-18 453 Q-4 399 -61 362 L-127 302 M-8 537 L-132 546 L-224 613 L-290 650 L-300 540 Q-389 457 -273 461 Q-212 431 -164 392 L-126 332 L-51 312 L-39 291'
 ]
 paths.strokeStyle='white'
 roadList.forEach(line=>stroke(paths,line,5.5))
 const raw=mask.getImageData(0,0,w*2,h*2).data,roadPixels=paths.getImageData(0,0,w*2,h*2).data
 const offset=(x,z)=>(Math.floor((x-x0)*2)+Math.floor((z-z0)*2)*w*2)*4
 const wet=(x,z)=>raw[offset(x,z)]>110
 const path=(x,z)=>roadPixels[offset(x,z)+3]>110
 // The atlas uses the same footprint used for boating and shore geometry.
 atlas.fillStyle='#e6d9b7';atlas.fillRect(x0,z0,w,h)
 for(let i=0;i<3;i++){
  const c=atlas;c.save();polygon(c,parcels[i]);c.fillStyle=['#a9b583','#b6bf91','#bdba86'][i];c.fill();c.clip()
  c.fillStyle='#85915c60'
  for(let j=0;j<5800;j++)ellipse(c,random()*1200-900,random()*860-130,random()*10,random()*8)
  c.strokeStyle='#e7d8a8';roadList.forEach(line=>stroke(c,line,5.8))
  c.restore()
 }
 const im=atlas.getImageData(0,0,w*2,h*2)
 for(let i=0;i<im.data.length;i+=4){
  let f=(random()-.5)*15
  for(let k=0;k<3;k++)im.data[i+k]=(raw[i]>110?[73,134,138][k]:im.data[i+k])+f
 }
 atlas.putImageData(im,0,0)
 for(let p of parcels){
  polygon(atlas,p);atlas.strokeStyle='#ede2bd';atlas.lineWidth=4;atlas.stroke();atlas.strokeStyle='#6c6042';atlas.lineWidth=1.6;atlas.stroke()
 }
 atlas.fillStyle='#865138';atlas.strokeStyle='#714833'
 for(let p of places){
  atlas.save();atlas.translate(p.x,p.z)
  if(p.name==='九洲清晏'){
   for(let z of [0,-15,-30])atlas.fillRect(-8,z-4,16,8)
   for(let k of [-1,1])atlas.fillRect(k*21-3,-2,6,10)
  }else if(p.type==='wind')for(let i=0;i<4;i++){atlas.rotate(Math.PI/2);atlas.fillRect(-2,-12,4,12);atlas.fillRect(0,-12,11,4)}
  else{
   atlas.fillRect(-7,-3,14,6)
   if(['imperial','court','temple','fairy'].includes(p.type))for(let k of [-1,1]){
    atlas.fillRect(-7,12*k-2,14,4);atlas.fillRect(k*13-2,-9,4,18)
   }
  }
  atlas.restore()
 }
 for(let [x,z,b,d] of [[-91,-18,31,11],[-110,0,8,8],[-72,0,8,8],[-38,77,11,5],[-38,117,11,5],[3,-15,13,41],[87,-46,34,13],[87,-21,16,2],[87,19,18,2],[-38,97,15,15]])atlas.fillRect(x-b/2,z-d/2,b,d)
 for(let r=8;r<=20;r+=4)atlas.strokeRect(-91-r,-55-r,2*r,2*r)
 for(let [x,z,b,d] of [[-91,-1.1,8.39,5.94],[-91,-27.3,2.86,2.35],[-15,-15,8,6],[87,-12,7,5],[71,-1,4,4],[103,-1,4,4]]){atlas.fillStyle='#3f7c84';ellipse(atlas,x,z,b,d)}
 return {wet,path,atlas:atlas.canvas,boundary,offset}
}

// Footbridges and islands are shared between the ground mesh, the camera and player movement.
export const bridges=[
 [-571,383,27,0],[-292,144,20,Math.PI/2],[-304,142,27,Math.PI/2],[-276,147,26,Math.PI/2],
 [-18,374,29,Math.PI/2],[-60,377,27,Math.PI/2],[-77,493,33,0],
 [-453,337,47,Math.PI/2],[-151,354,28,0],[-91,192,31,Math.PI/2]
].filter((_,i)=>i!==1)
export const bridgeProfile=(along,len)=>.17+1.35*(1-(2*along/len)**2)
export function bridgeY(x,z){
 for(let [X,Z,len,a] of bridges){
  let along=a?x-X:z-Z,across=a?z-Z:x-X
  if(Math.abs(along)<len/2&&Math.abs(across)<2.7)return bridgeProfile(along,len)
 }
 return 0
}
export function terrain(T,scene,plan,turf){
 const {wet,path}=plan
 const mat=turf.clone()
 mat.vertexColors=true
 mat.map=turf.map.clone();mat.map.repeat.set(1,1)
 for(let x0=-1020;x0<300;x0+=120)for(let z0=-240;z0<860;z0+=120){
  let geo=new T.PlaneGeometry(120,120,60,60)
  geo.rotateX(-Math.PI/2)
  const {position,uv}=geo.attributes,colors=[]
  let color=new T.Color()
  for(let i=0;i<position.count;i++){
   let x=x0+60+position.getX(i),z=z0+60+position.getZ(i)
   let inMap=x>=-920&&x<280&&z>=-155&&z<730
   let isWater=inMap&&wet(x,z),nearShore=!isWater&&inMap&&(wet(x-2,z)||wet(x+2,z)||wet(x,z-2)||wet(x,z+2))
   let distance=regionAt(x,z)
   let y=isWater?-1.39:0
   if(inMap&&x< -148&&(nearShore||isWater)){
    const wetNeighbours=Number(wet(x+2,z))+Number(wet(x-2,z))+Number(wet(x,z+2))+Number(wet(x,z-2))
    y=.01-.299*wetNeighbours-(isWater?.244:0)
   }
   if(distance<0&&!isWater)y=Math.max(0,Math.min(1,Math.max(-x-879,x-225,z-690,-z-120)/56))*(11+6*Math.sin(x*.029)+3*Math.cos(z*.061))
   let shade=.93+.063*Math.sin(x*.29+Math.cos(z*.22))+.067*Math.cos(z*.27+x*.049)
   let c=isWater?0x687b64:nearShore?0xb6aa83:inMap&&path(x,z)?0xdfc795:0xdbe8ce
   color.set(c).multiplyScalar(shade);colors.push(...color.toArray())
   position.setY(i,y);uv.setXY(i,x/9,z/9)
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.computeVertexNormals()
  let mesh=new T.Mesh(geo,mat);mesh.position.set(x0+60,0,z0+60);mesh.receiveShadow=true;scene.add(mesh)
 }
}
