// README 用の画面写真を撮る（Playwright が必要）
const path = require('path');
const { chromium } = require('playwright');

const URL = 'file://' + path.resolve(__dirname, '..', 'index.html');
const IMG = path.resolve(__dirname, '..', 'img');

// チュートリアルは「表示済み」にして開く（はじめて開いたときの自動表示を止める）
async function open(browser, width, height) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, colorScheme: 'light' });
  await ctx.addInitScript(() => { try { localStorage.setItem('lewis-ga-tutorial-seen', '1'); } catch (e) { /* 何もしない */ } });
  const page = await ctx.newPage();
  await page.goto(URL);
  await page.waitForTimeout(300);
  return page;
}
// 指定した世代まで学習を進めてから、実演を少し流す
async function learnTo(page, gen) {
  await page.fill('#inp-maxgen', String(gen));
  await page.dispatchEvent('#inp-maxgen', 'change');
  await page.click('#seg-speed button[data-v="max"]');
  await page.click('#btn-run');
  await page.waitForFunction((g) => window.__app.ui.run.gen >= g && !window.__app.ui.learning, gen);
  await page.waitForTimeout(4200);
}

(async () => {
  const browser = await chromium.launch();

  // 1. 第 0 世代（でたらめな信号）
  let page = await open(browser, 1500, 1010);
  await page.waitForTimeout(4200);
  await page.screenshot({ path: path.join(IMG, 'gen000.jpg'), quality: 82 });
  await page.close();

  // 2. 基本条件で 40 世代学習したあと
  page = await open(browser, 1500, 1010);
  await learnTo(page, 40);
  await page.screenshot({ path: path.join(IMG, 'gen040.jpg'), quality: 82 });
  await page.close();

  // 3. 途中で「受信者だけに加点」に切り替える（グラフの列だけ）
  page = await open(browser, 1500, 1010);
  await learnTo(page, 60);
  await page.check('input[name="credit"][value="receiver"]');
  await learnTo(page, 300);
  await (await page.$('.col-right')).screenshot({ path: path.join(IMG, 'switch_to_receiver_only.jpg'), quality: 85 });
  await page.close();

  // 4. 格子（近傍とだけやりとり）: 方言
  page = await open(browser, 1500, 1010);
  await page.click('.preset[data-id="grid"]');
  await learnTo(page, 60);
  await (await page.$('.col-mid .card')).screenshot({ path: path.join(IMG, 'grid_dialects.jpg'), quality: 85 });
  await page.close();

  // 5. 突然変異なしで partial pooling に落ちた例（seed 6）
  page = await open(browser, 1500, 1010);
  await page.click('.preset[data-id="mut0"]');
  await page.fill('#inp-seed', process.argv[2] || '6');
  await page.dispatchEvent('#inp-seed', 'change');
  await learnTo(page, 100);
  await page.screenshot({ path: path.join(IMG, 'partial_pooling.jpg'), quality: 82 });
  console.log('partial pooling example:', await page.evaluate(() => document.getElementById('t-diag').textContent));
  await page.close();

  // 6. チュートリアル（タスクの説明と、条件の説明）
  page = await open(browser, 1500, 1010);
  const slideOf = (sel) => page.evaluate((q) => window.__app.tut.slides.findIndex((x) => x.matches(q)), sel);
  await page.evaluate(() => window.__app.tutOpen(2));
  await page.waitForTimeout(200);
  await (await page.$('#tut')).screenshot({ path: path.join(IMG, 'tutorial_task.jpg'), quality: 88 });
  await page.evaluate((k) => window.__app.tutOpen(k), await slideOf('[data-preset="grid"]'));
  await page.waitForTimeout(200);
  await (await page.$('#tut')).screenshot({ path: path.join(IMG, 'tutorial_condition.jpg'), quality: 88 });
  await page.close();

  await browser.close();
})();
