/* ============================================================================
 * parts.js — 部品の見た目（回路記号・端子の位置）と説明文・パラメータの定義
 * 電気的なふるまいは engine.js の NNC.ELEM にある。ここは表示と説明だけ。
 * ========================================================================== */
(function (root) {
'use strict';
const NNC = root.NNC = root.NNC || {};
const P = NNC.PARTS = {};

const SRC_KINDS = [['dc', '一定の値（直流）'], ['in', '入力 x（タスクが与える）'], ['tg', '教師 y（タスクが与える）'], ['clk', 'クロック（学習の手順が切り替える）'], ['sin', '正弦波'], ['pulse', 'くり返しパルス']];
const is = k => p => (p.kind || 'dc') === k;
const srcParams = unit => [
  { key: 'kind', label: '出すもの', type: 'sel', options: SRC_KINDS, def: 'dc' },
  { key: 'V', label: '値', unit, def: unit === 'V' ? 1 : 1e-3, showIf: is('dc') },
  { key: 'ch', label: '何番目の入力か（0 から）', type: 'int', def: 0, showIf: p => p.kind === 'in' || p.kind === 'tg' },
  { key: 'scale', label: '倍率（データ 1 あたり）', unit, def: 1, showIf: p => p.kind === 'in' || p.kind === 'tg' },
  { key: 'offset', label: 'オフセット', unit, def: 0, showIf: p => p.kind === 'in' || p.kind === 'tg' || p.kind === 'sin' },
  { key: 'clock', label: 'クロックの名前', type: 'text', def: 'LEARN', showIf: is('clk') },
  { key: 'hi', label: 'High のときの値', unit, def: 5, showIf: p => p.kind === 'clk' || p.kind === 'pulse' },
  { key: 'lo', label: 'Low のときの値', unit, def: 0, showIf: p => p.kind === 'clk' || p.kind === 'pulse' },
  { key: 'amp', label: '振幅', unit, def: 1, showIf: is('sin') },
  { key: 'freq', label: '周波数', unit: 'Hz', def: 50, showIf: is('sin') },
  { key: 'period', label: '周期', unit: 's', def: 0.02, showIf: is('pulse') },
  { key: 'duty', label: 'High の割合', unit: '', def: 0.5, showIf: is('pulse') },
  { key: 'delay', label: '始まるまでの時間', unit: 's', def: 0, showIf: is('pulse') }
];
function srcLabel(p, unit) {
  switch (p.kind) {
    case 'in': return (p.scale < 0 ? '−' : '') + 'x' + ((p.ch | 0) + 1);
    case 'tg': return 'y' + ((p.ch | 0) + 1);
    case 'clk': return 'φ ' + (p.clock || '');
    case 'sin': return '∿';
    case 'pulse': return '⎍';
    default: return NNC.fmt(p.V || 0) + unit;
  }
}

/** 数値を SI 接頭辞つきで短く表す */
NNC.fmt = function (v, digits) {
  if (v === undefined || v === null || v !== v) return '–';
  if (v === 0) return '0';
  const a = Math.abs(v), d = digits || 3;
  const units = [[1e9, 'G'], [1e6, 'M'], [1e3, 'k'], [1, ''], [1e-3, 'm'], [1e-6, 'µ'], [1e-9, 'n'], [1e-12, 'p'], [1e-15, 'f']];
  for (const [s, u] of units) if (a >= s * 0.9995) return +(v / s).toPrecision(d) + u;
  return v.toExponential(1);
};
/** "4.7k" "22u" "1e-3" などを数値にする */
NNC.parseNum = function (s) {
  if (typeof s === 'number') return s;
  s = String(s).trim().replace('μ', 'u').replace('µ', 'u').replace(/[ΩVAFSs]$/, '').replace('−', '-');
  const m = /^([-+]?[0-9]*\.?[0-9]+(?:[eE][-+]?[0-9]+)?)\s*([GMkmunpf]?)$/.exec(s);
  if (!m) return NaN;
  const mul = { G: 1e9, M: 1e6, k: 1e3, '': 1, m: 1e-3, u: 1e-6, n: 1e-9, p: 1e-12, f: 1e-15 }[m[2]];
  return parseFloat(m[1]) * mul;
};

const two = { a: [-30, 0], b: [30, 0] };
const pin = (x1, y1, x2, y2) => `M${x1} ${y1}L${x2} ${y2}`;

P.R = {
  name: '抵抗', cat: 'passive', terms: two, box: [-30, -10, 30, 10],
  desc: '電圧に比例した電流を流す素子。ニューラルネットワークの回路では「シナプスの重み」の役をする。抵抗値の逆数（コンダクタンス）が大きいほど、入力の電圧を強く伝える。',
  law: 'I = (Va − Vb) / R　（オームの法則）',
  params: [{ key: 'R', label: '抵抗値', unit: 'Ω', def: 10e3, min: 1e-3 }],
  svg: () => `<path d="M-30 0H-18L-15 -6L-9 6L-3 -6L3 6L9 -6L15 6L18 0H30"/>`,
  label: p => NNC.fmt(p.R) + 'Ω'
};
P.C = {
  name: 'キャパシタ', cat: 'passive', terms: two, box: [-30, -12, 30, 12],
  desc: '電荷をためる素子。電流が流れ込むと電圧がゆっくり上がる。この回路では「学習した値（ゲート電圧）を覚えておく記憶」や、電圧を一時的に保持するサンプル＆ホールドに使う。',
  law: 'I = C × dV/dt　（電流を時間で積分したものが電圧になる）',
  params: [{ key: 'C', label: '容量', unit: 'F', def: 1e-6, min: 1e-15 }, { key: 'ic', label: '最初の電圧', unit: 'V', def: 0 }],
  svg: () => `<path d="M-30 0H-4M4 0H30M-4 -11V11M4 -11V11"/>`,
  label: p => NNC.fmt(p.C) + 'F',
  state: (st, s0) => ({ label: 'Vc', value: st[s0], unit: 'V' })
};
P.V = {
  name: '電圧源', cat: 'source', terms: { p: [0, -30], n: [0, 30] }, box: [-16, -30, 16, 30],
  desc: '決まった電圧を出す電源。「出すもの」を切り替えると、タスクの入力 x・教師 y・学習手順のクロックを出す信号発生器になる。どれを選んでも、素子としては「端子間の電圧を決める」だけで、回路の中の計算には関わらない。',
  law: 'V(＋) − V(−) = v(t)',
  params: srcParams('V'),
  svg: p => `<circle r="14"/><path d="M0 -30V-14M0 14V30M-4 -7H4M0 -11V-3M-4 7H4"/>`,
  label: p => srcLabel(p, 'V'), labelPos: [18, 4],
  tint: p => p.kind === 'in' ? 'in' : p.kind === 'tg' ? 'tg' : p.kind === 'clk' ? 'clk' : null
};
P.I = {
  name: '電流源', cat: 'source', terms: { p: [0, -30], n: [0, 30] }, box: [-16, -30, 16, 30],
  desc: '決まった電流を流し続ける電源。矢印の向きに（＋端子から素子の中を通って −端子へ）電流が流れる。平衡伝播法では、出力ノードに「正解との差に比例した電流」を注入してナッジ（軽い後押し）を与えるのに使う。',
  law: 'I = i(t)　（つながれた回路によらず一定）',
  params: srcParams('A'),
  svg: () => `<circle r="14"/><path d="M0 -30V-14M0 14V30M0 -8V8M-4 3L0 8L4 3"/>`,
  label: p => srcLabel(p, 'A'), labelPos: [18, 4],
  tint: p => p.kind === 'in' ? 'in' : p.kind === 'tg' ? 'tg' : p.kind === 'clk' ? 'clk' : null
};
P.D = {
  name: 'ダイオード', cat: 'semi', terms: { a: [-30, 0], k: [30, 0] }, box: [-30, -10, 30, 10],
  desc: '一方向にだけ電流を通す素子。三角の向き（アノード→カソード）に電圧がかかると急に電流が流れ、逆向きにはほとんど流れない。抵抗だけの回路は足し算と平均しかできない（線形）が、ダイオードを入れると電圧が頭打ちになり、ニューラルネットワークに必要な「非線形性（活性化関数）」が生まれる。',
  law: 'I = Is × (exp(V / (n·Vt)) − 1),  Vt ≈ 25.9 mV　（ショックレーの式）',
  params: [{ key: 'Is', label: '飽和電流 Is', unit: 'A', def: 1e-9, min: 1e-18 }, { key: 'n', label: '理想係数 n', unit: '', def: 1, min: 0.5 }],
  svg: () => `<path d="M-30 0H-8M8 0H30M-8 -8V8L8 0ZM8 -8V8"/>`
};
P.MEM = {
  name: 'メモリスタ', cat: 'learn', terms: { p: [-30, 0], n: [30, 0] }, box: [-30, -10, 30, 10],
  desc: '流した電圧の履歴で抵抗値が変わり、電源を切っても値を覚えている素子（抵抗変化メモリ）。しきい値より小さい読み出し電圧では値は変わらず、ただの抵抗として働く。しきい値を超える書き込みパルスを ＋ 向きにかけると導通が上がり（セット）、− 向きにかけると下がる（リセット）。クロスバーに並べると、重み行列をそのまま回路にできる。',
  law: 'I = G(w)·V,  G = Goff + w (Gon − Goff)　／　dw/dt = k (V − Vp) [V > Vp],  k (V + Vn) [V < −Vn],  0 [それ以外]',
  params: [
    { key: 'Gon', label: '最大コンダクタンス Gon', unit: 'S', def: 100e-6 }, { key: 'Goff', label: '最小コンダクタンス Goff', unit: 'S', def: 10e-6 },
    { key: 'Vp', label: 'セットのしきい値 Vp', unit: 'V', def: 0.9 }, { key: 'Vn', label: 'リセットのしきい値 Vn', unit: 'V', def: 0.9 },
    { key: 'k', label: '変化の速さ k', unit: '1/(V·s)', def: 100 }, { key: 'w0', label: '最初の状態 w（0〜1）', unit: '', def: 0.3, min: 0, max: 1 },
    { key: 'window', label: '端で変化が鈍る', type: 'bool', def: 0 }
  ],
  svg: () => `<path d="M-30 0H-16M16 0H30M-16 -7H16V7H-16ZM-12 0H-8V-4H-3V4H2V-4H7V0H11"/><path d="M11 -7H16V7H11Z" fill="currentColor"/>`,
  state: (st, s0, p) => ({ label: 'G', value: p.Goff + st[s0] * (p.Gon - p.Goff), unit: 'S', frac: st[s0] })
};
P.AM = {
  name: '電流計', cat: 'meter', terms: two, box: [-30, -14, 30, 14],
  desc: '流れている電流を測る計器。回路からは 0 V の電圧源（ただの導線）に見えるので、挟んでも回路のふるまいは変わらない。',
  law: 'Va − Vb = 0,  表示 = 流れる電流',
  params: [],
  svg: () => `<circle r="12"/><path d="M-30 0H-12M12 0H30"/><text x="0" y="4" class="sym-t">A</text>`
};
P.OPAMP = {
  name: 'オペアンプ', cat: 'amp', terms: { n: [-30, -10], p: [-30, 10], o: [30, 0] }, box: [-30, -24, 30, 24],
  desc: '2 つの入力の電圧差を非常に大きく増幅する素子。入力には電流が流れ込まない。出力を − 入力に戻す（負帰還）と、「2 つの入力が同じ電圧になるように出力が動く」回路になり、加算・増幅・バッファが作れる。帰還なしで使うと、どちらの入力が高いかを判定する比較器になる。出力は電源レールで頭打ち（飽和）になる。',
  law: 'Vout = A × (V₊ − V₋)　ただし Vlo ≤ Vout ≤ Vhi,  入力電流 = 0',
  params: [{ key: 'A', label: '増幅率 A', unit: '', def: 1e5, min: 1 }, { key: 'Vhi', label: '出力の上限（＋レール）', unit: 'V', def: 12 }, { key: 'Vlo', label: '出力の下限（−レール）', unit: 'V', def: -12 }],
  svg: () => `<path d="M-20 -22V22L22 0ZM-30 -10H-20M-30 10H-20M22 0H30M-16 -10H-10M-16 10H-10M-13 7V13"/>`
};
P.VCVS = {
  name: '電圧制御電圧源', cat: 'amp', terms: { cp: [-30, -10], cn: [-30, 10], op: [30, -10], on: [30, 10] }, box: [-30, -20, 30, 20],
  desc: '左側の 2 端子の電圧差を読み取り、その何倍かの電圧を右側に出す理想的な増幅素子。左側からは電流を取らない。理想的な増幅器のモデルとして使う。',
  law: 'V(out＋) − V(out−) = gain × (V(c＋) − V(c−))',
  params: [{ key: 'gain', label: '倍率 gain', unit: '', def: 1 }],
  svg: () => `<path d="M-20 -18H20V18H-20ZM-30 -10H-20M-30 10H-20M20 -10H30M20 10H30M8 -11L15 0L8 11L1 0ZM-15 -10H-9M-12 -13V-7M-15 10H-9"/>`,
  label: p => '×' + NNC.fmt(p.gain)
};
P.VCCS = {
  name: '電圧制御電流源', cat: 'amp', terms: { cp: [-30, -10], cn: [-30, 10], op: [30, -10], on: [30, 10] }, box: [-30, -20, 30, 20],
  desc: '左側の 2 端子の電圧差を読み取り、それに比例した電流を右側（out＋ から素子の中を通って out− へ）に流す素子。トランスコンダクタンスアンプ（OTA）の理想モデル。',
  law: 'I(out＋ → out−) = gm × (V(c＋) − V(c−))',
  params: [{ key: 'gm', label: '変換係数 gm', unit: 'S', def: 1e-3 }],
  svg: () => `<path d="M-20 -18H20V18H-20ZM-30 -10H-20M-30 10H-20M20 -10H30M20 10H30M8 -11L15 0L8 11L1 0ZM8 -6V6M5.5 3L8 6L10.5 3M-15 -10H-9M-12 -13V-7M-15 10H-9"/>`,
  label: p => NNC.fmt(p.gm) + 'S'
};
P.BIAMP = {
  name: '双方向アンプ', cat: 'amp', terms: { in: [-30, 0], out: [30, 0] }, box: [-30, -18, 30, 18],
  desc: '前向きには電圧を gv 倍に増幅し、後ろ向きには出力側を流れる電流を gi 倍にして入力側へ返す素子。抵抗だけの層を重ねると信号が層ごとに弱まるが、これを層の間に入れると前向きの信号（予測）と後ろ向きの信号（誤差の情報）の両方を保てる。Kendall ら (2020) が平衡伝播法の回路で導入した。',
  law: 'V(out) = gv × V(in)　／　I(in) = gi × I(out)',
  params: [{ key: 'gv', label: '電圧の倍率 gv（前向き）', unit: '', def: 4 }, { key: 'gi', label: '電流の倍率 gi（後ろ向き）', unit: '', def: 0.25 }],
  svg: () => `<path d="M-30 0H-14M14 0H30M-14 -14V14L14 0ZM12 12L0 6V18Z"/>`,
  label: p => '×' + NNC.fmt(p.gv)
};
P.MULT = {
  name: 'アナログ乗算器', cat: 'amp', terms: { x1: [-40, -30], x2: [-40, -10], y1: [-40, 10], y2: [-40, 30], w: [40, -10], z: [40, 10] }, box: [-40, -40, 40, 40],
  desc: '2 組の差動入力の電圧を掛け算して出力する IC（AD633 と同じ式）。入力からは電流を取らない。Z 端子の電圧は出力にそのまま足される。自己学習エッジでは、電圧降下の二乗（V²）を作る役と、「電圧差 × 制御電圧」から電圧で値が変わる抵抗を作る役に使う。',
  law: 'V(W) = (X1 − X2)(Y1 − Y2) / Vs + V(Z)',
  params: [{ key: 'Vs', label: 'スケール電圧 Vs', unit: 'V', def: 10, min: 1e-3 }],
  svg: () => `<path d="M-28 -40H28V40H-28ZM-40 -30H-28M-40 -10H-28M-40 10H-28M-40 30H-28M28 -10H40M28 10H40M-7 -7L7 7M-7 7L7 -7"/><text x="-24" y="-27" class="sym-s">X1</text><text x="-24" y="-7" class="sym-s">X2</text><text x="-24" y="13" class="sym-s">Y1</text><text x="-24" y="33" class="sym-s">Y2</text><text x="24" y="-7" class="sym-s" text-anchor="end">W</text><text x="24" y="13" class="sym-s" text-anchor="end">Z</text>`
};
const mosBody = `M-30 0H-7M-7 -12V12M-1 -14V14M-1 -10H10V-30M-1 10H10V30`;
P.NMOS = {
  name: 'MOSFET（n チャネル）', cat: 'semi', terms: { g: [-30, 0], d: [10, -30], s: [10, 30] }, box: [-30, -30, 14, 30],
  desc: 'ゲート（G）の電圧で、ドレイン（D）–ソース（S）間の電流の通りやすさが変わるトランジスタ。D–S 間の電圧が小さい「線形領域」では、ゲート電圧で値を変えられる抵抗として働く。しかも通りやすさは両端の平均電圧にも左右されるので、わずかに非線形になる。Dillavou ら (2023) はこの性質を使い、ゲート電圧を学習の自由度にした。ゲートには電流が流れない。',
  law: '線形領域: I = K [(Vgs − Vt) Vds − Vds²/2]　／　飽和領域: I = (K/2)(Vgs − Vt)²　／　Vgs ≤ Vt: I = 0',
  params: [{ key: 'K', label: '利得係数 K', unit: 'A/V²', def: 2e-4 }, { key: 'Vt', label: 'しきい値電圧 Vt', unit: 'V', def: 0.7 }, { key: 'lambda', label: 'チャネル長変調 λ', unit: '1/V', def: 0 }],
  svg: () => `<path d="${mosBody}M3 10L8 7V13Z"/>`
};
P.PMOS = {
  name: 'MOSFET（p チャネル）', cat: 'semi', terms: { g: [-30, 0], d: [10, -30], s: [10, 30] }, box: [-30, -30, 14, 30],
  desc: 'n チャネルと電圧・電流の向きがすべて逆のトランジスタ。ゲート電圧をソースより下げると導通する。',
  law: 'n チャネルの式で、電圧と電流の符号をすべて反転したもの',
  params: [{ key: 'K', label: '利得係数 K', unit: 'A/V²', def: 2e-4 }, { key: 'Vt', label: 'しきい値電圧 Vt（大きさ）', unit: 'V', def: 0.7 }, { key: 'lambda', label: 'チャネル長変調 λ', unit: '1/V', def: 0 }],
  svg: () => `<path d="M-30 0H-13M-7 -12V12M-1 -14V14M-1 -10H10V-30M-1 10H10V30M9 10L4 7V13Z"/><circle cx="-10" cy="0" r="3"/>`
};
const bjtBody = `M-30 0H-4M-4 -14V14M-4 -6L10 -18V-30M-4 6L10 18V30`;
P.NPN = {
  name: 'トランジスタ（npn）', cat: 'semi', terms: { b: [-30, 0], c: [10, -30], e: [10, 30] }, box: [-30, -30, 14, 30],
  desc: 'ベース（B）–エミッタ（E）間の電圧に対して、コレクタ（C）電流が指数関数的に増えるトランジスタ。2 個のエミッタを 1 つの電流源につなぐ「差動対」にすると、電流の分かれ方が tanh になる。3 個以上つなぐと、電流の分け前がソフトマックス関数になる。',
  law: 'Ic ≈ Is × exp(Vbe / Vt),  Ib = Ic / β　（エバース・モルのモデル）',
  params: [{ key: 'Is', label: '飽和電流 Is', unit: 'A', def: 1e-14 }, { key: 'bf', label: '電流増幅率 β', unit: '', def: 200 }, { key: 'br', label: '逆方向の β', unit: '', def: 1 }],
  svg: () => `<path d="${bjtBody}M10 18L3.5 16.5L7 11.5Z" /><path d="M10 18L3.5 16.5L7 11.5Z" fill="currentColor"/>`
};
P.PNP = {
  name: 'トランジスタ（pnp）', cat: 'semi', terms: { b: [-30, 0], c: [10, -30], e: [10, 30] }, box: [-30, -30, 14, 30],
  desc: 'npn と電圧・電流の向きがすべて逆のトランジスタ。電流ミラー（電流の写し）を作るのによく使う。',
  law: 'npn の式で、電圧と電流の符号をすべて反転したもの',
  params: [{ key: 'Is', label: '飽和電流 Is', unit: 'A', def: 1e-14 }, { key: 'bf', label: '電流増幅率 β', unit: '', def: 200 }, { key: 'br', label: '逆方向の β', unit: '', def: 1 }],
  svg: () => `<path d="${bjtBody}"/><path d="M-4 6L2.5 7.5L-1 12.5Z" fill="currentColor"/>`
};
P.SW = {
  name: 'アナログスイッチ', cat: 'semi', terms: { a: [-30, 0], b: [30, 0], c: [0, -20] }, box: [-30, -20, 30, 8],
  desc: '制御端子（上）の電圧がしきい値より高い間だけ A–B 間がつながるスイッチ。学習の手順（読み出す・書き込む・凍結する）をクロックで切り替えるのに使う。「反転」にすると、制御が Low のときにつながる。',
  law: '制御 > Vth: A–B 間は Ron　／　制御 < Vth: A–B 間は Roff',
  params: [{ key: 'Ron', label: 'オン抵抗 Ron', unit: 'Ω', def: 1 }, { key: 'Roff', label: 'オフ抵抗 Roff', unit: 'Ω', def: 1e9 }, { key: 'Vth', label: 'しきい値 Vth', unit: 'V', def: 2.5 }, { key: 'invert', label: '反転（Low でつながる）', type: 'bool', def: 0 }],
  svg: p => `<path d="M-30 0H-12M12 0H30M-12 0L10 -9"/><path d="M0 -20V-6" stroke-dasharray="2 2"/><circle cx="-12" cy="0" r="2" fill="currentColor"/><circle cx="12" cy="0" r="2" fill="currentColor"/>${p.invert ? '<circle cx="0" cy="-8" r="2.5"/>' : ''}`
};
P.GATE = {
  name: '論理ゲート', cat: 'semi', terms: { a: [-30, -10], b: [-30, 10], o: [30, 0] }, box: [-30, -18, 30, 18],
  desc: '入力の電圧がしきい値より高いか低いか（1 か 0 か）だけを見て、決まった規則で 0 V か Vhi を出す素子。比較器の結果を組み合わせて「抵抗を上げるか下げるか」を決めるのに使う。NOT と BUF は上側の入力だけを見る。',
  law: '出力 = Vhi × 論理(A, B)　（入力 > Vth を 1 とみなす）',
  params: [{ key: 'kind', label: '種類', type: 'sel', options: [['AND', 'AND'], ['OR', 'OR'], ['XOR', 'XOR'], ['NAND', 'NAND'], ['NOR', 'NOR'], ['XNOR', 'XNOR'], ['NOT', 'NOT'], ['BUF', 'BUF']], def: 'AND' }, { key: 'Vhi', label: 'High の出力電圧', unit: 'V', def: 5 }, { key: 'Vth', label: 'しきい値', unit: 'V', def: 2.5 }],
  svg: p => `<path d="M-18 -16H4A16 16 0 0 1 4 16H-18ZM-30 -10H-18M-30 10H-18M20 0H30"/><text x="-1" y="4" class="sym-s" text-anchor="middle">${p.kind || 'AND'}</text>`
};
P.DPOT = {
  name: 'デジタルポテンショメータ（2 連）', cat: 'learn', terms: { a1: [-40, -20], b1: [40, -20], a2: [-40, 20], b2: [40, 20], ud: [-10, 40], clk: [10, 40] }, box: [-40, -32, 40, 40],
  desc: '抵抗値を段階的に変えられる IC（AD5220 と同じ動き）。CLK に立ち上がりパルスが来るたびに、U/D が High なら 1 段上がり、Low なら 1 段下がる。2 本の抵抗（上と下）は連動していて、いつも同じ値になる。Dillavou ら (2021) はこれを「自分で値を変える抵抗」として辺に使った。',
  law: 'R = Rw + (段数 / (全段数 − 1)) × Rmax　／　CLK↑ のたびに 段数 ← 段数 ± 1',
  params: [{ key: 'Rmax', label: '最大抵抗 Rmax', unit: 'Ω', def: 100e3 }, { key: 'steps', label: '全段数', type: 'int', def: 128, min: 2 }, { key: 'Rw', label: '最小抵抗（ワイパ抵抗）Rw', unit: 'Ω', def: 100 }, { key: 'pos0', label: '最初の段数', type: 'int', def: 64 }],
  svg: () => `<path d="M-30 -32H30V30H-30ZM-40 -20H-18L-15 -25L-9 -15L-3 -25L3 -15L9 -25L15 -15L18 -20H40M-40 20H-18L-15 15L-9 25L-3 15L3 25L9 15L15 25L18 20H40M-10 30V40M10 30V40M-8 -8L6 -30M3 -29L6 -30L6 -26"/><text x="-10" y="27" class="sym-s" text-anchor="middle">U/D</text><text x="11" y="27" class="sym-s" text-anchor="middle">CLK</text>`,
  state: (st, s0, p) => ({ label: 'R', value: (p.Rw || 0) + st[s0] / (p.steps - 1) * p.Rmax, unit: 'Ω', frac: st[s0] / (p.steps - 1) })
};

/* --- 配線・計測 ---------------------------------------------------------- */
P.GND = {
  name: 'GND（接地）', cat: 'wire', terms: { t: [0, 0] }, box: [-10, 0, 10, 16],
  desc: '電圧の基準点（0 V）。回路のどの電圧も、ここから測った値として決まる。少なくとも 1 か所は必要。',
  law: 'V = 0', params: [],
  svg: () => `<path d="M0 0V8M-9 8H9M-5.5 12H5.5M-2 16H2"/>`
};
P.NET = {
  name: '名前つき配線', cat: 'wire', terms: { t: [0, 0] }, box: [0, -8, 40, 8],
  desc: '同じ名前をつけた点どうしは、線を引かなくてもつながっているとみなす。配線が込み入るのを避けるために使う。「全体で共通」にすると、モジュールの中と外でも同じ名前どうしがつながる（学習のクロック LEARN のように、全部の部品に配る信号に使う）。',
  law: '同じ名前の点は同じ電位', params: [{ key: 'name', label: '名前', type: 'text', def: 'A' }, { key: 'global', label: '全体で共通（モジュールの中ともつながる）', type: 'bool', def: 0 }],
  svg: p => `<path d="M0 0H6L10 -6H${14 + 7 * String(p.name || '').length}V6H10L6 0"/>`,
  textAt: p => ({ x: 12, y: 4, text: (p.global ? '◆' : '') + (p.name || '') })
};
P.PORT = {
  name: 'モジュールの端子', cat: 'wire', terms: { t: [0, 0] }, box: [-44, -8, 0, 8],
  desc: 'モジュール（部品のまとまり）の中から外へ出す端子。ここにつないだ配線が、モジュールを外から見たときのピンになる。「辺」で左右上下のどこにピンを出すかを選ぶ。',
  law: '外の配線と同じ電位',
  params: [{ key: 'name', label: '端子の名前', type: 'text', def: 'A' }, { key: 'side', label: 'ピンを出す辺', type: 'sel', options: [['L', '左'], ['R', '右'], ['T', '上'], ['B', '下']], def: 'L' }, { key: 'order', label: '並び順', type: 'int', def: 0 }, { key: 'desc', label: '説明', type: 'text', def: '' }],
  svg: p => `<path d="M0 0H-6L-11 -7H${-17 - 7 * String(p.name || '').length}V7H-11L-6 0" class="port-shape"/>`,
  textAt: p => ({ x: -13, y: 4, text: p.name || '', anchor: 'end' })
};
P.NODE = {
  name: '分岐点', cat: 'wire', terms: { t: [0, 0] }, box: [-4, -4, 4, 4],
  desc: '配線を枝分かれさせる点。何本でも配線をつなげる。', law: 'つながる配線はすべて同じ電位', params: [],
  svg: () => `<circle r="3" fill="currentColor"/>`
};
P.PROBE = {
  name: '電圧プローブ', cat: 'meter', terms: { t: [0, 0] }, box: [-10, -30, 10, 0],
  desc: 'つないだ点の電圧（GND との差）を測る。回路からは電流を取らない。「タスクの出力として読む」にすると、この電圧をネットワークの答えとして採点に使う。',
  law: '表示 = V（電流は流れない）',
  params: [{ key: 'role', label: '役割', type: 'sel', options: [['mon', '観測するだけ'], ['out', 'タスクの出力として読む']], def: 'mon' }, { key: 'ch', label: '何番目の出力か（0 から）', type: 'int', def: 0, showIf: p => p.role === 'out' }, { key: 'scale', label: '出力 1 あたりの電圧', unit: 'V', def: 1, showIf: p => p.role === 'out' }, { key: 'offset', label: '出力 0 の電圧', unit: 'V', def: 0, showIf: p => p.role === 'out' }, { key: 'name', label: '名前', type: 'text', def: '' }],
  svg: p => `<path d="M0 0V-10"/><circle cx="0" cy="-19" r="9"/><text x="0" y="-15" class="sym-t">V</text>`,
  tint: p => p.role === 'out' ? 'out' : null, live: true
};
P.DPROBE = {
  name: '差動プローブ', cat: 'meter', terms: { p: [0, -20], n: [0, 20] }, box: [-10, -20, 30, 20],
  desc: '2 点の間の電圧差 V(＋) − V(−) を測る。出力を 2 つのノードの差で読むネットワーク（差動出力）で使う。差で読むと、正の重みしか作れない抵抗でも「負の関係」を表せる。',
  law: '表示 = V(＋) − V(−)（電流は流れない）',
  params: [{ key: 'role', label: '役割', type: 'sel', options: [['mon', '観測するだけ'], ['out', 'タスクの出力として読む']], def: 'mon' }, { key: 'ch', label: '何番目の出力か（0 から）', type: 'int', def: 0, showIf: p => p.role === 'out' }, { key: 'scale', label: '出力 1 あたりの電圧', unit: 'V', def: 1, showIf: p => p.role === 'out' }, { key: 'offset', label: '出力 0 の電圧', unit: 'V', def: 0, showIf: p => p.role === 'out' }, { key: 'name', label: '名前', type: 'text', def: '' }],
  svg: () => `<path d="M0 -20V-10H8M0 20V10H8"/><circle cx="16" cy="0" r="10"/><text x="16" y="4" class="sym-t">V</text><text x="5" y="-12" class="sym-s">+</text><text x="5" y="18" class="sym-s">−</text>`,
  tint: p => p.role === 'out' ? 'out' : null, live: true
};
P.TEXT = {
  name: 'メモ', cat: 'wire', terms: {}, box: [0, -12, 80, 4],
  desc: '回路図に書き込む注釈。回路のふるまいには関係しない。', law: '', params: [{ key: 'text', label: '文字', type: 'text', def: 'メモ' }, { key: 'size', label: '文字の大きさ', type: 'int', def: 12 }],
  svg: () => ``
};

NNC.CATEGORIES = [
  { id: 'source', name: '電源・信号' },
  { id: 'passive', name: '受動素子' },
  { id: 'semi', name: '半導体・スイッチ' },
  { id: 'amp', name: 'アンプ・演算 IC' },
  { id: 'learn', name: '値を覚える素子' },
  { id: 'meter', name: '計測' },
  { id: 'wire', name: '配線' }
];
NNC.MODCATS = [
  { id: 'amp', name: 'アンプ回路' },
  { id: 'neuron', name: 'ニューロン・活性化' },
  { id: 'synapse', name: 'シナプス・重み' },
  { id: 'learn', name: '学習回路' },
  { id: 'user', name: '自作モジュール' }
];

/** 回転: rot は 90° 単位（時計回り） */
NNC.rotPt = function (x, y, rot) {
  switch (((rot % 4) + 4) % 4) { case 1: return [-y, x]; case 2: return [-x, -y]; case 3: return [y, -x]; default: return [x, y]; }
};

/** 部品の形（端子の位置と外形）を返す。モジュールは端子の定義から箱を作る */
NNC.partGeom = function (part, lib) {
  if (part.type.startsWith('M:')) {
    const m = lib[part.type.slice(2)];
    if (!m) return { terms: {}, box: [-40, -20, 40, 20], module: null, pins: [] };
    const ports = NNC.modulePorts(lib, part.type, part.p);
    const sides = { L: [], R: [], T: [], B: [] };
    ports.slice().sort((a, b) => a.order - b.order).forEach(pt => sides[pt.side in sides ? pt.side : 'L'].push(pt));
    const nv = Math.max(sides.L.length, sides.R.length, 1), nh = Math.max(sides.T.length, sides.B.length, 1);
    const hh = Math.max(20, nv * 10), hw = Math.max(m.w ? m.w / 2 : 50, nh * 10 + 10);
    const terms = {}, pins = [];
    const place = (arr, fn) => arr.forEach((pt, i) => { const [x, y, sd] = fn(i, arr.length); terms[pt.name] = [x, y]; pins.push({ name: pt.name, x, y, side: sd, desc: pt.desc }); });
    place(sides.L, (i, n) => [-hw - 10, -(n - 1) * 10 + i * 20, 'L']);
    place(sides.R, (i, n) => [hw + 10, -(n - 1) * 10 + i * 20, 'R']);
    place(sides.T, (i, n) => [-(n - 1) * 10 + i * 20, -hh - 10, 'T']);
    place(sides.B, (i, n) => [-(n - 1) * 10 + i * 20, hh + 10, 'B']);
    return { terms, box: [-hw, -hh, hw, hh], module: m, pins };
  }
  const d = P[part.type];
  if (!d) return { terms: {}, box: [-10, -10, 10, 10] };
  return { terms: d.terms, box: d.box, def: d };
};

/** 端子の画面上の位置（回転込み） */
NNC.termPos = function (part, term, lib) {
  const g = NNC.partGeom(part, lib), t = g.terms[term];
  if (!t) return [part.x, part.y];
  const [rx, ry] = NNC.rotPt(t[0], t[1], part.rot || 0);
  return [part.x + rx, part.y + ry];
};

})(typeof window !== 'undefined' ? window : globalThis);
