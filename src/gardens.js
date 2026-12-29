import {fieldHouse,lotusBridge} from './watercourts.js'
import {places,parcels,regionAt,bridges,bridgeProfile} from './park.js'
export function gardens(plan,kit){
 const {screen,timber,furnishings,detail,ao,scholar,bed,flower,reed,lotus,platform,frieze,hang,local,box,beam,hip,rail,stone,tree,sign,block,pave,cyl,ball,rand,pavilion,stair,layer,meshZone,ancient,common,ruins}=kit
 const {sin,cos,PI}=Math
 const red=0x943325,blue=0x15585b,stoneColor=0xe8dfc1,gold=0xd49b40,green=0x35625c,slate=0x354949
 function roofBand(w,d,y,c=blue){
  box(0,y,0,w+.84,.34,d+.8,c);box(0,y+.21,0,w+1,.09,d+1,gold)
  box(0,y-.215,0,w+.86,.08,d+.88,red)
  for(let side=0;side<4;side++)local(0,0,PI/2*side,()=>{
   const l=side%2?d:w,z=(side%2?w:d)*.5
   for(let i=0;i<Math.round(l/3);i++){
    let b=l/Math.round(l/3)
    frieze(-l/2+(i+.5)*b,y,z+.447,b,.355)
   }
   for(let j=0;j<=Math.round(l/1.18);j++){
    let x=l*(j/Math.round(l/1.18)-.5)
    box(x,y+.33,z+.35,.26,.23,1.17,blue)
    box(x,y+.48,z+.54,.69,.096,.37,red)
    box(x,y+.39,z+.71,.144,.15,.44,gold)
   }
  })
 }
 // Individual polychrome schemes, chosen for readability at game scale.
 const styles={
  '圆明园':[0x98352b,0x1a4843,0x3a4c50],'奉三无私':[0x83502c,0x4e3828,0x4c5354],
  '九洲清晏':[0x247052,0x143934,0x3b4e4d],'敷春堂':[0x865127,0x425454,0x184b47],
  '长春仙馆':[0x665036,0x254842,0x356a65],'正觉寺':[0x9b321f,0x442623,0x523633],
  '如园':[0x6b4127,0x1f4147,0x253c39],'武陵春色':[0x693c2e,0x404641,0x226150],
  '天然图画':[0x684433,0x30453f,0x334e53],'西峰秀色':[0x883327,0x474039,0x804423],
  '别有洞天':[0x54422e,0x4b5349,0x213d40],'思永斋':[0x593624,0x294249,0x365d61],
  '含经堂':[0x822619,0x1a4244,0x29716f],'平湖秋月':[0x60412d,0x24484a,0x2b5149],
  '水木明瑟':[0x634436,0x3d605d,0x235e61],'山高水长':[0x954331,0x294745,0x80512b],
  '曲院风荷':[0x895534,0x446461,0x29584d],'涵秋馆':[0x673726,0x3e3725,0x54453a],
  '碧桐书院':[0x493f34,0x244247,0x254645],'北远山村':[0x5e4730,0x43443e,0x63594e],
  '杏花春馆':[0x804331,0x3a4d43,0x33544a],'长春园宫门':[0x97331e,0x384042,0x33675a]
 }
 function hall(n=5,d=9,h=4.8,c=green,gate=false,high=false,plaque=''){
  let w=n*3.25
  const [wood,glass,roofTint]=styles[plaque]||[red,0x273737,c]
  c=roofTint
  box(0,.39,0,w+2,.8,d+1.99,stoneColor)
  box(0,.14,0,w+2.37,.25,d+2.36,0xb9ae97)
  box(0,.78,0,w+2.26,.19,d+2.26,0xffefd1)
  platform(0,0,w+2.26,d+2.26,.875)
  stair(0,d/2+1.286,.875,Math.min(w*.61,6),5,.31)
  if(gate){
   local(0,0,PI,()=>stair(0,d/2+1.286,.875,5.4,5,.31))
   for(let k of [-1,1])block(k*(w+3.13)/4,0,(w-3.13)/2,.57,h+1)
  }else block(0,0,w+.3,d-.78,h+3)
  if(!gate)box(0,h*.5+.64,0,w-1,h-.16,d-1.42,wood)
  for(let i=0;i<=n;i++){
   let x=3.25*(i-n/2)
   for(let k of [-1,1]){
    let z=k*d*.5
    block(x,z,.46,.46,h+.8)
    if(plaque==='九洲清晏')cyl(x,.8+h/2,z,.211,h,0x9c2e1d,.94,24)
    else cyl(x,.8+h/2,z,.211,h,plaque==='奉三无私'?0xe8bd81:0xffe8cd,.94,24,.211,timber)
    cyl(x,.98,z,.31,.28,stoneColor,1.18)
    cyl(x,h+.29,z,.275,.34,blue)
    if(i===n)continue
    if(!gate){
     box(x+1.625,h*.51+.82,z-k*.685,2.82,h*.74,.16,glass)
     screen(x+1.625,1.54+h*.435,z-.57*k,2.79,h*.87-1.36,k)
     box(x+1.625,1.64,z-k*.5,2.72,1.19,.11,wood)
     if(k===1)for(let l=0;l<3;l++){
      let X=x+.74+l*.886
      box(X,1.64,z-.407,.794,.98,.078,0xab4831)
      box(X,1.64,z-.358,.71,.86,.04,wood)
      box(X,1.64,z-.318,.34,.34,.065,0xb86d35,0,0,.785)

     }
    }else if(i!==Math.floor(n/2)){
     box(x+1.625,h*.5+.6,0,3.23,h,.49,red)
    }
    if((i===0||i===n-1)&&k>0){
     hang(x+1.625,h-.38,z+.34,1.05)
    }
   }
  }
  if(!gate)for(let s of [-1,1])local(0,0,s*PI/2,()=>{
   const Z=w/2-.465
   for(let i=-1;i<=1;i++){
    const x=i*d*.258
    box(x,2.64,Z,d*.179,1.92,.16,glass)
    for(let j=-2;j<=2;j++){
     box(x+d*j*.04,2.64,Z+.089,.047,2.02,.058,0xb78f5a)
     box(x,2.64+j*.476,Z+.091,d*.19,.057,.06,0xb78f5a)
    }
    box(x,1.62,Z+.105,d*.216,.111,.256,0xb4854d)
   }
  })
  if(gate){
   box(0,h+.23,.12,3.16,.85,.51,red)
   for(let k of [-1,1])for(let j of [-1,1]){
    box(k*1.617,3,j*1.26,.178,4.27,2.02,red)
    for(let m=0;m<6;m++)for(let n=0;n<3;n++)ball(k*1.51,1.38+m*.628,j*(.64+.53*n),.063,.064,.063,gold)
    for(let m=0;m<4;m++)box(k*(2.5+m*1.565),2.896,.29,.087,4.23,.129,0xaa6235)
   }
  }
  if(!gate){
   const z=d*.5-.304
   for(let k of [-1,1]){
    box(.169*k,2.36,z,.234,.408,.068,0x704728)
    ball(.169*k,2.44,z+.05,.066,.071,.058,gold)
    for(let j=0;j<10;j++){
     const a=j*PI/5
     box(.169*k+.086*cos(a),2.324+.086*sin(a),z+.101,.064,.017,.024,gold,0,0,a+PI/2)
    }
   }
  }
  roofBand(w,d,h+.67)
  if(plaque)sign(plaque,0,h+.21,d*.5+.64,3.3,.97)
  let height=h+1.33
  if(high){
   hip(w+3.08,d+3.22,height,2.62,c,.65)
   box(0,height+2.07,0,w*.8,2.04,d*.73,red)
   roofBand(w*.82,d*.77,height+3.09)
   for(let k of [0,1])local(0,0,k*PI,()=>{
    let span=.79*w/n
    for(let i=0;i<n;i++){
     const x=span*(i-(n-1)/2),Z=d*.37+.064
     frieze(x,height+2.57,Z,span,.46)
     box(x,height+1.73,Z,span*.86,1.09,.114,glass)
     for(let l=-3;l<=3;l++)box(x+l*span*.124,height+1.73,Z+.079,.051,1.12,.064,0xce9452)
     for(let l of [-1,0,1])box(x,height+1.73+l*.45,Z+.096,span*.89,.045,.041,0xc88940)
    }
    box(0,height+1.047,d*.387,w*.837,.139,.57,wood)
   })
   height+=3.75;w*=.82;d*=.77
  }
  hip(w+3.34,d+3.23,height,3.82,c,.56)
  for(let k of [-1,1])for(let j=0;j<4;j++){
   const t=.051*j
   const x=(w+3.34)*.5*(1-.44*t),y=height+3.82*(.59*t+.41*t*t+.21*(1-t)**2)
   ball(k*x,y+.22,(d+3.23)*.5*(1-t),.121,.153+.033*(3-j),.143,gold)
  }
 }
 function court(p,imperial){
  const axis=p.name==='九洲清晏'
  if(axis){
   pave(0,-11,24,48,stoneColor,.033)
   hall(5,8.8,5.22,slate,false,false,'圆明园')
   local(0,-15,0,()=>hall(5,7.31,4.63,slate,false,false,'奉三无私'))
   local(0,-30,0,()=>hall(5,8.35,5.04,green,false,false,p.name))
   for(let k of [-1,1]){
    scholar(8.22*k,.91,-22.37,1.126,1.92,.991,k*.67)
    stone(7.3*k,.17,-22.45,1.14,.76,.89,0xa79b84)
    tree(12.87*k,-21.76,5.7,false,0x78813b)
    tree(14.07*k,-27.52,6.6,false,0x577446)
    bed(6.07*k,-22.2,1,8,.84)
   }
  }else hall(imperial?7:5,imperial?11:9,imperial?5.4:4.82,imperial?0xb98938:green,false,imperial,p.name)
  for(let k of [-1,1])local((imperial?21:17)*k,3,-k*PI*.5,()=>hall(3,5.1,3.3,slate))
  if(!axis)local(0,-14,0,()=>hall(3,5,3.41,green))
  if(imperial)for(let k of [-1,1]){
   rail(k*8,6.5,8,.88)
   block(k*8,6.5,8,.21,1.81)
  }
  // 正大光明前月台面阔十二丈有余，列铜缸与石座陈设（《同治重修圆明园史料》做法）。
  if(p.name==='正大光明')for(const k of [-1,1]){
   detail.vat(k*9.7,4.7,.92,.875)
   cyl(k*7.4,.875+.13,4.9,.62,.26,stoneColor,1,24)
  }
  if(['九洲清晏','如园','长春仙馆','正觉寺'].includes(p.name))for(let k of [-1,1]){
   local(k*(imperial?14.74:11.31),-3,0,()=>{
    box(0,3.16,0,5.07,.39,2.08,blue)
    frieze(0,3.16,1.057,4.97,.368)
    for(let s of [-1,1])for(let t of [-1,1]){
     cyl(s*1.68,1.58,t*.824,.123,3.13,red)
     block(s*1.68,t*.824,.25,.25,3.3)
    }
    hip(5.83,3.1,3.391,1.24,slate,.67)
    hang(0,2.22,1.036,.77)
   })
  }
 }
 function littlePavilion(x,z,name,r=6.1){
  local(x,z,0,()=>{pavilion(r,.08,4);if(name)sign(name,0,3.73,r/2+.56,3,.85)})
 }
 function lowWing(x,z,a,w){
  local(x,z,a,()=>{
   box(0,1.74,0,w,3.4,4.46,red);block(0,0,w,4.7,4)
   for(let j=-w/2+1;j<w/2;j+=2)for(let k of [-1,1]){
    box(j,2,2.29*k,1.44,1.64,.19,0x36484a)
    box(j,2,2.42*k,.08,1.74,.09,0xb87742)
     for(let m of [-1,1]){
      box(j+m*.66,2,2.42*k,.092,1.84,.11,gold)
      box(j,2+m*.835,2.42*k,1.52,.093,.132,gold)
      for(let l of [-1,1])box(j+m*.31,2+l*.344,2.436*k,.672,.051,.055,0xdeaa5d,0,0,.79*m*l)
     }
    box(j,2,2.42*k,1.39,.062,.062,gold)
     box(j,1.05,2.34*k,1.73,.12,.34,0xb8793c)
     if(k>0)frieze(j,3.31,2.54,1.99,.32)
   }
   for(let k of [-1,1])local(0,0,k*PI/2,()=>{
    box(0,1.72,w/2+.028,3.94,3.27,.17,0xf3e3bf)
    frieze(0,3.26,w/2+.127,4.24,.44)
    for(let s of [-1,1])cyl(s*1.934,1.63,w/2+.131,.129,3.31,red)
    cyl(0,.139,w/2+.202,.247,.268,stoneColor)
    ball(0,1.8,w/2+.13,1.14,1.14,.047,0x343f37)
    for(let j=-4;j<=4;j++){
     const u=j*.24,l=2*Math.sqrt(1.15-u*u)
     box(u,1.8,w/2+.186,.054,l,.073,0xca9555)
     box(0,1.8+u,w/2+.187,l,.056,.07,0xca9555)
    }
   })
   box(0,3.4,0,w+.48,.27,4.99,blue)
   hip(w+1.42,6.8,3.65,2,slate,.79)
  })
 }
 for(let p of places){
  const {x,z,type,name}=p
  meshZone(x,z)
  local(x,z,0,()=>{
   layer(common)
   let width=type==='imperial'?54:type==='court'||type==='fairy'?44:18
   if(!['island','isles','wind','twin','cross','rocks','fairy'].includes(type))pave(0,0,width,23,0xdec9a2,.028)
   const kept=['鉴碧亭','正觉寺','绮春园宫门'].includes(name)
   if(!kept){
    layer(ruins)
    const n=Math.ceil(width/3)
    for(let i=0;i<n;i++)for(let k of [-1,1]){
     let px=-width*.5+1.5+width*i/n
     box(px,.18,k*4,2.95,.37,.74,0xb8ac95)
     cyl(px,.52,k*4,.51,.41,stoneColor,.87,12)
     if(i%4===0)stone(px,.21,k*3,.74,.6,.8,0x857d69)
    }
    layer(ancient)
   }
   switch(type){
    case 'imperial':case 'court':case 'temple':court(p,type!=='court'||name==='正大光明');break
    case 'gate':hall(5,7.8,5.1,0xca913e,true,true,name);for(let k of [-1,1]){block(16*k,0,14,.9,3.98);box(16*k,1.83,0,14,3.65,.9,red);box(k*16,3.8,0,14.56,.5,1.61,slate)}
     if(name==='大宫门'){
      // 乾隆二十八年（1763）大宫门前改设镀金大铜狮一对，下承石雕巨座。
      detail.lion(-5.8,6.5,1.22,true);detail.lion(5.8,6.5,1.22,true)
      detail.vat(-9.6,5.4,.92);detail.vat(9.6,5.4,.92)
     }else{
      detail.lion(-5.4,6.2,.92,false);detail.lion(5.4,6.2,.92,false)
     }
     break
    case 'wind':
     for(let j=0;j<4;j++)local(0,0,j*PI/2,()=>{lowWing(0,-6,PI/2,12);lowWing(7.35,-10,0,10.5)})
     sign(name,0,3.11,12.68,3.63,.84);break
    case 'cross':fieldHouse(kit);break
    case 'fairy':
     for(let i=-1;i<=1;i++){
      local(i*18,-10,0,()=>hall(3,6,5.1,0x478477,false,true,i===0?name:''))
      const end=16.5-Math.abs(i)*4
      box(i*18,.32,(end-2.24)/2,12,.7,end+2.24,stoneColor)
      platform(i*18,(end-2.24)/2,12,end+2.24,.67)
      local(i*18,10-Math.abs(i)*4,0,()=>pavilion(8,0,4),.67)
      local(i*18,end,0,()=>{
       stair(0,.18,.67,4.4,4,.36)
       box(0,-.341,1.96,4.91,.85,1.07,stoneColor)
       platform(0,1.96,4.91,1.07,.084)
      })
     }
     break
    case 'isles':hall(3,8,5.4,green,false,true,name);littlePavilion(-24,-6);littlePavilion(24,5);break
    case 'twin':hall(3,8,4.15,slate,false,false,name);littlePavilion(26,-2);break
    case 'island':littlePavilion(0,0,name,8);break
    case 'lotus':case 'open':case 'tower':
     hall(5,7,5,slate,false,true,name)
     for(let k of [-1,1])littlePavilion(k*15,name==='平湖秋月'?5:-3,'',name==='上下天光'?6.47:4.55)
     if(type==='lotus')for(let i=0;i<412;i++){
      let X=sin(i*2.4)*(6+15*sin(i)),Z=(i%2?13.4:28.3)+cos(i*2.4)*(2.46+sin(i*4)*1.37)
      if(plan.wet(x+X,z+Z))lotus(X,Z,.55+sin(i*4)*.16,i%5===0)
     }
     break
    case 'village':case 'orchard':case 'rocks':case 'autumn':
     hall(3,6,3.92,slate,false,false,name);littlePavilion(-13,-4,'',5)
     for(let i=0;i<22;i++){
      let X=rand()*10+8,Z=rand()*21-12
      if(type==='rocks'){
       if(i%4===0){
        X=9.1+3.23*((i/4)%2);Z=8.5-i*.89
        scholar(X,1.46,Z,1.78+rand(),2.6+rand()*1.46,1.75+rand(),sin(i)*1.7)
        stone(X-1.38,.55,Z,1.41,1.24,1.51,0xb7b2a6)
        reed(X-1.66,Z+1.3,1.67);reed(X-1.53,Z-.97,1.76)
       }else stone(X,.12,Z,.52+rand(),.25+rand(),1+rand(),0xb5aea1)
      }
      else if(i%2===0)tree(X*(i%4===0?-1:1),Z,3+rand()*5,false,type==='orchard'?(i%6?0xf1aea6:0xffdbc9):type==='autumn'?0xc16330:0x7b943d)
     }
     if(type==='village'){lowWing(17,-2,PI/2,13);lowWing(-11,11,.15,12)}
   }
   if(['village','orchard','autumn'].includes(type))for(let s of [-1,1]){
    local(s*9.8,10.97,.21*s,()=>{
     for(let i=-5;i<=5;i++){
      cyl(i*.445,.422,0,.053,.85+.18*cos(i),0x976337,1,9)
      if(i%3===0)reed(i*.445,.21,.81)
     }
     box(0,.58,0,4.71,.091,.092,0x7e4321)
     box(0,.32,0,4.71,.091,.092,0x855236)
     block(0,0,4.67,.098,.92)
    })
   }
   furnishings.push(detail.courtDetail(p,places.indexOf(p)))
   layer(common)
   for(let k of [-1,1])for(let j=0;j<9;j++){
    const clearance=({cross:21,wind:18,tower:21,lotus:21,open:21,court:24,rocks:18,temple:26,village:22})[type]||width*.54
    let X=k*(clearance+rand()*6),Z=rand()*24-11
    if(!plan.wet(x+X,z+Z)&&!(Math.abs(X)<19&&Z>5)&&!(type==='rocks'&&X>0))tree(X,Z,4+rand()*6)
    if(j<2&&plan.wet(x+X,z+Z))lotus(X,Z,.58,j===0)
   }
  })
 }
 for(let [x,z,len,a] of bridges){
  meshZone(x,z)
  local(x,z,a,()=>{
   if(x===-453)return lotusBridge(len,kit)
   let last
   for(let j=0;j<=len;j++){
    let t=j/len-.5,y=bridgeProfile(t*len,len)
    box(0,y-.13,t*len,5.5,.26,1.02,0xcca875)
    for(let k of [-1,1]){
     if(j%2===0){cyl(k*2.56,y+.12,t*len,.13,1.84,red);cyl(k*2.56,y+.998,t*len,.17,.135,0xd09d5c)}
     if(j%4===0)cyl(k*2.39,y-1.6,t*len,.214,3.17,0x573f2e)
     if(j)beam(k*2.56,last+.83,t*len-1,k*2.56,y+.83,t*len,.083,red)
    }
    last=y
   }
  })
 }
 for(let poly of parcels)for(let i=0;i<poly.length;i++){
  let [x,z]=poly[i],[u,v]=poly[(i+1)%poly.length],a=Math.atan2(u-x,v-z),len=Math.hypot(u-x,v-z)
  for(let j=0;j<len;j+=5){
   let X=x+sin(a)*(j+2.5),Z=z+cos(a)*(j+2.5)
   if(Math.abs(X+571)<7&&Z>445||Math.abs(X+160)<18||Z>273&&Z<309||plan.wet(X,Z)||regionAt(X+cos(a)*3,Z-sin(a)*3)>=0&&regionAt(X-cos(a)*3,Z+sin(a)*3)>=0)continue
   meshZone(X,Z)
   box(X,1.63,Z,.74,3.32,5.04,0xc1ac90,a)
   box(X,3.36,Z,1.16,.29,5.05,slate,a)
  }
 }
 for(let i=0;i<4200;i++){
  let x=-875+rand()*1090,z=-106+rand()*778
  if(regionAt(x,z)<0||Math.abs(x)<154&&z<163||plan.path(x,z))continue
  if(plan.wet(x,z)){
   if(i%5===0){
    meshZone(x,z)
    for(let j=0;j<9;j++){
     let X=x+rand()*4,Z=z+rand()*3
     if(!plan.wet(X,Z))continue
     lotus(X,Z,.3+rand()*.26,j===4)
    }
   }
   continue
  }
  if(places.some(p=>Math.hypot(p.x-x,p.z-z)<(p.type==='cross'||p.type==='imperial'?39:p.type==='lotus'?53:23)))continue
  meshZone(x,z)
  tree(x,z,4+rand()*11,true)
  if(!plan.wet(x+2,z-2)&&rand()>.43)tree(x+2,z-2,1.6+rand()*4,true)
  if(plan.wet(x+3,z+3))stone(x,-.17,z,2.36,1.15,1.83,0x938374)
 }
 meshZone()
}
