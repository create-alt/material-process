// おくてっとの設計図（レシピ）を作るスクリプト
//   node tools/make_recipe.js  →  recipe/okutetto_recipe.json
// 座標系はこねころと同じ: +X=右, +Y=上, +Z=正面, 床は y=-0.92
const fs = require('fs'), path = require('path');

const COL = {
  body: '#ff8a76', bodyLow: '#f2634d', pale: '#ffdccf', blush: '#ff6c74',
  sauce: '#5e2f1b', mayo: '#fff3d2', nori1: '#4f9e45', nori2: '#76bd58',
  navy: '#26345c', navyLine: '#93a8d6', led: '#35dcf0', white: '#ffffff',
  eye: '#231a2c', mouthIn: '#8c2436', wood: '#dca667', pc: '#dfe5ee', gray: '#aab4c8', gold: '#f5c04a', order: '#ffd23c', shy: '#ff4a66'
};
const D = Math.PI / 180, sin = d => Math.sin(d * D), cos = d => Math.cos(d * D);
const r4 = v => Array.isArray(v) ? v.map(r4) : typeof v === 'number' ? Math.round(v * 1e4) / 1e4 : v;
const add = (a, b) => a.map((v, i) => v + b[i]), mul = (a, s) => a.map(v => v * s);
const norm = a => mul(a, 1 / Math.hypot(...a));
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const rotVec = (v, rot) => { let [x, y, z] = v; [y, z] = [y * cos(rot[0]) - z * sin(rot[0]), y * sin(rot[0]) + z * cos(rot[0])]; [x, z] = [x * cos(rot[1]) + z * sin(rot[1]), -x * sin(rot[1]) + z * cos(rot[1])];[x, y] = [x * cos(rot[2]) - y * sin(rot[2]), x * sin(rot[2]) + y * cos(rot[2])]; return [x, y, z]; };
const arc = (cx, cy, r, a0, a1, n = 12) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + r * cos(a), cy + r * sin(a)]; });
const circle3 = (c, n, r, k = 20) => { n = norm(n); const u = norm(cross(Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], n)), v = cross(n, u); return Array.from({ length: k }, (_, i) => add(c, add(mul(u, r * cos(i * 360 / k)), mul(v, r * sin(i * 360 / k))))); };
const rotOf = n => { n = norm(n); return [-Math.asin(n[1]) / D, Math.atan2(n[0], n[2]) / D, 0]; }; // 板の +Z を n に向ける回転
// 線で書く文字（幅 -0.5〜0.5, 高さ -1〜1）
const P_ = [[-0.42, -1], [-0.42, 1], [0.15, 1], [0.45, 0.72], [0.45, 0.25], [0.15, -0.05], [-0.42, -0.05]], loop = (cy, rx, ry) => ({ closed: true, pts: Array.from({ length: 20 }, (_, i) => [rx * cos(i * 18), cy + ry * sin(i * 18)]) });
const GLYPH = {
  0: [loop(0, 0.45, 1)], 1: [{ pts: [[-0.3, 0.6], [0.05, 1], [0.05, -1]] }], 2: [{ pts: [[-0.42, 0.5], [-0.2, 0.95], [0.15, 0.97], [0.42, 0.55], [0.3, 0.05], [-0.42, -1], [0.45, -1]] }],
  3: [{ pts: [[-0.4, 0.75], [0, 1], [0.38, 0.6], [0.25, 0.12], [-0.08, 0.05]] }, { pts: [[-0.08, 0.05], [0.32, -0.1], [0.42, -0.6], [0, -1], [-0.42, -0.72]] }], 4: [{ pts: [[0.2, -1], [0.2, 1], [-0.45, -0.42], [0.48, -0.42]] }],
  5: [{ pts: [[0.42, 1], [-0.36, 1], [-0.36, 0.1], [0.1, 0.2], [0.42, -0.12], [0.42, -0.6], [0.08, -1], [-0.42, -0.86]] }], 6: [{ pts: [[0.3, 1], [-0.22, 0.45], [-0.42, -0.35], [-0.2, -0.95], [0.2, -0.95], [0.42, -0.45], [0.15, 0.02], [-0.3, -0.15]] }],
  7: [{ pts: [[-0.42, 1], [0.42, 1], [-0.1, -1]] }], 8: [loop(0.5, 0.36, 0.48), loop(-0.5, 0.42, 0.5)],
  S: [{ pts: [[0.42, 0.68], [0.1, 1], [-0.25, 0.9], [-0.42, 0.5], [-0.2, 0.1], [0.2, -0.1], [0.42, -0.5], [0.25, -0.9], [-0.1, -1], [-0.42, -0.68]] }], T: [{ pts: [[-0.48, 1], [0.48, 1]] }, { pts: [[0, 1], [0, -1]] }],
  A: [{ pts: [[-0.48, -1], [0, 1], [0.48, -1]] }, { pts: [[-0.27, -0.35], [0.27, -0.35]] }], R: [{ pts: P_ }, { pts: [[-0.02, -0.05], [0.45, -1]] }],
  I: [{ pts: [[0, 1], [0, -1]] }, { pts: [[-0.35, 1], [0.35, 1]] }, { pts: [[-0.35, -1], [0.35, -1]] }], '=': [{ pts: [[-0.45, 0.35], [0.45, 0.35]] }, { pts: [[-0.45, -0.35], [0.45, -0.35]] }], ' ': []
};
const text = (str, cx, cy, w, h, pitch, z = 0) => [...String(str)].flatMap((ch, i, a) => GLYPH[ch].map(l => ({ ...l, pts: l.pts.map(p => [cx + (i - (a.length - 1) / 2) * pitch + p[0] * w, cy + p[1] * h, z]) })));
const bounds = (pts, h, m = 0.02) => ({ min: [Math.min(...pts.map(p => p[0])) - m, Math.min(...pts.map(p => p[1])) - m, -h - m], max: [Math.max(...pts.map(p => p[0])) + m, Math.max(...pts.map(p => p[1])) + m, h + m] });
const plate = (pts, h, r = 0.004) => ({ op: 'shape', prims: [{ type: 'poly', pts, h, r }], ...bounds(pts, h), cell: 0.0075, smooth: 0 });
const disc = R => Array.from({ length: 32 }, (_, i) => [R * cos(i * 11.25), R * sin(i * 11.25)]);
const spark = (R, cx = 0, cy = 0) => Array.from({ length: 32 }, (_, i) => { const a = i * 11.25, k = Math.abs(((a % 90) - 45) / 45); return [cx + R * (0.33 + 0.67 * Math.pow(k, 1.9)) * cos(a), cy + R * (0.33 + 0.67 * Math.pow(k, 1.9)) * sin(a)]; }); // 生成AIでおなじみの ✦
let seed = 20261223; const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;

