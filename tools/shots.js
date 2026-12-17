// 回路例とモジュールの中身をまとめて撮る: node tools/shots.js <出力先>
const { chromium } = require('playwright');
(async () => {
  const out = process.argv[2], only = process.argv[3];
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1500, height: 900 }, deviceScaleFactor: 1 });
  const errs = [];
  p.on('pageerror', e => errs.push('PAGEERR ' + e.message + '\n' + (e.stack || '').split('\n').slice(0, 4).join('\n')));
  p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  const url = 'file://' + require('path').resolve(__dirname, '..', 'index.html');
  await p.goto(url + '?example=mlp'); await p.waitForTimeout(500);
  const ids = await p.evaluate(() => NNC.GALLERY.map(g => g.id));
  for (const id of ids) {
    if (only && only !== id && only !== 'mods') continue; if (only === 'mods') break;
    await p.evaluate(i => { NNC.openExample(i); }, id); await p.waitForTimeout(400);
    await p.click('#btn-run'); await p.waitForTimeout(2500); await p.click('#btn-run');
    await p.screenshot({ path: `${out}/g_${id}.png` });
  }
  if (!only || only === 'mods') {
    const mods = await p.evaluate(() => Object.keys(NNC.MODULES));
    for (const m of mods) {
      await p.evaluate(mm => { NNC.loadDoc({ parts: [{ id: 'T1', type: 'M:' + mm, x: 300, y: 300, rot: 0, p: {} }], wires: [] }); NNC.app.enter('T1'); }, m); await p.waitForTimeout(250);
      await p.screenshot({ path: `${out}/m_${m}.png`, clip: { x: 216, y: 46, width: 1068, height: 820 } });
    }
  }
  console.log(errs.join('\n') || 'no errors');
  await b.close();
})();
