module.exports=async ({p,wait,click,key,snap})=>{
const action=id=>click('[data-action='+id+']')
await action('play');await action('close')
await p.setViewportSize({width:1440,height:900})
await key('m');await snap('v2/map')
await action('zone1');await snap('v2/west')
await action('zone0');await action('place1');await wait(2350);await snap('v2/palace')
for(let i=0;i<32;i++){
 let s=await p.evaluate(i=>{
  window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyM'}))
  document.querySelector('[data-action=place'+i+']').click()
  testWorld.walk(0)
  return testWorld.state
 },i)
 console.log(i,s.locale,s.boating,s.region,s.blocked)
 if(s.region<0||s.blocked||!s.locale||i===1&&s.locale!=='正大光明')throw Error('missing site'+i)
 if([5,15,16,21,22,26,29].includes(i)){
  await wait(2250);await snap('v2/place'+i);await key('e');await wait(100);await key('Escape')
 }
}
}
