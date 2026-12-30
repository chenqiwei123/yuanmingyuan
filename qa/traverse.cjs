module.exports=async({p,click,key,wait,snap})=>{
 const go=id=>click('[data-action='+id+']')
 await go('play');await go('close')
 const move=seq=>p.evaluate(seq=>{
  let results=[]
  for(let [code,dist] of seq){
   const event=(name)=>window.dispatchEvent(new KeyboardEvent(name,{code:'Key'+code}))
   event('keydown')
   for(let i=0;i<dist;i++){let {boating}=testWorld.state;testWorld.walk(1/(boating?2.35:3.78))}
   event('keyup');results.push(testWorld.state)
  }
  return results
 },seq)
 const route=await move([['A',110],['D',91],['S',335]])
 console.log('Walking route',route.map(q=>[q.region,q.pos,q.blocked]))
 if(route.map(q=>q.region).join('')!=='012')throw Error('Park crossing blocked')
 for(let i=0;i<4;i++){
  await key('m');await go('go'+[0,2,3,3][i])
  await key('v')
  let s=await move(i===3?[['D',16],['W',8]]:[['W',25]])
  console.log('Basin',i,s.at(-1).pos)
  await wait(2100);await snap('v2/basin'+i)
  const near=await p.evaluate(()=>testWorld.state.near)
  if(i<2&&near!==[0,2][i])throw Error('Missing pool interaction '+i+' near='+near)
 }
}
