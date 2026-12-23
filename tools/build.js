// 改造版こねころをヘッドレスブラウザで動かし、レシピから提出物を作る（要: playwright）
//   node tools/build.js project   レシピを実行 → okutetto_project.json
//   node tools/build.js video     プロジェクトを開き → okutetto_turntable.webm
//   node tools/build.js images    プロジェクトを開き → img/*.png
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), os = require('os');
const root = path.join(__dirname, '..'), P = f => path.join(root, f), mode = process.argv[2] || 'project';
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  let bad = 0; p.on('pageerror', e => { bad++; console.log('ページエラー:', e.message); });
  const start = async q => { await q.goto('file://' + P('konegoro_custom.html')); await q.waitForTimeout(400); };
  const open = async q => { if (q !== p) await start(q); await q.setInputFiles('#inpProjLoad', P('okutetto_project.json')); await q.waitForFunction(() => koneKoro.state.subtools.some(s => s.name === 'からだ')); };
  await start(p);
  const save = async (fire, to) => { const [d] = await Promise.all([p.waitForEvent('download', { timeout: 1500000 }), fire()]); await d.saveAs(P(to)); console.log(d.suggestedFilename(), '→', to, Math.round(fs.statSync(P(to)).size / 1024) + 'KB'); };
  const t0 = Date.now();
  if (mode === 'project') {
    const rc = JSON.parse(fs.readFileSync(P('recipe/okutetto_recipe.json'), 'utf8'));
    await p.evaluate(rc => koneKoro.runRecipe(rc), rc);
    await save(() => p.evaluate(() => koneKoro.saveProject()), 'okutetto_project.json');
  } else {
    await open(p);
    if (mode === 'video') { // CPUのコア数に合わせて、コマを分担して描く
      const seconds = 10, total = seconds * 30, n = Math.max(1, Math.min(4, os.cpus().length - 1)), per = Math.ceil(total / n);
      const job = async (page, k) => page.evaluate(async o => { const v = await koneKoro.encodeTurntable(o), b64 = d => { let s = ''; for (let i = 0; i < d.length; i += 8192) s += String.fromCharCode(...d.subarray(i, i + 8192)); return btoa(s); }; return { ...v, frames: v.frames.map(f => ({ key: f.key, b64: b64(f.data) })) }; }, { seconds, from: k * per, to: Math.min(total, (k + 1) * per) });
      const more = await Promise.all(Array.from({ length: n - 1 }, async () => { const b2 = await chromium.launch(), q = await b2.newPage(); q.on('pageerror', e => { bad++; console.log('ページエラー:', e.message); }); await open(q); return [b2, q]; }));
      const parts = await Promise.all([p, ...more.map(m => m[1])].map(job)); await Promise.all(more.map(m => m[0].close()));
      const out = await p.evaluate(async v => { const blob = koneKoro.buildWebm(v.frames.map(f => ({ key: f.key, data: Uint8Array.from(atob(f.b64), c => c.charCodeAt(0)) })), v), u = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(blob); }); return u.split(',')[1]; }, { ...parts[0], frames: parts.flatMap(x => x.frames) });
      fs.writeFileSync(P('okutetto_turntable.webm'), Buffer.from(out, 'base64')); console.log(`okutetto_turntable.webm ${n}分担`, Math.round(fs.statSync(P('okutetto_turntable.webm')).size / 1024) + 'KB');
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
