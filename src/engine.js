/* ============================================================================
 * engine.js — 回路ソルバー
 *
 *  - 修正節点解析 (MNA) で回路方程式を立てる
 *  - 非線形素子はニュートン法で線形化して反復する
 *  - 時間発展は後退オイラー法
 *  - 連立一次方程式は疎行列 LU 分解（Gilbert–Peierls の left-looking 法、
 *    Davis "Direct Methods for Sparse Linear Systems" の cs_lu と同じ手順）
 *
 * このファイルにはニューラルネットワークの計算は一切入っていない。
 * あるのはキルヒホッフの法則と、各素子の電圧-電流の関係だけ。
 * ========================================================================== */
(function (root) {
'use strict';
const NNC = root.NNC = root.NNC || {};

/* ---------------------------------------------------------------------------
 * 疎行列 LU
 * ------------------------------------------------------------------------- */
class SparseLU {
  /** n 次正方行列。Ap, Ai は CSC 形式の構造（列ポインタと行番号）。 */
  constructor(n, Ap, Ai) {
    this.n = n; this.Ap = Ap; this.Ai = Ai;
    this.q = SparseLU.minDegreeOrder(n, Ap, Ai);
    const cap = Math.max(16, Ai.length * 4 + n * 4);
    this.Lp = new Int32Array(n + 1); this.Li = new Int32Array(cap); this.Lx = new Float64Array(cap);
    this.Up = new Int32Array(n + 1); this.Ui = new Int32Array(cap); this.Ux = new Float64Array(cap);
    this.pinv = new Int32Array(n);
    this.x = new Float64Array(n);
    this.xi = new Int32Array(2 * n);
    this.mark = new Int32Array(n); this.stamp = 0;
    this.w = new Float64Array(n);
    this.lnz = 0; this.unz = 0;
  }

  /** A + Aᵀ のグラフに対する貪欲な最小次数順序（fill-in を減らす列順序）。 */
  static minDegreeOrder(n, Ap, Ai) {
    const adj = new Array(n);
    for (let i = 0; i < n; i++) adj[i] = new Set();
    for (let j = 0; j < n; j++) {
      for (let p = Ap[j]; p < Ap[j + 1]; p++) {
        const i = Ai[p];
        if (i !== j) { adj[i].add(j); adj[j].add(i); }
      }
    }
    const done = new Uint8Array(n);
    const q = new Int32Array(n);
    // 次数ごとのバケットではなく単純な線形探索（n は高々数千）
    for (let k = 0; k < n; k++) {
      let best = -1, bd = 1e9;
      for (let i = 0; i < n; i++) {
        if (!done[i]) { const d = adj[i].size; if (d < bd) { bd = d; best = i; if (d <= 1) break; } }
      }
      q[k] = best; done[best] = 1;
      const nb = adj[best];
      if (nb.size > 1 && nb.size <= 64) {
        const arr = Array.from(nb);
        for (let a = 0; a < arr.length; a++) {
          const sa = adj[arr[a]];
          for (let b = a + 1; b < arr.length; b++) { sa.add(arr[b]); adj[arr[b]].add(arr[a]); }
        }
      }
      for (const v of nb) adj[v].delete(best);
      adj[best] = null;
    }
    return q;
  }

  _grow(which, need) {
    if (which === 0) {
      if (need <= this.Li.length) return;
      const cap = Math.max(need, this.Li.length * 2);
      const Li = new Int32Array(cap); Li.set(this.Li); this.Li = Li;
      const Lx = new Float64Array(cap); Lx.set(this.Lx); this.Lx = Lx;
    } else {
      if (need <= this.Ui.length) return;
      const cap = Math.max(need, this.Ui.length * 2);
      const Ui = new Int32Array(cap); Ui.set(this.Ui); this.Ui = Ui;
      const Ux = new Float64Array(cap); Ux.set(this.Ux); this.Ux = Ux;
    }
  }

  /** 数値分解。Ax は構造 (Ap, Ai) に対応する値。成功すれば true。 */
  factor(Ax, tol) {
    const n = this.n, Ap = this.Ap, Ai = this.Ai, q = this.q;
    const Lp = this.Lp, Up = this.Up, pinv = this.pinv, x = this.x, xi = this.xi, mark = this.mark;
    if (tol === undefined) tol = 0.01;
    pinv.fill(-1); x.fill(0);
    let lnz = 0, unz = 0;
    for (let k = 0; k < n; k++) {
      Lp[k] = lnz; Up[k] = unz;
      this._grow(0, lnz + n); this._grow(1, unz + n);
      const Li = this.Li, Lx = this.Lx, Ui = this.Ui, Ux = this.Ux;
      const col = q[k];
      // --- reach: L のグラフで A(:,col) の非零から到達できる行を深さ優先で求める
      const st = ++this.stamp;
      let top = n;
      for (let p0 = Ap[col]; p0 < Ap[col + 1]; p0++) {
        const start = Ai[p0];
        if (mark[start] === st) continue;
        // 非再帰 DFS（xi[0..] を再帰スタック、xi[n..] を位置スタックに使う）
        let head = 0; xi[0] = start;
        while (head >= 0) {
          const j = xi[head];
          const jn = pinv[j];
          if (mark[j] !== st) { mark[j] = st; xi[n + head] = (jn < 0) ? 0 : Lp[jn]; }
          let done = true;
          const p2 = (jn < 0) ? 0 : ((jn + 1 <= k) ? (jn + 1 === k ? lnz : Lp[jn + 1]) : 0);
          for (let p = xi[n + head]; p < p2; p++) {
            const i = Li[p];
            if (mark[i] === st) continue;
            xi[n + head] = p; xi[++head] = i; done = false; break;
          }
          if (done) { head--; xi[--top] = j; }
        }
      }
      // --- 疎な三角求解 x = L \ A(:,col)
      for (let p = top; p < n; p++) x[xi[p]] = 0;
      for (let p = Ap[col]; p < Ap[col + 1]; p++) x[Ai[p]] = Ax[p];
      for (let px = top; px < n; px++) {
        const j = xi[px], J = pinv[j];
        if (J < 0) continue;
        const xj = x[j];
        const pe = (J + 1 === k) ? lnz : Lp[J + 1];
        for (let p = Lp[J] + 1; p < pe; p++) x[Li[p]] -= Lx[p] * xj;
      }
      // --- ピボット選択
      let ipiv = -1, a = -1;
      for (let p = top; p < n; p++) {
        const i = xi[p];
        if (pinv[i] < 0) { const t = Math.abs(x[i]); if (t > a) { a = t; ipiv = i; } }
        else { Ui[unz] = pinv[i]; Ux[unz++] = x[i]; }
      }
      if (ipiv === -1 || !(a > 1e-300)) { for (let p = top; p < n; p++) x[xi[p]] = 0; return false; }
      if (pinv[col] < 0 && Math.abs(x[col]) >= a * tol) ipiv = col;
      const pivot = x[ipiv];
      Ui[unz] = k; Ux[unz++] = pivot;
      pinv[ipiv] = k;
      Li[lnz] = ipiv; Lx[lnz++] = 1;
      for (let p = top; p < n; p++) {
        const i = xi[p];
        if (pinv[i] < 0) { Li[lnz] = i; Lx[lnz++] = x[i] / pivot; }
        x[i] = 0;
      }
    }
    Lp[n] = lnz; Up[n] = unz;
    const Li = this.Li;
    for (let p = 0; p < lnz; p++) Li[p] = pinv[Li[p]];
    this.lnz = lnz; this.unz = unz;
    return true;
  }

  /** 分解済みの行列で A x = b を解く。b は破壊しない。結果は out に入る。 */
  solve(b, out) {
    const n = this.n, w = this.w, pinv = this.pinv, q = this.q;
    const Lp = this.Lp, Li = this.Li, Lx = this.Lx, Up = this.Up, Ui = this.Ui, Ux = this.Ux;
    for (let i = 0; i < n; i++) w[pinv[i]] = b[i];
    for (let j = 0; j < n; j++) {
      const xj = w[j];
      if (xj !== 0) for (let p = Lp[j] + 1; p < Lp[j + 1]; p++) w[Li[p]] -= Lx[p] * xj;
    }
    for (let j = n - 1; j >= 0; j--) {
      const pe = Up[j + 1] - 1;
      const xj = w[j] / Ux[pe]; w[j] = xj;
      if (xj !== 0) for (let p = Up[j]; p < pe; p++) w[Ui[p]] -= Ux[p] * xj;
    }
    for (let k = 0; k < n; k++) out[q[k]] = w[k];
  }
}
NNC.SparseLU = SparseLU;

/* ---------------------------------------------------------------------------
 * 素子モデル
 *
 * 各素子は次の 3 つだけを持つ。
 *   pattern(el, add)  : 行列のどこに値を書くか（構造）
 *   stamp(el, S)      : 現在の反復点での電圧-電流関係を行列と右辺に書く
 *   commit(el, S)     : 時間ステップが確定したあと、素子の内部状態を進める
 *
 * el.n   … 端子がつながる節点番号
 * el.sl  … pattern で宣言した順のスロット番号
 * el.p   … パラメータ
 * el.s0  … 状態配列 S.st 内の先頭位置
 * el.br  … 枝電流の未知数の番号（必要な素子だけ）
 * ------------------------------------------------------------------------- */
const VT = 0.025852;   // 熱電圧 kT/q (300 K)
const GMIN = 1e-12;

function pnjlim(vnew, vold, vt, vcrit, S) {
  if (vnew > vcrit && Math.abs(vnew - vold) > 2 * vt) {
    if (vold > 0) {
      const arg = 1 + (vnew - vold) / vt;
      vnew = (arg > 0) ? vold + vt * Math.log(arg) : vcrit;
    } else {
      vnew = vt * Math.log(vnew / vt);
    }
    S.limited = true;
  }
  return vnew;
}
function sigm(u) { return u > 40 ? 1 : (u < -40 ? 0 : 1 / (1 + Math.exp(-u))); }
function condPattern(add, a, b) { add(a, a); add(a, b); add(b, a); add(b, b); }
function condStamp(A, sl, o, g) { A[sl[o]] += g; A[sl[o + 1]] -= g; A[sl[o + 2]] -= g; A[sl[o + 3]] += g; }

/** 電源の値。役割ごとに信号発生器（タスク）から値を受け取る。 */
function sourceValue(p, S) {
  const sg = S.sig;
  switch (p.kind) {
    case 'in':  return (p.offset || 0) + (p.scale === undefined ? 1 : p.scale) * (sg.x[p.ch | 0] || 0);
    case 'tg':  return (p.offset || 0) + (p.scale === undefined ? 1 : p.scale) * (sg.y[p.ch | 0] || 0);
    case 'clk': return sg.ph[p.clock] ? (p.hi === undefined ? 5 : p.hi) : (p.lo || 0);
    case 'sin': return (p.offset || 0) + (p.amp || 0) * Math.sin(2 * Math.PI * (p.freq || 0) * S.t + (p.phase || 0));
    case 'pulse': {
      const per = p.period || 1, ph = ((S.t - (p.delay || 0)) / per) % 1;
      return (S.t >= (p.delay || 0) && ph >= 0 && ph < (p.duty === undefined ? 0.5 : p.duty)) ? (p.hi === undefined ? 5 : p.hi) : (p.lo || 0);
    }
    default: return p.V || 0;
  }
}
NNC.sourceValue = sourceValue;

const T = NNC.ELEM = {};

/* 抵抗: i = (va - vb) / R */
T.R = {
  term: ['a', 'b'],
  pattern(el, add) { condPattern(add, el.n[0], el.n[1]); },
  stamp(el, S) { condStamp(S.A, el.sl, 0, 1 / Math.max(el.p.R, 1e-6)); },
  current(el, S) { return (S.x[el.n[0]] - S.x[el.n[1]]) / Math.max(el.p.R, 1e-6); }
};

/* キャパシタ: i = C dv/dt  （後退オイラー: i = C (v - v_old) / dt） */
T.C = {
  term: ['a', 'b'], nState: 1,
  init(el, S) { S.st[el.s0] = el.p.ic || 0; },
  pattern(el, add) { condPattern(add, el.n[0], el.n[1]); },
  stamp(el, S) {
    const g = el.p.C / (S.frozen ? S.dt * 1e-6 : S.dt);
    const vc = S.st[el.s0];
    condStamp(S.A, el.sl, 0, g);
    S.b[el.n[0]] += g * vc; S.b[el.n[1]] -= g * vc;
  },
  commit(el, S) { S.st[el.s0] = S.x[el.n[0]] - S.x[el.n[1]]; },
  current(el, S) { return el.p.C / S.dt * (S.x[el.n[0]] - S.x[el.n[1]] - S.st[el.s0]); }
};

/* 電圧源: va - vb = V(t)。片側が既知電位なら未知数を増やさずに節点電位を固定する */
T.V = {
  term: ['p', 'n'], nBranch: 1, isSource: true,
  pattern(el, add) {
    if (el.fixed) return;
    const a = el.n[0], b = el.n[1], k = el.br;
    add(a, k); add(b, k); add(k, a); add(k, b);
  },
  stamp(el, S) {
    if (el.fixed) return;
    const A = S.A, sl = el.sl;
    A[sl[0]] += 1; A[sl[1]] -= 1; A[sl[2]] += 1; A[sl[3]] -= 1;
    S.b[el.br] += sourceValue(el.p, S);
  },
  current(el, S) { return el.fixed ? NaN : S.x[el.br]; }
};

/* 電流源: p から n へ（素子の中を）I(t) が流れる */
T.I = {
  term: ['p', 'n'],
  pattern() {},
  stamp(el, S) { const i = sourceValue(el.p, S); S.b[el.n[0]] -= i; S.b[el.n[1]] += i; },
  current(el, S) { return sourceValue(el.p, S); }
};

/* 電流計: 0 V の電圧源。枝電流を読む */
T.AM = {
  term: ['a', 'b'], nBranch: 1,
  pattern(el, add) { const a = el.n[0], b = el.n[1], k = el.br; add(a, k); add(b, k); add(k, a); add(k, b); },
  stamp(el, S) { const A = S.A, sl = el.sl; A[sl[0]] += 1; A[sl[1]] -= 1; A[sl[2]] += 1; A[sl[3]] -= 1; },
  current(el, S) { return S.x[el.br]; }
};

/* ダイオード: i = Is (exp(v / (n Vt)) - 1)   （ショックレーの式） */
T.D = {
  term: ['a', 'k'], nState: 1, nonlinear: true,
  init(el, S) { S.st[el.s0] = 0; },
  pattern(el, add) { condPattern(add, el.n[0], el.n[1]); },
  stamp(el, S) {
    const p = el.p, nvt = (p.n || 1) * VT, Is = p.Is || 1e-12;
    const vcrit = nvt * Math.log(nvt / (1.41421356 * Is));
    let v = S.x[el.n[0]] - S.x[el.n[1]];
    v = pnjlim(v, S.st[el.s0], nvt, vcrit, S);
    S.st[el.s0] = v;
    const e = Math.exp(Math.min(v / nvt, 80));
    const i = Is * (e - 1) + GMIN * v;
    const g = Is * e / nvt + GMIN;
    condStamp(S.A, el.sl, 0, g);
    const ieq = i - g * v;
    S.b[el.n[0]] -= ieq; S.b[el.n[1]] += ieq;
  },
  current(el, S) {
    const p = el.p, nvt = (p.n || 1) * VT, v = S.x[el.n[0]] - S.x[el.n[1]];
    return (p.Is || 1e-12) * (Math.exp(Math.min(v / nvt, 80)) - 1);
  }
};

/* オペアンプ: vout = A (v+ - v-)、ただし出力は電源レール [Vlo, Vhi] で飽和する。入力電流は 0 */
T.OPAMP = {
  term: ['p', 'n', 'o'], nBranch: 1, nState: 2, nonlinear: true,
  init(el, S) { S.st[el.s0] = 0; S.st[el.s0 + 1] = 0; },
  pattern(el, add) { const o = el.n[2], k = el.br; add(o, k); add(k, o); add(k, el.n[0]); add(k, el.n[1]); },
  stamp(el, S) {
    const p = el.p, A = p.A || 1e5, hi = p.Vhi === undefined ? 12 : p.Vhi, lo = p.Vlo === undefined ? -12 : p.Vlo;
    const sl = el.sl, M = S.A;
    let vd = S.x[el.n[0]] - S.x[el.n[1]];
    let reg = (A * vd >= hi) ? 1 : ((A * vd <= lo) ? -1 : 0);
    const regOld = S.st[el.s0 + 1];
    if (reg !== 0 && regOld !== 0 && reg !== regOld) {   // 飽和から反対側の飽和へ飛んだら線形域の中央に戻す
      vd = (hi + lo) / (2 * A); reg = 0; S.limited = true;
    }
    S.st[el.s0] = vd; S.st[el.s0 + 1] = reg;
    M[sl[0]] += 1; M[sl[1]] += 1;
    if (reg === 0) { M[sl[2]] -= A; M[sl[3]] += A; }
    else S.b[el.br] += (reg > 0 ? hi : lo);
  },
  current(el, S) { return S.x[el.br]; }
};

/* 電圧制御電圧源 (VCVS): v(op) - v(on) = gain × (v(cp) - v(cn)) */
T.VCVS = {
  term: ['op', 'on', 'cp', 'cn'], nBranch: 1,
  pattern(el, add) { const n = el.n, k = el.br; add(n[0], k); add(n[1], k); add(k, n[0]); add(k, n[1]); add(k, n[2]); add(k, n[3]); },
  stamp(el, S) {
    const A = S.A, sl = el.sl, g = el.p.gain;
    A[sl[0]] += 1; A[sl[1]] -= 1; A[sl[2]] += 1; A[sl[3]] -= 1; A[sl[4]] -= g; A[sl[5]] += g;
  },
  current(el, S) { return S.x[el.br]; }
};

/* 電圧制御電流源 (VCCS): op から on へ gm × (v(cp) - v(cn)) が流れる */
T.VCCS = {
  term: ['op', 'on', 'cp', 'cn'],
  pattern(el, add) { const n = el.n; add(n[0], n[2]); add(n[0], n[3]); add(n[1], n[2]); add(n[1], n[3]); },
  stamp(el, S) { const A = S.A, sl = el.sl, g = el.p.gm; A[sl[0]] += g; A[sl[1]] -= g; A[sl[2]] -= g; A[sl[3]] += g; },
  current(el, S) { return el.p.gm * (S.x[el.n[2]] - S.x[el.n[3]]); }
};

/* 双方向アンプ: 順方向は電圧を gv 倍（VCVS）、逆方向は出力側の電流を gi 倍して入力側に返す（CCCS）
 *   v(out) = gv × v(in)、 i(in) = gi × i(out)   （電位はすべて GND 基準）
 *   i(out) は out 端子から外へ流れ出す電流、i(in) は in 端子へ外から流れ込む電流 */
T.BIAMP = {
  term: ['in', 'out'], nBranch: 1,
  pattern(el, add) { const a = el.n[0], o = el.n[1], k = el.br; add(o, k); add(k, o); add(k, a); add(a, k); },
  stamp(el, S) {
    const A = S.A, sl = el.sl;
    A[sl[0]] -= 1;                  // 枝電流 k は out 端子から外へ流れ出す向き
    A[sl[1]] += 1; A[sl[2]] -= el.p.gv;
    A[sl[3]] += el.p.gi;            // in 端子から素子へ gi × k が流れ込む
  },
  current(el, S) { return S.x[el.br]; }
};

/* アナログ乗算器: W = (X1 - X2)(Y1 - Y2) / Vs + Z   （AD633 と同じ伝達関数） */
T.MULT = {
  term: ['x1', 'x2', 'y1', 'y2', 'z', 'w'], nBranch: 1, nonlinear: true,
  pattern(el, add) { const n = el.n, k = el.br; add(n[5], k); add(k, n[5]); add(k, n[0]); add(k, n[1]); add(k, n[2]); add(k, n[3]); add(k, n[4]); },
  stamp(el, S) {
    const A = S.A, sl = el.sl, n = el.n, x = S.x, vs = el.p.Vs || 10;
    const vx = x[n[0]] - x[n[1]], vy = x[n[2]] - x[n[3]];
    A[sl[0]] += 1; A[sl[1]] += 1;
    A[sl[2]] -= vy / vs; A[sl[3]] += vy / vs;
    A[sl[4]] -= vx / vs; A[sl[5]] += vx / vs;
    A[sl[6]] -= 1;
    S.b[el.br] -= vx * vy / vs;
  },
  current(el, S) { return S.x[el.br]; }
};

/* MOSFET（レベル 1、2 乗則）。n チャネル:
 *   遮断   vgs <= Vt            : id = 0
 *   線形   vds <  vgs - Vt      : id = K [(vgs - Vt) vds - vds²/2]
 *   飽和   vds >= vgs - Vt      : id = K/2 (vgs - Vt)² (1 + λ vds)
 * ドレインとソースは対称で、電位の低いほうがソースとして働く。ゲート電流は 0 */
function mosStamp(el, S, pol) {
  const p = el.p, K = p.K, Vt = p.Vt, lam = p.lambda || 0;
  const n = el.n, x = S.x, sl = el.sl, A = S.A;
  const vg = pol * x[n[0]], vd0 = pol * x[n[1]], vs0 = pol * x[n[2]];
  const sw = vd0 < vs0;                       // 入れ替え
  const vd = sw ? vs0 : vd0, vs = sw ? vd0 : vs0;
  const vgs = vg - vs, vds = vd - vs, vov = vgs - Vt;
  let id, gm, gds;
  if (vov <= 0) { id = 0; gm = 0; gds = 0; }
  else if (vds < vov) { id = K * (vov * vds - 0.5 * vds * vds); gm = K * vds; gds = K * (vov - vds); }
  else { id = 0.5 * K * vov * vov * (1 + lam * vds); gm = K * vov * (1 + lam * vds); gds = 0.5 * K * vov * vov * lam; }
  gds += GMIN; id += GMIN * vds;
  // スロット: 行 D → [g, d, s] = 0,1,2   行 S → [g, d, s] = 3,4,5
  const rD = sw ? 3 : 0, rS = sw ? 0 : 3, cD = sw ? 2 : 1, cS = sw ? 1 : 2;
  A[sl[rD]] += gm; A[sl[rD + cD]] += gds; A[sl[rD + cS]] -= gm + gds;
  A[sl[rS]] -= gm; A[sl[rS + cD]] -= gds; A[sl[rS + cS]] += gm + gds;
  const ieq = pol * (id - gm * vgs - gds * vds);
  const D = sw ? n[2] : n[1], Sn = sw ? n[1] : n[2];
  S.b[D] -= ieq; S.b[Sn] += ieq;
}
function mosCurrent(el, S, pol) {
  const p = el.p, n = el.n, x = S.x;
  const vg = pol * x[n[0]], vd0 = pol * x[n[1]], vs0 = pol * x[n[2]];
  const sw = vd0 < vs0, vd = sw ? vs0 : vd0, vs = sw ? vd0 : vs0;
  const vov = vg - vs - p.Vt, vds = vd - vs;
  let id = 0;
  if (vov > 0) id = (vds < vov) ? p.K * (vov * vds - 0.5 * vds * vds) : 0.5 * p.K * vov * vov * (1 + (p.lambda || 0) * vds);
  return pol * (sw ? -id : id);
}
function mosPattern(el, add) { const g = el.n[0], d = el.n[1], s = el.n[2]; add(d, g); add(d, d); add(d, s); add(s, g); add(s, d); add(s, s); }
T.NMOS = { term: ['g', 'd', 's'], nonlinear: true, pattern: mosPattern, stamp(el, S) { mosStamp(el, S, 1); }, current(el, S) { return mosCurrent(el, S, 1); } };
T.PMOS = { term: ['g', 'd', 's'], nonlinear: true, pattern: mosPattern, stamp(el, S) { mosStamp(el, S, -1); }, current(el, S) { return mosCurrent(el, S, -1); } };

/* バイポーラトランジスタ（エバース・モルの輸送モデル）。npn:
 *   ic = Is (e^{vbe/Vt} - e^{vbc/Vt}) - (Is/βr)(e^{vbc/Vt} - 1)
 *   ib = (Is/βf)(e^{vbe/Vt} - 1) + (Is/βr)(e^{vbc/Vt} - 1) */
function bjtStamp(el, S, pol) {
  const p = el.p, Is = p.Is || 1e-14, bf = p.bf || 100, br = p.br || 1;
  const n = el.n, x = S.x, sl = el.sl, A = S.A, st = S.st, s0 = el.s0;
  const vcrit = VT * Math.log(VT / (1.41421356 * Is));
  let vbe = pol * (x[n[1]] - x[n[2]]), vbc = pol * (x[n[1]] - x[n[0]]);
  vbe = pnjlim(vbe, st[s0], VT, vcrit, S); vbc = pnjlim(vbc, st[s0 + 1], VT, vcrit, S);
  st[s0] = vbe; st[s0 + 1] = vbc;
  const ee = Math.exp(Math.min(vbe / VT, 80)), ec = Math.exp(Math.min(vbc / VT, 80));
  const ife = Is * (ee - 1), ire = Is * (ec - 1);
  const gfe = Is * ee / VT + GMIN, gre = Is * ec / VT + GMIN;
  const ic = ife - ire - ire / br, ib = ife / bf + ire / br;
  const gcbe = gfe, gcbc = -gre * (1 + 1 / br), gbbe = gfe / bf, gbbc = gre / br;
  // 行 c: 列 [c, b, e] = 0,1,2   行 b: 3,4,5   行 e: 6,7,8
  // ic = ic0 + gcbe (vbe - vbe0) + gcbc (vbc - vbc0),  vbe = vb - ve, vbc = vb - vc
  A[sl[0]] -= gcbc; A[sl[1]] += gcbe + gcbc; A[sl[2]] -= gcbe;
  A[sl[3]] -= gbbc; A[sl[4]] += gbbe + gbbc; A[sl[5]] -= gbbe;
  A[sl[6]] += gcbc + gbbc; A[sl[7]] -= gcbe + gcbc + gbbe + gbbc; A[sl[8]] += gcbe + gbbe;
  const ceq = pol * (ic - gcbe * vbe - gcbc * vbc), beq = pol * (ib - gbbe * vbe - gbbc * vbc);
  S.b[n[0]] -= ceq; S.b[n[1]] -= beq; S.b[n[2]] += ceq + beq;
}
function bjtPattern(el, add) { const n = el.n; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) add(n[r], n[c]); }
function bjtCurrent(el, S, pol) {
  const p = el.p, Is = p.Is || 1e-14, n = el.n, x = S.x;
  const vbe = pol * (x[n[1]] - x[n[2]]), vbc = pol * (x[n[1]] - x[n[0]]);
  const ife = Is * (Math.exp(Math.min(vbe / VT, 80)) - 1), ire = Is * (Math.exp(Math.min(vbc / VT, 80)) - 1);
  return pol * (ife - ire - ire / (p.br || 1));
}
T.NPN = { term: ['c', 'b', 'e'], nState: 2, nonlinear: true, init(el, S) { S.st[el.s0] = 0; S.st[el.s0 + 1] = 0; }, pattern: bjtPattern, stamp(el, S) { bjtStamp(el, S, 1); }, current(el, S) { return bjtCurrent(el, S, 1); } };
T.PNP = { term: ['c', 'b', 'e'], nState: 2, nonlinear: true, init(el, S) { S.st[el.s0] = 0; S.st[el.s0 + 1] = 0; }, pattern: bjtPattern, stamp(el, S) { bjtStamp(el, S, -1); }, current(el, S) { return bjtCurrent(el, S, -1); } };

/* メモリスタ（しきい値つきの抵抗変化素子）:
 *   i = G(w) v,   G(w) = Goff + w (Gon - Goff),   0 <= w <= 1
 *   dw/dt = k (v - Vp)        （v >  Vp のとき。セット: 導通が上がる）
 *         = k (v + Vn)        （v < -Vn のとき。リセット: 導通が下がる）
 *         = 0                 （それ以外。読み出し電圧では状態は変わらない）
 *   window=1 のときは変化量に (1-w) または w を掛ける（端に近づくほど変化が鈍る） */
T.MEM = {
  term: ['p', 'n'], nState: 1,
  init(el, S) { S.st[el.s0] = Math.min(1, Math.max(0, el.p.w0 === undefined ? 0.5 : el.p.w0)); },
  g(el, S) { const p = el.p; return p.Goff + S.st[el.s0] * (p.Gon - p.Goff); },
  pattern(el, add) { condPattern(add, el.n[0], el.n[1]); },
  stamp(el, S) { condStamp(S.A, el.sl, 0, T.MEM.g(el, S)); },
  commit(el, S) {
    const p = el.p, v = S.x[el.n[0]] - S.x[el.n[1]];
    let w = S.st[el.s0], dw = 0;
    if (v > p.Vp) dw = p.k * (v - p.Vp) * S.dt * (p.window ? (1 - w) : 1);
    else if (v < -p.Vn) dw = p.k * (v + p.Vn) * S.dt * (p.window ? w : 1);
    if (dw !== 0) { w += dw; S.st[el.s0] = w < 0 ? 0 : (w > 1 ? 1 : w); }
  },
  current(el, S) { return T.MEM.g(el, S) * (S.x[el.n[0]] - S.x[el.n[1]]); }
};

/* 電圧制御スイッチ: 制御電圧がしきい値より高いと導通 (Ron)、低いと遮断 (Roff) */
function swG(p, vc) { const gon = 1 / (p.Ron || 1), goff = 1 / (p.Roff || 1e9); return goff + (gon - goff) * sigm((vc - (p.Vth === undefined ? 2.5 : p.Vth)) / 0.05); }
function swDG(p, vc) { const gon = 1 / (p.Ron || 1), goff = 1 / (p.Roff || 1e9); const s = sigm((vc - (p.Vth === undefined ? 2.5 : p.Vth)) / 0.05); return (gon - goff) * s * (1 - s) / 0.05; }
T.SW = {
  term: ['a', 'b', 'c'], nonlinear: true,
  pattern(el, add) { const a = el.n[0], b = el.n[1], c = el.n[2]; condPattern(add, a, b); add(a, c); add(b, c); },
  stamp(el, S) {
    const n = el.n, x = S.x, sl = el.sl, A = S.A, p = el.p;
    const vc = x[n[2]], vab = x[n[0]] - x[n[1]];
    const inv = p.invert ? -1 : 1, vth = p.Vth === undefined ? 2.5 : p.Vth;
    const vce = inv > 0 ? vc : 2 * vth - vc;
    const g = swG(p, vce), gc = inv * swDG(p, vce) * vab;
    condStamp(A, sl, 0, g);
    A[sl[4]] += gc; A[sl[5]] -= gc;
    S.b[n[0]] += gc * vc; S.b[n[1]] -= gc * vc;
  },
  current(el, S) {
    const p = el.p, vth = p.Vth === undefined ? 2.5 : p.Vth, vc = S.x[el.n[2]];
    return swG(p, p.invert ? 2 * vth - vc : vc) * (S.x[el.n[0]] - S.x[el.n[1]]);
  }
};

/* 論理ゲート: 入力がしきい値より高ければ 1。出力は 0 V または Vhi の電圧源 */
function gateEval(kind, a, b) {
  switch (kind) {
    case 'AND': return [a * b, b, a];
    case 'OR': return [a + b - a * b, 1 - b, 1 - a];
    case 'NAND': return [1 - a * b, -b, -a];
    case 'NOR': return [1 - (a + b - a * b), -(1 - b), -(1 - a)];
    case 'XOR': return [a + b - 2 * a * b, 1 - 2 * b, 1 - 2 * a];
    case 'XNOR': return [1 - (a + b - 2 * a * b), -(1 - 2 * b), -(1 - 2 * a)];
    case 'NOT': return [1 - a, -1, 0];
    default: return [a, 1, 0];   // BUF
  }
}
T.GATE = {
  term: ['a', 'b', 'o'], nBranch: 1, nonlinear: true,
  pattern(el, add) { const n = el.n, k = el.br; add(n[2], k); add(k, n[2]); add(k, n[0]); add(k, n[1]); },
  stamp(el, S) {
    const p = el.p, n = el.n, x = S.x, sl = el.sl, A = S.A;
    const vth = p.Vth === undefined ? 2.5 : p.Vth, hi = p.Vhi === undefined ? 5 : p.Vhi, w = 0.05;
    const va = x[n[0]], vb = x[n[1]];
    const sa = sigm((va - vth) / w), sb = sigm((vb - vth) / w);
    const r = gateEval(p.kind, sa, sb);
    const da = hi * r[1] * sa * (1 - sa) / w, db = hi * r[2] * sb * (1 - sb) / w;
    A[sl[0]] += 1; A[sl[1]] += 1; A[sl[2]] -= da; A[sl[3]] -= db;
    S.b[el.br] += hi * r[0] - da * va - db * vb;
  },
  current(el, S) { return S.x[el.br]; }
};

/* デジタルポテンショメータ（可変抵抗モード、2 連）:
 *   R = Rw + pos / (steps - 1) × Rmax
 *   CLK の立ち上がりごとに、U/D が High なら pos を 1 つ増やし、Low なら 1 つ減らす
 *   2 連 (a1-b1, a2-b2) は同じ pos を共有する */
T.DPOT = {
  term: ['a1', 'b1', 'a2', 'b2', 'ud', 'clk'], nState: 2,
  init(el, S) { const p = el.p; S.st[el.s0] = Math.round(Math.min(p.steps - 1, Math.max(0, p.pos0 === undefined ? (p.steps - 1) / 2 : p.pos0))); S.st[el.s0 + 1] = 0; },
  r(el, S) { const p = el.p; return (p.Rw || 0) + S.st[el.s0] / (p.steps - 1) * p.Rmax; },
  pattern(el, add) { condPattern(add, el.n[0], el.n[1]); condPattern(add, el.n[2], el.n[3]); },
  stamp(el, S) { const g = 1 / Math.max(T.DPOT.r(el, S), 1e-3); condStamp(S.A, el.sl, 0, g); condStamp(S.A, el.sl, 4, g); },
  commit(el, S) {
    const p = el.p, vth = p.Vth === undefined ? 2.5 : p.Vth;
    const clk = S.x[el.n[5]] > vth ? 1 : 0;
    if (clk && !S.st[el.s0 + 1]) {
      const up = S.x[el.n[4]] > vth;
      S.st[el.s0] = Math.min(p.steps - 1, Math.max(0, S.st[el.s0] + (up ? 1 : -1)));
    }
    S.st[el.s0 + 1] = clk;
  },
  current(el, S) { return (S.x[el.n[0]] - S.x[el.n[1]]) / Math.max(T.DPOT.r(el, S), 1e-3); }
};

/* ---------------------------------------------------------------------------
 * 回路全体
 * ------------------------------------------------------------------------- */
class Circuit {
  /**
   * elements: [{type, nodes:[net番号...], p:{...}, id}]  net 0 は GND
   * nNets   : ネットの総数（GND を含む）
   */
  constructor(elements, nNets) {
    this.elements = elements;
    this.nNets = nNets;
    this.warnings = [];
    this.sig = { x: new Float64Array(64), y: new Float64Array(64), ph: {} };
    this.t = 0; this.dt = 1e-3; this.frozen = false; this.limited = false;
    this.stats = { iters: 0, solves: 0, fails: 0, retries: 0 };
    this._compile();
    this.reset();
  }

  _compile() {
    const els = this.elements, nNets = this.nNets;
    // --- 1. 接地された電圧源で電位が決まるネットを「固定」にする
    const fixedBy = new Int32Array(nNets).fill(-1);   // ネット → 電圧源の番号
    const fixedSign = new Int8Array(nNets);
    const fixedBase = new Int32Array(nNets).fill(-1);
    const isFixed = new Uint8Array(nNets); isFixed[0] = 1;
    let changed = true;
    while (changed) {
      changed = false;
      for (let i = 0; i < els.length; i++) {
        const el = els[i];
        if (el.type !== 'V' || el.fixed) continue;
        const a = el.nodes[0], b = el.nodes[1];
        if (a === b) { this.warnings.push({ id: el.id, msg: '電圧源の両端が同じ配線につながっています' }); el.fixed = true; el.dead = true; continue; }
        if (isFixed[b] && !isFixed[a]) { isFixed[a] = 1; fixedBy[a] = i; fixedSign[a] = 1; fixedBase[a] = b; el.fixed = true; changed = true; }
        else if (isFixed[a] && !isFixed[b]) { isFixed[b] = 1; fixedBy[b] = i; fixedSign[b] = -1; fixedBase[b] = a; el.fixed = true; changed = true; }
        else if (isFixed[a] && isFixed[b]) { this.warnings.push({ id: el.id, msg: '電圧源どうしがループを作っています（電位が二重に決められている）' }); el.fixed = true; el.dead = true; changed = true; }
      }
    }
    // --- 2. 未知数の番号づけ: [自由なネット][枝電流] / [固定ネット] / GND
    const netIdx = new Int32Array(nNets);
    let nFree = 0;
    for (let k = 1; k < nNets; k++) if (!isFixed[k]) netIdx[k] = nFree++;
    let nBr = 0;
    for (const el of els) {
      const ty = T[el.type];
      if (ty.nBranch && !el.fixed) el.br = nFree + nBr++;
    }
    const N = nFree + nBr;
    let nFix = 0;
    const fixOrder = [];
    // 固定ネットは依存順（基準が先）に並べる
    const placed = new Uint8Array(nNets); placed[0] = 1;
    let guard = 0;
    while (fixOrder.length < isFixed.reduce((s, v) => s + v, 0) - 1 && guard++ < nNets + 2) {
      for (let k = 1; k < nNets; k++) {
        if (isFixed[k] && !placed[k] && placed[fixedBase[k]]) { placed[k] = 1; netIdx[k] = N + nFix++; fixOrder.push(k); }
      }
    }
    const GND = N + nFix;
    netIdx[0] = GND;
    this.N = N; this.nFree = nFree; this.nFix = nFix; this.GND = GND; this.netIdx = netIdx;
    this.fixList = fixOrder.map(k => ({ idx: netIdx[k], base: netIdx[fixedBase[k]], el: els[fixedBy[k]], sign: fixedSign[k] }));
    // --- 3. 状態変数
    let ns = 0;
    for (const el of els) {
      const ty = T[el.type];
      el.n = Int32Array.from(el.nodes, k => netIdx[k]);
      el.s0 = ns; ns += ty.nState || 0;
    }
    this.st = new Float64Array(ns + 1);
    // --- 4. 行列の構造
    const colMap = new Array(N);
    for (let j = 0; j < N; j++) colMap[j] = new Map();
    const auxR = [], auxC = [], auxKey = new Map();
    const TRASH = -1;
    const pend = [];   // [el, slotIndexInEl, kind(0 mat,1 aux,2 trash), r, c]
    for (let j = 0; j < nFree; j++) colMap[j].set(j, 0);   // 対角 (gmin)
    this.active = els.filter(e => !e.dead);
    this.nonlinear = false;
    for (const el of this.active) {
      const ty = T[el.type];
      if (ty.nonlinear) this.nonlinear = true;
      const rec = [];
      ty.pattern(el, (r, c) => {
        if (r >= N || c >= GND) rec.push(TRASH, 0, 0);
        else if (c >= N) rec.push(1, r, c);
        else { colMap[c].set(r, 0); rec.push(0, r, c); }
      });
      pend.push(rec);
    }
    const Ap = new Int32Array(N + 1);
    let nnz = 0;
    for (let j = 0; j < N; j++) {
      const rows = Array.from(colMap[j].keys()).sort((a, b) => a - b);
      Ap[j] = nnz;
      for (const r of rows) colMap[j].set(r, nnz++);
    }
    Ap[N] = nnz;
    const Ai = new Int32Array(nnz);
    for (let j = 0; j < N; j++) for (const [r, s] of colMap[j]) Ai[s] = r;
    for (let e = 0; e < this.active.length; e++) {
      const el = this.active[e], rec = pend[e];
      const sl = new Int32Array(rec.length / 3);
      for (let k = 0; k < sl.length; k++) {
        const kind = rec[3 * k], r = rec[3 * k + 1], c = rec[3 * k + 2];
        if (kind === TRASH) sl[k] = -1;
        else if (kind === 0) sl[k] = colMap[c].get(r);
        else {
          const key = r * (GND + 1) + c;
          let a = auxKey.get(key);
          if (a === undefined) { a = auxR.length; auxKey.set(key, a); auxR.push(r); auxC.push(c); }
          sl[k] = nnz + a;
        }
      }
      el.sl = sl;
    }
    const nAux = auxR.length;
    for (const el of this.active) for (let k = 0; k < el.sl.length; k++) if (el.sl[k] < 0) el.sl[k] = nnz + nAux;
    this.nnz = nnz; this.nAux = nAux;
    this.auxR = Int32Array.from(auxR); this.auxC = Int32Array.from(auxC);
    this.A = new Float64Array(nnz + nAux + 1);
    this.diag = new Int32Array(nFree);
    for (let j = 0; j < nFree; j++) this.diag[j] = colMap[j].get(j);
    this.b = new Float64Array(GND + 1);
    this.x = new Float64Array(GND + 1);
    this.xn = new Float64Array(GND + 1);
    this.lu = N > 0 ? new SparseLU(N, Ap, Ai) : null;
    this.committers = this.active.filter(e => T[e.type].commit);
  }

  /** 素子の内部状態と時刻を初期値に戻す */
  reset() {
    this.t = 0; this.x.fill(0);
    for (const el of this.active) { const ty = T[el.type]; if (ty.init) ty.init(el, this); }
    this.stats.iters = 0; this.stats.solves = 0; this.stats.fails = 0; this.stats.retries = 0;
  }

  _applyFixed() {
    const x = this.x;
    for (const f of this.fixList) x[f.idx] = x[f.base] + f.sign * (f.el.dead ? 0 : sourceValue(f.el.p, this));
    x[this.GND] = 0;
  }

  /** ニュートン反復で回路方程式を解く。収束すれば true。 */
  _newton(maxIter, forceDamp) {
    const N = this.N, A = this.A, b = this.b, x = this.x, xn = this.xn, act = this.active;
    const nnz = this.nnz, nAux = this.nAux, auxR = this.auxR, auxC = this.auxC, diag = this.diag, nFree = this.nFree;
    this._applyFixed();
    if (N === 0) return true;
    const linear = !this.nonlinear;
    let ok = false;
    for (let it = 0; it < maxIter; it++) {
      A.fill(0); b.fill(0); this.limited = false;
      for (let e = 0; e < act.length; e++) { const el = act[e]; T[el.type].stamp(el, this); }
      for (let j = 0; j < nFree; j++) A[diag[j]] += GMIN;
      for (let k = 0; k < nAux; k++) b[auxR[k]] -= A[nnz + k] * x[auxC[k]];
      if (!this.lu.factor(A)) { this.lastError = 'singular'; return false; }
      this.lu.solve(b, xn);
      this.stats.iters++;
      let conv = !this.limited;
      const damp = forceDamp || (it > 40 ? 0.3 : (it > 15 ? 0.6 : 1));
      for (let i = 0; i < N; i++) {
        const v = xn[i];
        if (v !== v) { this.lastError = 'nan'; return false; }
        const d = v - x[i];
        if (Math.abs(d) > 1e-7 + 1e-5 * Math.abs(v)) { conv = false; if (this.debug) this.trace.push(it + ' i=' + i + ' d=' + d.toExponential(2) + ' x=' + x[i].toFixed(5)); }
        x[i] += damp * d;
      }
      if (linear) { ok = true; break; }
      if (conv && it > 0) { ok = true; break; }
    }
    if (!ok) this.lastError = 'noconv';
    return ok;
  }

  /** 収束しなかったときの手当て: 同じ初期値から、1 回の修正量を小さくしてやり直す */
  _solve(x0) {
    if (this._newton(100)) return true;
    this.x.set(x0);
    if (this._newton(400, 0.25)) { this.stats.retries++; return true; }
    this.x.set(x0);
    return false;
  }

  /** 時間を dt だけ進める（過渡解析の 1 ステップ） */
  step(dt) {
    if (dt) this.dt = dt;
    this.frozen = false;
    const x0 = this._save || (this._save = new Float64Array(this.x.length));
    x0.set(this.x);
    this.stats.solves++;
    const cm = this.committers, full = this.dt;
    this.t += full;
    if (this._solve(x0)) { for (let e = 0; e < cm.length; e++) T[cm[e].type].commit(cm[e], this); return true; }
    // それでもだめなら、時間の刻みを 1/8 にして 8 回に分けて進める（状態の変化が小さくなり、解きやすくなる）
    const st0 = this.st.slice(), xs = x0.slice(), xi = new Float64Array(this.x.length), n = 8;
    this.t -= full; this.dt = full / n;
    let ok = true;
    for (let k = 0; k < n && ok; k++) {
      xi.set(this.x); this.t += this.dt;
      ok = this._solve(xi);
      if (ok) for (let e = 0; e < cm.length; e++) T[cm[e].type].commit(cm[e], this);
    }
    this.dt = full;
    if (ok) { this.stats.retries++; return true; }
    this.st.set(st0); this.x.set(xs); this.stats.fails++;
    return false;
  }

  /** 素子の状態（キャパシタの電圧、メモリスタの状態など）を動かさずに、今の入力に対する電圧だけを求める */
  solveFrozen() {
    this.frozen = true;
    const x0 = this._save2 || (this._save2 = new Float64Array(this.x.length));
    x0.set(this.x);
    const ok = this._solve(x0);
    this.frozen = false;
    this.stats.solves++;
    if (!ok) this.stats.fails++;
    return ok;
  }

  v(net) { return this.x[this.netIdx[net]]; }
  snapshot() { return { st: this.st.slice(), x: this.x.slice(), t: this.t }; }
  restore(s) { this.st.set(s.st); this.x.set(s.x); this.t = s.t; }
}
NNC.Circuit = Circuit;
NNC.VT = VT;

})(typeof window !== 'undefined' ? window : globalThis);
