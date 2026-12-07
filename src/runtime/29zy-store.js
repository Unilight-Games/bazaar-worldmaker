// ---------- the stores of a community (v0.27.0) ----------
// The owner (29 Nov 2026): each town's store should be limited, and raised a step at a time as schooling is. While the years
// run a town keeps what it did not eat or sell, up to what its stores hold, and loses some of it to rot and rats each year.
// Five steps, from the jars in each house to a store built to keep things for years: each holds more, lets less spoil, and
// costs a share of the town's income to keep. The owner sets a town's step; a state can see to stores in every town; a granary a
// community built for itself (29zt) is the first step. Hunger is softer the more is kept. The numbers are Claude's.
const STORE = [
  { name: 'ยุ้งและไหในบ้าน', cap: 0.5, rot: 1, cost: 0, fam: 1, why: 'แต่ละบ้านเก็บของกินพอข้ามฤดู' },
  { name: 'ยุ้งฉางชุมชน', cap: 1, rot: 0.8, cost: 0.003, fam: 0.85, why: 'ยุ้งกลางของชุมชน เก็บได้ราวหนึ่งปีของที่ใช้' },
  { name: 'โกดังเมือง', cap: 2, rot: 0.6, cost: 0.008, fam: 0.7, why: 'โกดังอิฐแห้งและมีคนเฝ้า เก็บได้สองปี' },
  { name: 'คลังหลวง', cap: 3, rot: 0.4, cost: 0.015, fam: 0.6, why: 'คลังใหญ่มีระบบบัญชี กันหนูและความชื้น เก็บได้สามปี' },
  { name: 'คลังเก็บรักษาพิเศษ', cap: 4, rot: 0.2, cost: 0.025, fam: 0.5, why: 'ห้องเย็นใต้ดิน ถ้ำเกลือ หรือคลังที่ใช้เวทรักษา ของแทบไม่เสีย' },
];
const STOREP = { none: ['ไม่มีนโยบาย', 0, 'แต่ละชุมชนดูแลคลังของตัวเอง'], granary: ['ยุ้งฉางหลวงทุกชุมชน', 1, 'รัฐสร้างยุ้งฉางให้ทุกชุมชนที่ยังไม่มี'], reserve: ['คลังสำรองทั่วประเทศ', 2, 'รัฐสร้างโกดังสำรองให้ทุกชุมชนที่ยังไม่มี'] };
const STOREK = { capital: 2, city: 1, town: 1, fort: 1 };
ECO.store = {};
// v0.47.0: the kind of each community, looked up once and kept until something changes (STORE_KIND is let go with the kept
// rows of 29ye-once.js). storeTier is asked for every good of every community in a year; it used to make the whole list of
// communities anew for each ask and search it: 180 communities, 36 goods, three asks, 180 copies a time.
let STORE_KIND = null;
function storeTier(id) {
  if (!STORE_KIND) { STORE_KIND = new Map(); for (const c of visibleCities()) STORE_KIND.set(c.id, c.kind); }
  const kind = STORE_KIND.get(id), own = ECO.store[id], s = typeof govState === 'function' ? govState(id) : null, pol = s && s.sys !== 'anar' && STOREP[s.store] ? STOREP[s.store][1] : 0;
  let t = own != null ? own : STOREK[kind] || 0, by = own != null ? 'own' : 'kind';
  if (pol > t) { t = pol; by = 'state'; } if (t < 1 && typeof growHas === 'function' && growHas(id, 'granary')) { t = 1; by = 'built'; }
  return { t: clamp(t, 0, STORE.length - 1), by };
}
const storeOf = id => STORE[storeTier(id).t];
storeCap = (c, cat, need) => storeOf(c.id).cap * need + 0.5 * Math.min(1, storeOf(c.id).cap);
storeKeep = (c, cat, k) => 1 - (1 - k) * storeOf(c.id).rot;
// what keeping them costs
{ const sa = socApply; socApply = function (rows) {
  const out = sa(rows); if (!ECON) return out;
  for (const r of rows) { const S = storeOf(r.c.id); if (!(S.cost > 0)) continue; const c = S.cost * Math.max(0, r.inc); r.inc -= c; r.storeCost = c; }
  return out;
}; }
// hunger is softer with something put by
function storeYear() {
  for (const [id, x] of DYN.city) { const S = storeOf(id); if (S.fam === 1 || !(x.fam > 0.01)) continue;
    let dd = 0; for (const p of x.dParts) if (rowFam(p)) { const v = p[1] * (1 - S.fam); p[1] -= v; dd += v; } x.death -= dd;
    let du = 0; for (const p of x.uParts) if (rowFam(p)) { const v = p[1] * (1 - S.fam); p[1] = Math.round((p[1] - v) * 10) / 10; du += v; } x.u = clamp(x.u - du, 0, 100);
    if (dd > 0) x.dParts.push([S.name + ' ช่วยไว้', -Math.round(dd * 1e4) / 1e4]); }
}
{ const dy = dynYear; dynYear = function (rows) { dy(rows); try { storeYear(); } catch (err) { console.error('store', err); } }; }
// ---- the document ----
{ const ld = ecoLoad, sr = ecoSerial;
  ecoLoad = function (b) { ld(b); b = b || {}; ECO.store = {}; for (const [id, v] of Object.entries(b.store || {}).slice(0, 4000)) { const t = Math.round(+v); if (t >= 0 && t < STORE.length) ECO.store[ecoStr(id, 120)] = t; }
    const raw = new Map(((Array.isArray(b.states)) ? b.states : []).filter(x => x && typeof x.id === 'string').map(x => [x.id, x])); for (const s of ECO.states) { const r = raw.get(s.id); delete s.store; if (r && STOREP[r.store] && r.store !== 'none') s.store = r.store; } };
  ecoSerial = function () { const o = sr(); if (Object.keys(ECO.store).length) o.store = { ...ECO.store }; return o; };
}
// ---- in the community's form ----
{
  const anchor = $('cfEdu') || $('cfTraits'); if (anchor && !$('cfStore')) { const d = document.createElement('div'); d.className = 'optrow'; d.id = 'cfStore'; anchor.insertAdjacentElement('afterend', d); }
  const fill = () => {
    const box = $('cfStore'); if (!box) return; const v = sel ? visibleCities().find(c => c.id === sel) : null; if (!v || !ECON) { box.hidden = true; box.innerHTML = ''; return; } box.hidden = false;
    const dis = editable ? '' : ' disabled', T = storeTier(sel), S = STORE[T.t], own = ECO.store[sel], C = dynC() ? SIMC : null, st = C && C.stock[sel] || {};
    const k = ECON.cities.findIndex(c => c.id === sel), mk = k >= 0 && ECON.MK[k] || {}, held = ['grain', 'protein'].reduce((a, c) => a + (st[c] || 0), 0), need = ['grain', 'protein'].reduce((a, c) => a + (mk[c] ? mk[c][1] : 0), 0);
    box.innerHTML = `<label>${ico(['chest', 'granary', 'barn', 'locked-chest', 'crystal-cluster'][T.t])}คลัง <select data-store="1"${dis}><option value=""${own == null ? ' selected' : ''}>ตามชนิดชุมชน (${esc(STORE[STOREK[v.kind] || 0].name)})</option>${STORE.map((o, i) => `<option value="${i}"${own === i ? ' selected' : ''}>ขั้น ${i + 1}: ${esc(o.name)}</option>`).join('')}</select></label>`
      + `<div class="tr w">${esc(S.why)} · เก็บได้ ${S.cap} เท่าของที่ใช้ต่อปี · ของเสีย ${S.rot === 1 ? 'ตามปกติ' : 'ลดลง ' + Math.round((1 - S.rot) * 100) + '%'} · ค่าดูแล ${Math.round(S.cost * 1000) / 10}% ของรายได้${S.fam < 1 ? ' · ความอดอยากเบาลง ' + Math.round((1 - S.fam) * 100) + '%' : ''}${T.by === 'state' ? ' · รัฐสร้างให้' : T.by === 'built' ? ' · ชุมชนสร้างยุ้งฉางเอง' : ''}</div>`
      + (C ? `<div class="tr w">อาหารในคลังตอนนี้ราว ${need > 0 ? (12 * held / need).toFixed(1) : '0'} เดือน จากที่เก็บได้ ${(12 * S.cap).toFixed(0)} เดือน</div>` : '<div class="tr w">ของในคลังสะสมเมื่อเปิดไทม์ไลน์</div>');
  };
  const rf = refreshForm; refreshForm = function () { rf(); fill(); };
  __on(document, 'change', e => { const el = e.target; if (!el.dataset || !el.dataset.store || !sel || !editable) return; if (el.value === '') delete ECO.store[sel]; else ECO.store[sel] = clamp(+el.value | 0, 0, STORE.length - 1); if (TL.on && typeof evChanged === 'function') evChanged(TL.cur); else ecoChanged(false); fill(); });
}
// ---- in the state's card ----
{ const rs = raidStateHTML; raidStateHTML = function (s) {
  const h = rs(s); if (s.sys === 'anar') return h; const dis = editable ? '' : ' disabled', cur = STOREP[s.store] ? s.store : 'none';
  return h + `<label class="ef"><span>นโยบายคลังสำรอง</span><select data-f="sstore"${dis}>${Object.entries(STOREP).map(([k, v]) => `<option value="${k}"${k === cur ? ' selected' : ''}>${esc(v[0])}</option>`).join('')}</select></label><div class="tr w">${esc(STOREP[cur][2])}</div>`;
}; }
$('ecobody').addEventListener('change', e => { const el = e.target; if (!editable || el.dataset.f !== 'sstore') return; const b0 = el.closest('[data-s]'), s = b0 && ECO.states.find(x => x.id === b0.dataset.s); if (!s || !STOREP[el.value]) return; if (el.value === 'none') delete s.store; else s.store = el.value; if (TL.on && typeof evChanged === 'function') evChanged(TL.cur); else ecoChanged(false); ecoRender(); });
