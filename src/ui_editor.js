/* ============================================================================
 * ui_editor.js — 回路図エディタ（描画・配線・部品の配置・説明パネル）
 * ========================================================================== */
(function () {
'use strict';
const NNC = window.NNC;
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const snap = v => Math.round(v / 10) * 10;

const A = NNC.app = {
  doc: { parts: [], wires: [], modules: {}, task: 'xor', protocol: NNC.defaultProtocol(), name: '' },
  lib: {}, path: [], sel: new Set(), selWire: -1,
  view: { x: 40, y: 20, k: 1 }, placing: null, drag: null,
  undo: [], redo: [], runner: null, running: false, live: [], vmax: 1,
  listeners: { change: [], select: [], render: [] }
};
const emit = (ev, arg) => A.listeners[ev].forEach(f => f(arg));
A.on = (ev, f) => A.listeners[ev].push(f);

function rebuildLib() { A.lib = Object.assign({}, NNC.MODULES, A.doc.modules || {}); }

/** いま見ている回路図（トップか、モジュールの中か） */
function cur() {
  let d = A.doc, prefix = '', readonly = false, mod = null;
  for (const e of A.path) {
    if (e.def) { mod = A.lib[e.def]; d = mod.doc; prefix = null; continue; }
    const q = d.parts.find(p => p.id === e.id);
    if (!q) break;
    mod = A.lib[q.type.slice(2)];
    d = NNC.moduleDoc(A.lib, q.type, q.p);
    if (prefix !== null) prefix += q.id + '/';
    if (!mod || mod.builtin || mod.build) readonly = true;
    e.name = mod ? mod.name : q.type;
  }
  return { doc: d, prefix, readonly, mod };
}
A.cur = cur;

/* ---------------------------------------------------------------------------
 * 変更の記録（元に戻す）
 * ------------------------------------------------------------------------- */
function snapshot() { return JSON.stringify({ parts: A.doc.parts, wires: A.doc.wires, modules: A.doc.modules, protocol: A.doc.protocol, task: A.doc.task, name: A.doc.name }); }
function pushUndo() { A.undo.push(snapshot()); if (A.undo.length > 60) A.undo.shift(); A.redo.length = 0; }
function restore(s) {
  const o = JSON.parse(s);
  Object.assign(A.doc, o);
  rebuildLib(); A.sel.clear(); A.selWire = -1;
  for (const k in A.lib) if (A.lib[k]._cache) A.lib[k]._cache = null;
  changed(true);
}
A.undoOp = () => { if (!A.undo.length) return; A.redo.push(snapshot()); restore(A.undo.pop()); };
A.redoOp = () => { if (!A.redo.length) return; A.undo.push(snapshot()); restore(A.redo.pop()); };
/** 回路が変わったことを知らせる。structural=true なら回路を組み直す */
function changed(structural) { emit('change', { structural: structural !== false }); render(); }
A.changed = changed; A.pushUndo = pushUndo;

/* ---------------------------------------------------------------------------
 * 描画
 * ------------------------------------------------------------------------- */
const DIR = [[1, 0], [0, 1], [-1, 0], [0, -1]];
function vcolor(v, vmax) {
  let t = Math.max(-1, Math.min(1, v / (vmax || 1)));
  const a = Math.pow(Math.abs(t), 0.65);
  const g = [158, 163, 171], c = t < 0 ? [23, 87, 172] : [200, 44, 45];
  return `rgb(${Math.round(g[0] + (c[0] - g[0]) * a)},${Math.round(g[1] + (c[1] - g[1]) * a)},${Math.round(g[2] + (c[2] - g[2]) * a)})`;
}
NNC.vcolor = vcolor;

function termXY(d, ref, pm) {
  const i = ref.indexOf('.'), q = pm.get(ref.slice(0, i));
  return q ? NNC.termPos(q, ref.slice(i + 1), A.lib) : null;
}
function wirePts(d, w, pm) {
  const a = termXY(d, w.a, pm), b = termXY(d, w.b, pm);
  if (!a || !b) return null;
  let via = w.via;
  if (!via) {
    if (w.s || a[0] === b[0] || a[1] === b[1]) via = [];
    else { const mx = snap((a[0] + b[0]) / 2); via = [[mx, a[1]], [mx, b[1]]]; }
  }
  const raw = [a].concat(via, [b]);
  if (w.s) return raw;
  // 斜めの線ができないように、折れ点を補う（横 → 縦の順）
  const out = [raw[0]];
  for (let i = 1; i < raw.length; i++) { const p = out[out.length - 1], q = raw[i]; if (p[0] !== q[0] && p[1] !== q[1]) out.push(i === raw.length - 1 && via.length ? [p[0], q[1]] : [q[0], p[1]]); out.push(q); }
  return out;
}

function wrapName(s, max) {
  if (s.length <= max) return [s];
  const cut = s.indexOf('（');
  if (cut > 0 && cut <= max + 2) return [s.slice(0, cut), s.slice(cut)];
  return [s.slice(0, max), s.slice(max)];
}

function partSVG(q, ghost) {
  const g = NNC.partGeom(q, A.lib), rot = ((q.rot || 0) % 4 + 4) % 4;
  const bx = g.box, sel = A.sel.has(q.id);
  let inner = '', labels = '', cls = 'part' + (sel ? ' sel' : '') + (ghost ? ' ghost' : '');
  if (g.module) {
    const m = g.module, hw = bx[2], hh = bx[3];
    inner += `<rect class="modbox ${m.builtin ? (m.cat || '') : 'user'}" x="${-hw}" y="${-hh + 2}" width="${2 * hw}" height="${2 * hh - 4}" rx="5"/>`;
    for (const pn of g.pins) {
      const ix = pn.side === 'L' ? -hw : pn.side === 'R' ? hw : pn.x, iy = pn.side === 'T' ? -hh + 2 : pn.side === 'B' ? hh - 2 : pn.y;
      inner += `<path class="sym" d="M${pn.x} ${pn.y}L${ix} ${iy}"/>`;
      const tx = pn.side === 'L' ? -hw + 3 : pn.side === 'R' ? hw - 3 : pn.x, ty = pn.side === 'T' ? -hh + 12 : pn.side === 'B' ? hh - 6 : pn.y + 3;
      inner += `<text class="pinname" x="${tx}" y="${ty}" text-anchor="${pn.side === 'L' ? 'start' : pn.side === 'R' ? 'end' : 'middle'}">${esc(pn.name)}</text>`;
    }
    const sh = typeof m.short === 'function' ? m.short(Object.assign({}, m.defaults, q.p)) : (m.short || m.name);
    if (hh >= 40) inner += `<text class="modname" x="0" y="${-hh - 3}">${esc(sh)}</text>`;
    else { const mx = Math.max(3, Math.floor((2 * hw - 40) / 10)); inner += `<text class="modname" x="0" y="${g.pins.length ? -3 : 4}">${esc(sh.length > mx ? sh.slice(0, mx - 1) + '…' : sh)}</text>`; }
    inner += `<g class="mstate" data-ms="${esc(q.id)}"></g>`;
  } else if (q.type === 'TEXT') {
    return `<text class="txtpart${sel ? ' sel' : ''} part" data-id="${esc(q.id)}" x="${q.x}" y="${q.y}" font-size="${q.p.size || 12}" ${sel ? 'fill="#257de0"' : ''}>${esc(q.p.text || '')}</text>`;
  } else if (q.type === 'NET' || q.type === 'PORT') {
    const d0 = q.type === 'PORT' ? DIR[(rot + 2) % 4] : DIR[rot];
    const name = (q.type === 'NET' && q.p.global ? '◆ ' : '') + (q.p.name || '');
    const w = Math.max(18, name.length * 6.6 + 10), col = q.type === 'PORT' ? '#1b64be' : (q.p.global ? '#6a4ce2' : '#00796b');
    const cx = d0[0] * (8 + w / 2), cy = d0[1] * 16;
    const lab = `<g transform="translate(${q.x},${q.y})" class="${cls}" data-id="${esc(q.id)}"><path d="M0 0L${d0[0] * 8} ${d0[1] * 8}" stroke="${col}" stroke-width="1.5"/><rect x="${cx - w / 2}" y="${cy - 8}" width="${w}" height="16" rx="${q.type === 'PORT' ? 2 : 8}" fill="${q.type === 'PORT' ? '#eaf3ff' : '#fff'}" stroke="${col}" stroke-width="1.3"/><text x="${cx}" y="${cy + 3.5}" text-anchor="middle" font-size="10" font-weight="600" fill="${col}" style="pointer-events:none">${esc(name)}</text>${sel ? `<rect x="${cx - w / 2 - 3}" y="${cy - 11}" width="${w + 6}" height="22" fill="none" stroke="#257de0" stroke-dasharray="3 2"/>` : ''}<circle class="term" data-term="t" data-part="${esc(q.id)}" r="3"/></g>`;
    return lab;
  } else {
    const def = g.def;
    if (!def) return '';
    inner += `<g class="sym">${def.svg(q.p || {})}</g>`;
    const tint = def.tint && def.tint(q.p || {});
    if (tint) cls += ' tint-' + tint;
    if (def.label) {
      const lp = def.labelPos || [0, bx[3] + 11];
      const [lx, ly] = NNC.rotPt(lp[0], lp[1], rot);
      const anchor = Math.abs(lx) < 8 ? 'middle' : (lx > 0 ? 'start' : 'end');
      labels += `<text class="plabel" x="${q.x + lx}" y="${q.y + ly + (ly < -6 ? -2 : (Math.abs(ly) <= 6 ? 3 : 4))}" text-anchor="${anchor}">${esc(def.label(q.p || {}))}</text>`;
    }
    if (def.live) labels += `<text class="plive" data-live="${esc(q.id)}" x="${q.x + 14}" y="${q.y - 28}"></text>`;
    if (def.state && !ghost) labels += `<g data-st="${esc(q.id)}" transform="translate(${q.x - 12},${q.y + (rot % 2 ? 0 : bx[3] + 2)})"></g>`;
    if ((q.type === 'PROBE' || q.type === 'DPROBE') && q.p.name) labels += `<text class="pname" x="${q.x + 14}" y="${q.y - 40}">${esc(q.p.name)}</text>`;
  }
  let terms = '';
  for (const t in g.terms) terms += `<circle class="term" data-term="${esc(t)}" data-part="${esc(q.id)}" cx="${g.terms[t][0]}" cy="${g.terms[t][1]}" r="3"/>`;
  return `<g class="${cls}" data-id="${esc(q.id)}" transform="translate(${q.x},${q.y}) rotate(${rot * 90})"><rect class="hitbox" x="${bx[0] - 3}" y="${bx[1] - 3}" width="${bx[2] - bx[0] + 6}" height="${bx[3] - bx[1] + 6}" rx="3"/>${inner}${terms}</g>${labels}`;
}
NNC.partSVG = partSVG;

/** 回路図 1 枚を、編集画面とは別の SVG（見るだけ）として描く */
NNC.docSVG = function (d) {
  const pm = new Map(d.parts.map(q => [q.id, q])), keep = A.sel, keepW = A.selWire;
  A.sel = new Set(); A.selWire = -1;
  let ws = '', ps = '', x1 = 1e9, y1 = 1e9, x2 = -1e9, y2 = -1e9;
  const ext = (x, y) => { if (x < x1) x1 = x; if (x > x2) x2 = x; if (y < y1) y1 = y; if (y > y2) y2 = y; };
  try {
    d.wires.forEach(w => { const pts = wirePts(d, w, pm); if (!pts) return; pts.forEach(p => ext(p[0], p[1])); ws += `<path class="wire" d="M${pts.map(p => p[0] + ' ' + p[1]).join('L')}"/>`; });
    for (const q of d.parts) {
      const g = NNC.partGeom(q, A.lib), b = g.box, r = (q.rot || 0) % 2;
      const hw = Math.max(Math.abs(r ? b[1] : b[0]), Math.abs(r ? b[3] : b[2])) + 14, hh = Math.max(Math.abs(r ? b[0] : b[1]), Math.abs(r ? b[2] : b[3])) + 14;
      const ex = q.type === 'TEXT' ? (q.p.text || '').length * (q.p.size || 12) : (q.type === 'NET' || q.type === 'PORT' ? 60 : 30);
      ext(q.x - hw - (q.type === 'PORT' ? ex : 0), q.y - hh - 16); ext(q.x + hw + ex, q.y + hh + 4);
      let h = partSVG(q);
      if (q.type.startsWith('M:')) h = h.replace('class="part', 'class="part ismod');
      ps += h;
    }
  } finally { A.sel = keep; A.selWire = keepW; }
  if (x1 > x2) { x1 = 0; y1 = 0; x2 = 200; y2 = 100; }
  const box = [x1 - 20, y1 - 20, x2 - x1 + 40, y2 - y1 + 40];
  return { box, svg: `<svg viewBox="${box.join(' ')}" preserveAspectRatio="xMidYMid meet"><g>${ws}</g><g>${ps}</g></svg>` };
};

function render() {
  const c = cur(), d = c.doc;
  const pm = new Map(d.parts.map(q => [q.id, q]));
  A.pm = pm;
  let ws = '';
  d.wires.forEach((w, i) => {
    const pts = wirePts(d, w, pm);
    if (!pts) return;
    const path = 'M' + pts.map(p => p[0] + ' ' + p[1]).join('L');
    ws += `<path class="wire${A.selWire === i ? ' sel' : ''}" data-w="${i}" d="${path}"/><path class="wire-hit" data-w="${i}" d="${path}"/>`;
  });
  $('#g-wires').innerHTML = ws;
  $('#g-parts').innerHTML = d.parts.map(q => partSVG(q)).join('');
  $('#world').setAttribute('transform', `translate(${A.view.x},${A.view.y}) scale(${A.view.k})`);
  renderCrumbs(c);
  const ro = $('#readonly-note');
  ro.hidden = !c.readonly;
  if (c.readonly) ro.textContent = 'これは用意されたモジュールの中身です（見るだけ。書き換えたいときは部品をコピーして自作モジュールに貼り付けてください）';
  bindLive(c);
  emit('render', c);
}
A.render = render;

function renderCrumbs(c) {
  let h = A.path.length ? `<button data-c="0">トップ</button>` : `<span class="cur">トップ（全体の回路）</span>`;
  A.path.forEach((e, i) => {
    const nm = e.def ? (A.lib[e.def] ? A.lib[e.def].name + '（定義）' : e.def) : ((e.name || '') + ' ' + e.id);
    h += `<span class="sep">›</span>` + (i === A.path.length - 1 ? `<span class="cur">${esc(nm)}</span>` : `<button data-c="${i + 1}">${esc(nm)}</button>`);
  });
  $('#crumbs').innerHTML = h;
}

/* --- 回路の今の値を図に映す ---------------------------------------------- */
function bindLive(c) {
  A.live = [];
  const r = A.runner;
  if (!r || c.prefix === null) return;
  const pre = c.prefix, d = c.doc;
  document.querySelectorAll('#g-wires .wire').forEach(el => {
    const w = d.wires[+el.dataset.w];
    const net = r.flat.keyNet(pre + w.a);
    if (net >= 0) A.live.push({ kind: 'w', el, net });
  });
  const stByTop = new Map(), stById = new Map();
  r.states.forEach((s, i) => { stById.set(s.id, i); if (!stByTop.has(s.top)) stByTop.set(s.top, []); stByTop.get(s.top).push(i); });
  for (const q of d.parts) {
    if (q.type === 'PROBE' || q.type === 'DPROBE') {
      const el = document.querySelector(`[data-live="${CSS.escape(q.id)}"]`);
      const n1 = r.flat.keyNet(pre + q.id + (q.type === 'PROBE' ? '.t' : '.p')), n2 = q.type === 'DPROBE' ? r.flat.keyNet(pre + q.id + '.n') : -1;
      if (el && n1 >= 0) A.live.push({ kind: 'p', el, n1, n2 });
    } else if (q.type.startsWith('M:')) {
      const el = document.querySelector(`[data-ms="${CSS.escape(q.id)}"]`);
      // このモジュール（の中）にある状態
      let idx = [];
      const full = pre + q.id + '/';
      r.states.forEach((s, i) => { if (s.id.startsWith(full)) idx.push(i); });
      if (el && idx.length) {
        const g = NNC.partGeom(q, A.lib), m = g.module;
        let rows = 1, cols = idx.length;
        if (m.grid) { const gr = m.grid(Object.assign({}, m.defaults, q.p)); if (gr[0] * gr[1] === idx.length) { rows = gr[0]; cols = gr[1]; } }
        const hw = g.box[2], hh = g.box[3];
        let cells = '';
        if (idx.length === 1) {
          cells = `<rect class="statebar-bg" x="${-hw + 26}" y="${hh - 11}" width="${2 * hw - 52}" height="5" rx="2"/><rect class="statebar" x="${-hw + 26}" y="${hh - 11}" width="0" height="5" rx="2"/><text class="pinname" x="0" y="${hh - 14}" text-anchor="middle"></text>`;
          el.innerHTML = cells;
          A.live.push({ kind: 'bar', bar: el.children[1], txt: el.children[2], w: 2 * hw - 52, i: idx[0] });
        } else {
          const availW = 2 * hw - 56, availH = Math.max(8, 2 * hh - 44);
          const cs = Math.max(3, Math.min(12, Math.floor(Math.min(availW / cols, availH / rows))));
          const ox = -cols * cs / 2, oy = hh - 8 - rows * cs;
          for (let a = 0; a < rows; a++) for (let b = 0; b < cols; b++) cells += `<rect x="${ox + b * cs}" y="${oy + a * cs}" width="${cs - 1}" height="${cs - 1}" fill="#eee"/>`;
          el.innerHTML = cells;
          A.live.push({ kind: 'grid', cells: Array.from(el.children), idx });
        }
      }
    } else {
      const el = document.querySelector(`[data-st="${CSS.escape(q.id)}"]`);
      const si = stById.get(pre + q.id);
      if (el && si !== undefined) {
        el.innerHTML = `<rect class="statebar-bg" width="24" height="4" rx="2"/><rect class="statebar" width="0" height="4" rx="2"/>`;
        A.live.push({ kind: 'bar', bar: el.children[1], w: 24, i: si });
      }
    }
  }
}
function seqColor(f) { // 単色の濃淡（薄い→濃い）
  const a = [233, 242, 253], b = [14, 61, 126];
  f = Math.max(0, Math.min(1, f));
  return `rgb(${Math.round(a[0] + (b[0] - a[0]) * f)},${Math.round(a[1] + (b[1] - a[1]) * f)},${Math.round(a[2] + (b[2] - a[2]) * f)})`;
}
NNC.seqColor = seqColor;
A.updateLive = function () {
  const r = A.runner;
  if (!r || !A.live.length) return;
  const ck = r.ckt;
  let vm = 1e-3;
  for (const L of A.live) if (L.kind === 'w') { const v = Math.abs(ck.v(L.net)); if (v > vm) vm = v; }
  A.vmax = A.vmax * 0.9 + vm * 0.1;
  if (vm > A.vmax) A.vmax = vm;
  const sv = r.stateValues();
  for (const L of A.live) {
    if (L.kind === 'w') { const col = vcolor(ck.v(L.net), A.vmax); if (L.c !== col) { L.el.style.stroke = col; L.c = col; } }
    else if (L.kind === 'p') { const v = ck.v(L.n1) - (L.n2 >= 0 ? ck.v(L.n2) : 0); L.el.textContent = NNC.fmt(v, 3) + 'V'; }
    else if (L.kind === 'bar') { const s = sv[L.i]; L.bar.setAttribute('width', (L.w * s.frac).toFixed(1)); if (L.txt) L.txt.textContent = s.label + ' = ' + NNC.fmt(s.value, 3) + s.unit; }
    else if (L.kind === 'grid') { for (let k = 0; k < L.idx.length; k++) L.cells[k].setAttribute('fill', seqColor(sv[L.idx[k]].frac)); }
  }
  const lg = $('#legend-v');
  const txt = `−${NNC.fmt(A.vmax, 2)}V <span class="bar"></span> +${NNC.fmt(A.vmax, 2)}V`;
  if (lg.dataset.t !== txt) { lg.dataset.t = txt; lg.innerHTML = '配線の色 = 電圧　' + txt; }
};

/* ---------------------------------------------------------------------------
 * 操作
 * ------------------------------------------------------------------------- */
const cv = $('#cv');
function toWorld(e) { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left - A.view.x) / A.view.k, (e.clientY - r.top - A.view.y) / A.view.k]; }
function newId(d, type) {
  const base = type.startsWith('M:') ? 'U' : (type === 'NET' ? 'n' : type === 'NODE' ? 'j' : type[0]);
  const used = new Set(d.parts.map(p => p.id));
  for (let i = 1; ; i++) if (!used.has(base + i)) return base + i;
}
function defaultParams(type) {
  const p = {};
  if (type.startsWith('M:')) { const m = A.lib[type.slice(2)]; if (m && m.defaults) Object.assign(p, m.defaults); return p; }
  const d = NNC.PARTS[type];
  if (d) for (const f of d.params) if (f.def !== undefined) p[f.key] = f.def;
  return p;
}
function setHint(s) { $('#hint').textContent = s || '部品: クリックで選択、ドラッグで移動、ダブルクリックでモジュールの中へ ／ 端子（白い丸）からドラッグで配線 ／ 何もない所をドラッグで画面移動、ホイールで拡大縮小'; }