// ---- 8本の足 = 8ビット。ASCII の "I"（Intelligent Informatics の I） ----
const LETTER = 'I', BITS = LETTER.charCodeAt(0).toString(2).padStart(8, '0'); // "01001001"
// 並び順: ふっている手(MSB) → 前の足 → PCを持つ手 → 右横 → 後ろ → 左横(LSB)。θ は正面から見た角度
const LEGS = [
  { t: -75, kind: 'wave' }, { t: -31, kind: 'foot' }, { t: 31, kind: 'foot' }, { t: 75, kind: 'laptop' },
  { t: 91, kind: 'foot' }, { t: 150, kind: 'foot' }, { t: 210, kind: 'foot' }, { t: 269, kind: 'foot' }
].map((l, i) => ({ ...l, bit: +BITS[i] }));

const HEAD = { c: [0, 0.12, 0], r: [0.65, 0.57, 0.61] };
const steps = [], S = o => { steps.push(o); };
const LED = { glow: 0.9 }, GLOSS = { rough: 0.15, spec: 0.85 }, MATTE = { rough: 0.7, spec: 0.2 }, SOFT = { rough: 0.62, spec: 0.3 };

S({ op: 'scene', say: '背景・照明の準備', title: 'okutetto', caption: { name: 'おくてっと', sub: '大阪公立大学工業高等専門学校 知能情報コース' }, bg: 'slate_blue', matcap: 'porcelain', rough: 0.42,
  light: { x: -0.42, y: 0.72, rim: 0.15, amb: 0.35, spec: 1, sharp: 1.2 }, cam: { yaw: 0, pitch: 0.17, dist: 3.95, target: [0, -0.005, 0] } });

// ---- からだ（頭＋足6本＋手2本を1つの粘土でつなぐ） ----
const chains = LEGS.map(l => {
  if (l.kind === 'foot') { const R = (r, y, w) => [r * sin(l.t), y, r * cos(l.t), w]; l.boot = [0.575 * sin(l.t), -0.775, 0.575 * cos(l.t)]; return { type: 'chain', pts: [R(0.22, -0.40, 0.17), R(0.44, -0.60, 0.135), R(0.565, -0.74, 0.105)], k: 0.10 }; }
  if (l.kind === 'wave') { l.boot = [-0.93, 0.27, 0.19]; return { type: 'chain', pts: [[-0.40, -0.24, 0.10, 0.15], [-0.68, -0.27, 0.15, 0.115], [-0.87, -0.07, 0.18, 0.098], [-0.92, 0.17, 0.19, 0.09]], k: 0.09 }; }
  l.boot = [0.88, -0.17, 0.33]; return { type: 'chain', pts: [[0.40, -0.26, 0.12, 0.15], [0.64, -0.37, 0.22, 0.115], [0.83, -0.31, 0.31, 0.10], [0.87, -0.23, 0.33, 0.092]], k: 0.09 };
});
S({ op: 'shape', name: 'からだ', say: '粘土のかたまりから、頭と8本の足を作る', color: COL.body, mat: SOFT, cell: 0.0205, smooth: 3,
  min: [-1.12, -0.95, -0.78], max: [1.12, 0.74, 0.78],
  prims: [{ type: 'ellipsoid', center: HEAD.c, radius: HEAD.r }, { type: 'round_cone', a: [0, -0.12, 0], b: [0, -0.44, 0], r1: 0.46, r2: 0.34, k: 0.16 }, ...chains] });
// ブラシで仕上げ
S({ op: 'stroke', on: 'からだ', say: '「盛る」でほっぺをふっくら', brush: 'inflate', mode: 'add', power: 0.5, size: 0.24, symX: true, from: [0, 0, 3], at: [0, 0, 0], pts: [[0.37, -0.06], [0.33, -0.08]] });
S({ op: 'stroke', on: 'からだ', say: '「平滑」で首まわりをなじませる', brush: 'smooth', power: 0.8, size: 0.3, symX: true, from: [0, -0.3, 3], at: [0, -0.3, 0], pts: [[0.1, 0], [0.3, 0.02]], repeat: 2 });
S({ op: 'gradient', on: 'からだ', say: '足先へ向けて色を濃く', y0: -0.15, y1: -0.80, color: COL.bodyLow, amount: 0.75 });
S({ op: 'stroke', on: 'からだ', say: '「着色」でほっぺを桜色に', brush: 'paint', power: 0.9, size: 0.15, symX: true, color: COL.blush, from: [0, 0, 3], at: [0, 0, 0], pts: [[0.40, -0.06]], repeat: 4 });

