// dir2/index.html を実ブラウザ（ヘッドレス Chromium）で動かしてスクリーンショットを撮る。
//   node screenshot.js [ケース名 ...]     （Playwright が必要。省略時は全ケース）
// 各ケースは UI 部品（スライダー・セレクト・ボタン）を実際に操作して設定する。
const path = require("path");
const { chromium } = require("playwright");

// set: {要素id: 値}（range/select は値を入れて input/change を発火、click: クリックするセレクタ）
const CASES = {
  savonius_re200: { click: ['[data-shape="savonius"]'], set: { "slider-re": 200 }, t: 60, full: true },
  savonius_re200_vorticity: { click: ['[data-shape="savonius"]'], set: { "slider-re": 200 }, t: 60 },
  savonius_re200_speed: { click: ['[data-shape="savonius"]'], set: { "slider-re": 200, "select-field": "speed" }, t: 60 },
  savonius_re200_pressure: { click: ['[data-shape="savonius"]'], set: { "slider-re": 200, "select-field": "pressure" }, t: 60 },
  cylinder_re200: { click: ['[data-shape="cylinder"]'], set: { "slider-re": 200, "select-rot": "fixed" }, t: 80 },
};

async function runCase(browser, name, c, outDir, opts = {}) {
  const page = await browser.newPage({ viewport: { width: 1400, height: 900 }, deviceScaleFactor: opts.scale || 2 });
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  await page.goto("file://" + path.join(__dirname, "..", "index.html"));
  await page.evaluate((c) => {
    for (const sel of c.click || []) document.querySelector(sel).click();
    for (const [id, v] of Object.entries(c.set || {})) {
      const el = document.getElementById(id);
      if (el.type === "checkbox") { el.checked = !!v; el.dispatchEvent(new Event("change")); continue; }
      el.value = v;
      el.dispatchEvent(new Event(el.tagName === "SELECT" ? "change" : "input"));
    }
    const sp = document.getElementById("slider-speed"); sp.value = 16; sp.dispatchEvent(new Event("input"));
    document.getElementById("btn-reset").click();
  }, { click: c.click, set: c.set });
  if (c.then) {      // 途中でパラメータを変える: [{at: t*, set: {...}}]
    for (const ph of c.then) {
      await page.waitForFunction((t) => Number(document.getElementById("val-time").textContent) >= t, ph.at, { timeout: 900000, polling: 250 });
      await page.evaluate((ph) => {
        for (const [id, v] of Object.entries(ph.set || {})) {
          const el = document.getElementById(id); el.value = v;
          el.dispatchEvent(new Event(el.tagName === "SELECT" ? "change" : "input"));
        }
      }, ph);
    }
  }
  await page.waitForFunction((t) => Number(document.getElementById("val-time").textContent) >= t, c.t, { timeout: 900000, polling: 250 });
  if (c.waitFor) await page.waitForFunction(c.waitFor, null, { timeout: 900000, polling: 100 });
  await page.waitForTimeout(700);
  const info = await page.evaluate(() => {
    const g = (id) => document.getElementById(id).textContent;
    return { t: g("val-time"), cd: g("m-cd"), cl: g("m-cl"), st: g("m-st"), lam: g("m-lam"), cp: g("m-cp"), f: g("m-f"), blown: g("m-blown"), fps: g("val-fps"), dt: g("val-dt") };
  });
  const target = opts.full || c.full ? page : page.locator(c.locator || ".canvas-wrapper");
  await target.screenshot({ path: path.join(outDir, name + ".jpg"), type: "jpeg", quality: 88 });
  await page.close();
  return { name, ...info, errors };
}
module.exports = { runCase, CASES };

if (require.main === module) {
  (async () => {
    const browser = await chromium.launch();
    const names = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(CASES);
    for (const n of names) console.log(JSON.stringify(await runCase(browser, n, CASES[n], path.join(__dirname, "..", "img"))));
    await browser.close();
  })();
}
