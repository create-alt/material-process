// 並列バッチ実行: node batch.js cases.jsonl out.jsonl [並列数]
//   cases.jsonl の各行: {"tag":"...","tEnd":80,"NX":320,"tFrom":40,"params":{...},"series":true}   （"tag" など任意のキーは結果にそのまま引き継ぐ）
//   終わったケースから順に out.jsonl へ書き出し、全部終わると out.jsonl.done を作る。
const fs = require("fs");
const path = require("path");
const { execFile } = require("child_process");
const [casesPath, outPath, par] = process.argv.slice(2);
const cases = fs.readFileSync(casesPath, "utf8").split("\n").filter((l) => l.trim() && !l.startsWith("#")).map((l) => JSON.parse(l));
const results = new Array(cases.length);
let next = 0, running = 0, done = 0;
// レジューム: 既に out.jsonl にある同一ケース（tag・name・params・tEnd・NX が一致）は計算し直さない
const keyOf = (c) => JSON.stringify([c.tag, c.name, c.params, c.tEnd, c.NX || 320, !!c.series]);
if (fs.existsSync(outPath)) {
  const prev = new Map();
  for (const l of fs.readFileSync(outPath, "utf8").split("\n").filter(Boolean)) { const r = JSON.parse(l); if (!r.error) prev.set(keyOf(r), r); }
  cases.forEach((c, k) => { const r = prev.get(keyOf(c)); if (r) { results[k] = r; done++; } });
  console.log(`resume: ${done} of ${cases.length} cases already done`);
}
function launch() {
  while (running < Number(par || 4) && next < cases.length) {
    const k = next++, c = cases[k];
    if (results[k]) continue;
    running++;
    execFile("node", [path.join(__dirname, "run.js"), JSON.stringify(c)],
      { maxBuffer: 1 << 26 }, (err, stdout, stderr) => {
        running--; done++;
        results[k] = err ? { ...c, error: String(stderr || err).slice(0, 300) } : { ...c, ...JSON.parse(stdout) };
        fs.writeFileSync(outPath, results.filter(Boolean).map((r) => JSON.stringify(r)).join("\n") + "\n");
        if (done === cases.length) fs.writeFileSync(outPath + ".done", new Date().toISOString() + "\n");
        else if (done === cases.length) fs.writeFileSync(outPath + ".done", new Date().toISOString() + "\n");
launch();
      });
  }
}
if (done === cases.length) fs.writeFileSync(outPath + ".done", new Date().toISOString() + "\n");
launch();
