import * as T from 'three'

// One profile along a path: the same cut stone can be used for repeated
// window surrounds, coping and balusters. Coordinates are local to the bay.
const {PI,sin,cos}=Math
const limestone=0xd5cfc4,bead=0xf3eee6,recess=0x857e76
function builder(name){
 const xyz=[],index=[],colors=[]
 function strip(rows,cols,fn){
  const start=xyz.length/3
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
   let [x,y,z,c]=fn(i,j)
   xyz.push(x,y,z);colors.push(...new T.Color(c).toArray())
   let p=start+j*(cols+1)+i
   if(i*j)index.push(p-cols-2,p-cols-1,p,p-cols-2,p,p-1)
  }
 }
 function finish(){
  const g=new T.BufferGeometry()
  g.name=name
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex(index);g.computeVertexNormals()
  return g
 }
 return {strip,finish}
}
function surround(){
 const g=builder('石窗套')
 const profile=[[0,.06,recess],[0,.3,recess],[.02,.35,limestone],[.053,.37,bead],[.073,.35,limestone],[.089,.31,recess],[.111,.32,bead],[.13,.35,bead],[.218,.35,limestone],[.23,.37,bead],[.24,.415,bead],[.29,.415,limestone],[.313,.377,limestone],[.318,.019,recess]]
 for(let k=0;k<4;k++)g.strip(1,profile.length-1,(i,j)=>{
  const [d,z,c]=profile[i],p=(k+j)%4
  return [(p===0||p===3?-1:1)*(.8+d),(p<2?-1:1)*(1.71+d),z,c]
 })
 // Carved scrolling consoles below the sill and above the lintel.
 for(const s of [-1,1])for(let n=0;n<2;n++){
  g.strip(29,6,(i,j)=>{
   let t=j/29,a=8.51*t-.55,r=.307*(1-.88*t)
   let v=i*PI/3,R=r+.052*cos(v)*(1-.52*t)
   return [s*(.587+R*cos(a)),(n%2?-1:1)*(1.997+R*sin(a)*.84),.526+.052*sin(v),bead]
  })
 }
 return g.finish()
}
function boss(){
 const g=builder('卷叶花饰')
 for(let j=0;j<12;j++)g.strip(9,6,(i,k)=>{
  const v=i/3-1,t=k/9,a=j*PI/6+v*.267*sin(PI*t)**.45+.11*t
  const r=.125+t*(j%2?.64:.89)
  return [cos(a)*r,sin(a)*r,.057+.25*sin(PI*t)**.65*(1-.6*Math.abs(v))+.07*t,j%2?limestone:bead]
 })
 return g.finish()
}
function turned(){
 const g=builder('瓶形栏杆')
 const p=[[.123,0],[.123,.066],[.092,.091],[.101,.106],[.094,.13],[.065,.149],[.084,.202],[.12,.246],[.126,.27],[.116,.316],[.068,.401],[.051,.491],[.06,.532],[.093,.559],[.085,.584],[.117,.61],[.117,.69]]
 g.strip(p.length-1,12,(i,j)=>{
  const [r,y]=p[j],a=i*PI/6
  return [r*sin(a),y,r*cos(a),[2,4,13].includes(j)?0xb3ada1:0xeae3d6]
 })
 return g.finish()
}
export function masonry({stamp,box,texture,quad}){
 const carve=new T.MeshStandardMaterial({vertexColors:true,roughness:.69,side:T.DoubleSide})
 const frame=surround(),flower=boss(),post=turned()
 const rosette=(x,y,z,w,h=w)=>stamp(flower,x,y,z,w,h,w,0xffffff,0,0,0,carve)
 const baluster=(x,y,z,h=1)=>stamp(post,x,y,z,1,h,1,0xffffff,0,0,0,carve)
 const reflection=new T.MeshStandardMaterial({map:texture(256,(c,n)=>{
  let sky=c.createLinearGradient(0,0,0,n)
  sky.addColorStop(0,'#131518');sky.addColorStop(.46,'#405050');sky.addColorStop(1,'#1c211f')
  c.fillStyle=sky;c.fillRect(0,0,n,n)
  for(let i=0;i<147;i++){
   c.fillStyle='rgba(11,16,12,.18)';c.beginPath()
   c.ellipse((i*117.7)%n,142+54*sin(i*27.1)+38*sin(i),19,16,i,0,2*PI);c.fill()
  }
 }),roughness:.28,metalness:.18})
 function bay(x,y,z,w,h,upper=false,balcony=false){
  const W=w*.224,H=h*.315,b=y+h*.457
  box(x,b,z+.019,W*2+.1,H*2+.14,.046,0x272628)
  stamp(quad,x,b,z+.05,W*2,H*2,1,0xc7cdd0,0,0,0,reflection)
  stamp(frame,x,b,z,W/.8,H/1.71,1,0xffffff,0,0,0,carve)
  for(let i=-2;i<=2;i++)box(x+W*i/3,b,z+.096,i===0?.049:.024,H*2,.073,0x665748)
  for(let i=-3;i<=3;i++)box(x,b+i*H/4,z+.097,W*2,.027,.074,0x776855)
  for(let s of [-1,1]){
   const Y=b+H*s
   box(x,Y+s*.283,z+.214,W*2+.79,.122,.503,limestone)
   box(x,Y+s*.371,z+.241,W*2+.927,.073,.537,bead)
   box(x,Y+s*.43,z+.207,W*2+.86,.052,.488,0xa69c90)
   box(x+s*(W+.062),b,z+.195,.142,H*2+.04,.324,limestone)
   box(x+s*(W+.222),b,z+.19,.13,H*2+.16,.296,0xc6bfb2)
  }
  if(upper){
   rosette(x,b+H+.53,z+.49,.365,.312)
   for(let s of [-1,1]){
    box(x+s*.52,b+H+.503,z+.275,1.12,.098,.386,bead,0,0,-s*.2)
    box(x+s*.49,b+H+.593,z+.301,1.073,.067,.443,limestone,0,0,-s*.2)
   }
  }
  if(balcony){
   const Y=y+.015
   box(x,Y,z+.65,w-.43,.236,1.36,limestone)
   box(x,Y+.148,z+.691,w-.34,.09,1.431,bead)
   box(x,Y+1,z+1.22,w-.38,.124,.314,bead)
   for(let i=-4;i<=4;i++)baluster(x+i*.344,Y+.19,z+1.215,1.1)
   for(let s of [-1,1]){
    box(x+s*1.503,Y+.559,z+1.204,.26,.86,.324,limestone)
    box(x+s*1.503,Y+1,z+.72,.29,.139,1.1,bead)
    for(let j=1;j<3;j++)baluster(x+s*1.503,Y+.19,z+.26+j*.303,1.07)
    rosette(x+s*1.051,Y-.318,z+.85,.22)
   }
  }
 }
 // Gilt tracery sits under three-dimensional stiles, transoms and panel rails.
 const fret=new T.MeshStandardMaterial({map:texture(512,(c,n)=>{
  c.fillStyle='#152121';c.fillRect(0,0,n,n)
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
   const x=64+i*128,y=64+j*128
   for(let [s,w] of [['#090d0b',14],['#905237',9],['#b68455',3]]){
    c.strokeStyle=s;c.lineWidth=w;c.strokeRect(x-64,y-64,128,128)
    c.beginPath()
    for(let k=0;k<=8;k++){let a=k*PI/4,r=k%2?63:39;c.lineTo(x+r*cos(a),y+r*sin(a))}
    c.closePath();c.stroke();c.strokeRect(x-19,y-19,38,38)
   }
  }
 }),roughness:.52})
 fret.map.repeat.set(2,1.5);fret.side=T.DoubleSide
 function screen(x,y,z,w,h,sign){
  stamp(quad,x,y,z,w,h,1,0xffffff,sign===1?0:PI,0,0,fret)
  for(let j=-3;j<=3;j++){
   const X=x+j*w/6
   box(X,y,z+.06*sign,.079,h+.114,.113,0x873825)
   box(X-.038,y,z+.091*sign,.013,h,.033,0xbf8852)
  }
  for(let j of [-1,1]){
   box(x,y+h*j*.5,z+.06*sign,w+.19,.13,.14,0x733724)
   box(x,y+(h*.5-.077)*j,z+.084*sign,w,.025,.04,0xcf955e)
  }
 }
 return {bay,rosette,baluster,screen}
}

