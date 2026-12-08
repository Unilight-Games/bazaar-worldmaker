// ---------- the search over the whole map, and the table of every community (v0.49.0) ----------
// The owner, 9 Dec 2026, took the recommendations of the audit of 7 Dec (items 2 and 3 of its ease of use): a box that finds
// anything named on the map and takes the camera there with it chosen, and one table of every community that orders, sifts,
// edits many at once, and goes out to a spreadsheet and comes back from one as CSV. Nothing here is new to the world: the box and
// the table only reach what the cards already hold, and every edit goes through the same steps of undo as the cards' own.

const FIND_KIND = { c: 'ชุมชน', s: 'รัฐ', u: 'หน่วยการปกครอง', o: 'องค์กร', z: 'ภูมิภาค', x: 'เขตพิเศษ', f: 'ลักษณะพิเศษ', l: 'ชื่อสถานที่', p: 'สถานที่น่าสนใจ', k: 'เผ่าพันธุ์', q: 'วัฒนธรรม', r: 'ศาสนา', d: 'อาหาร', a: 'สัตว์ป่า', w: 'ข้อมูลโลก' };
const FIND_MAX = 14;
// the hex of a set nearest the set's middle: an area's middle can fall in the sea or another state, a hex of its own cannot
function findSpot(test) {
  let sx = 0, sy = 0, n = 0; for (let i = 0; i < N; i++) if (test(i)) { sx += CX[i]; sy += CY[i]; n++; }
  if (!n) return -1; const mx = sx / n, my = sy / n; let best = -1, bd = Infinity;
  for (let i = 0; i < N; i++) if (test(i)) { const d = (CX[i] - mx) ** 2 + (CY[i] - my) ** 2; if (d < bd) { bd = d; best = i; } }
  return best;
}
const findCityState = c => { const h = hexAt(c.x, c.y); const s = h >= 0 && ECOX.byKey ? ECOX.byKey.get(ECO.cells[h]) : null; return s || null; };
// everything the box can find, with its kind and a word on where or what it is
function findItems() {
  const out = [], put = (k, id, name, sub) => { name = String(name || '').trim(); if (name) out.push({ k, id: String(id), name, sub: sub || '' }); };
  for (const c of visibleCities()) { const s = findCityState(c); put('c', c.id, c.name, [CK[c.kind] ? CK[c.kind].name : '', s ? s.name : ''].filter(Boolean).join(' · ')); }
  for (const s of ECO.states) put('s', s.id, s.name, '');
  for (const u of ECO.adm || []) put('u', u.id, typeof admTitle === 'function' ? admTitle(u) : u.name, (() => { const s = typeof admStateOf === 'function' ? admStateOf(u) : null; return s ? s.name : ''; })());
  for (const o of ECO.orgs || []) put('o', o.id, o.name, typeof OKIND !== 'undefined' && OKIND[o.kind] ? OKIND[o.kind][0] : '');
  const zs = new Set([...Object.keys(ZONE || {}), ...ED.zinfo.keys()]); for (const z of zs) if (z !== '.') put('z', z, zoneInfo(z).name, '');
  for (const z of ECO.sz || []) put('x', z.id, z.name, '');
  if (typeof FK !== 'undefined') for (const [c, k] of Object.entries(FK)) put('f', c, k.name, '');
  for (const L of visibleLabels()) put('l', L.id, L.text, '');
  for (const p of visiblePoints()) if (p.name) put('p', p.id, p.name, kindInfo(p.k).name);
  for (const o of ECO.kin || []) put('k', o.id, o.name, '');
  for (const o of ECO.cul || []) put('q', o.id, o.name, '');
  for (const o of ECO.rel || []) put('r', o.id, o.name, '');
  for (const d of (typeof DISH0 !== 'undefined' ? DISH0 : []).concat(ECO.dishes || [])) put('d', d.id, d.name, '');
  for (const [s, o] of Object.entries(WK || {})) put('a', s, o.name, '');
  if (ECO.world && ECO.world.name) put('w', 'w', ECO.world.name, '');
  return out;
}
// the note keys that belong to a thing the box knows: a note is found by its words and leads to what it was written on
const FIND_NOTE = { c: 'c', s: 's', z: 'z', x: 'x', f: 'f', l: 'l', k: 'k', d: 'd', a: 'a', o: 'o' };
const findFold = t => String(t || '').toLowerCase().replace(/\s+/g, ' ').trim();
function findSearch(q) {
  q = findFold(q); if (!q) return [];
  const items = findItems(), hit = [], byKey = new Map();
  for (const it of items) {
    byKey.set(it.k + ':' + it.id, it); if (it.k === 's' || it.k === 'u') byKey.set('s:' + it.id, byKey.get('s:' + it.id) || it);
    const n = findFold(it.name), at = n.indexOf(q); if (at < 0) continue;
    hit.push({ ...it, score: n === q ? 0 : at === 0 ? 1 : 2, why: '' });
  }
  if (q.length >= 2) for (const [key, html] of Object.entries(ECO.notes || {})) {
    const t = noteText(html), at = findFold(t).indexOf(q); if (at < 0) continue;
    const m = /^([a-z]):(.+)$/.exec(key), own = key === 'w' ? { k: 'w', id: 'w', name: (ECO.world && ECO.world.name) || 'ข้อมูลโลก', sub: '' } : m && FIND_NOTE[m[1]] ? byKey.get(FIND_NOTE[m[1]] + ':' + m[2]) : m && m[1] === 'h' ? { k: 'h', id: m[2], name: tf('ช่องที่ @1', m[2]), sub: '' } : null;
    if (!own) continue; const a = Math.max(0, at - 18), snip = (a > 0 ? '…' : '') + t.slice(a, at + q.length + 30) + (at + q.length + 30 < t.length ? '…' : '');
    hit.push({ ...own, score: 3, why: snip, note: key });
  }
  const seen = new Set(); return hit.sort((a, b) => a.score - b.score || a.name.length - b.name.length || a.name.localeCompare(b.name, 'th'))
    .filter(h => { const k = h.k + ':' + h.id + (h.note ? '#' : ''); if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, FIND_MAX);
}
// where a found thing stands on the map, or null for what has no place (a dish, a whole world)
function findPos(it) {
  const xy = i => i >= 0 ? { x: CX[i], y: CY[i], h: i } : null;
  switch (it.k) {
    case 'c': { const c = visibleCities().find(v => v.id === it.id); return c ? { x: c.x, y: c.y, h: hexAt(c.x, c.y), pt: true } : null; }
    case 's': return xy(findSpot(i => { const s = ECOX.byKey ? ECOX.byKey.get(ECO.cells[i]) : null; return !!s && s.id === it.id; }));
    case 'u': { const hs = typeof admIndex === 'function' ? admIndex().hexes.get(it.id) || [] : []; const set = new Set(hs); return xy(findSpot(i => set.has(i))); }
    case 'o': { const o = (ECO.orgs || []).find(v => v.id === it.id), c = o && o.hq ? visibleCities().find(v => v.id === o.hq) : null; return c ? { x: c.x, y: c.y, h: hexAt(c.x, c.y), pt: true } : null; }
    case 'z': return xy(findSpot(i => zoneOf(i) === it.id));
    case 'x': return xy(findSpot(i => ECO.szc[i] === it.id));
    case 'f': return xy(findSpot(i => ECO.feat[i] === it.id));
    case 'l': { const L = visibleLabels().find(v => v.id === it.id); return L ? { x: L.x, y: L.y, h: hexAt(L.x, L.y), pt: true } : null; }
    case 'p': { const p = visiblePoints().find(v => v.id === it.id); return p ? { x: p.x, y: p.y, h: p.h, pt: true } : null; }
    case 'k': return xy(findSpot(i => !!ECO.kinc[i] && kinCell(ECO.kinc[i]).includes(it.id)));
    case 'q': return xy(findSpot(i => ECO.culc[i] === it.id));
    case 'r': return xy(findSpot(i => ECO.relc[i] === it.id));
    case 'a': { if (typeof wildDens !== 'function' || !WK[it.id]) return null; const d = wildDens(it.id); return xy(findSpot(i => d[i] > 0.01)); }
    case 'h': { const h = +it.id; return h >= 0 && h < N ? { x: CX[h], y: CY[h], h, pt: true } : null; }
  }
  return null;
}
// a mode the page lets this person open: a friend who may only look has the view, the trade and the climate (24-saving)
const findModeOk = m => { const b = document.querySelector(`#modes button[data-mode="${m}"]`); return !!b && !b.hidden && !b.disabled; };
const findEcoCard = (tab, prep, sel) => {
  if (!findModeOk('econ')) return; if (mode !== 'econ') setMode('econ'); ecoTab = tab; if (prep) prep(); ecoRender();
  const d = sel ? document.querySelector(sel.split(',').map(x => '#ecobody ' + x.trim()).join(', ')) : null; if (!d) return;
  for (let e = d; e; e = e.parentElement ? e.parentElement.closest('details') : null) if (e.tagName === 'DETAILS') e.open = true;
  d.scrollIntoView({ block: d.tagName === 'DETAILS' ? 'start' : 'center' }); findFlash(d.tagName === 'INPUT' ? d.closest('label') || d : d);
};
// what was found blinks once where it sits in a long list
const findFlash = el => { if (!el || CALM) return; el.classList.remove('mfhit'); void el.offsetWidth; el.classList.add('mfhit'); setTimeout(() => el.classList.remove('mfhit'), 1600); };
// take the camera there and choose it, in the mode whose card shows it
function findGo(it) {
  if (!it) return; const P = findPos(it);
  switch (it.k) {
    case 'c': if (mode === 'city') selectCity(it.id); else if (findModeOk('trade')) { if (mode !== 'trade') setMode('trade'); selectTrade(it.id); } break;
    case 's': if (findModeOk('econ')) stateOpen(it.id); break;
    case 'u': findEcoCard('adm', () => { ADM.sel = it.id; }); break;
    case 'o': findEcoCard('orgs', () => { GDPV['o:' + it.id] = 1; gdpKeep(); }, `details[data-fold="o:${CSS.escape(it.id)}"]`); break;
    case 'z': if (P && findModeOk('info')) { setMode('info'); setIptool('pick'); selectInfo({ t: 'hex', h: P.h }); } break;
    case 'x': if (!findModeOk('info')) break; setMode('info'); setIptool('zone'); szPick = it.id; szCard(); break;
    case 'f': if (!findModeOk('terrain')) break; setMode('terrain'); featSel = it.id; featCard(); { const d = document.querySelector(`#featbody details[data-fk="${CSS.escape(it.id)}"]`); if (d) { d.open = true; d.scrollIntoView({ block: 'nearest' }); } } break;
    case 'l': if (editable && findModeOk('label')) { setMode('label'); selectLabel(it.id); } break;
    case 'p': if (!findModeOk('info')) break; setMode('info'); setIptool('pick'); selectInfo({ t: 'pt', id: it.id }); break;
    case 'k': findEcoCard('kin', () => { KIN.pick = it.id; }, `details[data-kid="${CSS.escape(it.id)}"]`); break;
    case 'q': case 'r': findEcoCard(it.k === 'q' ? 'cul' : 'rel', () => { BEL.pick = it.id; BEL.erase = false; }, `details[data-bid="${CSS.escape(it.id)}"]`); break;
    case 'd': findEcoCard('food', () => { foodSel = it.id; }, `details[data-dish="${CSS.escape(it.id)}"], input[data-d0="${CSS.escape(it.id)}"]`); break;   // a dish of the map's own, or one of the starting set
    case 'a': if (!findModeOk('info')) break; setMode('info'); setIptool('animal'); wSel = it.id; wildCard(); { const d = document.querySelector(`#infobody details[data-wk="${CSS.escape(it.id)}"]`); if (d) { d.open = true; d.scrollIntoView({ block: 'nearest' }); } } break;
    case 'w': noteOpen('w', 'ข้อมูลโลก'); break;
  }
  if (P) { const s = P.pt ? Math.max(view.s, fitS * 3) : Math.max(fitS, Math.min(view.s, fitS * 2.2)); camTo(P.x, P.y, s); animRipple(P.x, P.y); }
  if (it.note) noteOpen(it.note, tf('บันทึกของ@1', it.name));
  requestDraw();
}

// ---- the box: over the map beside the zoom, shut until asked for, so the bar of tools keeps its height ----
const findBox = $('mfind'), findList = $('mfindList'), findWrap = $('mfindBox'), findBtn = $('mfindBtn'); let findHits = [], findAt = -1;
function findOpen() { findWrap.hidden = false; findBtn.setAttribute('aria-expanded', 'true'); findBox.focus(); findBox.select(); if (findBox.value.trim()) findShow(); }
function findShut() { findList.hidden = true; findWrap.hidden = true; findBtn.setAttribute('aria-expanded', 'false'); if (document.activeElement === findBox) findBox.blur(); }
findBtn.addEventListener('click', () => { if (findWrap.hidden) findOpen(); else findShut(); });
for (const ev of ['pointerdown', 'wheel', 'dblclick']) findWrap.addEventListener(ev, e => e.stopPropagation());   // typing and choosing do not reach the map under it
function findShow() {
  findHits = findSearch(findBox.value); findAt = findHits.length ? 0 : -1;
  if (!findBox.value.trim()) { findList.hidden = true; findList.innerHTML = ''; return; }
  findList.innerHTML = findHits.length ? findHits.map((h, i) => `<button type="button" class="mfrow${i === findAt ? ' on' : ''}" role="option" data-i="${i}"><b>${esc(h.name)}</b> <small>${esc(h.note ? 'บันทึก' : FIND_KIND[h.k] || '')}${h.sub ? ' · ' + esc(h.sub) : ''}</small>${h.why ? `<span class="mfwhy">${esc(h.why)}</span>` : ''}</button>`).join('')
    : `<div class="mfnone">${esc('ไม่พบชื่อนี้บนแผนที่')}</div>`;
  findList.hidden = false;
}
const findMark = () => { for (const b of findList.querySelectorAll('.mfrow')) b.classList.toggle('on', +b.dataset.i === findAt); const on = findList.querySelector('.mfrow.on'); if (on) on.scrollIntoView({ block: 'nearest' }); };
function findPick(i) { const it = findHits[i]; if (!it) return; findShut(); findGo(it); }
findBox.addEventListener('input', findShow);
findBox.addEventListener('focus', () => { if (findBox.value.trim()) findShow(); });
findBox.addEventListener('keydown', e => {
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!findHits.length) return; findAt = (findAt + (e.key === 'ArrowDown' ? 1 : -1) + findHits.length) % findHits.length; findMark(); }
  else if (e.key === 'Enter') { e.preventDefault(); findPick(Math.max(0, findAt)); }
  else if (e.key === 'Escape') { e.preventDefault(); if (findBox.value) { findBox.value = ''; findShow(); } else findShut(); }
  e.stopPropagation();
});
findList.addEventListener('pointerdown', e => e.preventDefault());   // the box keeps its focus until a row is chosen
findList.addEventListener('click', e => { const b = e.target.closest('.mfrow'); if (b) findPick(+b.dataset.i); });
findBox.addEventListener('blur', () => setTimeout(() => { if (document.activeElement !== findBox) { findList.hidden = true; if (!findBox.value.trim()) findShut(); } }, 150));
// "/" or Ctrl+K from anywhere on the map that is not a box being typed in
__on(window, 'keydown', e => {
  const t = e.target, typing = /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable;
  if (typing || e.altKey || !$('mapscreen') || $('mapscreen').hidden) return;
  if ((e.code === 'Slash' && !e.ctrlKey && !e.metaKey) || ((e.ctrlKey || e.metaKey) && e.code === 'KeyK')) { e.preventDefault(); findOpen(); }
});