A.startPlacing = function (type, params) {
  if (cur().readonly) { setHint('このモジュールは見るだけです。トップに戻るか、自作モジュールの中で部品を置いてください'); return; }
  A.placing = { type, p: params || defaultParams(type) };
  cv.classList.add('placing');
  setHint('回路図の上でクリックすると置けます（Esc でやめる、R で回転）');
  A.placing.rot = 0;
};
function cancelPlacing() { A.placing = null; cv.classList.remove('placing'); $('#g-over').innerHTML = ''; setHint(); document.querySelectorAll('.pal-item.on').forEach(e => e.classList.remove('on')); }

function select(ids, wire) {
  A.sel = new Set(ids || []); A.selWire = wire === undefined ? -1 : wire;
  render(); emit('select');
}
A.select = select;

cv.addEventListener('pointerdown', e => {
  cv.focus();
  const c = cur(), d = c.doc, [wx, wy] = toWorld(e);
  if (A.placing) {
    pushUndo();
    const q = { id: newId(d, A.placing.type), type: A.placing.type, x: snap(wx), y: snap(wy), rot: A.placing.rot || 0, p: JSON.parse(JSON.stringify(A.placing.p)) };
    d.parts.push(q);
    const keep = e.shiftKey;
    if (!keep) cancelPlacing();
    A.sel = new Set([q.id]); A.selWire = -1;
    changed(true); emit('select');
    return;
  }
  const tEl = e.target.closest('[data-term]');
  if (tEl && !c.readonly) {
    const ref = tEl.dataset.part + '.' + tEl.dataset.term;
    A.drag = { kind: 'wire', from: ref, p0: termXY(d, ref, A.pm) };
    cv.setPointerCapture(e.pointerId);
    return;
  }
  const pEl = e.target.closest('.part');
  if (pEl) {
    const id = pEl.dataset.id;
    if (e.shiftKey) { if (A.sel.has(id)) A.sel.delete(id); else A.sel.add(id); A.selWire = -1; render(); emit('select'); return; }
    if (!A.sel.has(id)) { A.sel = new Set([id]); A.selWire = -1; render(); emit('select'); }
    if (!c.readonly) {
      A.drag = { kind: 'move', x0: wx, y0: wy, orig: d.parts.filter(q => A.sel.has(q.id)).map(q => ({ q, x: q.x, y: q.y })), moved: false };
      cv.setPointerCapture(e.pointerId);
    }
    return;
  }
  const wEl = e.target.closest('.wire-hit');
  if (wEl) { select([], +wEl.dataset.w); return; }
  if (e.shiftKey) { A.drag = { kind: 'rubber', x0: wx, y0: wy }; }
  else { A.drag = { kind: 'pan', sx: e.clientX, sy: e.clientY, vx: A.view.x, vy: A.view.y, moved: false }; cv.classList.add('panning'); }
  cv.setPointerCapture(e.pointerId);
});

