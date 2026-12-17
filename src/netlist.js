/* ============================================================================
 * netlist.js — 回路図（部品と配線）から、ソルバーに渡す素子の一覧を作る
 *
 * 回路図 doc = { parts: [{id, type, x, y, rot, p}], wires: [{a:'部品id.端子', b:'部品id.端子', via:[[x,y]...]}] }
 *
 * 部品の type:
 *   素子           … engine.js の NNC.ELEM にある名前（R, C, V, OPAMP, ...）
 *   GND            … 接地
 *   NET            … 名前つきの配線（同じ名前どうしがつながる。p.global なら階層を越えてつながる）
 *   PORT           … モジュールの外に出す端子（モジュールの中で使う）
 *   NODE           … 配線の分岐点
 *   PROBE          … 電圧プローブ（p.role = 'out' ならタスクの出力として読む）
 *   TEXT           … 注釈
 *   M:<モジュールid> … モジュール（下位の回路図）
 * ========================================================================== */
(function (root) {
'use strict';
const NNC = root.NNC = root.NNC || {};

NNC.STRUCT = { GND: ['t'], NET: ['t'], PORT: ['t'], NODE: ['t'], PROBE: ['t'], DPROBE: ['p', 'n'], TEXT: [] };

class UF {
  constructor() { this.id = new Map(); this.par = []; }
  get(k) { let i = this.id.get(k); if (i === undefined) { i = this.par.length; this.par.push(i); this.id.set(k, i); } return i; }
  find(i) { const p = this.par; while (p[i] !== i) { p[i] = p[p[i]]; i = p[i]; } return i; }
  union(a, b) { a = this.find(this.get(a)); b = this.find(this.get(b)); if (a !== b) this.par[a] = b; }
  root(k) { return this.find(this.get(k)); }
}

/** モジュールの定義から中身の回路図を得る（パラメータつきモジュールは build(p) で生成する） */
NNC.moduleDoc = function (lib, type, p) {
  const m = lib[type.slice(2)];
  if (!m) return null;
  if (m.build) {
    // apply を持つモジュールは構造がパラメータによらない（値は展開時に上書きする）ので 1 回だけ作る
    const key = m.apply ? '' : JSON.stringify(p || {});
    m._cache = m._cache || new Map();
    let d = m._cache.get(key);
    if (!d) { d = m.build(Object.assign({}, m.defaults || {}, m.apply ? {} : (p || {}))); m._cache.set(key, d); }
    return d;
  }
  return m.doc;
};

/** モジュールの端子の一覧（PORT 部品から） */
NNC.modulePorts = function (lib, type, p) {
  const d = NNC.moduleDoc(lib, type, p);
  if (!d) return [];
  return d.parts.filter(q => q.type === 'PORT').map(q => ({ name: q.p.name, side: q.p.side || 'L', order: q.p.order === undefined ? 0 : q.p.order, desc: q.p.desc || '' }));
};

/**
 * 階層を展開して平らな素子リストにする。
 * 戻り値: { elements, nNets, keyNet(key)→net, probes, states, errors }
 */
NNC.flatten = function (doc, lib) {
  const uf = new UF();
  const elems = [], probes = [], errors = [];
  const GNDK = '##GND';
  uf.get(GNDK);
  function walk(d, prefix, depth, overrides, owner) {
    if (depth > 8) { errors.push('モジュールの入れ子が深すぎます（自分自身を含んでいませんか）'); return; }
    const ids = new Set();
    for (const q of d.parts) {
      ids.add(q.id);
      const key = t => prefix + q.id + '.' + t;
      const ty = q.type;
      if (ty === 'GND') uf.union(key('t'), GNDK);
      else if (ty === 'NET') { const nm = (q.p && q.p.name) || '?'; uf.union(key('t'), (q.p && q.p.global) ? '##' + nm : prefix + '#' + nm); }
      else if (ty === 'NODE' || ty === 'PORT') uf.get(key('t'));
      else if (ty === 'PROBE') { uf.get(key('t')); probes.push({ id: prefix + q.id, part: q, key: key('t'), top: depth === 0 }); }
      else if (ty === 'DPROBE') { uf.get(key('p')); uf.get(key('n')); probes.push({ id: prefix + q.id, part: q, key: key('p'), key2: key('n'), top: depth === 0 }); }
      else if (ty === 'TEXT') { /* 注釈 */ }
      else if (ty.startsWith('M:')) {
        const sub = NNC.moduleDoc(lib, ty, q.p);
        if (!sub) { errors.push('モジュール「' + ty.slice(2) + '」が見つかりません'); continue; }
        const m = lib[ty.slice(2)];
        const pre2 = prefix + q.id + '/';
        // インスタンスごとのパラメータの上書き（モジュールが map を持つ場合）
        walk(sub, pre2, depth + 1, m.apply ? m.apply(Object.assign({}, m.defaults || {}, q.p || {})) : null, { id: prefix + q.id, type: ty.slice(2), top: depth === 0 ? q.id : (owner ? owner.top : q.id) });
        for (const s of sub.parts) if (s.type === 'PORT') uf.union(key(s.p.name), pre2 + s.id + '.t');
      } else {
        const def = NNC.ELEM[ty];
        if (!def) { errors.push('未知の素子: ' + ty); continue; }
        let p = q.p || {};
        if (overrides && overrides[q.id]) p = Object.assign({}, p, overrides[q.id]);
        const tk = def.term.map(t => key(t));
        tk.forEach(k => uf.get(k));
        elems.push({ type: ty, tk, p, id: prefix + q.id, part: q, owner: owner || null });
      }
    }
    for (const w of d.wires) {
      const pa = w.a.split('.')[0], pb = w.b.split('.')[0];
      if (!ids.has(pa) || !ids.has(pb)) continue;
      uf.union(prefix + w.a, prefix + w.b);
    }
  }
  walk(doc, '', 0, null, null);
  const netOfRoot = new Map();
  netOfRoot.set(uf.root(GNDK), 0);
  let nNets = 1;
  const netOf = k => {
    if (!uf.id.has(k)) return -1;
    const r = uf.root(k);
    let n = netOfRoot.get(r);
    if (n === undefined) { n = nNets++; netOfRoot.set(r, n); }
    return n;
  };
  const elements = elems.map(e => ({ type: e.type, nodes: e.tk.map(netOf), p: e.p, id: e.id, part: e.part, owner: e.owner }));
  for (const pr of probes) { pr.net = netOf(pr.key); if (pr.key2) pr.net2 = netOf(pr.key2); }
  return { elements, nNets, keyNet: netOf, probes, errors, uf };
};

/** 回路図をコードで組み立てるための小さな道具（回路例とモジュールの定義に使う） */
class DocBuilder {
  constructor() { this.parts = []; this.wires = []; this.n = 0; this.ids = new Set(); }
  add(type, x, y, p, rot, id) {
    id = id || (type.replace(/[^A-Za-z]/g, '').slice(0, 3).toLowerCase() + (++this.n));
    if (this.ids.has(id)) throw new Error('部品の名前が重複しています: ' + id);
    this.ids.add(id);
    this.parts.push({ id, type, x: x || 0, y: y || 0, rot: rot || 0, p: p || {} });
    return id;
  }
  wire(a, b, via) { const w = { a, b }; if (via) w.via = via; this.wires.push(w); return this; }
  /** 複数の端子を順につなぐ */
  chain() { for (let i = 1; i < arguments.length; i++) this.wire(arguments[i - 1], arguments[i]); return this; }
  gnd(term, x, y, rot) { const g = this.add('GND', x, y, {}, rot); this.wire(term, g + '.t'); return g; }
  net(term, name, x, y, global, rot) { const g = this.add('NET', x, y, { name, global: !!global }, rot); if (term) this.wire(term, g + '.t'); return g; }
  port(name, x, y, side, order, term, desc) { const g = this.add('PORT', x, y, { name, side: side || 'L', order: order || 0, desc: desc || '' }, 0, 'P_' + name); if (term) this.wire(term, g + '.t'); return g; }
  text(x, y, s, size) { return this.add('TEXT', x, y, { text: s, size: size || 12 }); }
  doc() { return { parts: this.parts, wires: this.wires }; }
}
NNC.DocBuilder = DocBuilder;

})(typeof window !== 'undefined' ? window : globalThis);
