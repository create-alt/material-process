/* 回路例がタスクを学習できるかの確認: node tools/test_gallery.js [id] [件数] */
'use strict';
const path = require('path');
for (const f of ['engine', 'netlist', 'parts', 'modules', 'sim', 'gallery']) require(path.join(__dirname, '..', 'src', f + '.js'));
const NNC = globalThis.NNC;
const only = process.argv[2], nSteps = +process.argv[3] || 0;
let bad = 0;
for (const g of NNC.GALLERY) {
  if (only && only !== 'all' && g.id !== only) continue;
  const doc = g.build();
  const t0 = Date.now();
  const r = new NNC.Runner(doc, NNC.MODULES, g.task, 1);
  const e0 = r.evaluate();
  const steps = nSteps || g.testSteps || 3000;
  const t1 = Date.now();
  for (let i = 0; i < steps; i++) r.trainStep();
  const dt = Date.now() - t1;
  const e1 = r.evaluate();
  const fmtA = a => a === null ? '' : ' 正解率 ' + (a * 100).toFixed(0) + '%';
  console.log(`${g.id}: 素子 ${r.flat.elements.length} 未知数 ${r.ckt.N} | 誤差 ${e0.loss.toExponential(2)}${fmtA(e0.acc)} → ${e1.loss.toExponential(2)}${fmtA(e1.acc)} | ${steps} 件 ${(dt / steps).toFixed(2)} ms/件 | 準備 ${t1 - t0} ms | 失敗 ${r.ckt.stats.fails} | ${r.errors.concat(r.check()).join(' / ')}`);
  if (g.expect && !g.expect(e0, e1)) { bad++; console.log('  NG: 期待した学習結果になっていません'); }
  if (r.ckt.stats.fails) bad++;
}
process.exit(bad ? 1 : 0);
