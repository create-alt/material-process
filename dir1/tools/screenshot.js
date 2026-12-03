// dir1/index.html を実ブラウザ（ヘッドレス Chromium）で動かし、指定した Re・時刻のスクリーンショットを撮る。
//   node screenshot.js [ケース名 ...]   （Playwright が必要。省略時は全ケース）
const path = require("path");
const { chromium } = require("playwright");

const CASES = [
  { re: 15, t: 60, name: "re015_twin_vortex" },
  { re: 100, t: 150, name: "re100_karman" },
  { re: 250, t: 120, name: "re250" },
  { re: 400, t: 120, name: "re400" },
  { re: 100, t: 100, name: "re100_pressure", field: "pressure" },
];
const only = process.argv.slice(2);

(async () => {
  const browser = await chromium.launch();
  const errors = [];
  for (const c of CASES) {
    if (only.length && !only.includes(c.name)) continue;
    const page = await browser.newPage({ viewport: { width: 1320, height: 860 }, deviceScaleFactor: 2 });
    page.on("pageerror", (e) => errors.push(String(e)));
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    await page.goto("file://" + path.join(__dirname, "..", "index.html"));
    await page.evaluate((c) => {
      const set = (id, v) => { const el = document.getElementById(id); el.value = v; el.dispatchEvent(new Event("input")); };
      set("slider-re", c.re);
      set("slider-speed", 10);
      if (c.field) { const sel = document.getElementById("select-field"); sel.value = c.field; sel.dispatchEvent(new Event("change")); }
      document.getElementById("btn-reset").click();
    }, c);
    await page.waitForFunction((t) => Number(document.getElementById("val-time").textContent) >= t, c.t, { timeout: 600000, polling: 500 });
    const stats = await page.evaluate(() => ({
      t: document.getElementById("val-time").textContent,
      cd: document.getElementById("val-cd").textContent,
      cl: document.getElementById("val-cl").textContent,
      fps: document.getElementById("val-fps").textContent,
    }));
    await page.locator(".canvas-panel").screenshot({ path: path.join(__dirname, "..", "img", c.name + ".jpg"), type: "jpeg", quality: 88 });
    console.log(JSON.stringify({ ...c, ...stats }));
    await page.close();
  }
  console.log("page errors:", errors.length ? errors : "none");
  await browser.close();
})();
