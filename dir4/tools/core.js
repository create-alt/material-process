// dir4/index.html から計算コア（シミュレータ + 自由形状 + 評価 + GA）を取り出して Node で使う。
const fs = require("fs");
const path = require("path");
function loadCore(file) {
  const html = fs.readFileSync(file || path.join(__dirname, "..", "index.html"), "utf8");
  const a = html.indexOf("// ==SIM-CORE-BEGIN=="), b = html.indexOf("// ==SIM-CORE-END==");
  if (a < 0 || b < 0) throw new Error("SIM-CORE markers not found");
  return new Function(html.slice(a, b) + "\nreturn { createSim, buildBladeShape, polygonSDF, createEvaluation, createGA };")();
}
module.exports = { loadCore };
