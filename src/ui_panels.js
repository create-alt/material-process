/* ============================================================================
 * ui_panels.js — 学習の進行、グラフ、タスクと手順のパネル、回路例・先行研究・使い方
 * ========================================================================== */
(function () {
'use strict';
const NNC = window.NNC, A = NNC.app;
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const C = { blue: '#257de0', orange: '#f47230', aqua: '#00b894', ink: '#191919', ink2: '#666666', grid: '#e7e7e7', axis: '#c2c2c2', good: '#0aac23', bad: '#dc3c3d' };

/* ---------------------------------------------------------------------------
 * タブ
 * ------------------------------------------------------------------------- */
NNC.showTab = function (name) {
  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('on', t.dataset.tab === name));
  for (const n of ['learn', 'task', 'insp']) $('#tab-' + n).hidden = n !== name;
  if (name === 'learn') drawCharts();
};
document.querySelector('.tabs').addEventListener('click', e => { const t = e.target.closest('.tab'); if (t) NNC.showTab(t.dataset.tab); });

/* ---------------------------------------------------------------------------
 * 回路の組み直し
 * ------------------------------------------------------------------------- */
let mapState = null, scope = null, saveTimer = 0;
function build(keep) {
  const old = A.runner;
  let r;
  try { r = new NNC.Runner(A.doc, A.lib, A.doc.task, A.doc.seed || 1); }
  catch (err) { A.runner = null; status(['回路を組み立てられませんでした: ' + err.message]); console.error(err); return; }
  if (keep && old) {
    // 素子の内部状態（学習した値）を、同じ名前の素子に引き継ぐ
    const om = new Map(old.ckt.active.map(e => [e.id, e]));
    for (const e of r.ckt.active) {
      const o = om.get(e.id), n = NNC.ELEM[e.type].nState || 0;
      if (o && o.type === e.type && n) for (let k = 0; k < n; k++) r.ckt.st[e.s0 + k] = old.ckt.st[o.s0 + k];
    }
    r.history = old.history; r.stateHist = old.states.length === r.states.length ? old.stateHist : []; r.samples = old.samples; r.epoch = old.epoch; r.runLoss = old.runLoss;
  }
  A.runner = r;
  mapState = null; scope = { t: [], s: r.monitors.map(() => []), names: r.monitors.map((m, i) => m.part.p.name || m.part.id) };
  try { r.record(); } catch (err) { console.error(err); }
  status(r.errors.concat(r.check()));
  A.render();
  renderTask(); renderLearn();
}
function status(msgs) {
  const r = A.runner;
  let h = msgs.map(m => `<span class="warn">⚠ ${esc(m)}</span>`).join('');
  if (r) h += `素子 ${r.flat.elements.length} 個・未知数 ${r.ckt.N} 個（節点の電圧と枝の電流）を毎ステップ解いています`;
  $('#status').innerHTML = h;
}
A.on('change', ev => {
  if (ev.structural) build(true);
  clearTimeout(saveTimer);
  saveTimer = setTimeout(autosave, 600);
});
function docJSON() { return JSON.stringify({ v: 1, name: A.doc.name, task: A.doc.task, seed: A.doc.seed, protocol: A.doc.protocol, parts: A.doc.parts, wires: A.doc.wires, modules: A.doc.modules }); }
function autosave() { try { localStorage.setItem('nnc.work10.doc', docJSON()); } catch (e) { /* 保存できなくても動作には影響しない */ } }
function loadDoc(o, fit) {
  setRunning(false);
  A.doc = { parts: o.parts || [], wires: o.wires || [], modules: o.modules || {}, task: o.task || 'xor', seed: o.seed || 1, protocol: o.protocol || NNC.defaultProtocol(), name: o.name || '' };
  A.rebuildLib(); A.path = []; A.sel.clear(); A.selWire = -1; A.undo.length = 0; A.redo.length = 0;
  $('#sel-task').value = A.doc.task;
  A.renderPalette();
  A.runner = null;
  build(false);
  if (fit !== false) A.fit();
  autosave();
}
NNC.loadDoc = loadDoc;

/* ---------------------------------------------------------------------------
 * 実行
 * ------------------------------------------------------------------------- */
function setRunning(on) {
  A.running = on && !!A.runner;
  const b = $('#btn-run');
  b.textContent = A.running ? '⏸ 止める' : (A.runner && A.runner.samples ? '▶ 続ける' : '▶ 学習を始める');
  b.classList.toggle('running', A.running);
}
$('#btn-run').onclick = () => setRunning(!A.running);
$('#btn-step').onclick = () => { setRunning(false); if (A.runner) { A.runner.trainStep(); pushScope(); A.runner.record(); renderLearn(); } };
$('#btn-reset').onclick = () => { if (!A.runner) return; setRunning(false); A.runner.reset(); mapState = null; if (scope) { scope.t.length = 0; scope.s.forEach(a => a.length = 0); } A.runner.record(); setRunning(false); renderLearn(); };
$('#sel-task').onchange = e => { A.doc.task = e.target.value; setRunning(false); if (A.runner) { A.runner.setTask(A.doc.task); mapState = null; A.runner.record(); status(A.runner.errors.concat(A.runner.check())); } renderTask(); renderLearn(); autosave(); };

function pushScope() {
  const r = A.runner;
  if (!scope || !r) return;
  scope.t.push(r.simTime);
  r.monitors.forEach((m, i) => scope.s[i].push(r.ckt.v(m.net) - (m.net2 !== undefined ? r.ckt.v(m.net2) : 0)));
  if (scope.t.length > 400) { scope.t.splice(0, 100); scope.s.forEach(a => a.splice(0, 100)); }
}

let lastEval = 0, lastDraw = 0;
function frame(ts) {
  const r = A.runner;
  if (A.running && r) {
    const cap = +$('#sel-speed').value || 1e9, t0 = performance.now();
    let n = 0;
    try {
      while (n < cap && performance.now() - t0 < 11) { r.trainStep(); pushScope(); n++; }
      if (ts - lastEval > 220) { r.record(); lastEval = ts; }
      stepMap(30);
    } catch (err) { console.error(err); setRunning(false); status(['計算中にエラーが起きました: ' + err.message]); }
  } else if (r && (!mapState || mapState.i < mapState.n)) { try { stepMap(60); } catch (err) { console.error(err); } }
  A.updateLive();
  if (ts - lastDraw > 120) { lastDraw = ts; if (!$('#tab-learn').hidden) { updateTiles(); drawCharts(); } if (!$('#tab-insp').hidden) A.updateInspectorLive(); }
  requestAnimationFrame(frame);
}

/* --- 出力の地図（入力 2 個のタスク）を少しずつ計算する -------------------- */
const MAPN = 21;
function stepMap(count) {
  const r = A.runner;
  if (!r || r.task.view !== 'map' && r.task.view !== 'curve') return;
  const n = r.task.view === 'map' ? MAPN * MAPN : 41;
  if (!mapState || mapState.n !== n) mapState = { n, v: new Float32Array(n).fill(NaN), i: 0 };
  if (A.running && mapState.i >= n) mapState.i = 0;
  const snap = r.ckt.x.slice();
  for (let k = 0; k < count && mapState.i < n; k++, mapState.i++) {
    const i = mapState.i;
    const x = r.task.view === 'map' ? [-1 + 2 * (i % MAPN) / (MAPN - 1), -1 + 2 * Math.floor(i / MAPN) / (MAPN - 1)] : [-1 + 2 * i / (n - 1)];
    mapState.v[i] = r.predict(x)[0];
  }
  r.ckt.x.set(snap);
}

/* ---------------------------------------------------------------------------
 * グラフ（canvas）
 * ------------------------------------------------------------------------- */
function setupCanvas(cv, h) {
  const dpr = window.devicePixelRatio || 1, w = cv.clientWidth || 340;
  if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.height = h + 'px'; }
  const g = cv.getContext('2d');
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
  g.font = '10.5px ' + getComputedStyle(document.body).fontFamily;
  return [g, w, h];
}
function niceLog(lo, hi) { const a = Math.floor(Math.log10(lo)), b = Math.ceil(Math.log10(hi)); return [a, Math.max(b, a + 1)]; }
const hov = {};
function xTicks(xmax) { const raw = xmax / 4, e = Math.pow(10, Math.floor(Math.log10(Math.max(raw, 1)))), m = raw / e, st = Math.max(1, (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * e), o = []; for (let v = 0; v <= xmax + 1e-9; v += st) o.push(Math.round(v)); return o; }

/** 折れ線グラフ 1 本（x = 見せたデータの件数） */
function lineChart(cv, pts, opt) {
  const [g, w, h] = setupCanvas(cv, opt.h || 120);
  const L = 40, R = 18, T = 8, Bm = 20, pw = w - L - R, ph = h - T - Bm;
  const xs = pts.map(p => p[0]), xmax = Math.max(1, xs[xs.length - 1] || 1);
  let y0, y1, fy;
  if (opt.log) {
    const vals = pts.map(p => p[1]).filter(v => v > 0);
    const [a, b] = niceLog(Math.max(1e-9, Math.min(...vals, 1e-2)), Math.max(...vals, 1e-1));
    y0 = a; y1 = b; fy = v => T + ph * (1 - (Math.log10(Math.max(v, 1e-12)) - a) / (b - a));
    g.strokeStyle = C.grid; g.fillStyle = C.ink2; g.textAlign = 'right'; g.textBaseline = 'middle';
    for (let e = a; e <= b; e++) { const y = fy(Math.pow(10, e)); g.beginPath(); g.moveTo(L, y); g.lineTo(w - R, y); g.stroke(); g.fillText('1e' + e, L - 5, y); }
  } else {
    y0 = opt.min; y1 = opt.max; fy = v => T + ph * (1 - (v - y0) / (y1 - y0));
    g.strokeStyle = C.grid; g.fillStyle = C.ink2; g.textAlign = 'right'; g.textBaseline = 'middle';
    for (let k = 0; k <= 4; k++) { const v = y0 + (y1 - y0) * k / 4, y = fy(v); g.beginPath(); g.moveTo(L, y); g.lineTo(w - R, y); g.stroke(); g.fillText(opt.fmt ? opt.fmt(v) : v.toFixed(1), L - 5, y); }
  }
  const fx = x => L + pw * x / xmax;
  g.strokeStyle = C.axis; g.beginPath(); g.moveTo(L, T + ph); g.lineTo(w - R, T + ph); g.stroke();
  g.fillStyle = C.ink2; g.textAlign = 'center'; g.textBaseline = 'top';
  for (const v of xTicks(xmax)) g.fillText(String(v), fx(v), T + ph + 5);
  if (pts.length) {
    g.strokeStyle = opt.color || C.blue; g.lineWidth = 2; g.lineJoin = 'round'; g.beginPath();
    pts.forEach((p, i) => { const x = fx(p[0]), y = fy(p[1]); if (i) g.lineTo(x, y); else g.moveTo(x, y); });
    g.stroke(); g.lineWidth = 1;
    const lp = pts[pts.length - 1];
    g.fillStyle = opt.color || C.blue; g.beginPath(); g.arc(fx(lp[0]), fy(lp[1]), 3.5, 0, 6.3); g.fill();
  }
  // ホバー: 近い点の値
  const hv = hov[cv.id];
  if (hv && pts.length) {
    let bi = 0, bd = 1e9;
    pts.forEach((p, i) => { const dd = Math.abs(fx(p[0]) - hv.x); if (dd < bd) { bd = dd; bi = i; } });
    const p = pts[bi], x = fx(p[0]), y = fy(p[1]);
    g.strokeStyle = C.axis; g.beginPath(); g.moveTo(x, T); g.lineTo(x, T + ph); g.stroke();
    g.fillStyle = '#fff'; g.strokeStyle = opt.color || C.blue; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 4, 0, 6.3); g.fill(); g.stroke(); g.lineWidth = 1;
    const txt = `${p[0]} 件: ${opt.tip ? opt.tip(p[1]) : p[1].toExponential(2)}`;
    const tw = g.measureText(txt).width + 10, tx = Math.min(w - R - tw, Math.max(L, x - tw / 2));
    g.fillStyle = 'rgba(25,25,25,.9)'; g.fillRect(tx, T, tw, 16); g.fillStyle = '#fff'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(txt, tx + 5, T + 8);
  }
}
function attachHover(cv) {
  cv.addEventListener('mousemove', e => { const r = cv.getBoundingClientRect(); hov[cv.id] = { x: e.clientX - r.left, y: e.clientY - r.top }; drawCharts(); });
  cv.addEventListener('mouseleave', () => { delete hov[cv.id]; drawCharts(); });
}
function divColor(v) { // −1（青）〜 0（灰）〜 +1（赤）
  const t = Math.max(-1, Math.min(1, v)), a = Math.abs(t);
  const g0 = [239, 239, 239], c = t < 0 ? [37, 125, 224] : [236, 70, 71];
  return `rgb(${Math.round(g0[0] + (c[0] - g0[0]) * a)},${Math.round(g0[1] + (c[1] - g0[1]) * a)},${Math.round(g0[2] + (c[2] - g0[2]) * a)})`;
}