cv.addEventListener('pointermove', e => {
  const [wx, wy] = toWorld(e), dg = A.drag;
  if (A.placing) {
    const q = { id: '__ghost', type: A.placing.type, x: snap(wx), y: snap(wy), rot: A.placing.rot || 0, p: A.placing.p };
    $('#g-over').innerHTML = partSVG(q, true);
    return;
  }
  if (!dg) return;
  if (dg.kind === 'pan') {
    A.view.x = dg.vx + e.clientX - dg.sx; A.view.y = dg.vy + e.clientY - dg.sy;
    if (Math.abs(e.clientX - dg.sx) + Math.abs(e.clientY - dg.sy) > 3) dg.moved = true;
    $('#world').setAttribute('transform', `translate(${A.view.x},${A.view.y}) scale(${A.view.k})`);
  } else if (dg.kind === 'move') {
    const dx = snap(wx - dg.x0), dy = snap(wy - dg.y0);
    if (!dg.moved && (dx || dy)) { pushUndo(); dg.moved = true; }
    if (dg.moved) { for (const o of dg.orig) { o.q.x = o.x + dx; o.q.y = o.y + dy; } render(); }
  } else if (dg.kind === 'wire') {
    const p0 = dg.p0;
    document.querySelectorAll('.term.hot').forEach(t => t.classList.remove('hot'));
    const over = document.elementFromPoint(e.clientX, e.clientY);
    const t = over && over.closest && over.closest('[data-term]');
    if (t) t.classList.add('hot');
    $('#g-over').innerHTML = `<path class="newwire" d="M${p0[0]} ${p0[1]}L${wx} ${wy}"/>`;
  } else if (dg.kind === 'rubber') {
    const x = Math.min(dg.x0, wx), y = Math.min(dg.y0, wy);
    $('#g-over').innerHTML = `<rect class="rubber" x="${x}" y="${y}" width="${Math.abs(wx - dg.x0)}" height="${Math.abs(wy - dg.y0)}"/>`;
  }
});

