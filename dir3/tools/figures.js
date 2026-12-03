// 実験結果 (../data/results_*.jsonl と dir1/data) から README 用の図 (SVG) を作る:  node figures.js
const fs = require("fs");
const path = require("path");
const { figure, save, SERIES } = require("./charts.js");

const DATA = path.join(__dirname, "..", "data");
const FIG = path.join(__dirname, "..", "fig");
fs.mkdirSync(FIG, { recursive: true });

function load(name) {
  const p = path.join(DATA, name);
  if (!fs.existsSync(p)) return [];
  return fs.readFileSync(p, "utf8").trim().split("\n").filter(Boolean).map((l) => JSON.parse(l));
}
const R = [...load("results_A.jsonl"), ...load("results_B.jsonl"), ...load("results_C.jsonl"), ...load("results_D.jsonl")].filter((r) => !r.error);
const tag = (t) => R.filter((r) => r.tag === t);
const by = (rows, fx, fy) => rows.map((r) => [fx(r), fy(r)]).sort((a, b) => a[0] - b[0]);
const RE_TICKS = [5, 10, 20, 50, 100, 200, 400];
const [BLUE, ORANGE, AQUA, YELLOW] = SERIES;
const out = (name, svg) => { save(path.join(FIG, name), svg); console.log("wrote", name); };

// ---------- 図 0: dir1（元のコード）の Re 依存 ----------
{
  const p = path.join(__dirname, "..", "..", "dir1", "data", "re_sweep_original.json");
  if (fs.existsSync(p)) {
    const rows = JSON.parse(fs.readFileSync(p, "utf8"));
    const svg = figure([
      { w: 380, spec: { title: "揚力係数 C_L の振幅", subtitle: "0 → 有限値に立ち上がる点が渦放出の開始", xLabel: "レイノルズ数 Re", xLog: true, xTicks: RE_TICKS, xMin: 13, xMax: 440, yZero: true,
          series: [{ name: "C_L 振幅", points: rows.map((r) => [r.Re, r.clAmp]) }], bands: [{ x0: 35, x1: 40, label: "" }], notes: [{ x: 42, y: 0.02, text: "← Re = 35〜40 で発生", dy: -6 }] } },
      { w: 330, spec: { title: "平均抗力係数 C_D", subtitle: "直近 30% の時間平均", xLabel: "レイノルズ数 Re", xLog: true, xTicks: RE_TICKS, xMin: 13, xMax: 440, yMin: 1.5, yMax: 3.5,
          series: [{ name: "C_D", points: rows.map((r) => [r.Re, r.cdMean]) }] } },
      { w: 330, spec: { title: "ストローハル数 St = fD/U", subtitle: "渦放出が起きている Re ≥ 40 のみ", xLabel: "レイノルズ数 Re", xLog: true, xTicks: RE_TICKS, xMin: 13, xMax: 440, yMin: 0.1, yMax: 0.22,
          series: [{ name: "St", points: rows.filter((r) => r.Re >= 40).map((r) => [r.Re, r.St]) }] } },
    ]);
    save(path.join(__dirname, "..", "..", "dir1", "img", "re_sweep.svg"), svg);
    console.log("wrote dir1/img/re_sweep.svg");
  }
}