// ---- くつ（ビットのランプ） ----
const digit0 = s => [{ closed: true, pts: Array.from({ length: 24 }, (_, i) => [0.036 * s * cos(i * 15), 0.056 * s * sin(i * 15)]) }];
const digit1 = s => [{ pts: [[-0.024 * s, 0.032 * s], [0.004 * s, 0.056 * s], [0.004 * s, -0.056 * s]] }, { pts: [[-0.026 * s, -0.056 * s], [0.034 * s, -0.056 * s]] }];
LEGS.forEach((l, i) => {
  const on = l.bit === 1, foot = l.kind === 'foot', b = l.boot, name = `ビット${7 - i}のくつ（${l.bit}）`;
  const ft = Math.abs(l.t) < 40 ? l.t * 0.3 : l.t; // 前の足の数字は正面寄りに
  const out = foot ? [sin(ft), 0.30, cos(ft)] : l.kind === 'wave' ? [0.16, 0.10, 1] : [-0.14, 0.02, 1];
  const R = foot ? 0.158 : l.kind === 'wave' ? 0.142 : 0.128;
  S({ op: 'shape', name, say: `${7 - i}ビット目のくつ → ${l.bit}（${on ? '点灯' : '消灯'}）`, color: on ? COL.led : COL.navy, parent: 'からだ', mat: on ? { ...GLOSS, glow: 0.5 } : GLOSS, cell: 0.0165, smooth: 2,
    min: b.map(v => v - R - 0.04), max: b.map(v => v + R + 0.04),
    prims: [{ type: 'ellipsoid', center: b, radius: [R, R * 0.97, R] }, ...(foot ? [{ type: 'plane', n: [0, -1, 0], h: 0.92, op: 'and', k: 0.03 }] : [])] });
  const e = add(b, mul(norm(out), 1.2));
  S({ op: 'lineOn', name: name + 'の数字', on: name, from: e, at: b, lines: l.bit ? digit1(1.22) : digit0(1.22), r: 0.0135, lift: 0.35, segs: 8, color: on ? COL.navy : COL.navyLine, parent: name, mat: on ? GLOSS : { glow: 0.35 } });
  // 足首のリング（ソケット）
  const last = chains[i].pts, p = last[last.length - 1], q = last[last.length - 2], dir = norm([p[0] - q[0], p[1] - q[1], p[2] - q[2]]);
  const cc = add(b, mul(dir, -R * 0.84));
  S({ op: 'tube', name: 'コネクタの輪', closed: true, pts: circle3(cc, dir, foot ? 0.124 : l.kind === 'wave' ? 0.106 : 0.116), r: 0.024, segs: 10, color: COL.mayo, parent: 'からだ', mat: SOFT });
  // 読む順番のタグ（1▶ 2▶ … 8）: 矢印の先が次に読むビット
  const o = norm(out), k = o[0] * dir[0] + o[1] * dir[1] + o[2] * dir[2], u = norm(add(o, mul(dir, -k))), n = norm(add(u, mul(o, 1.6)));
  const tp = add(add(cc, mul(u, (foot ? 0.124 : 0.106) + 0.022)), mul(dir, foot ? -0.012 : -0.036)), end = i === 7;
  S({ ...plate(end ? [[-0.075, 0.052], [0.075, 0.052], [0.075, -0.052], [-0.075, -0.052]] : [[-0.088, 0.052], [0.05, 0.052], [0.108, 0], [0.05, -0.052], [-0.088, -0.052]], 0.013), name: 'よむ順番タグ', say: `よむ順番タグ ${i + 1}${end ? '（おわり）' : ' → 次へ'}`, rot: rotOf(n), move: tp, color: COL.order, parent: 'からだ', mat: { rough: 0.4, spec: 0.4, glow: 0.26 } });
  S({ op: 'lines', name: '順番タグの数字', lines: text(i + 1, end ? 0 : -0.012, 0, 0.050, 0.035, 0, 0.013), r: 0.0082, smooth: 1, segs: 8, rot: rotOf(n), move: tp, color: COL.navy, parent: 'よむ順番タグ', mat: MATTE });
});
// ふっている手: クラウド（雲）のわたあめ
const F = [-0.955, 0.665, 0.19], puff = (x, y, z, r) => ({ type: 'ellipsoid', center: [F[0] + x, F[1] + y, F[2] + z], radius: [r, r * 0.94, r * 0.86], k: 0.028 });
S({ op: 'tube', name: 'わりばし', say: '右手にクラウドのわたあめ', pts: [[-0.94, 0.35, 0.19], [F[0], F[1], F[2]]], r: 0.0165, smooth: 0, color: COL.wood, parent: 'ビット7のくつ（0）', mat: MATTE });
S({ op: 'shape', name: 'クラウドのわたあめ', prims: [puff(-0.015, 0.045, 0, 0.128), puff(-0.135, -0.018, 0.004, 0.088), puff(0.125, 0.0, -0.004, 0.102), puff(0.060, -0.030, 0.030, 0.088), puff(-0.065, -0.034, 0.024, 0.084), puff(0.01, -0.02, -0.045, 0.092), { type: 'plane', n: [0, -1, 0], h: -(F[1] - 0.092), op: 'and', k: 0.045 }],
  min: add(F, [-0.27, -0.14, -0.18]), max: add(F, [0.27, 0.22, 0.18]), cell: 0.0125, smooth: 2, color: '#f6faff', parent: 'わりばし', mat: MATTE });