function splitWire(d, wi, x, y) {
  const w = d.wires[wi];
  const n = { id: newId(d, 'NODE'), type: 'NODE', x: snap(x), y: snap(y), rot: 0, p: {} };
  d.parts.push(n);
  d.wires.splice(wi, 1, { a: w.a, b: n.id + '.t' }, { a: n.id + '.t', b: w.b });
  return n;
}

cv.addEventListener('pointerup', e => {
  const dg = A.drag; A.drag = null;
  cv.classList.remove('panning');
  if (!dg) return;
  const c = cur(), d = c.doc, [wx, wy] = toWorld(e);
  if (dg.kind === 'pan') { if (!dg.moved && (A.sel.size || A.selWire >= 0)) select([]); }
  else if (dg.kind === 'move') { if (dg.moved) changed(false); }
  else if (dg.kind === 'wire') {
    $('#g-over').innerHTML = '';
    const over = document.elementFromPoint(e.clientX, e.clientY);
    const t = over && over.closest && over.closest('[data-term]');
    let to = null;
    if (t) to = t.dataset.part + '.' + t.dataset.term;
    else {
      const wEl = over && over.closest && over.closest('.wire-hit');
      const far = Math.hypot(wx - dg.p0[0], wy - dg.p0[1]) > 12;
      if (wEl || far) {
        pushUndo();
        const n = wEl ? splitWire(d, +wEl.dataset.w, wx, wy) : (() => { const q = { id: newId(d, 'NODE'), type: 'NODE', x: snap(wx), y: snap(wy), rot: 0, p: {} }; d.parts.push(q); return q; })();
        d.wires.push({ a: dg.from, b: n.id + '.t' });
        changed(true);
      }
      return;
    }
    if (to && to !== dg.from && !d.wires.some(w => (w.a === dg.from && w.b === to) || (w.b === dg.from && w.a === to))) {
      pushUndo(); d.wires.push({ a: dg.from, b: to }); changed(true);
    }
  } else if (dg.kind === 'rubber') {
    $('#g-over').innerHTML = '';
    const x1 = Math.min(dg.x0, wx), x2 = Math.max(dg.x0, wx), y1 = Math.min(dg.y0, wy), y2 = Math.max(dg.y0, wy);
    select(d.parts.filter(q => q.x >= x1 && q.x <= x2 && q.y >= y1 && q.y <= y2).map(q => q.id));
  }
});

