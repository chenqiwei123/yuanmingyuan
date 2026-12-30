module.exports=async({p,fs})=>{
 await p.setViewportSize({width:768,height:432})
 fs.mkdirSync('qa/v5',{recursive:true})
 const audit=[]
 for(let i=0;i<38;i++){
  const {jpg,...row}=await p.evaluate(i=>{
   const w=testWorld
   if(i<6)w.setPos(i);else w.visit(i-6)
   w.walk(0)
   const site=i<6?w.stops[i]:w.places[i-6]
   const {x,z}=i<6?{x:site.pos[0],z:site.pos[1]}:site
   const v=[
    [-91,4.8,28,-91,7,-11,54],[-85,18,-25,-91,1,-55,49],
    [-36,4,-12,3,5,-15,55],[87,4,7,87,5,-23,54],
    [87,3.1,-1.2,87,3.1,18.2,56],[6,8,50,-38,8.5,97,41]
   ][i]||[x+4,3.56,z+(site.type==='fairy'?33:site.type==='cross'||site.type==='wind'?26:20),x,3.55,z,58]
   if(site.name==='九洲清晏')w.view(-554,33,383,-571,2,345,51)
   else if(site.name==='狮子林')w.view(139,4.6,70,148,2.86,55,66)
   else if(site.type==='cross'||site.type==='wind')w.view(x+9,46,z+31,x,1,z-6,53)
   else if(site.type==='lotus')w.view(-448,3.71,365,-453,2.52,332,57)
   else w.view(...v)
   let triangles=0,plants=0,meshes=0,seen=new Set()
   w.scene.traverseVisible(o=>{
    if(!o.isInstancedMesh)return
    const m=o.instanceMatrix.array,g=o.geometry
    for(let j=0;j<o.count;j++){
     if(Math.hypot(m[j*16+12]-x,m[j*16+14]-z)>24)continue
     triangles+=(g.index?.count||g.attributes.position.count)/3;meshes++
     if(g.name&&!['卷叶花饰','石窗套','筒瓦与瓦当','瓶形栏杆'].includes(g.name)){plants++;seen.add(g.name)}
    }
   })
   const canvas=w.renderer.domElement
   return {name:site.name,features:w.world.furnishings[i],type:site.type||site.name,blocked:w.state.blocked,region:w.state.region,
     boat:w.state.boating,triangles,meshes,plants,flora:[...seen],jpg:canvas.toDataURL('image/jpeg',.91).split(',')[1]}
  },i)
  const id=String(i+1).padStart(2,'0')
  fs.writeFileSync('qa/v5/scene'+id+'.jpg',Buffer.from(jpg,'base64'))
  audit.push({...row,id})
  console.log(id,row.name,row.features,row.triangles,row.plants,row.blocked)
 }
 fs.writeFileSync('qa/v5/sites.json',JSON.stringify(audit,null,2))
 let md='# 三园近景检查记录\n\n从离线版取图。点击景点查看实机画面。按各景点标记周围 24 个游戏单位，统计盛景可见图层中实例化的构件和三角面。邻景可能重复计入。统计只用于排查漏建、空场和传送受阻。图中构件可跨景点复用，数量不代表历史复原等级。\n\n|景点|近景细节|植物和山石|构件数|三角面|落点|\n|---|---|---|---:|---:|---|\n'
 for(const row of audit)md+='|['+row.name+'](scene'+row.id+'.jpg)|'+row.features+'|'+row.flora.join('、')+'|'+row.meshes+'|'+row.triangles+'|'+(row.blocked?'受阻':row.boat?'乘舟':'步行')+'|\n'
 fs.writeFileSync('qa/v5/逐景检查.md',md)
 for(let page=0;page<2;page++){
  let images=audit.slice(page*20,page*20+20).map(r=>[r.id+'   '+r.name,fs.readFileSync('qa/v5/scene'+r.id+'.jpg').toString('base64')])
  const jpg=await p.evaluate(async images=>{
   const c=document.createElement('canvas')
   c.width=1400;c.height=1170
   const ctx=c.getContext('2d')
   ctx.fillStyle='#0e2526';ctx.fillRect(0,0,c.width,c.height)
   ctx.font='18px Microsoft YaHei';ctx.fillStyle='#fae4b9'
   for(let [i,[title,b]] of images.entries()){
    const im=new Image();im.src='data:image/jpeg;base64,'+b;await im.decode()
    let x=(i%4)*350,y=Math.floor(i/4)*234
    ctx.drawImage(im,x+5,y+5,340,191);ctx.fillText(title,x+11,y+221)
   }
   return c.toDataURL('image/jpeg',.94).split(',')[1]
  },images)
  fs.writeFileSync('qa/v5/survey'+(page+1)+'.jpg',Buffer.from(jpg,'base64'))
 }
 if(audit.some(r=>!r.features||r.meshes<100||!r.plants||r.blocked||r.region<0))throw Error('see sites.json')
}