[1, -1].forEach(d => [[-0.018, 0.024, 0.062], [0.082, 0.062, 0.030]].forEach(([x, y, r]) => S({ ...plate(spark(r), 0.014, 0.003), name: '雲の ✦', say: '雲に生成AIの ✦', stick: { on: 'クラウドのわたあめ', from: [F[0] + x * d, F[1] + y, F[2] + d], at: [F[0] + x * d, F[1] + y, F[2]], n: [0, 0, d], lift: 0.002 }, color: COL.order, parent: 'クラウドのわたあめ', mat: { rough: 0.4, spec: 0.4, glow: 0.28 } })));

// 右腕: きゅうばん ＋ スマートウォッチ（IoT）
[[-0.665, -0.262, 0.147, 0.036], [-0.755, -0.200, 0.163, 0.032], [-0.825, -0.125, 0.174, 0.027]].forEach(([x, y, z, r]) => S({ op: 'scatterOn', name: 'きゅうばん', say: '右腕にきゅうばん', on: 'からだ', center: [x, y, z], color: COL.pale, parent: 'からだ', mat: SOFT, items: [{ dir: [0.35, 0.2, 1], ball: [r, r * 0.42, r], level: 2 }] }));
const W = [-0.8845, -0.002, 0.183], wd = norm([-0.05, 0.24, 0.01]), wn = [0.12, 0.02, 1], wp = add(W, mul(norm(wn), 0.106));
[-0.013, 0.013].forEach(o => S({ op: 'tube', name: 'スマートウォッチ', say: '右腕にスマートウォッチ（IoT）', closed: true, pts: circle3(add(W, mul(wd, o)), wd, 0.099), r: 0.017, segs: 10, color: COL.white, parent: 'からだ', mat: SOFT }));
S({ ...plate([[-0.064, 0.052], [0.064, 0.052], [0.064, -0.052], [-0.064, -0.052]], 0.019, 0.012), name: 'スマートウォッチ', rot: rotOf(wn), move: wp, color: COL.white });
S({ ...plate([[-0.050, 0.039], [0.050, 0.039], [0.050, -0.039], [-0.050, -0.039]], 0.010), name: '時計の画面', rot: rotOf(wn), move: add(wp, mul(norm(wn), 0.0125)), color: '#17213f', parent: 'スマートウォッチ', mat: { rough: 0.2, spec: 0.4 } });
S({ op: 'lines', name: '時計の波形', lines: [{ pts: [[-0.04, -0.002], [-0.02, -0.002], [-0.010, 0.024], [0.004, -0.024], [0.014, 0.008], [0.020, -0.002], [0.04, -0.002]] }], r: 0.0052, segs: 8, smooth: 1, rot: rotOf(wn), move: add(wp, mul(norm(wn), 0.0235)), color: COL.led, parent: '時計の画面', mat: { glow: 1 } });

// ---- 顔 ----
const front = (x, y, o = 0) => { const a = x / HEAD.r[0], b = (y - HEAD.c[1]) / HEAD.r[1]; return [x, y, HEAD.r[2] * Math.sqrt(1 - a * a - b * b) + o]; };
const EX = 0.240, EY = 0.118, ez = front(EX, EY), eyeRot = [-3, Math.atan2(EX / HEAD.r[0] ** 2, ez[2] / HEAD.r[2] ** 2) / D, 0];
S({ op: 'ball', name: '目', say: 'つぶらな目', level: 4, scale: [0.090, 0.124, 0.046], rot: eyeRot, move: add(ez, [0, 0, -0.008]), mirrorX: true, color: COL.eye, parent: 'からだ', mat: { rough: 0.05, spec: 0.8 } });
[-1, 1].forEach(s => S({ op: 'scatterOn', name: '目のドットハイライト', on: '目', center: [EX * s, EY, ez[2] - 0.02], color: COL.white, parent: '目', mat: { glow: 1 },
  items: [{ dir: [-0.40 + 0.33 * s, 0.62, 1], box: [0.027, 0.006, 0.027], lift: 0.001 }, { dir: [0.36 + 0.33 * s, -0.52, 1], box: [0.014, 0.005, 0.014], lift: 0.001 }] }));
S({ op: 'lineOn', name: 'ひとみの光', say: 'AIの目: ひとみの奥が光る', on: '目', from: [0, 0, 3], at: [0, 0, 0], r: 0.0068, lift: 0.3, res: 0.008, segs: 8, color: COL.led, parent: '目', mat: { glow: 0.85 }, lines: [-1, 1].map(s => ({ pts: arc(0, 0, 1, 196, 344, 18).map(p => [EX * s + p[0] * 0.070, EY + p[1] * 0.103]) })) });
// 画像認識AIの枠（⌜⌝⌞⌟）
const bx = [EX - 0.128, EX + 0.124], by = [EY - 0.150, EY + 0.140], L = 0.052;
S({ op: 'lineOn', name: '画像認識の枠', say: '画像認識AIの枠', on: 'からだ', from: [0, 0, 3], at: [0, 0, 0], r: 0.0085, lift: 0.5, res: 0.01, segs: 8, smooth: 1, color: COL.led, parent: 'からだ', mat: { glow: 0.9 },
  lines: [[0, 1], [1, 1], [0, 0], [1, 0]].map(([x, y]) => ({ pts: [[bx[x] + (x ? -L : L), by[y]], [bx[x], by[y]], [bx[x], by[y] + (y ? -L : L)]] })) });
