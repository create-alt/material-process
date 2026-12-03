// 考察レポート用の流れ場の画像を、dir2/index.html を実ブラウザで操作して撮影する。
//   node flowshots.js [ケース名 ...]      出力: dir3/img/<ケース名>.jpg
const path = require("path");
const { chromium } = require("playwright");
const { runCase } = require("../../dir2/tools/screenshot.js");

const FIXED = { "chk-deflector": false, "select-rot": "fixed" };
const sav = '[data-shape="savonius"]';
// 指定の位置まで流されたら一時停止して撮る
const pauseWhenX = (x) => `() => { const S = window.windmillSim.sim.S; if (S.xc > ${x}) { if (!window.__paused) { window.__paused = 1; document.getElementById("btn-play-pause").click(); } return true; } return false; }`;

const CASES = {
  // --- 単一円筒（比較の基準） ---
  cyl_re40: { click: ['[data-shape="cylinder"]'], set: { "slider-re": 40, ...FIXED }, t: 100 },
  cyl_re60: { click: ['[data-shape="cylinder"]'], set: { "slider-re": 60, ...FIXED }, t: 140 },
  cyl_re200: { click: ['[data-shape="cylinder"]'], set: { "slider-re": 200, ...FIXED }, t: 80 },
  cyl_re200_pressure: { click: ['[data-shape="cylinder"]'], set: { "slider-re": 200, ...FIXED, "select-field": "pressure" }, t: 80 },
  // --- 静止させた風車（導風板なし） ---
  fix90_re20: { click: [sav], set: { "slider-re": 20, "slider-angle": 90, ...FIXED }, t: 80 },
  fix90_re40: { click: [sav], set: { "slider-re": 40, "slider-angle": 90, ...FIXED }, t: 120 },
  fix90_re200: { click: [sav], set: { "slider-re": 200, "slider-angle": 90, ...FIXED }, t: 80 },
  fix90_re200_pressure: { click: [sav], set: { "slider-re": 200, "slider-angle": 90, ...FIXED, "select-field": "pressure" }, t: 80 },
  fix90_re200_speed: { click: [sav], set: { "slider-re": 200, "slider-angle": 90, ...FIXED, "select-field": "speed" }, t: 80 },
  fix0_re60: { click: [sav], set: { "slider-re": 60, "slider-angle": 0, ...FIXED }, t: 100 },
  fix0_re200: { click: [sav], set: { "slider-re": 200, "slider-angle": 0, ...FIXED }, t: 80 },
  fix0_re200_pressure: { click: [sav], set: { "slider-re": 200, "slider-angle": 0, ...FIXED, "select-field": "pressure" }, t: 80 },
  fix30_re200_pressure: { click: [sav], set: { "slider-re": 200, "slider-angle": 30, ...FIXED, "select-field": "pressure" }, t: 80 },
  plate90_re200_pressure: { click: ['[data-shape="plate"]'], set: { "slider-re": 200, "slider-angle": 90, ...FIXED, "select-field": "pressure" }, t: 80 },
  plate0_re200_pressure: { click: ['[data-shape="plate"]'], set: { "slider-re": 200, "slider-angle": 0, ...FIXED, "select-field": "pressure" }, t: 80 },
  // --- 回る風車（導風板つき・自由回転） ---
  wm_re20: { click: [sav], set: { "slider-re": 20 }, t: 60 },
  wm_re100: { click: [sav], set: { "slider-re": 100 }, t: 60 },
  wm_re200: { click: [sav], set: { "slider-re": 200 }, t: 60 },
  wm_re400: { click: [sav], set: { "slider-re": 400 }, t: 60 },
  wm_re200_pressure: { click: [sav], set: { "slider-re": 200, "select-field": "pressure" }, t: 60 },
  wm_re200_speed: { click: [sav], set: { "slider-re": 200, "select-field": "speed" }, t: 60 },
  nodef_free_re200: { click: [sav], set: { "slider-re": 200, "chk-deflector": false, "slider-load": 0 }, t: 60 },
  three_re200: { click: ['[data-shape="three"]'], set: { "slider-re": 200 }, t: 60 },
  multi_re200: { click: ['[data-shape="multi"]'], set: { "slider-re": 200 }, t: 60 },
  paddle_re200: { click: ['[data-shape="paddle"]'], set: { "slider-re": 200 }, t: 60 },
  // --- 動かされる風車 ---
  spring_windmill: { click: [sav], set: { "slider-re": 200, "select-mount": "spring", "slider-stiff": 5 }, t: 60 },
  blown_savonius: { click: [sav], set: { "slider-re": 200, "chk-deflector": false, "slider-load": 0, "slider-angle": 90, "select-mount": "free" }, t: 1, waitFor: pauseWhenX(4.5) },
  blown_cylinder: { click: ['[data-shape="cylinder"]'], set: { "slider-re": 200, "chk-deflector": false, "select-mount": "free" }, t: 1, waitFor: pauseWhenX(4.5) },
  break_u16: { click: [sav], set: { "slider-re": 200, "slider-u": 1.6, "slider-fmax": 2.5 }, t: 1, waitFor: pauseWhenX(4.5) },
};

(async () => {
  const browser = await chromium.launch();
  const names = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(CASES);
  for (const n of names) {
    const c = { ...CASES[n] };
    if (typeof c.waitFor === "string") c.waitFor = eval(c.waitFor);
    console.log(JSON.stringify(await runCase(browser, n, c, path.join(__dirname, "..", "img"))));
  }
  await browser.close();
})();
