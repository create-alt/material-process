// GA の最良形状 (data/ga_<name>_best.json) を index.html の「GA 最適形状」プリセットに埋め込む:  node embed.js [name]
const fs = require("fs");
const path = require("path");
const name = process.argv[2] || "spin";
const best = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "data", `ga_${name}_best.json`), "utf8"));
const file = path.join(__dirname, "..", "index.html");
const html = fs.readFileSync(file, "utf8");
const round = (o) => JSON.parse(JSON.stringify(o, (k, v) => (typeof v === "number" ? +v.toFixed(4) : v)));
const preset = { radius: best.cfg.radius, deflector: best.cfg.deflector, label: `${best.conf.pop} 個体 × ${best.generationsDone || best.conf.generations} 世代, 適応度 ${best.fitness.toFixed(4)}`, design: round(best.design) };
const re = /\/\*GA_PRESET_BEGIN\*\/[\s\S]*?\/\*GA_PRESET_END\*\//;
if (!re.test(html)) throw new Error("GA_PRESET marker not found");
fs.writeFileSync(file, html.replace(re, `/*GA_PRESET_BEGIN*/${JSON.stringify(preset)}/*GA_PRESET_END*/`));
console.log("embedded:", preset.label);
