// index.html に埋め込まれた計算コア（==CORE-BEGIN== 〜 ==CORE-END==）を取り出して Node.js で使う
const fs = require('fs');
const path = require('path');
const html = fs.readFileSync(path.resolve(__dirname, '..', 'index.html'), 'utf8');
const a = html.indexOf('// ==CORE-BEGIN==');
const b = html.indexOf('// ==CORE-END==');
if (a < 0 || b < 0) throw new Error('index.html に計算コアの目印が見つかりません');
module.exports = new Function(html.slice(a, b) + '\nreturn Lewis;')();
