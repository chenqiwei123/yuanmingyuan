module.exports=async ({p,snap,key,wait,click})=>{
 const state=()=>p.evaluate(()=>testWorld.state)
 const teleport=(x,z,yaw)=>p.evaluate(([a,b,c])=>testWorld.teleport(a,b,c),[x,z,yaw])
 const action=async a=>click('[data-action='+a+']')
 await action('play')
 const card=await p.evaluate(()=>{const e=document.getElementById('travelCard');return !!e&&e.classList.contains('show')})
 if(!card)throw Error('travel card missing on start')
 await action('close')
 await wait(300)

 // 1) 谐奇趣工匠：对话 -> 当面作揖
 await teleport(-83.2,12.6,2.1);await wait(350)
 if((await state()).npc!=='craftsman')throw Error('craftsman not nearby: '+JSON.stringify(await state()))
 await key('e');await wait(250)
 if((await state()).dialog!=='enc')throw Error('encounter dialog did not open')
 await snap('enc-craftsman')
 await action('encAct');await wait(350)
 if((await state()).dialog!=='')throw Error('dialog should close after action')
 if((await state()).emote!=='bow')throw Error('bow emote not playing: '+(await state()).emote)
 await wait(1700)

 // 2) 坐下，再由移动自动取消
 await key('x');await wait(400)
 if((await state()).emote!=='sit')throw Error('sit emote failed')
 await p.keyboard.down('w');await wait(260);await p.keyboard.up('w');await wait(120)
 if((await state()).emote)throw Error('movement should cancel sit, got '+(await state()).emote)

 // 3) 黄花阵宫女：挥手
 await teleport(-99.4,-29.6,-1.2);await wait(350)
 if((await state()).npc!=='maid')throw Error('maid not nearby')
 await key('e');await wait(200);await action('encAct');await wait(300)
 if((await state()).emote!=='wave')throw Error('wave emote failed')
 await wait(2100)

 // 4) 湖岸内侍：放荷灯
 await teleport(-31.6,34.2,-2.4);await wait(350)
 if((await state()).npc!=='boatman')throw Error('boatman not nearby')
 await key('e');await wait(200);await snap('enc-boatman')
 await action('encAct');await wait(400)
 if((await state()).dialog!=='')throw Error('lamp dialog should close')

 // 5) 奇遇手札：三条均已收录
 const met=await p.evaluate(()=>JSON.parse(localStorage.getItem('ymyEnc')||'{}'))
 if(Object.keys(met).length!==3)throw Error('encounters not persisted: '+JSON.stringify(met))
 await key('Escape');await wait(250);await action('encBook');await wait(250)
 if((await state()).dialog!=='encBook')throw Error('handbook did not open')
 const entries=await p.locator('.sites button').count()
 if(entries!==3)throw Error('handbook entries '+entries)
 await snap('enc-handbook')
 await action('close')
 console.log('Encounters, emotes, lotus and handbook passed.')
}
