import {places,regions,parcels,regionAt} from './park.js'
import {stops} from './story.js'
const points=[...stops.map((s,i)=>({name:s.name,x:s.pos[0],z:i===5?97:s.pos[1],region:1,id:'go'+i})),...places.map((p,i)=>({...p,id:'place'+i}))]
const views=[[-330,283,1180,850],[-516,170,810,615],[27,125,530,435],[-144,481,555,458]]
export function plotMap(canvas,plan,pos,yaw,step,mini,region=0){
 const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height
 let [cx,cz,b,d]=mini?[pos.x,pos.z,150,150]:views[region]
 let scale=Math.min(w/b,h/d)
 let X=x=>w/2+(x-cx)*scale,Z=z=>h/2+(z-cz)*scale
 const [x,z,m,n]=plan.boundary
 c.fillStyle='#e7d9b6';c.fillRect(0,0,w,h)
 c.drawImage(plan.atlas,X(x),Z(z),m*scale,n*scale)
 c.lineJoin='round';c.lineCap='round';c.textAlign='center';c.textBaseline='middle'
 const rect=(x,y,w,h,r=5)=>{c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,r);c.fill()}
 const disk=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
 let rects=[],zones=[]
 if(!mini){
  c.strokeStyle='#ae9869';c.lineWidth=2;c.strokeRect(11,11,w-22,h-22);c.strokeRect(17,17,w-34,h-34)
  for(let [title,x,z] of [['福  海',-293,202],['后 湖',-577,297],['前 湖',-572,383]]){
   c.fillStyle='#fff7cf';c.font='32px KaiTi';c.fillText(title,X(x),Z(z))
  }
  if(!region)for(let [title,x,z] of [['圆 明 园',-631,-34],['长 春 园',163,113],['绮 春 园',-255,527]]){
   c.font='bold 37px KaiTi';c.fillStyle='#f2e1beed';rect(X(x),Z(z),175,60)
   c.fillStyle='#90472f';c.fillText(title,X(x),Z(z))
  }
 }
 for(let [i,p] of points.entries()){
  if(!mini&&region&&region!==p.region+1)continue
  let x=X(p.x),z=Z(p.z)
  if(x<0||x>w||z<0||z>h)continue
  let main=i===step&&step<6
  disk(x,z,mini?8:11,'#fff1c6')
  disk(x,z,mini?6:8,main?'#ef961b':i<6?'#a9412b':'#153e3c')
  if(mini)continue
  let size=region?30:26
  let width=p.name.length*size+22,H=size+15
  let h1
  for(let [dx,dy] of [[0,-1],[0,1],[1,0],[-1,0],[.68,-1.3],[-.64,1.45],[0,-2],[0,2],[1.12,1],[-1.12,-1]]){
   let a=x+dx*(width/2+18),b=z+dy*(H/2+17)
   if(a<width/2+17||a>w-width/2-17||b<H/2+18||b>h-H/2-18||rects.some(([u,v,l])=>Math.abs(u-a)<(l+width)/2+3&&Math.abs(v-b)<H+4))continue
   h1=[a,b,width];break
  }
  if(h1){
   let [a,b]=h1
   rects.push(h1)
   c.strokeStyle='#3a4935';c.lineWidth=2;c.beginPath();c.moveTo(x,z);c.lineTo(a,b);c.stroke()
   c.font='bold '+size+'px KaiTi'
   c.fillStyle=main?'#ac4a24':i<6?'#183434f5':'#faf0d6eb';rect(a,b,width,H)
   c.fillStyle=i<6?'#fff1cb':'#203935';c.fillText(p.name,a,b+1)
   zones.push([a,b,width/2,H/2,p.id])
  }
  zones.push([x,z,16,16,p.id])
 }
 c.save();c.translate(X(pos.x),Z(pos.z));c.rotate(yaw)
 c.fillStyle='#ffb746';c.strokeStyle='#102527';c.lineWidth=4
 c.beginPath();c.moveTo(0,-22);c.lineTo(14,13);c.lineTo(0,8);c.lineTo(-14,13);c.closePath();c.fill();c.stroke();c.restore()
 if(mini){
  c.fillStyle='#153335';rect(w/2,22,36,36);c.fillStyle='#fff3ce';c.font='25px KaiTi';c.fillText('北',w/2,23)
 }else{
  c.fillStyle='#1a3835';c.font='bold 33px KaiTi';c.fillText('北',w-66,56)
  c.beginPath();c.moveTo(w-66,79);c.lineTo(w-86,133);c.lineTo(w-66,120);c.lineTo(w-46,133);c.fill()
  canvas.onclick=e=>{
   let r=canvas.getBoundingClientRect(),u=(e.clientX-r.left)*w/r.width,v=(e.clientY-r.top)*h/r.height
   let target=zones.find(([a,b,r,s])=>Math.abs(u-a)<=r&&Math.abs(v-b)<=s)
   if(target){document.querySelector('.atlasList [data-action='+target[4]+']')?.click();return}
   let next=regionAt(cx+(u-w/2)/scale,cz+(v-h/2)/scale)+1
   document.querySelector('[data-action=zone'+(region?0:next)+']')?.click()
  }
 }
}
export function mapBody(step,region){
 let list=[1,0,2].filter(i=>!region||i===region-1).map(i=>`<header>${regions[i]}</header>`+points.filter(p=>p.region===i).map(p=>`<button data-action="${p.id}">${p.name}<small>${p.id==='go'+step?'主线':p.id==='go5'?'码头':'前往'}</small></button>`).join('')).join('')
 return `<nav class="regionTabs">${['三园全图',...regions].map((name,i)=>'<button data-action="zone'+i+'" class="'+(region===i?'chosen':'')+'">'+name+'</button>').join('')}</nav>
 <div class="atlasWrap"><canvas id="map" width="1692" height="1240"></canvas><div class="atlasList">${list}</div></div>
 <footer>${points.length} 处可前往　·　点击地名传送，点击空白区域切换全图与分园　·　方位示意，比例已压缩</footer>`
}