function drawTaskView() {
  const r = A.runner, cv = $('#ch-task');
  if (!r || !cv) return;
  const view = r.task.view;
  if (view === 'map') {
    const [g, w, h] = setupCanvas(cv, 250);
    const S = Math.min(w - 50, h - 30), ox = 36, oy = 6, cs = S / MAPN;
    if (mapState) for (let i = 0; i < mapState.n; i++) { const v = mapState.v[i]; g.fillStyle = v === v ? divColor(v) : '#f6f6f6'; g.fillRect(ox + (i % MAPN) * cs, oy + (MAPN - 1 - Math.floor(i / MAPN)) * cs, cs + 0.5, cs + 0.5); }
    g.strokeStyle = C.axis; g.strokeRect(ox, oy, S, S);
    const px = x => ox + cs / 2 + (x + 1) / 2 * (S - cs), py = y => oy + S - cs / 2 - (y + 1) / 2 * (S - cs);
    const ev = r.lastEval;
    if (!r.task.noTarget) r.data.forEach((s, i) => {
      const pos = s.y[0] > 0, ok = ev && ev.outs[i] ? (ev.outs[i][0] > 0) === pos : true;
      g.lineWidth = 2; g.strokeStyle = '#fff'; g.fillStyle = pos ? '#c22f30' : '#1757ac';
      g.beginPath();
      if (pos) g.arc(px(s.x[0]), py(s.x[1]), 5, 0, 6.3); else { const x = px(s.x[0]), y = py(s.x[1]); g.moveTo(x, y - 6); g.lineTo(x + 6, y + 5); g.lineTo(x - 6, y + 5); g.closePath(); }
      g.fill(); g.stroke();
      if (!ok) { g.strokeStyle = C.ink; g.lineWidth = 1.5; g.beginPath(); g.arc(px(s.x[0]), py(s.x[1]), 9, 0, 6.3); g.stroke(); }
    });
    g.lineWidth = 1; g.fillStyle = C.ink2; g.textAlign = 'center'; g.textBaseline = 'top';
    g.fillText('−1', ox + cs / 2, oy + S + 4); g.fillText('+1', ox + S - cs / 2, oy + S + 4); g.fillText('入力 x1', ox + S / 2, oy + S + 4);
    g.textAlign = 'right'; g.textBaseline = 'middle'; g.fillText('+1', ox - 4, oy + cs / 2); g.fillText('−1', ox - 4, oy + S - cs / 2);
    g.save(); g.translate(10, oy + S / 2); g.rotate(-Math.PI / 2); g.textAlign = 'center'; g.fillText('入力 x2', 0, 0); g.restore();
    const hv = hov['ch-task'];
    if (hv && mapState && hv.x >= ox && hv.x < ox + S && hv.y >= oy && hv.y < oy + S) {
      const ci = Math.floor((hv.x - ox) / cs), cj = MAPN - 1 - Math.floor((hv.y - oy) / cs), v = mapState.v[cj * MAPN + ci];
      const txt = `x1=${(-1 + 2 * ci / (MAPN - 1)).toFixed(1)}, x2=${(-1 + 2 * cj / (MAPN - 1)).toFixed(1)} → 出力 ${v === v ? v.toFixed(2) : '…'}`;
      const tw = g.measureText(txt).width + 10;
      g.fillStyle = 'rgba(25,25,25,.9)'; g.fillRect(Math.min(w - tw, hv.x + 8), Math.max(0, hv.y - 20), tw, 16); g.fillStyle = '#fff'; g.textAlign = 'left'; g.fillText(txt, Math.min(w - tw, hv.x + 8) + 5, Math.max(0, hv.y - 20) + 8);
    }
  } else if (view === 'curve') {
    const [g, w, h] = setupCanvas(cv, 200);
    const L = 36, R = 10, T = 8, Bm = 22, pw = w - L - R, ph = h - T - Bm;
    const fx = x => L + pw * (x + 1) / 2, fy = y => T + ph * (1 - (y + 1) / 2);
    g.strokeStyle = C.grid; g.fillStyle = C.ink2; g.textAlign = 'right'; g.textBaseline = 'middle';
    for (const v of [-1, -0.5, 0, 0.5, 1]) { g.beginPath(); g.moveTo(L, fy(v)); g.lineTo(w - R, fy(v)); g.stroke(); g.fillText(v.toFixed(1), L - 5, fy(v)); }
    g.textAlign = 'center'; g.textBaseline = 'top';
    for (const v of [-1, -0.5, 0, 0.5, 1]) g.fillText(v.toFixed(1), fx(v), T + ph + 5);
    if (mapState) {
      g.strokeStyle = C.blue; g.lineWidth = 2; g.beginPath(); let st = false;
      for (let i = 0; i < mapState.n; i++) { const v = mapState.v[i]; if (v !== v) continue; const x = fx(-1 + 2 * i / (mapState.n - 1)), y = fy(Math.max(-1.2, Math.min(1.2, v))); if (st) g.lineTo(x, y); else { g.moveTo(x, y); st = true; } }
      g.stroke(); g.lineWidth = 1;
    }
    g.fillStyle = C.orange; g.strokeStyle = '#fff'; g.lineWidth = 2;
    for (const s of r.data) { g.beginPath(); g.arc(fx(s.x[0]), fy(s.y[0]), 4.5, 0, 6.3); g.fill(); g.stroke(); }
    g.lineWidth = 1;
  } else if (view === 'bars') {
    const [g, w, h] = setupCanvas(cv, 220);
    const L = 40, R = 10, T = 8, Bm = 30, pw = w - L - R, ph = h - T - Bm;
    const ev = r.lastEval; let mx = 0.5;
    r.data.forEach(s => s.y.forEach(v => { mx = Math.max(mx, Math.abs(v)); }));
    const fx = v => L + pw * v / mx, fy = v => T + ph * (1 - v / mx);
    g.strokeStyle = C.grid; g.fillStyle = C.ink2;
    for (let k = 0; k <= 4; k++) { const v = mx * k / 4; g.beginPath(); g.moveTo(L, fy(v)); g.lineTo(w - R, fy(v)); g.stroke(); g.textAlign = 'right'; g.textBaseline = 'middle'; g.fillText(v.toFixed(2), L - 5, fy(v)); g.textAlign = 'center'; g.textBaseline = 'top'; g.fillText(v.toFixed(2), fx(v), T + ph + 4); }
    g.strokeStyle = C.axis; g.beginPath(); g.moveTo(fx(0), fy(0)); g.lineTo(fx(mx), fy(mx)); g.stroke();
    g.fillText('正解の値', L + pw / 2, T + ph + 17);
    if (ev) r.data.forEach((s, i) => s.y.forEach((yv, k) => {
      const o = ev.outs[i][k]; if (o === undefined) return;
      g.fillStyle = k ? C.orange : C.blue; g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.beginPath();
      const x = fx(yv), y = fy(Math.max(-0.1 * mx, Math.min(1.1 * mx, o)));
      if (k) { g.rect(x - 4, y - 4, 8, 8); } else g.arc(x, y, 4.5, 0, 6.3);
      g.fill(); g.stroke();
    }));
    g.lineWidth = 1;
  }
}

