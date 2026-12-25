module.exports=async ({p,snap,key,wait,click,fs})=>{
const go=async id=>click('[data-action='+id+']')
await p.setViewportSize({width:1440,height:810});await wait(400);await snap('首页');await go('next');await wait(350);await snap('西洋楼')
await go('play');await go('close');await wait(600);await snap('谐奇趣')
await key('m');await snap('地图');await go('go4');await wait(2450);await snap('盛景');await key('q');await wait(2400);await snap('遗址');await key('j');await go('tab7');await snap('遗址实景');await key('Escape');await key('q');await key('m');await go('go5')
await p.evaluate(()=>{window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW'}));for(let i=0;i<65;i++)testWorld.walk(.05);window.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}))});await wait(2200);await snap('泛舟')
await key('Escape');await go('home');await p.setViewportSize({width:390,height:844});await wait(350);await snap('narrow')
}
