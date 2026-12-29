import * as T from 'three'
const {sin,cos,PI}=Math,TAU=2*PI
const limestone=new T.MeshStandardMaterial({vertexColors:true,roughness:.824,side:T.DoubleSide})
const cast=new T.MeshStandardMaterial({vertexColors:true,metalness:.49,roughness:.429,side:T.DoubleSide})
// Curved sections run from the nape to the water outlet. Colour and relief
// share the local coordinates, so the patina follows each casting.
export function effigy(stamp,id){
 const p=[],idx=[],col=[],v=(...a)=>new T.Vector3(...a)
 const bronze=0x99704a,dark=0x49352b,highlight=0xbe9361,black=0x211b18
 const attire=0xd4c8b3,fold=0xf4ebd8
 function finish(material){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(col,3))
  geo.setIndex(idx);geo.computeVertexNormals()
  stamp(geo,0,0,0,1,1,1,0xffffff,0,0,0,material)
  p.length=idx.length=col.length=0
 }
 function grid(n,m,tone,fn,wear=0){
  const base=p.length/3
  const tint=new T.Color(tone),oxide=new T.Color(0x527268)
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
   const a=i/n,b=j/m,q=fn(a,b)
   p.push(q.x,q.y,q.z)
   const grain=sin(q.x*64+cos(q.z*78))*cos(q.y*45+sin(q.x*44))+.39*sin(q.y*181+q.z*123)
   col.push(...tint.clone().lerp(oxide,wear*Math.max(0,grain)).multiplyScalar(.94+.089*grain).toArray())
   const k=base+j*(n+1)+i
   if(i*j)idx.push(k-n-2,k-n-1,k,k-n-2,k,k-1)
  }
 }
 function ell(x,y,z,w,h,d,tone,r=0){
  grid(20,12,tone,(a,b)=>{
   const t=TAU*a,f=PI*(b-.5),X=w*cos(f)*sin(t),Y=h*sin(f)
   return v(x+X*cos(r)-Y*sin(r),y+Y*cos(r)+X*sin(r),z+d*cos(t)*cos(f))
  },.15)
 }
 function line(path,size,tone,n=12,sides=6){
  const curve=new T.CatmullRomCurve3(path.map(q=>v(...q)))
  const {normals,binormals}=curve.computeFrenetFrames(n,false)
  grid(sides,n,tone,(a,b)=>{
   const j=Math.round(b*n),r=typeof size==='function'?size(b):size
   return curve.getPointAt(b).addScaledVector(normals[j],r*sin(TAU*a)).addScaledVector(binormals[j],r*cos(TAU*a))
  },.12)
 }
 function profile(rows,tone,pleat=0){
  const section=new T.CatmullRomCurve3(rows.map(q=>v(...q)))
  grid(64,32,tone,(a,b)=>{
   const q=section.getPoint(b),t=a*TAU
   const fl=pleat*(cos(11*t+4*b)*.65+sin(22*t-7*b)*.32+sin(31*t+b)*.15)
   return v((q.x+fl)*sin(t),q.y,(q.z+fl)*cos(t))
  },.35)
 }
 // Seated figure in a crossed robe, with raised knees, draped sleeves and fingers.
 profile([[.43,1.39,.38],[.409,1.457,.356],[.293,1.569,.319],[.238,1.742,.236],[.321,1.941,.213],[.2,2.024,.174],[.138,2.081,.139]],attire,.024)
 for(let k of [-1,1]){
  ell(.251*k,1.551,.177,.196,.154,.207,attire)
  for(let j=0;j<4;j++){
   line([[.407*k,1.57,.228],[.322*k,1.514+j*.026,.38],[.15*k,1.46+j*.038,.371]],.008,fold)
  }
  line([[.199*k,1.944,-.011],[.339*k,1.891,.043],[.382*k,1.727,.124],[.254*k,1.667,.298],[.139*k,1.695,.358]],t=>.109+.029*sin(PI*t)+t*.018,attire,28,18)
  for(let j=0;j<4;j++)line([[.29*k,1.991-j*.021,.068],[.406*k,1.831-j*.023,.221],[.303*k,1.777-j*.049,.412],[.173*k,1.764-j*.038,.476]],.0075,fold)
  ell(.129*k,1.702,.376,.074,.148,.143,fold,.12*k)
  ell(.093*k,1.696,.402,.079,.095,.089,0xb4a78e)
  for(let j=0;j<4;j++)line([[.104*k,1.662+j*.023,.443],[.068*k,1.657+j*.023,.473],[.006*k,1.661+j*.023,.465]],.0146,attire,8)
  line([[.126*k,2.048,.096],[.122*k,1.966,.21],[0,1.827,.251],[-.097*k,1.755,.237]],.023,fold)
 }
 // The surviving heads are copper. Their seated bodies were carved stone.
 finish(limestone)
 profile([[.16,1.977,.136],[.166,2.047,.161],[.186,2.16,.178],[.163,2.274,.131]],bronze)
 const rat=id===0,ox=id===1,tiger=id===2,hare=id===3,dragon=id===4,snake=id===5,horse=id===6,
       ram=id===7,monkey=id===8,cock=id===9,dog=id===10,pig=id===11
 const W=[.183,.249,.257,.177,.231,.191,.166,.183,.2,.153,.187,.201][id]
 const H=[.204,.247,.231,.231,.203,.139,.269,.238,.211,.19,.211,.218][id]
 const nose=[.045,.148,.118,.068,.125,.106,.094,.085,.114,.026,.077,.12][id]
 const start=horse?2.376:2.28
 const profileZ=new T.CatmullRomCurve3([
  v(.004,start,-.237),v(.74*W,start,-.187),v(W,start+.007,-.048),
  v(W*.937,start+.015,.096),v(.824*W,start-.01,.19),
  v((monkey?.87:.63)*W,2.252,.297),v(nose*1.05,2.211,.383),v(nose,2.206,.449),v(.035,2.188,.476)
 ])
 const heights=[.013,.743,.978,1,.846,.567,.49,.383,.126]
 grid(72,48,bronze,(u,t)=>{
  const q=profileZ.getPoint(t),a=TAU*u,y=t*8,j=Math.min(7,Math.floor(y))
  const h=H*T.MathUtils.lerp(heights[j],heights[j+1],y-j)
  const ridge=.00123*cos(58*a+3*sin(5*a+t*2))*sin(PI*t)
  return v((q.x+ridge)*sin(a),q.y+(h+ridge)*cos(a),q.z)
 },.27)
 ell(0,2.188,.479,.036,.025,.006,black)
 for(const k of [-1,1]){
  const x=k*W*(monkey?.782:.734),y=start+.053,z=monkey?.216:.181
  ell(x,y,z,.046,.034,.038,dark)
  ell(x,y,z+.013,.037,.023,.034,black)
  for(let s of [-1,1])line([[x-k*.035,y-.003,z+.035],[x,y+s*.026,z+.04],[x+k*.048,y+.011,z-.018]],.0087,highlight)
  line([[x-k*.039,y+.031,z+.017],[x,y+.046,z-.011],[x+k*.034,y+.035,z-.078]],t=>.003+.024*sin(PI*t),bronze)
  if(!cock){
   ell(k*nose*.48,2.239,.456,.017,.015,.012,dark)
   line([[.011*k,2.185,.474],[k*nose*.936,2.179,.443],[k*nose,2.178,.38]],.005,dark)
  }
  if(!snake&&!cock){
   const length=hare?.407:dog?.206:horse?.183:rat?.148:.113
   const width=rat?.092:ox?.123:dog?.081:.058
   for(let inner=0;inner<2;inner++)grid(20,15,inner?dark:bronze,(a,b)=>{
    const t=TAU*a,round=sin(b*PI)**.69
    const A=cos(t)*width*round*(inner?.72:1)
    return v(k*(W*.565+b*(ox?.228:dog?.119:.087)+A),start+H*.69+(dog?-1:1)*length*b-.28*A,
     -.033+.031*sin(t)*round+.043*b+(inner?.015:0))
   },.129)
  }
  if(ox||dragon||ram){
   const path=ram?[[.123,2.409,0],[.26,2.521,-.047],[.343,2.334,-.139],[.286,2.211,.01],[.255,2.279,.108]]:
    [[.13,2.416,-.037],[.283,2.524,-.012],[.362,2.612,-.087],[.39,2.732,-.129]]
   line(path.map(([a,b,c])=>[k*a,b,c]),t=>(.082-.079*t)*(1+.064*sin(76*t)),highlight,52,12)
   if(dragon)line([[.286*k,2.532,-.022],[.234*k,2.663,.019],[.248*k,2.754,.042]],t=>.039*(1-t),bronze)
  }
  if(rat||tiger||dragon)for(let j=0;j<5;j++)line([[.05*k,2.204,.412],[.176*k,2.162+j*.014,.438],[k*(dragon?.456:.284),2.079+j*.05,.432-j*.019]],t=>(dragon?.011:.004)*(1-t*.92),highlight)
  if(tiger||dragon||monkey)for(let j=0;j<9;j++)line([[.117*k,2.455-j*.034,.103],[.211*k,2.42-j*.029,.027],[k*(.242+.02*sin(j)),2.355-j*.026,-.094]],t=>.022*(1-.87*t),j%2?dark:bronze)
  if(pig)line([[.094*k,2.14,.356],[.157*k,2.167,.408],[.154*k,2.254,.439]],t=>.031*(1-t),highlight)
  if(horse)for(let j=0;j<23;j++){
   const a=j*.008
   line([[k*.018,2.6,.058-a],[k*(.096+.018*sin(j)),2.673-a*.34,-.007-a],[k*.129,2.534-a,-.203],[k*.075,2.337-a,-.251]],t=>.012*sin(t*PI)+.003,j%3?bronze:highlight)
  }
 }
 if(cock){
  for(let i=-3;i<=3;i++)ell(0,2.488-i*i*.009,i*.061,.031,.123,.052,bronze)
  for(let s of [-1,1])ell(.04*s,2.128,.244,.052,.109,.046,bronze)
 }
 finish(cast)
}
