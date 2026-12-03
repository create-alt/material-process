// 形状（design）を SVG で描くヘルパー。README の図と目視確認に使う。
const { loadCore } = require("./core.js");
const C = loadCore();
const DX = 0.0625;

// 1 つの形状を (cx, cy) を中心に、半径 R が rpx ピクセルになるように描いた SVG 要素列を返す
function designSvg(design, cx, cy, rpx, opts = {}) {
  const R = opts.R || 0.8;
  const B = C.buildBladeShape(design, R, 1.1 * DX);
  const s = rpx / R, hub = Math.max(0.17 * R, 1.6 * DX);
  const fill = opts.fill || "#3a4250", stroke = opts.stroke || "#191919";
  let out = `<circle cx="${cx}" cy="${cy}" r="${rpx.toFixed(1)}" fill="none" stroke="#d9d9d9" stroke-dasharray="3 3"/>`;
  if (opts.deflector) {
    const a = [-1.75, 1.3], b = [-1.1, 0.15], h = 0.07 * s;
    out += `<line x1="${(cx + a[0] * rpx).toFixed(1)}" y1="${(cy - a[1] * rpx).toFixed(1)}" x2="${(cx + b[0] * rpx).toFixed(1)}" y2="${(cy - b[1] * rpx).toFixed(1)}" stroke="#9aa3ad" stroke-width="${(2 * h).toFixed(1)}" stroke-linecap="round"/>`;
  }
  for (let n = 0; n < B.copies; n++) {
    const a = (2 * Math.PI * n) / B.copies, c = Math.cos(a), sn = Math.sin(a);
    let d = "";
    for (let i = 0; i < B.n; i++) {
      const x = B.px[i] * c - B.py[i] * sn, y = B.px[i] * sn + B.py[i] * c;
      d += (i ? "L" : "M") + (cx + x * s).toFixed(1) + " " + (cy - y * s).toFixed(1);
    }
    out += `<path d="${d}Z" fill="${fill}" stroke="${stroke}" stroke-width="1" stroke-linejoin="round"/>`;
    if (opts.centerline && B.cx) {
      let p = "";
      for (let i = 0; i <= B.M; i++) {
        const x = B.cx[i] * c - B.cy[i] * sn, y = B.cx[i] * sn + B.cy[i] * c;
        p += (i ? "L" : "M") + (cx + x * s).toFixed(1) + " " + (cy - y * s).toFixed(1);
      }
      out += `<path d="${p}" fill="none" stroke="#f47230" stroke-width="1.2" stroke-dasharray="4 3"/>`;
    }
  }
  out += `<circle cx="${cx}" cy="${cy}" r="${(hub * s).toFixed(1)}" fill="${fill}" stroke="${stroke}" stroke-width="1"/>`;
  return out;
}
module.exports = { designSvg, C, DX };
