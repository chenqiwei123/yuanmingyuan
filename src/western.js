// The south engraving reads as three high bays, two lower wings and arched
// galleries terminating in two-storey octagons. Distances are game metres.
import * as T from 'three'
import {model,carved} from './workshop.js'
const {sin,cos,PI:pi}=Math
const stone=0xd3cabd,light=0xeee7dd,ash=0x9a8f7b,muted=0xbfb4a3,deep=0x40372f,verdigris=0x3f574e,gilt=0xaf8140
export function westCourt(kit){
 const {stamp,cylinder,local,box,cyl,ball,beam,block,platform,stair,hip,rosette,rail,baluster,arch,sign,jet,pool,bay,curl,ao,bed,scholar,vase}=kit
 const bronze=new T.MeshStandardMaterial({roughness:.38,metalness:.462,vertexColors:true,side:T.DoubleSide})
 function cap(x,y,z,s=.25){
  stamp(model('capital'),x,y-s*1.72,z,s,.87*s*2,s,0xffffff,0,0,0,carved)
 }
 function conch(x,y,z,s){
  stamp(model('shell'),x,y,z,s,s,s,0xffffff,0,0,0,carved)
 }
 function pier(x,y,z,h,r){
  box(x,y+h*.5,z,r*2,h,r*1.61,muted)
  box(x,y+h*.506,z+r*.91,r*1.56,h-.83,.113,ash)
  box(x,y+h*.51,z+r*1.14,r*1.27,h-.97,.079,stone)
  for(let side of [-1,1])cyl(x+side*r*.8,y+h*.5,z+r*.77,r*.335,h-.38,light,1,14)
  for(let k of [0,1]){
   const f=k?-1:1
   box(x,y+h*k+f*.122,z,r*2.94,.244,r*2.71,stone)
   box(x,y+h*k+f*.289,z,r*2.71,.09,r*2.51,light)
  }
  cap(x,y+h-.206,z+.115,r*.955)
 }
 function course(w,d,y){
  for(let [h,b,c] of [[-.24,.115,ash],[-.15,.296,stone],[.014,.47,light],[.124,.56,muted],[.193,.65,light]]){
   box(0,y+h,0,w+b,h===.014?.187:.079,d+b,c)
  }
 }
 function pediment(x,y,z,w){
  conch(x,y,z,w*.144)
  for(let s of [-1,1]){
   curl(x+s*w*.138,y+.012,z+.067,w*.116,s)
   box(x+s*w*.165,y+.17,z-.018,w*.349,.082,.189,light,0,0,-s*.278)
  }
 }
 function mainBlock(count,width,d,levels,center){
  const H=levels*4.93
  block(0,0,width,d+.85,H);ao(0,0,width*1.57,d*1.69)
  box(0,H*.5,0,width,H,d,center?0xc3b9a9:0xb9b1a5)
  for(let f=0;f<=levels;f++)course(width,d,f*4.93+.147)
  for(let side=0;side<4;side++)local(0,0,side*pi/2,()=>{
   const W=side%2?d:width,countX=side%2?2:count,b=W/countX,z=(side%2?width:d)/2
   for(let f=0;f<levels;f++){
    const y=f*4.93+.34
    for(let j=0;j<=countX;j++){
     const x=b*(j-countX*.5)
     if(!f){
      for(let v=0;v<9;v++)box(x,y+(v+.5)*.482,z+.168,.92,.448,.376,v%2?stone:muted)
     }else pier(x,y,z+.15,4.44,.311)
     if(j===countX)continue
     const X=x+.5*b
     if(!f){
      // Ashlar arcade below the piano nobile.
      const r=b*.283
      box(X,y+1.214,z+.056,2*r,2.41,.131,deep)
      ball(X,y+2.37,z+.054,r,r,.093,deep)
      for(let s of [-1,1]){
       for(let v=0;v<6;v++)box(X+s*(r+.151),y+.199+v*.384,z+.19,.305,.366,.39,stone)
       box(X+s*(r+.165),y+2.303,z+.238,.501,.157,.489,light)
      }
      arch(X,y+2.368,z+.221,r+.112,.312,stone,17)
      conch(X,y+3.259,z+.429,.45)
      for(let v=-3;v<=3;v++)box(X+v*r*.236,y+1.219,z+.174,.078,2.453,.146,0x705946)
     }else{
      bay(X,y,z,b,4.52,true)
      pediment(X,y+4.023,z+.51,b)
      if(center&&f===1)for(let k of [-1,1])rosette(X+.34*b*k,y+2.15,z+.193,.273,.511)
     }
    }
   }
   if(center){
    for(let j=0;j<24;j++)box(W*((j+.5)/24-.5),H-.161,z+.296,.19,.253,.298,stone)
   }else{
    rail(0,z-.036,W,H+.37,stone)
    for(let j=0;j<=countX;j++)vase((j-countX*.5)*b,H+1.17,z-.031,.63)
   }
  })
  if(center){
   hip(width+1.67,d+1.45,H+.423,3.31,0x445658,.59)
   for(let k of [-1,1]){
    for(let j=0;j<=4;j++){
     const f=j*.067
     const x=k*(width+1.67)*.5*(1-.41*f),z=(d+1.45)*.5*(1-f)
     const y=H+.423+3.31*(.59*f+.41*f*f+.21*(1-f)**2)
     ball(x,y+.137,z,.102,.136+.113*(1-f),.118,stone)
    }
    for(let j=0;j<4;j++)curl(k*(4.024-.197*j),H+3.985+.102*j,0,.203-j*.028,k)
    vase(k*3.98,H+3.804,0,.532)
   }
  }
 }
 function octagonalTower(side){
  local(18.68*side,18.46,0,()=>{
   const radius=4.41,R=radius*cos(pi/8),W=radius*2*sin(pi/8)
   block(0,0,R*1.93,R*1.93,14)
   for(let [y,r,h,c] of [[.27,4.67,.58,stone],[5.5,4.41,10,muted],[5.13,4.67,.54,light],[5.52,4.55,.17,ash],[10.42,4.66,.36,stone],[10.73,4.84,.21,light]]){
    stamp(cylinder(8),0,y,0,r,h,r,c,pi/8)
   }
   for(let j=0;j<8;j++)local(0,0,j*pi/4,()=>{
    for(let f=0;f<2;f++){
     let y=f?5.69:.546
     pier(-W/2,y,R,4.46,.268)
     if(j%2===0){
      bay(0,y,R,W*.931,4.52,true)
      if(f===0)arch(0,3.76,R+.489,.911,.175,light)
     }else{
      box(0,y+2.17,R+.073,2.51,3.85,.174,stone)
      box(0,y+2.17,R+.16,2.24,3.65,.133,ash)
      box(0,y+2.17,R+.24,1.98,3.36,.102,muted)
      conch(0,y+2.39,R+.325,.91);rosette(0,y+1.429,R+.401,.662)
      for(let s of [-1,1])curl(s*.5,y+2.38,R+.47,.473,s)
     }
    }
    box(0,5.19,R+.35,W+.29,.324,.324,stone)
    box(0,10.74,R+.365,W+.39,.12,.375,light)
    for(let q=0;q<7;q++)box((q-3)*.462,10.206,R+.216,.17,.14,.195,light)
    vase(-W*.492,10.861,R+.01,.64)
   })
   for(let [b,y,r,R,h] of [[0,10.84,4.67,3.29,1.07],[1,11.91,3.29,2.04,1.47]]){
    stamp(cylinder(8,R/r),0,y+h/2,0,r,h,r,0x42595a,pi/8)
    for(let j=0;j<8;j++){
     let a=(j+.5)*pi/4
     beam(r*cos(a),y,r*sin(a),R*cos(a),y+h,R*sin(a),.102,0x99845c)
     for(let k=1;k<13;k++){
      const u=k/13,X=cos(a)*(1-u)+cos(a+pi/4)*u,Z=sin(a)*(1-u)+sin(a+pi/4)*u
      beam(X*r,y,Z*r,X*R,y+h,Z*R,.052,0x526f6c)
     }
     if(b)vase(R*cos(a),y+h,R*sin(a),.67)
    }
   }
   stamp(cylinder(8),0,13.454,0,2.23,.201,2.23,light,pi/8)
  })
 }
 function gallery(s){
  const point=t=>[s*(15.31+7.51*sin(t*1.984)),4.44+10.711*(1-cos(t*1.984))]
  for(let j=0;j<5;j++){
   const [x,z]=point(j/5),[X,Z]=point((j+1)/5)
   const w=Math.hypot(X-x,Z-z),yaw=Math.atan2(-s*(Z-z),s*(X-x))
   local((X+x)/2,(Z+z)/2,yaw,()=>{
    const r=w*.403
    for(let h of [4.673,4.91,5.079])box(0,h,0,w+.53,h===4.91?.268:.096,2.16,h===4.91?muted:light)
    for(let k of [-1,1]){

     // Segment the spandrel so the passage stays open under the vault.
     for(let q=0;q<22;q++){
      const dx=((q+.5)/22-.5)*w,lo=2.474+Math.sqrt(Math.max(0,r*r-dx*dx))
      box(dx,(4.65+lo)/2,.792*k,w/22+.003,4.65-lo,.357,stone)
     }
     arch(0,2.47,k*.971,r+.063,.208,light)
     for(let a of [-1,1]){
      const cx=a*(w*.5-.118)
      box(cx,1.298,.8*k,.42,2.61,.55,muted)
      box(cx,2.447,.8*k,.58,.174,.659,light)
      cyl(cx,1.158,k*1.07,.126,2.27,stone,.93,16)
      block(cx,.81*k,.5,.67,4.9)
     }
     rail(0,.92*k,w,5.114)
    }
   })
  }
 }
 mainBlock(3,13.5,11.1,3,true)
 for(let s of [-1,1]){
  local(11.15*s,-.45,0,()=>mainBlock(2,8.73,9.88,2,false))
  gallery(s);octagonalTower(s)
  const X=s*10.04
  box(s*8.98,2.57,6.11,5.92,5.14,3.281,muted)
  platform(s*8.98,6.11,5.92,3.281,5.14)
  stair(X,7.901,5.14,3.24,26,.302)
  for(let k of [-1,1]){
   const a=X+k*1.742
   for(let j=0;j<26;j++){
    const z=7.901+j*.302,y=5.14*(1-j/26)
    if(j%2===0)baluster(a,y+.11,z,.987)
    beam(a,y+.911,z-.151,a,y+.713,z+.151,.094,light)
    if(j%5===0)box(a,y+.493,z,.251,.852,.291,stone)
   }
  }
  for(let i=0;i<2;i++){
   const x=s*(10.88+i*2.38)
   vase(x,.121,24.19,.98)
   cyl(x,.117,24.19,.439,.19,stone,.96,28)
   block(x,24.19,.627,.627,1.643)
  }
  bed(s*12.073,18.651,s+1,11)
  bed(s*12.02,21.49,1,9)
  for(let m of [0,1,2])vase(s*(5.84+m*1.074),6.021,7.57,.787)
  rail(s*7.184,7.59,2.31,5.14)
 }
 // A projecting, faceted terrace and its cascade under the central salon.
 box(0,2.56,6.769,13.48,5.121,2.55,muted)
 platform(0,6.769,13.48,2.55,5.121)
 cyl(0,2.523,6.85,6.21,5.047,muted,1,48,3.427)
 cyl(0,5.062,6.85,6.38,.144,stone,1,48,3.562)
 // Register the curved landing as narrow horizontal strips.
 for(let j=0;j<16;j++){
  const t=(j+.5)/16
  platform(0,6.85+t*3.557,12.72*Math.sqrt(1-t*t),.226,5.134)
 }
 for(let i=-7;i<=7;i++){
  const a=i*.184,x=6.32*sin(a),z=6.89+3.54*cos(a)
  const rot=Math.atan2(.557*sin(a),cos(a))
  local(x,z,rot,()=>{
   box(0,5.618,0,1.197,.934,.22,stone)
   box(0,5.642,.123,.884,.639,.087,ash)
   box(0,5.65,.164,.755,.527,.046,muted)
   rosette(0,5.65,.213,.273)
   box(0,6.142,0,1.217,.118,.319,light)
   block(0,0,1.17,.268,6.24)
   pier(0,1.013,-.092,3.761,.252)
   if(i%2===0)conch(0,4.313,.169,.527)
  })
  // The terrace spreads outwards, but its fan of spouts drains into the south basin.
  if(i%2===0)jet(x+.325*sin(rot),4.484,z+.325*cos(rot),x*.821,.527,13.04+1.77*(x/6.32)**2,.24)
 }
 sign('谐奇趣',0,9.398,6.27,3.1,.813)
 // Lobed southern pool, and a small chrysanthemum basin behind the hall.
 pool(0,16.9,8.39,5.94,4)
 pool(0,-9.307,2.86,2.347,12)
 const fish=carp()
 for(let j=0;j<4;j++){
  const a=j*pi/2
  local(1.893*sin(a),-9.307+1.667*cos(a),a+pi,()=>{
   cyl(0,.282,0,.291,.561,stone,.82,20)
   stamp(fish,0,.556,0,.383,.391,.381,verdigris,0,0,0,bronze)
   jet(0,.689,.272,0,.53,j%2?1.816:1.592,1.128)
  })
 }
 jet(0,.53,-9.307,.021,.54,-9.333,1.803)
 for(let s of [-1,1]){
  local(4.94*s,16.98,-s*1.074,()=>{
   cyl(0,.428,0,.699,.847,stone,.843,32)
   cyl(0,.898,0,.709,.141,light,1.093,32)
   stamp(fish,0,.94,0,.87,.87,.87,verdigris,0,0,0,bronze)
   jet(0,1.246,.596,0,.527,4.034,1.732)
  })
  for(let i=0;i<5;i++){
   const a=.264+i*.575,x=sin(a)*s*5.94,z=16.9+4.199*cos(a)
   jet(x,.586,z,x*.787,.527,16.9+(z-16.9)*.773,.734+.226*(i%2))
  }
 }
 cyl(0,.378,16.9,.983,.77,stone,.76,32)
 cyl(0,.8,16.9,.938,.167,light,1.205,32)
 for(let j=0;j<8;j++){
  const a=j*pi/4
  local(0,16.9,a,()=>{
   stamp(fish,0,.845,.378,.604,.849,.706,0x716043,0,0,0,bronze)
   jet(0,1.149,.851,0,.531,2.69,.733)
  })
 }
 jet(0,1.57,16.9,.068,.541,16.97,4.62)
}

