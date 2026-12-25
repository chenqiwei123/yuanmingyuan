module.exports=async ({p,snap,key,wait,click,fs})=>{
const go=async id=>click('[data-action='+id+']')
await snap('home')
await go('full');await wait(200);console.log('full',await p.evaluate(()=>!!document.fullscreenElement));await go('full')
await go('archive');for(let i=0;i<8;i++){if(i===6)continue;await go('tab'+i);let img=p.locator('.folio img');await img.evaluate(im=>im.decode());console.log('width',await img.evaluate(e=>e.naturalWidth));if(i===7){await snap('photo');await img.click();await snap('zoom');await key('Escape')}}
await go('close');await go('next');await wait(200);await snap('home2')
await go('play');await go('close');await p.keyboard.down('w');await wait(500);await p.keyboard.up('w');console.log(await p.evaluate(()=>testWorld.state))
let download=p.waitForEvent('download',{timeout:5000});await key('p');let file=await download;console.log(file.suggestedFilename(),fs.statSync(await file.path()).size)
await key('t');await wait(400);await snap('dusk');await key('Escape');await go('home')
await p.setViewportSize({width:390,height:840});await wait(300);await snap('narrow')
}
