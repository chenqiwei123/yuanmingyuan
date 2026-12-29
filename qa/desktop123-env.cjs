const { chromium } = require('playwright-core');
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const outDir = path.resolve('qa/desktop123-env');
fs.mkdirSync(outDir, { recursive: true });

(async () => {
  const browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--enable-unsafe-swiftshader', '--disable-background-timer-throttling']
  });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  page.on('pageerror', e => errors.push(String(e.stack || e)));
  page.on('console', m => {
    if (m.type() === 'error') errors.push(m.text());
  });

  await page.goto(pathToFileURL(path.resolve('圆明园.html')).href + '?audit', { timeout: 90000 });
  await page.waitForFunction(() => window.testWorld, {}, { timeout: 60000 });
  await page.evaluate(() => {
    document.querySelector('[data-action=play]').click();
    document.querySelector('[data-action=close]').click();
    testWorld.paused = true;
  });

  const shot = async name => {
    await page.screenshot({ path: path.join(outDir, name + '.jpg'), quality: 90, type: 'jpeg', timeout: 60000 });
  };

  const report = await page.evaluate(async () => {
    const w = window.testWorld;
    const rows = [];
    const sampleLine = (x, z0, z1, step) => {
      const out = [];
      for (let z = z0; z <= z1; z += step) {
        out.push({
          z: Number(z.toFixed(2)),
          wet: !!w.world.plan.wet(x, z),
          floor: Number(w.world.ground.floor(x, z).toFixed(3)),
          surface: Number(w.player.surface(x, z).toFixed(3)),
          canMove: w.player.canMove(x, z),
          water: w.player.isWater(x, z)
        });
      }
      return out;
    };

    const views = [
      ['01-xieqiqu', 0, [-85, 4, 16, -91, 4, -15, 55]],
      ['02-haiyantang', 2, [-36, 4, -12, 3, 5, -15, 55]],
      ['03-dashuifa', 3, [87, 4, 7, 87, 5, -23, 54]],
      ['04-dock', 5, [-38, 4.8, 49, -38, 1.1, 29.5, 56]],
      ['05-lake-island', 5, [-25, 5.4, 44, -38, 7, 97, 47]]
    ];
    for (const [name, stop, cam] of views) {
      w.setPos(stop);
      w.walk(0);
      w.view(...cam);
      rows.push({ kind: 'view', name, state: w.state });
    }

    w.setPos(5);
    w.teleport(-38, 31.2, Math.PI);
    w.advance(0.016);
    w.frame();
    const dock = { kind: 'dock-start', state: w.state, line: sampleLine(-38, 28, 42, 1) };

    w.teleport(-38, 43, Math.PI);
    for (let i = 0; i < 30; i++) w.advance(1 / 60);
    const boatStart = { kind: 'boat-start', state: w.state };

    // Simulate holding W through the lake crossing. yaw=PI makes W travel +Z.
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyW', bubbles: true }));
    const track = [];
    for (let i = 0; i < 720; i++) {
      w.advance(1 / 60);
      if (i % 60 === 0 || w.state.boating === false) {
        track.push({ frame: i, ...w.state });
      }
      if (w.state.pos[2] > 76 || (!w.state.boating && i > 60)) break;
    }
    window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyW', bubbles: true }));
    const boatEnd = {
      kind: 'boat-end',
      state: w.state,
      track,
      actor: {
        rootVisible: w.actor.root.visible,
        boatVisible: w.actor.boat.visible,
        rootPosition: w.actor.root.position.toArray(),
        boatPosition: w.actor.boat.position.toArray()
      }
    };

    w.view(-22, 6.2, 58, -38, 2.2, 82, 52);
    const shoreLine = sampleLine(-38, 66, 84, 1);
    const lake = w.world.lake;
    return {
      dock,
      boatStart,
      boatEnd,
      shoreLine,
      lake: lake ? {
        position: lake.position.toArray(),
        width: lake.geometry.parameters.width,
        height: lake.geometry.parameters.height,
        visible: lake.visible
      } : null,
      stopChecks: [0, 1, 2, 3, 4, 5].map(i => {
        w.setPos(i);
        w.walk(0);
        return { stop: i, ...w.state };
      }),
      viewRows: rows
    };
  });

  // Re-render and capture each scripted camera after evaluate has returned.
  for (const [name, stop, cam] of [
    ['01-xieqiqu', 0, [-85, 4, 16, -91, 4, -15, 55]],
    ['02-haiyantang', 2, [-36, 4, -12, 3, 5, -15, 55]],
    ['03-dashuifa', 3, [87, 4, 7, 87, 5, -23, 54]],
    ['04-dock', 5, [-38, 4.8, 49, -38, 1.1, 29.5, 56]],
    ['05-lake-island', 5, [-25, 5.4, 44, -38, 7, 97, 47]]
  ]) {
    await page.evaluate(({ stop, cam }) => {
      const w = testWorld;
      w.setPos(stop);
      w.walk(0);
      w.view(...cam);
    }, { stop, cam });
    await shot(name);
  }

  await page.evaluate(() => {
    const w = testWorld;
    w.setPos(5);
    w.teleport(-38, 43, Math.PI);
    for (let i = 0; i < 30; i++) w.advance(1 / 60);
    w.frame();
  });
  await shot('06-boarding-water');

  await page.evaluate(() => {
    const w = testWorld;
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyW', bubbles: true }));
    for (let i = 0; i < 300; i++) w.advance(1 / 60);
    window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyW', bubbles: true }));
    w.frame();
  });
  await shot('07-boat-crossing');

  await page.evaluate(() => {
    const w = testWorld;
    for (let i = 0; i < 420; i++) w.advance(1 / 60);
    w.frame();
  });
  await shot('08-shore-arrival');

  report.errors = errors;
  fs.writeFileSync(path.join(outDir, 'report.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify({
    errors: errors.length,
    dock: report.dock.state,
    boatStart: report.boatStart.state,
    boatEnd: report.boatEnd.state,
    lake: report.lake,
    firstWet: report.dock.line.find(p => p.wet),
    firstShoreAfterLake: report.shoreLine.find(p => !p.wet && p.floor > -0.2)
  }, null, 2));
  await browser.close();
})().catch(err => {
  console.error(err);
  process.exitCode = 1;
});
