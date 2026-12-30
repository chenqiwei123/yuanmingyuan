// 观水法. Five surviving reliefs and two stone towers are visible in both eras.
// The surrounding screen, throne, shade and western gates follow the engraving.
// The carved weapons are interpretive groups, not casts of the originals.
export function viewingCourt({local,box,cyl,beam,ball,block,platform,stair,pillar,vase,arch,rosette,common,ancient,layer}){
 const {sin,cos,PI}=Math
 const pale=0xefe5ce,grey=0xb8ab93,ash=0x887e6a,stone=0xd5c7ae,gold=0xb98137,bronze=0x6c6852
 function trophy(j){
  for(let s of [-1,1]){
   // crossed pikes and draped pennants
   beam(-s*.47,1.69,.66,s*.81,4.92,.66,.043,grey)
   ball(s*.84,4.99,.665,.078,.218,.061,pale,0,0,-s*.378)
   for(let i=0;i<9;i++){
    const t=i/8
    box(s*(.68-.61*t),4.56-.4*t+.08*sin(t*6),.694,.116,.638-.224*t,.12,i%3===0?stone:grey,0,0,-.27*s)
    ball(s*(.21+.525*sin(PI*t)),2.14+.884*t,.676,.109,.188,.089,stone,0,0,s*(t-.5)*2.5)
   }
   beam(s*.27,3.27,.75,s*.8,2.21,.74,.079,ash,.53)
  }
  if(j===0){
   ball(0,3.25,.785,.61,.82,.233,stone)
   ball(0,3.25,.873,.554,.741,.189,grey)
   rosette(0,3.28,1.077,.331)
   ball(0,4.02,.82,.389,.317,.207,pale)
   box(0,4,.988,.864,.074,.193,grey)
  }else{
   ball(0,3.29,.758,.373,.635,.2,stone)
   for(let i=-2;i<=2;i++)box(0,3.31+i*.172,.925,.694-.041*Math.abs(i),.077,.117,pale)
   for(let s of [-1,1])ball(s*.431,3.55,.758,.211,.292,.162,pale,0,0,s*.51)
  }
 }
 for(let j=-2;j<=2;j++)local(j*3.46,41-j*j*.35,PI+.2*j,()=>{
  layer(common)
  box(0,.64,0,3.6,1.26,1.42,grey)
  box(0,3.38,.412,2.49,4.24,.22,stone)
  box(0,3.38,.501,2.194,4.01,.109,grey)
  trophy(j)
  layer(ancient)
  box(0,3.55,-.086,3.52,5.4,.73,pale)
  pillar(-1.73,.45,1,5.5,.2)
  if(j===-2)pillar(1.73,.45,1,5.5,.2)
  for(const y of [1.29,5.566,6.174,6.41])box(0,y,0,3.71,.17,1.32,stone)
  for(let i=-5;i<=5;i++)box(.307*i,5.979,.538,.16,.284,.22,grey)
  vase(0,6.53,0,.65)
 })
 layer(common)
 block(0,40,18,3)
 for(const s of [-1,1]){
  local(9.75*s,37.96,0,()=>{
   layer(common)
   block(0,0,1.34,1.34,5.31)
   box(0,.61,0,1.411,1.22,1.411,grey)
   box(0,2.78,0,.954,3.36,.954,stone)
   for(let j=0;j<4;j++)local(0,0,j*PI/2,()=>{
    box(0,2.74,.49,.664,2.52,.062,grey)
    for(let i=-1;i<=1;i++)rosette(0,2.774+i*.765,.548,.248)
   })
   for(const [y,w] of [[.15,1.61],[.986,1.493],[1.226,1.614],[1.416,1.231],[4.194,1.145],[4.367,1.283],[4.55,1.462],[4.721,1.015]])box(0,y,0,w,.168,w,pale)
   vase(0,4.793,0,.72)
  })
  layer(ancient)
  local(14*s,36.31,s*.411,()=>{
   for(const k of [-1,1]){
    block(k*1.586,0,.966,1.09,4.51)
    box(k*1.586,2,0,.83,4,1,grey)
    for(let m of [-1,1])pillar(k*(1.6+m*.314),-.48,0,4,.144)
    vase(k*1.6,4.194,0,.747)
   }
   box(0,4,0,4.396,.372,1.33,pale)
   arch(0,4.13,0,1.35,.24,stone)
   for(let i=-4;i<=4;i++)box(i*.277,4.203+Math.sqrt(1.83-(i*.277)**2)*.47,0,.28,Math.sqrt(1.83-(i*.277)**2)*.92,.412,grey)
   rosette(0,4.697,-.223,.407)
   box(0,.38,0,2.35,.76,1,stone);platform(0,0,2.35,1,.76)
   for(const a of [0,PI])local(0,0,a,()=>stair(0,.676,.76,2.04,4,.364))
  })
 }
 layer(ancient)
 // The audience seat faces north, leaving the visitor's path in front open.
 local(0,37.37,PI,()=>{
  for(let i=0;i<3;i++){
   const w=5.98-i*.572,d=3.46-i*.418
   box(0,.091+i*.179,0,w,.185,d,i===1?grey:pale);platform(0,0,w,d,.183+i*.179)
  }
  block(0,-.31,1.64,.93,2.56)
  for(const s of [-1,1]){
   for(const k of [-1,1])cyl(.613*s,.872,-.263+.327*k,.091,.685,gold,.74,16)
   box(.665*s,1.478,-.241,.128,.154,.873,gold)
   cyl(.653*s,1.299,.119,.047,.374,bronze)
   // Crane-shaped canopy supports.
   const X=s*1.63
   block(X,.788,.424,.453,2.76)
   cyl(X,.642,.789,.229,.209,bronze,.749,20)
   for(const k of [-1,1])beam(X+.051*k,.707,.79,X+.059*k,1.521,.79,.021,bronze)
   ball(X,1.547,.79,.169,.205,.349,bronze)
   for(let j=0;j<12;j++){
    const point=u=>[X-s*.104*u,1.605+1.04*u,.73-.207*cos(6*u)]
    beam(...point(j/12),...point((j+1)/12),.053,bronze)
   }
   ball(X-.113*s,2.662,.542,.117,.079,.094,bronze)
   beam(X-.113*s,2.66,.54,X-.281*s,2.61,.53,.045,gold,.15)
  }
  box(0,1.087,-.242,1.51,.177,.932,gold)
  box(0,1.202,-.219,1.29,.092,.811,0xaf6231)
  box(0,1.588,-.673,1.36,1.311,.143,gold)
  box(0,1.648,-.589,1.17,1.014,.051,0xb63923)
  rosette(0,1.72,-.543,.346)
  beam(-1.404,2.619,.532,1.404,2.619,.532,.036,gold)
  for(let j=-19;j<=19;j++){
   const x=j*.071
   box(x,2.629,-.112,.072,.045,1.419,j%3===0?0xe4b449:0xf0c666,0,.029)
   beam(x,2.613,.551,x,2.496,.551,.008,gold)
   ball(x,2.453,.551,.026,.059,.028,[0x718f88,0xbc5b38,0xe3cb86][(j+21)%3])
  }
 })
}
