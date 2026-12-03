// 実験結果から README 用の Markdown 表を出力する:  node tables.js > ../data/tables.md
const fs = require("fs");
const path = require("path");
const DATA = path.join(__dirname, "..", "data");
const load = (n) => (fs.existsSync(path.join(DATA, n)) ? fs.readFileSync(path.join(DATA, n), "utf8").trim().split("\n").filter(Boolean).map((l) => JSON.parse(l)) : []);
const R = [...load("results_A.jsonl"), ...load("results_B.jsonl"), ...load("results_C.jsonl"), ...load("results_D.jsonl")].filter((r) => !r.error);
const tag = (t) => R.filter((r) => r.tag === t);
const f = (x, n = 2) => (x == null || !Number.isFinite(x) ? "—" : x.toFixed(n));
const sgn = (x, n = 2) => (x == null || !Number.isFinite(x) ? "—" : (x >= 0 ? "+" : "") + x.toFixed(n));
function table(title, head, rows) {
  console.log(`\n### ${title}\n`);
  console.log("| " + head.join(" | ") + " |");
  console.log("| " + head.map((h, i) => (i === 0 ? "---" : "---:")).join(" | ") + " |");
  for (const r of rows) console.log("| " + r.join(" | ") + " |");
}
// 振動の成長率 σ [1/t*]: C_L 振幅がまだ小さい（線形に成長・減衰している）連続 2 区間の比から求める
function growth(r) {
  const w = r.clAmpWindows || [], T = r.tEnd / w.length;
  for (let i = w.length - 1; i >= 2; i--) if (w[i] < 0.02 && w[i - 1] < 0.02 && w[i] > 1e-12 && w[i - 1] > 1e-12) return Math.log(w[i] / w[i - 1]) / T;
  return NaN;
}
const sig = (r) => { const g = growth(r); return Number.isFinite(g) ? (g >= 0 ? "+" : "") + g.toFixed(3) : "—"; };
function state(r) {
  const g = growth(r), w = r.clAmpWindows || [], last = w[w.length - 1];
  if (last >= 0.02) return "渦放出";
  if (Number.isFinite(g) && g > 0.0005) return "渦放出が成長中";
  if (Number.isFinite(g) && g < -0.0005) return "定常（振動は減衰）";
  return last > 0.005 ? "渦放出（弱い）" : "定常";
}
const shed = (r) => state(r).startsWith("渦放出");
const sortRe = (a, b) => a.params.Re - b.params.Re;

table("E1 単一円筒 (D = 1.2, 静止)", ["Re", "状態", "振動の成長率 σ", "平均 C_D", "C_L 振幅", "St"],
  tag("cyl_re").sort(sortRe).map((r) => [r.params.Re, state(r), sig(r), f(r.cdMean), f(r.clAmp, 3), shed(r) ? f(r.St, 3) : "—"]));
table("E1b 単一円筒 (D = 1.0, dir1 と同じ直径)", ["Re", "平均 C_D", "C_L 振幅", "St"],
  tag("cyl_d1").sort(sortRe).map((r) => [r.params.Re, f(r.cdMean), f(r.clAmp, 3), f(r.St, 3)]));
table("E3a 静止させた風車 θ = 90°（風に正対）", ["Re", "状態", "振動の成長率 σ", "平均 C_D", "平均 C_L", "C_L 振幅", "St", "平均 C_M"],
  tag("fix_re_90").sort(sortRe).map((r) => [r.params.Re, state(r), sig(r), f(r.cdMean), sgn(r.clMean), f(r.clAmp, 3), shed(r) ? f(r.St, 3) : "—", sgn(r.cmMean, 3)]));
table("E3a 静止させた風車 θ = 0°（風に沿う）", ["Re", "状態", "振動の成長率 σ", "平均 C_D", "平均 C_L", "C_L 振幅", "St", "平均 C_M"],
  tag("fix_re_0").sort(sortRe).map((r) => [r.params.Re, state(r), sig(r), f(r.cdMean), sgn(r.clMean), f(r.clAmp, 3), shed(r) ? f(r.St, 3) : "—", sgn(r.cmMean, 3)]));
