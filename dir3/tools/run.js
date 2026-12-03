// 数値実験ランナー: dir2/index.html の計算コアを Node で回し、統計量を JSON で出力する。
//   node run.js '{"shape":"rotor","nBlades":2,"camber":1,"Re":200,"rotMode":"free"}' [tEnd] [NX]
const { loadCore } = require("./core.js");

function stats(ts, xs, tFrom) {
  let i0 = ts.findIndex((t) => t >= tFrom);
  if (i0 < 0) i0 = 0;
  let s = 0, lo = Infinity, hi = -Infinity, n = 0, tw = 0;
  for (let i = i0 + 1; i < ts.length; i++) {          // 時間重み付き平均（dt が変化するため）
    const w = ts[i] - ts[i - 1];
    s += xs[i] * w; tw += w; n++;
    if (xs[i] < lo) lo = xs[i];
    if (xs[i] > hi) hi = xs[i];
  }
  const mean = s / tw;
  let s2 = 0;
  for (let i = i0 + 1; i < ts.length; i++) s2 += (xs[i] - mean) ** 2 * (ts[i] - ts[i - 1]);
  return { mean, amp: (hi - lo) / 2, rms: Math.sqrt(s2 / tw), i0 };
}
// 上向きゼロ交差（ヒステリシス付き）から卓越周波数を求める
function frequency(ts, xs, tFrom) {
  const st = stats(ts, xs, tFrom);
  const thr = 0.2 * st.amp;
  let armed = false, first = NaN, last = NaN, count = 0;
  for (let i = st.i0 + 1; i < ts.length; i++) {
    const a = xs[i - 1] - st.mean, b = xs[i] - st.mean;
    if (b < -thr) armed = true;
    if (armed && a < 0 && b >= 0) {
      const tc = ts[i - 1] + (ts[i] - ts[i - 1]) * (-a / (b - a));
      if (count === 0) first = tc;
      last = tc; count++; armed = false;
    }
  }
  return count >= 3 ? (count - 1) / (last - first) : NaN;
}

function runCase(params, tEnd, NX, opts) {
  opts = opts || {};
  const createSim = loadCore();
  const sim = createSim(NX || 320, ((NX || 320) * 2) / 5);
  Object.assign(sim.P, { particles: false }, params);
  sim.reset(((params.theta0 || 0) * Math.PI) / 180);
  const S = sim.S, P = sim.P;
  const ts = [], cd = [], cl = [], cm = [], lam = [], disp = [], xc = [], yc = [];
  let nan = false;
  const t0 = Date.now();
  while (S.tStar < tEnd) {
    sim.step();
    if (!Number.isFinite(S.cd) || !Number.isFinite(S.cl)) { nan = true; break; }
    ts.push(S.tStar); cd.push(S.cdF); cl.push(S.clF); cm.push(S.cmF);
    lam.push((S.omega * P.radius) / P.Uinf); disp.push(Math.hypot(S.xc, S.yc) / (2 * P.radius));
    xc.push(S.xc); yc.push(S.yc);
    if (opts.onStep) opts.onStep(sim);
  }
  const tFrom = opts.tFrom != null ? opts.tFrom : tEnd * 0.6;
  const sCd = stats(ts, cd, tFrom), sCl = stats(ts, cl, tFrom), sCm = stats(ts, cm, tFrom), sLam = stats(ts, lam, tFrom), sDisp = stats(ts, disp, tFrom);
  // 出力係数: 自由回転 = 発電機負荷の仕事率 c Ω^2、強制回転 = 流体トルク × Ω
  const lam2 = lam.map((x) => x * x), cmlam = cm.map((x, i) => x * lam[i]);
  const R = P.radius, U = P.Uinf;
  let cp = 0;
  if (P.rotMode === "free") cp = (P.load * stats(ts, lam2, tFrom).mean * U * U) / (R * R) / (0.5 * U ** 3 * 2 * R);
  else if (P.rotMode === "driven") cp = stats(ts, cmlam, tFrom).mean;
  const win = [];
  for (let k = 0; k < 8; k++) {
    const a = ts.findIndex((t) => t >= (tEnd * k) / 8), b = ts.findIndex((t) => t >= (tEnd * (k + 1)) / 8);
    const seg = cl.slice(a, b < 0 ? undefined : b);
    let lo = Infinity, hi = -Infinity;
    for (const x of seg) { if (x < lo) lo = x; if (x > hi) hi = x; }
    win.push(+((hi - lo) / 2).toPrecision(3));
  }
  const r = (x, n = 4) => +x.toFixed(n);
  return {
    params, tEnd, NX: sim.NX, nan, steps: ts.length, sec: r((Date.now() - t0) / 1000, 1), dt: r(S.dt, 5),
    cdMean: r(sCd.mean), cdAmp: r(sCd.amp), clMean: r(sCl.mean), clAmp: r(sCl.amp), clRms: r(sCl.rms),
    cmMean: r(sCm.mean), St: r(frequency(ts, cl, tFrom)), lamMean: r(sLam.mean), lamAmp: r(sLam.amp), cp: r(cp, 5),
    dispMean: r(sDisp.mean), dispAmp: r(sDisp.amp), blown: S.blown, broken: S.broken, clAmpWindows: win,
    series: opts.keepSeries ? { ts, cd, cl, cm, lam, disp, xc, yc } : undefined, sim: opts.keepSim ? sim : undefined,
  };
}
module.exports = { runCase, stats, frequency };

if (require.main === module) {
  const params = JSON.parse(process.argv[2] || "{}");
  const out = runCase(params, Number(process.argv[3] || 100), Number(process.argv[4] || 320));
  console.log(JSON.stringify(out));
}
