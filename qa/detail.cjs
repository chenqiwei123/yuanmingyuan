module.exports=async({p,fs})=>{
 const shots={
  haiyan:[-35,4,-13,2,5,-15,52],
  garden:[-21.5,1.52,1.21,-15.91,1.18,3.63,47],
  petals:[-18.76,1.26,.57,-17.7,.69,.15,48],
  rockery:[148.88,1.63,65.74,155,1.49,60,65],
  zodiac:[-22.22,2.75,-13.74,-15,1.98,-8.39,41],
  pavilion:[-4,5,62,-38,5,97,47],
  censer:[-577,2.25,423,-574,1.8,417,55],
  stairs:[-12,4.2,-.63,-6.3,2.89,-6.34,59,true],
  lantern:[-89.32,1.32,16.12,-91,1.03,18,48,true],
  jump:[-87.21,1.75,20,-91,1.44,16.9,40,true],
  hill:[75,5.81,-21.3,72,3.36,-31,54,true]
 }
 for(const [name,view] of Object.entries(shots)){
  let data=await p.evaluate(([n,v])=>{
   const w=testWorld,press=(code,on=true)=>window.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code}))
   w.setPos(0);w.walk(0)
   if(n==='stairs'){
    const [x,,z]=w.world.ground.flights[3][20]
    w.stand(x,z,Math.PI*.181)
    w.walk(.07)
   }
   if(n==='hill')w.stand(72,-28.312)
   if(n==='lantern'||n==='jump'){
    press('KeyF');press('KeyF',false)
    for(let i=0;i<10;i++)w.walk(.05)
    if(n==='jump'){
     press('Space');press('KeyW')
     for(let i=0;i<8;i++)w.walk(.04)
     press('Space',false);press('KeyW',false)
    }
   }
   w.view(...v)
   return w.renderer.domElement.toDataURL('image/jpeg',.95).split(',')[1]
  },[name,view])
  fs.writeFileSync('qa/v3/'+name+'.jpg',Buffer.from(data,'base64'));console.log(name)
 }
}
