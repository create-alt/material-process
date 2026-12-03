// 結果 JSONL を見やすく表示: node show.js out.jsonl
const fs = require("fs");
for (const l of fs.readFileSync(process.argv[2], "utf8").trim().split("\n")) {
  const r = JSON.parse(l);
  if (r.error) { console.log("ERROR", JSON.stringify(r.params), r.error); continue; }
  const ps = JSON.stringify(r.params).replace(/"/g, "").replace(/shape:rotor,|shape:/g, "");
  console.log(`${ps} NX${r.NX}${r.nan ? " NaN!" : ""} | CD ${r.cdMean}±${r.cdAmp} CL ${r.clMean}±${r.clAmp} CM ${r.cmMean} St ${r.St} | λ ${r.lamMean}±${r.lamAmp} CP ${r.cp} | δ ${r.dispMean}±${r.dispAmp} blown ${r.blown}`);
}
