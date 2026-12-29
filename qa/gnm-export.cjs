const { chromium } = require('playwright-core');
const fs = require('fs');
const path = require('path');

const base = process.env.BASE_URL || 'http://127.0.0.1:8123/qa/gnm-viewer.html';
const outDir = path.resolve('qa/gnm-export');
fs.mkdirSync(outDir, { recursive: true });

(async () => {
  const browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--enable-unsafe-swiftshader'],
  });
  const page = await browser.newPage({ viewport: { width: 900, height: 1100 } });
  const errors = [];
  page.on('pageerror', e => errors.push('PAGEERROR ' + (e.stack || e.message)));
  page.on('console', m => {
    if (m.type() === 'error' && !/favicon|Failed to load resource/i.test(m.text())) {
      errors.push('CONSOLE ' + m.text());
    }
  });

  await page.goto(base, { waitUntil: 'load', timeout: 90000 });
  await page.waitForFunction(() => window.__gnmReady || window.__gnmError, null, { timeout: 90000 });
  const loadError = await page.evaluate(() => window.__gnmError || null);
  if (loadError) errors.push(loadError);

  const info = await page.evaluate(() => {
    const g = window.__gnm;
    if (!g) return null;
    return {
      boneCount: g.boneCount,
      vertexCount: g.vertexCount,
      meshCount: g.meshes.length,
      box: g.box,
      hasJoints: g.meshes.every(m => !!(m.geometry.attributes.JOINTS_0 || m.geometry.attributes.skinIndex)),
      hasWeights: g.meshes.every(m => !!(m.geometry.attributes.WEIGHTS_0 || m.geometry.attributes.skinWeight)),
      weightSums: g.meshes.map(m => {
        const w = (m.geometry.attributes.WEIGHTS_0 || m.geometry.attributes.skinWeight).array;
        let min = Infinity, max = -Infinity;
        for (let i = 0; i < w.length; i += 4) {
          const s = w[i] + w[i + 1] + w[i + 2] + w[i + 3];
          min = Math.min(min, s); max = Math.max(max, s);
        }
        return { min, max };
      }),
      boneNames: Object.keys(g.bones).slice(0, 80),
    };
  });

  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(outDir, '01-bind.png') });

  // Exercise one control joint. Exact local axis is not important for export validation.
  const posed = await page.evaluate(() => {
    const g = window.__gnm;
    if (!g) return false;
    g.root.updateMatrixWorld(true);
    const before = new THREE.Vector3();
    const hand = g.bones.right_hand || g.bones.left_hand;
    if (hand) hand.getWorldPosition(before);
    const ok = g.setBone('right_arm', 'z', -0.85);
    g.root.updateMatrixWorld(true);
    const after = new THREE.Vector3();
    if (hand) hand.getWorldPosition(after);
    return { ok, before: before.toArray(), after: after.toArray(), delta: after.distanceTo(before) };
  }).catch(e => ({ error: String(e) }));

  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(outDir, '02-arm-pose.png') });

  const report = { errors, info, posed, at: new Date().toISOString() };
  fs.writeFileSync(path.join(outDir, 'report.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
  await browser.close();
  if (errors.length || !info || info.boneCount !== 64) process.exitCode = 1;
})();