// Raised semicircular cover tiles. Each row terminates on a hip or at the ridge.
// The underlying roof is retained for distant views and as the bedding for pan tiles.
export function tileRows(w,d,h,ridge){
 const g=builder('筒瓦与瓦当')
 for(let side=0;side<4;side++){
  const odd=side%2,span=odd?d:w,count=Math.ceil(span/.218),width=span/count
  for(let i=0;i<count;i++){
   let u=2*(i+.5)/count-1,stop=Math.min(1,(1-Math.abs(u))/(odd?1:1-ridge))
   const n=Math.max(2,Math.ceil(9*stop)),r=width*.342
   const p=(t,delta,dy)=>{
    const scale=1-t*(odd?.998:1-ridge),x=u*span*.5+delta
    const z=(odd?w*(1-t*(1-ridge)):d*(1-t*.998))*.5
    const y=h*(.59*t+.41*t*t+.21*Math.min(1,Math.abs(u/Math.max(.0001,scale)))**4*(1-t)**2)
    return [[x,z,-x,-z][side],y+dy,[z,-x,-z,x][side],0xffffff]
   }
   g.strip(n,4,(k,j)=>p(j/n*stop,r*cos(k*PI/4),.009+r*sin(k*PI/4)))
   g.strip(1,9,(k,j)=>p(-.006,j*r*cos(k*2*PI/9),.008+j*r*sin(k*2*PI/9)))
  }
 }
 return g.finish()
}
