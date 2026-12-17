// 画面の確認用: node tools/shot.js <出力先のフォルダ> [example]
const { chromium } = require('playwright');
(async () => {
  const out = process.argv[2], ex = process.argv[3] || 'mlp', act = process.argv[4] || '';
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: +(process.env.DSF || 1) });
  const errs = [];
  p.on('pageerror', e => errs.push('PAGEERR ' + e.message + '\n' + (e.stack || '').split('\n').slice(0, 4).join('\n')));
  p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.goto('file://' + require('path').resolve(__dirname, '..', 'index.html') + '?example=' + ex);
  await p.waitForTimeout(800);
  await p.screenshot({ path: out + '/a.png' });
  await p.screenshot({ path: out + '/a_cv.png', clip: { x: 216, y: 300, width: 852, height: 340 } });
  if (act) { await p.evaluate(act); await p.waitForTimeout(600); await p.screenshot({ path: out + '/b.png' }); }
  await p.click('#btn-run'); await p.waitForTimeout(+(process.env.RUN || 6000));
  await p.screenshot({ path: out + '/c.png' });
  console.log(await p.evaluate(() => { const r = NNC.app.runner; return JSON.stringify({ n: r.samples, ev: r.lastEval && { loss: r.lastEval.loss, acc: r.lastEval.acc }, fails: r.ckt.stats.fails }); }));
  console.log(errs.join('\n') || 'no errors');
  await b.close();
})();
