// 考察用の数値実験ケースを生成する:  node cases.js  →  ../data/cases_{A,B,C,D}.jsonl
const fs = require("fs");
const path = require("path");

// 既定の風車: サボニウス型 2 枚翼 + 導風板、自由回転、発電機負荷 c = 0.05、密度比 10
const W = { shape: "rotor", nBlades: 2, camber: 1, radius: 0.6, deflector: true, rotMode: "free", load: 0.05, density: 10, Re: 200 };
// 物体単体（導風板なし・静止）
const FIX = { ...W, deflector: false, rotMode: "fixed" };
const CYL = { shape: "cylinder", radius: 0.6, deflector: false, rotMode: "fixed", Re: 200 };
const ROT = { tEnd: 120, tFrom: 40 };     // 回転する風車は 1 回転が長いので長めに平均する

const A = [], B = [], C = [], D = [];

// E1: 単一円筒（風車と同じ直径 D = 1.2）の Re 依存
for (const Re of [20, 30, 35, 40, 45, 50, 60, 80, 100, 150, 200, 300, 400]) {
  A.push({ tag: "cyl_re", tEnd: Re <= 60 ? 250 : 120, params: { ...CYL, Re }, series: Re === 200 });
}
// dir1 と同じ直径 D = 1.0 の円筒
for (const Re of [100, 200]) A.push({ tag: "cyl_d1", tEnd: 150, params: { ...CYL, radius: 0.5, Re } });

// E2: 風車（導風板つき・自由回転）の Re 依存
for (const Re of [5, 10, 20, 30, 40, 50, 60, 80, 100, 150, 200, 300, 400]) {
  A.push({ tag: "wm_re", ...ROT, params: { ...W, Re }, series: [20, 50, 200, 400].includes(Re) });
}
// E3a: 静止させた風車（導風板なし）の渦放出開始。θ = 90°（風に正対）と θ = 0°（風に沿う）
for (const Re of [15, 20, 25, 30, 40, 60, 100, 200, 400]) {
  A.push({ tag: "fix_re_90", tEnd: Re <= 60 ? 150 : 100, params: { ...FIX, Re, theta0: 90 } });
}
for (const Re of [40, 60, 80, 100, 150, 200, 400]) {
  A.push({ tag: "fix_re_0", tEnd: Re <= 100 ? 150 : 100, params: { ...FIX, Re, theta0: 0 } });
}
// E3b: 向き（取付角）依存。Re = 200、静止、導風板なし
for (let th = 0; th < 180; th += 15) A.push({ tag: "fix_theta", tEnd: 70, params: { ...FIX, theta0: th } });

// E4: 導風板なしの自由回転（無負荷）。はずみの有無
for (const Re of [200, 400]) for (const lam0 of [0, 0.6]) {
  A.push({ tag: "free_nodef", tEnd: 100, params: { ...W, deflector: false, load: 0, Re, lam0 }, series: Re === 200 });
}
// 強制回転でのトルク特性 C_M(λ)
for (const lam of [-0.4, -0.2, 0.1, 0.2, 0.4, 0.6, 0.8, 1.0]) {
  A.push({ tag: "driven_nodef", tEnd: 60, tFrom: 20, params: { ...W, deflector: false, rotMode: "driven", lambdaSet: lam } });
}
for (const lam of [0.05, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.8]) {
  A.push({ tag: "driven_def", tEnd: 60, tFrom: 20, params: { ...W, rotMode: "driven", lambdaSet: lam } });
}
// E5: 発電機負荷を変えたときの出力特性
for (const load of [0, 0.02, 0.035, 0.05, 0.075, 0.1, 0.15, 0.25]) A.push({ tag: "load", ...ROT, params: { ...W, load } });

// E6: 流速 U∞ 依存（Re 固定）
for (const Uinf of [0.4, 0.7, 1.0, 1.4, 1.8]) B.push({ tag: "uinf_wm", ...ROT, params: { ...W, Uinf } });
for (const Uinf of [0.4, 1.0, 1.8]) B.push({ tag: "uinf_cyl", tEnd: 120, params: { ...CYL, Uinf } });
// 支持の破断（破断荷重 Fmax = 2.5 に固定して流速を上げる）
for (const Uinf of [0.6, 1.0, 1.2, 1.4, 1.6, 1.8]) B.push({ tag: "break", tEnd: 80, params: { ...W, Uinf, fmax: 2.5 }, series: Uinf === 1.6 });

// E7: サイズ（ロータ半径）依存
for (const radius of [0.4, 0.6, 0.8, 1.0]) for (const load of [0, 0.05]) B.push({ tag: "size", ...ROT, params: { ...W, radius, load } });

