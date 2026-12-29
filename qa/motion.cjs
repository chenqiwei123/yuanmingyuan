module.exports=async({p,fs})=>{
 const report=await p.evaluate(()=>{
  const w=testWorld,g=w.world.ground
  const press=(code,on)=>window.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code}))
  const tap=k=>{press(k,true);press(k,false)}
  const run=(k,d)=>{press(k,true);w.walk(d/3.78);press(k,false)}
  const steps=[],errors=[]
  function verify(test,msg){if(!test)errors.push(msg)}
  function go(P){
   let [a,,b]=w.state.pos,dx=P[0]-a,dz=P[2]-b
   const n=Math.ceil(Math.hypot(dx,dz)/.117)
   for(let j=0;j<n;j++){
    if(Math.abs(dx)>.00001)run(dx>0?'KeyD':'KeyA',Math.abs(dx)/n)
    if(Math.abs(dz)>.00001)run(dz>0?'KeyS':'KeyW',Math.abs(dz)/n)
   }
  }
  for(let [i,route] of g.flights.entries()){
   let pass=true
   const path=route.slice().reverse()
   let [x,,z]=path[0]
   w.stand(x,z)
   const check=p=>{
    const [X,H,Z]=w.state.pos
    if(Math.hypot(p[0]-X,p[2]-Z)>.035||H<p[1]-.004||H>p[1]+.026&&p[1]>0||w.state.blocked||w.state.boating){
     errors.push({flight:i,expect:p,actual:[X,H,Z],blocked:w.state.blocked,boat:w.state.boating})
     return false
    }
    return true
   }
   let samples=0
   for(let pt of path.slice(1).concat(path.slice().reverse().slice(1))){
    go(pt);samples++
    if(!check(pt)){pass=false;break}
   }
   steps.push({id:i,x,z,rise:path.at(-1)[1],treads:path.length-2,samples,pass})
  }
  // Approach a high riser from its side, then run the bridge and palace gates.
  w.stand(66,-29.95)
  run('KeyD',7)
  verify(w.state.pos[0]<68.58&&w.state.pos[1]<.09,'walked through side of terrace steps')
  for(const place of w.places.filter(q=>q.type==='gate')){
   w.stand(place.x,place.z+9)
   run('KeyW',18)
   verify(w.state.pos[2]<place.z-8.7&&!w.state.blocked,'gate '+place.name)
  }
  // Walk between both abutments of the nine-arch bridge without changing to a boat.
  w.stand(-477,337)
  for(let i=-23;i<=24;i++){
   run('KeyD',1)
   const [x,y,z]=w.state.pos
   verify(Math.abs(x+453-i)<.01&&!w.state.blocked&&!w.state.boating,'bridge position '+[x,y,z])
   if(Math.abs(i)<23.5)verify(Math.abs(y-(.17+1.35*(1-(2*i/47)**2)))<.024,'bridge elevation '+[i,y])
  }
  // All 38 pick-ups must have a reachable support surface, including island approaches.
  for(const [i,l] of w.player.lamps.entries()){
   w.stand(l.home.x,l.home.z)
   verify(!w.state.blocked&&!w.state.boating&&w.state.lamp,'lamp placement '+i)
  }
  w.setPos(0);w.walk(0)
  verify(w.state.lamp,'no lamp in reach')
  tap('KeyF');for(let i=0;i<10;i++)w.walk(.05)
  verify(w.state.carried&&Math.hypot(...w.state.hand.map((v,i)=>v-w.state.lamp[i]))<.005,'grip')
  tap('Space');press('KeyW',true)
  let height=0
  for(let i=0;i<25;i++){
   w.walk(.04);height=Math.max(height,w.state.pos[1]);if(i===4)tap('Space')
   if(i===8)verify(w.state.air&&w.state.velocity<.1,'double jump')
  }
  press('KeyW',false)
  verify(height>.9&&height<1.05&&!w.state.air&&w.state.carried&&w.state.pos[2]<15,'jump')
  tap('KeyF');for(let i=0;i<10;i++)w.walk(.05)
  verify(!w.state.carried&&w.state.lamp,'drop')
  tap('KeyF');for(let i=0;i<10;i++)w.walk(.05)
  verify(w.state.carried,'retrieve')
  w.stand(-91,9);tap('KeyF')
  for(let i=0;i<5;i++)w.walk(.06)
  verify(w.state.grip>.75&&!w.state.carried,'empty reach')
  w.stand(-38,48);tap('Space');w.walk(.1)
  verify(!w.state.air&&w.state.boating&&!w.state.carried,'boat')
  w.stand(72,-29);tap('Space');for(let i=0;i<22;i++)w.walk(.04)
  verify(!w.state.air&&w.state.pos[1]>1.5&&Math.abs(w.state.pos[1]-w.state.surface)<.01,'land on steps')
  w.eraSet(true);w.walk(.03);verify(w.state.pos[1]<.1,'invisible stair in ruins')
  w.eraSet(false)
  return {steps,errors,height}
 })
 fs.writeFileSync('qa/v5/steps.json',JSON.stringify(report,null,2))
 console.log('Flights',report.steps.length,'peak',report.height,'Errors',report.errors.length,report.errors.slice(0,10))
 if(report.errors.length)throw Error('See qa/v5/steps.json')
}