table("E3b 向き依存 (Re = 200, 静止, 導風板なし)", ["θ [deg]", "平均 C_D", "平均 C_L", "C_L 振幅", "St", "平均 C_M"],
  tag("fix_theta").sort((a, b) => a.params.theta0 - b.params.theta0).map((r) => [r.params.theta0, f(r.cdMean), sgn(r.clMean), f(r.clAmp), f(r.St, 3), sgn(r.cmMean, 3)]));
{
  const rows = tag("fix_theta");
  if (rows.length) console.log(`\n静止トルクの角度平均: C_M = ${sgn(rows.reduce((s, r) => s + r.cmMean, 0) / rows.length, 3)}`);
}
table("E2 風車（導風板つき・自由回転・負荷 c = 0.05）の Re 依存", ["Re", "平均 λ", "λ の変動幅", "回転数 [回転/t*]", "翼通過周波数 2n", "C_L の St", "C_P", "平均 C_D", "C_L 振幅"],
  tag("wm_re").sort(sortRe).map((r) => [r.params.Re, f(r.lamMean, 3), "±" + f(r.lamAmp, 2), f(r.revRate, 4), f(2 * r.revRate, 3), f(r.St, 3), f(r.cp, 4), f(r.cdMean), f(r.clAmp)]));
table("E4 導風板なし・自由回転・無負荷", ["Re", "初速 λ₀", "平均 λ", "λ の変動幅", "正味の回転数 [回転/t*]", "平均 C_D", "C_L 振幅", "St"],
  tag("free_nodef").sort((a, b) => a.params.Re - b.params.Re || a.params.lam0 - b.params.lam0).map((r) => [r.params.Re, f(r.params.lam0, 1), sgn(r.lamMean, 3), "±" + f(r.lamAmp, 2), sgn(r.revRate, 4), f(r.cdMean), f(r.clAmp), f(r.St, 3)]));
table("E4b 強制回転でのトルク特性 (Re = 200)", ["λ", "導風板なし C_M", "導風板なし C_P", "導風板あり C_M", "導風板あり C_P"],
  [...new Set([...tag("driven_nodef"), ...tag("driven_def")].map((r) => r.params.lambdaSet))].sort((a, b) => a - b).map((l) => {
    const a = tag("driven_nodef").find((r) => r.params.lambdaSet === l), b = tag("driven_def").find((r) => r.params.lambdaSet === l);
    return [sgn(l), a ? sgn(a.cmMean, 3) : "", a ? sgn(a.cp, 4) : "", b ? sgn(b.cmMean, 3) : "", b ? sgn(b.cp, 4) : ""];
  }));
table("E5 発電機負荷 (Re = 200, 導風板つき)", ["負荷 c", "平均 λ", "λ の変動幅", "C_P", "平均 C_D"],
  tag("load").sort((a, b) => a.params.load - b.params.load).map((r) => [f(r.params.load, 3), f(r.lamMean, 3), "±" + f(r.lamAmp, 2), f(r.cp, 4), f(r.cdMean)]));
const force = (r) => r.cdMean * 0.5 * r.params.Uinf ** 2 * 2 * r.params.radius;
table("E6 流速依存: 円筒 (Re = 200 固定)", ["U∞", "平均 C_D", "C_L 振幅", "St", "平均抗力 F_x（有次元）", "F_x / U∞²"],
  tag("uinf_cyl").sort((a, b) => a.params.Uinf - b.params.Uinf).map((r) => [f(r.params.Uinf, 1), f(r.cdMean, 3), f(r.clAmp, 3), f(r.St, 3), f(force(r), 3), f(force(r) / r.params.Uinf ** 2, 3)]));
table("E6 流速依存: 風車 (Re = 200 固定, 負荷 c = 0.05 は有次元で固定)", ["U∞", "平均 λ", "C_P", "平均 C_D", "C_L 振幅", "平均抗力 F_x（有次元）"],
  tag("uinf_wm").sort((a, b) => a.params.Uinf - b.params.Uinf).map((r) => [f(r.params.Uinf, 1), f(r.lamMean, 3), f(r.cp, 4), f(r.cdMean), f(r.clAmp), f(force(r), 3)]));
