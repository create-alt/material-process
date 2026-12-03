// 数値実験ランナー: dir2/index.html の計算コアを Node で回し、統計量を JSON で出力する。
//   node run.js '{"params":{"shape":"rotor","nBlades":2,"camber":1,"Re":200,"rotMode":"free"},"tEnd":100}'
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
  const { theta0, lam0, ...simParams } = params;
  Object.assign(sim.P, { particles: false }, simParams);
  // theta0 [deg]: 初期角度, lam0: 初期周速比（自由回転の「はずみ」）
  sim.reset(((theta0 || 0) * Math.PI) / 180, ((lam0 || 0) * sim.P.Uinf) / sim.P.radius);
  const S = sim.S, P = sim.P;
  // 生の値 (cdR, clR, cmR) と、時定数 0.15 D/U で平滑化した値 (cd, cl, cm) の両方を記録する
  const ts = [], cd = [], cl = [], cm = [], cdR = [], clR = [], cmR = [], lam = [], disp = [], xc = [], yc = [], th = [];
  let nan = false, tBlown = null, tBroken = null, turns = 0, thPrev = S.theta;
  const t0 = Date.now();
  while (S.tStar < tEnd) {
    sim.step();
    if (!Number.isFinite(S.cd) || !Number.isFinite(S.cl)) { nan = true; break; }
    let dth = S.theta - thPrev; thPrev = S.theta;
    if (dth > Math.PI) dth -= 2 * Math.PI; else if (dth < -Math.PI) dth += 2 * Math.PI;
    turns += dth / (2 * Math.PI);
    ts.push(S.tStar); cd.push(S.cdF); cl.push(S.clF); cm.push(S.cmF); cdR.push(S.cd); clR.push(S.cl); cmR.push(S.cm);
    lam.push((S.omega * P.radius) / P.Uinf); disp.push(Math.hypot(S.xc, S.yc) / (2 * P.radius));
    xc.push(S.xc); yc.push(S.yc); th.push(turns);
    if (tBroken === null && S.broken) tBroken = S.tStar;
    if (tBlown === null && S.blown > 0) tBlown = S.tStar;
    if (opts.onStep) opts.onStep(sim);
  }
  const tFrom = opts.tFrom != null ? opts.tFrom : tEnd * 0.6;
  const isStatic = P.rotMode === "fixed" && P.mount === "fixed" && !Number.isFinite(P.fmax);
  const sCd = stats(ts, cdR, tFrom), sCl = stats(ts, clR, tFrom), sCm = stats(ts, cmR, tFrom);
  const fCd = stats(ts, cd, tFrom), fCl = stats(ts, cl, tFrom);
  const sLam = stats(ts, lam, tFrom), sDisp = stats(ts, disp, tFrom);
  // 出力係数: 自由回転 = 発電機負荷の仕事率 c Ω^2、強制回転 = 流体トルク × Ω
  const lam2 = lam.map((x) => x * x), cmlam = cmR.map((x, i) => x * lam[i]);
  const R = P.radius, U = P.Uinf;
  let cp = 0;
  if (P.rotMode === "free") cp = (P.load * stats(ts, lam2, tFrom).mean * U * U) / (R * R) / (0.5 * U ** 3 * 2 * R);
  else if (P.rotMode === "driven") cp = stats(ts, cmlam, tFrom).mean;
  const win = [];
  for (let k = 0; k < 8; k++) {
    const a = ts.findIndex((t) => t >= (tEnd * k) / 8), b = ts.findIndex((t) => t >= (tEnd * (k + 1)) / 8);
    const seg = (isStatic ? clR : cl).slice(a, b < 0 ? undefined : b);
    let lo = Infinity, hi = -Infinity;
    for (const x of seg) { if (x < lo) lo = x; if (x > hi) hi = x; }
    win.push(+((hi - lo) / 2).toPrecision(3));
  }
  const r = (x, n = 4) => +x.toFixed(n);
  const i0 = sLam.i0;
  let series;
  if (opts.keepSeries) {          // 無次元時間 0.05 ごとに間引いた時系列
    series = { t: [], cd: [], cl: [], cm: [], lam: [], turns: [], xc: [], yc: [] };
    let next = 0;
    for (let i = 0; i < ts.length; i++) {
      if (ts[i] < next) continue;
      next = ts[i] + 0.05;
      series.t.push(r(ts[i], 3)); series.cd.push(r(cd[i])); series.cl.push(r(cl[i])); series.cm.push(r(cm[i]));
      series.lam.push(r(lam[i])); series.turns.push(r(th[i])); series.xc.push(r(xc[i], 3)); series.yc.push(r(yc[i], 3));
    }
  }
  return {
    params, tEnd, NX: sim.NX, nan, steps: ts.length, sec: r((Date.now() - t0) / 1000, 1), dt: r(S.dt, 5),
    // 平均は生の値から。振幅は、静止物体では生の値、動く物体では（格子通過ノイズを除くため）平滑化した値から
    cdMean: r(sCd.mean), cdAmp: r(isStatic ? sCd.amp : fCd.amp), clMean: r(sCl.mean), clAmp: r(isStatic ? sCl.amp : fCl.amp),
    clRms: r(isStatic ? sCl.rms : fCl.rms), cmMean: r(sCm.mean), St: r(frequency(ts, cl, tFrom)),
    lamMean: r(sLam.mean), lamAmp: r(sLam.amp), cp: r(cp, 5),
    // 回転数 [回転 / 無次元時間]（統計区間での正味の回転）
    revRate: r((th[th.length - 1] - th[i0]) / (ts[ts.length - 1] - ts[i0]), 5),
    dispMean: r(sDisp.mean), dispAmp: r(sDisp.amp), blown: S.blown, tBroken: tBroken && r(tBroken, 2), tBlown: tBlown && r(tBlown, 2),
    area: r(sim.G.area), inertia: r(sim.G.inertia, 5), clAmpWindows: win, series,
  };
}
module.exports = { runCase, stats, frequency };

if (require.main === module) {
  // node run.js '{"params":{...},"tEnd":100,"NX":320,"tFrom":40,"series":true}'
  const c = JSON.parse(process.argv[2] || "{}");
  const out = runCase(c.params || {}, c.tEnd || 100, c.NX || 320, { keepSeries: !!c.series, tFrom: c.tFrom });
  console.log(JSON.stringify(out));
}
