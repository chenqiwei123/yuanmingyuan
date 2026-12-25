module.exports=async({p,key,snap,click,wait})=>{
 const go=id=>click('[data-action='+id+']')
 await go('play');await go('close')
 await key('v');await p.keyboard.down('w');await p.waitForFunction(()=>testWorld.state.pos[2]<3.15,null,{timeout:30000});await p.keyboard.up('w')
 console.log(await p.evaluate(()=>testWorld.state))
 await snap('v2/'+(process.env.BASELINE?'old':'new'))
 for(let j=0;j<5;j++){
  await p.keyboard.down('w');await wait(65);await p.keyboard.up('w');await snap('v2/'+(process.env.BASELINE?'old':'new')+j)
 }
 await key('m');await go('go0');await wait(2080);await snap('v2/traveller')
}