S({ op: 'lineOn', name: '照れの ///', say: '照れの /// （プログラムのコメント記号）', on: 'からだ', from: [0, 0, 3], at: [0, 0, 0], r: 0.0095, lift: 0.3, segs: 8, color: COL.shy, parent: 'からだ', mat: SOFT, lines: [-1, 1].flatMap(s => [-1, 0, 1].map(k => ({ pts: [[0.398 * s + k * 0.040 - 0.012, -0.122], [0.398 * s + k * 0.040 + 0.012, -0.066]] }))) });
// 音声AIのヘッドセット
[-1, 1].forEach(s => {
  const c = [0.668 * s, 0.135, -0.03], rot = [0, 90 * s, 0], o = x => add(c, [x * s, 0, 0]);
  S({ ...plate(disc(0.108), 0.040, 0.018), name: 'ヘッドセット', say: '音声AIのヘッドセット', rot, move: c, color: COL.navy, parent: 'からだ', mat: GLOSS });
  S({ op: 'tube', name: 'ヘッドセットの光', closed: true, pts: circle3(o(0.040), [1, 0, 0], 0.076, 24), r: 0.0085, segs: 8, color: COL.led, parent: 'ヘッドセット', mat: LED });
  S({ ...plate(spark(0.056), 0.012, 0.003), name: 'AIのきらめき', say: '生成AIの ✦', rot, move: o(0.040), color: COL.order, parent: 'ヘッドセット', mat: { glow: 0.6 } });
});
S({ op: 'strapOn', name: 'マイク', say: '小さな声も拾うマイク', on: 'からだ', guide: [[-0.69, 0.07, 0.02], [-0.66, 0.0, 0.14], [-0.52, -0.095, 0.31], [-0.37, -0.165, 0.42], [-0.215, -0.175, 0.50]], width: 0.0115, thick: 0.0115, lift: 0.024, free: 1, freeEnd: 0, segs: 10, color: COL.navy, tip: { r: [0.036, 0.030, 0.030], color: COL.gray }, parent: 'ヘッドセット', mat: GLOSS });
// 胸のAIチップ
const chip = { on: 'からだ', from: [0, -0.285, 3], at: [0, -0.285, 0], n: [0, -0.20, 1] }, CK = 1.18, pins = [];
for (let k = -1.5; k <= 1.5; k++) pins.push([k * 0.036, 0.096, 0.0085, 0.017], [k * 0.036, -0.096, 0.0085, 0.017], [0.096, k * 0.036, 0.017, 0.0085], [-0.096, k * 0.036, 0.017, 0.0085]);
S({ op: 'shape', name: 'AIチップの足', say: '胸にAIチップ', prims: pins.map(p => ({ type: 'box', center: [p[0], p[1], 0], size: [p[2], p[3], 0.008], r: 0.002, k: 0.001 })), min: [-0.13, -0.13, -0.02], max: [0.13, 0.13, 0.02], cell: 0.0068, smooth: 0, scale: CK, stick: { ...chip, lift: 0.036 }, color: COL.order, parent: 'からだ', mat: { rough: 0.3, spec: 0.6 } });
S({ ...plate([[-0.088, 0.088], [0.088, 0.088], [0.088, -0.088], [-0.088, -0.088]], 0.024, 0.008), name: 'AIチップ', scale: CK, stick: { ...chip, lift: 0.036 }, color: COL.navy, parent: 'からだ', mat: GLOSS });
// チップの表面にニューラルネットワークの図（2-3-2 の3層。金色は信号が通っている道）
const net = [[[-0.058, 0.032], [-0.058, -0.032]], [[0, 0.056], [0, 0], [0, -0.056]], [[0.058, 0.032], [0.058, -0.032]]], hot = [[-0.058, -0.032], [0, 0.0], [0.058, 0.032]], isHot = p => hot.some(h => h[0] === p[0] && h[1] === p[1]);
const wires = [0, 1].flatMap(l => net[l].flatMap(a => net[l + 1].map(b => ({ pts: [a, b], hot: isHot(a) && isHot(b) })))), onChip = z => ({ scale: CK, stick: { ...chip, lift: z } });
S({ op: 'lines', name: 'チップのニューラルネット', say: 'チップの上にニューラルネットワーク', lines: wires.filter(w => !w.hot).map(w => ({ pts: w.pts })), r: 0.0042, smooth: 0, segs: 8, ...onChip(0.065), color: COL.led, parent: 'AIチップ', mat: { glow: 0.85 } });
S({ op: 'lines', name: 'チップの信号', lines: [{ pts: hot.map(p => [p[0], p[1], 0.002]) }], r: 0.0070, smooth: 0, segs: 8, ...onChip(0.066), color: COL.order, parent: 'AIチップ', mat: { glow: 0.85 } });
net.flat().forEach(p => S({ op: 'shape', name: isHot(p) ? 'チップの信号' : 'チップのニューラルネット', prims: [{ type: 'ellipsoid', center: [p[0], p[1], 0], radius: [0.0165, 0.0165, 0.011] }], min: [p[0] - 0.026, p[1] - 0.026, -0.02], max: [p[0] + 0.026, p[1] + 0.026, 0.02], cell: 0.0048, smooth: 0, ...onChip(0.067), color: isHot(p) ? COL.order : COL.led }));
S({ op: 'lineOn', name: 'こまりまゆ', say: 'おくて（恥ずかしがり屋）なこまりまゆ', on: 'からだ', from: [0, 0, 3], at: [0, 0, 0], r: 0.0155, lift: 0.3, lines: [-1, 1].map(s => ({ pts: [[0.325 * s, 0.284], [0.262 * s, 0.316], [0.190 * s, 0.332]] })), color: COL.sauce, parent: 'からだ', mat: SOFT });
S({ op: 'tube', name: 'くち', say: 'タコのとんがり口（よく見ると 0 の形）', closed: true, pts: circle3(add(front(0, -0.062), [0, 0, 0.022]), [0, -0.12, 1], 0.047), r: 0.030, segs: 14, color: '#ff9b86', parent: 'からだ', mat: SOFT });
S({ op: 'ball', name: 'くちの中', level: 3, scale: [0.044, 0.044, 0.02], move: add(front(0, -0.062), [0, 0, 0.012]), color: COL.mouthIn, parent: 'くち', mat: MATTE });

