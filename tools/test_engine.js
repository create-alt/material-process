/* 回路ソルバーの単体テスト: node tools/test_engine.js */
'use strict';
const path = require('path');
require(path.join(__dirname, '..', 'src', 'engine.js'));
const NNC = globalThis.NNC;
let fails = 0, count = 0;
function near(name, got, want, tol) {
  count++;
  const ok = Math.abs(got - want) <= (tol === undefined ? 1e-6 : tol) * Math.max(1, Math.abs(want));
  if (!ok) { fails++; console.log('NG  ' + name + ': got ' + got + ', want ' + want); }
  else console.log('ok  ' + name + ' = ' + (+got.toPrecision(6)));
}
function mk(els, n) { return new NNC.Circuit(els.map((e, i) => ({ type: e[0], nodes: e[1], p: e[2] || {}, id: 'e' + i })), n); }

// --- 疎行列 LU: 乱数行列を密な解法と比べる
(function () {
  const n = 60, dense = [];
  let seed = 7; const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  for (let i = 0; i < n; i++) { dense.push(new Float64Array(n)); }
  for (let i = 0; i < n; i++) { for (let k = 0; k < 4; k++) dense[i][Math.floor(rnd() * n)] = rnd() * 2 - 1; if (i % 3) dense[i][i] = rnd() + 0.5; }
  for (let i = 0; i < n; i++) dense[i][(i * 7 + 3) % n] += 1.3;
  const Ap = [0], Ai = [], Ax = [];
  for (let j = 0; j < n; j++) { for (let i = 0; i < n; i++) if (dense[i][j] !== 0) { Ai.push(i); Ax.push(dense[i][j]); } Ap.push(Ai.length); }
  const lu = new NNC.SparseLU(n, Int32Array.from(Ap), Int32Array.from(Ai));
  const ok = lu.factor(Float64Array.from(Ax));
  const xt = new Float64Array(n).map(() => rnd() * 2 - 1), b = new Float64Array(n), x = new Float64Array(n);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) b[i] += dense[i][j] * xt[j];
  lu.solve(b, x);
  let err = 0; for (let i = 0; i < n; i++) err = Math.max(err, Math.abs(x[i] - xt[i]));
  near('疎行列 LU（60 次、誤差）', ok ? err : 1, 0, 1e-8);
})();

// --- 分圧: 10 V を 1k と 3k で分ける → 7.5 V
(function () {
  const c = mk([['V', [1, 0], { V: 10 }], ['R', [1, 2], { R: 1000 }], ['R', [2, 0], { R: 3000 }]], 3);
  c.step(1e-3); near('分圧', c.v(2), 7.5);
})();

// --- 接地していない電圧源（枝電流を未知数にする経路）
(function () {
  const c = mk([['V', [1, 2], { V: 5 }], ['R', [1, 0], { R: 1000 }], ['R', [2, 0], { R: 1000 }]], 3);
  c.step(1e-3); near('浮いた電圧源 v1', c.v(1), 2.5); near('浮いた電圧源 v2', c.v(2), -2.5);
})();

// --- RC 充電: 1 時定数で 63.2%
(function () {
  const c = mk([['V', [1, 0], { V: 1 }], ['R', [1, 2], { R: 1000 }], ['C', [2, 0], { C: 1e-6 }]], 3);
  for (let i = 0; i < 1000; i++) c.step(1e-6);
  near('RC 充電（1τ）', c.v(2), 1 - Math.exp(-1), 2e-3);
})();

// --- ダイオード: 5 V, 1 kΩ → 順方向電圧 約 0.58 V
(function () {
  const c = mk([['V', [1, 0], { V: 5 }], ['R', [1, 2], { R: 1000 }], ['D', [2, 0], { Is: 1e-12 }]], 3);
  c.step(1e-3);
  const v = c.v(2), i = (5 - v) / 1000;
  near('ダイオード（KCL 残差）', 1e-12 * (Math.exp(v / NNC.VT) - 1), i, 1e-6);
})();