cv.addEventListener('dblclick', e => {
  const c = cur(), d = c.doc;
  const pEl = e.target.closest('.part');
  if (pEl) {
    const q = d.parts.find(p => p.id === pEl.dataset.id);
    if (q && q.type.startsWith('M:') && A.lib[q.type.slice(2)]) A.enter(q.id);
    return;
  }
  const wEl = e.target.closest('.wire-hit');
  if (wEl && !c.readonly) { const [wx, wy] = toWorld(e); pushUndo(); const n = splitWire(d, +wEl.dataset.w, wx, wy); A.sel = new Set([n.id]); A.selWire = -1; changed(true); emit('select'); }
});

cv.addEventListener('wheel', e => {
  e.preventDefault();
  const r = cv.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top;
  const k0 = A.view.k, k1 = Math.max(0.2, Math.min(4, k0 * Math.exp(-e.deltaY * 0.0015)));
  A.view.x = mx - (mx - A.view.x) * k1 / k0; A.view.y = my - (my - A.view.y) * k1 / k0; A.view.k = k1;
  $('#world').setAttribute('transform', `translate(${A.view.x},${A.view.y}) scale(${A.view.k})`);
}, { passive: false });

A.enter = function (id) { A.path.push({ id }); A.sel.clear(); A.selWire = -1; render(); A.fit(); emit('select'); };
A.goto = function (depth) { A.path.length = depth; A.sel.clear(); A.selWire = -1; render(); A.fit(); emit('select'); };
$('#crumbs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) A.goto(+b.dataset.c); });

A.fit = function () {
  const d = cur().doc;
  if (!d.parts.length) { A.view = { x: 60, y: 40, k: 1 }; render(); return; }
  let x1 = 1e9, y1 = 1e9, x2 = -1e9, y2 = -1e9;
  for (const q of d.parts) {
    const g = NNC.partGeom(q, A.lib), b = g.box, r = (q.rot || 0) % 2;
    const hw = Math.max(Math.abs(r ? b[1] : b[0]), Math.abs(r ? b[3] : b[2])) + 14, hh = Math.max(Math.abs(r ? b[0] : b[1]), Math.abs(r ? b[2] : b[3])) + 14;
    const ex = q.type === 'TEXT' ? Math.min(300, (q.p.text || '').length * 6) : (q.type === 'NET' || q.type === 'PORT' ? 60 : 0);
    x1 = Math.min(x1, q.x - hw - (q.type === 'PORT' ? ex : 0)); x2 = Math.max(x2, q.x + hw + ex); y1 = Math.min(y1, q.y - hh - 20); y2 = Math.max(y2, q.y + hh);
  }
  const r = cv.getBoundingClientRect(), W = r.width || 800, H = r.height || 600;
  const k = Math.max(0.25, Math.min(1.6, Math.min((W - 60) / (x2 - x1), (H - 70) / (y2 - y1))));
  A.view = { k, x: (W - (x1 + x2) * k) / 2, y: (H - (y1 + y2) * k) / 2 + 6 };
  render();
};

function deleteSel() {
  const c = cur(), d = c.doc;
  if (c.readonly || (!A.sel.size && A.selWire < 0)) return;
  pushUndo();
  if (A.selWire >= 0) d.wires.splice(A.selWire, 1);
  if (A.sel.size) {
    d.parts = d.parts.filter(q => !A.sel.has(q.id));
    d.wires = d.wires.filter(w => !A.sel.has(w.a.split('.')[0]) && !A.sel.has(w.b.split('.')[0]));
    writeBack(c, d);
  }
  A.sel.clear(); A.selWire = -1; changed(true); emit('select');
}
/** parts 配列を差し替えたとき、元の入れ物（トップ or 自作モジュール）に書き戻す */
function writeBack(c, d) { if (c.mod && !c.readonly) { c.mod.doc.parts = d.parts; c.mod.doc.wires = d.wires; } else if (!c.mod) { A.doc.parts = d.parts; A.doc.wires = d.wires; } }
function rotateSel() {
  if (A.placing) { A.placing.rot = ((A.placing.rot || 0) + 1) % 4; return; }
  const c = cur();
  if (c.readonly || !A.sel.size) return;
  pushUndo();
  for (const q of c.doc.parts) if (A.sel.has(q.id)) q.rot = ((q.rot || 0) + 1) % 4;
  changed(false);
}
let clip = null;
function copySel() {
  const d = cur().doc;
  if (!A.sel.size) return;
  clip = { parts: JSON.parse(JSON.stringify(d.parts.filter(q => A.sel.has(q.id)))), wires: JSON.parse(JSON.stringify(d.wires.filter(w => A.sel.has(w.a.split('.')[0]) && A.sel.has(w.b.split('.')[0])))) };
  setHint(clip.parts.length + ' 個の部品をコピーしました（Ctrl+V で貼り付け。モジュールの中で コピーして、別の回路図に貼ることもできます）');
}
function pasteClip() {
  const c = cur(), d = c.doc;
  if (c.readonly || !clip) return;
  pushUndo();
  const map = {};
  const ids = [];
  for (const q0 of clip.parts) {
    if (q0.type === 'PORT' && !c.mod) continue;
    const q = JSON.parse(JSON.stringify(q0));
    map[q0.id] = q.id = newId(d, q.type); q.x += 30; q.y += 30; d.parts.push(q); ids.push(q.id);
  }
  for (const w of clip.wires) {
    const [pa, ta] = w.a.split('.'), [pb, tb] = w.b.split('.');
    if (map[pa] && map[pb]) d.wires.push({ a: map[pa] + '.' + ta, b: map[pb] + '.' + tb, via: w.via ? w.via.map(v => [v[0] + 30, v[1] + 30]) : undefined });
  }
  A.sel = new Set(ids); A.selWire = -1; changed(true); emit('select');
}

/** 選んだ部品をまとめて自作モジュールにする */
function modularize() {
  const c = cur(), d = c.doc;
  if (c.readonly) return;
  const S = new Set([...A.sel].filter(id => { const q = d.parts.find(p => p.id === id); return q && q.type !== 'PORT'; }));
  if (!S.size) { setHint('まとめたい部品を選んでから押してください（Shift を押しながらドラッグで範囲選択）'); return; }
  const name = prompt('モジュールの名前', '自作モジュール ' + (Object.keys(A.doc.modules || {}).length + 1));
  if (!name) return;
  pushUndo();
  const inside = d.parts.filter(q => S.has(q.id));
  const cx = snap(inside.reduce((s, q) => s + q.x, 0) / inside.length), cy = snap(inside.reduce((s, q) => s + q.y, 0) / inside.length);
  const md = { parts: JSON.parse(JSON.stringify(inside)), wires: [] };
  const id = 'u' + Date.now().toString(36);
  const portOf = new Map(), outer = [];
  let pc = 0;
  for (const w of d.wires) {
    const ia = S.has(w.a.split('.')[0]), ib = S.has(w.b.split('.')[0]);
    if (ia && ib) md.wires.push(JSON.parse(JSON.stringify(w)));
    else if (ia || ib) {
      const inT = ia ? w.a : w.b, outT = ia ? w.b : w.a;
      if (!portOf.has(inT)) {
        const pos = termXY(d, inT, A.pm), left = pos[0] < cx;
        const pn = 'p' + (++pc);
        md.parts.push({ id: 'P_' + pn, type: 'PORT', x: pos[0] + (left ? -60 : 60), y: pos[1], rot: left ? 0 : 2, p: { name: pn, side: left ? 'L' : 'R', order: Math.round(pos[1]), desc: '' } });
        md.wires.push({ a: inT, b: 'P_' + pn + '.t' });
        portOf.set(inT, pn);
      }
      outer.push([outT, portOf.get(inT)]);
    }
  }
  A.doc.modules = A.doc.modules || {};
  A.doc.modules[id] = { id, name, desc: '', cat: 'user', doc: md, w: 100 };
  rebuildLib();
  d.parts = d.parts.filter(q => !S.has(q.id));
  d.wires = d.wires.filter(w => !S.has(w.a.split('.')[0]) && !S.has(w.b.split('.')[0]));
  const inst = { id: newId(d, 'M:' + id), type: 'M:' + id, x: cx, y: cy, rot: 0, p: {} };
  d.parts.push(inst);
  for (const [o, pn] of outer) d.wires.push({ a: o, b: inst.id + '.' + pn });
  writeBack(c, d);
  A.sel = new Set([inst.id]); A.selWire = -1;
  changed(true); emit('select'); A.renderPalette();
}
A.newModule = function () {
  const name = prompt('新しいモジュールの名前', '自作モジュール ' + (Object.keys(A.doc.modules || {}).length + 1));
  if (!name) return;
  pushUndo();
  const id = 'u' + Date.now().toString(36);
  A.doc.modules = A.doc.modules || {};
  A.doc.modules[id] = { id, name, desc: '', cat: 'user', w: 100, doc: { parts: [
    { id: 'P_A', type: 'PORT', x: 100, y: 160, rot: 0, p: { name: 'A', side: 'L', order: 0, desc: '' } },
    { id: 'P_B', type: 'PORT', x: 460, y: 160, rot: 2, p: { name: 'B', side: 'R', order: 0, desc: '' } }
  ], wires: [] } };
  rebuildLib(); A.renderPalette();
  A.path = [{ def: id }]; A.sel.clear(); render(); A.fit(); emit('select');
  setHint('左の部品を置いて、端子 A・B との間を配線してください。できたら上の「トップ」で戻り、左の「自作モジュール」から置けます');
};
A.editModuleDef = function (id) { A.path = [{ def: id }]; A.sel.clear(); render(); A.fit(); emit('select'); };
A.deleteModule = function (id) {
  const used = JSON.stringify(A.doc.parts).includes('"M:' + id + '"') || Object.values(A.doc.modules).some(m => m.id !== id && JSON.stringify(m.doc).includes('"M:' + id + '"'));
  if (used) { alert('このモジュールは回路の中で使われています。先に使っている部品を消してください。'); return; }
  pushUndo(); delete A.doc.modules[id]; rebuildLib(); A.path = []; A.renderPalette(); changed(true);
};

document.addEventListener('keydown', e => {
  if (e.target.matches('input, textarea, select')) return;
  if (!$('#modal').hidden) { if (e.key === 'Escape') NNC.closeModal(); return; }
  const mod = e.ctrlKey || e.metaKey;
  if (e.key === 'Escape') { if (A.placing) cancelPlacing(); else select([]); }
  else if (e.key === 'Delete' || e.key === 'Backspace') { deleteSel(); e.preventDefault(); }
  else if ((e.key === 'r' || e.key === 'R') && !mod) rotateSel();
  else if (mod && e.key.toLowerCase() === 'z') { e.shiftKey ? A.redoOp() : A.undoOp(); e.preventDefault(); }
  else if (mod && e.key.toLowerCase() === 'y') { A.redoOp(); e.preventDefault(); }
  else if (mod && e.key.toLowerCase() === 'c') copySel();
  else if (mod && e.key.toLowerCase() === 'v') pasteClip();
  else if (mod && e.key.toLowerCase() === 'a') { select(cur().doc.parts.map(q => q.id)); e.preventDefault(); }
});
$('#btn-undo').onclick = () => A.undoOp(); $('#btn-redo').onclick = () => A.redoOp();
$('#btn-rot').onclick = rotateSel; $('#btn-del').onclick = deleteSel; $('#btn-fit').onclick = () => A.fit(); $('#btn-mod').onclick = modularize;

/* ---------------------------------------------------------------------------
 * 左: 部品の一覧
 * ------------------------------------------------------------------------- */
function iconSVG(type) {
  const q = { id: 'i', type, x: 0, y: 0, rot: 0, p: defaultParams(type) };
  if (type.startsWith('M:')) return `<svg viewBox="-22 -15 44 30"><rect x="-17" y="-10" width="34" height="20" rx="3" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M-22 -4H-17M-22 4H-17M17 -4H22M17 4H22" stroke="currentColor" stroke-width="1.4"/></svg>`;
  const d = NNC.PARTS[type], b = d.box, w = Math.max(b[2] - b[0], 30) + 14, h = Math.max(b[3] - b[1], 20) + 12;
  let body = (type === 'NET' || type === 'PORT') ? `<rect x="${b[0] + 6}" y="-7" width="30" height="14" rx="${type === 'NET' ? 7 : 2}" fill="none" stroke="currentColor" stroke-width="1.6"/>` : (type === 'TEXT' ? `<text x="${b[0]}" y="0" font-size="16" fill="currentColor">Aa</text>` : d.svg(q.p));
  return `<svg viewBox="${(b[0] + b[2]) / 2 - w / 2} ${(b[1] + b[3]) / 2 - h / 2} ${w} ${h}"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" class="sym">${body}</g></svg>`;
}
A.renderPalette = function () {
  let h = '<div class="pal-sec" style="border:0;margin-top:0;padding-top:0">基本の素子</div>';
  for (const c of NNC.CATEGORIES) {
    h += `<div class="pal-h">${esc(c.name)}</div>`;
    for (const t in NNC.PARTS) if (NNC.PARTS[t].cat === c.id) h += `<button class="pal-item" data-type="${t}">${iconSVG(t)}<span>${esc(NNC.PARTS[t].name)}</span></button>`;
  }
  h += '<div class="pal-sec">モジュール（素子を組んだ回路）</div>';
  for (const c of NNC.MODCATS) {
    const ms = Object.values(A.lib).filter(m => (m.builtin ? m.cat : 'user') === c.id);
    if (!ms.length && c.id !== 'user') continue;
    h += `<div class="pal-h">${esc(c.name)}</div>`;
    for (const m of ms) h += `<button class="pal-item" data-type="M:${esc(m.id)}">${iconSVG('M:' + m.id)}<span>${esc(m.name)}</span></button>`;
    if (c.id === 'user') h += `<button class="pal-add" id="btn-newmod">＋ 新しいモジュールを作る</button>`;
  }
  $('#palette').innerHTML = h;
};
$('#palette').addEventListener('click', e => {
  if (e.target.closest('#btn-newmod')) { A.newModule(); return; }
  const b = e.target.closest('.pal-item');
  if (!b) return;
  document.querySelectorAll('.pal-item.on').forEach(x => x.classList.remove('on'));
  A.startPlacing(b.dataset.type);
  if (A.placing) b.classList.add('on');
  A.showInfo(b.dataset.type);
});
function describe(type) {
  if (type.startsWith('M:')) { const m = A.lib[type.slice(2)]; return m ? { name: m.name, desc: m.desc || '（自作モジュール）', law: m.law || '' } : null; }
  const d = NNC.PARTS[type]; return d ? { name: d.name, desc: d.desc, law: d.law } : null;
}
const tip = $('#tip');
$('#palette').addEventListener('mouseover', e => {
  const b = e.target.closest('.pal-item');
  if (!b) { tip.hidden = true; return; }
  const d = describe(b.dataset.type);
  if (!d) return;
  tip.innerHTML = `<b>${esc(d.name)}</b>${esc(d.desc)}${d.law ? `<div class="law">${esc(d.law)}</div>` : ''}`;
  tip.hidden = false;
  const r = b.getBoundingClientRect();
  tip.style.left = (r.right + 8) + 'px';
  tip.style.top = Math.max(8, Math.min(window.innerHeight - tip.offsetHeight - 8, r.top - 6)) + 'px';
});
$('#palette').addEventListener('mouseleave', () => { tip.hidden = true; });

/* ---------------------------------------------------------------------------
 * 右: 部品の説明とパラメータ
 * ------------------------------------------------------------------------- */
let infoType = null;
A.showInfo = function (type) { infoType = type; NNC.showTab('insp'); renderInspector(); };
function paramRow(f, p, ro, idx) {
  if (f.showIf && !f.showIf(p)) return '';
  const v = p[f.key] === undefined ? f.def : p[f.key], dis = ro ? 'disabled' : '';
  let ctl;
  if (f.type === 'sel') ctl = `<select data-k="${f.key}" ${dis}>${f.options.map(o => `<option value="${esc(o[0])}" ${o[0] === v ? 'selected' : ''}>${esc(o[1])}</option>`).join('')}</select>`;
  else if (f.type === 'bool') ctl = `<input type="checkbox" data-k="${f.key}" data-t="bool" ${v ? 'checked' : ''} ${dis}>`;
  else if (f.type === 'text') ctl = `<input type="text" data-k="${f.key}" data-t="text" value="${esc(v === undefined ? '' : v)}" ${dis}>`;
  else if (f.type === 'int') ctl = `<input type="text" data-k="${f.key}" data-t="int" value="${esc(v)}" ${dis}>`;
  else ctl = `<span><input type="text" data-k="${f.key}" data-t="num" value="${esc(NNC.fmt(v, 4))}" ${dis}><span class="unit">${esc(f.unit || '')}</span></span>`;
  return `<label>${esc(f.label)}</label>${ctl}`;
}
function renderInspector() {
  const el = $('#tab-insp'), c = cur(), d = c.doc;
  let q = null;
  if (A.sel.size === 1) q = d.parts.find(p => p.id === [...A.sel][0]);
  if (!q) {
    let h = '';
    const type = infoType;
    const ds = type && describe(type);
    if (ds) {
      h += `<h3>${esc(ds.name)}</h3><p>${esc(ds.desc)}</p>${ds.law ? `<div class="law">${esc(ds.law)}</div>` : ''}<p class="muted small">回路図の上でクリックすると置けます。</p>`;
      if (type.startsWith('M:')) h += `<p><button class="btn acc" data-catalog="${esc(type.slice(2))}">中の回路を見る（モジュール図鑑）</button></p>` + moduleExtra(A.lib[type.slice(2)], null);
    } else if (c.mod) {
      h += `<h3>${esc(c.mod.name)}（中身）</h3><p>${esc(c.mod.desc || '')}</p>${c.mod.law ? `<div class="law">${esc(c.mod.law)}</div>` : ''}` + moduleExtra(c.mod, null, true);
    } else {
      h += `<h3>部品の説明</h3><p class="muted">回路図の部品をクリックすると、その部品の説明・回路としての法則・設定値・今の電圧と電流がここに出ます。左の一覧にマウスを乗せても説明が見られます。</p>`;
      if (A.selWire >= 0 && A.runner && c.prefix !== null) {
        const w = d.wires[A.selWire], net = A.runner.flat.keyNet(c.prefix + w.a);
        if (net >= 0) h += `<h3>選んだ配線</h3><div class="law">電圧 = ${NNC.fmt(A.runner.ckt.v(net), 4)} V</div>`;
      }
    }
    el.innerHTML = h; return;
  }
  const isMod = q.type.startsWith('M:'), m = isMod ? A.lib[q.type.slice(2)] : null, def = isMod ? null : NNC.PARTS[q.type];
  const ds = describe(q.type) || { name: q.type, desc: '', law: '' };
  const fields = isMod ? (m && m.params || []) : (def ? def.params : []);
  const p = isMod ? Object.assign({}, m && m.defaults, q.p) : q.p;
  let h = `<h3>${esc(ds.name)} <span class="muted small">${esc(q.id)}</span></h3><p>${esc(ds.desc)}</p>${ds.law ? `<div class="law">${esc(ds.law)}</div>` : ''}`;
  if (isMod && m) h += `<p><button class="btn acc" id="insp-enter">中の回路を見る</button> <button class="btn" data-catalog="${esc(m.id)}">図鑑で見る</button>${!m.builtin ? ` <button class="btn" id="insp-editdef">定義を編集</button> <button class="btn" id="insp-delmod">このモジュールを削除</button>` : ''}</p>`;
  if (fields.length) h += `<h3>設定値</h3><div class="kv" id="insp-params">${fields.map(f => paramRow(f, p, c.readonly)).join('')}</div><p class="muted small">数値は 4.7k・22u・1e-3 のように書けます。</p>`;
  if (isMod && m && !m.builtin) h += `<h3>このモジュールの説明</h3><textarea id="insp-mdesc" rows="3" style="width:100%;border:1px solid var(--line2);border-radius:6px;padding:6px">${esc(m.desc || '')}</textarea>`;
  h += `<h3>今の値</h3><div id="insp-live" class="law">–</div>`;
  if (isMod && m) h += moduleExtra(m, q);
  el.innerHTML = h;
  const pe = $('#insp-params');
  if (pe) pe.addEventListener('change', ev => {
    const t = ev.target, k = t.dataset.k;
    if (!k) return;
    let v;
    if (t.tagName === 'SELECT') v = t.value;
    else if (t.dataset.t === 'bool') v = t.checked ? 1 : 0;
    else if (t.dataset.t === 'text') v = t.value;
    else if (t.dataset.t === 'int') { v = parseInt(t.value, 10); if (v !== v) return; }
    else { v = NNC.parseNum(t.value); if (v !== v) { t.style.borderColor = '#dc3c3d'; return; } }
    const f = fields.find(x => x.key === k);
    if (f && typeof v === 'number') { if (f.min !== undefined) v = Math.max(f.min, v); if (f.max !== undefined) v = Math.min(f.max, v); }
    pushUndo(); q.p[k] = v;
    changed(true); renderInspector();
  });
  const be = $('#insp-enter'); if (be) be.onclick = () => A.enter(q.id);
  const bd = $('#insp-editdef'); if (bd) bd.onclick = () => A.editModuleDef(m.id);
  const bx = $('#insp-delmod'); if (bx) bx.onclick = () => A.deleteModule(m.id);
  const md = $('#insp-mdesc'); if (md) md.onchange = () => { m.desc = md.value; emit('change', { structural: false }); };
  A.updateInspectorLive();
}
function moduleExtra(m, q, inside) {
  let h = '';
  const ports = NNC.modulePorts(A.lib, 'M:' + m.id, q ? q.p : m.defaults);
  if (ports.length) h += `<h3>端子</h3><table class="dt"><tr><th>名前</th><th style="text-align:left">役割</th></tr>${ports.map(pt => `<tr><td>${esc(pt.name)}</td><td style="text-align:left;font-family:var(--sans)">${esc(pt.desc || '')}</td></tr>`).join('')}</table>`;
  if (m.ref && NNC.PAPERS) { const pp = NNC.PAPERS.find(x => x.id === m.ref); if (pp) h += `<h3>もとにした研究</h3><p>${esc(pp.authors)} (${pp.year}) <i>${esc(pp.title)}</i></p><p><button class="btn" data-paper="${esc(pp.id)}">落合フォーマットのまとめを読む</button></p>`; }
  return h;
}
$('#tab-insp').addEventListener('click', e => { const b = e.target.closest('[data-paper]'); if (b) NNC.openPapers(b.dataset.paper); const c = e.target.closest('[data-catalog]'); if (c) NNC.openCatalog(c.dataset.catalog); });
A.updateInspectorLive = function () {
  const el = $('#insp-live');
  if (!el || A.sel.size !== 1) return;
  const c = cur(), r = A.runner;
  if (!r || c.prefix === null) { el.textContent = '（定義の編集中は値を表示しません。トップに戻ると見られます）'; return; }
  const q = c.doc.parts.find(p => p.id === [...A.sel][0]);
  if (!q) return;
  const g = NNC.partGeom(q, A.lib), lines = [];
  for (const t in g.terms) { const net = r.flat.keyNet(c.prefix + q.id + '.' + t); if (net >= 0) lines.push(`V(${t}) = ${NNC.fmt(r.ckt.v(net), 4)} V`); }
  const fe = r.ckt.elements.find(e => e.id === c.prefix + q.id);
  if (fe && !fe.dead) {
    const ty = NNC.ELEM[fe.type];
    if (ty.current) { const i = ty.current(fe, r.ckt); if (i === i) lines.push(`I = ${NNC.fmt(i, 4)} A`); }
    const pd = NNC.PARTS[fe.type];
    if (pd.state) { const s = pd.state(r.ckt.st, fe.s0, fe.p); lines.push(`${s.label} = ${NNC.fmt(s.value, 4)} ${s.unit}`); }
  }
  if (q.type.startsWith('M:')) { const full = c.prefix + q.id + '/'; const sv = r.stateValues().filter(s => s.id.startsWith(full)); if (sv.length === 1) lines.push(`覚えている値 ${sv[0].label} = ${NNC.fmt(sv[0].value, 4)} ${sv[0].unit}`); else if (sv.length) lines.push(`覚えている値 ${sv.length} 個: ${NNC.fmt(Math.min(...sv.map(s => s.value)), 3)} 〜 ${NNC.fmt(Math.max(...sv.map(s => s.value)), 3)} ${sv[0].unit}`); }
  el.textContent = lines.join('\n') || '–';
};
A.on('select', () => { if (A.sel.size === 1) { infoType = null; NNC.showTab('insp'); } renderInspector(); });
A.renderInspector = renderInspector;
A.rebuildLib = rebuildLib;
A.setHint = setHint;
setHint();
})();