// ---- たこ焼きソース＋マヨネーズのニューラルネット ----
S({ op: 'shape', name: 'ソース', say: 'たこ焼きソースをとろり', color: COL.sauce, parent: 'からだ', mat: { rough: 0.22, spec: 0.62 }, cell: 0.0185, smooth: 7, min: [-0.74, 0.12, -0.72], max: [0.74, 0.78, 0.72],
  prims: [{ type: 'drip_cap', center: HEAD.c, radius: HEAD.r, thick: 0.034, y0: 0.425, edgeK: 0.055, drips: [[0, 0.035, 13], [-47, 0.05, 11], [44, 0.075, 12], [72, 0.17, 10], [104, 0.08, 13], [138, 0.17, 11], [172, 0.07, 14], [-150, 0.15, 11], [-116, 0.07, 13], [-78, 0.18, 10]] }] });
const dirOf = (t, e) => [cos(e) * sin(t), sin(e), cos(e) * cos(t)];
const IN = LEGS.map((l, i) => ({ t: -67.5 + i * 45, e: 34, bit: l.bit })), HID = Array.from({ length: 5 }, (_, j) => ({ t: j * 72, e: 60 }));
const edges = [];
IN.forEach(a => HID.forEach(b => { const d = Math.abs(((a.t - b.t + 540) % 360) - 180); if (d < 62) edges.push([dirOf(a.t, a.e), dirOf(b.t, b.e)]); }));
HID.forEach(b => edges.push([dirOf(b.t, b.e), dirOf(b.t, 86)]));
S({ op: 'wrapOn', name: 'マヨネーズの線', say: 'マヨネーズでニューラルネットワークを描く', on: 'ソース', center: HEAD.c, lines: edges, r: 0.0125, lift: 0.4, div: 12, segs: 8, color: COL.mayo, parent: 'ソース', mat: SOFT });
const nodeItem = (n, r) => ({ dir: dirOf(n.t, n.e), ball: [r, r * 0.62, r], level: 3, lift: 0.004 });
S({ op: 'scatterOn', name: 'ニューロン（マヨ玉）', on: 'ソース', center: HEAD.c, color: COL.mayo, parent: 'ソース', mat: SOFT, items: [...IN.filter(n => !n.bit).map(n => nodeItem(n, 0.044)), ...HID.map(n => nodeItem(n, 0.047))] });
S({ op: 'scatterOn', name: 'ニューロン（発火中）', say: '点灯しているくつと同じ番号の入力ニューロンが発火', on: 'ソース', center: HEAD.c, color: COL.led, parent: 'ソース', mat: LED, items: IN.filter(n => n.bit).map(n => nodeItem(n, 0.048)) });
// 青のり（ピクセル）: ノードと線を避けて散らす
const flakes = []; let guard = 0;
const segDist = d => Math.min(...edges.map(([a, b]) => { let m = 9; for (let k = 0; k <= 10; k++) { const p = norm(add(mul(a, 1 - k / 10), mul(b, k / 10))); m = Math.min(m, Math.hypot(p[0] - d[0], p[1] - d[1], p[2] - d[2])); } return m; }));
while (flakes.length < 40 && guard++ < 6000) {
  const d = dirOf(rnd() * 360, 31 + Math.pow(rnd(), 1.3) * 50);
  if (segDist(d) < 0.085 || flakes.some(f => Math.hypot(f.dir[0] - d[0], f.dir[1] - d[1], f.dir[2] - d[2]) < 0.10)) continue;
  const w = 0.013 + rnd() * 0.009; flakes.push({ dir: d, box: [w, 0.007, w], spin: rnd() * 90, color: rnd() < 0.55 ? COL.nori1 : COL.nori2, lift: 0.003 });
}
S({ op: 'scatterOn', name: '青のり（ピクセル）', say: '青のりは四角いピクセルで', on: 'ソース', center: HEAD.c, items: flakes, parent: 'ソース', mat: MATTE });

// ---- つまようじアンテナ ----
const base = [0, 0.66, 0], tip = [0.0, 0.93, 0];
S({ op: 'tube', name: 'つまようじ', say: 'つまようじをアンテナに', pts: [base, tip], r: [0.021, 0.021, 0.018], smooth: 0, color: COL.wood, parent: 'ソース', mat: MATTE });
S({ op: 'ball', name: 'アンテナ', level: 3, scale: 0.052, move: tip, color: COL.led, parent: 'つまようじ', mat: LED });
S({ op: 'tube', name: 'Wi-Fiの電波', pts: [tip, add(tip, [0, 0.24, 0])], r: 0.008, smooth: 0, color: COL.led, parent: 'アンテナ', mat: LED });
[0.115, 0.185, 0.255].forEach(r => S({ op: 'tube', name: 'Wi-Fiの電波', say: 'Wi-Fi の電波', pts: arc(tip[0], tip[1], r, 46, 134, 16).map(p => [p[0], p[1], 0]), r: 0.019, smooth: 0, color: COL.led, parent: 'アンテナ', mat: LED }));

