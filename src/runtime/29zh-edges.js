
// ---------- works on the edges of hexes: walls, palisades, moats (v0.23.0) ----------
// The owner asked (28 Nov 2026) for lines laid on the edges of the hexes the way Catan lays its roads: choose a kind of line and
// drag it along the edges, for the walls of the settings his friends build, some cities with very great walls, more striking than
// the fort mark a community can tick. And they do something:
//   crossing  a caravan off the road, a traveller and a road being laid pay to cross the edge (a gate is where a road runs: a
//             caravan on a road crosses free, and a road laid anew goes round a great wall if it can)
//   defence   a community counts the works within three hexes of it; they hold off raiders (29zi) and show in its card
// Each kind: name, colour, width, how it looks, what crossing costs, what it is worth in defence, and the owner's words on it.
const EK_BASE = {
  w: { name: 'กำแพงเมือง', col: '#c2b8a6', w: 2.4, look: 'wall', cross: 0.6, def: 3 },
  g: { name: 'กำแพงใหญ่', col: '#b0a48c', w: 4, look: 'great', cross: 5, def: 6 },
  p: { name: 'รั้วไม้ระเนียด', col: '#8a6a44', w: 1.7, look: 'fence', cross: 0.4, def: 1.5 },
  m: { name: 'คูเมือง', col: '#4f86b0', w: 2.6, look: 'water', cross: 1.5, def: 2 },
  e: { name: 'คันดินและคูดิน', col: '#9c8b5e', w: 2.6, look: 'bank', cross: 0.8, def: 1.5 },
  h: { name: 'แนวรั้วต้นไม้', col: '#4f7a40', w: 1.8, look: 'hedge', cross: 0.3, def: 0.3 },
  b: { name: 'แนวเขตแดน', col: '#e0d0a0', w: 1.3, look: 'dash', cross: 0, def: 0 },
};
const EK_LOOK = { wall: 'กำแพงมีเชิงเทิน', great: 'กำแพงใหญ่มีหอคอย', fence: 'รั้วไม้', water: 'คูน้ำ', bank: 'คันดิน', hedge: 'แนวต้นไม้', dash: 'เส้นประ' };
const EK_CODES = 'qrstuvwxyz0123456789';
ECO.edges = new Map(); ECO.ekinds = {};
let EK = {}, edgePick = null, edgeSel = null, edgeStamp = 0;
function edgeKinds() {
  const K = {};
  for (const [c, z] of Object.entries(EK_BASE)) { const o = ECO.ekinds[c] || {}; if (o.del) continue; K[c] = { ...z, ...o, base: true, edited: !!ECO.ekinds[c] }; }
  for (const [c, o] of Object.entries(ECO.ekinds)) if (!EK_BASE[c] && !o.del) K[c] = { name: 'สิ่งปลูกสร้างใหม่', col: '#c8a070', w: 2, look: 'wall', cross: 0.5, def: 2, ...o, base: false };
  return K;
}
EK = edgeKinds();
// the edge between hex i and its k-th neighbour, the same key from either side
const edgeKey = (i, k) => { const v = NB[i * 6 + k]; return v < 0 || i < v ? i * 6 + k : v * 6 + REVK[k]; };
const edgeEnds = key => { const i = Math.floor(key / 6), k = key % 6, a = EDGE[k], t0 = a * Math.PI / 3, t1 = (a + 1) * Math.PI / 3; return [CX[i] + R * Math.cos(t0), CY[i] + R * Math.sin(t0), CX[i] + R * Math.cos(t1), CY[i] + R * Math.sin(t1)]; };
function edgeNear(mx, my) {
  const h = hexAt(mx, my); if (h < 0) return -1; let best = -1, bd = Infinity;
  for (let k = 0; k < 6; k++) { const a = EDGE[k], mxp = CX[h] + R * 0.87 * Math.cos((a + 0.5) * Math.PI / 3), myp = CY[h] + R * 0.87 * Math.sin((a + 0.5) * Math.PI / 3), d = Math.hypot(mxp - mx, myp - my); if (d < bd) { bd = d; best = k; } }
  return best < 0 ? -1 : edgeKey(h, best);
}
// the corners of the hexes, for a drag that walks from corner to corner along the edges (a pointer near a hex's middle picks no
// stray spoke): the corner nearest the pointer, the three corners one edge away, and the edge between two of them
const KOF = []; EDGE.forEach((a, k) => { KOF[a] = k; });
const cornerXY = (h, a) => [CX[h] + R * Math.cos(a * Math.PI / 3), CY[h] + R * Math.sin(a * Math.PI / 3)];
const vkey = (x, y) => Math.round(x * 4) + ',' + Math.round(y * 4);
function vertexAt(x, y) { const h = hexAt(x, y); if (h < 0) return null; let ba = 0, bd = Infinity; for (let a = 0; a < 6; a++) { const [cx, cy] = cornerXY(h, a), d = Math.hypot(cx - x, cy - y); if (d < bd) { bd = d; ba = a; } } const [cx, cy] = cornerXY(h, ba); return { h, a: ba, x: cx, y: cy, key: vkey(cx, cy) }; }
function vertexNext(v) {
  const out = new Map(), hs = [v.h, NB[v.h * 6 + KOF[v.a]], NB[v.h * 6 + KOF[(v.a + 5) % 6]]];
  for (const g of hs) { if (g < 0) continue; let b = -1; for (let a = 0; a < 6; a++) { const [cx, cy] = cornerXY(g, a); if (vkey(cx, cy) === v.key) b = a; } if (b < 0) continue;
    for (const [e, o] of [[b, (b + 1) % 6], [(b + 5) % 6, (b + 5) % 6]]) { const [x, y] = cornerXY(g, o), key = vkey(x, y); if (!out.has(key)) out.set(key, { h: g, a: o, x, y, key, edge: edgeKey(g, KOF[e]) }); } }
  return [...out.values()];
}
function edgeCosts() {
  EDGEC.fill(0);
  for (const [key, c] of ECO.edges) { const k0 = EK[c]; if (!k0 || !(k0.cross > 0)) continue; const i = Math.floor(key / 6), k = key % 6, v = NB[i * 6 + k]; EDGEC[i * 6 + k] += k0.cross; if (v >= 0) EDGEC[v * 6 + REVK[k]] += k0.cross; }
}
function edgeChanged(tables) { EK = edgeKinds(); edgeStamp++; edgeCosts(); bumpRoutes(); DEFC.key = -1; ecoChanged(!!tables); edgeCard(); edgePalette(); requestDraw(); }
// ---- the document ----
{
  const ld = ecoLoad, sr = ecoSerial;
  ecoLoad = function (b) {
    ld(b); b = b || {}; ECO.edges = new Map(); ECO.ekinds = {};
    const ok = c => typeof c === 'string' && c.length === 1 && (EK_BASE[c] || EK_CODES.includes(c));
    if (b.ekinds && typeof b.ekinds === 'object') for (const [c, o] of Object.entries(b.ekinds).slice(0, 40)) {
      if (!ok(c) || !o || typeof o !== 'object') continue; const z = {};
      if (o.del) z.del = 1; if (typeof o.name === 'string') z.name = o.name.slice(0, 40); if (/^#[0-9a-f]{6}$/i.test(o.col || '')) z.col = o.col; if (EK_LOOK[o.look]) z.look = o.look;
      if (o.w != null) z.w = ecoNum(o.w, 0.5, 8, 2); if (o.cross != null) z.cross = ecoNum(o.cross, 0, 20, 0); if (o.def != null) z.def = ecoNum(o.def, 0, 20, 0); if (typeof o.desc === 'string' && o.desc.trim()) z.desc = o.desc.slice(0, 600);
      ECO.ekinds[c] = z;
    }
    if (b.edges && typeof b.edges === 'object') for (const [c, list] of Object.entries(b.edges)) { if (!ok(c) || !Array.isArray(list)) continue; for (const key of list.slice(0, N * 3)) if (Number.isInteger(key) && key >= 0 && key < N * 6) ECO.edges.set(key, c); }
    EK = edgeKinds(); edgeStamp++; edgeCosts(); bumpRoutes(); DEFC.key = -1;
  };
  ecoSerial = function () {
    const o = sr(); if (ECO.edges.size) { const by = {}; for (const [key, c] of ECO.edges) (by[c] || (by[c] = [])).push(key); o.edges = by; }
    if (Object.keys(ECO.ekinds).length) o.ekinds = JSON.parse(JSON.stringify(ECO.ekinds)); return o;
  };
}
{ const ap = applyOp; applyOp = function (op, dir, fx) { if (op.k !== 'eg') return ap(op, dir, fx); for (const [key, a, b] of op.ch) { const v = dir > 0 ? b : a; if (v) ECO.edges.set(key, v); else ECO.edges.delete(key); } edgeChanged(false); }; }
// ---- on the map ----
function edgeStroke(c, list, k, px) {
  const w = Math.max(1.4 * px, k.w * R / 7), segs = list.map(edgeEnds);
  const line = (lw, col, dash) => { c.beginPath(); for (const s of segs) { c.moveTo(s[0], s[1]); c.lineTo(s[2], s[3]); } c.lineWidth = lw; c.strokeStyle = col; c.setLineDash(dash || []); c.stroke(); c.setLineDash([]); };
  c.lineCap = k.look === 'dash' ? 'butt' : 'round';
  if (k.look === 'wall' || k.look === 'great') {
    line(w + 1.6 * px, 'rgba(24,20,16,.85)'); line(w, k.col); line(w * 0.45, 'rgba(255,255,255,.18)', [w * 0.5, w * 0.5]);   // the stone, and the crenels along its top
    const tw = k.look === 'great' ? w * 0.62 : w * 0.5, seen = new Set();
    for (const s of segs) for (const [x, y] of [[s[0], s[1]], [s[2], s[3]]]) { const key = Math.round(x * 4) + ',' + Math.round(y * 4); if (seen.has(key)) continue; seen.add(key); if (seen.size % (k.look === 'great' ? 2 : 3)) continue;
      c.beginPath(); c.arc(x, y, tw, 0, 2 * Math.PI); c.fillStyle = k.col; c.fill(); c.lineWidth = 1 * px; c.strokeStyle = 'rgba(24,20,16,.85)'; c.stroke(); }
  } else if (k.look === 'fence') {
    line(w * 0.6 + 1 * px, 'rgba(30,22,14,.7)'); line(w * 0.6, k.col);
    c.beginPath(); for (const s of segs) { const dx = s[2] - s[0], dy = s[3] - s[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L; for (let t = 0.1; t < 1; t += 0.2) { const x = s[0] + dx * t, y = s[1] + dy * t; c.moveTo(x - nx * w * 0.9, y - ny * w * 0.9); c.lineTo(x + nx * w * 0.9, y + ny * w * 0.9); } }
    c.lineWidth = Math.max(0.8 * px, w * 0.35); c.strokeStyle = k.col; c.stroke();
  } else if (k.look === 'water') { line(w + 1.2 * px, 'rgba(20,40,60,.7)'); line(w, k.col); line(w * 0.35, 'rgba(200,230,255,.45)'); }
  else if (k.look === 'bank') { line(w + 1.2 * px, 'rgba(40,32,20,.6)'); line(w, k.col); line(w * 0.3, 'rgba(60,48,30,.6)', [w * 0.7, w * 0.5]); }
  else if (k.look === 'hedge') { c.beginPath(); for (const s of segs) for (let t = 0.08; t < 1; t += 0.17) { const x = s[0] + (s[2] - s[0]) * t, y = s[1] + (s[3] - s[1]) * t; c.moveTo(x + w * 0.7, y); c.arc(x, y, w * 0.7, 0, 2 * Math.PI); } c.fillStyle = k.col; c.fill(); c.lineWidth = 0.8 * px; c.strokeStyle = 'rgba(20,34,16,.7)'; c.stroke(); }
  else line(w, k.col, [w * 2.2, w * 1.4]);
}
function edgeDraw(c, px) {
  if (!ECO.edges.size && !(mode === 'terrain' && edgePick != null)) return;
  const by = new Map(); for (const [key, code] of ECO.edges) { if (!EK[code]) continue; (by.get(code) || by.set(code, []).get(code)).push(key); }
  c.save(); for (const [code, list] of by) edgeStroke(c, list, EK[code], px);
  if (mode === 'terrain' && edgePick != null && cursor && !act) {            // the edge the pointer would take
    const v = vertexAt(cursor[0], cursor[1]); if (v) { c.beginPath(); c.arc(v.x, v.y, Math.max(3.5 * px, R / 4), 0, 2 * Math.PI); c.lineWidth = 1.5 * px; c.strokeStyle = edgePick === 'x' ? 'rgba(240,90,70,.9)' : 'rgba(255,240,190,.95)'; c.stroke(); }
  }
  c.restore();
}
{ const dg = drawOverGround; drawOverGround = function (c, w, h, live) { if (dg) dg(c, w, h, live); if (live) edgeDraw(c, 1 / view.s); }; }
// ---- laying them: pick a kind in the terrain options, then drag along the edges; the right button or the eraser takes them up ----
let edgeAct = null;
function edgeSet(key, touched) {
  const was = edgeAct.ch.has(key) ? edgeAct.ch.get(key)[0] : ECO.edges.get(key) || '', want = edgeAct.erase ? '' : edgePick;
  if ((ECO.edges.get(key) || '') === want) return; edgeAct.ch.set(key, [was, want]); if (want) ECO.edges.set(key, want); else ECO.edges.delete(key); touched.push(Math.floor(key / 6));
}
function edgePaintAt(e) {
  const [mx, my] = toMap(e.clientX, e.clientY), a = edgeAct.last || [mx, my], n = Math.max(1, Math.ceil(Math.hypot(mx - a[0], my - a[1]) / (R * 0.2))), touched = [];
  for (let s = edgeAct.last ? 1 : 0; s <= n; s++) {
    const v = vertexAt(a[0] + (mx - a[0]) * s / n, a[1] + (my - a[1]) * s / n); if (!v) continue;
    if (!edgeAct.v) { edgeAct.v = v; continue; } if (v.key === edgeAct.v.key) continue;
    for (let step = 0; step < 8 && edgeAct.v.key !== v.key; step++) {   // one edge at a time toward the corner under the pointer
      const nx = vertexNext(edgeAct.v); if (!nx.length) break; let best = nx[0], bd = Infinity; for (const w of nx) { const d = Math.hypot(w.x - v.x, w.y - v.y); if (d < bd) { bd = d; best = w; } }
      if (Math.hypot(edgeAct.v.x - v.x, edgeAct.v.y - v.y) <= bd + 1e-6) break; edgeSet(best.edge, touched); edgeAct.v = best;
    }
  }
  edgeAct.last = [mx, my]; requestDrawHexes(touched, mx, my, 1);
}
box.addEventListener('pointerdown', e => {
  if (mode !== 'terrain' || edgePick == null || !editable || spaceDown || e.target !== cv || (e.button !== 0 && e.button !== 2)) return;
  e.stopPropagation(); e.preventDefault(); edgeAct = { ch: new Map(), erase: edgePick === 'x' || e.button === 2, v: null }; edgePaintAt(e);
}, true);
box.addEventListener('contextmenu', e => { if (mode === 'terrain' && edgePick != null) e.preventDefault(); });
__on(window, 'pointermove', e => { if (edgeAct) edgePaintAt(e); else if (mode === 'terrain' && edgePick != null && e.target === cv) { const [mx, my] = toMap(e.clientX, e.clientY); requestDrawHexes(null, mx, my, 1); } });
__on(window, 'pointerup', () => {
  if (!edgeAct) return; const ch = [...edgeAct.ch].map(([k, [a, b]]) => [k, a, b]).filter(x => x[1] !== x[2]); edgeAct = null;
  if (ch.length) { pushOp({ k: 'eg', ch }); edgeChanged(false); } else requestDraw();
});
{ const sb = setBrush; setBrush = function (b) { edgePick = null; edgePalSync(); return sb(b); }; }
function edgePalSync() {
  for (const s of document.querySelectorAll('#edgePal .sw')) s.setAttribute('aria-pressed', String(s.dataset.e === edgePick));
  if (edgePick != null) { for (const s of document.querySelectorAll('#pal .sw, #featPal .sw')) s.setAttribute('aria-pressed', 'false'); $('bname').textContent = edgePick === 'x' ? 'กำลังลบสิ่งปลูกสร้างบนขอบช่อง' : 'กำลังวาง' + (EK[edgePick] ? EK[edgePick].name : '') + ' ลากไปตามขอบช่อง'; }
}
function edgePalette() {
  let p = $('edgePal');
  if (!p) { const fp = $('featPal'); if (!fp) return; const row = document.createElement('div'); row.className = 'optrow fprow'; row.innerHTML = '<span class="lbl">ขอบช่อง</span><div class="pal fpal" id="edgePal"></div>'; fp.closest('.optrow').insertAdjacentElement('afterend', row); p = $('edgePal'); }
  p.innerHTML = Object.entries(EK).map(([c, k]) => `<button type="button" class="sw" data-e="${c}" aria-pressed="false" title="${esc(edgeSum(k))}"><i style="background:${k.col}"></i>${esc(k.name)}</button>`).join('')
    + `<button type="button" class="sw" data-e="x" aria-pressed="false"><i class="rs"></i>ลบสิ่งปลูกสร้างบนขอบ</button>`;
  for (const s of p.querySelectorAll('.sw')) s.onclick = () => { edgePick = s.dataset.e; edgeSel = edgePick !== 'x' ? edgePick : edgeSel; if (typeof featPick !== 'undefined') { featPick = null; featPalSync(); } edgePalSync(); edgeCard(); requestDraw(); };
  edgePalSync();
}
{ const fs = featPalSync; featPalSync = function () { if (featPick != null && edgePick != null) { edgePick = null; for (const s of document.querySelectorAll('#edgePal .sw')) s.setAttribute('aria-pressed', 'false'); } return fs(); }; }
const edgeSum = k => [k.cross > 0 ? `ข้ามยากขึ้น ${k.cross}` : 'ข้ามได้ตามปกติ', k.def > 0 ? `ป้องกัน ${k.def}` : '', k.desc ? k.desc.slice(0, 80) : ''].filter(Boolean).join(' · ');
// ---- the card of the kinds, under the features ----
function edgeCount() { const n = {}; for (const c of ECO.edges.values()) n[c] = (n[c] || 0) + 1; return n; }
function edgeCard() {
  const body = $('featbody'); if (!body || mode !== 'terrain') return; let sec = $('edgesec'); if (!sec) { sec = document.createElement('div'); sec.id = 'edgesec'; body.appendChild(sec); }
  const n = edgeCount(), dis = editable ? '' : ' disabled';
  let h = `<h4 style="margin:12px 0 4px">สิ่งปลูกสร้างบนขอบช่อง</h4><p class="hint" style="margin-top:0">เลือกชนิดในแถว "ขอบช่อง" แล้วลากไปตามขอบของช่องบนแผนที่ แบบวางถนนในเกม Catan คลิกขวาลากเพื่อลบ ถนนที่ผ่านคือประตู คาราวานบนถนนผ่านฟรี นอกถนนต้องอ้อมหรือเสียเวลาข้าม ชุมชนนับสิ่งปลูกสร้างในรัศมีสามช่องเป็นการป้องกันจากโจรและผู้ปล้น</p>`
    + `<div class="btns" style="margin:0 0 8px"><button type="button" class="btn" data-ea="new"${dis}>เพิ่มชนิดใหม่</button></div>`;
  for (const [c, k] of Object.entries(EK)) {
    h += `<details class="tfold fk" data-ek="${c}"${edgeSel === c ? ' open' : ''}><summary><i class="sdot" style="background:${k.col}"></i>${esc(k.name)} <small>${n[c] || 0} ช่วง</small></summary><div class="tr w">${esc(edgeSum(k))}</div>`
      + `<div class="erow"><label>ชื่อ <input type="text" data-ef="name" maxlength="40" value="${esc(k.name)}"${dis}></label><label>สี <input type="color" data-ef="col" value="${k.col}"${dis}></label><label>หน้าตา <select data-ef="look"${dis}>${Object.entries(EK_LOOK).map(([v, t]) => `<option value="${v}"${v === k.look ? ' selected' : ''}>${t}</option>`).join('')}</select></label></div>`
      + `<div class="erow"><label>ความหนา <input type="number" data-ef="w" min="0.5" max="8" step="0.1" value="${k.w}"${dis}></label><label title="ต้นทุนที่เพิ่มเมื่อข้ามขอบนี้นอกถนน เทียบกับการเดินหนึ่งช่องบนทุ่งหญ้า">ข้ามยาก <input type="number" data-ef="cross" min="0" max="20" step="0.1" value="${k.cross}"${dis}></label><label>ป้องกัน <input type="number" data-ef="def" min="0" max="20" step="0.5" value="${k.def}"${dis}></label></div>`
      + `<div class="erow"><label style="flex:1">คำอธิบาย <textarea data-ef="desc" maxlength="600" rows="2" style="width:100%"${dis}>${esc(k.desc || '')}</textarea></label></div>`
      + `<div class="btns"><button type="button" class="btn" data-note="e:${c}" data-nt="${esc(k.name)}">${noteOf('e:' + c) ? 'อ่านและแก้ข้อมูลเพิ่มเติม' : 'เขียนข้อมูลเพิ่มเติม'}</button>${k.base ? `<button type="button" class="btn" data-ea="reset"${k.edited ? '' : ' disabled'}${dis}>คืนค่าตั้งต้น</button>` : ''}<button type="button" class="btn warn" data-ea="del"${dis}>${k.base ? 'ซ่อนชนิดนี้' : 'ลบชนิดนี้'}</button></div></details>`;
  }
  sec.innerHTML = h;
}
{ const fc = featCard; featCard = function () { fc(); edgeCard(); }; }
const edgeEdit = (c, f) => { const o = ECO.ekinds[c] || (ECO.ekinds[c] = {}); f(o, EK[c]); edgeChanged(true); };
$('featbody') && $('featbody').addEventListener('change', e => {
  if (!editable) return; const el = e.target, d = el.closest('[data-ek]'); if (!d || !el.dataset.ef) return; const c = d.dataset.ek, f = el.dataset.ef; edgeSel = c;
  edgeEdit(c, o => { o[f] = f === 'name' ? (el.value.trim() || EK[c].name).slice(0, 40) : f === 'desc' ? el.value.slice(0, 600) : f === 'look' ? (EK_LOOK[el.value] ? el.value : 'wall') : f === 'col' ? (/^#[0-9a-f]{6}$/i.test(el.value) ? el.value : EK[c].col) : f === 'w' ? ecoNum(el.value, 0.5, 8, 2) : ecoNum(el.value, 0, 20, 0); });
});
$('featbody') && $('featbody').addEventListener('click', e => {
  const el = e.target.closest ? e.target.closest('button[data-ea]') : null; if (!el || !editable) return; const a = el.dataset.ea, d = el.closest('[data-ek]'), c = d ? d.dataset.ek : null;
  if (a === 'new') { const code = [...EK_CODES].find(x => !ECO.ekinds[x]); if (!code) return; ECO.ekinds[code] = { name: 'สิ่งปลูกสร้างใหม่', col: '#c8a070', w: 2, look: 'wall', cross: 0.5, def: 2 }; edgeSel = code; edgeChanged(true); }
  else if (a === 'reset' && c) { delete ECO.ekinds[c]; edgeChanged(true); }
  else if (a === 'del' && c) { if (EK_BASE[c]) ECO.ekinds[c] = { ...(ECO.ekinds[c] || {}), del: 1 }; else delete ECO.ekinds[c]; if (edgePick === c) edgePick = null; edgeChanged(true); }
});
// ---- what a community's works are worth: the works within three hexes, each edge counted once ----
const DEFC = { key: -1, m: new Map() };
function edgeDefOf(c) {
  if (DEFC.key !== edgeStamp) { DEFC.key = edgeStamp; DEFC.m.clear(); }
  const h = c.h != null ? c.h : hexAt(c.x, c.y); if (h < 0) return { def: 0, parts: [] }; const ck = c.id + '|' + h; let o = DEFC.m.get(ck); if (o) return o;
  const near = new Set(brush(h, 4)), parts = {}; let def = 0;
  for (const [key, code] of ECO.edges) { const i = Math.floor(key / 6); if (!near.has(i)) continue; const k = EK[code]; if (!k || !(k.def > 0)) continue; def += k.def * 0.25; parts[k.name] = (parts[k.name] || 0) + 1; }
  o = { def: Math.min(30, def), parts: Object.entries(parts) }; DEFC.m.set(ck, o); return o;
}
{ const px = peekCityExtra; peekCityExtra = (c, E) => { const d = ECO.edges.size ? edgeDefOf(c) : null; return px(c, E) + (d && d.parts.length ? `<div class="s">${d.parts.map(([n, k]) => esc(n) + ' ' + k + ' ช่วง').join(' · ')}</div>` : ''); }; }
edgePalette(); edgeCard();
