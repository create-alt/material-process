/* 実験: トランジスタ型の自己学習エッジで XOR / 回帰が学習できるか */
'use strict';
const path = require('path');
for (const f of ['engine', 'netlist', 'modules']) require(path.join(__dirname, '..', 'src', f + '.js'));
const NNC = globalThis.NNC;
let seed = +process.argv[3] || 1; const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;

function lattice(task) {
  const b = new NNC.DocBuilder();
  const nd = (net, r, c) => net + r + '_' + c;
  // 4x4 周期格子: 各ノードから右と下へ辺
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
    for (const [r2, c2] of [[r, (c + 1) % 4], [(r + 1) % 4, c]]) {
      const e = b.add('M:cl_edge_fet', 0, 0, { G0: (+process.env.GLO || 2) + (+process.env.GW === 0 ? 0 : (+process.env.GW || 2)) * rnd() });
      b.net(e + '.aF', nd('F', r, c)); b.net(e + '.bF', nd('F', r2, c2));
      b.net(e + '.aC', nd('C', r, c)); b.net(e + '.bC', nd('C', r2, c2));
    }
  }
  const src = (r, c, p) => { for (const n of ['F', 'C']) { const v = b.add('V', 0, 0, p); b.net(v + '.p', nd(n, r, c)); b.gnd(v + '.n'); } };
  for (const s of task.src) src(s[0], s[1], s[2]);
  const lv = b.add('V', 0, 0, { kind: 'tg', ch: 0 }); b.gnd(lv + '.n'); b.net(lv + '.p', 'L');
  if (task.diff) {
    const k = b.add('M:cl_clamp_diff', 0, 0, { eta: task.eta });
    b.net(k + '.OFp', nd('F', ...task.op)); b.net(k + '.OFm', nd('F', ...task.om));
    b.net(k + '.OCp', nd('C', ...task.op)); b.net(k + '.OCm', nd('C', ...task.om)); b.net(k + '.L', 'L');
    const pr = b.add('DPROBE', 0, 0, { role: 'out', ch: 0 }); b.net(pr + '.p', nd('F', ...task.op)); b.net(pr + '.n', nd('F', ...task.om));
  } else {
    const k = b.add('M:cl_clamp', 0, 0, { eta: task.eta });
    b.net(k + '.OF', nd('F', ...task.o)); b.net(k + '.OC', nd('C', ...task.o)); b.net(k + '.L', 'L');
    const pr = b.add('PROBE', 0, 0, { role: 'out', ch: 0 }); b.net(pr + '.t', nd('F', ...task.o));
  }
  const lr = b.add('V', 0, 0, { kind: 'clk', clock: 'LEARN' }); b.gnd(lr + '.n'); b.net(lr + '.p', 'LEARN', 0, 0, true);
  return b.doc();
}

const TASKS = {
  xor: {
    diff: true, eta: +process.env.ETA || 0.5, op: [2, 2], om: [0, 0],
    src: [[1, 1, { V: 0.11 }], [1, 3, { V: 0.33 }], [3, 3, { kind: 'in', ch: 0 }], [3, 1, { kind: 'in', ch: 1 }]],
    data: [[[0, 0], 0], [[0, 0.45], -0.087], [[0.45, 0], -0.087], [[0.45, 0.45], 0]]
  },
  reg: {
    diff: false, eta: 1, o: [2, 2],
    src: [[0, 2, { V: 0.45 }], [2, 0, { V: 0 }], [3, 3, { kind: 'in', ch: 0 }]],
    data: Array.from({ length: 8 }, (_, i) => { const x = 0.45 * i / 7; return [[x], x < 0.2 ? 0.1 + 0.9 * x : 0.28]; })
  }
};
const name = process.argv[2] || 'xor';
const task = TASKS[name];
const th = +process.argv[4] || 100e-6, steps = +process.argv[5] || 50000;
const flat = NNC.flatten(lattice(task), NNC.MODULES);
if (flat.errors.length) console.log(flat.errors);
const t0 = Date.now();
const ckt = new NNC.Circuit(flat.elements, flat.nNets);
console.log('elements', flat.elements.length, 'unknowns', ckt.N, 'nnz', ckt.nnz, 'compile ms', Date.now() - t0, ckt.warnings);
const pr = flat.probes[0];
const out = () => ckt.v(pr.net) - (pr.net2 !== undefined ? ckt.v(pr.net2) : 0);
const caps = ckt.elements.filter(e => e.id.endsWith('/C0'));
function evalAll() {
  let mse = 0; const o = [];
  for (const [x, y] of task.data) { ckt.sig.x.set(x); ckt.sig.y[0] = y; ckt.sig.ph.LEARN = 0; if (!ckt.solveFrozen()) console.log('eval fail', ckt.lastError); const v = out(); o.push(v); mse += (v - y) ** 2; }
  return [mse / task.data.length, o];
}
const t1 = Date.now();
for (let s = 0; s <= steps; s++) {
  if (s % (steps / 20) === 0) {
    const [mse, o] = evalAll();
    const g = caps.map(c => ckt.st[c.s0]);
    console.log(s, 'mse', mse.toExponential(2), 'out', o.map(v => v.toFixed(3)).join(' '), 'G[min,mean,max]', Math.min(...g).toFixed(2), (g.reduce((a, b) => a + b) / g.length).toFixed(2), Math.max(...g).toFixed(2));
  }
  const [x, y] = task.data[Math.floor(rnd() * task.data.length)];
  ckt.sig.x.set(x); ckt.sig.y[0] = y; ckt.sig.ph.LEARN = 1;
  if (!ckt.step(th)) { console.log('step fail', s, ckt.lastError); }
}
console.log('ms/step', ((Date.now() - t1) / steps).toFixed(3), 'iters/solve', (ckt.stats.iters / ckt.stats.solves).toFixed(2), 'fails', ckt.stats.fails, 'lnz', ckt.lu.lnz, 'unz', ckt.lu.unz);
console.log('targets', task.data.map(d => d[1].toFixed(3)).join(' '));
