// 条件ごとに seed を変えて繰り返し実行し、結果の表を作る
//   node tools/experiments.js            … 100 seed × 300 世代（既定）
//   node tools/experiments.js 200 500    … 200 seed × 500 世代
const fs = require('fs');
const path = require('path');
const L = require('./core.js');

const SEEDS = +process.argv[2] || 100;
const GENS = +process.argv[3] || 300;

const CONDITIONS = [
  ['基本（N=4, M=4, 集団 100, 変異 2%）', {}],
  ['餌場 2 か所（N=M=2）', { N: 2, M: 2 }],
  ['餌場 3 か所（N=M=3）', { N: 3, M: 3 }],
  ['餌場 6 か所（N=M=6）', { N: 6, M: 6 }],
  ['餌場 8 か所（N=M=8）', { N: 8, M: 8 }],
  ['受信者だけに加点', { credit: 'receiver' }],
  ['送信者だけに加点', { credit: 'sender' }],
  ['通信を遮断', { channel: 'blocked' }],
  ['突然変異なし', { mut: 0 }],
  ['突然変異 0.5%', { mut: 0.005 }],
  ['突然変異 10%', { mut: 0.1 }],
  ['突然変異 20%', { mut: 0.2 }],
  ['交叉なし', { cross: false }],
  ['16 個体 × 8 世代', { pop: 16 }, 8],
  ['16 個体', { pop: 16 }],
  ['400 個体', { pop: 400 }],
  ['信号が 1 種類足りない（M=3）', { M: 3 }],
  ['信号が 2 種類余る（M=6）', { M: 6 }],
  ['餌の出やすさに偏り（0.5）', { skew: 0.5 }],
  ['聞き誤り 10%', { noise: 0.1 }],
  ['相手は自分自身', { structure: 'self' }],
  ['格子（100 個体）', { structure: 'grid' }],
  ['格子（400 個体）', { structure: 'grid', pop: 400 }],
  ['格子（400 個体）+ 受信者だけに加点', { structure: 'grid', pop: 400, credit: 'receiver' }],
];

const rows = [];
for (const [label, patch, gens] of CONDITIONS) {
  const g = gens || GENS, results = [];
  for (let s = 1; s <= SEEDS; s++) results.push(L.runOnce(Object.assign({}, patch, { seed: s }), g));
  const sm = L.summarize(results, patch.N || L.DEFAULTS.N);
  const chance = Math.max(...L.stateProbs(patch.N || L.DEFAULTS.N, patch.skew || 0));
  rows.push({ label, patch, generations: g, seeds: SEEDS, chance, ...sm });
  console.error(`${label}: 完全 ${sm.full} / partial ${sm.partial} / なし ${sm.none} / その他 ${sm.other}  成功率 ${(sm.meanPi * 100).toFixed(1)}%`);
}

const pct = (v) => (v * 100).toFixed(1) + '%';
const md = [
  `| 条件 | 世代数 | 完全な符号 | partial pooling | 通信なし | その他 | 平均成功率 | 集団全体の相手との成功率 | 偶然水準 | I(餌場; 信号) | 到達世代（中央値） |`,
  `| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |`,
  ...rows.map((r) => `| ${r.label} | ${r.generations} | ${r.full} | ${r.partial} | ${r.none} | ${r.other} | ${pct(r.meanPi)} | ${pct(r.meanPiMix)} | ${pct(r.chance)} | ${r.meanIsm.toFixed(2)} bit | ${r.everReached ? `${r.medianReached}（${r.everReached} 回）` : '到達なし'} |`),
].join('\n');

const out = path.resolve(__dirname, '..', 'data');
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'experiments.json'), JSON.stringify({ seeds: SEEDS, generations: GENS, rows }, null, 1) + '\n');
fs.writeFileSync(path.join(out, 'experiments.md'), md + '\n');
console.log(md);
