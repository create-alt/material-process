#!/usr/bin/env node
/* src/ の CSS と JS を 1 枚の index.html にまとめる。使い方: node tools/build.js */
'use strict';
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), src = f => path.join(root, 'src', f);
const ORDER = ['engine.js', 'netlist.js', 'parts.js', 'modules.js', 'sim.js', 'gallery.js', 'papers.js', 'help.js', 'ui_editor.js', 'ui_panels.js'];
let js = '';
for (const f of ORDER) {
  if (!fs.existsSync(src(f))) { console.warn('（なし）' + f); continue; }
  js += `\n/* ===== ${f} ===== */\n` + fs.readFileSync(src(f), 'utf8').replace(/<\/script/gi, '<\\/script');
}
js += '\nNNC.boot();\n';
const html = fs.readFileSync(src('index.html'), 'utf8')
  .replace('/*STYLE*/', () => fs.readFileSync(src('style.css'), 'utf8'))
  .replace('/*SCRIPT*/', () => js);
fs.writeFileSync(path.join(root, 'index.html'), html);
console.log('index.html: ' + (html.length / 1024).toFixed(0) + ' KB');