table("E6 支持の破断 (破断荷重 F_max = 2.5)", ["U∞", "破断した時刻 t*", "流出端に達した時刻 t*", "飛ばされた回数"],
  tag("break").sort((a, b) => a.params.Uinf - b.params.Uinf).map((r) => [f(r.params.Uinf, 1), r.tBroken == null ? "破断せず" : f(r.tBroken, 1), r.tBlown == null ? "—" : f(r.tBlown, 1), r.blown]));
table("E7 サイズ依存 (Re = 200, 導風板つき)", ["R", "閉塞率", "負荷 c", "平均 λ", "C_P", "平均 C_D"],
  tag("size").sort((a, b) => a.params.radius - b.params.radius || a.params.load - b.params.load).map((r) => [f(r.params.radius, 1), f((2 * r.params.radius) / 8 * 100, 0) + "%", f(r.params.load), f(r.lamMean, 3), f(r.cp, 4), f(r.cdMean)]));
table("E7b サイズ依存・相似形（翼の厚さも R に比例、無負荷、Re = 200）", ["R", "閉塞率", "格子", "翼の厚さ", "平均 λ", "平均 C_D"],
  [...tag("size_sim"), ...tag("size").filter((r) => r.params.load === 0 && r.params.radius === 0.6)].sort((a, b) => a.params.radius - b.params.radius)
    .map((r) => [f(r.params.radius, 1), f((2 * r.params.radius) / 8 * 100, 0) + "%", r.NX + " × " + (r.NX * 2) / 5, f(r.params.thickness || 0.14, 3), f(r.lamMean, 3), f(r.cdMean)]));
table("E8 形状依存: 回る風車 (Re = 200, 導風板つき, 負荷 c = 0.05)", ["形状", "翼数", "反り", "平均 λ", "λ の変動幅", "C_P", "平均 C_D", "C_L 振幅"],
  tag("shape_rot").map((r) => [r.name, r.params.nBlades, f(r.params.camber), f(r.lamMean, 3), "±" + f(r.lamAmp, 2), f(r.cp, 4), f(r.cdMean), f(r.clAmp)]));
table("E8 形状依存: 静止物体 (Re = 200, 導風板なし)", ["形状", "平均 C_D", "平均 C_L", "C_L 振幅", "St", "平均 C_M"],
  tag("shape_fix").map((r) => [r.name, f(r.cdMean), sgn(r.clMean), f(r.clAmp), f(r.St, 3), sgn(r.cmMean, 3)]));
table("E9 支持なし（飛ばされる）", ["物体", "密度比", "排除面積", "流出端 (x ≈ 14.4) に達した時刻 t*", "飛ばされた回数 (t* = 60 まで)"],
  tag("blown").map((r) => [r.name, r.params.density, f(r.area, 3), r.tBlown == null ? "—" : f(r.tBlown, 1), r.blown]));
table("E9 ばね支持 (k = 5, 密度比 10)", ["物体", "平均変位 |δ|/D", "変位の変動幅", "平均 C_D", "C_L 振幅", "St"],
  tag("spring").map((r) => [r.name, f(r.dispMean, 3), "±" + f(r.dispAmp, 3), f(r.cdMean), f(r.clAmp), f(r.St, 3)]));
table("E10 格子収束 (640 × 256)", ["ケース", "格子", "平均 C_D", "C_L 振幅", "St", "平均 λ", "λ の変動幅", "正味の回転数", "C_P"],
  tag("grid").flatMap((r) => {
    const base = r.name === "cylinder_re100" ? tag("cyl_re").find((x) => x.params.Re === 100)
      : r.name === "windmill" ? tag("wm_re").find((x) => x.params.Re === 200)
      : r.name === "savonius_free_nodef" ? tag("free_nodef").find((x) => x.params.Re === 200 && !x.params.lam0) : tag("fix_theta").find((x) => x.params.theta0 === 90);
    const row = (x, g) => [r.name, g, f(x.cdMean), f(x.clAmp), f(x.St, 3), sgn(x.lamMean, 3), "±" + f(x.lamAmp, 2), sgn(x.revRate, 4), f(x.cp, 4)];
    return base ? [row(base, "320 × 128"), row(r, "640 × 256")] : [row(r, "640 × 256")];
  }));