// A continuous tapered body, double tail and swept fins based on the
// silhouette of the upturned fish on the south engraving.
let fishGeo
export function carp(){
 if(fishGeo)return fishGeo
 const pts=[],idx=[],colors=[]
 const grid=(n,m,fn)=>{
  const start=pts.length/3
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
   const [x,y,z,c]=fn(i/n,j/m)
   pts.push(x,y,z);colors.push(c,c,c)
   const k=start+j*(n+1)+i
   if(i*j)idx.push(k-n-2,k-n-1,k,k-n-2,k,k-1)
  }
 }
 const rows=[[.342,.711,.108,.113],[.326,.66,.16,.172],[.346,.512,.269,.248],[.412,.376,.297,.302],[.492,.133,.271,.31],[.631,-.116,.215,.242],[.812,-.251,.155,.178],[1.014,-.239,.107,.139],[1.193,-.126,.076,.093]]
 // Ring sections turn continuously around the back. Scale relief follows
 // the same surface as the fins, including on the smaller north-pool casts.
 function section(t,i){
  const k=Math.min(7,Math.floor(8*t))
  return T.MathUtils.lerp(rows[k][i],rows[k+1][i],t*8-k)
 }
 grid(56,48,(u,t)=>{
  const a=u*2*pi,b=(t-.111)*1.907
  const shell=sin(t*pi)**2*(.6+.4*cos(a*12))*sin(2*pi*(t*13+.253*cos(a*17)))
  const w=section(t,2)+.008*shell,h=section(t,3)+.011*shell
  return [w*sin(a),section(t,0)+h*cos(a)*cos(b),section(t,1)+h*cos(a)*sin(b),.964+.137*shell+.052*cos(a*5)]
 })
 const bead=(x,y,z,r,c)=>grid(16,10,(u,t)=>{
  const a=2*pi*u,b=pi*(t-.5)
  return [x+r*sin(a)*cos(b),y+r*sin(b),z+r*cos(a)*cos(b),c]
 })
 grid(32,8,(a,b)=>[(.103+.023*sin(b*pi*2))*sin(a*2*pi),.342+(.094+.023*sin(b*pi*2))*cos(a*2*pi),.709+.029*cos(2*b*pi),1.33])
 grid(28,4,(a,t)=>[.095*t*sin(a*2*pi),.342+.094*t*cos(a*2*pi),.693,.22])
 for(let s of [-1,1]){
  bead(.205*s,.429,.57,.058,1.42)
  bead(.226*s,.438,.602,.032,.21)
  bead(.23*s,.452,.626,.009,2.17)
  grid(20,18,(u,t)=>[s*(.039+t*(.097+u*.312)),1.134+t*(.637-.471*u)+.073*sin(t*pi*2),-.16+t*.429+.074*sin(u*8)*t+.013*sin(u*32),.988+.297*cos(u*34)])
  grid(19,16,(u,t)=>[s*(.195+t*.278),.395+t*(.577-.48*u),.279-.469*t+.024*sin(u*18),.84+.231*sin(18*u)])
 }
 grid(16,20,(u,t)=>[.022*cos(u*pi*2),.613+t*.523,-.224-.202*sin(t*pi)-.122*sin(t*pi)*sin(u*pi)+.012*cos(t*49),.914+.137*sin(42*t)])
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(idx);g.computeVertexNormals()
 return fishGeo=g
}