// ---- ノートPC ----
const LP = { m: [0.94, -0.030, 0.35], ry: 14, tilt: -16, k: 1.2 }, K_ = LP.k;
const lpos = v => add(LP.m, rotVec(v, [0, LP.ry, 0]));
const lidC = [0, 0.010 + 0.142 * K_ * cos(LP.tilt), -0.128 * K_ + 0.142 * K_ * sin(LP.tilt)], lidRot = [LP.tilt, LP.ry, 0], lidN = rotVec([0, 0, 1], lidRot), lidUp = rotVec([0, 1, 0], lidRot);
const slab = (name, h, rot, move, color, mat, extra = {}) => S({ op: 'shape', name, prims: [{ type: 'box', center: [0, 0, 0], size: h, r: 0.004 }], min: h.map(v => -v - 0.02), max: h.map(v => v + 0.02), cell: 0.0095, smooth: 0, rot, move, color, mat, ...extra });
slab('ノートPC', [0.205 * K_, 0.012, 0.135 * K_], [0, LP.ry, 0], LP.m, COL.pc, { rough: 0.35, spec: 0.5, metal: 0.1 }, { say: 'ノートPCを持たせる', parent: 'からだ' });
slab('ノートPC', [0.205 * K_, 0.140 * K_, 0.012], lidRot, lpos(lidC), COL.pc, null);
slab('PCの画面', [0.185 * K_, 0.120 * K_, 0.010], lidRot, add(lpos(lidC), mul(lidN, 0.0085)), '#17213f', { rough: 0.2, spec: 0.4 }, { parent: 'ノートPC' });
const scr = add(lpos(lidC), mul(lidN, 0.0195)), onScr = { rot: lidRot, move: scr, segs: 8, parent: 'PCの画面', mat: { glow: 1 } };
S({ op: 'lines', name: '画面のコード', say: '画面: </> と、AIによるビットの答え合わせ', ...onScr, r: 0.0066, color: COL.led, lines: [{ pts: [[-0.150, 0.112], [-0.178, 0.090], [-0.150, 0.068]] }, { pts: [[-0.108, 0.114], [-0.130, 0.066]] }, { pts: [[-0.088, 0.112], [-0.060, 0.090], [-0.088, 0.068]] }] });
S({ op: 'lines', name: '画面のカーソル', ...onScr, r: 0.0055, color: COL.shy, lines: [{ pts: [[-0.02, 0.101], [0.10, 0.101]] }, { pts: [[-0.02, 0.078], [0.05, 0.078]] }, { pts: [[0.08, 0.078], [0.16, 0.078]] }] });
S({ op: 'lines', name: '画面のビット列', ...onScr, r: 0.0064, color: COL.white, lines: text(BITS, 0, 0.012, 0.030, 0.031, 0.047) });
S({ ...plate(spark(0.050), 0.006, 0.002), name: '画面のAIマーク', ...onScr, move: add(scr, mul(lidN, 0.001)), color: COL.order, lines: undefined });
steps[steps.length - 1].move = add(steps[steps.length - 1].move, rotVec([-0.118, -0.078, 0], lidRot));
S({ op: 'lines', name: '画面のコード', rot: lidRot, move: scr, segs: 8, r: 0.0092, color: COL.led, lines: [...text('=', -0.018, -0.078, 0.052, 0.036, 0), ...text(LETTER, 0.075, -0.078, 0.062, 0.040, 0)] });
const keys = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 9; c++) keys.push({ type: 'box', center: [(-0.156 + c * 0.039) * K_, 0, (-0.075 + r * 0.038) * K_], size: [0.0155, 0.006, 0.0145], r: 0.002, k: 0.001 });
S({ op: 'shape', name: 'キーボード', prims: keys, min: [-0.225, -0.018, -0.125], max: [0.225, 0.018, 0.03], cell: 0.0075, smooth: 0, rot: [0, LP.ry, 0], move: lpos([0, 0.0135, 0]), color: COL.navy, parent: 'ノートPC', mat: MATTE });
const back = add(lpos(lidC), mul(lidN, -0.012));
S({ op: 'lineOn', name: 'PCのロゴ（I）', say: '天板のロゴは知能情報の I', on: 'ノートPC', from: add(back, mul(lidN, -0.6)), at: back, up: lidUp, r: 0.0105, lift: 0.3, segs: 8, color: COL.led, parent: 'ノートPC', mat: LED, lines: [{ pts: [[-0.03, 0.048], [0.03, 0.048]] }, { pts: [[0, 0.048], [0, -0.048]] }, { pts: [[-0.03, -0.048], [0.03, -0.048]] }] });

// ---- 背中の GPU リュック ----
const G = [0, 0.0, -0.665];
S({ op: 'shape', name: 'GPUリュック', say: '背中には GPU のリュック', color: COL.navy, parent: 'からだ', mat: { rough: 0.35, spec: 0.5 }, cell: 0.0165, smooth: 1, min: [-0.36, -0.27, -0.80], max: [0.36, 0.27, -0.46],
  prims: [{ type: 'box', center: G, size: [0.255, 0.165, 0.055], r: 0.035 }, { type: 'box', center: [0, 0.185, G[2] + 0.02], size: [0.07, 0.02, 0.03], r: 0.016, k: 0.03 }, { type: 'box', center: [0, -0.01, -0.585], size: [0.215, 0.130, 0.05], r: 0.03, k: 0.03 }] });
