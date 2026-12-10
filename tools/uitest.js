// 画面の動作確認（Playwright）
const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const URL = 'file://' + require('path').resolve(__dirname, '..', 'index.html');
  const errors = [];
  const watch = (p) => {
    p.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    p.on('pageerror', (e) => errors.push('PAGEERROR ' + e.message));
  };
  const check = (name, ok) => { if (!ok) errors.push('CHECK FAILED: ' + name); };

  // ===== チュートリアル（はじめて開いたときは自動で表示される） =====
  {
    const ctx = await browser.newContext({ viewport: { width: 1500, height: 1100 }, deviceScaleFactor: 1 });
    const tp = await ctx.newPage(); watch(tp);
    await tp.goto(URL); await tp.waitForTimeout(300);
    const ts = () => tp.evaluate(() => ({ open: document.getElementById('tut').open, idx: __app.tut.idx, n: __app.tut.slides.length, count: document.getElementById('tut-count').textContent, title: __app.tut.slides[__app.tut.idx].querySelector('h2').textContent, visible: __app.tut.slides.filter((x) => !x.hidden).length }));
    let t = await ts();
    console.log('tutorial: first visit'.padEnd(34), JSON.stringify(t));
    check('tutorial opens on first visit', t.open && t.idx === 0 && t.visible === 1);
    await tp.click('#tut-next'); await tp.keyboard.press('ArrowRight'); await tp.keyboard.press('ArrowRight'); await tp.keyboard.press('ArrowLeft');
    t = await ts(); check('next button and arrow keys', t.idx === 2);
    await tp.click('#tut-prev'); t = await ts(); check('prev button', t.idx === 1);
    await tp.click('#tut-chapters button[data-ch="conds"]'); t = await ts();
    console.log('tutorial: chapter tab'.padEnd(34), JSON.stringify(t));
    check('chapter tab jumps to the overview', t.title === '10 の条件の全体像');
    // 条件のスライドが 10 条件すべてにあり、名前・設定の違い・実測が入っている
    const conds = await tp.evaluate(() => __app.tut.slides.filter((x) => x.dataset.preset).map((x) => {
      const name = document.querySelector('.preset[data-id="' + x.dataset.preset + '"] b').textContent;
      const widths = [...x.querySelectorAll('.tut-bar i')].reduce((a, i) => a + parseFloat(i.style.width), 0);
      return { id: x.dataset.preset, titleOk: x.querySelector('h2').textContent.endsWith(': ' + name), chips: x.querySelectorAll('.tut-chips b').length, widths, stats: x.querySelectorAll('.tut-stats dd').length, tryBtn: !!x.querySelector('.tut-try button') };
    }));
    const presetIds = await tp.evaluate(() => [...document.querySelectorAll('.preset')].map((b) => b.dataset.id));
    console.log('tutorial: condition slides'.padEnd(34), conds.map((c) => c.id).join(','));
    check('one slide per preset, in the same order', JSON.stringify(conds.map((c) => c.id)) === JSON.stringify(presetIds));
    for (const c of conds) check('condition slide ' + c.id, c.titleOk && c.chips >= 1 && Math.abs(c.widths - 100) < 1e-6 && c.stats >= 1 && c.tryBtn);
    // 全体像の表から条件のスライドへ移り、「この条件で試す」で条件を切り替える
    await tp.click('.tut-jump[data-goto-preset="grid"]'); t = await ts();
    check('jump link opens the grid slide', /格子/.test(t.title));
    await tp.click('.tut-slide:not([hidden]) .tut-try button'); await tp.waitForTimeout(200);
    const after = await tp.evaluate(() => ({ open: document.getElementById('tut').open, preset: __app.ui.preset, structure: __app.ui.run.cfg.structure, pop: __app.ui.run.cfg.pop, gen: __app.ui.run.gen, focus: document.activeElement.id }));
    console.log('tutorial: try this condition'.padEnd(34), JSON.stringify(after));
    check('try button applies the preset and closes', !after.open && after.preset === 'grid' && after.structure === 'grid' && after.pop === 400 && after.gen === 0 && after.focus === 'btn-run');
    // 右上のボタンで開き直すと続きから。Esc で閉じる
    await tp.click('#btn-tut'); t = await ts(); check('reopen resumes at the same slide', t.open && /格子/.test(t.title));
    await tp.keyboard.press('Escape'); await tp.waitForTimeout(100); t = await ts(); check('Esc closes', !t.open);
    // 最後のスライドでは「次へ」が「閉じる」になる
    await tp.evaluate(() => __app.tutOpen(__app.tut.slides.length - 1));
    check('last slide shows a close button', (await tp.textContent('#tut-next')) === '閉じる');
    await tp.click('#tut-next'); t = await ts(); check('close button on the last slide', !t.open);
    // 2 回目以降は自動では開かない
    await tp.reload(); await tp.waitForTimeout(300); t = await ts();
    console.log('tutorial: second visit'.padEnd(34), JSON.stringify({ open: t.open }));
    check('tutorial stays closed on later visits', !t.open);
    await ctx.close();
  }

  // ===== 学習と可視化（チュートリアルは表示済みの状態から始める） =====
  const ctx = await browser.newContext({ viewport: { width: 1500, height: 1100 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { try { localStorage.setItem('lewis-ga-tutorial-seen', '1'); } catch (e) { /* 何もしない */ } });
  const page = await ctx.newPage(); watch(page);
  await page.goto(URL);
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