// ---------- 図 1: 渦放出の開始（円筒 vs 静止させた風車） ----------
{
  const cyl = tag("cyl_re"), f90 = tag("fix_re_90"), f0 = tag("fix_re_0");
  if (cyl.length && f90.length) {
    const amp = (rows) => by(rows, (r) => r.params.Re, (r) => r.clAmp);
    out("fig1_onset.svg", figure([
      { w: 520, spec: { title: "揚力係数 C_L の振幅（渦放出の強さ）", subtitle: "物体は静止。導風板なし。D = 1.2 で共通", xLabel: "レイノルズ数 Re", xLog: true, xTicks: RE_TICKS, xMin: 9, xMax: 440, yZero: true,
          series: [{ name: "円筒", points: amp(cyl) }, { name: "風車 θ=90°（風に正対）", points: amp(f90) }, { name: "風車 θ=0°（風に沿う）", points: amp(f0) }] } },
      { w: 520, spec: { title: "ストローハル数 St = fD/U", subtitle: "C_L 振幅が 0.01 以上のケースのみ", xLabel: "レイノルズ数 Re", xLog: true, xTicks: RE_TICKS, xMin: 9, xMax: 440, yMin: 0.1, yMax: 0.32,
          series: [{ name: "円筒", points: by(cyl.filter((r) => r.clAmp > 0.01), (r) => r.params.Re, (r) => r.St) },
            { name: "風車 θ=90°", points: by(f90.filter((r) => r.clAmp > 0.01), (r) => r.params.Re, (r) => r.St) },
            { name: "風車 θ=0°", points: by(f0.filter((r) => r.clAmp > 0.01), (r) => r.params.Re, (r) => r.St) }] } },
    ]));
    out("fig1b_drag_re.svg", figure([
      { w: 520, spec: { title: "平均抗力係数 C_D の Re 依存", subtitle: "物体は静止。導風板なし", xLabel: "レイノルズ数 Re", xLog: true, xTicks: RE_TICKS, xMin: 9, xMax: 440, yZero: true,
          series: [{ name: "円筒", points: by(cyl, (r) => r.params.Re, (r) => r.cdMean) }, { name: "風車 θ=90°（風に正対）", points: by(f90, (r) => r.params.Re, (r) => r.cdMean) },
            { name: "風車 θ=0°（風に沿う）", points: by(f0, (r) => r.params.Re, (r) => r.cdMean) }] } },
    ]));
  }
}

// ---------- 図 2: 向き（取付角）依存 ----------
{
  const rows = tag("fix_theta");
  if (rows.length) {
    const th = (f) => { const p = by(rows, (r) => r.params.theta0, f); return [...p, [180, p[0][1]]]; };   // 180° 周期
    const ticks = [0, 30, 60, 90, 120, 150, 180];
    out("fig2_orientation.svg", figure([
      { w: 520, spec: { title: "抗力・揚力係数（時間平均）", subtitle: "サボニウス型を角度 θ で静止。Re = 200、導風板なし", xLabel: "取付角 θ [deg]", xTicks: ticks, xMin: 0, xMax: 180, yZero: true,
          series: [{ name: "C_D 抗力", points: th((r) => r.cdMean) }, { name: "C_L 揚力", points: th((r) => r.clMean) }] } },
      { w: 520, spec: { title: "静止トルク係数 C_M（時間平均）", subtitle: "正 = 反時計回りに回そうとするトルク", xLabel: "取付角 θ [deg]", xTicks: ticks, xMin: 0, xMax: 180, yZero: true,
          series: [{ name: "C_M", points: th((r) => r.cmMean), color: AQUA }],
          notes: [{ x: 84, y: 0, text: "つり合い角（安定）", dx: 6, dy: -8 }] } },
    ]));
  }
}

// ---------- 図 3: 回転のトルク特性と、導風板の効果 ----------
{
  const nd = tag("driven_nodef"), df = tag("driven_def");
  if (nd.length && df.length) {
    out("fig3_torque_lambda.svg", figure([
      { w: 520, spec: { title: "強制回転させたときの平均トルク係数 C_M", subtitle: "C_M > 0 の範囲でだけ、流れが風車を回し続けられる。Re = 200", xLabel: "周速比 λ = ΩR/U∞", yZero: true,
          series: [{ name: "導風板なし", points: by(nd, (r) => r.params.lambdaSet, (r) => r.cmMean) }, { name: "導風板あり", points: by(df, (r) => r.params.lambdaSet, (r) => r.cmMean) }] } },
      { w: 520, spec: { title: "流れがロータにする仕事率 C_P = C_M λ", subtitle: "正 = 風から動力を取り出せる／負 = モーターで回す必要がある（−0.12 未満は枠外）", xLabel: "周速比 λ = ΩR/U∞", yZero: true, yMin: -0.12, yMax: 0.04,
          series: [{ name: "導風板なし", points: by(nd, (r) => r.params.lambdaSet, (r) => r.cp) }, { name: "導風板あり", points: by(df, (r) => r.params.lambdaSet, (r) => r.cp) }] } },
    ]));
  }
}

