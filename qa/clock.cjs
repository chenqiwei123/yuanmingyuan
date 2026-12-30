// Test actual geometry draw ranges. Water clock changes should not remove
// unrelated fountains, and every visible animal jet should reach the bowl.
module.exports=async({p,fs})=>{
 const result=await p.evaluate(()=>{
  const w=testWorld,h=w.world.hydraulics,button=document.getElementById('watch')
  const check=(x,n)=>{if(!x)throw Error(n)}
  const tap=(k='KeyY')=>{
   for(const type of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(type,{code:k}))
  }
  const sets={}
  w.world.ancient.traverse(m=>{
   const g=m.geometry
   if(g?.attributes.flow)sets.stream=g
   if(g?.attributes.launch)sets.drops=g
   if(g?.attributes.q&&m.renderOrder===3)sets.ripple=g
  })
  function read(g){
   const n=Math.min(g.drawRange.count,g.index?.count||g.attributes.position.count)
   return g.index?g.index.array.slice(0,n):Uint32Array.from({length:n},(_,i)=>i)
  }
  w.setPos(0);w.walk(0);tap()
  check(h.hour.value===-1&&button.hidden,'remote clock changed')
  w.setPos(2);w.walk(0)
  check(!button.hidden,'missing clock')
  const keys=['stream','drops','ripple']
  const full=keys.map(k=>read(sets[k]))
  // Inspect the centre of each last ring against the inner lip (including lobes).
  const basins=w.world.blocks.filter(b=>b.ellipse&&'lobes' in b)
  let landings=0
  const antlers=[0,0]
  const v=sets.stream.attributes.position
  for(let i=0;i<full[0].length;i+=36*6*6){
   const start=full[0][i],end=start+36*7
   if(Math.abs(v.getX(start)-87)<1&&Math.abs(v.getZ(start)+12)<1&&v.getY(start)>3.4){
    // The sculpture is rotated -1.03 radians. Separate sides in stag space.
    const lateral=Math.cos(1.03)*(v.getX(start)-87)+Math.sin(1.03)*(v.getZ(start)+12)
    antlers[Number(lateral>0)]++
   }
   let x=0,y=0,z=0
   for(let n=end;n<end+6;n++){x+=v.getX(n)/6;y+=v.getY(n)/6;z+=v.getZ(n)/6}
   if(y>.65)continue // raised fountain bowls
   check(basins.some(b=>{
    const dx=(x-b.x)/(b.rx-.435),dz=(z-b.z)/(b.rz-.435)
    const notch=.5-.5*Math.cos(b.lobes*Math.atan2(dx,dz))
    return Math.hypot(dx,dz)<1-(b.lobes===4?.209:.096)*notch**1.8
   }),'splash on dry ground '+[x,y,z].join(', '))
   landings++
  }
  check(antlers.every(n=>n===4),'antler streams '+antlers)
  check(landings>40,'too few pool landings')
  const slots=[],totals=keys.map(()=>new Set())
  for(let a=0;a<13;a++){
   if(a%2)button.click()
   else tap()
   const hour=a===12?-1:a
   check(h.hour.value===hour&&button.dataset.hour==String(hour),'watch '+a)
   const arrays=keys.map(k=>read(sets[k]))
   if(hour<0){
    arrays.forEach((z,i)=>check(z.length===full[i].length&&z.every((v,j)=>v===full[i][j]),'restore '+keys[i]))
    break
   }
   const sizes=arrays.map(z=>z.length)
   const stride=36*6*6
   const jets=[]
   for(let i=0;i<sizes[0];i+=stride){
    const v=sets.stream.attributes.position
    const start=arrays[0][i],end=start+36*7
    // The fifth landing's stone cup also emits at 2.187 m.
    // Use the animal rows, not the nozzle height alone.
    if(Math.abs(v.getY(start)-2.188)>.035||Math.abs(v.getX(start)+16)>5.4||Math.abs(v.getZ(start)+15)>7.6)continue
    jets.push([v.getX(start),v.getY(start),v.getZ(start)])
    check(Math.hypot(v.getX(end)+15.85,v.getZ(end)+15)<.04,'missed bowl '+[...jets.at(-1),v.getX(end),v.getY(end),v.getZ(end)].join(' '))
   }
   check(jets.length===1,'animal count at '+a+' = '+jets.length)
   const [x,y,z]=jets[0]
   check(Math.abs(x+12.6+Math.floor(a/2)*1.48)<.03&&((a%2===0)===(z> -15)),'sequence '+a)
   const [X,Y,Z]=jets[0]
   const checkDrops=sets.drops.attributes.position,checkRipples=sets.ripple.attributes.position
   let count=0
   for(const n of arrays[1])if(Math.hypot(checkDrops.getX(n)-X,checkDrops.getY(n)-Y,checkDrops.getZ(n)-Z)<.05)count++
   check(count===104,'drop origin '+a)
   let hits=0
   for(let i=0;i<arrays[2].length;i+=6){
    const n=arrays[2][i]
    if(Math.hypot(checkRipples.getX(n)+15.85+.71,checkRipples.getY(n)-1.462,checkRipples.getZ(n)+15+.71)<.02)hits++
   }
   check(hits===1,'splash count '+hits)
   const removed=[11*stride,11*(104+64+9),11*6]
   arrays.forEach((arr,i)=>{
    check(arr.length===full[i].length-removed[i],'wrong count '+keys[i])
    let signature=0
    for(const n of arr)signature=(Math.imul(31,signature)+n)>>>0
    totals[i].add(signature)
    for(const v of arr)check(v<sets[keys[i]].attributes.position.count,'bad geometry index')
   })
   slots.push({hour,caption:button.innerText,start:jets[0],sizes})
   if(a===0||a===6||a===11)w.frame()
  }
  check(totals.every(s=>s.size===12),'geometry never switched')
  w.eraSet(true);tap();check(button.hidden&&h.hour.value===-1,'ruins clock')
  w.eraSet(false)
  // Walk slowly to the southern rim. Repeated input cannot step through the lip.
  w.setPos(0);w.walk(0)
  const z=[]
  window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW'}))
  for(let j=0;j<380;j++){
   w.walk(.01);if(j>=350)z.push(w.state.pos[2])
  }
  window.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}))
  check(Math.max(...z)-Math.min(...z)<.00001&&Math.abs(z[0]-5.24)<.05,'unstable petal rim '+z[0])
  check(!w.state.blocked&&!w.state.boating,'rim blocked')
  w.frame()
  check(w.renderer.getContext().getError()===0,'WebGL error')
  return {antlers,landings,slots,noon:full.map(z=>z.length),rim:z[0]}
 })
 fs.writeFileSync('qa/v5/clock.json',JSON.stringify(result,null,2))
 console.log(result.landings,'pool landings. Water clock',result.slots.length,'watches and noon verified. Rim Z',result.rim)
}
