// 遺伝的アルゴリズムによる風車形状の最適化（ブラウザの GA モードと同じコアを Node で並列実行する）。
//   node ga.js --name spin --pop 16 --gen 10 --seed 1 --R 0.8 --Re 200 --deflector 1 --jobs 4
//     既定: 円から出発（--genome outline）、適応度は回転しやすさ（--objective spin）
//     --genome blade --objective power にすると、サボニウス型から出発して発電出力 C_P を最大化する
//   オプション: --surface 0（細かな表面形状の遺伝子を使わない） --blades 0（対称の数を固定） --load 0（負荷を固定）
const fs = require("fs");
const path = require("path");
const { loadCore } = require("./core.js");
const { createPool } = require("./pool.js");
const C = loadCore();
const arg = {};
for (let i = 2; i < process.argv.length; i += 2) arg[process.argv[i].replace(/^--/, "")] = process.argv[i + 1];
const num = (k, d) => (arg[k] === undefined ? d : Number(arg[k]));
const name = arg.name || "main";
const conf = {
  pop: num("pop", 24), generations: num("gen", 14), elite: num("elite", 2), seed: num("seed", 1),
  optSurface: num("surface", 1) !== 0, optBlades: num("blades", 1) !== 0, optLoad: num("load", 1) !== 0,
  nBlades: num("nb", 2), loadStar: num("loadStar", 0.2315), genome: arg.genome || "outline",
};
if (conf.genome === "outline") conf.loadStar = 0;
const cfg = {
  Re: num("Re", 200), Uinf: num("U", 1), radius: num("R", 0.8), density: num("density", 10), deflector: num("deflector", 1) !== 0,
  tSpin: num("tSpin", 12), tEnd: num("tEnd", 40), objective: arg.objective || "spin",
};
const grid = { nx: num("nx", 192), ny: num("ny", 128), xmax: num("xmax", 8) };
const DATA = path.join(__dirname, "..", "data");
fs.mkdirSync(DATA, { recursive: true });
const logFile = path.join(DATA, `ga_${name}.jsonl`);
fs.writeFileSync(logFile, JSON.stringify({ type: "config", name, conf, cfg, grid }) + "\n");

(async () => {
  const pool = createPool(num("jobs", 4));
  const ga = C.createGA(conf);
  let pop = ga.initial().map((g) => ({ g, parent: null }));
  let best = null, evals = 0;
  const t0 = Date.now();
  for (let gen = 0; gen < conf.generations; gen++) {
    const scored = await Promise.all(pop.map(async (ind) => {
      const design = ga.decode(ind.g);
      if (ind.parent) return { g: ind.g, design, result: ind.parent.result, fitness: ind.parent.fitness, elite: true };
      const result = await pool.run({ design, cfg, grid });
      evals++;
      return { g: ind.g, design, result, fitness: result.fitness };
    }));
    scored.sort((a, b) => b.fitness - a.fitness);
    if (!best || scored[0].fitness > best.fitness) best = scored[0];
    const mean = scored.reduce((s, x) => s + x.fitness, 0) / scored.length;
    fs.appendFileSync(logFile, JSON.stringify({ type: "gen", gen, best: scored[0].fitness, mean, median: scored[scored.length >> 1].fitness, individuals: scored.map((x) => ({ g: x.g.map((v) => +v.toFixed(4)), fitness: x.fitness, elite: !!x.elite, result: x.result, design: x.design })) }) + "\n");
    console.log(`gen ${gen}: best ${scored[0].fitness.toFixed(5)} mean ${mean.toFixed(5)} (λ ${scored[0].result.lam.toFixed(3)}, 回転 ${scored[0].result.revsTotal.toFixed(2)}, C_P ${scored[0].result.cp.toFixed(4)}, N ${scored[0].design.nBlades})  evals ${evals}  ${((Date.now() - t0) / 60000).toFixed(1)} min`);
    if (gen < conf.generations - 1) pop = ga.next(scored, gen);
  }
  fs.writeFileSync(path.join(DATA, `ga_${name}_best.json`), JSON.stringify({ name, conf, cfg, grid, fitness: best.fitness, result: best.result, design: best.design, genome: best.g }, null, 1) + "\n");
  pool.close();
})();
