/* ============================================================================
 * modules.js — 先行研究の回路を、基本素子だけで組んだモジュール（下位回路）
 *
 * どのモジュールも中身は抵抗・キャパシタ・トランジスタ・オペアンプなどの素子と配線だけ。
 * 画面では「中を見る」で回路図として開ける。
 * ========================================================================== */
(function (root) {
'use strict';
const NNC = root.NNC = root.NNC || {};
const B = () => new NNC.DocBuilder();
const LIB = NNC.MODULES = {};

function def(id, m) { m.id = id; m.builtin = true; LIB[id] = m; return m; }

/* ---------------------------------------------------------------------------
 * 基本ブロック
 * ------------------------------------------------------------------------- */

/* ボルテージフォロワ: 出力 = 入力。入力側から電流を取らない */
def('follower', {
  name: 'ボルテージフォロワ', short: 'フォロワ', cat: 'amp', w: 80, h: 40,
  desc: '入力と同じ電圧を出力する回路（利得 1 倍のバッファ）。入力からは電流を取らないので、測りたい節点に影響を与えずに電圧を取り出せる。',
  law: 'V(OUT) = V(IN)',
  build() {
    const b = B();
    const u = b.add('OPAMP', 200, 120, { A: 1e5, Vhi: 12, Vlo: -12 }, 0, 'U1');
    b.port('IN', 100, 130, 'L', 0, u + '.p');
    b.port('OUT', 300, 120, 'R', 0, u + '.o');
    b.wire(u + '.n', u + '.o', [[170, 110], [170, 70], [250, 70], [250, 120]]);
    return b.doc();
  }
});

/* 反転加算アンプ: 仮想接地に流れ込む電流の和を電圧にする。ニューロンの「重みつき和」 */
def('summer', {
  name: '反転加算アンプ（電流→電圧）', short: '加算', cat: 'amp', w: 80, h: 40,
  params: [{ key: 'Rf', label: '帰還抵抗 Rf', unit: 'Ω', def: 10000 }],
  defaults: { Rf: 10000 },
  desc: 'オペアンプの反転入力（仮想接地、0 V に保たれる点）に流れ込む電流を足し合わせ、電圧に変える回路。シナプス（抵抗）を何本つないでも、それぞれの電流 V/R がそのまま足される。ニューロンの「重みつき和」にあたる。',
  law: 'V(OUT) = −Rf × ΣI(SUM)',
  build(p) {
    const b = B();
    const u = b.add('OPAMP', 200, 120, { A: 1e5, Vhi: 12, Vlo: -12 }, 0, 'U1');
    const r = b.add('R', 200, 60, { R: p.Rf }, 0, 'Rf');
    b.port('SUM', 100, 110, 'L', 0, u + '.n', '仮想接地（電流の合流点）');
    b.port('OUT', 300, 120, 'R', 0, u + '.o');
    b.gnd(u + '.p', 160, 160);
    b.wire(r + '.a', u + '.n', [[150, 60], [150, 110]]);
    b.wire(r + '.b', u + '.o', [[250, 60], [250, 120]]);
    return b.doc();
  }
});

/* 反転増幅器 */
def('inverter', {
  name: '反転増幅器', short: '反転', cat: 'amp', w: 80, h: 40,
  params: [{ key: 'Rin', label: '入力抵抗 Rin', unit: 'Ω', def: 10000 }, { key: 'Rf', label: '帰還抵抗 Rf', unit: 'Ω', def: 10000 }],
  defaults: { Rin: 10000, Rf: 10000 },
  desc: '入力電圧の符号を反転して −Rf/Rin 倍にする回路。負の重みを作るときや、差動信号の片側を作るときに使う。',
  law: 'V(OUT) = −(Rf / Rin) × V(IN)',
  build(p) {
    const b = B();
    const u = b.add('OPAMP', 240, 120, { A: 1e5, Vhi: 12, Vlo: -12 }, 0, 'U1');
    const ri = b.add('R', 140, 110, { R: p.Rin }, 0, 'Rin');
    const rf = b.add('R', 240, 60, { R: p.Rf }, 0, 'Rf');
    b.port('IN', 80, 110, 'L', 0, ri + '.a');
    b.port('OUT', 340, 120, 'R', 0, u + '.o');
    b.wire(ri + '.b', u + '.n');
    b.gnd(u + '.p', 200, 160);
    b.wire(rf + '.a', u + '.n', [[190, 60], [190, 110]]);
    b.wire(rf + '.b', u + '.o', [[290, 60], [290, 120]]);
    return b.doc();
  }
});

/* 差動増幅器: OUT = gain × (P − N) */
def('diffamp', {
  name: '差動増幅器', short: '差動', cat: 'amp', w: 80, h: 60,
  params: [{ key: 'R1', label: '入力抵抗 R1', unit: 'Ω', def: 10000 }, { key: 'R2', label: '帰還抵抗 R2', unit: 'Ω', def: 10000 }],
  defaults: { R1: 10000, R2: 10000 },
  desc: '2 つの入力の差を R2/R1 倍して出力する回路。差動ペア（G⁺ と G⁻）の出力の引き算や、誤差（教師 − 出力）を作るのに使う。',
  law: 'V(OUT) = (R2 / R1) × (V(P) − V(N))',
  build(p) {
    const b = B();
    const u = b.add('OPAMP', 260, 130, { A: 1e5, Vhi: 12, Vlo: -12 }, 0, 'U1');
    const r1 = b.add('R', 150, 120, { R: p.R1 }, 0, 'R1');
    const r2 = b.add('R', 260, 70, { R: p.R2 }, 0, 'R2');
    const r3 = b.add('R', 150, 160, { R: p.R1 }, 0, 'R3');
    const r4 = b.add('R', 210, 200, { R: p.R2 }, 1, 'R4');
    b.port('N', 80, 120, 'L', 0, r1 + '.a', '引かれる側（−）');
    b.port('P', 80, 160, 'L', 1, r3 + '.a', '足される側（＋）');
    b.port('OUT', 360, 130, 'R', 0, u + '.o');
    b.wire(r1 + '.b', u + '.n');
    b.wire(r3 + '.b', u + '.p', [[210, 160], [210, 140]]);
    b.wire(r4 + '.a', u + '.p', [[210, 140]]);
    b.gnd(r4 + '.b', 210, 250);
    b.wire(r2 + '.a', u + '.n', [[210, 70], [210, 120]]);
    b.wire(r2 + '.b', u + '.o', [[310, 70], [310, 130]]);
    return b.doc();
  }
});

/* ---------------------------------------------------------------------------
 * Coupled Learning（Dillavou ら 2023, PNAS）: トランジスタの自己学習エッジ
 *   フリー網とクランプ網の対応する辺を 1 組にした「ツインエッジ」。
 *   2 個の MOSFET のゲートを 1 個のキャパシタにつなぎ、
 *   乗算器が作る (V_F² − V_C²)/V0 の電圧で、R0 を通してキャパシタを充放電する。
 * ------------------------------------------------------------------------- */
def('cl_edge_fet', {
  name: '自己学習エッジ（トランジスタ型）', short: 'FETエッジ', cat: 'learn', w: 100, h: 60,
  ref: 'dillavou2023',
  params: [
    { key: 'G0', label: 'ゲート電圧の初期値', unit: 'V', def: 3.0 },
    { key: 'K', label: 'トランジスタの利得係数 K', unit: 'A/V²', def: 2e-4 },
    { key: 'C0', label: 'ゲートのキャパシタ C0', unit: 'F', def: 22e-6 },
    { key: 'R0', label: '充電抵抗 R0', unit: 'Ω', def: 100 }
  ],
  defaults: { G0: 3.0, K: 2e-4, C0: 22e-6, R0: 100 },
  desc: 'フリー網の辺（aF–bF）とクランプ網の辺（aC–bC）を 1 組にした「ツインエッジ」。辺の正体は線形領域で動く MOSFET で、ゲート電圧 G が高いほど電流を通しやすい。2 個の MOSFET は同じキャパシタ C0 にゲートをつないでいるので、いつも同じ G を持つ。オペアンプと乗算器でできた帰還回路が、フリー側の電圧降下 V_F とクランプ側の電圧降下 V_C の二乗の差に比例した電流でキャパシタを充放電する。これが「学習」で、外から重みを書き込む人は誰もいない。全体共通の LEARN 信号が Low の間は充電電流を GND に逃がして学習を止める（凍結）。',
  law: 'I(辺) = K (G − Vth − V̄) ΔV   ／   dG/dt = (V_F² − V_C²) / (V0 R0 C0),  V0 ≈ 0.33 V',
  state: { part: 'C0', label: 'G', unit: 'V', min: 1.1, max: 5.7 },
  apply(p) { return { C0: { C: p.C0, ic: p.G0 }, MF: { K: p.K }, MC: { K: p.K }, R0: { R: p.R0 } }; },
  build(p) {
    const b = B();
    const oa = { A: 1e5, Vhi: 12, Vlo: -12 };
    // --- 辺そのもの: 2 個の MOSFET
    const MF = b.add('NMOS', 300, 80, { K: p.K, Vt: 0.7 }, 3, 'MF');
    const MC = b.add('NMOS', 300, 620, { K: p.K, Vt: 0.7 }, 1, 'MC');
    b.port('aF', 200, 70, 'L', 0, MF + '.d', 'フリー網の辺の一端（＋）');
    b.port('bF', 400, 70, 'R', 0, MF + '.s', 'フリー網の辺の他端（−）');
    b.port('aC', 200, 630, 'L', 1, MC + '.s', 'クランプ網の辺の一端（＋）');
    b.port('bC', 400, 630, 'R', 1, MC + '.d', 'クランプ網の辺の他端（−）');
    // --- 測定: 各網の「−」端をフォロワで受け、「＋」端との差を 11 倍する
    function meas(y, plus, minus, tag) {
      const uA = b.add('OPAMP', 520, y, oa, 0, 'U' + tag + '1');           // フォロワ: A = V−
      const uB = b.add('OPAMP', 520, y + 80, oa, 0, 'U' + tag + '2');      // B = V− + 11 ΔV
      const r1 = b.add('R', 520, y + 130, { R: 100e3 }, 0, 'R' + tag + 'f');
      const r2 = b.add('R', 440, y + 130, { R: 10e3 }, 0, 'R' + tag + 'g');
      b.wire(uA + '.p', minus);
      b.wire(uA + '.n', uA + '.o', [[490, y - 10], [490, y - 40], [560, y - 40], [560, y]]);
      b.wire(uB + '.p', plus);
      b.wire(r1 + '.a', uB + '.n', [[480, y + 130], [480, y + 70]]);
      b.wire(r1 + '.b', uB + '.o', [[560, y + 130], [560, y + 80]]);
      b.wire(r2 + '.b', r1 + '.a');
      b.wire(r2 + '.a', uA + '.o', [[400, y + 130], [400, y + 160], [580, y + 160], [580, y]]);
      return [uA + '.o', uB + '.o'];
    }
    const [C_, D_] = meas(200, 'P_aF.t', 'P_bF.t', 'F');     // C = V_F⁻,  D = V_F⁻ + 11 V_F
    const [A_, B_] = meas(440, 'P_aC.t', 'P_bC.t', 'C');     // A = V_C⁻,  B = V_C⁻ + 11 V_C
    // --- 10 kΩ で 2 つずつ平均する
    const avg = (x, y, s1, s2, tag) => {
      const ra = b.add('R', x, y - 20, { R: 10e3 }, 0, 'Ra' + tag), rb = b.add('R', x, y + 20, { R: 10e3 }, 0, 'Rb' + tag);
      b.wire(ra + '.a', s1); b.wire(rb + '.a', s2);
      const n = b.add('NODE', x + 50, y, {}, 0, 'N' + tag);
      b.wire(ra + '.b', n + '.t'); b.wire(rb + '.b', n + '.t');
      return n + '.t';
    };
    const Xp = avg(700, 220, B_, D_, 'Xp');   // α + 5.5 (V_C + V_F)
    const Xm = avg(700, 320, A_, C_, 'Xm');   // α
    const Yp = avg(700, 420, D_, A_, 'Yp');   // α + 5.5 V_F
    const Ym = avg(700, 520, B_, C_, 'Ym');   // α + 5.5 V_C
    // --- 乗算器: W − Z = ΔX ΔY / 10 V = (V_F² − V_C²) / V0
    const M = b.add('MULT', 860, 370, { Vs: 10 }, 0, 'X1');
    b.wire(M + '.x1', Xp); b.wire(M + '.x2', Xm); b.wire(M + '.y1', Yp); b.wire(M + '.y2', Ym);
    const R0 = b.add('R', 960, 320, { R: p.R0 }, 1, 'R0');
    b.wire(M + '.w', R0 + '.a', [[960, 360], [960, 290]]);
    b.wire(M + '.z', R0 + '.b', [[960, 380], [960, 350]]);
    // --- 学習 / 凍結のスイッチ
    const S1 = b.add('SW', 1040, 380, { Ron: 1, Roff: 1e9 }, 0, 'S1');
    const S2 = b.add('SW', 1000, 450, { Ron: 1, Roff: 1e9, invert: 1 }, 1, 'S2');
    b.wire(S1 + '.a', M + '.z'); b.wire(S2 + '.a', M + '.z', [[1000, 380]]);
    b.gnd(S2 + '.b', 1000, 500);
    b.net(S1 + '.c', 'LEARN', 1040, 330, true, 3);
    b.net(S2 + '.c', 'LEARN', 1050, 450, true, 0);
    // --- ゲートのキャパシタと、ゲート電圧の上下限
    const C0 = b.add('C', 1120, 440, { C: p.C0, ic: p.G0 }, 1, 'C0');
    b.wire(S1 + '.b', C0 + '.a', [[1120, 380]]);
    b.gnd(C0 + '.b', 1120, 500);
    b.net(C0 + '.a', 'G', 1160, 380, false, 0);
    b.net(MF + '.g', 'G', 300, 140, false, 1);
    b.net(MC + '.g', 'G', 300, 560, false, 3);
    const Vlo = b.add('V', 1200, 480, { V: 1.6 }, 0, 'Vmin');
    const Dlo = b.add('D', 1200, 410, { Is: 2.5e-9, n: 1.8 }, 3, 'Dmin');
    b.wire(Vlo + '.p', Dlo + '.a'); b.wire(Dlo + '.k', C0 + '.a', [[1200, 380]]); b.gnd(Vlo + '.n', 1200, 530);
    const Vhi = b.add('V', 1280, 480, { V: 5.2 }, 0, 'Vmax');
    const Dhi = b.add('D', 1280, 410, { Is: 2.5e-9, n: 1.8 }, 1, 'Dmax');
    b.wire(Vhi + '.p', Dhi + '.k'); b.wire(Dhi + '.a', C0 + '.a', [[1280, 380]]); b.gnd(Vhi + '.n', 1280, 530);
    return b.doc();
  }
});

/* ---------------------------------------------------------------------------
 * 線形の自己学習エッジ（乗算器型）
 *   Kendall ら (2020) が仮定した「理想的なプログラマブル抵抗」を、乗算器と電圧制御電流源で作り、
 *   Dillavou ら (2023) と同じ「キャパシタを (V_F² − V_C²) で充放電する」帰還回路で学習させる。
 * ------------------------------------------------------------------------- */
def('cl_edge_lin', {
  name: '自己学習エッジ（乗算器型・線形）', short: '線形エッジ', cat: 'learn', w: 100, h: 60,
  ref: 'kendall2020',
  params: [
    { key: 'G0', label: '制御電圧の初期値', unit: 'V', def: 3.0 },
    { key: 'gm', label: '電流源の変換係数 gm', unit: 'S', def: 1e-3 },
    { key: 'C0', label: '記憶キャパシタ C0', unit: 'F', def: 1e-6 },
    { key: 'R0', label: '充電抵抗 R0', unit: 'Ω', def: 1000 }
  ],
  defaults: { G0: 3.0, gm: 1e-3, C0: 1e-6, R0: 1000 },
  desc: '電圧に比例して値が変わる、まっすぐな（線形の）抵抗を 2 本そろえたツインエッジ。乗算器が「両端の電圧差 × 制御電圧 G」を作り、電圧制御電流源がそれに比例した電流を両端の間に流すので、外から見るとコンダクタンス g = gm·G/10 V の抵抗に見える。G はキャパシタ C0 の電圧で、もう 2 個の乗算器が作る (V_F² − V_C²)/10 V の電圧で R0 を通して充放電される。トランジスタ型と違って電圧の正負や大きさを選ばないので、ダイオードやアンプと組み合わせた層状のネットワークに使える。',
  law: 'I(辺) = (gm·G / 10 V) ΔV   ／   dG/dt = (V_F² − V_C²) / (10 V · R0 C0)',
  state: { part: 'C0', label: 'G', unit: 'V', min: 0, max: 10 },
  apply(p) { return { C0: { C: p.C0, ic: p.G0 }, GF: { gm: p.gm }, GC: { gm: p.gm }, R0: { R: p.R0 } }; },
  build(p) {
    const b = B();
    // --- 辺そのもの: 乗算器 + 電圧制御電流源 = 電圧で値が決まる線形の抵抗
    function cond(y, tag, o1, o2) {
      const m = b.add('MULT', 300, y, { Vs: 10 }, 0, 'X' + tag);
      const g = b.add('VCCS', 460, y, { gm: p.gm }, 0, 'G' + tag);
      const pa = b.port('a' + tag, 160, y - 30, 'L', o1, m + '.x1', (tag === 'F' ? 'フリー' : 'クランプ') + '網の辺の一端');
      const pb = b.port('b' + tag, 160, y - 10, 'R', o2, m + '.x2', (tag === 'F' ? 'フリー' : 'クランプ') + '網の辺の他端');
      b.net(m + '.y1', 'G', 240, y + 10, false, 2); b.gnd(m + '.y2', 240, y + 50); b.gnd(m + '.z', 360, y + 40);
      b.wire(m + '.w', g + '.cp'); b.gnd(g + '.cn', 420, y + 40);
      b.net(g + '.op', 'a' + tag, 510, y - 10, false, 0); b.net(g + '.on', 'b' + tag, 510, y + 10, false, 0);
      b.net(pa + '.t', 'a' + tag, 160, y - 60, false, 3); b.net(pb + '.t', 'b' + tag, 200, y + 20, false, 1);
    }
    cond(100, 'F', 0, 0); cond(260, 'C', 1, 1);
    // --- 学習回路: 2 個の乗算器で (V_F² − V_C²)/10 を作る
    const m1 = b.add('MULT', 700, 120, { Vs: 10 }, 0, 'XA');
    const m2 = b.add('MULT', 860, 200, { Vs: 10 }, 0, 'XB');
    b.net(m1 + '.x1', 'aF', 640, 90, false, 2); b.net(m1 + '.x2', 'bF', 640, 110, false, 2);
    b.net(m1 + '.y1', 'aF', 640, 130, false, 2); b.net(m1 + '.y2', 'bF', 640, 150, false, 2);
    b.net(m2 + '.x1', 'aC', 800, 170, false, 2); b.net(m2 + '.x2', 'bC', 800, 190, false, 2);
    b.net(m2 + '.y1', 'bC', 800, 210, false, 2); b.net(m2 + '.y2', 'aC', 800, 230, false, 2);
    b.wire(m1 + '.w', m2 + '.z', [[760, 110], [760, 260], [920, 260], [920, 210]]);
    const R0 = b.add('R', 980, 190, { R: p.R0 }, 0, 'R0');
    b.wire(m2 + '.w', R0 + '.a');
    b.net(m1 + '.z', 'Z', 760, 130, false, 0);
    b.net(R0 + '.b', 'Z', 1030, 160, false, 3);
    const S1 = b.add('SW', 1080, 190, { Ron: 1, Roff: 1e9 }, 0, 'S1');
    const S2 = b.add('SW', 1030, 250, { Ron: 1, Roff: 1e9, invert: 1 }, 1, 'S2');
    b.wire(R0 + '.b', S1 + '.a'); b.wire(S2 + '.a', R0 + '.b'); b.gnd(S2 + '.b', 1030, 300);
    b.net(S1 + '.c', 'LEARN', 1080, 140, true, 3); b.net(S2 + '.c', 'LEARN', 1080, 250, true, 0);
    const C0 = b.add('C', 1160, 250, { C: p.C0, ic: p.G0 }, 1, 'C0');
    b.wire(S1 + '.b', C0 + '.a', [[1160, 190]]); b.gnd(C0 + '.b', 1160, 300);
    b.net(C0 + '.a', 'G', 1200, 190, false, 0);
    const Vlo = b.add('V', 1240, 290, { V: 0.6 }, 0, 'Vmin'), Dlo = b.add('D', 1240, 220, { Is: 1e-9, n: 1 }, 3, 'Dmin');
    b.wire(Vlo + '.p', Dlo + '.a'); b.wire(Dlo + '.k', C0 + '.a', [[1240, 190]]); b.gnd(Vlo + '.n', 1240, 340);
    const Vhi = b.add('V', 1320, 290, { V: 9.6 }, 0, 'Vmax'), Dhi = b.add('D', 1320, 220, { Is: 1e-9, n: 1 }, 1, 'Dmax');
    b.wire(Vhi + '.p', Dhi + '.k'); b.wire(Dhi + '.a', C0 + '.a', [[1320, 190]]); b.gnd(Vhi + '.n', 1320, 340);
    return b.doc();
  }
});

/* 自己学習エッジ（デジタルポテンショ型）: Dillavou ら (2021) の「比較器 + XOR + 可変抵抗」 */
def('cl_edge_pot', {
  name: '自己学習エッジ（デジタルポテンショ型）', short: '可変抵抗エッジ', cat: 'learn', w: 120, h: 60,
  ref: 'dillavou2021',
  params: [
    { key: 'pos0', label: '抵抗の段の初期値（0〜段数−1）', type: 'int', def: 64 },
    { key: 'Rmax', label: '最大の抵抗値', unit: 'Ω', def: 100e3 },
    { key: 'steps', label: '段数', type: 'int', def: 128 }
  ],
  defaults: { pos0: 64, Rmax: 100e3, steps: 128 },
  desc: 'デジタル信号で抵抗値を 1 段ずつ変えられる可変抵抗（デジタルポテンショメータ）を、フリー網の辺とクランプ網の辺に 1 本ずつ使ったツインエッジ。2 本はいつも同じ値。2 個の計装アンプ（電圧制御電圧源）が辺の両端の電圧差 ΔV_F・ΔV_C を取り出し、2 個の比較器が「ΔV_C > ΔV_F か」「ΔV_C < 0 か」を判定し、XOR ゲートがその 2 つから「クランプ側の電圧差のほうが大きいか」を決める。クロック CLK が立ち上がるたびに、大きければ抵抗を 1 段上げ、そうでなければ 1 段下げる。Dillavou ら (2021) の基板と同じ論理。元の回路にある D フリップフロップ（比較結果を一時保存する回路）は、このシミュレータでは 1 ステップの中で比較結果が確定しているので省いている。',
  law: 'CLK の立ち上がりごと:  |ΔV_C| > |ΔV_F| なら R を 1 段上げる、そうでなければ 1 段下げる　（R = 段 / (段数 − 1) × 最大値）',
  apply(p) { return { P1: { pos0: p.pos0, Rmax: p.Rmax, steps: p.steps } }; },
  build(p) {
    const b = B();
    const P1 = b.add('DPOT', 300, 120, { Rmax: p.Rmax, steps: p.steps, Rw: 100, pos0: p.pos0 }, 0, 'P1');
    b.port('aF', 160, 100, 'L', 0, P1 + '.a1', 'フリー網の辺の一端');
    b.port('aC', 160, 140, 'L', 1, P1 + '.a2', 'クランプ網の辺の一端');
    b.port('bF', 160, 220, 'R', 0, null, 'フリー網の辺の他端'); b.port('bC', 160, 260, 'R', 1, null, 'クランプ網の辺の他端');
    b.net('P_bF.t', 'bF', 180, 220, false, 0); b.net('P_bC.t', 'bC', 180, 260, false, 0);
    b.net('P_aF.t', 'aF', 200, 70, false, 3); b.net('P_aC.t', 'aC', 200, 170, false, 1);
    b.net(P1 + '.b1', 'bF', 380, 100, false, 0); b.net(P1 + '.b2', 'bC', 380, 140, false, 0);
    // 計装アンプ: 辺の両端の電圧差を取り出す（辺からは電流を取らない）
    const EF = b.add('VCVS', 620, 80, { gain: 1 }, 0, 'EF'), EC = b.add('VCVS', 620, 200, { gain: 1 }, 0, 'EC');
    b.net(EF + '.cp', 'aF', 560, 70, false, 2); b.net(EF + '.cn', 'bF', 560, 90, false, 2); b.gnd(EF + '.on', 660, 120);
    b.net(EC + '.cp', 'aC', 560, 190, false, 2); b.net(EC + '.cn', 'bC', 560, 210, false, 2); b.gnd(EC + '.on', 660, 240);
    b.net(EF + '.op', 'dVF', 680, 70, false, 0); b.net(EC + '.op', 'dVC', 680, 190, false, 0);
    // 比較器（出力は 0 V か 5 V）
    const cmp = { A: 1e5, Vhi: 5, Vlo: 0 };
    const U1 = b.add('OPAMP', 860, 80, cmp, 0, 'U1'), U2 = b.add('OPAMP', 860, 200, cmp, 0, 'U2');
    b.net(U1 + '.n', 'dVF', 800, 70, false, 2); b.net(U1 + '.p', 'dVC', 800, 90, false, 2);
    b.net(U2 + '.n', 'dVC', 800, 190, false, 2); b.gnd(U2 + '.p', 820, 240);
    const X1 = b.add('GATE', 1000, 140, { kind: 'XOR' }, 0, 'X1');
    b.wire(U1 + '.o', X1 + '.a', [[930, 80], [930, 130]]); b.wire(U2 + '.o', X1 + '.b', [[930, 200], [930, 150]]);
    b.net(X1 + '.o', 'UD', 1050, 140, false, 0);
    b.net(P1 + '.ud', 'UD', 290, 200, false, 1); b.net(P1 + '.clk', 'CLK', 310, 230, true, 1);
    b.text(560, 30, '上: ΔV_F と ΔV_C を取り出す　右: ΔV_C > ΔV_F と ΔV_C < 0 を判定し、XOR で「R を上げるか下げるか」を決める', 11);
    return b.doc();
  }
});

/* クランプ回路（単一出力）: O_C = O_F + η (L − O_F) をアナログ帰還で作り続ける */
def('cl_clamp', {
  name: 'クランプ回路（単一出力）', short: 'クランプ', cat: 'learn', w: 100, h: 60,
  ref: 'dillavou2023',
  params: [{ key: 'eta', label: 'ナッジの強さ η', unit: '', def: 0.5, min: 0.01, max: 1, step: 0.01 }],
  defaults: { eta: 0.5 },
  desc: 'フリー網の出力 O_F をフォロワで受け取り、教師電圧 L との間を抵抗で η : (1 − η) に内分した電圧を、もう 1 つのフォロワでクランプ網の出力節点に加える回路。クランプ網の出力は「フリー網の出力を、正解に向けて η だけ寄せた電圧」に保たれる。教師が回路に伝えるのはこの 1 か所だけで、どの辺をどう変えるかは一切指示しない。',
  law: 'V(OC) = V(OF) + η × (V(L) − V(OF))',
  apply(p) { const e = Math.min(0.999, Math.max(0.001, p.eta)); return { Ra: { R: 10e3 * e }, Rb: { R: 10e3 * (1 - e) } }; },
  build(p) {
    const b = B();
    const oa = { A: 1e5, Vhi: 12, Vlo: -12 };
    const e = Math.min(0.999, Math.max(0.001, p.eta));
    const u1 = b.add('OPAMP', 200, 120, oa, 0, 'U1');
    const ra = b.add('R', 320, 120, { R: 10e3 * e }, 0, 'Ra');
    const rb = b.add('R', 420, 120, { R: 10e3 * (1 - e) }, 0, 'Rb');
    const u2 = b.add('OPAMP', 400, 220, oa, 0, 'U2');
    b.port('OF', 100, 130, 'L', 0, u1 + '.p', 'フリー網の出力節点（電流は取らない）');
    b.port('L', 520, 120, 'R', 0, rb + '.b', '教師電圧');
    b.port('OC', 500, 220, 'L', 1, u2 + '.o', 'クランプ網の出力節点（電圧を加える）');
    b.wire(u1 + '.n', u1 + '.o', [[170, 110], [170, 70], [250, 70], [250, 120]]);
    b.wire(u1 + '.o', ra + '.a'); b.wire(ra + '.b', rb + '.a');
    b.wire(u2 + '.p', ra + '.b', [[370, 230], [340, 230], [340, 170], [370, 170], [370, 120]]);
    b.wire(u2 + '.n', u2 + '.o', [[370, 210], [370, 180], [450, 180], [450, 220]]);
    return b.doc();
  }
});

/* クランプ回路（差動出力）: O = O⁺ − O⁻ を教師 L に寄せる */
def('cl_clamp_diff', {
  name: 'クランプ回路（差動出力）', short: '差動クランプ', cat: 'learn', w: 120,
  ref: 'dillavou2023',
  params: [{ key: 'eta', label: 'ナッジの強さ η', unit: '', def: 0.5, min: 0.01, max: 1, step: 0.01 }],
  defaults: { eta: 0.5 },
  desc: '出力を 2 つの節点の差 O = O⁺ − O⁻ で読む場合のクランプ回路。反転加算アンプで L± = (O⁺ + O⁻)/2 ± L/2 を作り、それぞれを単一出力のクランプ回路と同じ内分にかける。差で読むと、入力が増えると出力が減る「負の関係（抑制）」も表せる。',
  law: 'V(OC±) = V(OF±) ± (η/2) × (V(L) − (V(OF⁺) − V(OF⁻)))',
  apply(p) { const e = Math.min(0.999, Math.max(0.001, p.eta)); return { Rap: { R: 10e3 * e }, Rbp: { R: 10e3 * (1 - e) }, Ram: { R: 10e3 * e }, Rbm: { R: 10e3 * (1 - e) } }; },
  build(p) {
    const b = B();
    const oa = { A: 1e5, Vhi: 12, Vlo: -12 };
    const e = Math.min(0.999, Math.max(0.001, p.eta));
    const fol = (x, y, id) => { const u = b.add('OPAMP', x, y, oa, 0, id); b.wire(u + '.n', u + '.o', [[x - 30, y - 10], [x - 30, y - 40], [x + 40, y - 40], [x + 40, y]]); return u; };
    const fp = fol(180, 100, 'Ufp'), fm = fol(180, 460, 'Ufm');
    b.port('OFp', 80, 110, 'L', 0, fp + '.p', 'フリー網の出力 O⁺');
    b.port('OFm', 80, 470, 'L', 2, fm + '.p', 'フリー網の出力 O⁻');
    // L の反転
    const ui = b.add('OPAMP', 300, 290, oa, 0, 'Uinv');
    const ri1 = b.add('R', 200, 280, { R: 20e3 }, 0, 'Ri1'), ri2 = b.add('R', 300, 230, { R: 20e3 }, 0, 'Ri2');
    b.port('L', 80, 280, 'R', 0, ri1 + '.a', '教師電圧 L（差動出力の目標）');
    b.wire(ri1 + '.b', ui + '.n'); b.gnd(ui + '.p', 260, 330);
    b.wire(ri2 + '.a', ui + '.n', [[250, 230], [250, 280]]); b.wire(ri2 + '.b', ui + '.o', [[350, 230], [350, 290]]);
    // 反転加算 → 反転 で L± を作る
    function lab(y, lsrc, tag) {
      const us = b.add('OPAMP', 520, y, oa, 0, 'Us' + tag);
      const r1 = b.add('R', 420, y - 50, { R: 20e3 }, 0, 'R1' + tag), r2 = b.add('R', 420, y - 10, { R: 20e3 }, 0, 'R2' + tag), r3 = b.add('R', 420, y + 30, { R: 20e3 }, 0, 'R3' + tag);
      const rf = b.add('R', 520, y - 70, { R: 10e3 }, 0, 'Rf' + tag);
      b.wire(r1 + '.a', fp + '.o'); b.wire(r2 + '.a', lsrc); b.wire(r3 + '.a', fm + '.o');
      b.wire(r1 + '.b', us + '.n', [[470, y - 50], [470, y - 10]]); b.wire(r2 + '.b', us + '.n'); b.wire(r3 + '.b', us + '.n', [[470, y + 30], [470, y - 10]]);
      b.gnd(us + '.p', 480, y + 50);
      b.wire(rf + '.a', us + '.n', [[470, y - 70], [470, y - 10]]); b.wire(rf + '.b', us + '.o', [[570, y - 70], [570, y]]);
      const uv = b.add('OPAMP', 720, y + 10, oa, 0, 'Uv' + tag);
      const q1 = b.add('R', 630, y, { R: 10e3 }, 0, 'Q1' + tag), q2 = b.add('R', 720, y - 50, { R: 10e3 }, 0, 'Q2' + tag);
      b.wire(q1 + '.a', us + '.o'); b.wire(q1 + '.b', uv + '.n'); b.gnd(uv + '.p', 680, y + 50);
      b.wire(q2 + '.a', uv + '.n', [[670, y - 50], [670, y]]); b.wire(q2 + '.b', uv + '.o', [[770, y - 50], [770, y + 10]]);
      return uv + '.o';
    }
    const Lp = lab(180, 'P_L.t', 'p');          // (O⁺ + O⁻)/2 + L/2
    const Lm = lab(400, ui + '.o', 'm');        // (O⁺ + O⁻)/2 − L/2
    function mix(y, osrc, lsrc, tag, pname, order) {
      const ra = b.add('R', 860, y, { R: 10e3 * e }, 0, 'Ra' + tag), rb = b.add('R', 960, y, { R: 10e3 * (1 - e) }, 0, 'Rb' + tag);
      b.wire(ra + '.a', osrc); b.wire(ra + '.b', rb + '.a'); b.wire(rb + '.b', lsrc);
      const u = fol(1000, y + 80, 'Uo' + tag);
      b.wire(u + '.p', ra + '.b', [[910, y + 90], [910, y]]);
      b.port(pname, 1100, y + 80, 'L', order, u + '.o', 'クランプ網の出力節点');
    }
    mix(100, fp + '.o', Lp, 'p', 'OCp', 1);
    mix(480, fm + '.o', Lm, 'm', 'OCm', 3);
    return b.doc();
  }
});

/* ---------------------------------------------------------------------------
 * ニューロン: 逆並列ダイオード（＋双方向アンプ）  — Kendall ら (2020) の構成
 * ------------------------------------------------------------------------- */
def('neuron_diode_twin', {
  name: 'ダイオードニューロン（ツイン）', short: 'ニューロン', cat: 'neuron', w: 100,
  ref: 'kendall2020',
  params: [
    { key: 'Vb', label: '頭打ちが始まる電圧のずらし Vb', unit: 'V', def: 0 },
    { key: 'gain', label: 'アンプの倍率（1 = アンプなし）', unit: '', def: 1, min: 0.1 },
    { key: 'Is', label: 'ダイオードの飽和電流 Is', unit: 'A', def: 1e-9 },
    { key: 'n', label: 'ダイオードの理想係数 n', unit: '', def: 1 }
  ],
  defaults: { Vb: 0, gain: 1, Is: 1e-9, n: 1 },
  desc: '節点と GND の間に、向きを逆にした 2 個のダイオード（それぞれ直列にバイアス電圧源）をつないだ非線形素子。節点の電圧が小さい間は何もしないが、±(Vb + 約 0.4 V) を超えるとダイオードが電流を逃がし、電圧が頭打ちになる。これがニューロンの活性化関数（入力が大きくなると出力が飽和する性質）にあたる。うしろに双方向アンプを置くと、層を重ねても信号が弱まらない。フリー網用とクランプ網用の 2 組が入っている。',
  law: 'I(節点→GND) = Is [exp((V − Vb)/nVt) − 1] − Is [exp((−V − Vb)/nVt) − 1]　／　V(OUT) = gain × V(IN)',
  apply(p) {
    const o = {};
    for (const t of ['F', 'C']) {
      o['Vh' + t] = { V: p.Vb }; o['Vl' + t] = { V: -p.Vb };
      o['D1' + t] = { Is: p.Is, n: p.n }; o['D2' + t] = { Is: p.Is, n: p.n };
      o['A' + t] = { gv: p.gain, gi: 1 / p.gain };
    }
    return o;
  },
  build(p) {
    const b = B();
    function one(y, t, order) {
      const a = b.add('BIAMP', 360, y, { gv: p.gain, gi: 1 / p.gain }, 0, 'A' + t);
      const d1 = b.add('D', 200, y + 50, { Is: p.Is, n: p.n }, 1, 'D1' + t);
      const d2 = b.add('D', 270, y + 50, { Is: p.Is, n: p.n }, 3, 'D2' + t);
      const vh = b.add('V', 200, y + 120, { V: p.Vb }, 0, 'Vh' + t);
      const vl = b.add('V', 270, y + 120, { V: -p.Vb }, 0, 'Vl' + t);
      const n1 = b.add('NODE', 200, y, {}, 0, 'N1' + t), n2 = b.add('NODE', 270, y, {}, 0, 'N2' + t);
      b.port('in' + t, 120, y, 'L', order, n1 + '.t', (t === 'F' ? 'フリー' : 'クランプ') + '網の節点（前の層の出力）');
      b.port('out' + t, 460, y, 'R', order, a + '.out', (t === 'F' ? 'フリー' : 'クランプ') + '網の出力（次の層へ）');
      b.wire(n1 + '.t', n2 + '.t'); b.wire(n2 + '.t', a + '.in');
      b.wire(d1 + '.a', n1 + '.t'); b.wire(d1 + '.k', vh + '.p');
      b.wire(d2 + '.k', n2 + '.t'); b.wire(d2 + '.a', vl + '.p');
      b.gnd(vh + '.n', 200, y + 160); b.gnd(vl + '.n', 270, y + 160);
    }
    one(100, 'F', 0); one(340, 'C', 1);
    b.text(120, 60, 'フリー網'); b.text(120, 300, 'クランプ網');
    return b.doc();
  }
});

/* ---------------------------------------------------------------------------
 * 学習する層: N 本の入力と M 本の出力の交点すべてにツインエッジを置いたもの
 * ------------------------------------------------------------------------- */
def('cl_layer', {
  name: '学習する層（自己学習エッジの格子）', short: p => `学習する層 ${p.N}×${p.M}`, cat: 'learn', w: 100,
  ref: 'kendall2020',
  params: [
    { key: 'N', label: '入力の本数 N', type: 'int', def: 2, min: 1, max: 12 },
    { key: 'M', label: '出力の本数 M', type: 'int', def: 2, min: 1, max: 12 },
    { key: 'edge', label: 'エッジの種類', type: 'sel', options: [['lin', '乗算器型（線形）'], ['fet', 'トランジスタ型'], ['pot', 'デジタルポテンショ型']], def: 'lin' },
    { key: 'tie', label: '入力をフリー網とクランプ網で共通にする', type: 'bool', def: 1 },
    { key: 'Glo', label: '初期値の下限', unit: '', def: 1 },
    { key: 'Ghi', label: '初期値の上限', unit: '', def: 5 },
    { key: 'seed', label: '初期値の乱数の種', type: 'int', def: 1 },
    { key: 'R0', label: '充電抵抗 R0（学習の速さ）', unit: 'Ω', def: 1000 },
    { key: 'C0', label: '記憶キャパシタ C0（学習の速さ）', unit: 'F', def: 1e-6 }
  ],
  defaults: { N: 2, M: 2, edge: 'lin', tie: 1, Glo: 1, Ghi: 5, seed: 1, R0: 1000, C0: 1e-6 },
  desc: 'N 本の入力線と M 本の出力線を格子に組み、すべての交点に自己学習エッジ（ツインエッジ）を 1 個ずつ置いた層。ソフトウェアのニューラルネットワークでいう「全結合層の重み行列」にあたる。出力線の電圧は、つながった入力の電圧をコンダクタンスで重みづけした平均になる。記号の中の小さなマス目は、各エッジがいま覚えている値（濃いほど導通が大きい）。',
  law: 'V(出力 j) = Σᵢ gᵢⱼ V(入力 i) / Σᵢ gᵢⱼ　（出力線に他の素子がつながっていないとき）',
  grid: p => [p.N | 0, p.M | 0],
  build(p) {
    const b = B(), N = Math.max(1, Math.min(12, p.N | 0)), M = Math.max(1, Math.min(12, p.M | 0));
    const r = NNC.rng((p.seed | 0) * 97 + N * 13 + M);
    const x0 = 320, y0 = 140, dx = 240, dy = 100;
    const etype = p.edge === 'fet' ? 'M:cl_edge_fet' : (p.edge === 'pot' ? 'M:cl_edge_pot' : 'M:cl_edge_lin');
    const rowF = [], rowC = [], colF = [], colC = [];
    for (let i = 0; i < N; i++) {
      const y = y0 + i * dy;
      for (let j = 0; j < M; j++) {
        const x = x0 + j * dx;
        const g0 = p.Glo + (p.Ghi - p.Glo) * r();
        const ep = p.edge === 'pot' ? { pos0: Math.round(20 + 88 * r()) } : (p.edge === 'fet' ? { G0: g0, R0: p.R0, C0: p.C0 } : { G0: g0, R0: p.R0, C0: p.C0 });
        const e = b.add(etype, x, y, ep, 0, 'E' + (i + 1) + '_' + (j + 1));
        const nf = b.add('NODE', x - 80, y - 30, {}, 0, 'rf' + i + '_' + j), nc = b.add('NODE', x - 100, y + 30, {}, 0, 'rc' + i + '_' + j);
        b.wire(e + '.aF', nf + '.t', [[x - 80, y - 10]]); b.wire(e + '.aC', nc + '.t', [[x - 100, y + 10]]);
        if (j > 0) { b.wire(rowF[j - 1] + '.t', nf + '.t'); b.wire(rowC[j - 1] + '.t', nc + '.t'); }
        rowF[j] = nf; rowC[j] = nc;
        const cf = b.add('NODE', x + 90, y - 10, {}, 0, 'cf' + i + '_' + j), cc = b.add('NODE', x + 110, y + 10, {}, 0, 'cc' + i + '_' + j);
        b.wire(e + '.bF', cf + '.t'); b.wire(e + '.bC', cc + '.t');
        if (i > 0) { b.wire(colF[j] + '.t', cf + '.t'); b.wire(colC[j] + '.t', cc + '.t'); }
        colF[j] = cf; colC[j] = cc;
      }
      if (p.tie) {
        const pt = b.port('in' + (i + 1), x0 - 170, y, 'L', i, null, '入力 ' + (i + 1) + '（フリー網とクランプ網で共通）');
        b.wire(pt + '.t', rowF[0] + '.t', [[x0 - 130, y], [x0 - 130, y - 30]]); b.wire(pt + '.t', rowC[0] + '.t', [[x0 - 130, y], [x0 - 130, y + 30]]);
      } else {
        b.port('inF' + (i + 1), x0 - 170, y - 30, 'L', 2 * i, rowF[0] + '.t', '入力 ' + (i + 1) + '（フリー網）');
        b.port('inC' + (i + 1), x0 - 170, y + 30, 'L', 2 * i + 1, rowC[0] + '.t', '入力 ' + (i + 1) + '（クランプ網）');
      }
    }
    const yb = y0 + N * dy;
    for (let j = 0; j < M; j++) {
      const x = x0 + j * dx;
      b.port('oF' + (j + 1), x + 90, yb, 'R', 2 * j, colF[j] + '.t', '出力 ' + (j + 1) + '（フリー網）');
      b.port('oC' + (j + 1), x + 110, yb + 30, 'R', 2 * j + 1, colC[j] + '.t', '出力 ' + (j + 1) + '（クランプ網）');
    }
    b.text(x0 - 170, 60, '横の線 = 入力、縦の線 = 出力。交点ごとにツインエッジが 1 個（上の線がフリー網、下の線がクランプ網）', 12);
    return b.doc();
  }
});

/* ---------------------------------------------------------------------------
 * メモリスタ・クロスバーと、その周辺回路（Prezioso ら 2015 の方式）
 * ------------------------------------------------------------------------- */
def('mem_xbar', {
  name: 'メモリスタ・クロスバー', short: p => `クロスバー ${p.N}×${p.M}`, cat: 'synapse', w: 100,
  ref: 'prezioso2015',
  params: [
    { key: 'N', label: '行（入力線）の本数', type: 'int', def: 3, min: 1, max: 12 },
    { key: 'M', label: '列（出力線）の本数', type: 'int', def: 2, min: 1, max: 12 },
    { key: 'Gon', label: '最大のコンダクタンス', unit: 'S', def: 100e-6 },
    { key: 'Goff', label: '最小のコンダクタンス', unit: 'S', def: 10e-6 },
    { key: 'Vth', label: '書き込みが始まる電圧', unit: 'V', def: 1.0 },
    { key: 'k', label: '書き込みの速さ', unit: '1/(V·s)', def: 100 },
    { key: 'seed', label: '初期値の乱数の種', type: 'int', def: 1 }
  ],
  defaults: { N: 3, M: 2, Gon: 100e-6, Goff: 10e-6, Vth: 1.0, k: 100, seed: 1 },
  desc: '横の線（行）と縦の線（列）の交点すべてに、メモリスタを 1 個ずつ挟んだ格子。行に電圧をかけ、列を 0 V に保つと、列に流れ込む電流は「行の電圧 × 交点のコンダクタンス」の合計になる。つまり、オームの法則とキルヒホッフの法則だけで行列とベクトルの掛け算ができる。メモリスタの両端にしきい値より大きい電圧がかかると、そのメモリスタだけコンダクタンスが変わる。行と列に半分ずつの電圧をかければ、狙った交点だけを書き換えられる（V/2 方式）。',
  law: 'I(列 i) = Σⱼ Gⱼᵢ · V(行 j)　（列を 0 V に保ったとき）',
  grid: p => [p.N | 0, p.M | 0],
  build(p) {
    const b = B(), N = Math.max(1, Math.min(12, p.N | 0)), M = Math.max(1, Math.min(12, p.M | 0));
    const r = NNC.rng((p.seed | 0) * 131 + N * 17 + M);
    const x0 = 300, y0 = 120, dx = 100, dy = 70, rn = [], cn = [];
    for (let i = 0; i < N; i++) {
      const y = y0 + i * dy;
      for (let j = 0; j < M; j++) {
        const x = x0 + j * dx;
        const m = b.add('MEM', x, y + 30, { Gon: p.Gon, Goff: p.Goff, Vp: p.Vth, Vn: p.Vth, k: p.k, w0: 0.25 + 0.5 * r(), window: 1 }, 0, 'M' + (i + 1) + '_' + (j + 1));
        const a = b.add('NODE', x - 30, y, {}, 0, 'r' + i + '_' + j), c = b.add('NODE', x + 40, y + 30, {}, 0, 'c' + i + '_' + j);
        b.wire(m + '.p', a + '.t'); b.wire(m + '.n', c + '.t');
        if (j > 0) b.wire(rn[j - 1] + '.t', a + '.t'); else b.port('r' + (i + 1), x0 - 100, y, 'L', i, a + '.t', '行 ' + (i + 1) + '（入力線）');
        rn[j] = a;
        if (i > 0) b.wire(cn[j] + '.t', c + '.t');
        cn[j] = c;
      }
    }
    for (let j = 0; j < M; j++) { const pt = b.add('PORT', x0 + j * dx + 40, y0 + N * dy + 20, { name: 'c' + (j + 1), side: 'R', order: j, desc: '列 ' + (j + 1) + '（出力線）' }, 3, 'P_c' + (j + 1)); b.wire(cn[j] + '.t', pt + '.t'); }
    b.text(x0 - 100, 60, '横の線 = 行（入力）、縦の線 = 列（出力）。交点ごとにメモリスタが 1 個', 12);
    return b.doc();
  }
});

def('xbar_row', {
  name: '行ドライバ（クロスバーの入力側）', short: '行ドライバ', cat: 'synapse', w: 100, h: 40,
  ref: 'prezioso2015',
  params: [], defaults: {},
  desc: 'クロスバーの行 1 本を駆動する回路。入力 X が High（画素が黒）のとき、行を全体共通の「行電圧の線 VROW」につなぐ。Low のときは 0 V につなぐ。VROW は、読み出しのとき +0.1 V、書き込み（増やす）のとき +0.65 V、書き込み（減らす）のとき −0.65 V になる。アナログスイッチ 2 個だけでできている。',
  law: 'V(OUT) = X が High なら V(VROW)、Low なら 0 V',
  build() {
    const b = B();
    const s1 = b.add('SW', 300, 120, { Ron: 1, Roff: 1e9 }, 0, 'S1'), s2 = b.add('SW', 300, 220, { Ron: 1, Roff: 1e9, invert: 1 }, 0, 'S2');
    b.net(s1 + '.a', 'VROW', 220, 120, true, 2); b.gnd(s2 + '.a', 250, 250);
    const n = b.add('NODE', 380, 120, {}, 0, 'n1');
    b.wire(s1 + '.b', n + '.t'); b.wire(s2 + '.b', n + '.t', [[380, 220]]);
    const px = b.port('X', 160, 60, 'L', 0, s1 + '.c', '入力（0 V = 白、5 V = 黒）');
    b.wire(px + '.t', s2 + '.c', [[200, 60], [200, 180], [300, 180]]);
    b.port('OUT', 160, 300, 'R', 0, null, 'クロスバーの行へ'); b.net('P_OUT.t', 'OUT', 180, 300, false, 0); b.net(n + '.t', 'OUT', 420, 120, false, 0);
    return b.doc();
  }
});

def('xbar_col', {
  name: '列の読み書き回路（出力ニューロン + 更新の判定）', short: '読み書き回路', cat: 'synapse', w: 120,
  ref: 'prezioso2015',
  params: [{ key: 'Rf', label: '電流→電圧の変換抵抗 Rf', unit: 'Ω', def: 20e3 }],
  defaults: { Rf: 20e3 },
  desc: 'クロスバーの列 2 本（A と B）を受け持つ回路。重みは「A のコンダクタンス − B のコンダクタンス」で表す。①読み出し（READ が High）: 2 個のオペアンプが列を 0 V に保ちながら電流を電圧に変え、OUT = Rf ×（A の電流 − B の電流）を出す。その電圧をスイッチとキャパシタで覚えておく（サンプル & ホールド）。②判定: 比較器 2 個と論理ゲート 2 個が、覚えた出力と教師電圧 T から「増やす（UP）」「減らす（DN）」を決める。教師が正なのに出力が教師より低ければ UP、教師が負なのに出力が教師より高ければ DN、それ以外は何もしない。③書き込み: オペアンプの帰還をスイッチで短絡してフォロワに切り替え、UP / DN に応じて列を全体共通の書き込み電圧の線（VSETC・VRSTC）につなぐ。行ドライバの電圧と合わせて、しきい値を超えた交点だけが書き換わる。',
  law: 'OUT = Rf (I_A − I_B)　／　UP = (T > 0) かつ (OUT < T)、DN = (T < 0) かつ (OUT > T)',
  apply(p) { return { Rf1: { R: p.Rf }, Rf2: { R: p.Rf }, Rs: { R: p.Rf } }; },
  build(p) {
    const b = B(), oa = { A: 1e5, Vhi: 12, Vlo: -12 }, cmp = { A: 1e5, Vhi: 5, Vlo: 0 }, sw = { Ron: 1, Roff: 1e9 };
    // --- 電流 → 電圧（2 段で差を取る）
    const U1 = b.add('OPAMP', 320, 130, oa, 0, 'U1'), U2 = b.add('OPAMP', 600, 130, oa, 0, 'U2');
    const Rf1 = b.add('R', 320, 60, { R: p.Rf }, 0, 'Rf1'), Rf2 = b.add('R', 600, 60, { R: p.Rf }, 0, 'Rf2'), Rs = b.add('R', 460, 120, { R: p.Rf }, 0, 'Rs');
    const B1 = b.add('SW', 320, 20, Object.assign({ invert: 1 }, sw), 0, 'B1'), B2 = b.add('SW', 600, 20, Object.assign({ invert: 1 }, sw), 0, 'B2');
    const nA = b.add('NODE', 260, 120, {}, 0, 'nA'), oA = b.add('NODE', 390, 130, {}, 0, 'oA'), nB = b.add('NODE', 540, 120, {}, 0, 'nB'), oB = b.add('NODE', 670, 130, {}, 0, 'oB');
    b.wire(U1 + '.n', nA + '.t'); b.wire(U1 + '.o', oA + '.t'); b.wire(U2 + '.n', nB + '.t'); b.wire(U2 + '.o', oB + '.t');
    b.wire(Rf1 + '.a', nA + '.t', [[260, 60]]); b.wire(Rf1 + '.b', oA + '.t', [[390, 60]]); b.wire(B1 + '.a', nA + '.t', [[260, 20]]); b.wire(B1 + '.b', oA + '.t', [[390, 20]]);
    b.wire(Rf2 + '.a', nB + '.t', [[540, 60]]); b.wire(Rf2 + '.b', oB + '.t', [[670, 60]]); b.wire(B2 + '.a', nB + '.t', [[540, 20]]); b.wire(B2 + '.b', oB + '.t', [[670, 20]]);
    b.wire(oA + '.t', Rs + '.a', [[390, 120]]); b.wire(Rs + '.b', nB + '.t');
    b.net(B1 + '.c', 'READ', 320, -30, true, 3); b.net(B2 + '.c', 'READ', 600, -30, true, 3);
    b.port('A', 160, 120, 'L', 0, nA + '.t', 'クロスバーの列 A（重みの ＋ 側）');
    b.port('B', 160, 220, 'L', 1, null, 'クロスバーの列 B（重みの − 側）'); b.net('P_B.t', 'colB', 180, 220, false, 0); b.net(nB + '.t', 'colB', 540, 170, false, 1);
    b.net(U1 + '.p', 'refA', 270, 170, false, 1); b.net(U2 + '.p', 'refB', 570, 190, false, 1);
    b.net(oB + '.t', 'OUT', 710, 130, false, 0);
    b.port('OUT', 160, 280, 'R', 0, null, '出力電圧'); b.net('P_OUT.t', 'OUT', 180, 280, false, 0);
    b.port('T', 160, 340, 'R', 1, null, '教師電圧（正解なら正、不正解なら負）'); b.net('P_T.t', 'T', 180, 340, false, 0);
    // --- サンプル & ホールド
    const SH = b.add('SW', 860, 130, { Ron: 100, Roff: 1e9 }, 0, 'SH'), CH = b.add('C', 940, 180, { C: 10e-9, ic: 0 }, 1, 'CH');
    b.net(SH + '.a', 'OUT', 800, 130, false, 2); b.net(SH + '.c', 'READ', 860, 80, true, 3);
    b.wire(SH + '.b', CH + '.a', [[940, 130]]); b.gnd(CH + '.b', 940, 230); b.net(CH + '.a', 'HOLD', 980, 130, false, 0);
    // --- 更新の判定
    const C1 = b.add('OPAMP', 320, 400, cmp, 0, 'C1'), C2 = b.add('OPAMP', 320, 500, cmp, 0, 'C2');
    b.net(C1 + '.p', 'T', 260, 410, false, 2); b.gnd(C1 + '.n', 270, 370, 2);
    b.net(C2 + '.p', 'T', 260, 510, false, 2); b.net(C2 + '.n', 'HOLD', 260, 490, false, 2);
    const GA = b.add('GATE', 480, 400, { kind: 'AND' }, 0, 'G1'), GN = b.add('GATE', 480, 500, { kind: 'NOR' }, 0, 'G2');
    const j1 = b.add('NODE', 400, 390, {}, 0, 'j1'), j2 = b.add('NODE', 420, 510, {}, 0, 'j2');
    b.wire(C1 + '.o', j1 + '.t'); b.wire(j1 + '.t', GA + '.a'); b.wire(j1 + '.t', GN + '.a', [[400, 490]]);
    b.wire(C2 + '.o', j2 + '.t'); b.wire(j2 + '.t', GN + '.b'); b.wire(j2 + '.t', GA + '.b', [[420, 410]]);
    b.net(GA + '.o', 'UP', 540, 400, false, 0); b.net(GN + '.o', 'DN', 540, 500, false, 0);
    // --- 書き込みのときに列へかける電圧を選ぶ
    function sel(x, name, cSet, cRst) {
      const a = b.add('SW', x, 400, sw, 0, 'S' + name + '1'), c = b.add('SW', x, 500, sw, 0, 'S' + name + '2'), r = b.add('R', x + 110, 500, { R: 10e3 }, 1, 'Rp' + name);
      b.net(a + '.a', 'VSETC', x - 80, 400, true, 2); b.net(c + '.a', 'VRSTC', x - 80, 500, true, 2);
      b.net(a + '.c', cSet, x, 350, false, 3); b.net(c + '.c', cRst, x, 450, false, 3);
      const n = b.add('NODE', x + 110, 400, {}, 0, 'q' + name);
      b.wire(a + '.b', n + '.t'); b.wire(c + '.b', n + '.t', [[x + 70, 500], [x + 70, 400]]); b.wire(r + '.a', n + '.t'); b.gnd(r + '.b', x + 110, 550);
      b.net(n + '.t', 'ref' + name, x + 150, 400, false, 0);
    }
    sel(760, 'A', 'UP', 'DN'); sel(1160, 'B', 'DN', 'UP');
    b.text(160, -70, '上: 電流を電圧に変える回路とサンプル & ホールド　下: 更新の判定（UP / DN）と、書き込み電圧の選択', 11);
    return b.doc();
  }
});

/* ---------------------------------------------------------------------------
 * ホップフィールドネットワークのニューロン（Hopfield 1984 のアンプ + RC）
 * ------------------------------------------------------------------------- */
def('hop_neuron', {
  name: 'ホップフィールドのニューロン', short: 'ニューロン', cat: 'neuron', w: 100,
  ref: 'cai2020',
  params: [{ key: 'C', label: 'キャパシタ', unit: 'F', def: 100e-9 }, { key: 'gain', label: 'アンプの増幅率', unit: '倍', def: 10 }],
  defaults: { C: 100e-9, gain: 10 },
  desc: '入力節点 U にキャパシタと抵抗をつなぎ、その電圧を、出力が ±1 V で頭打ちになるアンプで増幅して V に出す。もう 1 個のアンプで符号を反転した −V も出す（負の重みを抵抗だけで作るため）。合図 INIT が High の間は、スイッチが U を初期値 X につなぐ。Low になると U は他のニューロンから抵抗を通って流れ込む電流だけで動く。Hopfield (1984) の連続時間モデルと同じ構成。',
  law: 'C dU/dt = Σ 流れ込む電流 − U/R　／　V = ±1 V で頭打ちになる（増幅率 × U）　／　NV = −V',
  apply(p) { return { C1: { C: p.C }, Rf: { R: 1e3 * (Math.max(1.01, p.gain) - 1) } }; },
  build(p) {
    const b = B();
    const sw = b.add('SW', 240, 120, { Ron: 100, Roff: 1e9 }, 0, 'S1');
    b.port('X', 140, 120, 'L', 0, sw + '.a', '初期値（INIT が High の間だけ U につながる）'); b.net(sw + '.c', 'INIT', 240, 70, true, 3);
    const u = b.add('NODE', 320, 120, {}, 0, 'u'); b.wire(sw + '.b', u + '.t');
    const c = b.add('C', 320, 180, { C: p.C, ic: 0 }, 1, 'C1'), rl = b.add('R', 380, 180, { R: 100e3 }, 1, 'Rl');
    b.wire(c + '.a', u + '.t'); b.gnd(c + '.b', 320, 230); b.wire(rl + '.a', u + '.t', [[380, 120]]); b.gnd(rl + '.b', 380, 230);
    const a1 = b.add('OPAMP', 500, 110, { A: 1e5, Vhi: 1, Vlo: -1 }, 0, 'U1');
    b.wire(u + '.t', a1 + '.p', [[440, 120]]);
    const rf = b.add('R', 500, 40, { R: 1e3 * (p.gain - 1) }, 0, 'Rf'), rg = b.add('R', 440, 60, { R: 1e3 }, 1, 'Rg');
    const fb = b.add('NODE', 460, 100, {}, 0, 'fb'), o1 = b.add('NODE', 570, 110, {}, 0, 'o1');
    b.wire(a1 + '.n', fb + '.t'); b.wire(a1 + '.o', o1 + '.t'); b.wire(rf + '.a', fb + '.t', [[460, 40]]); b.wire(rf + '.b', o1 + '.t', [[570, 40]]);
    b.wire(rg + '.b', fb + '.t', [[440, 100]]); b.gnd(rg + '.a', 440, 20, 2);
    const r1 = b.add('R', 640, 110, { R: 10e3 }, 0, 'R1'), a2 = b.add('OPAMP', 760, 120, { A: 1e5, Vhi: 12, Vlo: -12 }, 0, 'U2'), r2 = b.add('R', 760, 50, { R: 10e3 }, 0, 'R2');
    const n2 = b.add('NODE', 700, 110, {}, 0, 'n2'), o2 = b.add('NODE', 830, 120, {}, 0, 'o2');
    b.wire(o1 + '.t', r1 + '.a'); b.wire(r1 + '.b', n2 + '.t'); b.wire(a2 + '.n', n2 + '.t'); b.gnd(a2 + '.p', 720, 160); b.wire(a2 + '.o', o2 + '.t');
    b.wire(r2 + '.a', n2 + '.t', [[700, 50]]); b.wire(r2 + '.b', o2 + '.t', [[830, 50]]);
    b.port('U', 140, 300, 'R', 0, null, '入力節点（他のニューロンからの抵抗をここにつなぐ）'); b.net('P_U.t', 'U', 160, 300, false, 0); b.net(u + '.t', 'U', 320, 90, false, 3);
    b.port('V', 140, 340, 'R', 1, null, '出力（−1〜+1 V）'); b.net('P_V.t', 'V', 160, 340, false, 0); b.net(o1 + '.t', 'V', 570, 160, false, 1);
    b.port('NV', 140, 380, 'R', 2, null, '反転した出力'); b.net('P_NV.t', 'NV', 160, 380, false, 0); b.net(o2 + '.t', 'NV', 870, 120, false, 0);
    return b.doc();
  }
});

})(typeof window !== 'undefined' ? window : globalThis);
