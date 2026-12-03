// SVG を PNG に変換して目視確認する:  node svg2png.js in.svg out.png
const fs = require("fs");
const { chromium } = require("playwright");
(async () => {
  const [inp, outp] = process.argv.slice(2);
  const svg = fs.readFileSync(inp, "utf8");
  const m = svg.match(/viewBox="0 0 (\d+) (\d+)"/);
  const b = await chromium.launch();
  const page = await b.newPage({ viewport: { width: +m[1], height: +m[2] }, deviceScaleFactor: 1 });
  await page.setContent(`<body style="margin:0">${svg}</body>`);
  await page.screenshot({ path: outp });
  await b.close();
})();
