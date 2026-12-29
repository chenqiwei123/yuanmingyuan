const { chromium } = require('playwright-core');
const fs = require('fs');
const path = require('path');

const base = process.env.BASE_URL || 'http://127.0.0.1:8123/圆明园.html';
const outDir = path.resolve('qa/wildlife');
fs.mkdirSync(outDir, { recursive: true });

(async () => {
  const browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--enable-unsafe-swiftshader'],
  });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  page.on('pageerror', e => errors.push('PAGEERROR ' + (e.stack || e.message)));
  page.on('console', m => {
    if (m.type() === 'error' && !/favicon|Failed to load resource/i.test(m.text())) {
      errors.push('CONSOLE ' + m.text());
    }
  });

  await page.goto(base + '?audit', { waitUntil: 'load', timeout: 90000 });
  await page.waitForFunction(() => window.testWorld, null, { timeout: 60000 });
  await page.evaluate(() => {
    document.querySelector('[data-action=play]')?.click();
    document.querySelector('[data-action=close]')?.click();
    testWorld.paused = true;
    testWorld.stand(-38, 33.4, Math.PI);
  });

  for (let i = 0; i < 420; i++) {
    await page.evaluate(() => testWorld.advance(1 / 60));
  }

  const shots = [
    ['01-dock-waterfowl', [-38, 2.15, 36.4], [-38, 0.05, 48.5], 50],
    ['02-waterfowl-close', [-38, 1.25, 40.2], [-38, 0.02, 46.2], 42],
  ];

  const reports = [];
  for (const [name, eye, target, fov] of shots) {
    await page.evaluate(({ eye, target, fov }) => {
      testWorld.view(...eye, ...target, fov, false);
      for (let i = 0; i < 30; i++) testWorld.frame();
    }, { eye, target, fov });
    await page.screenshot({ path: path.join(outDir, name + '.jpg'), quality: 92, type: 'jpeg' });
    reports.push(await page.evaluate(() => {
      const w = testWorld.world.wildlife;
      return {
        count: w?.update.birds.length || 0,
        birds: (w?.update.birds || []).map(b => ({
          p: b.root.position.toArray(),
          yaw: b.root.rotation.y,
          visible: b.root.visible,
        })),
      };
    }));
  }

  const report = { errors, reports, at: new Date().toISOString() };
  fs.writeFileSync(path.join(outDir, 'report.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
  await browser.close();
  if (errors.length) process.exitCode = 1;
})();
