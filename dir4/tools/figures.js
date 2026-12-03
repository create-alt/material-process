// GA の記録 (data/ga_<name>.jsonl) から README 用の図 (SVG) を作る:  node figures.js [name]
const fs = require("fs");
const path = require("path");
const { figure, save, SERIES } = require("./charts.js");
const { designSvg, C, DX } = require("./shapes.js");
const name = process.argv[2] || "spin";
const DATA = path.join(__dirname, "..", "data"), FIG = path.join(__dirname, "..", "fig");
fs.mkdirSync(FIG, { recursive: true });
const log = fs.readFileSync(path.join(DATA, `ga_${name}.jsonl`), "utf8").trim().split("\n").filter(Boolean).map((l) => JSON.parse(l));
const conf = log.find((l) => l.type === "config");
const gens = log.filter((l) => l.type === "gen");
const [BLUE, ORANGE, AQUA] = SERIES;
const INK = "#191919", INK2 = "#666666";
const FONT = `-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Hiragino Kaku Gothic ProN', 'Noto Sans CJK JP', 'Yu Gothic', Meiryo, sans-serif`;
const out = (file, svg) => { save(path.join(FIG, file), svg); console.log("wrote", file); };
const wrap = (W, H, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="${FONT}">\n<rect width="${W}" height="${H}" fill="#ffffff"/>\n${body}\n</svg>\n`;
const text = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.size || 11.5}" fill="${o.fill || INK}" text-anchor="${o.anchor || "middle"}" ${o.bold ? 'font-weight="600"' : ""}>${String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;")}</text>`;
const R = conf.cfg.radius;
const start = gens[0].individuals.find((x) => x.design.type === "outline" && x.design.r.every((v) => v === 1) && x.design.lean.every((v) => v === 0));
const fitName = conf.cfg.objective === "spin" ? "回転しやすさ（平均の周速比 |λ|）" : "出力係数 C_P";

// ---------- 図 1: 収束の様子 ----------
{
  const all = [];
  for (const g of gens) for (const x of g.individuals) all.push([g.gen + 1, x.fitness]);
  out("fig1_convergence.svg", figure([
    { w: 640, spec: {
        title: `世代ごとの適応度: ${fitName}`, subtitle: `${conf.conf.pop} 個体 × ${gens.length} 世代、Re = ${conf.cfg.Re}、R = ${conf.cfg.radius}、導風板${conf.cfg.deflector ? "つき" : "なし"}、無負荷で静止状態から t* = ${conf.cfg.tEnd} まで`,
        xLabel: "世代", yLabel: "適応度", xMin: 0.5, xMax: gens.length + 0.5, xTicks: gens.map((g) => g.gen + 1), yZero: true,
        series: [
          { name: "最良", points: gens.map((g) => [g.gen + 1, g.best]), color: BLUE },
          { name: "平均", points: gens.map((g) => [g.gen + 1, g.mean]), color: ORANGE },
          { name: "各個体", points: all, color: "#666666", line: false, r: 2.5, opacity: 0.4 },
        ],
        hlines: start ? [{ y: start.fitness, label: `出発点の円 ${start.fitness.toFixed(3)}` }] : [],
      } },
  ], 340));
}

// ---------- 図 2: 最良形状の移り変わり ----------
{
  const pick = [...new Set([0, 1, 2, 3, 5, 7, gens.length - 1].filter((g) => g < gens.length))];
  const cw = 172, W = cw * (pick.length + 1) + 20, H = 236;
  let body = text(14, 24, "出発点の円と、各世代の最良の形（破線の円は半径 R、灰色の板は導風板、風は左から右）", { anchor: "start", size: 14, bold: true });
  const cell = (k, d, title, sub) => {
    const cx = 10 + cw * k + cw * 0.58, cy = 128;
    body += designSvg(d, cx, cy, 46, { R, deflector: conf.cfg.deflector });
    body += text(10 + cw * k + cw / 2, 210, title, { bold: true });
    body += text(10 + cw * k + cw / 2, 226, sub, { fill: INK2, size: 10.5 });
  };
  if (start) cell(0, start.design, "出発点（円）", `|λ| ${start.fitness.toFixed(3)}`);
  pick.forEach((g, k) => { const b = gens[g].individuals[0]; cell(k + 1, b.design, `第 ${g + 1} 世代`, `|λ| ${b.fitness.toFixed(3)} / 対称 ${b.design.nBlades} 回`); });
  out("fig2_evolution.svg", wrap(W, H, body));
}

// ---------- 図 3: 最初と最後の世代の全個体 ----------
for (const [g, file, title] of [[0, "fig3_population_first.svg", "最初の世代（円と、円を乱数で変形した個体）"], [gens.length - 1, "fig3_population_last.svg", `最後の世代（第 ${gens.length} 世代）`]]) {
  const pop = gens[g].individuals, cols = 8, cw = 118, rows = Math.ceil(pop.length / cols);
  const W = cols * cw + 20, H = 40 + rows * 132;
  let body = text(14, 24, `${title}。数字は適応度、成績順`, { anchor: "start", size: 14, bold: true });
  pop.forEach((x, i) => {
    const cx = 10 + cw * (i % cols) + cw / 2, cy = 40 + 132 * Math.floor(i / cols) + 56;
    body += designSvg(x.design, cx, cy, 48, { R });
    body += text(cx, cy + 68, x.fitness.toFixed(3), { fill: INK2, size: 10.5 });
  });
  out(file, wrap(W, H, body));
}

// ---------- 図 0: 遺伝子と形の対応（最良形状を例に） ----------
{
  const d = gens[gens.length - 1].individuals[0].design, N = d.nBlades, n = d.r.length, T = N * n;
  const B = C.buildBladeShape(d, R, 1.1 * DX), W = 1060, H = 400, cx = 240, cy = 210, rpx = 160, s = rpx / R;
  const rawMax = Math.max(...Array.from({ length: B.n }, (_, i) => Math.hypot(B.px[i], B.py[i]))) / R;   // = 1
  let body = text(14, 24, "形の表し方: 中心のまわりに並べた輪郭の制御点（半径と周方向のずれ）を遺伝子にする", { anchor: "start", size: 14, bold: true });
  body += designSvg(d, cx, cy, rpx, { R, fill: "#dfe3e8", stroke: "#8a939d" });
  // 制御点。拡大率は「輪郭の最大半径 = R」から逆算する
  let rawR = 0;
  { const one = C.buildBladeShape(Object.assign({}, d), 1, 0); rawR = 1; }
  const pts = [];
  for (let k = 0; k < T; k++) { const j = k % n, a = (2 * Math.PI * (k + 0.5 + d.lean[j])) / T; pts.push([d.r[j] * Math.cos(a), d.r[j] * Math.sin(a), k < n, (2 * Math.PI * (k + 0.5)) / T]); }
  // Catmull–Rom の輪郭は制御点を通るので、輪郭上のサンプル点（5 個ごと）がそのまま制御点の位置
  for (let k = 0; k < T; k++) {
    const x = cx + B.px[k * 5] * s, y = cy - B.py[k * 5] * s, first = k < n;
    if (first) {
      const a0 = pts[k][3];
      body += `<line x1="${cx}" y1="${cy}" x2="${(cx + rpx * Math.cos(a0)).toFixed(1)}" y2="${(cy - rpx * Math.sin(a0)).toFixed(1)}" stroke="#c9ced6" stroke-width="1"/>`;
      body += `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${BLUE}" stroke-width="1.5"/>`;
    }
    body += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${first ? 4.5 : 3}" fill="${first ? BLUE : "#9aa3ad"}" stroke="#fff" stroke-width="1.5"/>`;
  }
  const lx = 470;
  const item = (y, mark, title, desc) => mark + text(lx + 26, y + 4, title, { anchor: "start", bold: true, size: 12.5 }) + text(lx + 26, y + 22, desc, { anchor: "start", fill: INK2, size: 11.5 });
  body += item(72, `<circle cx="${lx + 8}" cy="72" r="5" fill="${BLUE}"/>`, `制御点の半径 r₀…r₁₁（${n} 遺伝子）`, "0.3 R 〜 R。すべて R なら円（＝出発点）。小さくするとそこがくぼむ");
  body += item(126, `<line x1="${lx}" y1="126" x2="${lx + 16}" y2="126" stroke="${BLUE}" stroke-width="2"/>`, `制御点の周方向のずれ a₀…a₁₁（${n} 遺伝子）`, "薄い線が元の方位、青い線がずらした後。±1.5 点ぶん。歯を一方向に傾けたり鉤形にできる");
  body += item(180, `<circle cx="${lx + 8}" cy="180" r="3.5" fill="#9aa3ad"/>`, "回転対称の回数 N（1 遺伝子、2 〜 4）", `青い ${n} 点（1/N 周ぶん）を N 回くり返して 1 周の輪郭にする（灰色の点）。この形は N = ${N}`);
  body += text(lx + 26, 240, `合計 ${2 * n + 1} 遺伝子。制御点の間は Catmull–Rom 曲線でなめらかにつなぎ、いちばん外側が半径 R（破線の円）に`, { anchor: "start", fill: INK2, size: 11.5 });
  body += text(lx + 26, 258, "届くように全体を拡大・縮小する。制御点の間隔は外周で格子 3〜4 個ぶんで、これが表せる凹凸の細かさの限界。", { anchor: "start", fill: INK2, size: 11.5 });
  body += text(lx + 26, 290, "「表面の細かな形状も最適化」を外すと制御点は半分（6 点）になり、大まかな形だけを探す。", { anchor: "start", fill: INK2, size: 11.5 });
  out("fig0_genome.svg", wrap(W, H, body));
}
