// 画面操作の確認（部品を置く → 配線 → 値の確認 → モジュール化 → 先行研究・回路例のモーダル）: node tools/test_ui.js [出力先]
const { chromium } = require('playwright');
(async () => {
  const out = process.argv[2];
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = []; let bad = 0;
  const ok = (c, m) => { console.log((c ? 'ok   ' : 'NG   ') + m); if (!c) bad++; };
  p.on('pageerror', e => errs.push('PAGEERR ' + e.message + '\n' + (e.stack || '').split('\n').slice(0, 4).join('\n')));
  p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  p.on('dialog', d => d.accept('テスト用モジュール'));
  await p.goto('file://' + require('path').resolve(__dirname, '..', 'index.html') + '?example=mlp'); await p.waitForTimeout(500);
  await p.evaluate(() => NNC.loadDoc({ parts: [], wires: [], task: 'line' }));
  const box = await p.locator('#cv').boundingBox();
  const place = async (type, x, y) => { await p.click(`#palette [data-type="${type}"]`); await p.mouse.click(box.x + x, box.y + y); await p.keyboard.press('Escape'); };
  await place('V', 200, 300); await place('R', 320, 200); await place('R', 460, 200); await place('GND', 200, 420); await place('GND', 560, 300); await place('PROBE', 390, 160);
  const parts = await p.evaluate(() => NNC.app.doc.parts.map(q => [q.id, q.type]));
  ok(parts.length === 6, '部品を 6 個置けた: ' + JSON.stringify(parts));
  const id = t => parts.filter(q => q[1] === t).map(q => q[0]);
  const drag = async (a, b2) => {
    const pa = await p.locator(`[data-part="${a[0]}"][data-term="${a[1]}"]`).boundingBox(), pb = await p.locator(`[data-part="${b2[0]}"][data-term="${b2[1]}"]`).boundingBox();
    await p.mouse.move(pa.x + pa.width / 2, pa.y + pa.height / 2); await p.mouse.down(); await p.mouse.move((pa.x + pb.x) / 2, (pa.y + pb.y) / 2, { steps: 4 }); await p.mouse.move(pb.x + pb.width / 2, pb.y + pb.height / 2, { steps: 4 }); await p.mouse.up();
  };
  const [v] = id('V'), [r1, r2] = id('R'), [g1, g2] = id('GND'), [pr] = id('PROBE');
  await drag([v, 'p'], [r1, 'a']); await drag([r1, 'b'], [r2, 'a']); await drag([r2, 'b'], [g2, 't']); await drag([v, 'n'], [g1, 't']); await drag([pr, 't'], [r1, 'b']);
  ok(await p.evaluate(() => NNC.app.doc.wires.length) === 5, '配線を 5 本引けた');
  // 電源を「入力 x」にして、抵抗 2 本の分圧（1/2）になることを確かめる
  await p.evaluate(([v, pr]) => { const A = NNC.app; A.pushUndo(); A.doc.parts.find(q => q.id === v).p = { kind: 'in', ch: 0, scale: 1, offset: 0 }; Object.assign(A.doc.parts.find(q => q.id === pr).p, { role: 'out', ch: 0, scale: 1, offset: 0 }); A.changed(true); }, [v, pr]);
  const o = await p.evaluate(() => NNC.app.runner.predict([0.8])[0]);
  ok(Math.abs(o - 0.4) < 1e-6, '分圧回路の出力が 0.4（入力 0.8 の半分）: ' + o);
  // 抵抗 2 本をモジュールにまとめる
  await p.evaluate(ids => { NNC.app.select(ids); }, [r1, r2]);
  await p.click('#btn-mod'); await p.waitForTimeout(300);
  const st = await p.evaluate(() => ({ mods: Object.keys(NNC.app.doc.modules), parts: NNC.app.doc.parts.map(q => q.type), out: NNC.app.runner.predict([0.8])[0], errs: NNC.app.runner.errors }));
  ok(st.mods.length === 1 && Math.abs(st.out - 0.4) < 1e-6, 'モジュール化しても同じ出力: ' + JSON.stringify(st));
  if (out) await p.screenshot({ path: out + '/ui_build.png' });
  await p.keyboard.press('Control+z'); await p.waitForTimeout(200);
  ok(await p.evaluate(() => NNC.app.doc.parts.filter(q => q.type === 'R').length) === 2, '取り消しで元に戻る');
  // 部品の説明
  await p.hover('#palette [data-type="MEM"]'); await p.waitForTimeout(200);
  ok((await p.locator('#tip').innerText()).length > 30, '左の一覧で部品の説明が出る');
  await p.evaluate(v => NNC.app.select([v]), v); await p.waitForTimeout(100);
  ok((await p.locator('#tab-insp').innerText()).includes('電圧源'), '部品を選ぶと右に説明と値が出る');
  if (out) await p.screenshot({ path: out + '/ui_insp.png' });
  // モーダル
  await p.click('#btn-papers'); await p.waitForTimeout(200);
  ok(await p.locator('#p-nav button').count() === 19, '先行研究 18 本 + まとめ');
  if (out) await p.screenshot({ path: out + '/ui_papers_top.png' });
  await p.click('#p-nav button[data-p="dillavou2023"]'); await p.waitForTimeout(100);
  ok((await p.locator('#p-main').innerText()).includes('どうやって有効だと検証した'), '落合フォーマットで表示');
  if (out) await p.screenshot({ path: out + '/ui_paper.png' });
  await p.click('#modal-close'); await p.click('#btn-gallery'); await p.waitForTimeout(200);
  ok(await p.locator('#g-nav button').count() === 6, '回路例 6 個');
  if (out) await p.screenshot({ path: out + '/ui_gallery.png' });
  await p.click('#g-nav button[data-g="perceptron"]'); await p.click('#g-open'); await p.waitForTimeout(300);
  ok(await p.evaluate(() => NNC.app.doc.task) === 'pix3', '回路例を開ける');
  await p.click('#modal-close').catch(() => {}); await p.click('#btn-help'); await p.waitForTimeout(100); if (out) await p.screenshot({ path: out + '/ui_help.png' }); await p.click('#modal-close');
  await p.click('[data-tab="task"]'); await p.waitForTimeout(100); if (out) await p.screenshot({ path: out + '/ui_task.png' });
  // モジュール図鑑
  await p.click('#modal-close').catch(() => {}); await p.click('#btn-catalog'); await p.waitForTimeout(300);
  const nMod = await p.evaluate(() => Object.keys(NNC.MODULES).length);
  ok(await p.locator('#c-nav button').count() >= nMod, 'モジュール図鑑に全モジュールが並ぶ（' + nMod + ' 個）');
  let allOk = true;
  for (const m of await p.evaluate(() => Object.keys(NNC.MODULES))) {
    await p.click(`#c-nav button[data-m="${m}"]`); await p.waitForTimeout(60);
    const st = await p.evaluate(() => ({ parts: document.querySelectorAll('#c-view svg .part').length, wires: document.querySelectorAll('#c-view svg .wire').length, rows: document.querySelectorAll('#c-main table tr').length }));
    if (!(st.parts > 2 && st.wires > 1 && st.rows > 3)) { allOk = false; console.log('     ' + m + ' ' + JSON.stringify(st)); }
    if (out && ['cl_edge_fet', 'xbar_col', 'cl_layer'].includes(m)) await p.screenshot({ path: `${out}/cat_${m}.png` });
  }
  ok(allOk, 'どのモジュールも中の回路図と部品表が出る');
  await p.click('#c-nav button[data-m="cl_layer"]'); await p.waitForTimeout(100);
  await p.locator('#c-view svg .part.ismod').first().click(); await p.waitForTimeout(150);
  ok((await p.locator('#c-main .dv-crumbs').innerText()).includes('自己学習エッジ'), '図鑑の中でモジュールをクリックすると、さらに中へ入れる');
  if (out) await p.screenshot({ path: out + '/cat_nested.png' });
  await p.click('#c-copy'); await p.waitForTimeout(300);
  ok(await p.evaluate(() => Object.values(NNC.app.doc.modules).some(m => m.name.includes('複製')) && NNC.app.path.length === 1), '自作モジュールとして複製して編集画面に入れる');
  await p.evaluate(() => NNC.app.goto(0));
  // タスクごとのベース回路: 使う / 使わない を選べる
  const before = await p.evaluate(() => NNC.app.doc.parts.length);
  await p.selectOption('#sel-task', 'circle'); await p.waitForTimeout(200);
  ok(await p.locator('#ab-use').count() === 1 && await p.locator('#ab-keep').count() === 1, 'タスクを切り替えると、ベース回路を使うかどうかの選択が出る');
  if (out) await p.screenshot({ path: out + '/base_ask.png' });
  await p.click('#ab-keep'); await p.waitForTimeout(200);
  ok(await p.evaluate(() => NNC.app.doc.task) === 'circle' && await p.evaluate(() => NNC.app.doc.parts.length) === before, '「今の回路のまま」では回路は変わらず、タスクだけ変わる');
  for (const tid of await p.evaluate(() => NNC.TASKS.map(t => t.id))) {
    await p.selectOption('#sel-task', tid); await p.waitForTimeout(150); await p.click('#ab-use'); await p.waitForTimeout(350);
    const st = await p.evaluate(() => ({ task: NNC.app.doc.task, parts: NNC.app.doc.parts.length, msgs: NNC.app.runner.errors.concat(NNC.app.runner.check()) }));
    ok(st.task === tid && st.parts > 5 && !st.msgs.length, 'ベース回路を使う: ' + tid + '（部品 ' + st.parts + ' 個、注意 ' + st.msgs.length + ' 件）');
    if (out && ['and', 'circle', 'bend'].includes(tid)) { await p.click('#btn-run'); await p.waitForTimeout(tid === 'and' ? 2500 : 9000); await p.click('#btn-run'); await p.screenshot({ path: `${out}/base_${tid}.png` }); console.log('     ' + tid + ' ' + await p.evaluate(() => JSON.stringify({ n: NNC.app.runner.samples, loss: NNC.app.runner.lastEval.loss, acc: NNC.app.runner.lastEval.acc, fails: NNC.app.runner.ckt.stats.fails }))); }
  }
  await p.keyboard.press('Control+z'); await p.waitForTimeout(300);
  ok(await p.evaluate(() => NNC.app.doc.task) !== 'sweep' && await p.evaluate(() => document.querySelector('#sel-task').value === NNC.app.doc.task), '取り消しで、ベース回路に置き換える前に戻れる');
  await p.click('#btn-base'); await p.waitForTimeout(150); ok(await p.locator('#ab-use').count() === 1, '「ベース回路」ボタンからも選べる'); await p.click('#ab-keep');
  console.log(errs.join('\n') || 'no page errors'); if (errs.length) bad++;
  await b.close(); process.exit(bad ? 1 : 0);
})();
