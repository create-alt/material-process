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
function launch() {
  while (running < Number(par || 4) && next < cases.length) {
    const k = next++, c = cases[k];
    running++;
    execFile("node", [path.join(__dirname, "run.js"), JSON.stringify(c)],
      { maxBuffer: 1 << 26 }, (err, stdout, stderr) => {
        running--; done++;
        results[k] = err ? { ...c, error: String(stderr || err).slice(0, 300) } : { ...c, ...JSON.parse(stdout) };
        fs.writeFileSync(outPath, results.filter(Boolean).map((r) => JSON.stringify(r)).join("\n") + "\n");
        if (done === cases.length) fs.writeFileSync(outPath + ".done", new Date().toISOString() + "\n");
        else launch();
      });
  }
}
launch();
