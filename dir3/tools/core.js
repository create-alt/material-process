// dir2/index.html から計算コア（SIM-CORE-BEGIN 〜 END）をそのまま取り出して Node で使う。
// ブラウザで動くものと完全に同じコードで数値実験を行うためのローダ。
const fs = require("fs");
const path = require("path");
function loadCore(htmlPath) {
  const html = fs.readFileSync(htmlPath || path.join(__dirname, "..", "..", "dir2", "index.html"), "utf8");
  const a = html.indexOf("// ==SIM-CORE-BEGIN==");
  const b = html.indexOf("// ==SIM-CORE-END==");
  if (a < 0 || b < 0) throw new Error("core markers not found");
  return new Function(html.slice(a, b) + "\nreturn createSim;")();
}
module.exports = { loadCore };
