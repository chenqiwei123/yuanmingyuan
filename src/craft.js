import {effigy} from './bronze.js'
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
 const themes=['朱门铜钉','殿前铜炉','院中茶席','临湖石灯','杏下花钵','曲翼花窗','花木影壁','庭中茶席','叠石花丛','书斋影壁','桃林石灯','楼前茶席','四天井与稻田','村舍茶席','叠石石灯','三台花钵','岛上石灯','月下茶席','山石影壁','九孔石桥与荷塘','刻纹影壁','湖石与芍药','茶席与盆花','朱门铜钉','叠石与花钵','朱门铜钉','岛亭石灯','寺前香炉','院中茶席','双岛石灯','枫林花钵','临水盆栽']
 function courtDetail(p,index){
  const {type,x,z}=p
  const position=({gate:[6,8.3],imperial:[6,9],court:[6.3,9],temple:[6,9],rocks:[4.38,6.4],wind:[4,15.45],cross:[4.92,18.32],island:[4.3,6.88],isles:[4.6,8.3],fairy:[4.57,15.21]})[type]||[5.37,8.2]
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
  effigy(stamp,i)
 }
 return {guard,ceramics,burner,screen,courtDetail,zodiac}
}