const gz = G[2] - 0.09;
[-0.135, 0.135].forEach(x => {
  S({ op: 'tube', name: 'ファンの枠', closed: true, pts: circle3([x, -0.015, gz], [0, 0, 1], 0.108, 28), r: 0.0145, segs: 10, color: COL.gray, parent: 'GPUリュック', mat: { rough: 0.3, spec: 0.6, metal: 0.3 } });
  S({ op: 'ball', name: 'ファン', level: 3, scale: [0.031, 0.031, 0.018], move: [x, -0.015, gz], color: COL.gray, parent: 'GPUリュック', mat: { rough: 0.3, spec: 0.5 } });
  for (let k = 0; k < 7; k++) S({ op: 'tube', name: 'ファン', pts: [0, 1, 2, 3].map(j => { const a = k * 360 / 7 + j * 14, r = 0.026 + j * 0.022; return [x + r * cos(a), -0.015 + r * sin(a), gz + 0.004]; }), r: [0.008, 0.013, 0.016, 0.013], segs: 8, color: COL.gray });
});
S({ op: 'lineOn', name: 'リュックのLED', on: 'GPUリュック', from: [0, 0, -3], at: [0, 0, 0], r: 0.0095, lift: 0.3, lines: [{ pts: [[-0.225, -0.163], [0.225, -0.163]] }], color: COL.led, parent: 'GPUリュック', mat: LED });
const gl = (cx, L) => L.map(l => ({ ...l, pts: l.pts.map(p => [cx + p[0] * 0.040, 0.142 + p[1] * 0.024]) }));
S({ op: 'lineOn', name: 'GPUの文字', on: 'GPUリュック', from: [0, 0, -3], at: [0, 0, 0], r: 0.0066, lift: 0.3, res: 0.006, segs: 8, color: COL.white, parent: 'GPUリュック', mat: { glow: 0.8 }, lines: [
  ...gl(-0.095, [{ pts: [[0.42, 0.7], [0.1, 1], [-0.3, 0.85], [-0.5, 0], [-0.3, -0.85], [0.1, -1], [0.45, -0.75], [0.45, -0.05], [0.08, -0.05]] }]),
  ...gl(0, [{ pts: [[-0.42, -1], [-0.42, 1], [0.15, 1], [0.45, 0.72], [0.45, 0.25], [0.15, -0.05], [-0.42, -0.05]] }]),
  ...gl(0.095, [{ pts: [[-0.45, 1], [-0.45, -0.55], [-0.15, -1], [0.15, -1], [0.45, -0.55], [0.45, 1]] }])] });
// 肩ひも: GPUの中から出て、わきの上 → 腕の前 → わきの下 を通り、GPUの下へ戻る1本のベルト
[{ s: -1, c: [0.56, -0.255, 0.128], r: 0.135, on: 'ふっている右腕' }, { s: 1, c: [0.56, -0.333, 0.187], r: 0.135, on: 'PCを持つ左腕' }].forEach(({ s, c, r, on }) => S({ op: 'strapOn', name: 'リュックの肩ひも', say: `肩ひもを${on}にかける（途切れない1本）`, on: 'からだ',
  guide: [[0.19, 0.085, -0.665], [0.30, 0.085, -0.60], [0.43, 0.075, -0.45], [0.55, 0.035, -0.29], [0.61, -0.03, -0.10], [0.605, c[1] + r + 0.06, c[2] - 0.06], [c[0] + 0.01, c[1] + r * 0.85, c[2] + r * 0.75], [c[0] - 0.01, c[1], c[2] + r + 0.02], [c[0] - 0.01, c[1] - r * 0.8, c[2] + r * 0.75], [c[0] - 0.01, c[1] - r - 0.02, c[2] - 0.03], [0.52, -0.37, -0.12], [0.45, -0.24, -0.33], [0.30, -0.135, -0.545], [0.19, -0.12, -0.665]].map(p => [p[0] * s, p[1], p[2]]),
  width: 0.034, thick: 0.013, lift: 0.010, bridge: 0.032, iter: 34, free: 1, core: [[0, -0.05, 0], [c[0] * s, c[1], c[2]]], color: COL.navy, buckles: [{ u: 0.47, size: [0.046, 0.024, 0.021], color: COL.order }], parent: 'GPUリュック', mat: { rough: 0.5, spec: 0.3 } }));
// 南京錠のキーホルダー（情報セキュリティ）
const K = [-0.335, -0.205, -0.70];
S({ op: 'shape', name: '南京錠', say: 'リュックに南京錠（情報セキュリティ）', prims: [{ type: 'box', center: K, size: [0.036, 0.030, 0.016], r: 0.012 }], min: add(K, [-0.07, -0.065, -0.05]), max: add(K, [0.07, 0.065, 0.05]), cell: 0.0085, smooth: 1, color: COL.gold, parent: 'GPUリュック', mat: { rough: 0.25, spec: 0.6, metal: 0.3 } });
S({ op: 'tube', name: '南京錠', pts: [[-0.026, 0.030], [-0.026, 0.062], ...arc(0, 0.062, 0.026, 180, 0, 8), [0.026, 0.030]].map(p => add(K, [p[0], p[1], 0])), r: 0.0088, smooth: 1, color: COL.gray });
S({ op: 'tube', name: '南京錠', pts: [add(K, [0.012, 0.085, 0]), [-0.27, -0.10, -0.68]], r: 0.0075, color: COL.gray });
S({ op: 'ball', name: '南京錠のかぎ穴', level: 2, scale: [0.010, 0.013, 0.006], move: add(K, [0, 0.002, -0.028]), color: COL.eye, parent: '南京錠', mat: MATTE });

S({ op: 'bake', say: 'すき間に柔らかい影を焼き込む' });
S({ op: 'showcase', say: '作品ビューで完成！', on: true });

const recipe = { type: 'konekoro-recipe', version: 1, name: 'おくてっと', main: 'からだ', note: `8本足のくつは ASCII 文字 "${LETTER}" = ${BITS}`, steps: steps.map(s => JSON.parse(JSON.stringify(s, (k, v) => typeof v === 'number' ? r4(v) : v))) };
const out = path.join(__dirname, '..', 'recipe', 'okutetto_recipe.json');
fs.writeFileSync(out, JSON.stringify(recipe, null, 1).replace(/\[\s+([-\d.,\s]+?)\s+\]/g, (m, a) => '[' + a.replace(/\s+/g, ' ') + ']'));
console.log(`${out}: ${steps.length} 手順, "${LETTER}"=${BITS}, ${Math.round(fs.statSync(out).size / 1024)}KB, 青のり${flakes.length}`);
