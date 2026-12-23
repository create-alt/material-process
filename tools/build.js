// 改造版こねころをヘッドレスブラウザで動かし、レシピから提出物を作る（要: playwright）
//   node tools/build.js project   レシピを実行 → okutetto_project.json
//   node tools/build.js video     プロジェクトを開き → okutetto_turntable.webm
//   node tools/build.js images    プロジェクトを開き → img/*.png
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), P = f => path.join(root, f), mode = process.argv[2] || 'project';
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  let bad = 0; p.on('pageerror', e => { bad++; console.log('ページエラー:', e.message); });
  await p.goto('file://' + P('konegoro_custom.html')); await p.waitForTimeout(400);
  const save = async (fire, to) => { const [d] = await Promise.all([p.waitForEvent('download', { timeout: 1500000 }), fire()]); await d.saveAs(P(to)); console.log(d.suggestedFilename(), '→', to, Math.round(fs.statSync(P(to)).size / 1024) + 'KB'); };
  const t0 = Date.now();
  if (mode === 'project') {
    const rc = JSON.parse(fs.readFileSync(P('recipe/okutetto_recipe.json'), 'utf8'));
    await p.evaluate(rc => koneKoro.runRecipe(rc), rc);
    await save(() => p.evaluate(() => koneKoro.saveProject()), 'okutetto_project.json');
  } else {
    await p.setInputFiles('#inpProjLoad', P('okutetto_project.json')).catch(async () => { throw new Error('読み込み欄が見つかりません'); });
    await p.waitForFunction(() => koneKoro.state.subtools.some(s => s.name === 'からだ'));
    if (mode === 'video') {
      await p.selectOption('#selTtSize', process.env.SIZE || '1080x1080'); await p.selectOption('#selTtSec', process.env.SEC || '10');
      await save(() => p.evaluate(() => document.getElementById('btnTurntable').click()), process.env.OUT || 'okutetto_turntable.webm');
    } else {
      const shot = async (file, W, H, views, caption) => {
        const url = await p.evaluate(({ W, H, views, caption }) => {
          const cam = koneKoro.state.cam, keep = JSON.stringify(cam), out = document.createElement('canvas'); out.width = W * views.length; out.height = H; const c = out.getContext('2d');
          views.forEach((v, i) => { Object.assign(cam, v); const cv = document.createElement('canvas'); koneKoro.renderShot(cv, W, H, { caption }); c.drawImage(cv, i * W, 0); Object.assign(cam, JSON.parse(keep)); });
          return out.toDataURL('image/png');
        }, { W, H, views, caption });
        fs.writeFileSync(P(file), Buffer.from(url.split(',')[1], 'base64')); console.log(file);
      };
      await shot('img/okutetto_main.png', 1200, 1200, [{ yaw: 0.3 }], true);
      await shot('img/okutetto_views.png', 600, 600, [0, 1.5708, 3.14159, -1.5708].map(yaw => ({ yaw })), false);
      await shot('img/okutetto_face.png', 900, 900, [{ yaw: 0.12, pitch: 0.12, dist: 1.75, target: [0, 0.16, 0] }], false);
    }
  }
  console.log(mode, (Date.now() - t0) / 1000 + '秒', bad ? `エラー${bad}件` : 'エラーなし'); await b.close(); process.exit(bad ? 1 : 0);
})();
