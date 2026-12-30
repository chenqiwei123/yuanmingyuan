module.exports=async ({p,snap,key,wait,click,fs})=>{
const action=async a=>click('[data-action='+a+']'),state=()=>p.evaluate(()=>testWorld.state)
const move=async seq=>p.evaluate(seq=>{
for(let [k,d] of seq){
 window.dispatchEvent(new KeyboardEvent('keydown',{code:'Key'+k}))
 while(d>.001){let dt=Math.min(.05,d/(testWorld.state.boating?2.35:3.78));d-=dt*(testWorld.state.boating?2.35:3.78);testWorld.walk(dt)}
 window.dispatchEvent(new KeyboardEvent('keyup',{code:'Key'+k}))
}
},seq)
await action('play');await action('close')
for(let i=0;i<6;i++){
 if(i){await key('m');await action('go'+i);await wait(350)}
 let path=[[['W',12]],[['W',6.98],['D',17.02],['W',17.02],['A',4],['S',13.02],['A',13.02],['W',3.98],['D',9.1],['W',9.04],['A',9.1]],[['W',8]],[['W',10]],[],[['W',45]]][i]
 if(i===1){await key('v');await key('v');await wait(200);await snap('maze')}
 if(i===5){await key('q');await move([['W',18]]);await wait(400);await snap('boat');path=[['W',27]]}
 await move(path);await wait(250);console.log(await state())
 if((await state()).near!==i){await snap('error'+i);throw Error('failed '+i)}
 if(i===4){await snap('before');await key('q');await wait(400);await snap('after')}
 if(i===2||i===3||i===5)await snap('play'+i)
 await key('e');if(i===2||i===3){await action('answer0');await action('answer'+(i-1))}else await action('complete')
 await action('close')
}
await key('Escape');await action('raceInfo');await action('race');await wait(280);await move([['W',6.98],['D',17.02],['W',17.02],['A',4],['S',13.02],['A',13.02],['W',3.98],['D',9.1],['W',9.04],['A',9.1]]);await wait(450);if((await state()).dialog!=='finished')throw Error('race');console.log(await state());await p.reload();await p.waitForFunction(()=>window.testWorld);if((await state()).step!==6) throw Error('save failed');console.log('Six chapters, maze timer and save passed.')
}
