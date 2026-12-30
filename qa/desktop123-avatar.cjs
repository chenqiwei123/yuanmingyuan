const { chromium } = require('playwright-core');
const fs = require('fs');
const path = require('path');

const base = process.env.BASE_URL || 'http://127.0.0.1:8123/圆明园.html';
const outDir = path.resolve('qa/desktop123-avatar');
fs.mkdirSync(outDir, { recursive: true });

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  page.on('pageerror', e => errors.push('PAGEERROR ' + (e.stack || e.message)));
  page.on('console', m => { if (m.type() === 'error') errors.push('CONSOLE ' + m.text()); });

  await page.goto(base + '?avatar=girl&audit', { waitUntil: 'load', timeout: 90000 });
  await page.waitForFunction(() => window.testWorld, null, { timeout: 60000 });
  await page.evaluate(() => {
    document.querySelector('[data-action=play]').click();
    document.querySelector('[data-action=close]').click();
    testWorld.paused = true;
  });
  await page.waitForFunction(() => testWorld.actor.external?.kind === 'procedural-glb', null, { timeout: 90000 });

  const shot = async name => {
    await page.evaluate(() => testWorld.frame());
    await page.screenshot({ path: path.join(outDir, name + '.jpg'), quality: 90, type: 'jpeg' });
  };
  const advance = async (frames = 1, key = null) => {
    if (key) await page.keyboard.down(key);
    await page.evaluate(n => { for (let i = 0; i < n; i++) testWorld.advance(1 / 60); }, frames);
    if (key) await page.keyboard.up(key);
  };

  await page.evaluate(() => { testWorld.setPos(0); testWorld.advance(1 / 60); });
  await advance(40);
  await shot('01-girl-idle');
  await page.evaluate(() => {
    const p = testWorld.actor.root.position;
    testWorld.view(p.x + 1.15, 1.42, p.z + 2.05, p.x, 1.02, p.z, 38, false);
    testWorld.frame();
  });
  await shot('01b-girl-close');

  await advance(100, 'w');
  await shot('02-girl-walk');

  await page.evaluate(() => testWorld.player.playEmote('wave'));
  await advance(45);
  await shot('03-girl-wave');

  await page.evaluate(() => testWorld.player.playEmote('bow'));
  await advance(55);
  await shot('04-girl-bow');

  await page.evaluate(() => testWorld.player.playEmote('sit'));
  await advance(70);
  await shot('05-girl-sit');

  const npcInfo = await page.evaluate(async () => {
    const w = testWorld;
    w.eraSet(true)
    const wait = ms => new Promise(r => setTimeout(r, ms));
    for (let n = 0; n < 100; n++) {
      if (w.crowd.walkers.every(item=>item.npc.external)) break;
      await wait(200);
    }
    const results = [];
    const setNpc = (i, action) => {
      const item = w.crowd.walkers[i];
      item.mode = 'wait';
      item.waitElapsed = 1.2;
      item.dwell = 999;
      item.u = item.dir > 0 ? 1 : 0;
      const p = item.npc.root.position;
      w.teleport(p.x + 2.8, p.z + 3.4, Math.atan2(p.x - (p.x + 2.8), p.z - (p.z + 3.4)));
      for (let f = 0; f < 50; f++) w.advance(1 / 60);
      const cam = [p.x + 2.7, 1.75, p.z + 4.1, p.x, 1.05, p.z, 42];
      w.view(...cam, false);
      results.push({ i, action, position: p.toArray ? p.toArray() : [p.x, p.y, p.z], external: item.npc.external?.kind || null });
    };
    setNpc(0, 'greet');
    return results;
  });
  await shot('06-npc-girl-greet');

  // The former sweeper and coat-man NPCs must be absent, even in the ruins.
  const roster = await page.evaluate(()=>{
    const w=testWorld
    const records=w.crowd.walkers.map(({npc,role})=>{
      let triangles=0
      npc.external?.model.traverseVisible(o=>{if(o.isMesh)triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3})
      return {role,triangles,props:npc.hand.children.length}
    })
    w.eraSet(false);w.advance(.02)
    if(w.crowd.walkers.some(i=>i.npc.root.visible))throw Error('modern player in reconstructed scene')
    return records
  })
  if(roster.length!==4||roster.some(w=>w.role==='sweep'||w.triangles<80000||w.props))throw Error('unexpected NPC '+JSON.stringify(roster))

  const state = await page.evaluate(() => ({
    hero: testWorld.state,
    bones: testWorld.actor.external?.bones ? Object.fromEntries(Object.entries(testWorld.actor.external.bones).map(([k, b]) => [k, !!b])) : null,
    clips: testWorld.actor.external?.clips?.length || 0
  }));
  fs.writeFileSync(path.join(outDir, 'report.json'), JSON.stringify({ errors, npcInfo, roster, state }, null, 2));
  console.log(JSON.stringify({ errors: errors.slice(0, 10), npcInfo, roster, state }, null, 2));
  await browser.close();
  process.exit(errors.some(e => !/favicon|WebGL|GPU|SwiftShader/i.test(e)) ? 1 : 0);
})().catch(err => { console.error(err); process.exit(1); });
