// 並列バッチ実行: node batch.js cases.jsonl out.jsonl [並列数]
//   cases.jsonl の各行: {"tEnd":80,"NX":320,"params":{...}}   （"tag" など任意のキーは結果にそのまま引き継ぐ）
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
    execFile("node", [path.join(__dirname, "run.js"), JSON.stringify(c.params), String(c.tEnd || 100), String(c.NX || 320)],
      { maxBuffer: 1 << 26 }, (err, stdout, stderr) => {
        running--; done++;
        results[k] = err ? { ...c, error: String(stderr || err).slice(0, 300) } : { ...c, ...JSON.parse(stdout) };
        if (done === cases.length) fs.writeFileSync(outPath, results.map((r) => JSON.stringify(r)).join("\n") + "\n");
        else launch();
      });
  }
}
launch();
