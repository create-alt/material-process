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
  name: 'ボルテージフォロワ', cat: 'amp', w: 80, h: 40,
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
  name: '反転加算アンプ（電流→電圧）', cat: 'amp', w: 80, h: 40,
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
  name: '反転増幅器', cat: 'amp', w: 80, h: 40,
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
  name: '差動増幅器', cat: 'amp', w: 80, h: 60,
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
  name: '自己学習エッジ（トランジスタ型）', cat: 'learn', w: 100, h: 60,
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
  name: '自己学習エッジ（乗算器型・線形）', cat: 'learn', w: 100, h: 60,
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

/* クランプ回路（単一出力）: O_C = O_F + η (L − O_F) をアナログ帰還で作り続ける */
def('cl_clamp', {
  name: 'クランプ回路（単一出力）', cat: 'learn', w: 100, h: 60,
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
    b.port('L', 520, 120, 'L', 1, rb + '.b', '教師電圧');
    b.port('OC', 500, 220, 'R', 0, u2 + '.o', 'クランプ網の出力節点（電圧を加える）');
    b.wire(u1 + '.n', u1 + '.o', [[170, 110], [170, 70], [250, 70], [250, 120]]);
    b.wire(u1 + '.o', ra + '.a'); b.wire(ra + '.b', rb + '.a');
    b.wire(u2 + '.p', ra + '.b', [[370, 230], [340, 230], [340, 170], [370, 170], [370, 120]]);
    b.wire(u2 + '.n', u2 + '.o', [[370, 210], [370, 180], [450, 180], [450, 220]]);
    return b.doc();
  }
});

/* クランプ回路（差動出力）: O = O⁺ − O⁻ を教師 L に寄せる */
def('cl_clamp_diff', {
  name: 'クランプ回路（差動出力）', cat: 'learn', w: 120, h: 80,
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
    b.port('L', 80, 280, 'L', 1, ri1 + '.a', '教師電圧 L（差動出力の目標）');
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
      b.port(pname, 1100, y + 80, 'R', order, u + '.o', 'クランプ網の出力節点');
    }
    mix(100, fp + '.o', Lp, 'p', 'OCp', 0);
    mix(480, fm + '.o', Lm, 'm', 'OCm', 1);
    return b.doc();
  }
});

})(typeof window !== 'undefined' ? window : globalThis);
