/* 学習則の検算: 回路が作る dG/dt と、誤差の数値勾配の向きを比べる */
'use strict';
const path = require('path'), fs = require('fs');
process.argv[5] = '0';
const pre = fs.readFileSync(path.join(__dirname, 'exp_cl.js'), 'utf8').split('const t1 = Date.now();')[0].replace("__dirname, '..'", JSON.stringify(path.join(__dirname, '..'))).replace("'use strict';", '');
const post = fs.readFileSync(__filename, 'utf8').split('/*BODY*/')[2];
new Function('require', 'process', pre + post)(require, process);
return;
/*BODY*/
function cost() { return evalAll()[0]; }
// 少し学習させてから測る
for (let s = 0; s < (+process.env.WARM || 0); s++) { const [x, y] = task.data[Math.floor(rnd() * task.data.length)]; ckt.sig.x.set(x); ckt.sig.y[0] = y; ckt.sig.ph.LEARN = 1; ckt.step(th); }
const base = ckt.snapshot();
const grad = [], dG = caps.map(() => 0);
for (let i = 0; i < caps.length; i++) {
  const h = 1e-3;
  ckt.restore(base); ckt.st[caps[i].s0] += h; const cp = cost();
  ckt.restore(base); ckt.st[caps[i].s0] -= h; const cm = cost();
  grad.push((cp - cm) / (2 * h));
}
for (const [x, y] of task.data) {
  ckt.restore(base); ckt.sig.x.set(x); ckt.sig.y[0] = y; ckt.sig.ph.LEARN = 1; ckt.step(1e-6);
  caps.forEach((c, i) => dG[i] += (ckt.st[c.s0] - base.st[c.s0]) / 1e-6 / task.data.length);
}
let dot = 0, n1 = 0, n2 = 0;
for (let i = 0; i < caps.length; i++) { dot += -grad[i] * dG[i]; n1 += grad[i] ** 2; n2 += dG[i] ** 2; }
console.log('cos(−grad, dG/dt) =', (dot / Math.sqrt(n1 * n2)).toFixed(3), ' |grad|', Math.sqrt(n1).toExponential(2), ' |dG/dt|', Math.sqrt(n2).toExponential(2), 'V/s');
console.log(grad.map((g, i) => (-g * 1e3).toFixed(2) + '/' + dG[i].toFixed(2)).join('  '));
