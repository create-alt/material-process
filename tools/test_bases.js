/* タスクごとのベース回路が、そのタスクを学習できるかの確認: node tools/test_bases.js [タスク id] [件数] */
'use strict';
const path = require('path');
for (const f of ['engine', 'netlist', 'parts', 'modules', 'sim', 'gallery']) require(path.join(__dirname, '..', 'src', f + '.js'));
const NNC = globalThis.NNC, only = process.argv[2], nSteps = +process.argv[3] || 0;
let bad = 0;
for (const t of NNC.TASKS) {
  if (only && only !== 'all' && t.id !== only) continue;
  const base = NNC.TASK_BASE[t.id];
  if (!base) { console.log(t.id + ': ベース回路がありません'); bad++; continue; }
  const r = new NNC.Runner(base.build(), NNC.MODULES, t.id, 1), msgs = r.errors.concat(r.check());
  const e0 = r.evaluate(), steps = nSteps || base.steps, t1 = Date.now();
  for (let i = 0; i < steps; i++) r.trainStep();
  const e1 = r.evaluate(), acc = a => a === null ? '' : ` 正解率 ${(a * 100).toFixed(0)}%`;
  const ok = t.noTarget ? true : (t.kind === 'class' ? e1.acc >= 0.95 : e1.loss < e0.loss * 0.2);
  console.log(`${ok && !msgs.length ? 'ok  ' : 'NG  '}${t.id}（${base.name}）: 未知数 ${r.ckt.N} | 誤差 ${e0.loss.toExponential(2)}${acc(e0.acc)} → ${e1.loss.toExponential(2)}${acc(e1.acc)} | ${steps} 件 ${((Date.now() - t1) / steps).toFixed(2)} ms/件 | 失敗 ${r.ckt.stats.fails} ${msgs.join(' / ')}`);
  if (!ok || msgs.length) bad++;
}
process.exit(bad ? 1 : 0);