// ---- the table of every community ----
const ctEl = document.createElement('div'); ctEl.className = 'mmodal'; ctEl.hidden = true;
ctEl.innerHTML = `<div class="mmcard ctcard" role="dialog" aria-modal="true" aria-labelledby="ctTitle"><div class="mmhead"><h3 id="ctTitle">ตารางชุมชนทั้งแผนที่</h3><div class="btns"><button type="button" class="btn" id="ctCsv">ส่งออก CSV</button><button type="button" class="btn" id="ctIn">นำเข้า CSV</button><button type="button" class="btn" id="ctClose">ปิด</button></div></div><input type="file" id="ctFile" accept=".csv,text/csv" hidden><div id="ctBody"></div></div>`;
$('mapbox').appendChild(ctEl);
const CTV = { k: 'people', d: -1, q: '', kind: '', st: '', short: '', sel: new Set(), msg: '' };
const CT_COLS = [['name', 'ชื่อ'], ['kind', 'ชนิด'], ['st', 'รัฐ'], ['people', 'ประชากร'], ['well', 'ความเป็นอยู่'], ['gdp', 'GDP'], ['short', 'ของที่ขาด']];
const CT_FOOD = new Set(['grain', 'protein', 'food']), CT_SHORT = 0.1;   // a class counts as short when a tenth or more of what the town wants of it goes unmet
// one row per community, from the year's books when there are any
function ctRows() {
  const rows = ECON ? ecoIncome(ecoGdp()) : [], by = new Map(rows.map(r => [r.c.id, r])), ki = ECON ? new Map(ECON.cities.map((c, k) => [c.id, k])) : new Map();
  const shortOf = (c, k) => !c.short || k == null ? [] : Object.entries(c.short).map(([cat, v]) => { const m = ECON.MK[k][cat], want = m ? m[1] : 0; return [cat, want > 0 ? v / want : 0]; }).filter(([cat, f]) => f >= CT_SHORT && ECAT[cat] && !ECAT[cat].people).sort((a, b) => b[1] - a[1]);
  return visibleCities().map(c => {
    const r = by.get(c.id), s = findCityState(c), sh = r ? shortOf(r.c, ki.get(c.id)) : [];
    return { id: c.id, name: c.name || '', kind: c.kind, kn: CK[c.kind] ? CK[c.kind].name : c.kind, st: s ? s.id : '', sn: s ? s.name : '', x: c.x, y: c.y, people: r ? r.people : 0, own: ECO.pop[c.id] > 0 ? ECO.pop[c.id] : 0, well: r ? r.well : null, gdp: r ? r.gdp : 0, short: sh, food: sh.some(([cat]) => CT_FOOD.has(cat)), note: c.note || '' };
  });
}
function ctShown(all) {
  const q = findFold(CTV.q); let L = all.filter(r => (!q || findFold(r.name).includes(q)) && (!CTV.kind || r.kind === CTV.kind) && (CTV.st === '' || (CTV.st === '.' ? !r.st : r.st === CTV.st)) && (!CTV.short || (CTV.short === 'food' ? r.food : r.short.length > 0)));
  const key = { name: r => r.name, kind: r => r.kn, st: r => r.sn, people: r => r.people, well: r => r.well == null ? -1 : r.well, gdp: r => r.gdp, short: r => r.short.length }[CTV.k] || (r => r.people);
  L = L.sort((a, b) => { const x = key(a), y = key(b); return (typeof x === 'string' ? x.localeCompare(y, 'th') : x - y) * CTV.d || a.name.localeCompare(b.name, 'th'); });
  return L;
}
function ctRender() {
  if (ctEl.hidden) return; const all = ctRows(), L = ctShown(all), dis = editable ? '' : ' disabled';
  for (const id of [...CTV.sel]) if (!all.some(r => r.id === id)) CTV.sel.delete(id);
  const nSel = CTV.sel.size, allOn = L.length > 0 && L.every(r => CTV.sel.has(r.id));
  let h = `<div class="ctbar"><input type="search" id="ctQ" placeholder="ชื่อชุมชน" value="${esc(CTV.q)}">`
    + `<select id="ctKind"><option value="">ทุกชนิด</option>${Object.entries(CK).map(([k, o]) => `<option value="${k}"${CTV.kind === k ? ' selected' : ''}>${esc(o.name)}</option>`).join('')}</select>`
    + `<select id="ctSt"><option value="">ทุกรัฐ</option><option value="."${CTV.st === '.' ? ' selected' : ''}>ไม่อยู่ในรัฐใด</option>${ECO.states.map(s => `<option value="${esc(s.id)}"${CTV.st === s.id ? ' selected' : ''}>${esc(s.name)}</option>`).join('')}</select>`
    + `<select id="ctShort"><option value="">ขาดหรือไม่ขาดก็ได้</option><option value="any"${CTV.short === 'any' ? ' selected' : ''}>ขาดของบางอย่าง</option><option value="food"${CTV.short === 'food' ? ' selected' : ''}>ขาดอาหาร</option></select>`
    + `<span class="w">${tf('@1 จาก @2 ชุมชน', L.length, all.length)}</span></div>`;
  if (editable) h += `<div class="ctbar ctedit"><span>${nSel ? tf('เลือกไว้ @1 ชุมชน', nSel) : 'ติ๊กแถวเพื่อแก้หลายชุมชนพร้อมกัน'}</span>`
    + `<select id="ctSetKind"${nSel ? '' : ' disabled'}><option value="">ชนิด: ไม่เปลี่ยน</option>${Object.entries(CK).map(([k, o]) => `<option value="${k}">${esc(o.name)}</option>`).join('')}</select>`
    + (typeof LAWK !== 'undefined' ? `<select id="ctLawG"${nSel ? '' : ' disabled'}><option value="">นโยบายแรงงาน: ไม่เปลี่ยน</option>${LAWK.map(g => `<option value="${g}">${esc(LAWG[g].n)}</option>`).join('')}</select><select id="ctLawV" disabled><option value="">ตามรัฐ</option></select>` : '')
    + `<button type="button" class="btn" id="ctApply"${nSel ? '' : ' disabled'}>ใช้กับที่เลือก</button><button type="button" class="btn" id="ctNone"${nSel ? '' : ' disabled'}>ล้างที่เลือก</button></div>`;
  if (CTV.msg) h += `<div class="tr w ctmsg">${esc(CTV.msg)}</div>`;
  const arrow = k => CTV.k === k ? (CTV.d > 0 ? ' ▲' : ' ▼') : '';
  h += `<div class="ctwrap"><table class="cttab"><thead><tr>${editable ? `<th class="ctc"><input type="checkbox" id="ctAll"${allOn ? ' checked' : ''} title="เลือกทุกแถวที่เห็น"></th>` : ''}${CT_COLS.map(([k, n]) => `<th data-ck="${k}"${['people', 'well', 'gdp'].includes(k) ? ' class="n"' : ''}${k === 'short' ? ` title="${esc('ชนิดของที่ได้ไม่ถึงเก้าในสิบของที่ต้องการ ตัวเลขคือส่วนที่ขาด')}"` : ''}>${esc(n)}${arrow(k)}</th>`).join('')}</tr></thead><tbody>`;
  for (const r of L.slice(0, 2000)) h += `<tr data-id="${esc(r.id)}"${CTV.sel.has(r.id) ? ' class="on"' : ''}>${editable ? `<td class="ctc"><input type="checkbox" data-cs="${esc(r.id)}"${CTV.sel.has(r.id) ? ' checked' : ''}${dis}></td>` : ''}`
    + `<td><button type="button" class="lnk" data-cgo="${esc(r.id)}">${esc(r.name || '(ไม่มีชื่อ)')}</button></td><td>${esc(r.kn)}</td><td>${esc(r.sn || '-')}</td><td class="n">${r.people ? socN(r.people) : '-'}${r.own ? ' <small title="จำนวนที่ตั้งเอง">✎</small>' : ''}</td>`
    + `<td class="n">${r.well == null ? '-' : Math.round(r.well)}</td><td class="n">${r.gdp ? fmtL(r.gdp) : '-'}</td><td>${r.short.length ? r.short.slice(0, 3).map(([cat, f]) => `${esc(ECAT[cat].name)} <small>${Math.round(f * 100)}%</small>`).join(' · ') + (r.short.length > 3 ? ` <small>+${r.short.length - 3}</small>` : '') : '-'}</td></tr>`;
  h += `</tbody></table>${L.length > 2000 ? `<div class="tr w">${esc(tf('แสดง 2,000 แถวแรกจาก @1 แถว', L.length))}</div>` : ''}</div>`;
  const keep = document.activeElement && document.activeElement.id === 'ctQ' ? $('ctQ').selectionStart : -1;
  $('ctBody').innerHTML = h; if (keep >= 0) { const q = $('ctQ'); q.focus(); q.setSelectionRange(keep, keep); }
}
function ctOpen() { CTV.msg = ''; $('ctIn').hidden = !editable; ctEl.hidden = false; ctRender(); }
function ctClose() { ctEl.hidden = true; }
$('ctClose').onclick = ctClose; ctEl.addEventListener('pointerdown', e => { if (e.target === ctEl) ctClose(); e.stopPropagation(); });
for (const ev of ['wheel', 'click', 'keydown']) ctEl.addEventListener(ev, e => { if (ev === 'keydown' && e.key === 'Escape') ctClose(); e.stopPropagation(); });
$('ctBody').addEventListener('input', e => { if (e.target.id === 'ctQ') { CTV.q = e.target.value; ctRender(); } });
$('ctBody').addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'ctKind') CTV.kind = t.value; else if (t.id === 'ctSt') CTV.st = t.value; else if (t.id === 'ctShort') CTV.short = t.value;
  else if (t.dataset.cs) { if (t.checked) CTV.sel.add(t.dataset.cs); else CTV.sel.delete(t.dataset.cs); }
  else if (t.id === 'ctAll') { for (const r of ctShown(ctRows())) if (t.checked) CTV.sel.add(r.id); else CTV.sel.delete(r.id); }
  else if (t.id === 'ctLawG') { const v = $('ctLawV'); v.innerHTML = t.value ? lawOpt(t.value, '', 'ตามรัฐ') : '<option value="">ตามรัฐ</option>'; v.disabled = !t.value; return; }
  else return;
  ctRender();
});
$('ctBody').addEventListener('click', e => {
  const th = e.target.closest('th[data-ck]'); if (th) { const k = th.dataset.ck; if (CTV.k === k) CTV.d = -CTV.d; else { CTV.k = k; CTV.d = ['name', 'kind', 'st'].includes(k) ? 1 : -1; } ctRender(); return; }
  const go = e.target.closest('[data-cgo]'); if (go) { const c = visibleCities().find(v => v.id === go.dataset.cgo); ctClose(); if (c) findGo({ k: 'c', id: c.id, name: c.name }); return; }
  if (e.target.id === 'ctNone') { CTV.sel.clear(); ctRender(); return; }
  if (e.target.id === 'ctApply') { ctApply(); return; }
});
// the cities' own fields in one step of the map's undo; the labour law in one step of the economy's
function ctCityOps(changes) {
  const ops = [];
  for (const [id, f] of changes) {
    const own = ownCity(id), b0 = own ? null : D.cities.find(c => c.id === id); if (!own && !b0) continue;
    const a = fieldsOf(own || { name: b0.name, kind: b0.kind || 'city', note: b0.note, x: b0.x, y: b0.y }), b = { ...a, ...f };
    if (sameFields(a, b)) continue;
    ops.push(own ? { k: 'c~', id, a, b } : { k: 'c+', c: { id, ...b } });
  }
  if (ops.length) { commitCityEdit(); doOp({ k: 'm', ops }); if (sel) refreshForm(); }
  return ops.length;
}
function ctApply() {
  if (!editable || !CTV.sel.size) return; const ids = [...CTV.sel], kind = $('ctSetKind') ? $('ctSetKind').value : '', g = $('ctLawG') ? $('ctLawG').value : '', v = $('ctLawV') ? $('ctLawV').value : '';
  let n = 0, m = 0;
  if (CK[kind]) n = ctCityOps(ids.map(id => [id, { kind }]));
  if (g && typeof lawSet === 'function') { for (const id of ids) { const L = ECO.lawc[id] || {}; if (lawSet(L, g, v, true)) m++; if (Object.keys(L).length) ECO.lawc[id] = L; else delete ECO.lawc[id]; } if (m) ecoChanged(false); }
  CTV.msg = n || m ? [n ? tf('เปลี่ยนชนิด @1 ชุมชน', n) : '', m ? tf('ตั้งนโยบายแรงงาน @1 ชุมชน', m) : ''].filter(Boolean).join(' · ') : 'ไม่มีอะไรเปลี่ยน';
  ctRender(); requestDraw();
}
// ---- CSV: the plain columns any spreadsheet reads; what comes back is matched by the community's id ----
const CT_CSV = ['id', 'name', 'kind', 'state', 'x', 'y', 'people', 'people_set', 'wellbeing', 'gdp', 'short', 'note'];
const csvCell = v => { const s = v == null ? '' : String(v); return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
function ctCsv() {
  const lines = [CT_CSV.join(',')];
  for (const r of ctShown(ctRows())) lines.push([r.id, r.name, r.kind, r.sn, r.x, r.y, Math.round(r.people), r.own || '', r.well == null ? '' : Math.round(r.well * 10) / 10, Math.round(r.gdp * 100) / 100, r.short.map(([cat, f]) => cat + ':' + Math.round(f * 100)).join(' '), r.note].map(csvCell).join(','));
  return '﻿' + lines.join('\r\n') + '\r\n';
}
function csvParse(text) {
  const rows = []; let row = [], cell = '', q = false; text = String(text || '').replace(/^﻿/, '');
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch; continue; }
    if (ch === '"') q = true; else if (ch === ',') { row.push(cell); cell = ''; } else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cell); cell = ''; if (row.some(c => c !== '')) rows.push(row); row = []; } else cell += ch;
  }
  row.push(cell); if (row.some(c => c !== '')) rows.push(row); return rows;
}
// read back: name, kind, place, note, and the head count typed by hand (empty clears it); the rest of the columns are the year's
// results and are left as they are
function ctImport(text) {
  if (!editable) return 'แผนที่นี้แก้ไม่ได้'; const rows = csvParse(text); if (rows.length < 2) return 'ไฟล์ไม่มีแถวข้อมูล';
  const head = rows[0].map(h => h.trim().toLowerCase()), col = k => head.indexOf(k); if (col('id') < 0) return 'ไฟล์ต้องมีคอลัมน์ id';
  const vis = new Map(visibleCities().map(c => [c.id, c])), changes = [], pop = []; let miss = 0, bad = 0;
  for (const r of rows.slice(1)) {
    const id = (r[col('id')] || '').trim(), c = vis.get(id); if (!c) { miss++; continue; }
    const f = {}, get = k => col(k) >= 0 && r[col(k)] != null ? r[col(k)] : null;
    const nm = get('name'); if (nm != null && nm.trim()) f.name = nm.trim().slice(0, 60);
    const kd = get('kind'); if (kd != null && kd.trim()) { if (CK[kd.trim()]) f.kind = kd.trim(); else bad++; }
    const x = get('x'), y = get('y'); if (x != null && y != null && x.trim() && y.trim()) { const X = +x, Y = +y, H = Number.isFinite(X) && Number.isFinite(Y) ? hexAt(X, Y) : -1; if (H >= 0 && !isW(eff(H))) { f.x = r1(X); f.y = r1(Y); } else bad++; }
    const nt = get('note'); if (nt != null) f.note = nt.slice(0, 600);
    if (Object.keys(f).length) changes.push([id, f]);
    const ps = get('people_set'); if (ps != null) { const n = ps.trim() === '' ? 0 : Math.round(+ps.replace(/[, ]/g, '')); if (Number.isFinite(n) && n >= 0) pop.push([id, Math.min(n, 5e7)]); else bad++; }
  }
  const n = ctCityOps(changes); let m = 0;
  for (const [id, v] of pop) { const was = ECO.pop[id] || 0; if (was === v) continue; if (v > 0) ECO.pop[id] = v; else delete ECO.pop[id]; m++; }
  if (m) ecoChanged(true);
  return [tf('แก้ @1 ชุมชน', n), m ? tf('ตั้งจำนวนคน @1 ชุมชน', m) : '', miss ? tf('ไม่พบรหัส @1 แถว', miss) : '', bad ? tf('ค่าที่อ่านไม่ได้ @1 ช่อง', bad) : ''].filter(Boolean).join(' · ');
}
$('ctCsv').onclick = async () => {
  const data = new Blob([ctCsv()], { type: 'text/csv;charset=utf-8' }), filename = FSLUG + '-communities.csv';
  if (downloads) { offer(filename, data); return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(data); a.download = filename; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
};
$('ctIn').onclick = () => { if (!editable) return; $('ctFile').value = ''; $('ctFile').click(); };
$('ctFile').addEventListener('change', async () => { const f = $('ctFile').files && $('ctFile').files[0]; if (!f) return; CTV.msg = ctImport(await f.text()); ctRender(); });
$('mtable').onclick = ctOpen;
{ const er = ecoRender; ecoRender = function () { er.apply(this, arguments); if (!ctEl.hidden) ctRender(); }; }
