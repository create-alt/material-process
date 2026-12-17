/* 実験: ダイオードを非線形素子にした層状ネットワーク（ツインエッジで学習） */
'use strict';
const path = require('path');
for (const f of ['engine', 'netlist', 'modules']) require(path.join(__dirname, '..', 'src', f + '.js'));
const NNC = globalThis.NNC;
const E = process.env;
let seed = +E.SEED || 1; const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
const NH = +E.NH || 4, eta = +E.ETA || 0.5, th = +E.TH || 1e-3, steps = +E.STEPS || 8000, VIN = +E.VIN || 2, L0 = +E.L0 || 0.2;
const GLO = +E.GLO || 1, GW = +E.GW || 4, IS = +E.IS || 1e-9, NN_ = +E.N || 1, AMP = +E.AMP || 0, EDGE = E.EDGE || 'cl_edge_lin';
const R0 = +E.R0 || 1000, C0 = +E.C0 || 1e-6;
const b = new NNC.DocBuilder();
function edge(a, c) { const e = b.add('M:' + EDGE, 0, 0, { G0: GLO + GW * rnd(), R0, C0 }); b.net(e + '.aF', 'F' + a); b.net(e + '.bF', 'F' + c); b.net(e + '.aC', 'C' + a); b.net(e + '.bC', 'C' + c); }
function src(name, p) { for (const n of ['F', 'C']) { const v = b.add('V', 0, 0, p); b.net(v + '.p', n + name); b.gnd(v + '.n'); } }
const ins = E.DBL === '0' ? ['x1', 'x2', 'bp'] : ['x1', 'x2', 'n1', 'n2', 'bp', 'bm'];
src('x1', { kind: 'in', ch: 0, scale: VIN }); src('x2', { kind: 'in', ch: 1, scale: VIN });
src('n1', { kind: 'in', ch: 0, scale: -VIN }); src('n2', { kind: 'in', ch: 1, scale: -VIN });
src('bp', { V: VIN / 2 }); src('bm', { V: -VIN / 2 });
const outs = ['op', 'om'];
for (let j = 0; j < NH; j++) {
  for (const i of ins) edge(i, 'h' + j);
  for (const n of ['F', 'C']) {
    const d1 = b.add('D', 0, 0, { Is: IS, n: NN_ }), d2 = b.add('D', 0, 0, { Is: IS, n: NN_ });
    b.net(d1 + '.a', n + 'h' + j); b.gnd(d1 + '.k'); b.net(d2 + '.k', n + 'h' + j); b.gnd(d2 + '.a');
    if (AMP) { const a = b.add('BIAMP', 0, 0, { gv: AMP, gi: 1 / AMP }); b.net(a + '.in', n + 'h' + j); b.net(a + '.out', n + 'a' + j); }
  }
  for (const o of outs) edge((AMP ? 'a' : 'h') + j, o);
}
const lv = b.add('V', 0, 0, { kind: 'tg', ch: 0 }); b.gnd(lv + '.n'); b.net(lv + '.p', 'L');
const k = b.add('M:cl_clamp_diff', 0, 0, { eta });
b.net(k + '.OFp', 'Fop'); b.net(k + '.OFm', 'Fom'); b.net(k + '.OCp', 'Cop'); b.net(k + '.OCm', 'Com'); b.net(k + '.L', 'L');
const pr0 = b.add('DPROBE', 0, 0, { role: 'out', ch: 0 }); b.net(pr0 + '.p', 'Fop'); b.net(pr0 + '.n', 'Fom');
const lr = b.add('V', 0, 0, { kind: 'clk', clock: 'LEARN' }); b.gnd(lr + '.n'); b.net(lr + '.p', 'LEARN', 0, 0, true);
const data = [[[-1, -1], -L0], [[-1, 1], L0], [[1, -1], L0], [[1, 1], -L0]];

const flat = NNC.flatten(b.doc(), NNC.MODULES);
const ckt = new NNC.Circuit(flat.elements, flat.nNets);
console.log('unknowns', ckt.N, flat.errors, ckt.warnings);
const pr = flat.probes[0];
const out = () => ckt.v(pr.net) - ckt.v(pr.net2);
const caps = ckt.elements.filter(e => e.id.endsWith('/C0'));
function evalAll() { let mse = 0; const o = []; for (const [x, y] of data) { ckt.sig.x.set(x); ckt.sig.y[0] = y; ckt.sig.ph.LEARN = 0; if (!ckt.solveFrozen()) console.log('eval fail', ckt.lastError); const v = out(); o.push(v); mse += (v - y) ** 2; } return [mse / data.length, o]; }
const t1 = Date.now();
for (let s = 0; s <= steps; s++) {
  if (s % (steps / 16) === 0) { const [mse, o] = evalAll(); const g = caps.map(c => ckt.st[c.s0]); console.log(s, 'mse', mse.toExponential(2), 'out', o.map(v => v.toFixed(3)).join(' '), 'G', Math.min(...g).toFixed(2), (g.reduce((a, c) => a + c) / g.length).toFixed(2), Math.max(...g).toFixed(2)); }
  const [x, y] = data[Math.floor(rnd() * data.length)];
  ckt.sig.x.set(x); ckt.sig.y[0] = y; ckt.sig.ph.LEARN = 1;
  if (!ckt.step(th)) console.log('step fail', s, ckt.lastError);
}
console.log('ms/step', ((Date.now() - t1) / steps).toFixed(3), 'iters/solve', (ckt.stats.iters / ckt.stats.solves).toFixed(2), 'fails', ckt.stats.fails, 'targets', data.map(d => d[1]).join(' '));
