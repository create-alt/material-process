// 画面の動作確認（Playwright）
const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1500, height: 1100 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push('PAGEERROR ' + e.message));
  await page.goto('file://' + require('path').resolve(__dirname, '..', 'index.html'));
  await page.waitForTimeout(400);
  const st = () => page.evaluate(() => { const u = __app.ui, r = u.run; return { gen: r.gen, pi: +r.mt.pi.toFixed(3), I: +r.mt.Ism.toFixed(2), learning: u.learning, follow: u.follow, view: __app.getView().g, N: r.cfg.N, M: r.cfg.M, pop: r.cfg.pop, credit: r.cfg.credit, events: r.events.length, maxGen: u.maxGen }; });
  const log = (label, v) => console.log(label.padEnd(34), JSON.stringify(v));
  log('initial', await st());
  // 1 世代だけ進める
  await page.click('#btn-step'); await page.click('#btn-step');
  log('after 2 steps', await st());
  // 最速で学習 → 上限で止まる
  await page.click('#seg-speed button[data-v="max"]');
  await page.click('#btn-run'); await page.waitForTimeout(1500);
  log('after max-speed run', await st());
  log('tiles', await page.evaluate(() => ['t-gen','t-pi','t-visits','t-info','t-trans','t-diag'].map(id => document.getElementById(id).textContent)));
  // 続きを押すと上限が延びる
  await page.click('#btn-run'); await page.waitForTimeout(800);
  log('after continue', await st());
  // 世代のスクラブ
  await page.evaluate(() => { const s = document.getElementById('rng-view'); s.value = 3; s.dispatchEvent(new Event('input', { bubbles: true })); });
  await page.waitForTimeout(200);
  log('scrub to gen 3', await st());
  log('tiles@3', await page.evaluate(() => ['t-gen','t-gen-sub','t-pi'].map(id => document.getElementById(id).textContent)));
  await page.check('#chk-follow'); await page.waitForTimeout(100);
  // 途中で条件を変える（受信者だけに加点）
  await page.check('input[name="credit"][value="receiver"]');
  await page.click('#btn-run'); await page.waitForTimeout(900);
  log('receiver-only after base', await st());
  // グラフのホバー
  const box = await (await page.$('#chart-success canvas')).boundingBox();
  await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.5);
  await page.waitForTimeout(100);
  log('chart tooltip', await page.evaluate(() => document.getElementById('tip').hidden ? null : document.getElementById('tip').innerText.replace(/\n/g, ' | ')));
  // 集団の表示のホバー
  const fb = await (await page.$('#field')).boundingBox();
  await page.mouse.move(fb.x + fb.width * 0.3, fb.y + fb.height * 0.3);
  await page.waitForTimeout(100);
  log('field tooltip', await page.evaluate(() => document.getElementById('tip').hidden ? null : document.getElementById('tip').innerText.replace(/\n/g, ' | ').slice(0, 160)));
  // ヒートマップのホバー
  const hb = await (await page.$('#heat-send td')).boundingBox();
  await page.mouse.move(hb.x + 5, hb.y + 5); await page.waitForTimeout(100);
  log('heat tooltip', await page.evaluate(() => document.getElementById('tip').hidden ? null : document.getElementById('tip').innerText.replace(/\n/g, ' | ')));
  await page.mouse.move(5, 5);
  // プリセット
  for (const id of ['recv', 'blocked', 'mut0', 'small', 'fewsig', 'noise', 'grid', 'gridrecv', 'hard', 'base']) {
    await page.click(`.preset[data-id="${id}"]`);
    await page.click('#btn-run'); await page.waitForTimeout(1300);
    const s = await st();
    const diag = await page.evaluate(() => document.getElementById('t-diag').textContent);
    log('preset ' + id, { gen: s.gen, pi: s.pi, I: s.I, pop: s.pop, N: s.N, M: s.M, learning: s.learning, diag });
  }
  // 設定の変更（N を変えるとリセット）
  await page.evaluate(() => { const s = document.getElementById('rng-N'); s.value = 6; s.dispatchEvent(new Event('input', { bubbles: true })); s.dispatchEvent(new Event('change', { bubbles: true })); });
  await page.waitForTimeout(200);
  log('N=6 (reset)', await st());
  // seed を変えた繰り返し
  await page.evaluate(() => { const s = document.getElementById('rng-N'); s.value = 4; s.dispatchEvent(new Event('change', { bubbles: true })); });
  await page.click('#btn-batch'); await page.waitForFunction(() => !document.getElementById('btn-batch').disabled, null, { timeout: 20000 });
  await page.evaluate(() => { const r = document.querySelector('input[name="credit"][value="receiver"]'); r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); });
  await page.click('#btn-batch'); await page.waitForFunction(() => !document.getElementById('btn-batch').disabled, null, { timeout: 20000 });
  log('batch rows', await page.evaluate(() => [...document.querySelectorAll('#batch-table tbody tr')].map(tr => tr.innerText.replace(/\s+/g, ' '))));
  // 表と CSV
  await page.click('#data-details summary'); await page.waitForTimeout(200);
  log('data table rows', await page.evaluate(() => document.querySelectorAll('#data-table tbody tr').length));
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#btn-csv')]);
  log('csv', dl.suggestedFilename());
  // 配色の切り替え
  await page.click('#btn-theme'); await page.click('#btn-theme'); await page.waitForTimeout(200);
  log('theme', await page.evaluate(() => [document.documentElement.dataset.theme, getComputedStyle(document.documentElement).getPropertyValue('--surface').trim()]));
  console.log('errors:', JSON.stringify(errors));
  await browser.close();
  process.exit(errors.length ? 1 : 0);
})();
