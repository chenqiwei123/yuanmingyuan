import * as T from 'three'
const {sin,cos,PI}=Math
export function craft({stamp,local,box,cyl,ball,beam,block,ao,bed,reed,flower,frieze,hang,hip,sign}){
 const gold=0xd7a044,red=0x8f3220,pale=0xe9d5b3,dark=0x493525,green=0x1f5855,bronze=0x725039
 const cache={},carving=new T.MeshStandardMaterial({roughness:.54,metalness:.17,side:T.DoubleSide})
 function turned(name,profile,x,y,z,s,c,flutes=0){
  if(!cache[name]){
   let g=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),flutes?64:28)
   if(flutes){
    let pos=g.attributes.position
    for(let j=0;j<pos.count;j++){
     let r=1+flutes*cos(16*Math.atan2(pos.getX(j),pos.getZ(j)))
     pos.setXYZ(j,pos.getX(j)*r,pos.getY(j),pos.getZ(j)*r)
    }
    g.computeVertexNormals()
   }
   cache[name]=g
  }
  stamp(cache[name],x,y,z,s,s,s,c,0,0,0,carving)
 }
 function guard(x,z,s=1){
  local(x,z,0,()=>{
   block(0,0,.79*s,.79*s,1.9*s);ao(0,0,2.16*s,2.16*s)
   turned('lamp',[[.52,0],[.52,.11],[.45,.16],[.42,.21],[.43,.27],[.295,.35],[.19,.42],[.15,.51],[.137,.83],[.19,.89],[.19,.96],[.33,1],[.41,1.12],[.41,1.18],[0,1.18]],0,0,0,s,0xbaae96,.036)
   for(let i=0;i<4;i++)local(0,0,PI/2*i,()=>{
    box(.248*s,1.4*s,.248*s,.073*s,.47*s,.073*s,0x987f60)
    box(0,1.404*s,.249*s,.459*s,.43*s,.032*s,0xffd590)
    for(let k of [-1,1]){
     box(k*.116*s,1.41*s,.273*s,.023*s,.421*s,.028*s,dark)
     box(0,(1.41+.109*k)*s,.273*s,.438*s,.02*s,.024*s,dark)
    }
   })
   box(0,1.665*s,0,.881*s,.118*s,.881*s,pale)
   turned('cap',[[.61,1.69],[.59,1.77],[.35,1.82],[.162,1.966],[.091,2.01],[.137,2.06],[.127,2.1],[0,2.21]],0,0,0,s,0x72786d,.051)
  })
 }
 function ceramics(x,z,kind,scale=1,y=0){
  local(x,z,0,()=>{
   block(0,0,.95*scale,.95*scale,y+1.21*scale);ao(0,0,2*scale,2*scale,y+.036)
   turned('bowl',[[0,0],[.37,0],[.37,.085],[.322,.107],[.347,.169],[.459,.253],[.517,.49],[.482,.592],[.56,.61],[.56,.694],[.47,.7],[.44,.61]],0,0,0,scale,kind===2?0x366c60:0x285266,.015)
   for(const [h,r] of [[.122,.35],[.293,.487],[.551,.515],[.677,.57]])cyl(0,h*scale,0,r*scale,.022*scale,gold,1,32)
   cyl(0,.628*scale,0,.465*scale,.042,0x362f24,1,28)
   for(let i=0;i<5;i++){
    const a=i*2.4,b=i*.09*scale
    flower(b*cos(a),.64*scale,b*sin(a),scale*(1-i*.062),kind,a)
   }
  },y)
 }
 function burner(x,z){
  local(x,z,0,()=>{
   block(0,0,1.28,1.28,2.16);ao(0,0,3.2,3.2)
   cyl(0,.134,0,1.08,.268,pale,1,8)
   for(let i=0;i<3;i++)local(0,0,i*PI*2/3,()=>{
    beam(0,.28,.58,0,.82,.39,.089,bronze,1.65);ball(0,.3,.58,.13,.076,.16,bronze)
   })
   turned('censer',[[.26,.61],[.54,.69],[.77,.884],[.811,1.148],[.7,1.337],[.86,1.36],[.87,1.43],[.75,1.47],[.67,1.58],[.42,1.71],[.26,1.82],[.12,1.89],[0,1.89]],0,0,0,1,0x87613a,.026)
   for(let i=0;i<16;i++)local(0,0,i*PI/8,()=>{
    ball(0,1.11,.804,.104,.139,.051,0xc19152)
    ball(0,1.61,.624,.052,.084,.051,dark)
   })
   for(let k of [-1,1]){
    beam(k*.71,1.12,0,k*.981,1.63,0,.066,bronze)
    beam(k*.981,1.63,0,k*.87,1.867,0,.066,bronze)
    beam(k*.87,1.867,0,k*.66,1.867,0,.066,gold)
   }
   ball(0,2,0,.144,.224,.144,gold)
  })
 }
 function furniture(x,z,a){
  local(x,z,a,()=>{
   ao(0,0,3.4,3.3);block(0,0,1.29,1.29,.93)
   turned('desk',[[.54,0],[.56,.085],[.371,.149],[.31,.236],[.19,.35],[.23,.558],[.41,.7],[.74,.72],[.74,.815],[0,.815]],0,0,0,1,0xbbb39e,.024)
   for(let i=0;i<4;i++)local(0,0,PI/2*i,()=>{
    block(0,1.27,.44,.44,.51)
    turned('seat',[[.24,0],[.29,.05],[.241,.1],[.312,.27],[.249,.44],[.283,.475],[.28,.54],[0,.54]],0,0,1.27,1,0xb7ab8f,.034)
    turned('cup',[[.03,0],[.053,.025],[.075,.111],[.062,.116],[.047,.046],[0,.039]],0,.815,.43,1,0xece5cb)
    cyl(0,.894,.43,.056,.009,0x723816,1,20)
   })
   turned('kettle',[[.069,0],[.158,.076],[.181,.167],[.133,.246],[.148,.261],[.061,.301],[0,.301]],0,.815,0,1,0x255566)
   ball(0,1.139,0,.041,.038,.041,gold)
   beam(.117,.95,0,.27,1.081,0,.067,green,.56)
   for(let i=0;i<9;i++)beam(-.146-.114*sin(i*PI/9),.97+.113*cos(i*PI/9),0,-.146-.114*sin((i+1)*PI/9),.97+.113*cos((i+1)*PI/9),0,.018,green)
  })
 }
 function screen(x,z,a){
  local(x,z,a,()=>{
   block(0,0,4.48,.51,3.5);box(0,1.43,0,4.5,2.84,.41,0xd8cdb6)
   box(0,.196,0,4.88,.408,.66,0x847d6e);box(0,2.772,0,4.71,.31,.629,red)
   hip(5.21,1.56,2.988,.827,0x374843,.72)
   for(let k of [-1,1])local(0,0,k<0?PI:0,()=>{
    frieze(0,2.775,.32,4.44,.29)
    box(0,1.54,.221,3.88,1.79,.071,0x796044)
    box(0,1.54,.269,3.71,1.66,.055,0x274d49)
    for(let i=-2;i<=2;i++)for(let j=0;j<8;j++){
     let t=PI*j/4
     box(i*.72+.319*cos(t),1.54+.319*sin(t),.339,.284,.038,.069,0xdeb76f,0,0,t+PI/2)
     ball(i*.72+.162*cos(t),1.54+.162*sin(t),.341,.108,.044,.034,pale,0,0,t)
    }
   })
  })
 }
 const themes=['朱门铜钉','殿前铜炉','院中茶席','临湖石灯','杏下花钵','曲翼花窗','花木影壁','庭中茶席','叠石花丛','书斋影壁','桃林石灯','楼前茶席','四院格扇','村舍茶席','叠石石灯','三台花钵','岛上石灯','月下茶席','山石影壁','荷塘石灯','刻纹影壁','湖石与芍药','茶席与盆花','朱门铜钉','叠石与花钵','朱门铜钉','岛亭石灯','寺前香炉','院中茶席','双岛石灯','枫林花钵','临水盆栽']
 function courtDetail(p,index){
  const {type,x,z}=p
  const position=({gate:[6,8.3],imperial:[6,9],court:[6.3,9],temple:[6,9],rocks:[4.38,6.4],wind:[4,15.45],cross:[4.92,16.21],island:[4.3,6.88],isles:[4.6,8.3],fairy:[4.57,15.21]})[type]||[5.37,8.2]
  let [u,v]=position
  const kind=index%3
  for(let s of [-1,1]){
   if(type==='fairy'){
    for(let j=-1;j<=1;j++)ceramics(s*u+j*18,v-Math.abs(j)*4,kind,.94,.67)
    continue
   }
   if([0,3,10,14,16,19,23,25,26,29].includes(index))guard(s*u,v,.83+.11*kind)
   else ceramics(s*u,v,kind,.99)
   if(!['cross','wind'].includes(type))bed(s*(u+1.39),v+.57,kind,6,.786)
  }
  if(index===1||index===27)burner(-3.92,v+1.46)
  if([2,7,11,13,17,22,28].includes(index))furniture(-u-3.12,v-3.05,.56)
  if([6,9,18,20].includes(index))screen(-u-4,v-.69,.54)
  return themes[index]
 }
 // Individually recognizable silhouettes around the water clock.
 function zodiac(i){
  const metal=0x513929,rim=0x86633e,black=0x281e16
  for(let side=0;side<4;side++)local(0,0,side*PI/2,()=>{
   box(0,.747,.602,.964,.862,.078,0xa79e90)
   box(0,.747,.645,.874,.785,.028,0xd6cbb8)
   if(side!==0)for(let j=0;j<8;j++){
    const a=j*PI*.25
    ball(.191*cos(a),.745+.191*sin(a),.667,.193,.059,.067,0xe4d9c5,0,0,a)
   }
   for(let k of [-1,1])box(.476*k,.756,.666,.053,.906,.053,pale)
  })
  for(let y of [.18,1.287])box(0,y,0,1.29,.11,1.35,pale)
  turned('bust',[[.47,1.38],[.452,1.51],[.365,1.64],[.41,1.75],[.42,1.86],[.33,1.96],[.23,2.11]],0,0,0,1,0x413d33,.043)
  for(let s of [-1,1]){
   ball(s*.246,1.872,.156,.139,.249,.131,0x494234,0,0,s*.42)
   beam(.25*s,1.842,.272,.109*s,1.656,.345,.103,0x483e31)
   ball(.089*s,1.673,.36,.103,.077,.073,metal)
   beam(.224*s,1.98,.22,0,1.754,.427,.027,rim)
  }
  let horse=i===6,boar=i===11,dragon=i===4,rabbit=i===3,chicken=i===9,snake=i===5
  ball(0,2.25,0,.317,horse?.444:.336,.31,metal)
  let w=boar?.211:snake?.225:chicken?.104:.171
  ball(0,2.188,.237,w,.163,horse?.269:.212,metal)
  ball(0,2.201,.424,w*.89,.086,.06,boar?rim:black)
  for(let s of [-1,1]){
   ball(s*.168,2.313,.251,.083,.068,.065,rim)
   ball(s*.168,2.316,.295,.041,.043,.037,black)
   ball(s*.065,2.226,.46,.027,.026,.017,black)
   if(!snake&&!chicken){
    let long=rabbit?.324:horse?.153:i===10?.226:.11
    let round=i===0||i===8
    const y=i===10?2.267:round?2.461:2.496
    const x=round||i===10?.295:.19
    ball(s*x,y,0,round?.146:.099,long,.081,metal,0,0,-s*.367)
    ball(s*x,y,.049,round?.094:.058,long*.78,.046,rim,0,0,-s*.367)
   }
   if(i===1||dragon||i===7){
    beam(s*.172,2.49,0,s*.427,2.64,-.065,.091,rim,.77)
    beam(s*.427,2.64,-.065,s*.41,2.843,-.156,.071,rim,.18)
    if(dragon)beam(s*.33,2.593,-.041,s*.247,2.85,-.093,.044,rim,.28)
    if(i===7)beam(s*.426,2.64,-.065,s*.438,2.407,-.16,.067,rim,.61)
   }
   if(i===0||i===2||dragon)for(let j=0;j<3;j++)beam(.104*s,2.19,.34,s*(.383+j*.021),2.12+j*.082,.36,.012,rim,.34)
   if(i===2)for(let j=0;j<3;j++)ball(s*.197,2.353+j*.065,.19,.114,.024,.042,black,0,0,s*.62)
   if(boar)beam(s*.134,2.122,.325,s*.196,2.236,.44,.043,pale,.16)
   if(snake)ball(s*.25,2.239,-.125,.161,.301,.094,0x453d34,0,0,s*.16)
  }
  if(chicken){
   for(let j=-2;j<=2;j++)ball(0,2.58-j*j*.026,j*.086,.064,.167,.074,0x90462a)
   beam(0,2.242,.26,0,2.193,.49,.122,rim,.06)
  }
  if(horse)for(let j=0;j<6;j++)ball(0,2.6-j*.084,-.06-j*.052,.083,.143,.108,black)
 }
 // 守门铜狮 / 石狮：须弥座、蹲踞身躯、鬃毛卷涡与爪下绣球。纯视觉小品，不写碰撞体。
 function lion(x,z,s=1,gilded=false,y=0){
  const body=gilded?0xc79a45:0xd9d2c2, trimC=gilded?0x8a6420:0x9a9384, dark=0x33291d
  local(x,z,0,()=>{
   ao(0,0,1.9*s,1.9*s,.02)
   box(0,.1*s,0,1.24*s,.2*s,1.24*s,trimC)
   box(0,.27*s,0,1.06*s,.16*s,1.06*s,body)
   box(0,.43*s,0,.9*s,.16*s,.9*s,trimC)
   ball(0,.78*s,-.14*s,.43*s,.42*s,.52*s,body)
   ball(0,1.06*s,.07*s,.34*s,.47*s,.33*s,body)
   ball(0,1.27*s,.13*s,.39*s,.39*s,.33*s,trimC)
   for(let i=0;i<13;i++){
    const a=i*PI*2/13
    ball(cos(a)*.3*s,(1.4+sin(a)*.3)*s,.12*s,.1*s,.1*s,.09*s,trimC)
   }
   ball(0,1.44*s,.22*s,.31*s,.31*s,.27*s,trimC)
   ball(0,1.43*s,.28*s,.27*s,.27*s,.25*s,body)
   ball(0,1.35*s,.49*s,.19*s,.13*s,.14*s,body)
   box(0,1.3*s,.585*s,.17*s,.05*s,.05*s,dark)
   ball(0,1.41*s,.6*s,.055*s,.042*s,.04*s,dark)
   for(const k of [-1,1]){
    ball(k*.21*s,1.66*s,.2*s,.06*s,.075*s,.05*s,trimC)
    ball(k*.12*s,1.5*s,.49*s,.04*s,.034*s,.03*s,trimC)
    ball(k*.115*s,1.47*s,.5*s,.03*s,.03*s,.026*s,dark)
    box(k*.17*s,.74*s,.31*s,.14*s,.52*s,.16*s,body)
    ball(k*.17*s,.47*s,.38*s,.17*s,.1*s,.21*s,trimC)
   }
   beam(0,.95*s,-.5*s,.05*s,1.12*s,-.62*s,.07*s,trimC)
   if(gilded)ball(.23*s,.52*s,.44*s,.17*s,.17*s,.17*s,trimC)
   else ball(-.22*s,.53*s,.44*s,.14*s,.1*s,.17*s,body)
  },y)
 }
 // 门海：殿前储水防火的大铜缸 / 陶缸，宽口鼓腹、铺首耳与水面。
 function vat(x,z,s=1,y=0){
  const bronze=0x6f5740, rim=0x9a7a48, water=0x27413e
  local(x,z,0,()=>{
   ao(0,0,1.8*s,1.8*s,.02)
   box(0,.1*s,0,1.02*s,.2*s,1.02*s,0x8f887a)
   turned('menhai',[[.4,0],[.49,.08],[.6,.22],[.7,.46],[.73,.63],[.69,.73],[.78,.77],[.78,.85],[.67,.88]],0,.18*s,0,s,bronze,.05)
   cyl(0,.99*s,0,.63*s,.03*s,water,1,32)
   cyl(0,1.045*s,0,.7*s,.07*s,rim,1,32)
   for(const k of [-1,1]){
    beam(k*.68*s,.78*s,0,k*.88*s,.86*s,0,.05*s,rim)
    ball(k*.7*s,.6*s,.02*s,.09*s,.12*s,.06*s,rim)
   }
  },y)
 }
 return {guard,ceramics,burner,screen,courtDetail,zodiac,lion,vat}
}
