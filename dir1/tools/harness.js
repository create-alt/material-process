// dir1/index.html の <script> をそのまま取り出し、DOM をスタブにして Node 上で実行する計測用ハーネス。
// ソルバ本体には一切手を加えず、stepSimulation() を直接呼んで C_D・C_L の時系列を得る。
const fs = require("fs");
const path = require("path");

// dtMax を渡したときだけ、時間刻みの上限 0.012 を書き換える（時間離散化誤差の検証用。既定では無改変）。
function loadOriginal(htmlPath, dtMax) {
  const html = fs.readFileSync(htmlPath, "utf8");
  const m = html.match(/<script>([\s\S]*?)<\/script>/);
  let code = m[1];
  if (dtMax) {
    if (!code.includes("Math.min(0.012, dtAdv, dtDiff)")) throw new Error("dt expression not found");
    code = code.replace("Math.min(0.012, dtAdv, dtDiff)", `Math.min(${dtMax}, dtAdv, dtDiff)`);
  }
  // IIFE の外側 "(() => {" ... "})();" を外し、内部関数へアクセスできるようにする
  const a = code.indexOf("(() => {");
  const b = code.lastIndexOf("})();");
  code = code.slice(a + "(() => {".length, b);
  const stub = () => new Proxy(function () {}, {
    get: (t, k) => {
      if (k === "data") return new Uint8ClampedArray(240 * 96 * 4);
      if (k === "width" || k === "height") return 600;
      if (k === Symbol.toPrimitive) return () => 0;
      return stub();
    },
    set: () => true,
    apply: () => stub(),
  });
  const document = { getElementById: () => stub(), createElement: () => stub(), querySelectorAll: () => [] };
  const window = { addEventListener() {} };
  const f = new Function("document", "window", "requestAnimationFrame", "performance",
    code + `;
    return {
      step: stepSimulation,
      reset: resetSimulation,
      derived: computeDerivedFields,
      setRe: (x) => { Re = x; },
      setU: (x) => { Uinf = x; },
      setR: (x) => { radius = x; updateCylinderMask(); },
      trigger: () => { perturbTimer = 1.2; },
      state: () => ({ t: simTime, cd: currentCd, cl: currentCl }),
      fields: () => ({ u, v, p, uc, vc, vort, NX, NY }),
    };`);
  return f(document, window, () => 0, { now: () => 0 });
}

// 時系列から平均・振幅・ストローハル数（ゼロ交差から）を求める
function analyze(ts, cds, cls, tFrom) {
  const idx = ts.findIndex((t) => t >= tFrom);
  const T = ts.slice(idx), CD = cds.slice(idx), CL = cls.slice(idx);
  const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;
  const cdMean = mean(CD), clMean = mean(CL);
  const clAmp = (Math.max(...CL) - Math.min(...CL)) / 2;
  const cdAmp = (Math.max(...CD) - Math.min(...CD)) / 2;
  const cross = [];
  for (let i = 1; i < CL.length; i++) {
    const a = CL[i - 1] - clMean, b = CL[i] - clMean;
    if (a < 0 && b >= 0) cross.push(T[i - 1] + (T[i] - T[i - 1]) * (-a / (b - a)));
  }
  let freq = NaN;
  if (cross.length >= 3) freq = (cross.length - 1) / (cross[cross.length - 1] - cross[0]);
  return { cdMean, clMean, clAmp, cdAmp, freq, nCycles: cross.length - 1 };
}

module.exports = { loadOriginal, analyze };

if (require.main === module) {
  const Re = Number(process.argv[2] || 100);
  const tEnd = Number(process.argv[3] || 200);
  const U = Number(process.argv[4] || 1.0);
  const R = Number(process.argv[5] || 0.5);
  const dtMax = process.argv[6] ? Number(process.argv[6]) : 0;
  const sim = loadOriginal(path.join(__dirname, "..", "index.html"), dtMax);
  sim.setRe(Re); sim.setU(U); sim.setR(R); sim.reset();
  const ts = [], cds = [], cls = [];
  let nan = false;
  const t0 = Date.now();
  while (sim.state().t < tEnd) {
    sim.step();
    const s = sim.state();
    if (!Number.isFinite(s.cd) || !Number.isFinite(s.cl)) { nan = true; break; }
    ts.push(s.t); cds.push(s.cd); cls.push(s.cl);
  }
  const D = 2 * R;
  const tail = analyze(ts, cds, cls, tEnd * 0.7);
  // C_L 振幅の時間推移（成長/減衰の判定用）
  const win = [];
  for (let k = 0; k < 10; k++) {
    const a = ts.findIndex((t) => t >= (tEnd * k) / 10), b = ts.findIndex((t) => t >= (tEnd * (k + 1)) / 10);
    const seg = cls.slice(a, b < 0 ? undefined : b);
    win.push(((Math.max(...seg) - Math.min(...seg)) / 2).toExponential(2));
  }
  console.log(JSON.stringify({
    Re, U, R, tEnd, dtMax: dtMax || 0.012, nan, steps: ts.length, sec: (Date.now() - t0) / 1000,
    cdMean: +tail.cdMean.toFixed(4), clAmp: +tail.clAmp.toFixed(4), clMean: +tail.clMean.toFixed(4),
    St: +(tail.freq * D / U).toFixed(4), nCycles: tail.nCycles, clAmpWindows: win,
  }));
}
