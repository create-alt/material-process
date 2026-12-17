/* ============================================================================
 * gallery.js — 有名なアーキテクチャの回路例（解説つき）
 * どの例も build() で回路図を組み立てて返す。画面の「回路例」から開ける。
 * ========================================================================== */
(function (root) {
'use strict';
const NNC = root.NNC = root.NNC || {};
const G = NNC.GALLERY = [];
const B = () => new NNC.DocBuilder();

/** 電源を横向き（＋が右）に縦に並べ、−側を 1 本の GND 線にまとめる */
function sourceColumn(b, x, y0, pitch, list) {
  const ids = [];
  list.forEach((p, k) => { ids.push(b.add('V', x, y0 + k * pitch, p, 1)); });
  for (let k = 1; k < ids.length; k++) b.wire(ids[k - 1] + '.n', ids[k] + '.n');
  b.gnd(ids[ids.length - 1] + '.n', x - 30, y0 + (ids.length - 1) * pitch + 30);
  return ids;
}
/** 電源の列から、モジュール左側のピン（20 刻み）へ、線が重ならないように配線する */
function fanIn(b, srcIds, x, y0, pitch, modId, pinNames, pinX, pinY0) {
  const n = srcIds.length;
  srcIds.forEach((s, k) => {
    const sy = y0 + k * pitch, py = pinY0 + k * 20;
    const depth = k < n / 2 ? k : n - 1 - k;
    const vx = pinX - 20 - 10 * depth;
    b.wire(s + '.p', modId + '.' + pinNames[k], sy === py ? undefined : [[vx, sy], [vx, py]]);
  });
}

/* ---------------------------------------------------------------------------
 * 多層パーセプトロン（深層抵抗ネットワーク）
 * ------------------------------------------------------------------------- */
function mlp(opts) {
  const o = Object.assign({ H: 4, nIn: 2, vin: 2, seed: 3, eta: 0.5, L0: 0.2, gain: 1, R0: 1000, C0: 1e-6 }, opts || {});
  const b = B();
  const srcs = [];
  for (let i = 0; i < o.nIn; i++) { srcs.push({ kind: 'in', ch: i, scale: o.vin, offset: 0 }); srcs.push({ kind: 'in', ch: i, scale: -o.vin, offset: 0 }); }
  srcs.push({ kind: 'dc', V: o.vin / 2 }); srcs.push({ kind: 'dc', V: -o.vin / 2 });
  const N = srcs.length, H = o.H;
  const hh = Math.max(N, 2 * H) * 10, cy = Math.max(260, hh + 110), top = cy - Math.max(hh, 60) - 30;
  const sy0 = cy - (N - 1) * 20;
  const sIds = sourceColumn(b, 150, sy0, 40, srcs);
  const L1 = b.add('M:cl_layer', 350, cy, { N, M: H, edge: 'lin', tie: 1, Glo: 1, Ghi: 5, seed: o.seed, R0: o.R0, C0: o.C0 }, 0, 'L1');
  fanIn(b, sIds, 150, sy0, 40, L1, srcs.map((_, i) => 'in' + (i + 1)), 290, cy - (N - 1) * 10);
  const L2 = b.add('M:cl_layer', 730, cy, { N: H, M: 2, edge: 'lin', tie: 0, Glo: 1, Ghi: 5, seed: o.seed + 1, R0: o.R0, C0: o.C0 }, 0, 'L2');
  for (let j = 0; j < H; j++) {
    const y = cy - (H - 1) * 20 + j * 40;
    const nr = b.add('M:neuron_diode_twin', 540, y, { Vb: 0, gain: o.gain }, 0, 'N' + (j + 1));
    b.wire(L1 + '.oF' + (j + 1), nr + '.inF'); b.wire(L1 + '.oC' + (j + 1), nr + '.inC');
    b.wire(nr + '.outF', L2 + '.inF' + (j + 1)); b.wire(nr + '.outC', L2 + '.inC' + (j + 1));
  }
  const K = b.add('M:cl_clamp_diff', 930, cy, { eta: o.eta }, 0, 'K1');
  const j1 = b.add('NODE', 810, cy - 30), j2 = b.add('NODE', 830, cy + 10);
  b.wire(L2 + '.oF1', j1 + '.t'); b.wire(j1 + '.t', K + '.OFp');
  b.wire(L2 + '.oC1', K + '.OCp');
  b.wire(L2 + '.oF2', j2 + '.t'); b.wire(j2 + '.t', K + '.OFm');
  b.wire(L2 + '.oC2', K + '.OCm');
  const pr = b.add('DPROBE', 830, cy - 110, { role: 'out', ch: 0, scale: o.L0, offset: 0, name: '出力' }, 0, 'OUT');
  b.wire(j1 + '.t', pr + '.p', [[810, cy - 130]]); b.wire(j2 + '.t', pr + '.n');
  const tg = b.add('V', 1060, cy + 30, { kind: 'tg', ch: 0, scale: o.L0, offset: 0 }, 0, 'VT');
  b.wire(K + '.L', tg + '.p'); b.gnd(tg + '.n', 1060, cy + 70);
  const ck = b.add('V', 150, cy + Math.max(220, hh + 80), { kind: 'clk', clock: 'LEARN', hi: 5, lo: 0 }, 0, 'VCK');
  b.net(ck + '.p', 'LEARN', 190, cy + Math.max(220, hh + 80) - 30, true); b.gnd(ck + '.n', 150, cy + Math.max(220, hh + 80) + 40);
  b.text(100, Math.min(sy0 - 50, top), '入力（＋と − の両方）とバイアス');
  b.text(300, top, '第 1 層');
  b.text(500, top, 'ニューロン');
  b.text(680, top, '第 2 層');
  b.text(880, cy - 60, 'クランプ回路');
  b.text(1030, cy - 20, '教師');
  b.text(200, cy + Math.max(220, hh + 80) + 5, '学習 / 凍結の合図（全エッジ共通）');
  const d = b.doc();
  d.protocol = { dt: 1e-3, phases: [{ name: '提示して学習', steps: 1, clocks: { LEARN: 1 }, read: true }], evalClocks: { LEARN: 0 } };
  return d;
}

G.push({
  id: 'mlp', group: '学習する回路', name: '多層パーセプトロン（深層抵抗ネットワーク）', sub: 'ダイオード + 自己学習エッジ。XOR を学習する', task: 'xor',
  build: () => mlp({}),
  html: `
<h3>多層パーセプトロン（深層抵抗ネットワーク）</h3>
<p class="meta">もとにした研究: Kendall ら (2020) の非線形抵抗ネットワーク、Scellier (2024) の Deep Resistive Network、学習回路は Dillavou ら (2024)</p>
<p>ソフトウェアの多層パーセプトロン（入力層 → 隠れ層 → 出力層）を、そのまま回路に置き換えたもの。XOR のように「直線では分けられない」問題を、回路だけで学習する。</p>
<h4>ソフトウェアとの対応</h4>
<table>
<tr><th>ニューラルネットワーク</th><th>この回路</th></tr>
<tr><td>重み</td><td>抵抗のコンダクタンス（電流の通りやすさ）。値はキャパシタの電圧として覚える</td></tr>
<tr><td>重みつき和</td><td>キルヒホッフの電流則。節点の電圧は、つながった電圧の重みつき平均になる</td></tr>
<tr><td>活性化関数</td><td>逆並列ダイオード。電圧が約 ±0.4 V を超えると頭打ちになる</td></tr>
<tr><td>負の重み</td><td>抵抗は正の値しか取れないので、入力を x と −x の両方で与え、出力を 2 節点の差で読む</td></tr>
<tr><td>誤差逆伝播</td><td>なし。出力を正解に少し寄せた「クランプ網」をもう 1 枚用意し、2 枚の電圧の違いを各エッジが自分で比べる</td></tr>
</table>
<h4>学習のしくみ（Coupled Learning / 平衡伝播法）</h4>
<ol>
<li>同じ形のネットワークを 2 枚（フリー網とクランプ網）用意する。入力は両方に同じものを与える。</li>
<li>フリー網は何も強制されず、電圧が自然に落ち着く。これが「今の答え」。</li>
<li>クランプ回路が、クランプ網の出力を「今の答えを正解のほうへ η だけ寄せた電圧」に固定する。</li>
<li>各エッジは、自分の両端の電圧降下をフリー側（V_F）とクランプ側（V_C）で比べる。フリー側のほうが大きければ導通を上げ、クランプ側のほうが大きければ下げる（dG/dt ∝ V_F² − V_C²）。</li>
</ol>
<p>各エッジは自分の両端の電圧しか見ていないのに、全体としては誤差が減る方向（勾配降下に近い方向）に動く。重みを計算して書き込む計算機はどこにもない。</p>
<h4>見どころ</h4>
<ul>
<li>「学習を始める」を押すと、右の「出力の地図」が XOR の市松模様に変わっていく。</li>
<li>層のモジュールをダブルクリックすると、中のエッジの格子が見える。さらにエッジをダブルクリックすると、乗算器とキャパシタでできた学習回路が見える。</li>
<li>ニューロン（ダイオード）を外して直結すると、XOR は学習できなくなる（線形になるため）。</li>
</ul>
<h4>論文との違い</h4>
<p>Kendall らは抵抗値の更新を計算機で行い、回路化は提案にとどめている。ここでは Dillavou らの帰還回路（乗算器 + キャパシタ）を各エッジに持たせ、更新まで回路で行っている。ナッジは電流の注入ではなく、電圧の固定（Coupled Learning の方式）で与えている。素子の値はこのシミュレータ用に選んだもので、論文の値ではない。</p>`
});

/* ---------------------------------------------------------------------------
 * 線形の自己学習ネットワーク（デジタルポテンショメータ）
 * ------------------------------------------------------------------------- */
function linearPot(opts) {
  const o = Object.assign({ eta: 0.5, seed: 2 }, opts || {});
  const b = B();
  const srcs = [{ kind: 'in', ch: 0, scale: 1, offset: 0 }, { kind: 'in', ch: 1, scale: 1, offset: 0 }, { kind: 'dc', V: 0 }];
  const cy = 260, sy0 = cy - 40;
  const sIds = sourceColumn(b, 150, sy0, 40, srcs);
  const L1 = b.add('M:cl_layer', 350, cy, { N: 3, M: 2, edge: 'pot', tie: 1, seed: o.seed }, 0, 'L1');
  fanIn(b, sIds, 150, sy0, 40, L1, ['in1', 'in2', 'in3'], 290, cy - 20);
  for (let j = 0; j < 2; j++) {
    const y = cy - 80 + j * 160;
    const K = b.add('M:cl_clamp', 620, y, { eta: o.eta }, 0, 'K' + (j + 1));
    const n = b.add('NODE', 480, y - 10, {}, 0, 'J' + (j + 1));
    b.wire(L1 + '.oF' + (j + 1), n + '.t', [[440 + 20 * j, cy - 30 + 40 * j], [440 + 20 * j, y - 10]]);
    b.wire(n + '.t', K + '.OF');
    b.wire(L1 + '.oC' + (j + 1), K + '.OC', [[460 - 20 * j + 60 * j, cy - 10 + 40 * j], [460 - 20 * j + 60 * j, y + 10]]);
    const pr = b.add('PROBE', 480, y - 10, { role: 'out', ch: j, scale: 1, offset: 0, name: '出力 ' + (j + 1) }, 0, 'OUT' + (j + 1));
    b.wire(n + '.t', pr + '.t');
    const tg = b.add('V', 780, y + 30, { kind: 'tg', ch: j, scale: 1, offset: 0 }, 0, 'VT' + (j + 1));
    b.wire(K + '.L', tg + '.p', [[780, y]]); b.gnd(tg + '.n', 780, y + 70);
  }
  const ck = b.add('V', 150, cy + 190, { kind: 'clk', clock: 'CLK', hi: 5, lo: 0 }, 0, 'VCK');
  b.net(ck + '.p', 'CLK', 190, cy + 160, true); b.gnd(ck + '.n', 150, cy + 230);
  b.text(100, sy0 - 50, '入力 2 個と、基準の 0 V');
  b.text(290, cy - 70, '可変抵抗の格子（3×2）');
  b.text(580, cy - 140, 'クランプ回路');
  b.text(760, cy - 100, '教師');
  b.text(200, cy + 195, '更新の合図（立ち上がるたびに全エッジが 1 段動く）');
  const d = b.doc();
  d.protocol = { dt: 1e-3, phases: [{ name: '提示', steps: 1, clocks: {}, read: true }, { name: '更新', steps: 1, clocks: { CLK: 1 } }], evalClocks: {} };
  return d;
}
G.push({
  id: 'linear', group: '学習する回路', name: '線形の自己学習ネットワーク', sub: '可変抵抗 + 比較器 + XOR（Dillavou 2021 の方式）',
  task: 'reg2', testSteps: 3000, expect: (a, b) => b.loss < a.loss * 0.2,
  build: () => linearPot({}),
  html: `<h3>線形の自己学習ネットワーク</h3>
<p class="meta">もとにした研究: Dillavou, Stern, Liu, Durian (2022) "Demonstration of Decentralized, Physics-Driven Learning"（→ 先行研究）</p>
<p><b>何をする回路か。</b> 抵抗だけでできたネットワークは、出力の電圧が入力の電圧の「重みつき平均」になる。その重み（抵抗値）を、回路自身が 1 段ずつ変えて、目標の足し算・定数倍（線形回帰）を学習する。ソフトウェアでいうと、活性化関数のない 1 層のネットワーク（ADALINE）にあたる。</p>
<p><b>しくみ。</b> 同じ形の抵抗ネットワークを 2 枚重ねて使う（フリー網とクランプ網）。フリー網は入力だけを与えたときの答えを出す。クランプ網は、出力を「フリー網の答えを正解のほうへ η だけ寄せた電圧」に固定する。各エッジは自分の両端の電圧差を 2 枚で比べ、クランプ網のほうが大きければ抵抗を上げ（電流を減らし）、小さければ下げる。これは Coupled Learning の式 dG/dt ∝ V_F² − V_C² の符号だけを使った更新で、エッジは自分の両端の電圧しか見ていない。</p>
<table><tr><th>ソフトウェアの部品</th><th>この回路での実体</th></tr>
<tr><td>重み</td><td>128 段のデジタルポテンショメータの抵抗値（100 Ω〜100 kΩ）</td></tr>
<tr><td>順伝播</td><td>キルヒホッフの法則（回路が勝手に解く）</td></tr>
<tr><td>誤差の計算</td><td>クランプ回路（フォロワ 2 個と抵抗 2 本）</td></tr>
<tr><td>重みの更新</td><td>比較器 2 個と XOR ゲート 1 個</td></tr></table>
<p><b>見どころ。</b> 「更新」の段階で CLK が立ち上がるたびに、全エッジが必ず 1 段動く（止まることができない）。そのため誤差は 0 まで下がらず、ある高さで細かく揺れ続ける。元の論文でも同じ「誤差の床」が報告されている。</p>
<p><b>元の実験との違い。</b> 論文のネットワークは 9 節点・16 エッジの網目だが、ここでは見やすいように入力 3 本（x1・x2・0 V）× 出力 2 本の格子（6 エッジ）にした。論文ではクランプ電圧を外部の装置が計算して与えているが、ここでは Dillavou ら (2024) のアナログのクランプ回路を使い、計算機なしで完結させている。XOR のような非線形の課題は、この回路では原理的に学習できない（タスクを XOR に替えて確かめられる）。</p>`
});

/* ---------------------------------------------------------------------------
 * パーセプトロン（メモリスタ・クロスバー）
 * ------------------------------------------------------------------------- */
function perceptron(opts) {
  const o = Object.assign({ seed: 1, vr: 0.1, vw: 0.65, m: 0.2 }, opts || {});
  const b = B(), N = 10, y0 = 80;
  const ids = [];
  for (let j = 0; j < N; j++) ids.push(b.add('V', 120, y0 + j * 60, j < 9 ? { kind: 'in', ch: j, scale: 2.5, offset: 2.5 } : { kind: 'dc', V: 5 }, 1, j < 9 ? 'X' + (j + 1) : 'XB'));
  for (let k = 1; k < N; k++) b.wire(ids[k - 1] + '.n', ids[k] + '.n');
  b.gnd(ids[N - 1] + '.n', 90, y0 + (N - 1) * 60 + 30);
  const cyX = y0 + (N - 1) * 30;
  const X = b.add('M:mem_xbar', 480, cyX, { N, M: 6, seed: o.seed }, 0, 'XB1');
  for (let j = 0; j < N; j++) {
    const rd = b.add('M:xbar_row', 260, y0 + j * 60, {}, 0, 'RD' + (j + 1));
    b.wire(ids[j] + '.p', rd + '.X');
    const py = cyX - (N - 1) * 10 + j * 20, vx = 350 + 8 * (j < N / 2 ? j : N - 1 - j);
    b.wire(rd + '.OUT', X + '.r' + (j + 1), [[vx, y0 + j * 60], [vx, py]]);
  }
  for (let i = 0; i < 3; i++) {
    const y = cyX - 200 + i * 200;
    const K = b.add('M:xbar_col', 720, y, {}, 0, 'CL' + (i + 1));
    const pA = cyX - 50 + (2 * i) * 20, pB = pA + 20, vx = 570 + 16 * (2 - i);
    b.wire(X + '.c' + (2 * i + 1), K + '.A', [[vx + 8, pA], [vx + 8, y - 10]]);
    b.wire(X + '.c' + (2 * i + 2), K + '.B', [[vx, pB], [vx, y + 10]]);
    const n = b.add('NODE', 840, y - 10, {}, 0, 'JO' + (i + 1));
    b.wire(K + '.OUT', n + '.t');
    const pr = b.add('PROBE', 840, y - 10, { role: 'out', ch: i, scale: o.m, offset: 0, name: ['z', 'v', 'n'][i] }, 0, 'OUT' + (i + 1));
    b.wire(n + '.t', pr + '.t');
    const tg = b.add('V', 920, y + 50, { kind: 'tg', ch: i, scale: o.m, offset: 0 }, 0, 'VT' + (i + 1));
    b.wire(K + '.T', tg + '.p', [[920, y + 10]]); b.gnd(tg + '.n', 920, y + 90);
  }
  // 全体共通の線: 行の電圧、列の書き込み電圧、読み出しの合図
  const gy = y0 + N * 60 + 60;
  const v1 = b.add('V', 200, gy + 60, { kind: 'dc', V: o.vr }, 0, 'VR'), v2 = b.add('V', 200, gy, { kind: 'clk', clock: 'SET', hi: o.vw - o.vr, lo: 0 }, 0, 'VS'), v3 = b.add('V', 200, gy - 60, { kind: 'clk', clock: 'RST', hi: -o.vw - o.vr, lo: 0 }, 0, 'VRS');
  b.gnd(v1 + '.n', 200, gy + 100); b.wire(v1 + '.p', v2 + '.n'); b.wire(v2 + '.p', v3 + '.n'); b.net(v3 + '.p', 'VROW', 240, gy - 100, true);
  const v4 = b.add('V', 420, gy, { kind: 'clk', clock: 'SET', hi: -o.vw, lo: 0 }, 0, 'VSC'); b.gnd(v4 + '.n', 420, gy + 40); b.net(v4 + '.p', 'VSETC', 460, gy - 40, true);
  const v5 = b.add('V', 600, gy, { kind: 'clk', clock: 'RST', hi: o.vw, lo: 0 }, 0, 'VRC'); b.gnd(v5 + '.n', 600, gy + 40); b.net(v5 + '.p', 'VRSTC', 640, gy - 40, true);
  const v6 = b.add('V', 780, gy, { kind: 'clk', clock: 'READ', hi: 5, lo: 0 }, 0, 'VRD'); b.gnd(v6 + '.n', 780, gy + 40); b.net(v6 + '.p', 'READ', 820, gy - 40, true);
  b.text(80, y0 - 50, '画素 9 個（黒 = 5 V）とバイアス');
  b.text(300, y0 - 50, '行ドライバ'); b.text(430, cyX - 130, 'クロスバー（10×6）'); b.text(670, cyX - 270, '列の読み書き回路'); b.text(900, cyX - 230, '教師');
  b.text(160, gy + 130, '行の電圧 VROW（読み 0.1 V／増やす +0.65 V／減らす −0.65 V）、列の書き込み電圧、読み出しの合図');
  const d = b.doc();
  d.protocol = { dt: 5e-4, phases: [{ name: '読み出し', steps: 1, clocks: { READ: 1 }, read: true }, { name: '増やす書き込み', steps: 1, clocks: { SET: 1 } }, { name: '減らす書き込み', steps: 1, clocks: { RST: 1 } }], evalClocks: { READ: 1 } };
  return d;
}
G.push({
  id: 'perceptron', group: '学習する回路', name: 'パーセプトロン（メモリスタ・クロスバー）', sub: '3×3 画素の文字を 3 種類に分ける（Prezioso 2015 の方式）',
  task: 'pix3', testSteps: 1500, expect: (a, b) => b.acc >= 0.9,
  build: () => perceptron({}),
  html: `<h3>パーセプトロン（メモリスタ・クロスバー）</h3>
<p class="meta">もとにした研究: Prezioso ほか (2015) "Training and operation of an integrated neuromorphic network based on metal-oxide memristors"（→ 先行研究）</p>
<p><b>何をする回路か。</b> 1 層だけのニューラルネットワーク（パーセプトロン）。3×3 画素の白黒画像 30 枚を「z」「v」「n」の 3 種類に分ける。入力は画素 9 個とバイアス 1 個の計 10 本、出力は 3 個。</p>
<p><b>しくみ。</b> 重みは、行と列の交点にあるメモリスタのコンダクタンス。1 個の重みを 2 個のメモリスタの差（G_A − G_B）で表すので、10 行 × 6 列 = 60 個のメモリスタを使う。</p>
<ol><li><b>読み出し</b>: 黒い画素の行に 0.1 V をかける。列に流れる電流の合計が、そのまま「重み × 入力」の合計になる。列の回路がこれを電圧に変える。</li>
<li><b>判定</b>: 各列の回路が、出力と教師電圧を比べて「重みを増やす」「減らす」「何もしない」を決める。比較器 2 個と論理ゲート 2 個だけ。</li>
<li><b>書き込み</b>: 黒い画素の行に +0.65 V、増やしたい列に −0.65 V をかける。交点のメモリスタにだけ 1.3 V がかかり、しきい値（1.0 V）を超えてコンダクタンスが上がる。片方だけがかかった交点は 0.65 V なので変わらない（V/2 方式）。次に符号を逆にして、減らしたい交点を書き換える。</li></ol>
<p>1 回の書き込みで動く量は誤差の大きさによらず一定で、向きだけが誤差で決まる。これは元の論文の「マンハッタン則」と同じ考え方。</p>
<table><tr><th>ソフトウェアの部品</th><th>この回路での実体</th></tr>
<tr><td>重み行列</td><td>メモリスタのクロスバー（差動ペア）</td></tr>
<tr><td>行列 × ベクトル</td><td>オームの法則とキルヒホッフの法則</td></tr>
<tr><td>誤差の符号</td><td>比較器 + AND / NOR ゲート</td></tr>
<tr><td>重みの更新</td><td>しきい値を超える電圧パルス</td></tr></table>
<p><b>元の実験との違い。</b> 論文は 1 エポックぶんの誤差を計算機で合計してから書き込む（バッチ学習）。ここでは計算機を使わずに済むよう、1 枚見せるたびに回路が判定して書き込む方式にした。出力も論文の tanh ではなく、「正しい側に十分出ていれば更新しない」という比較器の判定に置き換えている。入力電圧は論文の ±0.1 V ではなく 0 V / 0.1 V にして、書き込みを 2 回（増やす・減らす）で済ませている。</p>`
});

/* ---------------------------------------------------------------------------
 * トランジスタの自己学習ネットワーク（Dillavou ら 2023 の 4×4 周期格子）
 * ------------------------------------------------------------------------- */
function fetLattice(opts) {
  const o = Object.assign({ eta: 0.5, seed: 1, glo: 2, gw: 2, scale: 0.04, offset: 0, vin: 0.225, R0: 100, C0: 22e-6 }, opts || {});
  const b = B(), r = NNC.rng(o.seed * 7 + 3);
  const X = c => 420 + c * 260, Y = rr => 160 + rr * 140;
  const need = new Set(['0_0', '1_1', '1_3', '3_3', '3_1', '2_2']);
  for (let k = 0; k < 4; k++) { need.add('0_' + k); need.add(k + '_0'); }
  const nF = {}, nC = {};
  for (let rr = 0; rr < 4; rr++) for (let c = 0; c < 4; c++) {
    const k = rr + '_' + c;
    nF[k] = b.add('NODE', X(c) - 10, Y(rr) - 10, {}, 0, 'F' + k); nC[k] = b.add('NODE', X(c) + 10, Y(rr) + 10, {}, 0, 'C' + k);
    if (need.has(k)) { b.net(nF[k] + '.t', 'F' + rr + c, X(c) - 10, Y(rr) - 40, false, 3); b.net(nC[k] + '.t', 'C' + rr + c, X(c) + 30, Y(rr) - 40, false, 3); }
  }
  for (let rr = 0; rr < 4; rr++) for (let c = 0; c < 4; c++) {
    const k = rr + '_' + c, x = X(c), y = Y(rr);
    // 右隣へ
    const eh = b.add('M:cl_edge_fet', x + 130, y, { G0: o.glo + o.gw * r(), R0: o.R0, C0: o.C0 }, 0, 'H' + k);
    b.wire(nF[k] + '.t', eh + '.aF'); b.wire(nC[k] + '.t', eh + '.aC');
    if (c < 3) { b.wire(eh + '.bF', nF[rr + '_' + (c + 1)] + '.t'); b.wire(eh + '.bC', nC[rr + '_' + (c + 1)] + '.t'); }
    else { b.net(eh + '.bF', 'F' + rr + '0', x + 210, y - 10, false, 0); b.net(eh + '.bC', 'C' + rr + '0', x + 210, y + 10, false, 0); }
    // 下隣へ
    const ev = b.add('M:cl_edge_fet', x, y + 70, { G0: o.glo + o.gw * r(), R0: o.R0, C0: o.C0 }, 0, 'V' + k);
    b.wire(nF[k] + '.t', ev + '.aF', [[x - 80, y - 10], [x - 80, y + 60]]); b.wire(nC[k] + '.t', ev + '.aC', [[x - 100, y + 10], [x - 100, y + 80]]);
    if (rr < 3) { const k2 = (rr + 1) + '_' + c; b.wire(ev + '.bF', nF[k2] + '.t', [[x + 80, y + 60], [x + 80, y + 130]]); b.wire(ev + '.bC', nC[k2] + '.t', [[x + 100, y + 80], [x + 100, y + 150]]); }
    else { b.net(ev + '.bF', 'F0' + c, x + 80, y + 110, false, 1); b.net(ev + '.bC', 'C0' + c, x + 100, y + 110, false, 1); }
  }
  // 電源: 同じ電圧をフリー網とクランプ網の同じ節点に与える
  const src = (yy, p, node, id, label) => {
    const v = b.add('V', 120, yy, p, 1, id);
    b.net(v + '.p', 'F' + node, 180, yy - 20, false, 0); b.net(v + '.p', 'C' + node, 180, yy + 20, false, 0);
    b.gnd(v + '.n', 80, yy + 30); b.text(60, yy - 36, label, 11);
  };
  src(160, { kind: 'in', ch: 0, scale: o.vin, offset: o.vin }, '33', 'X1', '入力 1 → 節点 (3,3)');
  src(270, { kind: 'in', ch: 1, scale: o.vin, offset: o.vin }, '31', 'X2', '入力 2 → 節点 (3,1)');
  src(380, { kind: 'dc', V: 0.33 }, '13', 'VP', '定電圧 V+ → 節点 (1,3)');
  src(490, { kind: 'dc', V: 0.11 }, '11', 'VM', '定電圧 V− → 節点 (1,1)');
  // 出力（差動）とクランプ回路
  const K = b.add('M:cl_clamp_diff', 1640, 300, { eta: o.eta }, 0, 'K1');
  b.net(K + '.OFp', 'F22', 1500, 270, false, 2); b.net(K + '.OCp', 'C22', 1500, 290, false, 2); b.net(K + '.OFm', 'F00', 1500, 310, false, 2); b.net(K + '.OCm', 'C00', 1500, 330, false, 2);
  const tg = b.add('V', 1780, 340, { kind: 'tg', ch: 0, scale: o.scale, offset: o.offset }, 0, 'VT'); b.wire(K + '.L', tg + '.p', [[1780, 300]]); b.gnd(tg + '.n', 1780, 380);
  const pr = b.add('DPROBE', 1640, 460, { role: 'out', ch: 0, scale: o.scale, offset: o.offset, name: '出力' }, 0, 'OUT');
  b.net(pr + '.p', 'F22', 1580, 440, false, 2); b.net(pr + '.n', 'F00', 1580, 480, false, 2);
  const ck = b.add('V', 1640, 600, { kind: 'clk', clock: 'LEARN', hi: 5, lo: 0 }, 0, 'VCK'); b.net(ck + '.p', 'LEARN', 1680, 570, true); b.gnd(ck + '.n', 1640, 640);
  b.text(380, 60, '4×4 の節点を縦横につないだ格子（右端は左端へ、下端は上端へつながる）。箱 1 個がトランジスタ 2 個の自己学習エッジ。全部で 32 個', 12);
  b.text(1560, 220, 'クランプ回路（出力 = 節点 (2,2) − 節点 (0,0)）'); b.text(1700, 610, '学習 / 凍結の合図');
  const d = b.doc();
  d.protocol = { dt: 1e-4, phases: [{ name: '提示して学習', steps: 1, clocks: { LEARN: 1 }, read: true }], evalClocks: { LEARN: 0 } };
  return d;
}
G.push({
  id: 'fet', group: '学習する回路', name: 'トランジスタの自己学習ネットワーク', sub: 'MOSFET 64 個の格子（Dillavou 2023 の回路）',
  task: 'and', testSteps: 6000, expect: (a, b) => b.acc >= 0.99 && b.loss < a.loss * 0.6,
  build: () => fetLattice({}),
  html: `<h3>トランジスタの自己学習ネットワーク</h3>
<p class="meta">もとにした研究: Dillavou ほか (2024) "Machine learning without a processor: Emergent learning in a nonlinear analog network"（→ 先行研究）</p>
<p><b>何をする回路か。</b> 16 個の節点を縦横につないだ格子（端は反対側へつながる）。辺は 32 本あり、1 本 1 本が「自分で値を変える抵抗」になっている。入力の節点 2 個に電圧を与え、出力の節点 2 個の電圧の差を答えとして読む。層の区別も、順伝播・逆伝播の区別もない。</p>
<p><b>しくみ。</b> 辺の抵抗は MOSFET（トランジスタ）で、ゲート電圧 G が高いほど電流が流れやすい。G はキャパシタにたまった電荷で決まる。同じ格子を 2 枚（フリー網とクランプ網）用意し、クランプ網の出力だけを正解のほうへ少し寄せる。各辺の回路は、2 枚の格子で自分の両端にかかる電圧の 2 乗を比べ、その差に比例した電流でキャパシタを充放電する。</p>
<p style="text-align:center"><code>dG/dt = (V_F² − V_C²) / (V0 · R0 · C0)</code></p>
<p>この式は「クランプ網のほうが消費電力が小さくなる向きに G を動かす」ことにあたり、結果として出力が正解に近づく。辺の中の回路（オペアンプ 4 個、乗算器 1 個、スイッチ 2 個、キャパシタ 1 個）は、モジュールをダブルクリックすると見られる。部品の値（22 µF、100 Ω、V0 ≈ 0.33 V など）は論文の付録に合わせてある。</p>
<p><b>このシミュレータでの結果（正直な報告）。</b> AND・OR のような直線で分けられる課題は、6000 件ほどで正解率 100% になる。一方、論文で成功している XOR は、このシミュレータでは「平均は合うが 4 点の区別が弱い」状態で止まり、学習しきれなかった。ゲート電圧が低い領域で、更新則が前提にしている近似（辺を線形の抵抗とみなす）が崩れるためと考えている。実機との差が、トランジスタのモデル（理想的な 2 乗則）にあるのか、初期値や電圧の選び方にあるのかは切り分けられていない。XOR を学習させたいときは「多層パーセプトロン（深層抵抗ネットワーク）」の例を使う。</p>`
});

/* ---------------------------------------------------------------------------
 * ホップフィールドネットワーク（連想記憶）
 * ------------------------------------------------------------------------- */
function hopfield() {
  const b = B(), N = 9;
  const pats = NNC.taskById('pix3').gen(1).filter((_, i) => i % 10 === 0).map(s => s.x);   // z, v, n のお手本
  const W = []; for (let i = 0; i < N; i++) { W.push([]); for (let j = 0; j < N; j++) { let w = 0; for (const p of pats) w += p[i] * p[j]; W[i].push(i === j ? 0 : w); } }
  const x0 = 520, y0 = 140, dx = 120, dy = 70, rows = N + 3;
  const col = {};   // 列（V_j と −V_j）ごとに、最後に置いた分岐点
  const tap = (j, neg, y) => {
    const k = (neg ? 'n' : 'v') + j, x = x0 + j * dx + (neg ? 60 : 40);
    const n = b.add('NODE', x, y, {}, 0, k + '_' + Math.round(y));
    if (col[k]) b.wire(col[k] + '.t', n + '.t'); else b.net(n + '.t', (neg ? 'N' : 'V') + (j + 1), x, y0 - 40, false, 3);
    col[k] = n; return n;
  };
  for (let i = 0; i < rows; i++) {
    const y = y0 + i * dy + (i >= N ? 40 : 0); let prev = null;
    if (i < N) {
      const v = b.add('V', 120, y + 20, { kind: 'in', ch: i, scale: 1, offset: 0 }, 1, 'X' + (i + 1));
      if (i > 0) b.wire('X' + i + '.n', v + '.n'); if (i === N - 1) b.gnd(v + '.n', 90, y + 50);
      const nr = b.add('M:hop_neuron', 280, y + 20, {}, 0, 'N' + (i + 1));
      b.wire(v + '.p', nr + '.X');
      b.net(nr + '.V', 'V' + (i + 1), 360, y + 20, false, 0); b.net(nr + '.NV', 'N' + (i + 1), 360, y + 40, false, 0);
      prev = nr + '.U';
    }
    for (let j = 0; j < N; j++) {
      const w = i < N ? W[i][j] : pats[i - N][j];
      if (!w) continue;
      const x = x0 + j * dx;
      const a = b.add('NODE', x - 30, y, {}, 0, 'r' + i + '_' + j);
      const r = b.add('R', x, y + 30, { R: i < N ? 90e3 / Math.abs(w) : 10e3 }, 0, 'R' + i + '_' + j);
      b.wire(r + '.a', a + '.t'); b.wire(r + '.b', tap(j, w < 0, y + 30) + '.t');
      if (prev) b.wire(prev, a + '.t'); prev = a + '.t';
    }
    if (i >= N) { const pr = b.add('PROBE', x0 - 80, y, { role: 'out', ch: i - N, scale: 1, offset: 0, name: ['z', 'v', 'n'][i - N] + ' との一致' }, 0, 'OUT' + (i - N + 1)); b.wire(pr + '.t', 'r' + i + '_0.t'); }
  }
  const ck = b.add('V', 120, y0 + N * dy + 120, { kind: 'clk', clock: 'INIT', hi: 5, lo: 0 }, 0, 'VCK'); b.net(ck + '.p', 'INIT', 160, y0 + N * dy + 90, true); b.gnd(ck + '.n', 120, y0 + N * dy + 160);
  b.text(80, y0 - 60, '最初の状態（画像 9 画素）'); b.text(230, y0 - 60, 'ニューロン 9 個');
  b.text(x0 - 30, y0 - 90, '重みの抵抗: 横の線 = ニューロンの入力 U、縦の線 = 各ニューロンの出力 V と反転出力 −V（正の重みは V へ、負の重みは −V へつなぐ）');
  b.text(x0 - 30, y0 + N * dy + 20, '読み出し: 覚えさせた 3 つの絵と、いまの状態がどれだけ一致しているか（抵抗 9 本の平均）');
  b.text(170, y0 + N * dy + 125, '初期化の合図');
  const d = b.doc();
  d.protocol = { dt: 1e-4, evalDynamic: true, phases: [{ name: '初期値を入れる', steps: 2, clocks: { INIT: 1 } }, { name: '放っておく', steps: 40, clocks: {}, read: true }], evalClocks: {} };
  return d;
}
G.push({
  id: 'hopfield', group: '学習しない回路（しくみを見る）', name: 'ホップフィールドネットワーク', sub: '連想記憶。乱れた絵から覚えた絵を思い出す',
  task: 'pix3', testSteps: 30, expect: (a, b) => b.acc >= 0.95,
  build: hopfield,
  html: `<h3>ホップフィールドネットワーク</h3>
<p class="meta">もとにした研究: Hopfield (1984) の連続時間モデル。メモリスタでの実装は Cai ほか (2019, arXiv)（→ 先行研究）</p>
<p><b>何をする回路か。</b> 9 個のニューロンが互いに抵抗でつながった回路。3 つの絵（z・v・n）を「覚えた状態」として持っていて、1 画素まちがえた絵を最初の状態として入れると、回路が勝手に動いて、いちばん近い覚えた絵に落ち着く（連想記憶）。</p>
<p><b>しくみ。</b> 各ニューロンは、キャパシタと、±1 V で頭打ちになるアンプ。ニューロン i の入力には、他のニューロン j の出力が抵抗を通ってつながる。抵抗の値が重みで、「i と j が同じ色になる絵が多いほど強く、同じ向きに引っぱる」ように決めてある（ヘブ則）。負の重みは、反転した出力 −V につなぐことで、抵抗だけで作る。</p>
<ol><li><b>初期値を入れる</b>: 合図 INIT が High の間、スイッチが各ニューロンのキャパシタを入力画像の電圧（黒 +1 V、白 −1 V）にする。</li>
<li><b>放っておく</b>: スイッチを切る。あとは抵抗を流れる電流がキャパシタを充放電するだけ。4 ms で落ち着く。</li></ol>
<p>下の 3 本の読み出し線は、採点のためだけにある。いまの状態と 3 つの絵との一致度を抵抗の平均で出している。</p>
<p><b>注意。</b> この回路は学習しない。抵抗値は設計のときに 3 つの絵から計算して決めたもので、動作中は変わらない。「学習を始める」を押すと、画像を 1 枚ずつ入れては思い出させる動作をくり返すだけで、正解率は最初から変わらない。回路図の配線の色（電圧）が、入力した絵から覚えた絵へ変わるのを見るための例。</p>`
});

/* ---------------------------------------------------------------------------
 * ソフトマックス（勝者総取り）
 * ------------------------------------------------------------------------- */
function softmax() {
  const b = B(), n = 3, x0 = 420, y = 300;
  const srcs = [{ kind: 'in', ch: 0, scale: 0.05, offset: 0 }, { kind: 'in', ch: 1, scale: 0.05, offset: 0 }, { kind: 'dc', V: 0 }];
  const vcc = b.add('V', 160, 140, { kind: 'dc', V: 5 }, 0, 'VCC'); b.gnd(vcc + '.n', 160, 180); b.net(vcc + '.p', 'VCC', 200, 100, false, 0);
  let prevE = null;
  for (let k = 0; k < n; k++) {
    const x = x0 + k * 200;
    const q = b.add('NPN', x, y, { Is: 1e-14, bf: 200, br: 1 }, 0, 'Q' + (k + 1));
    const v = b.add('V', x - 90, y + 130, srcs[k], 0, k < 2 ? 'X' + (k + 1) : 'X0'); b.wire(v + '.p', q + '.b', [[x - 90, y]]); b.gnd(v + '.n', x - 90, y + 170);
    const r = b.add('R', x + 10, y - 90, { R: 1000 }, 1, 'RL' + (k + 1)); b.wire(r + '.b', q + '.c'); b.net(r + '.a', 'VCC', x + 10, y - 150, false, 3);
    const e = b.add('NODE', x + 10, y + 60, {}, 0, 'e' + k); b.wire(q + '.e', e + '.t'); if (prevE) b.wire(prevE + '.t', e + '.t'); prevE = e;
    const pr = b.add('DPROBE', x + 80, y - 90, { role: k === 0 ? 'out' : 'mon', ch: 0, scale: 0.5, offset: 0.5, name: 'p' + (k + 1) }, 0, 'OUT' + (k + 1));
    b.wire(pr + '.p', r + '.a', [[x + 80, y - 130], [x + 10, y - 130]]); b.wire(pr + '.n', r + '.b', [[x + 80, y - 50], [x + 10, y - 50]]);
  }
  const is = b.add('I', x0 + 210, y + 130, { kind: 'dc', V: 1e-3 }, 0, 'I0'); b.wire(is + '.p', 'e1.t', [[x0 + 210, y + 60]]);
  const vee = b.add('V', x0 + 210, y + 220, { kind: 'dc', V: -5 }, 0, 'VEE'); b.wire(is + '.n', vee + '.p'); b.gnd(vee + '.n', x0 + 210, y + 260);
  b.text(x0 - 120, y - 200, '負荷抵抗の両端の電圧 = 1 kΩ × 各トランジスタの電流（合計 1 mA を分け合う）');
  b.text(x0 + 250, y + 135, '合計の電流を決める電流源（1 mA）');
  const d = b.doc();
  d.protocol = { dt: 1e-3, phases: [{ name: '提示', steps: 1, clocks: {}, read: true }], evalClocks: {} };
  return d;
}
G.push({
  id: 'softmax', group: '学習しない回路（しくみを見る）', name: 'ソフトマックス（勝者総取り）', sub: 'トランジスタ 3 個が 1 つの電流を分け合う',
  task: 'sweep', testSteps: 10,
  build: softmax,
  html: `<h3>ソフトマックス（勝者総取り）</h3>
<p class="meta">関連する研究: 勝者総取り回路によるソフトマックスの研究（→ 先行研究）。回路そのものは差動対を 3 本に増やした古典的な構成。</p>
<p><b>何をする回路か。</b> 分類の最後に使う「ソフトマックス関数」を、トランジスタの性質だけで計算する。入力の電圧がいちばん高いトランジスタが電流の大部分を取り、出力の合計はいつも一定（確率の合計が 1）になる。</p>
<p><b>しくみ。</b> 3 個のトランジスタのエミッタを 1 点にまとめ、そこから電流源で 1 mA を引く。バイポーラトランジスタの電流はベース電圧の指数関数なので、k 番目の取り分は exp(V_k / V_T) ÷ 全員の合計 になる（V_T は約 26 mV）。これはソフトマックスの式そのもの。負荷抵抗 1 kΩ の両端の電圧（0〜1 V）がそのまま確率を表す。</p>
<p><b>見どころ。</b> 右の「出力の地図」は、入力 x1・x2 を平面全体で変えたときの p1（1 番目の取り分）。x1 が x2 と 0 V（3 番目の入力）の両方より高い領域だけが赤くなる。入力電源の倍率（1 目盛り 50 mV）を大きくすると境目が急になり、「勝者総取り」に近づく。</p>
<p><b>注意。</b> この回路は学習しない。計算の部品としての例。</p>`
});

/* ---------------------------------------------------------------------------
 * 1 層だけのネットワーク（隠れ層なし。直線で分けられる課題と、直線のあてはめ用）
 * ------------------------------------------------------------------------- */
function slp(opts) {
  const o = Object.assign({ nIn: 2, vin: 2, seed: 3, eta: 0.5, L0: 0.2, R0: 1000, C0: 1e-6 }, opts || {});
  const b = B(), srcs = [];
  for (let i = 0; i < o.nIn; i++) { srcs.push({ kind: 'in', ch: i, scale: o.vin, offset: 0 }); srcs.push({ kind: 'in', ch: i, scale: -o.vin, offset: 0 }); }
  srcs.push({ kind: 'dc', V: o.vin / 2 }); srcs.push({ kind: 'dc', V: -o.vin / 2 });
  const N = srcs.length, cy = Math.max(260, N * 20 + 110), sy0 = cy - (N - 1) * 20;
  const sIds = sourceColumn(b, 150, sy0, 40, srcs);
  const L1 = b.add('M:cl_layer', 350, cy, { N, M: 2, edge: 'lin', tie: 1, Glo: 1, Ghi: 5, seed: o.seed, R0: o.R0, C0: o.C0 }, 0, 'L1');
  fanIn(b, sIds, 150, sy0, 40, L1, srcs.map((_, i) => 'in' + (i + 1)), 290, cy - (N - 1) * 10);
  const K = b.add('M:cl_clamp_diff', 590, cy, { eta: o.eta }, 0, 'K1');
  const j1 = b.add('NODE', 450, cy - 30), j2 = b.add('NODE', 470, cy + 10);
  b.wire(L1 + '.oF1', j1 + '.t'); b.wire(j1 + '.t', K + '.OFp'); b.wire(L1 + '.oC1', K + '.OCp');
  b.wire(L1 + '.oF2', j2 + '.t'); b.wire(j2 + '.t', K + '.OFm'); b.wire(L1 + '.oC2', K + '.OCm');
  const pr = b.add('DPROBE', 470, cy - 110, { role: 'out', ch: 0, scale: o.L0, offset: 0, name: '出力' }, 0, 'OUT');
  b.wire(j1 + '.t', pr + '.p', [[450, cy - 130]]); b.wire(j2 + '.t', pr + '.n');
  const tg = b.add('V', 720, cy + 30, { kind: 'tg', ch: 0, scale: o.L0, offset: 0 }, 0, 'VT');
  b.wire(K + '.L', tg + '.p'); b.gnd(tg + '.n', 720, cy + 70);
  const cky = cy + Math.max(200, N * 20 + 80);
  const ck = b.add('V', 150, cky, { kind: 'clk', clock: 'LEARN', hi: 5, lo: 0 }, 0, 'VCK');
  b.net(ck + '.p', 'LEARN', 190, cky - 30, true); b.gnd(ck + '.n', 150, cky + 40);
  b.text(100, sy0 - 50, '入力（＋と − の両方）とバイアス'); b.text(300, cy - Math.max(N * 10, 60) - 30, '学習する層（1 層だけ）');
  b.text(540, cy - 60, 'クランプ回路'); b.text(690, cy - 20, '教師'); b.text(200, cky + 5, '学習 / 凍結の合図（全エッジ共通）');
  const d = b.doc();
  d.protocol = { dt: 1e-3, phases: [{ name: '提示して学習', steps: 1, clocks: { LEARN: 1 }, read: true }], evalClocks: { LEARN: 0 } };
  return d;
}

/* ---------------------------------------------------------------------------
 * タスクごとのベース回路（そのタスクを学習できることを確かめてある、出発点の回路）
 * ------------------------------------------------------------------------- */
const ONE = '1 層だけのネットワーク', MLPN = '多層パーセプトロン（隠れ層つき）';
NNC.TASK_BASE = {
  xor: { name: MLPN + '・ニューロン 4 個', why: '直線では分けられないので、ダイオードニューロンの隠れ層が必要。', steps: 3000, build: () => mlp({}) },
  and: { name: ONE, why: '直線 1 本で分けられるので、隠れ層は要らない。抵抗の重みつき平均だけで足りる（線形なので誤差は 0.25 で止まるが、正負は正しく分かれる）。', steps: 3000, build: () => slp({ vin: 0.5 }) },
  or: { name: ONE, why: '直線 1 本で分けられるので、隠れ層は要らない。', steps: 3000, build: () => slp({ vin: 0.5 }) },
  blobs: { name: ONE, why: '斜めの直線 1 本で分けられるので、隠れ層は要らない。', steps: 3000, build: () => slp({ vin: 0.5 }) },
  circle: { name: MLPN + '・ニューロン 8 個', why: '境界が閉じた曲線になるので、隠れ層のニューロンを多めにする。', steps: 12000, build: () => mlp({ H: 8, C0: 1e-7, L0: 0.1 }) },
  line: { name: ONE + '（入力 1 個）', why: '足し算と定数倍だけなので、隠れ層は要らない。', steps: 3000, build: () => slp({ nIn: 1 }) },
  bend: { name: MLPN + '・入力 1 個・ニューロン 6 個', why: '折れ線は直線では作れないので、ダイオードニューロンの隠れ層が必要。', steps: 12000, build: () => mlp({ nIn: 1, H: 6, gain: 2, C0: 1e-7 }) },
  reg2: { name: '線形の自己学習ネットワーク（可変抵抗 + 比較器）', why: '出力 2 個の線形回帰。Dillavou ら (2022) の方式そのまま。', steps: 3000, build: () => linearPot({}) },
  pix3: { name: 'パーセプトロン（メモリスタ・クロスバー）', why: '入力 9 個・出力 3 個の 1 層ネットワーク。Prezioso ら (2015) の方式。', steps: 1500, build: () => perceptron({}) },
  sweep: { name: 'ソフトマックス（トランジスタ 3 個）', why: '学習しない回路の例。入力を振って出力の地図を見る。', steps: 10, build: softmax }
};

NNC.GALLERY_FN = { mlp, slp, linearPot, perceptron, fetLattice, hopfield, softmax };
NNC.galleryById = id => G.find(g => g.id === id);

})(typeof window !== 'undefined' ? window : globalThis);
