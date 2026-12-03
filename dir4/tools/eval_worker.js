// GA の評価を担当する子プロセス。親 (ga.js / validate.js) から { id, design, cfg, grid } を受け取り、結果を返す。
const { loadCore } = require("./core.js");
const C = loadCore();
let sim = null, simKey = "";
process.on("message", (m) => {
  const key = JSON.stringify(m.grid);
  if (key !== simKey) { sim = C.createSim(m.grid.nx, m.grid.ny, { xmax: m.grid.xmax }); simKey = key; }
  const t0 = Date.now();
  const ev = C.createEvaluation(sim, m.design, m.cfg);
  const series = m.series ? [] : null;
  let next = 0;
  for (;;) {
    const done = ev.advance(series ? 20 : 2000);
    if (series && sim.S.tStar >= next) { next = sim.S.tStar + 0.25; series.push([+sim.S.tStar.toFixed(2), +((sim.S.omega * m.cfg.radius) / m.cfg.Uinf).toFixed(4), +sim.S.cd.toFixed(3), +sim.S.cl.toFixed(3)]); }
    if (done) break;
  }
  const r = ev.result();
  r.sec = (Date.now() - t0) / 1000;
  if (series) r.series = series;
  process.send({ id: m.id, result: r });
});
