// 依存ライブラリなしで静的な SVG グラフを作る小さなヘルパー（README に貼る図用）。
// 方針: 1 つのパネルに y 軸は 1 本だけ。尺度の違う量は横に並べた別パネルにする。
//       線は 2px、マーカーは直径 8px、格子と軸は控えめに。系列が 2 本以上なら凡例を必ず付ける。
const fs = require("fs");

const INK = "#191919", INK2 = "#666666", GRID = "#e6e6e6", AXIS = "#b3b3b3", SURFACE = "#ffffff";
// 検証済みのカテゴリ配色（明るい背景用）。順番を固定して使う
const SERIES = ["#257de0", "#f47230", "#00b894", "#f2a600", "#ee7fac", "#008a17", "#6a4ce2", "#ec4647"];
const FONT = `-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Hiragino Kaku Gothic ProN', 'Noto Sans CJK JP', 'Yu Gothic', Meiryo, sans-serif`;

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const f1 = (x) => (Math.round(x * 10) / 10).toString();

function niceTicks(lo, hi, n = 5) {
  const span = hi - lo || 1;
  const raw = span / n, mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const m = raw / mag;
  const step = (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * mag;
  const ticks = [];
  for (let v = Math.ceil(lo / step - 1e-9) * step; v <= hi + step * 1e-9; v += step) ticks.push(Math.abs(v) < step * 1e-9 ? 0 : v);
  return { ticks, step };
}
function fmtTick(v, step) {
  const d = step >= 1 ? 0 : step >= 0.1 ? 1 : step >= 0.01 ? 2 : 3;
  return v.toFixed(d);
}
function logTicks(lo, hi) {
  const out = [];
  for (let e = Math.floor(Math.log10(lo)); e <= Math.ceil(Math.log10(hi)); e++) {
    for (const m of [1, 2, 5]) { const v = m * Math.pow(10, e); if (v >= lo * 0.999 && v <= hi * 1.001) out.push(v); }
  }
  return out;
}

/**
 * 1 パネル分の SVG 要素列を返す。
 * spec = { title, xLabel, yLabel, xLog, xMin, xMax, yMin, yMax, yZero, xTicks,
 *          series: [{ name, points: [[x, y], ...], color?, markers?, dash?, width? }],
 *          hlines: [{ y, label }], vlines: [{ x, label }], bands: [{ x0, x1, label }], notes: [{ x, y, text, anchor }] }
 */
function panel(spec, x0, y0, W, H) {
  const padL = 54, padR = 16, padT = spec.title ? 52 : 30, padB = 44;
  const multi = spec.series.length >= 2;
  const legendH = multi ? 20 : 0;
  const px = x0 + padL, py = y0 + padT + legendH, pw = W - padL - padR, ph = H - padT - padB - legendH;

  let xs = [], ys = [];
  for (const s of spec.series) for (const [x, y] of s.points) { if (Number.isFinite(x) && Number.isFinite(y)) { xs.push(x); ys.push(y); } }
  for (const h of spec.hlines || []) ys.push(h.y);
  let xMin = spec.xMin != null ? spec.xMin : Math.min(...xs), xMax = spec.xMax != null ? spec.xMax : Math.max(...xs);
  let yMin = spec.yMin != null ? spec.yMin : Math.min(...ys), yMax = spec.yMax != null ? spec.yMax : Math.max(...ys);
  if (spec.yZero) { yMin = Math.min(yMin, 0); yMax = Math.max(yMax, 0); }
  if (yMax === yMin) { yMax += 1; yMin -= 1; }
  const yt = niceTicks(yMin, yMax, 5);
  if (spec.yMin == null) yMin = Math.min(yMin, yt.ticks[0]) - (yt.ticks[0] > yMin ? yt.step : 0);
  if (spec.yMax == null) yMax = Math.max(yMax, yt.ticks[yt.ticks.length - 1]) + (yt.ticks[yt.ticks.length - 1] < yMax ? yt.step : 0);
  const yTicks = niceTicks(yMin, yMax, 5);
  let xTicks, xStep = 1;
  if (spec.xLog) xTicks = spec.xTicks || logTicks(xMin, xMax);
  else if (spec.xTicks) xTicks = spec.xTicks;
  else {
    const t = niceTicks(xMin, xMax, 6);
    xTicks = t.ticks; xStep = t.step;
    if (spec.xMin == null) xMin = Math.min(xMin, xTicks[0]);
    if (spec.xMax == null) xMax = Math.max(xMax, xTicks[xTicks.length - 1]);
  }
  const X = (x) => px + (spec.xLog ? (Math.log(x) - Math.log(xMin)) / (Math.log(xMax) - Math.log(xMin)) : (x - xMin) / (xMax - xMin)) * pw;
  const Y = (y) => py + (1 - (y - yMin) / (yMax - yMin)) * ph;

  const o = [];
  if (spec.title) o.push(`<text x="${x0 + 10}" y="${y0 + 24}" font-size="14" font-weight="600" fill="${INK}">${esc(spec.title)}</text>`);
  if (spec.subtitle) o.push(`<text x="${x0 + 10}" y="${y0 + 42}" font-size="11.5" fill="${INK2}">${esc(spec.subtitle)}</text>`);
  // 凡例
  if (multi) {
    let lx = px;
    const ly = y0 + padT + 6;
    spec.series.forEach((s, k) => {
      const color = s.color || SERIES[k];
      if (s.line !== false) o.push(`<line x1="${lx}" y1="${ly}" x2="${lx + 18}" y2="${ly}" stroke="${color}" stroke-width="2.5" ${s.dash ? `stroke-dasharray="${s.dash}"` : ""}/>`);
      if (s.markers !== false) o.push(`<circle cx="${lx + 9}" cy="${ly}" r="${s.r || 4}" fill="${color}" ${s.opacity ? `fill-opacity="${s.opacity}"` : `stroke="${SURFACE}" stroke-width="1.5"`}/>`);
      o.push(`<text x="${lx + 23}" y="${ly + 4}" font-size="11.5" fill="${INK}">${esc(s.name)}</text>`);
      lx += 23 + s.name.length * (/[^\x00-\x7f]/.test(s.name) ? 10.5 : 6.6) + 16;
    });
  }
  // 帯（領域の注記）
  for (const b of spec.bands || []) {
    o.push(`<rect x="${X(b.x0)}" y="${py}" width="${X(b.x1) - X(b.x0)}" height="${ph}" fill="#f3f3f3"/>`);
    if (b.label) o.push(`<text x="${(X(b.x0) + X(b.x1)) / 2}" y="${py + 13}" font-size="10.5" fill="${INK2}" text-anchor="middle">${esc(b.label)}</text>`);
  }
  // 格子と目盛り
  for (const v of yTicks.ticks) {
    if (v < yMin - 1e-9 || v > yMax + 1e-9) continue;
    o.push(`<line x1="${px}" y1="${Y(v)}" x2="${px + pw}" y2="${Y(v)}" stroke="${v === 0 ? AXIS : GRID}" stroke-width="1"/>`);
    o.push(`<text x="${px - 7}" y="${Y(v) + 4}" font-size="11" fill="${INK2}" text-anchor="end">${fmtTick(v, yTicks.step)}</text>`);
  }
  for (const v of xTicks) {
    if (v < xMin - 1e-9 || v > xMax + 1e-9) continue;
    o.push(`<line x1="${X(v)}" y1="${py + ph}" x2="${X(v)}" y2="${py + ph + 4}" stroke="${AXIS}" stroke-width="1"/>`);
    o.push(`<text x="${X(v)}" y="${py + ph + 17}" font-size="11" fill="${INK2}" text-anchor="middle">${spec.xLog || spec.xTicks ? v : fmtTick(v, xStep)}</text>`);
  }
  o.push(`<line x1="${px}" y1="${py + ph}" x2="${px + pw}" y2="${py + ph}" stroke="${AXIS}" stroke-width="1"/>`);
  if (spec.xLabel) o.push(`<text x="${px + pw / 2}" y="${py + ph + 35}" font-size="11.5" fill="${INK2}" text-anchor="middle">${esc(spec.xLabel)}</text>`);
  if (spec.yLabel) o.push(`<text transform="translate(${x0 + 14},${py + ph / 2}) rotate(-90)" font-size="11.5" fill="${INK2}" text-anchor="middle">${esc(spec.yLabel)}</text>`);
  // 参照線
  for (const h of spec.hlines || []) {
    o.push(`<line x1="${px}" y1="${Y(h.y)}" x2="${px + pw}" y2="${Y(h.y)}" stroke="${INK2}" stroke-width="1" stroke-dasharray="4 3"/>`);
    if (h.label) o.push(`<text x="${px + pw - 4}" y="${Y(h.y) - 5}" font-size="10.5" fill="${INK2}" text-anchor="end">${esc(h.label)}</text>`);
  }
  for (const v of spec.vlines || []) {
    o.push(`<line x1="${X(v.x)}" y1="${py}" x2="${X(v.x)}" y2="${py + ph}" stroke="${INK2}" stroke-width="1" stroke-dasharray="4 3"/>`);
    if (v.label) o.push(`<text x="${X(v.x) + (v.left ? -5 : 5)}" y="${py + (v.dy || 12)}" font-size="10.5" fill="${INK2}" text-anchor="${v.left ? "end" : "start"}">${esc(v.label)}</text>`);
  }
  // 系列
  const clipId = `c${Math.round(x0)}_${Math.round(y0)}_${Math.round(W)}`;
  o.push(`<clipPath id="${clipId}"><rect x="${px}" y="${py - 5}" width="${pw}" height="${ph + 10}"/></clipPath>`);
  spec.series.forEach((s, k) => {
    const color = s.color || SERIES[k];
    const pts = s.points.filter(([x, y]) => Number.isFinite(x) && Number.isFinite(y));
    if (!pts.length) return;
    if (s.line !== false) {
      const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${X(x).toFixed(1)},${Y(y).toFixed(1)}`).join("");
      o.push(`<path d="${d}" fill="none" stroke="${color}" stroke-width="${s.width || 2}" stroke-linejoin="round" stroke-linecap="round" ${s.dash ? `stroke-dasharray="${s.dash}"` : ""} clip-path="url(#${clipId})"/>`);
    }
    if (s.markers !== false) for (const [x, y] of pts) if (Y(y) >= py - 5 && Y(y) <= py + ph + 5 && X(x) >= px - 5 && X(x) <= px + pw + 5) o.push(`<circle cx="${X(x).toFixed(1)}" cy="${Y(y).toFixed(1)}" r="${s.r || 4}" fill="${color}" ${s.opacity ? `fill-opacity="${s.opacity}"` : `stroke="${SURFACE}" stroke-width="1.5"`}/>`);
  });
  for (const n of spec.notes || []) {
    o.push(`<text x="${X(n.x) + (n.dx || 0)}" y="${Y(n.y) + (n.dy || 0)}" font-size="10.5" fill="${INK2}" text-anchor="${n.anchor || "start"}">${esc(n.text)}</text>`);
  }
  return o.join("\n");
}

/** 横棒グラフ 1 パネル。spec = { title, subtitle, xLabel, bars: [{ label, value, color?, note? }], xMax } */
function barPanel(spec, x0, y0, W, H) {
  const padL = spec.padL || 190, padR = 56, padT = spec.title ? 52 : 20, padB = 40;
  const px = x0 + padL, py = y0 + padT, pw = W - padL - padR, ph = H - padT - padB;
  const xMax = spec.xMax || Math.max(...spec.bars.map((b) => b.value)) * 1.08;
  const t = niceTicks(0, xMax, 5);
  const X = (v) => px + (v / xMax) * pw;
  const rowH = ph / spec.bars.length, bh = Math.min(18, rowH - 6);
  const o = [];
  if (spec.title) o.push(`<text x="${x0 + 10}" y="${y0 + 24}" font-size="14" font-weight="600" fill="${INK}">${esc(spec.title)}</text>`);
  if (spec.subtitle) o.push(`<text x="${x0 + 10}" y="${y0 + 42}" font-size="11.5" fill="${INK2}">${esc(spec.subtitle)}</text>`);
  for (const v of t.ticks) {
    if (v > xMax) continue;
    o.push(`<line x1="${X(v)}" y1="${py}" x2="${X(v)}" y2="${py + ph}" stroke="${v === 0 ? AXIS : GRID}" stroke-width="1"/>`);
    o.push(`<text x="${X(v)}" y="${py + ph + 16}" font-size="11" fill="${INK2}" text-anchor="middle">${fmtTick(v, t.step)}</text>`);
  }
  if (spec.xLabel) o.push(`<text x="${px + pw / 2}" y="${py + ph + 34}" font-size="11.5" fill="${INK2}" text-anchor="middle">${esc(spec.xLabel)}</text>`);
  spec.bars.forEach((b, k) => {
    const yc = py + rowH * (k + 0.5), w = Math.max(1, X(b.value) - px);
    const r = Math.min(4, w);
    // 基線側は角、データ側だけ丸める
    o.push(`<path d="M${px},${yc - bh / 2}h${w - r}a${r},${r} 0 0 1 ${r},${r}v${bh - 2 * r}a${r},${r} 0 0 1 ${-r},${r}h${-(w - r)}z" fill="${b.color || SERIES[0]}"/>`);
    o.push(`<text x="${px - 8}" y="${yc + 4}" font-size="11.5" fill="${INK}" text-anchor="end">${esc(b.label)}</text>`);
    o.push(`<text x="${px + w + 6}" y="${yc + 4}" font-size="11.5" fill="${INK}">${esc(b.text != null ? b.text : b.value.toFixed(2))}</text>`);
  });
  return o.join("\n");
}

/** パネルを横に並べて 1 枚の SVG にする。panels = [{ type: "line" | "bar", spec, w }] */
function figure(panels, H = 320) {
  const total = panels.reduce((s, p) => s + p.w, 0);
  const parts = [];
  let x = 0;
  for (const p of panels) {
    parts.push((p.type === "bar" ? barPanel : panel)(p.spec, x, 0, p.w, p.h || H));
    x += p.w;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${H}" width="${total}" height="${H}" font-family="${FONT}">
<rect width="${total}" height="${H}" fill="${SURFACE}"/>
${parts.join("\n")}
</svg>
`;
}
function save(file, svg) { fs.writeFileSync(file, svg); }

module.exports = { figure, panel, barPanel, save, SERIES, f1 };