function drawStates() {
  const r = A.runner, cv = $('#ch-states');
  if (!r || !cv) return;
  const [g, w, h] = setupCanvas(cv, 120);
  const L = 40, R = 18, T = 8, Bm = 20, pw = w - L - R, ph = h - T - Bm, H = r.stateHist;
  g.strokeStyle = C.grid; g.fillStyle = C.ink2; g.textAlign = 'right'; g.textBaseline = 'middle';
  for (const v of [0, 0.5, 1]) { const y = T + ph * (1 - v); g.beginPath(); g.moveTo(L, y); g.lineTo(w - R, y); g.stroke(); g.fillText(v === 0 ? '最小' : v === 1 ? '最大' : '', L - 5, y); }
  if (H.length < 2) return;
  const xmax = Math.max(1, H[H.length - 1].n), ns = H[0].v.length;
  g.textAlign = 'center'; g.textBaseline = 'top';
  for (const v of xTicks(xmax)) g.fillText(String(v), L + pw * v / xmax, T + ph + 5);
  g.strokeStyle = 'rgba(37,125,224,' + (ns > 40 ? 0.25 : 0.45) + ')'; g.lineWidth = 1.2;
  for (let s = 0; s < ns; s++) { g.beginPath(); H.forEach((hh, i) => { const x = L + pw * hh.n / xmax, y = T + ph * (1 - hh.v[s]); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.stroke(); }
  g.lineWidth = 1;
}

function drawScope() {
  const r = A.runner, cv = $('#ch-scope');
  if (!r || !cv || !scope || !scope.t.length) return;
  const [g, w, h] = setupCanvas(cv, 120);
  const L = 40, R = 46, T = 8, Bm = 10, pw = w - L - R, ph = h - T - Bm, n = scope.t.length;
  let lo = 1e9, hi = -1e9;
  scope.s.forEach(a => a.forEach(v => { if (v < lo) lo = v; if (v > hi) hi = v; }));
  if (hi - lo < 1e-6) { hi += 0.5; lo -= 0.5; }
  const pad = (hi - lo) * 0.08; lo -= pad; hi += pad;
  const fy = v => T + ph * (1 - (v - lo) / (hi - lo)), fx = i => L + pw * i / Math.max(1, n - 1);
  g.strokeStyle = C.grid; g.fillStyle = C.ink2; g.textAlign = 'right'; g.textBaseline = 'middle';
  for (let k = 0; k <= 2; k++) { const v = lo + (hi - lo) * k / 2; g.beginPath(); g.moveTo(L, fy(v)); g.lineTo(w - R, fy(v)); g.stroke(); g.fillText(NNC.fmt(v, 2) + 'V', L - 4, fy(v)); }
  const cols = [C.blue, C.orange, C.aqua, '#6a4ce2'];
  scope.s.slice(0, 4).forEach((a, si) => {
    g.strokeStyle = cols[si]; g.lineWidth = 1.6; g.beginPath();
    a.forEach((v, i) => { if (i) g.lineTo(fx(i), fy(v)); else g.moveTo(fx(i), fy(v)); });
    g.stroke();
    g.fillStyle = C.ink; g.textAlign = 'left'; g.fillText(scope.names[si].slice(0, 6), w - R + 4, Math.max(T + 5, Math.min(T + ph - 4, fy(a[a.length - 1]))));
  });
  g.lineWidth = 1;
}

function drawCharts() {
  const r = A.runner;
  if (!r || $('#tab-learn').hidden) return;
  const cl = $('#ch-loss');
  if (cl) lineChart(cl, r.history.map(hh => [hh.n, Math.max(hh.loss, 1e-9)]), { log: true, h: 130, color: C.blue, tip: v => '誤差 ' + v.toExponential(2) });
  const ca = $('#ch-acc');
  if (ca) lineChart(ca, r.history.map(hh => [hh.n, hh.acc * 100]), { min: 0, max: 100, h: 96, color: C.aqua, fmt: v => v.toFixed(0) + '%', tip: v => '正解率 ' + v.toFixed(0) + '%' });
  drawTaskView(); drawStates(); drawScope();
  if (r.task.view === 'pix') updatePix();
}

/* ---------------------------------------------------------------------------
 * 右パネル: 学習のようす
 * ------------------------------------------------------------------------- */
function updateTiles() {
  const r = A.runner, ev = r && r.lastEval;
  if (!r || !$('#tl-n')) return;
  $('#tl-n').textContent = r.samples;
  $('#tl-loss').textContent = ev ? (ev.loss < 0.01 ? ev.loss.toExponential(1) : ev.loss.toFixed(3)) : '–';
  $('#tl-acc').textContent = ev && ev.acc !== null ? (ev.acc * 100).toFixed(0) + '%' : '–';
  const f = $('#tl-fail'); if (f) f.textContent = r.ckt.stats.fails ? `回路方程式が収束しなかった回数: ${r.ckt.stats.fails}` : '';
}
function renderLearn() {
  const el = $('#tab-learn'), r = A.runner;
  if (!r) { el.innerHTML = '<p class="muted">回路がありません。「回路例」から開くか、左の部品を置いてください。</p>'; return; }
  const t = r.task, cls = t.kind === 'class';
  let h = '';
  if (t.noTarget) h += `<div class="info">このタスクには正解がないので、誤差や正解率は出ません。下の地図で回路の出力だけを見ます。</div>`;
  else {
    h += `<div class="tiles"><div class="tile"><div class="k">見せたデータ</div><div class="v"><span id="tl-n">0</span><span class="small muted"> 件</span></div></div><div class="tile"><div class="k">誤差（全データ平均）</div><div class="v" id="tl-loss">–</div></div><div class="tile"><div class="k">正解率</div><div class="v" id="tl-acc">–</div></div></div><div class="small" id="tl-fail" style="color:#a3282a"></div>`;
    h += `<div class="chart-t">誤差の推移</div><div class="chart-s">出力と正解の差の二乗平均（縦軸は対数）。横軸は回路に見せたデータの件数。</div><div class="chart"><canvas id="ch-loss"></canvas></div>`;
    if (cls) h += `<div class="chart-t">正解率の推移</div><div class="chart"><canvas id="ch-acc"></canvas></div>`;
  }
  if (t.view === 'map') h += `<div class="chart-t">出力の地図</div><div class="chart-s">入力 (x1, x2) を平面全体で変えたときの、回路の出力。${t.noTarget ? '' : '学習が進むと色の境目がデータを分ける形になる。'}</div><div class="chart"><canvas id="ch-task"></canvas></div><div class="legend"><span><i style="background:#257de0"></i>出力 −1</span><span><i style="background:#efefef;border:1px solid #ccc"></i>0</span><span><i style="background:#ec4647"></i>出力 +1</span>${t.noTarget ? '' : '<span>● 正解 +1</span><span>▲ 正解 −1</span><span>○ 囲み = 不正解</span>'}</div>`;
  else if (t.view === 'curve') h += `<div class="chart-t">入力と出力の関係</div><div class="chart-s">横軸が入力 x、縦軸が出力。</div><div class="chart"><canvas id="ch-task"></canvas></div><div class="legend"><span><i style="background:${C.orange};border-radius:50%"></i>正解のデータ</span><span><i style="background:${C.blue};height:3px;vertical-align:3px"></i>回路の出力</span></div>`;
  else if (t.view === 'bars') h += `<div class="chart-t">正解と出力の比較</div><div class="chart-s">横軸が正解、縦軸が回路の出力。斜めの線に乗れば正しい。</div><div class="chart"><canvas id="ch-task"></canvas></div><div class="legend"><span><i style="background:${C.blue};border-radius:50%"></i>出力 1</span><span><i style="background:${C.orange}"></i>出力 2</span></div>`;
  else if (t.view === 'pix') h += `<div class="chart-t">30 枚の画像と回路の答え</div><div class="chart-s">枠が緑なら正解、赤なら不正解。下の文字は回路が選んだ答え。クリックするとその画像を回路に入力する。</div><div class="pixgrid" id="pixgrid"></div>`;
  if (r.states.length) h += `<div class="chart-t">素子が覚えている値の推移（${r.states.length} 個）</div><div class="chart-s">自己学習エッジのゲート電圧やメモリスタの状態。線 1 本が素子 1 個。回路図のモジュールの中のマス目・バーと同じ値。</div><div class="chart"><canvas id="ch-states"></canvas></div>`;
  if (r.monitors.length) h += `<div class="chart-t">プローブの電圧（直近 400 ステップ）</div><div class="chart"><canvas id="ch-scope"></canvas></div>`;
  h += `<details><summary>数値の表で見る</summary><div id="tbl-wrap"></div></details>`;
  el.innerHTML = h;
  for (const id of ['ch-loss', 'ch-acc', 'ch-task']) { const c = $('#' + id); if (c) attachHover(c); }
  if (t.view === 'pix') buildPix();
  el.querySelector('details').addEventListener('toggle', fillTable);
  updateTiles(); drawCharts();
}
function fillTable() {
  const r = A.runner, w = $('#tbl-wrap');
  if (!r || !w || !w.parentElement.open) return;
  const ev = r.evaluate();
  let h = '<table class="dt"><tr><th>入力</th><th>正解</th><th>出力</th></tr>';
  r.data.slice(0, 40).forEach((s, i) => { h += `<tr><td>${s.x.map(v => v.toFixed(2)).join(', ')}</td><td>${s.y.map(v => v.toFixed(2)).join(', ')}</td><td>${ev.outs[i].map(v => v.toFixed(2)).join(', ')}</td></tr>`; });
  w.innerHTML = h + '</table>';
}
function pixSVG(x) { let s = '<svg viewBox="0 0 3 3">'; for (let i = 0; i < 9; i++) s += `<rect x="${i % 3}" y="${Math.floor(i / 3)}" width="1" height="1" fill="${x[i] > 0 ? '#26292e' : '#fff'}" stroke="#ddd" stroke-width="0.04"/>`; return s + '</svg>'; }
function buildPix() {
  const r = A.runner, el = $('#pixgrid');
  el.innerHTML = r.data.map((s, i) => `<div class="pixcell" data-i="${i}">${pixSVG(s.x)}<div class="pl">–</div></div>`).join('');
  el.onclick = e => { const c = e.target.closest('.pixcell'); if (c) { setRunning(false); r.predict(r.data[+c.dataset.i].x); } };
}
function updatePix() {
  const r = A.runner, el = $('#pixgrid'), ev = r.lastEval;
  if (!el || !ev) return;
  const names = r.task.classes;
  Array.from(el.children).forEach((c, i) => {
    const o = ev.outs[i]; let a = 0; for (let k = 1; k < o.length; k++) if (o[k] > o[a]) a = k;
    const ok = a === r.data[i].cls;
    c.className = 'pixcell ' + (ok ? 'ok' : 'ng'); c.lastChild.textContent = (names[a] || '?') + (ok ? '' : ' ✕');
  });
}

/* ---------------------------------------------------------------------------
 * 右パネル: タスクと手順
 * ------------------------------------------------------------------------- */
function renderTask() {
  const el = $('#tab-task'), r = A.runner, t = NNC.taskById(A.doc.task), pr = A.doc.protocol;
  let h = `<h3>タスク: ${esc(t.name)}</h3><p>${esc(t.desc)}</p><p class="muted small">入力 ${t.nIn} 個・出力 ${t.nOut} 個・データ ${r ? r.data.length : '–'} 件。データの値は −1〜+1。何ボルトにするかは、入力電源・教師電源の「倍率」と「オフセット」で決まる。</p>`;
  if (r) { const msgs = r.check(); if (msgs.length) h += msgs.map(m => `<div class="note">${esc(m)}</div>`).join(''); else h += `<div class="info">この回路の入力電源 ${r.nIn} 個・出力プローブ ${r.outs.length} 個は、タスクと数が合っています。</div>`; }
  h += `<h3>学習の手順（実験装置がやること）</h3><p class="small muted">装置がやるのは、データを 1 件選んで電源の電圧を設定し、下の表の順にクロックを切り替えて時間を進め、出力を読むことだけ。重みの計算はしない。</p>`;
  h += `<div class="kv"><label>1 ステップの時間 dt</label><span><input type="text" id="pr-dt" value="${esc(NNC.fmt(pr.dt, 4))}"><span class="unit">s</span></span></div>`;
  h += `<table class="dt" id="pr-tbl"><tr><th>段階</th><th>ステップ数</th><th style="text-align:left">High にするクロック</th><th>出力を読む</th></tr>`;
  pr.phases.forEach((ph, i) => { h += `<tr><td><input data-i="${i}" data-f="name" value="${esc(ph.name)}" style="width:86px;font-family:var(--sans)"></td><td><input data-i="${i}" data-f="steps" value="${ph.steps || 1}" style="width:40px"></td><td style="text-align:left"><input data-i="${i}" data-f="clocks" value="${esc(Object.keys(ph.clocks || {}).filter(k => ph.clocks[k]).join(', '))}" style="width:104px"></td><td><input type="radio" name="pr-read" data-i="${i}" data-f="read" ${ph.read ? 'checked' : ''}></td></tr>`; });
  h += `</table><p><button class="btn" id="pr-add">段階を追加</button> <button class="btn" id="pr-del">最後の段階を削除</button></p>`;
  h += `<div class="kv"><label>採点のとき High にするクロック</label><input type="text" id="pr-eval" value="${esc(Object.keys(pr.evalClocks || {}).filter(k => pr.evalClocks[k]).join(', '))}"></div>`;
  if (r) h += `<p class="small muted">回路にあるクロック: ${[...r.clockNames].map(esc).join(', ') || 'なし'}</p>`;
  h += `<h3>乱数の種</h3><div class="kv"><label>データの並び順とデータ生成</label><input type="text" id="pr-seed" value="${A.doc.seed || 1}"></div>`;
  el.innerHTML = h;
  const parseClocks = s => { const o = {}; s.split(/[,\s、]+/).filter(Boolean).forEach(k => { o[k] = 1; }); return o; };
  const commit = () => { A.pushUndo(); A.changed(true); };
  $('#pr-dt').onchange = e => { const v = NNC.parseNum(e.target.value); if (v > 0) { A.pushUndo(); pr.dt = v; A.changed(true); } };
  $('#pr-tbl').onchange = e => {
    const t2 = e.target, i = +t2.dataset.i, f = t2.dataset.f; if (!f) return;
    A.pushUndo();
    if (f === 'name') pr.phases[i].name = t2.value;
    else if (f === 'steps') pr.phases[i].steps = Math.max(1, parseInt(t2.value, 10) || 1);
    else if (f === 'clocks') pr.phases[i].clocks = parseClocks(t2.value);
    else if (f === 'read') pr.phases.forEach((ph, k) => { ph.read = k === i; });
    A.changed(true);
  };
  $('#pr-add').onclick = () => { A.pushUndo(); pr.phases.push({ name: '段階 ' + (pr.phases.length + 1), steps: 1, clocks: {} }); A.changed(true); };
  $('#pr-del').onclick = () => { if (pr.phases.length > 1) { A.pushUndo(); pr.phases.pop(); if (!pr.phases.some(p => p.read)) pr.phases[0].read = true; A.changed(true); } };
  $('#pr-eval').onchange = e => { A.pushUndo(); pr.evalClocks = parseClocks(e.target.value); A.changed(true); };
  $('#pr-seed').onchange = e => { A.doc.seed = Math.max(1, parseInt(e.target.value, 10) || 1); setRunning(false); build(false); };
}

/* ---------------------------------------------------------------------------
 * モーダル: 回路例・先行研究・使い方
 * ------------------------------------------------------------------------- */
function openModal(html) { $('#modal-body').innerHTML = html; $('#modal').hidden = false; }
NNC.closeModal = () => { $('#modal').hidden = true; };
$('#modal-close').onclick = NNC.closeModal;
$('#modal').addEventListener('mousedown', e => { if (e.target.id === 'modal') NNC.closeModal(); });

function openGallery(id) {
  const groups = [];
  NNC.GALLERY.forEach(g => { if (!groups.includes(g.group)) groups.push(g.group); });
  let nav = '';
  for (const gr of groups) { nav += `<div class="grp">${esc(gr)}</div>`; NNC.GALLERY.filter(g => g.group === gr).forEach(g => { nav += `<button data-g="${g.id}"><b>${esc(g.name)}</b><span>${esc(g.sub)}</span></button>`; }); }
  openModal(`<div class="m-head"><h2>回路例 — 有名なアーキテクチャを回路で組む</h2><p>左から選ぶと解説が出ます。「この回路を開く」で回路図に読み込み、そのまま動かしたり作り変えたりできます。</p></div><div class="m-cols"><div class="m-nav" id="g-nav">${nav}</div><div class="m-main" id="g-main"></div></div>`);
  const show = gid => {
    const g = NNC.galleryById(gid) || NNC.GALLERY[0];
    document.querySelectorAll('#g-nav button').forEach(b => b.classList.toggle('on', b.dataset.g === g.id));
    $('#g-main').innerHTML = g.html + `<div class="m-foot"><button class="tb primary" id="g-open">この回路を開く</button></div>`;
    $('#g-main').scrollTop = 0;
    $('#g-open').onclick = () => { NNC.openExample(g.id); NNC.closeModal(); };
  };
  $('#g-nav').onclick = e => { const b = e.target.closest('button'); if (b) show(b.dataset.g); };
  show(id || (A.doc.example || NNC.GALLERY[0].id));
}
NNC.openExample = function (id) {
  const g = NNC.galleryById(id);
  const d = g.build();
  d.task = g.task; d.name = g.name; d.modules = {};
  loadDoc(d);
  A.doc.example = id;
  NNC.showTab('learn');
};
$('#btn-gallery').onclick = () => openGallery();

NNC.openPapers = function (id) {
  const P = NNC.PAPERS || [], GR = NNC.PAPER_GROUPS || [];
  let nav = '<button data-p="__top"><b>全体のまとめ</b><span>どの研究が「回路だけで学習」までやっているか</span></button>';
  for (const gr of GR) { nav += `<div class="grp">${esc(gr.name)}</div>`; P.filter(p => p.group === gr.id).forEach(p => { nav += `<button data-p="${p.id}"><b>${esc(p.short)}</b><span>${esc(p.authors)} (${p.year})</span></button>`; }); }
  openModal(`<div class="m-head"><h2>先行研究 — 回路でニューラルネットワークを作り、学習させる</h2><p>${P.length} 本を本文まで読み、落合陽一フォーマットでまとめたもの。詳しい版はリポジトリの reports/ にあります。</p></div><div class="m-cols"><div class="m-nav" id="p-nav">${nav}</div><div class="m-main" id="p-main"></div></div>`);
  const lab = { circuit: ['ok', '回路だけで更新'], external: ['no', '外部の計算機が更新'], sim: ['', 'シミュレーション・提案'] };
  const show = pid => {
    document.querySelectorAll('#p-nav button').forEach(b => b.classList.toggle('on', b.dataset.p === pid));
    const m = $('#p-main');
    if (pid === '__top') {
      let h = `<h3>全体のまとめ</h3><p>重みの更新を「誰が」やっているかで並べると、研究の違いが見えやすい。</p><table><tr><th>研究</th><th>重みを持つもの</th><th>重みの更新</th><th>このシミュレータでの使い方</th></tr>`;
      P.forEach(p => { const l = lab[p.update] || lab.sim; h += `<tr><td><a href="#" data-p="${p.id}">${esc(p.authors)} (${p.year})</a><br><span class="meta">${esc(p.short)}</span></td><td>${esc(p.weights || '')}</td><td><span class="tag ${l[0]}">${l[1]}</span><br><span class="meta">${esc(p.updateNote || '')}</span></td><td>${esc(p.used || '')}</td></tr>`; });
      m.innerHTML = h + '</table>';
    } else {
      const p = P.find(x => x.id === pid); if (!p) return;
      const l = lab[p.update] || lab.sim;
      const oc = (t, s) => `<div class="oc"><b>${t}</b>${esc(s || '')}</div>`;
      m.innerHTML = `<h3>${esc(p.short)}</h3><p class="meta">${esc(p.authors)} (${p.year}) <i>${esc(p.title)}</i>. ${esc(p.venue || '')}　arXiv:${esc(p.arxiv || '')}<br>読んだ範囲: ${esc(p.read || '')}</p><p><span class="tag ${l[0]}">${l[1]}</span>${esc(p.updateNote || '')}</p>
<div class="ochiai">${oc('1. どんなもの？', p.what)}${oc('2. 先行研究と比べてどこがすごい？', p.novel)}${oc('3. 技術や手法のキモはどこ？', p.key)}${oc('4. どうやって有効だと検証した？', p.verify)}${oc('5. 議論はある？', p.discuss)}<div class="oc"><b>6. 次に読むべき論文は？</b><ul>${(p.next || []).map(n => `<li>${esc(n)}</li>`).join('')}</ul></div></div>
<h4>回路の要点（式と数値）</h4><ul>${(p.circuit || []).map(n => `<li>${esc(n)}</li>`).join('')}</ul><h4>このシミュレータでの使い方</h4><p>${esc(p.used || '')}</p>`;
    }
    m.scrollTop = 0;
  };
  $('#p-nav').onclick = e => { const b = e.target.closest('button'); if (b) show(b.dataset.p); };
  $('#p-main').onclick = e => { const a = e.target.closest('a[data-p]'); if (a) { e.preventDefault(); show(a.dataset.p); } };
  show(id || '__top');
};
$('#btn-papers').onclick = () => NNC.openPapers();

$('#btn-help').onclick = () => openModal(`<div class="m-head"><h2>使い方</h2><p>電気回路の素子だけでニューラルネットワークを組み、回路の物理で学習が進む様子を見るシミュレータです。</p></div><div class="m-cols"><div class="m-main">${NNC.HELP_HTML || ''}</div></div>`);

/* --- ファイル ------------------------------------------------------------ */
$('#btn-file').onclick = e => { $('#menu-file').hidden = !$('#menu-file').hidden; e.stopPropagation(); };
document.addEventListener('click', () => { $('#menu-file').hidden = true; });
$('#menu-file').onclick = e => {
  const act = e.target.dataset.act;
  if (act === 'new') { if (confirm('今の回路を消して、空の回路から始めますか？')) loadDoc({ parts: [], wires: [], task: A.doc.task }); }
  else if (act === 'export') { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([docJSON()], { type: 'application/json' })); a.download = (A.doc.name || 'circuit') + '.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); }
  else if (act === 'import') $('#file-in').click();
};
$('#file-in').onchange = e => {
  const f = e.target.files[0]; if (!f) return;
  f.text().then(t => { try { loadDoc(JSON.parse(t)); } catch (err) { alert('読み込めませんでした: ' + err.message); } });
  e.target.value = '';
};

/* --- 起動 ---------------------------------------------------------------- */
NNC.boot = function () {
  $('#sel-task').innerHTML = NNC.TASKS.map(t => `<option value="${t.id}">${esc(t.name)}</option>`).join('');
  A.rebuildLib(); A.renderPalette();
  let loaded = false;
  const q = new URLSearchParams(location.search);
  if (!q.get('example')) {
    try { const s = localStorage.getItem('nnc.work10.doc'); if (s) { const o = JSON.parse(s); if (o && o.v === 1 && o.parts && o.parts.length) { loadDoc(o); loaded = true; } } } catch (e) { /* 保存データが壊れていたら回路例から始める */ }
  }
  if (!loaded) NNC.openExample(q.get('example') && NNC.galleryById(q.get('example')) ? q.get('example') : NNC.GALLERY[0].id);
  NNC.showTab('learn');
  window.addEventListener('resize', () => drawCharts());
  requestAnimationFrame(frame);
  if (!loaded && !q.get('example')) { try { if (!localStorage.getItem('nnc.work10.seen')) { localStorage.setItem('nnc.work10.seen', '1'); $('#btn-help').click(); } } catch (e) { /* 何もしない */ } }
};
NNC.ui = { build, setRunning, renderLearn, renderTask, drawCharts };
})();
