/* ============================================================================
 * sim.js — タスク（データセット）と、学習の進行役
 *
 * 進行役 (Runner) は「実験装置」にあたる。やることは次の 3 つだけ。
 *   1. データを 1 件選び、入力電源と教師電源の電圧を設定する
 *   2. 学習の手順（クロックの High/Low）を切り替えながら時間を進める
 *   3. 出力プローブの電圧を読んで、誤差と正解率を記録する
 * 重みの計算や書き換えは一切しない。重み（素子の内部状態）が変わるのは、
 * 回路の中を流れる電流・かかる電圧によって素子自身が変化したときだけ。
 * ========================================================================== */
(function (root) {
'use strict';
const NNC = root.NNC = root.NNC || {};

function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
NNC.rng = rng;
function gauss(r) { return Math.sqrt(-2 * Math.log(r() + 1e-12)) * Math.cos(2 * Math.PI * r()); }

const PIX = {
  z: [1, 1, 1, 0, 1, 0, 1, 1, 1],
  v: [1, 0, 1, 1, 0, 1, 0, 1, 0],
  n: [1, 1, 0, 1, 0, 1, 1, 0, 1]
};

/* データの値はどれも −1〜+1 の範囲。何ボルトにするかは回路側の電源の「倍率」「オフセット」で決める */
NNC.TASKS = [
  {
    id: 'xor', name: 'XOR（排他的論理和）', kind: 'class', nIn: 2, nOut: 1, view: 'map',
    desc: '2 つの入力が「違う」ときだけ +1、「同じ」ときは −1 を出す。直線 1 本では分けられないので、抵抗だけ（線形）の回路では原理的に学習できない。ダイオードなどの非線形素子が必要になる、いちばん小さな問題。',
    gen() { return [[-1, -1, -1], [-1, 1, 1], [1, -1, 1], [1, 1, -1]].map(r => ({ x: [r[0], r[1]], y: [r[2]] })); }
  },
  {
    id: 'and', name: 'AND（論理積）', kind: 'class', nIn: 2, nOut: 1, view: 'map',
    desc: '2 つの入力が両方 +1 のときだけ +1 を出す。直線 1 本で分けられる（線形分離可能）ので、1 層の回路でも学習できる。',
    gen() { return [[-1, -1, -1], [-1, 1, -1], [1, -1, -1], [1, 1, 1]].map(r => ({ x: [r[0], r[1]], y: [r[2]] })); }
  },
  {
    id: 'or', name: 'OR（論理和）', kind: 'class', nIn: 2, nOut: 1, view: 'map',
    desc: '2 つの入力のどちらかが +1 なら +1 を出す。直線 1 本で分けられる。',
    gen() { return [[-1, -1, -1], [-1, 1, 1], [1, -1, 1], [1, 1, 1]].map(r => ({ x: [r[0], r[1]], y: [r[2]] })); }
  },
  {
    id: 'blobs', name: '2 つのかたまり（直線で分かれる）', kind: 'class', nIn: 2, nOut: 1, view: 'map',
    desc: '平面上の 2 つの点の集まりを分ける。斜めの直線 1 本で分けられる。',
    gen(seed) { const r = rng(seed + 11), d = []; for (let i = 0; i < 40; i++) { const c = i % 2 ? 1 : -1; d.push({ x: [clip(0.45 * c + 0.22 * gauss(r)), clip(0.35 * c + 0.22 * gauss(r))], y: [c] }); } return d; }
  },
  {
    id: 'circle', name: '内側と外側（円で分かれる）', kind: 'class', nIn: 2, nOut: 1, view: 'map',
    desc: '中心に近い点は +1、遠い点は −1。境界が閉じた曲線になるので、隠れ層と非線形素子が必要。',
    gen(seed) { const r = rng(seed + 23), d = []; for (let i = 0; i < 48; i++) { const inner = i % 2 === 0, rad = inner ? 0.3 * Math.sqrt(r()) : 0.65 + 0.3 * r(), th = 2 * Math.PI * r(); d.push({ x: [clip(rad * Math.cos(th)), clip(rad * Math.sin(th))], y: [inner ? 1 : -1] }); } return d; }
  },
  {
    id: 'line', name: '直線のあてはめ（回帰）', kind: 'reg', nIn: 1, nOut: 1, view: 'curve',
    desc: '入力 x に対して y = 0.5x + 0.2 を出すように学習する。足し算と定数倍だけでできるので、抵抗だけの回路で学習できる。',
    gen() { const d = []; for (let i = 0; i < 9; i++) { const x = -1 + i / 4; d.push({ x: [x], y: [0.5 * x + 0.2] }); } return d; }
  },
  {
    id: 'bend', name: '折れ線のあてはめ（非線形の回帰）', kind: 'reg', nIn: 1, nOut: 1, view: 'curve',
    desc: '途中で傾きが変わる折れ線 y = 0.8|x| − 0.4 を学習する。直線では近似できないので、非線形素子が必要。',
    gen() { const d = []; for (let i = 0; i < 11; i++) { const x = -1 + i / 5; d.push({ x: [x], y: [0.8 * Math.abs(x) - 0.4] }); } return d; }
  },
  {
    id: 'reg2', name: '2 入力 2 出力の線形回帰', kind: 'reg', nIn: 2, nOut: 2, view: 'bars',
    desc: 'Dillavou ら (2021) の実験と同じ形の課題。出力 1 = 0.30·x1 + 0.20·x2、出力 2 = 0.15·x1 + 0.35·x2 を同時に学習する（x は 0〜1）。',
    gen(seed) { const r = rng(seed + 5), d = []; for (let i = 0; i < 24; i++) { const a = 0.2 + 0.8 * r(), b = 0.2 + 0.8 * r(); d.push({ x: [a, b], y: [0.30 * a + 0.20 * b, 0.15 * a + 0.35 * b] }); } return d; }
  },
  {
    id: 'pix3', name: '3×3 画素の文字（z・v・n）', kind: 'class', nIn: 9, nOut: 3, view: 'pix',
    desc: 'Prezioso ら (2015) がメモリスタのクロスバーで学習させた課題。3×3 の白黒画像が「z」「v」「n」のどれかを当てる。各文字につき、お手本 1 枚と、1 画素だけ反転させた 9 枚の計 10 枚（全部で 30 枚）。',
    classes: ['z', 'v', 'n'],
    gen() {
      const d = [];
      ['z', 'v', 'n'].forEach((k, ci) => {
        for (let f = -1; f < 9; f++) {
          const px = PIX[k].map((v, i) => (i === f ? 1 - v : v) ? 1 : -1);
          d.push({ x: px, y: [0, 1, 2].map(j => j === ci ? 1 : -1), cls: ci });
        }
      });
      return d;
    }
  }
];
NNC.TASKS.push({
  id: 'sweep', name: '入力を振るだけ（学習なし）', kind: 'reg', nIn: 2, nOut: 1, view: 'map', noTarget: true,
  desc: '正解のないタスク。入力 x1・x2 を平面全体で変えたときの回路の出力を、地図として見るだけ。学習しない回路（アンプやソフトマックスなど）のふるまいを調べるのに使う。',
  gen() { const d = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) d.push({ x: [i - 1, j - 1], y: [0] }); return d; }
});
function clip(v) { return Math.max(-1, Math.min(1, v)); }
NNC.taskById = id => NNC.TASKS.find(t => t.id === id) || NNC.TASKS[0];

NNC.defaultProtocol = () => ({ dt: 1e-3, phases: [{ name: '提示', steps: 1, clocks: { LEARN: 1 }, read: true }], evalClocks: {} });

/* ---------------------------------------------------------------------------
 * 進行役
 * ------------------------------------------------------------------------- */
class Runner {
  constructor(doc, lib, taskId, seed) {
    this.doc = doc; this.lib = lib;
    this.flat = NNC.flatten(doc, lib);
    this.errors = this.flat.errors.slice();
    this.ckt = new NNC.Circuit(this.flat.elements, this.flat.nNets);
    for (const w of this.ckt.warnings) this.errors.push(w.msg);
    this.protocol = doc.protocol || NNC.defaultProtocol();
    // 出力プローブ（ch の順）
    this.outs = this.flat.probes.filter(p => p.top && p.part.p.role === 'out').sort((a, b) => (a.part.p.ch | 0) - (b.part.p.ch | 0));
    this.monitors = this.flat.probes.filter(p => p.top);
    // 入力・教師の電源がいくつあるか
    this.nIn = 0; this.nTg = 0; this.clockNames = new Set();
    for (const e of this.flat.elements) {
      if (e.type !== 'V' && e.type !== 'I') continue;
      if (e.p.kind === 'in') this.nIn = Math.max(this.nIn, (e.p.ch | 0) + 1);
      if (e.p.kind === 'tg') this.nTg = Math.max(this.nTg, (e.p.ch | 0) + 1);
      if (e.p.kind === 'clk') this.clockNames.add(e.p.clock);
    }
    // 学習で変わる内部状態の一覧
    this.states = [];
    for (const e of this.ckt.active) {
      const pd = NNC.PARTS[e.type];
      if (e.type === 'MEM' || e.type === 'DPOT') this.states.push({ el: e, id: e.id, top: e.owner ? e.owner.top : e.part.id, kind: e.type });
      else if (e.type === 'C' && e.owner) {
        const m = lib[e.owner.type];
        if (m && m.state && m.state.part === e.part.id) this.states.push({ el: e, id: e.id, top: e.owner.top, kind: 'C', mdef: m.state });
      }
    }
    this.seed = seed || 1;
    this.setTask(taskId);
  }

  setTask(taskId) {
    this.task = NNC.taskById(taskId);
    this.data = this.task.gen(this.seed);
    this.rand = rng(this.seed * 7919 + 13);
    this.order = []; this.samples = 0; this.epoch = 0;
    this.history = [];     // {n, loss, acc}
    this.stateHist = [];   // 状態の履歴（間引き）
    this.runLoss = null; this.last = null;
    this.simTime = 0;
  }

  reset() { this.ckt.reset(); this.setTask(this.task.id); }

  _apply(sample, clocks) {
    const sg = this.ckt.sig;
    sg.x.fill(0); sg.y.fill(0);
    for (let i = 0; i < sample.x.length; i++) sg.x[i] = sample.x[i];
    if (sample.y) for (let i = 0; i < sample.y.length; i++) sg.y[i] = sample.y[i];
    const ph = sg.ph;
    for (const k of this.clockNames) ph[k] = 0;
    if (clocks) for (const k in clocks) ph[k] = clocks[k] ? 1 : 0;
  }

  readOutputs() {
    const o = new Array(this.outs.length), c = this.ckt;
    for (let i = 0; i < o.length; i++) {
      const pr = this.outs[i], p = pr.part.p;
      const v = c.v(pr.net) - (pr.net2 !== undefined ? c.v(pr.net2) : 0);
      o[i] = (v - (p.offset || 0)) / (p.scale || 1);
    }
    return o;
  }

  /** データ 1 件を回路に見せ、学習の手順を 1 巡させる。読み出した出力を返す */
  present(sample) {
    const pr = this.protocol, c = this.ckt;
    let out = null, ok = true;
    for (const ph of pr.phases) {
      this._apply(sample, ph.clocks);
      for (let s = 0; s < (ph.steps || 1); s++) { if (!c.step(pr.dt)) ok = false; }
      if (ph.read) out = this.readOutputs();
      this.simTime += pr.dt * (ph.steps || 1);
    }
    if (!out) out = this.readOutputs();
    this.last = { sample, out, ok };
    return out;
  }

  /** 学習を 1 ステップ（データ 1 件ぶん）進める */
  trainStep() {
    if (!this.order.length) {
      this.order = this.data.map((_, i) => i);
      for (let i = this.order.length - 1; i > 0; i--) { const j = Math.floor(this.rand() * (i + 1)); const t = this.order[i]; this.order[i] = this.order[j]; this.order[j] = t; }
      this.epoch++;
    }
    const smp = this.data[this.order.pop()];
    const out = this.present(smp);
    const l = this.lossOf(out, smp.y);
    this.runLoss = this.runLoss === null ? l : 0.95 * this.runLoss + 0.05 * l;
    this.samples++;
    return out;
  }

  lossOf(out, y) { let s = 0; const n = Math.min(out.length, y.length); for (let i = 0; i < n; i++) s += (out[i] - y[i]) ** 2; return n ? s / n : 0; }
  correct(out, y) {
    if (this.task.kind !== 'class') return null;
    if (y.length === 1) return (out[0] > 0) === (y[0] > 0);
    let a = 0, b = 0;
    for (let i = 1; i < y.length; i++) { if (out[i] > out[a]) a = i; if (y[i] > y[b]) b = i; }
    return a === b;
  }

  /** 素子の状態を動かさずに、入力 x に対する出力を読む（推論） */
  predict(x) {
    if (this.protocol.evalDynamic) {
      // 時間をかけて落ち着く回路（連想記憶など）: 手順どおりに動かして読み、素子の状態は元に戻す
      const snap = this.ckt.snapshot(), t = this.simTime, last = this.last;
      const out = this.present({ x });
      this.ckt.restore(snap); this.simTime = t; this.last = last;
      return out;
    }
    this._apply({ x }, this.protocol.evalClocks);
    this.ckt.solveFrozen();
    return this.readOutputs();
  }

  evaluate() {
    const snap = this.ckt.x.slice();
    let loss = 0, ok = 0; const outs = [];
    for (const smp of this.data) {
      const o = this.predict(smp.x);
      outs.push(o); loss += this.lossOf(o, smp.y);
      if (this.correct(o, smp.y)) ok++;
    }
    this.ckt.x.set(snap);
    const res = { n: this.samples, loss: loss / this.data.length, acc: this.task.kind === 'class' ? ok / this.data.length : null, outs };
    return res;
  }

  record() {
    const r = this.evaluate();
    this.history.push({ n: r.n, loss: r.loss, acc: r.acc });
    if (this.history.length > 600) this.history = this.history.filter((_, i) => i % 2 === 0);
    this.stateHist.push({ n: this.samples, v: this.stateValues().map(s => s.frac) });
    if (this.stateHist.length > 300) this.stateHist = this.stateHist.filter((_, i) => i % 2 === 0);
    this.lastEval = r;
    return r;
  }

  /** 学習で変わる状態の現在値 */
  stateValues() {
    const st = this.ckt.st;
    return this.states.map(s => {
      const e = s.el, p = e.p;
      if (s.kind === 'MEM') return { id: s.id, top: s.top, label: 'G', value: p.Goff + st[e.s0] * (p.Gon - p.Goff), unit: 'S', frac: st[e.s0] };
      if (s.kind === 'DPOT') return { id: s.id, top: s.top, label: 'R', value: (p.Rw || 0) + st[e.s0] / (p.steps - 1) * p.Rmax, unit: 'Ω', frac: st[e.s0] / (p.steps - 1) };
      const m = s.mdef, v = st[e.s0];
      return { id: s.id, top: s.top, label: m.label, value: v, unit: m.unit, frac: Math.max(0, Math.min(1, (v - m.min) / (m.max - m.min))) };
    });
  }

  /** 回路の構成がタスクに合っているかの注意書き */
  check() {
    const msgs = [], t = this.task;
    if (this.nIn < t.nIn) msgs.push(`このタスクは入力が ${t.nIn} 個ありますが、回路の入力電源（出すもの = 入力 x）は ${this.nIn} 個ぶんしかありません。`);
    if (this.nIn > t.nIn) msgs.push(`回路には入力 x${t.nIn + 1} 以降の電源がありますが、このタスクの入力は ${t.nIn} 個です（余った入力は 0 になります）。`);
    if (this.outs.length < t.nOut) msgs.push(`このタスクは出力が ${t.nOut} 個ありますが、「タスクの出力として読む」プローブは ${this.outs.length} 個です。`);
    if (this.nTg === 0 && !t.noTarget && !this.protocol.evalDynamic) msgs.push('教師 y を出す電源がありません。正解が回路に伝わらないので、学習は進みません（推論だけならこのままで構いません）。');
    return msgs;
  }
}
NNC.Runner = Runner;

})(typeof window !== 'undefined' ? window : globalThis);
