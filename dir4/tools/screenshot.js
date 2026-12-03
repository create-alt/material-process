// ブラウザで GA モードを実際に動かして確認・撮影する:
//   node screenshot.js smoke            … 小さな GA（8 個体 × 2 世代, t* = 20）を回して動作確認
//   node screenshot.js run [pop] [gen]  … GA を最後まで回して全画面を撮影（img/ga_mode.jpg）
//   node screenshot.js preset           … 「GA 最適形状」プリセットを流れに置いて撮影（img/ga_best_vorticity.jpg, img/ga_mode.jpg）
const path = require("path");
const fs = require("fs");
const { chromium } = require("playwright");
const mode = process.argv[2] || "smoke";
const IMG = path.join(__dirname, "..", "img");
fs.mkdirSync(IMG, { recursive: true });

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1500, height: 1000 }, deviceScaleFactor: mode === "smoke" ? 1 : 2 });
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  await page.goto("file://" + path.join(__dirname, "..", "index.html"));
  await page.waitForFunction(() => window.windmillSim && window.windmillSim.sim.S.steps > 5);

  if (mode === "smoke" || mode === "run") {
    const pop = process.argv[3] || (mode === "smoke" ? "8" : "16"), gen = process.argv[4] || (mode === "smoke" ? "2" : "8");
    await page.click("#btn-ga");
    await page.selectOption("#ga-pop", pop);
    await page.evaluate((g) => { const sel = document.getElementById("ga-gen"); if (![...sel.options].some((o) => o.value === g)) sel.add(new Option(g, g)); }, gen);
    await page.selectOption("#ga-gen", gen);
    if (mode === "smoke") await page.selectOption("#ga-time", "20");
    await page.click("#ga-start");
    await page.waitForFunction(() => window.windmillSim.ga.done >= 2, null, { timeout: 0 });
    if (mode === "smoke") await page.screenshot({ path: path.join(IMG, "_smoke_running.jpg"), fullPage: true, quality: 80 });
    await page.waitForFunction(() => !window.windmillSim.ga.running, null, { timeout: 0 });
    await page.waitForTimeout(mode === "smoke" ? 1500 : 20000);       // 最良形状が上の流れの中で回っている様子を写す
    const info = await page.evaluate(() => {
      const g = window.windmillSim.ga, s = window.windmillSim.sim;
      return { message: g.message, inline: g.inline, workers: g.nWorkers, history: g.history.map((h) => [h.gen, +h.best.toFixed(5), +h.mean.toFixed(5)]), best: g.best && { fitness: g.best.fitness, result: g.best.result, design: g.best.design }, baseline: g.baseline && g.baseline.fitness, shape: s.P.shape, status: document.getElementById("ga-status").textContent };
    });
    console.log(JSON.stringify(info, null, 1));
    await page.screenshot({ path: path.join(IMG, mode === "smoke" ? "_smoke_done.jpg" : "ga_mode.jpg"), fullPage: true, quality: 88 });
  } else if (mode === "preset") {
    await page.click('.shape-preset[data-shape="gabest"]');
    await page.evaluate(() => { document.getElementById("slider-speed").value = 16; document.getElementById("slider-speed").dispatchEvent(new Event("input")); });
    await page.click("#btn-ga");
    await page.waitForFunction(() => window.windmillSim.sim.S.tStar > 30, null, { timeout: 0 });
    await (await page.$(".canvas-wrapper")).screenshot({ path: path.join(IMG, "ga_best_vorticity.jpg"), quality: 90 });
    await page.screenshot({ path: path.join(IMG, "ga_mode.jpg"), quality: 85 });
    console.log(await page.evaluate(() => ["m-cd", "m-lam", "m-cp"].map((id) => id + "=" + document.getElementById(id).textContent).join("  ")));
  }
  if (errors.length) console.log("ERRORS:", errors);
  await browser.close();
})();
