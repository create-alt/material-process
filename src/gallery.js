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
  const cy = 260;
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
  const ck = b.add('V', 150, cy + 220, { kind: 'clk', clock: 'LEARN', hi: 5, lo: 0 }, 0, 'VCK');
  b.net(ck + '.p', 'LEARN', 190, cy + 190, true); b.gnd(ck + '.n', 150, cy + 260);
  b.text(100, sy0 - 50, '入力（＋と − の両方）とバイアス');
  b.text(300, cy - 110, '第 1 層');
  b.text(500, cy - 110, 'ニューロン');
  b.text(680, cy - 110, '第 2 層');
  b.text(880, cy - 60, 'クランプ回路');
  b.text(1030, cy - 20, '教師');
  b.text(200, cy + 225, '学習 / 凍結の合図（全エッジ共通）');
  const d = b.doc();
  d.protocol = { dt: 1e-3, phases: [{ name: '提示して学習', steps: 1, clocks: { LEARN: 1 }, read: true }], evalClocks: { LEARN: 0 } };
  return d;
}

G.push({
  id: 'mlp', group: '学習する回路', name: '多層パーセプトロン（深層抵抗ネットワーク）', sub: 'ダイオード + 自己学習エッジ。XOR を学習する', task: 'xor',
  build: () => mlp({}),
  html: `
<h3>多層パーセプトロン（深層抵抗ネットワーク）</h3>
<p class="meta">もとにした研究: Kendall ら (2020) の非線形抵抗ネットワーク、Scellier (2024) の Deep Resistive Network、学習回路は Dillavou ら (2023)</p>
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

NNC.galleryById = id => G.find(g => g.id === id);

})(typeof window !== 'undefined' ? window : globalThis);
