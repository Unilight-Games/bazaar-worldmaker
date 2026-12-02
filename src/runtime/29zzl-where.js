// ---------- where a good grows (v0.36.0) ----------
// The owner (2 Dec 2026): he wants to say that a good grows only in country of a kind he sets. Each good, the map's own
// and the ones he adds, now takes an area: the kinds of ground it may grow on, a river in the hex, a lake beside it, the
// mountains or the sea within so many hexes. A hex outside the area gives none of that good. Inside it the good still
// grows by its own rule, so a good of the Gresland lore keeps its formula and only loses the ground left out.
// How: the stats of a town's land are counted a second time over the hexes inside each area in use (one pass for each
// different area, however many goods share it), and the good's rule reads those. The switch is 'goodWhere'.
const WHR = { keys: new Map() };                   // area key → area, for the goods that have one this year
function whereClean(o) {
  if (!o || typeof o !== 'object') return null; const w = {};
  if (typeof o.b === 'string') { const s = [...new Set(o.b)].filter(ch => CODES.includes(ch)).join(''); if (s) w.b = s; }
  for (const k of ['r', 'l']) if (o[k]) w[k] = 1;
  for (const k of ['m', 'c']) { const n = Math.round(+o[k]); if (n >= 1) w[k] = Math.min(8, n); }
  return Object.keys(w).length ? w : null;
}
const whereKey = w => ['b', 'r', 'l', 'm', 'c'].map(k => w[k] || '').join('|');
const whereOf = g => { const o = g.custom ? ECO.custom.find(x => x.id === g.id) : ECO.goods[g.id]; return o ? whereClean(o.where) : null; };
function whereBfs(src, lim) {
  const d = new Uint8Array(N).fill(99), q = []; for (let i = 0; i < N; i++) if (src(i)) { d[i] = 0; q.push(i); }
  for (let h = 0; h < q.length; h++) { const u = q[h]; if (d[u] >= lim) continue; for (let k = 0; k < 6; k++) { const v = NB[u * 6 + k]; if (v >= 0 && d[v] > d[u] + 1) { d[v] = d[u] + 1; q.push(v); } } }
  return d;
}
function whereMask(w) {                            // 1 for each hex inside the area
  const m = new Uint8Array(N), dm = w.m ? whereBfs(i => eff(i) === 'M', w.m) : null, ds = w.c ? whereBfs(i => isSea(eff(i)), w.c) : null;
  for (let i = 0; i < N; i++) {
    const b = eff(i); if (w.b && !w.b.includes(b)) continue;
    if (w.r && !((RV[i] === '1' && shownAt(i)) || URVH.has(i))) continue;
    if (dm && dm[i] > w.m) continue; if (ds && ds[i] > w.c) continue;
    if (w.l && b !== 'L') { let lake = false; for (let k = 0; k < 6; k++) { const v = NB[i * 6 + k]; if (v >= 0 && eff(v) === 'L') { lake = true; break; } } if (!lake) continue; }
    m[i] = 1;
  }
  return m;
}
// the goods table: each good with an area reads the stats of its area
{ const ap = ecoApply; ecoApply = function () {
  ap(); WHR.keys.clear();
  for (const g of EGOODS) {
    const w = whereOf(g); g.where = w; if (!w) continue;
    const key = whereKey(w), f0 = g.f; g.wk = key; if (!g.off) WHR.keys.set(key, w);
    g.f = H => H.wx ? (H.wx[key] ? f0(H.wx[key]) : 0) : f0(H);
  }
}; }
{ const es = eStats; eStats = function (cities, own, wfn) {
  const Hs = es(cities, own, wfn); if (!WHR.keys.size || !HOOK.on('goodWhere')) return Hs;
  for (const [key, w] of WHR.keys) {
    const m = whereMask(w), o2 = Array.from(own, (k, i) => m[i] ? k : -1), Hm = es(cities, o2, wfn);
    Hs.forEach((H, k) => { (H.wx || (H.wx = {}))[key] = Hm[k]; });
  }
  return Hs;
}; }
// ---- in the goods tab: the area of the good picked ----
function whereHTML(g) {
  const w = g.where || {}, on = !!g.where;
  let h = `<h4>พื้นที่ที่เกิดได้</h4><div class="ewhere">`
    + `<p class="note">${on ? 'สินค้านี้เกิดเฉพาะช่องที่ตรงทุกเงื่อนไขด้านล่าง ช่องอื่นไม่มีสินค้านี้ ในพื้นที่ที่เกิดได้ยังได้ผลผลิตตามสูตรเดิมของสินค้า' : 'ยังไม่จำกัด สินค้านี้เกิดได้ทุกที่ที่สูตรของมันให้ผล ตั้งเงื่อนไขด้านล่างเพื่อให้เกิดเฉพาะพื้นที่นั้น'}</p>`
    + `<div class="tr w">ภูมิประเทศที่เกิดได้ (ไม่เลือกเลยคือทุกแบบ)</div>`
    + `<div class="echips">${[...CODES].map(b => `<button type="button" class="echip${w.b && w.b.includes(b) ? ' on' : ''}" data-a="wcode" data-b="${b}" title="${esc(biomeInfo(b).name)}"><i style="background:${chipColor(b)}"></i>${esc(biomeInfo(b).name)}</button>`).join('')}</div>`
    + `<div class="erow"><label><input type="checkbox" data-f="wr"${w.r ? ' checked' : ''}> มีแม่น้ำในช่อง</label><label><input type="checkbox" data-f="wl"${w.l ? ' checked' : ''}> ติดทะเลสาบ</label></div>`
    + `<div class="erow"><label>ใกล้ภูเขาในระยะ <input type="number" data-f="wm" min="0" max="8" step="1" value="${w.m || 0}"> ช่อง</label><label>ใกล้ทะเลในระยะ <input type="number" data-f="wc" min="0" max="8" step="1" value="${w.c || 0}"> ช่อง</label></div>`;
  if (on) {
    const m = whereMask(g.where); let n = 0, land = 0; for (let i = 0; i < N; i++) if (m[i]) { n++; if (!isW(eff(i))) land++; }
    h += `<div class="tr w">${tf('ตรงเงื่อนไข @1 ช่อง', fmtN(n))}${land !== n ? ' ' + tf('(บนบก @1 ช่อง)', fmtN(land)) : ''} ${'ระบายสีให้ดูบนแผนที่ขณะเปิดการ์ดนี้'}</div>`
      + `<div class="btns"><button type="button" class="btn" data-a="wclear">ล้างเงื่อนไขพื้นที่</button></div>`;
  }
  return h + '</div>';
}
const whereObj = g => { const o = g.custom ? ECO.custom.find(x => x.id === g.id) : ecoOver(g.id); if (!o) return null; o.where = whereClean(o.where) || {}; return o; };
const whereTidy = (g, o) => { const w = whereClean(o.where); if (w) o.where = w; else delete o.where; if (!g.custom && !Object.keys(o).length) delete ECO.goods[g.id]; };
$('ecobody').addEventListener('click', e => {
  if (e.target.closest('[data-a="gsel"],[data-a="gclose"],[data-a="gnew"],[data-a="gdel"],[data-a="greset"]')) setTimeout(requestDraw, 0);   // the shading follows the card
  const b = e.target.closest('[data-a="wcode"],[data-a="wclear"]'); if (!b || !editable) return;
  e.stopPropagation(); const g = ecoSel && ecoGood(ecoSel); if (!g) return; const o = whereObj(g); if (!o) return;
  if (b.dataset.a === 'wclear') o.where = {};
  else { const ch = b.dataset.b, s = o.where.b || ''; o.where.b = s.includes(ch) ? s.replace(ch, '') : s + ch; }
  whereTidy(g, o); ecoChanged(true); ecoRender(); requestDraw();
}, true);
$('ecobody').addEventListener('change', e => {
  const el = e.target, f = el.dataset.f; if (!/^w[rlmc]$/.test(f || '') || !editable) return;
  e.stopPropagation(); const g = ecoSel && ecoGood(ecoSel); if (!g) return; const o = whereObj(g); if (!o) return; const k = f[1];
  if (k === 'm' || k === 'c') { const n = Math.round(+el.value); if (n >= 1) o.where[k] = Math.min(8, n); else delete o.where[k]; }
  else if (el.checked) o.where[k] = 1; else delete o.where[k];
  whereTidy(g, o); ecoChanged(true); ecoRender(); requestDraw();
}, true);
// ---- on the map: the area of the good open in the goods tab ----
let whCv = null, whKey = '';
function whereShown() { if (mode !== 'econ' || ecoTab !== 'goods' || !ecoSel) return null; const g = ecoGood(ecoSel); return g && g.where ? g : null; }
function whereSheet(g) {
  const key = g.id + '|' + whereKey(g.where) + '|' + (ECON ? ECON.ver : 0); if (key === whKey && whCv) return whCv; whKey = key;
  if (!whCv) { whCv = document.createElement('canvas'); whCv.width = Math.max(1, Math.ceil(G.w / (2 * SHK))); whCv.height = Math.max(1, Math.ceil(G.h / (2 * SHK))); }
  const c = whCv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, whCv.width, whCv.height); c.setTransform(0.5 / SHK, 0, 0, 0.5 / SHK, 0, 0);
  const m = whereMask(g.where), col = (ECAT[g.cat] && ECAT[g.cat].col) || '#e0b040';
  c.beginPath(); for (let i = 0; i < N; i++) if (!m[i]) hexPath(c, i, 1.01); c.fillStyle = 'rgba(14,12,10,0.62)'; c.fill();
  c.beginPath(); for (let i = 0; i < N; i++) if (m[i]) hexPath(c, i, 1.01); c.fillStyle = col; c.globalAlpha = 0.3; c.fill(); c.globalAlpha = 0.95; c.strokeStyle = col; c.lineWidth = 1.1; c.stroke(); c.globalAlpha = 1;
  return whCv;
}
// drawn over the states' tint, under the names, so it reads whatever else is shown
{ const under = drawUnderNames; drawUnderNames = function () {
  if (under) under(); const g = whereShown(); if (!g) return; const s = whereSheet(g);
  ctx.save(); ctx.setTransform(dpr * view.s, 0, 0, dpr * view.s, dpr * view.x, dpr * view.y); ctx.globalAlpha = 1; ctx.drawImage(s, 0, 0, s.width * 2 * SHK, s.height * 2 * SHK); ctx.restore();
}; }