// ---------- 図 4: 揺動と回転の時系列 ----------
{
  const a = tag("free_nodef").find((r) => r.params.Re === 200 && r.params.lam0 === 0 && r.series);
  const b = tag("free_nodef").find((r) => r.params.Re === 200 && r.params.lam0 === 0.6 && r.series);
  const c = tag("wm_re").find((r) => r.params.Re === 200 && r.series);
  if (a && b && c) {
    const pts = (r, k) => r.series.t.map((t, i) => [t, r.series[k][i]]).filter((p) => p[0] <= 100);
    out("fig4_rock_vs_rotate.svg", figure([
      { w: 520, spec: { title: "累積回転数（何回転したか）", subtitle: "Re = 200。導風板なしは回り続けず、つり合い角のまわりで揺れる", xLabel: "無次元時間 t* = tU∞/D", yLabel: "回転数", xMin: 0, xMax: 100, yZero: true,
          series: [{ name: "導風板あり（負荷 c=0.05）", points: pts(c, "turns"), markers: false, color: ORANGE },
            { name: "導風板なし", points: pts(a, "turns"), markers: false, color: BLUE },
            { name: "導風板なし + はずみ λ₀=0.6", points: pts(b, "turns"), markers: false, color: AQUA }] } },
      { w: 520, spec: { title: "周速比 λ の時間変化", subtitle: "導風板ありは λ > 0 を保つ。なしは 0 を中心に往復する", xLabel: "無次元時間 t* = tU∞/D", yLabel: "λ", xMin: 0, xMax: 100, yZero: true,
          series: [{ name: "導風板あり", points: pts(c, "lam"), markers: false, color: ORANGE }, { name: "導風板なし", points: pts(a, "lam"), markers: false, color: BLUE }] } },
    ]));
  }
}

// ---------- 図 5: 風車（導風板つき・自由回転）の Re 依存 ----------
{
  const rows = tag("wm_re");
  if (rows.length) {
    out("fig5_windmill_re.svg", figure([
      { w: 350, spec: { title: "平均周速比 λ", subtitle: "負荷 c = 0.05、密度比 10", xLabel: "レイノルズ数 Re", xLog: true, xTicks: RE_TICKS, xMin: 4.5, xMax: 440, yZero: true,
          series: [{ name: "λ", points: by(rows, (r) => r.params.Re, (r) => r.lamMean), color: ORANGE }] } },
      { w: 350, spec: { title: "出力係数 C_P（発電出力）", subtitle: "取り出した仕事率 / (½U∞³D)", xLabel: "レイノルズ数 Re", xLog: true, xTicks: RE_TICKS, xMin: 4.5, xMax: 440, yZero: true,
          series: [{ name: "C_P", points: by(rows, (r) => r.params.Re, (r) => r.cp), color: AQUA }] } },
      { w: 350, spec: { title: "平均抗力係数 C_D", subtitle: "ロータに働く抗力（導風板の分は含まない）", xLabel: "レイノルズ数 Re", xLog: true, xTicks: RE_TICKS, xMin: 4.5, xMax: 440, yZero: true,
          series: [{ name: "C_D", points: by(rows, (r) => r.params.Re, (r) => r.cdMean) }] } },
    ]));
  }
}

// ---------- 図 6: 発電機負荷と出力 ----------
{
  const a = tag("load"), b = tag("load_re400");
  if (a.length) {
    const s2 = b.length ? [{ name: "Re = 400", points: by(b, (r) => r.params.load, (r) => r.lamMean) }] : [];
    const s3 = b.length ? [{ name: "Re = 400", points: by(b, (r) => r.params.load, (r) => r.cp) }] : [];
    out("fig6_load.svg", figure([
      { w: 520, spec: { title: "発電機の負荷と回転の速さ", subtitle: "負荷を重くするほど回転は遅くなる", xLabel: "負荷係数 c（負荷トルク = cΩ）", yLabel: "平均 λ", yZero: true, xMin: 0,
          series: [{ name: "Re = 200", points: by(a, (r) => r.params.load, (r) => r.lamMean) }, ...s2] } },
      { w: 520, spec: { title: "発電機の負荷と出力係数 C_P", subtitle: "無負荷では出力 0。中間（c ≈ 0.1）に最大出力点がある", xLabel: "負荷係数 c（負荷トルク = cΩ）", yLabel: "C_P", yZero: true, xMin: 0,
          series: [{ name: "Re = 200", points: by(a, (r) => r.params.load, (r) => r.cp) }, ...s3] } },
    ]));
  }
}