// --- 反転増幅器: ゲイン -10
(function () {
  const c = mk([['V', [1, 0], { V: 0.3 }], ['R', [1, 2], { R: 1000 }], ['R', [2, 3], { R: 10000 }], ['OPAMP', [0, 2, 3], { A: 1e6 }]], 4);
  c.step(1e-3); near('反転増幅器', c.v(3), -3, 1e-4);
  c.elements[0].p.V = 2; c.step(1e-3); near('反転増幅器（飽和）', c.v(3), -12, 1e-6);
  c.elements[0].p.V = -0.5; c.step(1e-3); near('反転増幅器（飽和から復帰）', c.v(3), 5, 1e-4);
})();

// --- 乗算器: (3)(4)/10 + 0.5 = 1.7
(function () {
  const c = mk([['V', [1, 0], { V: 3 }], ['V', [2, 0], { V: 4 }], ['V', [3, 0], { V: 0.5 }], ['MULT', [1, 0, 2, 0, 3, 4], { Vs: 10 }], ['R', [4, 0], { R: 1000 }]], 5);
  c.step(1e-3); near('乗算器', c.v(4), 1.7);
})();

// --- 乗算器 + オペアンプで割り算（帰還に乗算器: 非線形の反復を確かめる）
(function () {
  // vin/R + (vo*vy/10)/R = 0 → vo = -10 vin / vy
  const c = mk([['V', [1, 0], { V: 1 }], ['V', [2, 0], { V: 4 }], ['R', [1, 3], { R: 1e4 }], ['R', [5, 3], { R: 1e4 }],
    ['OPAMP', [0, 3, 4], { A: 1e6 }], ['MULT', [4, 0, 2, 0, 0, 5], { Vs: 10 }]], 6);
  c.step(1e-3); near('割り算回路', c.v(4), -2.5, 1e-4);
})();

// --- NMOS 線形領域: K=1mS/V, Vt=0.7, Vg=3, Vds 小
(function () {
  const c = mk([['V', [1, 0], { V: 3 }], ['V', [2, 0], { V: 0.2 }], ['R', [2, 3], { R: 1000 }], ['NMOS', [1, 3, 0], { K: 1e-3, Vt: 0.7 }]], 4);
  c.step(1e-3);
  const vd = c.v(3), id = 1e-3 * ((3 - 0.7) * vd - vd * vd / 2);
  near('NMOS 線形領域（KCL）', (0.2 - vd) / 1000, id, 1e-6);
  // ドレインとソースを入れ替えても同じ
  const c2 = mk([['V', [1, 0], { V: 3 }], ['V', [2, 0], { V: 0.2 }], ['R', [2, 3], { R: 1000 }], ['NMOS', [1, 0, 3], { K: 1e-3, Vt: 0.7 }]], 4);
  c2.step(1e-3); near('NMOS 対称性', c2.v(3), vd, 1e-9);
})();

// --- npn エミッタ接地: ベース電流 10 µA, β=100 → コレクタ 1 mA
(function () {
  const c = mk([['V', [1, 0], { V: 10 }], ['I', [0, 2], { V: 10e-6 }], ['R', [1, 3], { R: 2000 }], ['NPN', [3, 2, 0], { Is: 1e-14, bf: 100, br: 1 }]], 4);
  c.step(1e-3); near('npn コレクタ電圧', c.v(3), 10 - 2000 * 1e-3, 1e-3);
})();

// --- 差動対: 伝達特性が tanh
(function () {
  const vd = 0.03;
  const c = mk([['V', [1, 0], { V: 10 }], ['V', [2, 0], { V: vd }], ['R', [1, 3], { R: 1000 }], ['R', [1, 4], { R: 1000 }],
    ['NPN', [3, 2, 5], { Is: 1e-14, bf: 1e6 }], ['NPN', [4, 0, 5], { Is: 1e-14, bf: 1e6 }], ['I', [5, 6], { V: 1e-3 }], ['V', [6, 0], { V: -10 }]], 7);
  c.step(1e-3);
  near('差動対 = tanh', c.v(4) - c.v(3), 1000 * 1e-3 * Math.tanh(vd / (2 * NNC.VT)), 1e-3);
})();