// E8: 形状依存
const SHAPES = {
  savonius: { nBlades: 2, camber: 1 }, three: { nBlades: 3, camber: 0.85 }, multi: { nBlades: 6, camber: 0.6 },
  paddle: { nBlades: 4, camber: 0 }, plate: { nBlades: 2, camber: 0 }, half: { nBlades: 2, camber: 0.5 },
};
for (const [name, sh] of Object.entries(SHAPES)) for (const load of [0.05]) {
  B.push({ tag: "shape_rot", name, ...ROT, params: { ...W, ...sh, load } });
}
// 静止物体（導風板なし）の抗力比較
B.push({ tag: "shape_fix", name: "plate_90", tEnd: 100, params: { ...FIX, ...SHAPES.plate, theta0: 90 } });
B.push({ tag: "shape_fix", name: "plate_45", tEnd: 100, params: { ...FIX, ...SHAPES.plate, theta0: 45 } });
B.push({ tag: "shape_fix", name: "plate_0", tEnd: 100, params: { ...FIX, ...SHAPES.plate, theta0: 0 } });
B.push({ tag: "shape_fix", name: "paddle_0", tEnd: 100, params: { ...FIX, ...SHAPES.paddle, theta0: 0 } });
B.push({ tag: "shape_fix", name: "paddle_45", tEnd: 100, params: { ...FIX, ...SHAPES.paddle, theta0: 45 } });
B.push({ tag: "shape_fix", name: "multi_0", tEnd: 100, params: { ...FIX, ...SHAPES.multi, theta0: 0 } });
B.push({ tag: "shape_fix", name: "three_0", tEnd: 100, params: { ...FIX, ...SHAPES.three, theta0: 0 } });

// E9: 支持を外した物体が飛ばされる様子（導風板なし・無負荷・密度比 10）
const FREE = { deflector: false, rotMode: "free", load: 0, mount: "free", density: 10, Re: 200 };
B.push({ tag: "blown", name: "cylinder", tEnd: 60, params: { ...CYL, ...FREE }, series: true });
B.push({ tag: "blown", name: "plate_90", tEnd: 60, params: { ...W, ...SHAPES.plate, ...FREE, theta0: 90 }, series: true });
B.push({ tag: "blown", name: "plate_0", tEnd: 60, params: { ...W, ...SHAPES.plate, ...FREE, theta0: 0 }, series: true });
B.push({ tag: "blown", name: "savonius_90", tEnd: 60, params: { ...W, ...FREE, theta0: 90 }, series: true });
B.push({ tag: "blown", name: "savonius_0", tEnd: 60, params: { ...W, ...FREE, theta0: 0 }, series: true });
B.push({ tag: "blown", name: "multi", tEnd: 60, params: { ...W, ...SHAPES.multi, ...FREE }, series: true });
for (const density of [3, 30]) B.push({ tag: "blown", name: "cylinder_rho" + density, tEnd: 60, params: { ...CYL, ...FREE, density }, series: true });
// ばね支持での揺れ（流体励起振動）
const SPR = { deflector: false, mount: "spring", stiff: 5, density: 10, Re: 200 };
B.push({ tag: "spring", name: "cylinder", tEnd: 100, params: { ...CYL, ...SPR }, series: true });
B.push({ tag: "spring", name: "plate_90", tEnd: 100, params: { ...W, ...SHAPES.plate, ...SPR, rotMode: "fixed", theta0: 90 }, series: true });
B.push({ tag: "spring", name: "savonius_90_fixed", tEnd: 100, params: { ...W, ...SPR, rotMode: "fixed", theta0: 90 }, series: true });
B.push({ tag: "spring", name: "savonius_free", tEnd: 100, params: { ...W, ...SPR, rotMode: "free", load: 0 }, series: true });
B.push({ tag: "spring", name: "windmill_deflector", tEnd: 100, params: { ...W, mount: "spring", stiff: 5 }, series: true });

// E10: 格子収束（640 × 256）
C.push({ tag: "grid", name: "cylinder_re100", NX: 640, tEnd: 110, params: { ...CYL, Re: 100 } });
C.push({ tag: "grid", name: "windmill", NX: 640, tEnd: 90, tFrom: 30, params: { ...W } });
C.push({ tag: "grid", name: "savonius_fix90", NX: 640, tEnd: 70, params: { ...FIX, theta0: 90 } });
C.push({ tag: "grid", name: "savonius_free_nodef", NX: 640, tEnd: 70, params: { ...W, deflector: false, load: 0 } });

// 追加: 渦放出の開始点を挟む Re を細かく（振動の成長・減衰を見るため長時間）
for (const Re of [38, 42]) D.push({ tag: "cyl_re", tEnd: 250, params: { ...CYL, Re } });
for (const Re of [33, 35]) D.push({ tag: "fix_re_90", tEnd: 250, params: { ...FIX, Re, theta0: 90 } });
D.push({ tag: "fix_re_0", tEnd: 250, params: { ...FIX, Re: 90, theta0: 0 } });
// 追加: 幾何学的に相似なサイズ違い（翼の厚さも R に比例させる。無負荷）。R = 0.4 は翼が薄くなるので 640 格子
for (const radius of [0.8, 1.0]) D.push({ tag: "size_sim", ...ROT, params: { ...W, radius, thickness: (0.14 * radius) / 0.6, load: 0 } });
D.push({ tag: "size_sim", NX: 640, tEnd: 90, tFrom: 30, params: { ...W, radius: 0.4, thickness: (0.14 * 0.4) / 0.6, load: 0 } });

const dir = path.join(__dirname, "..", "data");
fs.mkdirSync(dir, { recursive: true });
for (const [n, L] of [["A", A], ["B", B], ["C", C], ["D", D]]) {
  fs.writeFileSync(path.join(dir, `cases_${n}.jsonl`), L.map((x) => JSON.stringify(x)).join("\n") + "\n");
  console.log(n, L.length, "cases");
}