// ---------- 図 7: 流速 U∞ とサイズ ----------
{
  const wm = tag("uinf_wm"), cyl = tag("uinf_cyl"), sz = tag("size"), sim = tag("size_sim");
  if (wm.length && cyl.length && sz.length) {
    const force = (r) => r.cdMean * 0.5 * r.params.Uinf ** 2 * 2 * r.params.radius;
    const ref = cyl.find((r) => r.params.Uinf === 1) || cyl[0];
    const curve = [];
    for (let u = 0.4; u <= 1.81; u += 0.05) curve.push([u, force(ref) * (u / ref.params.Uinf) ** 2]);
    out("fig7_speed_size.svg", figure([
      { w: 350, spec: { title: "流速と抗力（有次元）", subtitle: "Re = 200 固定。円筒 D = 1.2", xLabel: "流入速度 U∞", yLabel: "平均抗力 F_x", yZero: true, xMin: 0.4, xMax: 1.8, xTicks: [0.4, 0.7, 1.0, 1.4, 1.8],
          series: [{ name: "円筒（計算）", points: by(cyl, (r) => r.params.Uinf, force), line: false }, { name: "U∞² に比例", points: curve, markers: false, dash: "5 4", color: "#666666", width: 1.5 }] } },
      { w: 350, spec: { title: "流速と風車の回転", subtitle: "負荷 c = 0.05（有次元で固定）", xLabel: "流入速度 U∞", yLabel: "平均 λ", yZero: true, xMin: 0.4, xMax: 1.8, xTicks: [0.4, 0.7, 1.0, 1.4, 1.8],
          series: [{ name: "λ", points: by(wm, (r) => r.params.Uinf, (r) => r.lamMean), color: ORANGE }] } },
      { w: 350, spec: { title: "サイズ（ロータ半径）と回転", subtitle: "Re = 200。c の表記がないものは無負荷", xLabel: "ロータ半径 R", yLabel: "平均 λ", yZero: true, xMin: 0.4, xMax: 1.0,
          series: [{ name: "翼厚一定", points: by(sz.filter((r) => r.params.load === 0), (r) => r.params.radius, (r) => r.lamMean) },
            { name: "同 c=0.05", points: by(sz.filter((r) => r.params.load === 0.05), (r) => r.params.radius, (r) => r.lamMean) },
            ...(sim.length ? [{ name: "相似形", points: by([...sim, ...sz.filter((r) => r.params.load === 0 && r.params.radius === 0.6)], (r) => r.params.radius, (r) => r.lamMean), color: AQUA }] : [])] } },
    ]));
  }
}

// ---------- 図 8: 形状と抗力 ----------
{
  const fix = tag("shape_fix"), th = tag("fix_theta"), cyl = tag("cyl_re").find((r) => r.params.Re === 200);
  if (fix.length && th.length && cyl) {
    const g = (n) => fix.find((r) => r.name === n);
    const t = (a) => th.find((r) => r.params.theta0 === a);
    const items = [
      ["平板 θ=0°（風に沿う）", g("plate_0")], ["サボニウス型 θ=0°（風に沿う）", t(0)], ["円筒", cyl], ["平板 θ=45°", g("plate_45")],
      ["十字パドル型 θ=0°", g("paddle_0")], ["3枚バケット型", g("three_0")], ["多翼型(6枚)", g("multi_0")], ["十字パドル型 θ=45°", g("paddle_45")],
      ["平板 θ=90°（風に正対）", g("plate_90")], ["サボニウス型 θ=90°（風に正対）", t(90)],
    ].filter((x) => x[1]).sort((a, b) => a[1].cdMean - b[1].cdMean);
    out("fig8_shape_drag.svg", figure([
      { type: "bar", w: 560, spec: { title: "形状・向きと平均抗力係数 C_D", subtitle: "静止物体、導風板なし、Re = 200。直径 D = 1.2 は共通", xLabel: "C_D = F_x / (½U∞²D)", padL: 210,
          bars: items.map(([label, r]) => ({ label, value: r.cdMean })) } },
      { type: "bar", w: 520, spec: { title: "揚力係数 C_L の振幅（揺さぶる力）", subtitle: "渦放出による周期的な横力の大きさ", xLabel: "C_L 振幅", padL: 210,
          bars: items.map(([label, r]) => ({ label, value: r.clAmp, color: ORANGE })) } },
    ], 360));
  }
}