// --- メモリスタ: しきい値以下では動かず、超えると動く
(function () {
  const c = mk([['V', [1, 0], { V: 0.5 }], ['MEM', [1, 0], { Gon: 1e-3, Goff: 1e-5, Vp: 1, Vn: 1, k: 100, w0: 0.5 }]], 2);
  for (let i = 0; i < 10; i++) c.step(1e-3);
  near('メモリスタ（読み出しでは不変）', c.st[c.elements[1].s0], 0.5);
  c.elements[0].p.V = 1.5; for (let i = 0; i < 5; i++) c.step(1e-3);
  near('メモリスタ（セット）', c.st[c.elements[1].s0], 0.5 + 100 * 0.5 * 5e-3);
  c.elements[0].p.V = -2; for (let i = 0; i < 2; i++) c.step(1e-3);
  near('メモリスタ（リセット）', c.st[c.elements[1].s0], 0.75 - 100 * 1 * 2e-3);
})();

// --- スイッチと XOR ゲート
(function () {
  const c = mk([['V', [1, 0], { V: 5 }], ['V', [2, 0], { V: 0 }], ['GATE', [1, 2, 3], { kind: 'XOR' }], ['V', [4, 0], { V: 1 }],
    ['SW', [4, 5, 3], { Ron: 1, Roff: 1e9 }], ['R', [5, 0], { R: 1000 }]], 6);
  c.step(1e-3); near('XOR=1 → スイッチ導通', c.v(5), 1000 / 1001, 1e-6);
  c.elements[1].p.V = 5; c.step(1e-3); near('XOR=0 → スイッチ遮断', c.v(5), 0, 1e-5);
})();

// --- デジタルポテンショメータ: クロックで 1 段ずつ動く
(function () {
  const c = mk([['V', [1, 0], { kind: 'clk', clock: 'CK' }], ['V', [2, 0], { V: 5 }], ['V', [3, 0], { V: 1 }],
    ['DPOT', [3, 0, 0, 0, 2, 1], { steps: 128, Rmax: 100e3, Rw: 0, pos0: 64 }]], 4);
  for (let i = 0; i < 6; i++) { c.sig.ph.CK = i % 2; c.step(1e-3); }
  near('デジタルポテンショ（3 回上げる）', c.st[c.elements[3].s0], 67);
})();

// --- 双方向アンプ: 順方向 4 倍、逆方向は電流を 1/4 にして返す
(function () {
  const c = mk([['V', [1, 0], { V: 1 }], ['R', [1, 2], { R: 1000 }], ['BIAMP', [2, 3], { gv: 4, gi: 0.25 }], ['R', [3, 0], { R: 1000 }]], 4);
  c.step(1e-3);
  // v3 = 4 v2, iout = v3/1k, iin = iout/4 = v2/1k → v2 = 1 - 1k * v2/1k = 0.5
  near('双方向アンプ v_in', c.v(2), 0.5); near('双方向アンプ v_out', c.v(3), 2.0);
})();

// --- 凍結した解: キャパシタの電圧を保ったまま入力だけ変える
(function () {
  const c = mk([['V', [1, 0], { V: 1 }], ['R', [1, 2], { R: 1000 }], ['C', [2, 0], { C: 1e-6 }], ['VCVS', [3, 0, 2, 0], { gain: 2 }], ['R', [3, 0], { R: 1e3 }]], 4);
  for (let i = 0; i < 200; i++) c.step(1e-4);
  const before = c.v(2);
  c.elements[0].p.V = 5; c.solveFrozen();
  near('凍結解（キャパシタ電圧は保持）', c.v(3), 2 * before, 1e-4);
})();

console.log('\n' + (count - fails) + ' / ' + count + ' passed');
process.exit(fails ? 1 : 0);