// ---------- 図 9: 支持を外した物体が飛ばされる様子 ----------
{
  const rows = tag("blown").filter((r) => r.series);
  if (rows.length) {
    const names = { cylinder: "円筒", plate_90: "平板 θ₀=90°", plate_0: "平板 θ₀=0°", savonius_90: "サボニウス型 θ₀=90°" };
    const firstFlight = (r) => {         // 最初に流出端へ達するまでの x(t)
      const pts = [];
      for (let i = 0; i < r.series.t.length; i++) {
        if (i > 0 && r.series.xc[i] < r.series.xc[i - 1] - 3) break;
        pts.push([r.series.t[i], r.series.xc[i]]);
      }
      return pts;
    };
    const sel = Object.keys(names).map((n) => rows.find((r) => r.name === n)).filter(Boolean);
    const rho = ["cylinder_rho3", "cylinder", "cylinder_rho30"].map((n) => rows.find((r) => r.name === n)).filter(Boolean);
    out("fig9_blown.svg", figure([
      { w: 520, spec: { title: "支持を外した物体の位置 x(t)", subtitle: "Re = 200、密度比 10。傾きが大きいほど速く流されている", xLabel: "無次元時間 t*", yLabel: "中心の x 座標", xMin: 0, yMin: 0, yMax: 15,
          series: sel.map((r) => ({ name: names[r.name], points: firstFlight(r), markers: false })) } },
      { w: 520, spec: { title: "重さ（密度比）の影響: 円筒", subtitle: "軽い物体ほどすぐ流速に追いつく", xLabel: "無次元時間 t*", yLabel: "中心の x 座標", xMin: 0, yMin: 0, yMax: 15,
          series: rho.map((r) => ({ name: `密度比 ${r.params.density}`, points: firstFlight(r), markers: false })) } },
    ]));
  }
}

// ---------- 図 10: ばね支持での揺れ ----------
{
  const rows = tag("spring").filter((r) => r.series);
  if (rows.length >= 3) {
    const names = { cylinder: "円筒", plate_90: "平板 θ=90°", savonius_free: "サボニウス型（自由回転）" };
    const sel = Object.keys(names).map((n) => rows.find((r) => r.name === n)).filter(Boolean);
    const pts = (r, k, D) => r.series.t.map((t, i) => [t, r.series[k][i] / D]).filter((p) => p[0] >= 60 && p[0] <= 100);
    out("fig10_spring.svg", figure([
      { w: 520, spec: { title: "流れ方向の変位 x/D（ばね支持、k = 5）", subtitle: "平均値は抗力に比例（押し流される量）", xLabel: "無次元時間 t*", yZero: true, xMin: 60, xMax: 100,
          series: sel.map((r) => ({ name: names[r.name], points: pts(r, "xc", 2 * r.params.radius), markers: false })) } },
      { w: 520, spec: { title: "流れに直角方向の変位 y/D", subtitle: "渦放出に同期した横揺れ", xLabel: "無次元時間 t*", yZero: true, xMin: 60, xMax: 100,
          series: sel.map((r) => ({ name: names[r.name], points: pts(r, "yc", 2 * r.params.radius), markers: false })) } },
    ]));
  }
}
