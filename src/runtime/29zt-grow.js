// ---------- communities that better themselves (v0.26.0) ----------
// The owner (29 Nov 2026): each community should try to make itself more prosperous on its own. While the years run, a
// community with something to spare picks the thing it lacks most and builds it out of its own income over a few years: a
// well and drains, a granary, a school, a market square, its roads, terraces, a wall. Built, it stays. The owner can turn it
// off for the whole map or for one community, and can stop a project (which also takes away one already built).
// And, the owner's words: a community also looks for the goods that make life better, without hurting its income too much.
// While the years run it buys a little more of them each year, as long as that stays within a share of its income and its
// income is not falling; the extra it gets lifts how well its people live.
// The costs, the years, what each work does and the share of income are Claude's.
const GPROJ = {
  water: { name: 'บ่อน้ำและคูระบายน้ำ', yrs: 3, cost: 0.03, why: 'สุขภาพ +5' },
  granary: { name: 'ยุ้งฉางกลาง', yrs: 2, cost: 0.025, why: 'ความอดอยากเบาลงเกือบครึ่ง' },
  school: { name: 'โรงเรียนของชุมชน', yrs: 4, cost: 0.03, why: 'ได้โรงเรียนของเมือง จ่ายค่าดูแลตามการศึกษา' },
  market: { name: 'ลานตลาด', yrs: 2, cost: 0.025, why: 'น่าแวะและน่าอยู่ขึ้น ชนชั้นกลางเพิ่ม' },
  road: { name: 'ซ่อมทางและสะพาน', yrs: 2, cost: 0.02, why: 'การควบคุมของรัฐ +8 ความปลอดภัย +3' },
  terrace: { name: 'คันนาและขั้นบันได', yrs: 4, cost: 0.03, why: 'ธัญพืช +6% ดินเสื่อมช้าลงสามในสิบ' },
  wall: { name: 'รั้วและกำแพงดิน', yrs: 3, cost: 0.03, why: 'ความปลอดภัย +6' },
};
const GPIC = { water: 'well', granary: 'granary', school: 'book-cover', market: 'coins', road: 'road', terrace: 'wheat', wall: 'stone-wall' };
const GQOL = ['soap', 'medicine', 'clothing', 'furniture', 'pottery', 'oil', 'sugar', 'paper', 'herbs', 'salt', 'drink'].filter(c => ECAT[c]), GQS = new Set(GQOL);
Object.assign(ETUNE, {
  growCap: [0.03, 0, 0.1, 0.005, 'ส่วนของรายได้ที่ชุมชนยอมใช้สร้างของให้ตัวเองต่อปี', 'ชุมชนพัฒนาตัวเอง'],
  qolCap: [0.06, 0, 0.2, 0.01, 'ส่วนของรายได้ที่ชุมชนยอมใช้ซื้อของที่ทำให้ชีวิตดีขึ้นเพิ่ม', 'ชุมชนพัฒนาตัวเอง'],
});
ECO.growOff = false; ECO.growNo = {}; ECO.growBan = {};
const growBanned = (id, k) => (ECO.growBan[id] || []).includes(k);
const growOn = id => !ECO.growOff && !ECO.growNo[id];
const growBuilt = id => { const D = dynC(); return D && D.bt && D.bt[id] ? D.bt[id].filter(k => GPROJ[k] && !growBanned(id, k)) : []; };
const growHas = (id, k) => growBuilt(id).includes(k);
const growNow = id => { const D = dynC(), p = D && D.pj && D.pj[id]; return p && GPROJ[p.k] && !growBanned(id, p.k) && growOn(id) ? p : null; };
const growQd = id => { const D = dynC(); return D && D.qd && D.qd[id] && growOn(id) ? D.qd[id] : 0; };
const growAny = () => { const D = dynC(); return !!(D && ((D.bt && Object.keys(D.bt).length) || (D.pj && Object.keys(D.pj).length))); };
eduBuilt = id => growHas(id, 'school') ? ['town'] : []; growAnyF = growAny;

// ---- what each work does ----
{ const ho = healthOf; healthOf = function (r, k) { const H = ho(r, k); if (!growHas(r.c.id, 'water')) return H; H.parts.push([GPROJ.water.name, 5]); H.score += 5; return hRedo(H, r.c.id); }; }
{ const cf = comFx; comFx = function (id, kind) { const o = cf(id, kind); if (growHas(id, 'market')) { o.att += 0.04; o.mid += 0.02; } return o; }; }
{ const lc = landCare; landCare = function (id, k, s) { const o = lc(id, k, s); if (growHas(id, 'terrace')) { o.dm *= 0.7; o.grain *= 1.06; if (!o.soil.includes(GPROJ.terrace.name)) o.soil.push(GPROJ.terrace.name); } return o; }; }
{ const co = ctrlOf; ctrlOf = function (id) { const o = co(id); if (!o || o._grow || o.locked || !growHas(id, 'road')) return o; o._grow = 1; o.v = Math.min(100, o.v + 8); o.parts.push([GPROJ.road.name, 8, 'state']); return o; }; }
// on the year's figures: the granary, the wall and the roads; and what the next year needs to know
function growYear(rows) {
  const D = dynC(); for (const r of rows || []) { const x = DYN.city.get(r.c.id); if (!x) continue; const ec = ECON && ECON.cities[x.k]; x.inc = r.inc; x.qs = r.qolSpend || 0; x.well = r.well; x.raided = !!r.raid; x.intens = ec && ec.land ? ec.land.intens || 1 : 1; }
  if (!D) return;
  for (const [id, x] of DYN.city) {
    if (growHas(id, 'granary') && x.fam > 0.01) {
      let dd = 0; for (const p of x.dParts) if (/^ความอดอยาก/.test(p[0])) { const v = p[1] * 0.45; p[1] -= v; dd += v; } x.death -= dd;
      let du = 0; for (const p of x.uParts) if (/^ความอดอยาก/.test(p[0])) { const v = p[1] * 0.45; p[1] = Math.round((p[1] - v) * 10) / 10; du += v; } x.u = clamp(x.u - du, 0, 100); x.fam *= 0.55;
      x.dParts.push([GPROJ.granary.name + ' ช่วยไว้', -Math.round(dd * 1e4) / 1e4]);
    }
    const sadd = (t, v) => { x.sf += v; x.sParts.push([t, v]); };
    if (growHas(id, 'wall')) sadd(GPROJ.wall.name, 6); if (growHas(id, 'road')) sadd(GPROJ.road.name, 3); x.sf = clamp(x.sf, 0, 100);
  }
}
{ const dy = dynYear; dynYear = function (rows) { dy(rows); try { growYear(rows); } catch (err) { console.error('grow', err); } }; }

// ---- what it costs: the work in hand out of income, and the extra goods bought ----
function growMet(E, k, set, inSet, qd) {
  let a = 0, b = 0;
  for (const cat of ECATS) { let nd = E.need[k][cat]; if (!(nd > 0) || !ECAT[cat] || ECAT[cat].people || (set && set.has(cat) !== inSet)) continue; if (GQS.has(cat)) nd /= 1 + qd; const w = nd * ECAT[cat].v * (SOC_STAPLE.has(cat) ? 2 : 1); a += w * Math.min(1, (E.got[k][cat] || 0) / nd); b += w; }
  return b > 0 ? a / b : 1;
}
{ const sm0 = socMet; socMet = function (E, k, set, inSet) { const c = E && E.cities[k], q = c ? growQd(c.id) : 0; return q > 0 ? growMet(E, k, set, inSet, q) : sm0(E, k, set, inSet); }; }
{ const sn = socNeed; socNeed = function (c, cat) { const v = sn(c, cat); if (!GQS.has(cat)) return v; const q = growQd(c.id); return q > 0 ? v * (1 + q) : v; }; }
{ const sa = socApply; socApply = function (rows) {
  const out = sa(rows), E = ECON; if (!E || !dynC()) return out; const per = ECO.central.per;
  rows.forEach((r, k) => {
    const id = r.c.id, p = growNow(id);
    if (p) { const c = Math.min(GPROJ[p.k].cost, TU('growCap')) * Math.max(0, r.inc); r.inc -= c; r.growCost = c; }
    const q = growQd(id); if (!(q > 0) || !E.need[k]) return;
    let spend = 0, base = 0, extra = 0;
    for (const cat of GQOL) { const nd = E.need[k][cat]; if (!(nd > 0)) continue; const b0 = nd / (1 + q), got = E.got[k][cat] || 0, x = clamp(got - b0, 0, nd - b0), val = (E.P1[k][cat] || 1) * ECAT[cat].v; spend += x * val * per; extra += x * ECAT[cat].v; base += b0 * ECAT[cat].v; }
    if (spend > 0) { const cut = Math.min(spend, TU('qolCap') * Math.max(0, r.inc)); r.inc -= cut; r.qolSpend = cut; }
    const w = base > 0 ? Math.min(6, 12 * extra / base) : 0; if (w >= 0.3) { r.well = clamp(r.well + w, 0, 100); if (r.wellWhy) r.wellWhy.push(['ของที่ทำให้ชีวิตดีขึ้นที่ซื้อเพิ่ม', Math.round(w * 10) / 10]); }
  });
  return out;
}; }

// ---- the year turns: work goes on, a new one is chosen, the goods bought next year are weighed ----
function growNeed(id, x) {
  const H = HEALTH.get(id), hs = H ? H.score : x.hs, pr = PROSY.city.get(id), ct = typeof ctrlOf === 'function' ? ctrlOf(id) : null, inst = eduInst(id);
  return {
    water: (62 - hs) / 18,
    granary: 3 * x.fam + 2 * Math.max(0, 0.9 - x.fr),
    school: inst.includes('town') || inst.includes('academy') ? 0 : (35 - x.lit) / 25,
    market: pr ? (50 - pr.score) / 25 : 0,
    road: ct ? (65 - ct.v) / 20 : 0,
    terrace: x.intens > 1.02 ? 6 * (1 - x.soil) + (x.intens - 1) : 0,
    wall: x.raided ? 2.5 : (55 - x.sf) / 20,
  };
}
function growStep(C, E, D) {
  const D0 = C.dyn || {}, X = DYN.city; D.pj = {}; D.bt = {}; D.qd = {}; D.ipc = {};
  for (const c of E.cities) {
    const id = c.id, x = X.get(id); let bt = (D0.bt && D0.bt[id] || []).filter(k => GPROJ[k] && !growBanned(id, k)), pj = D0.pj && D0.pj[id] || null;
    if (pj && (!GPROJ[pj.k] || growBanned(id, pj.k) || !growOn(id))) pj = null;
    if (pj) { pj = { k: pj.k, left: pj.left - 1, y0: pj.y0 }; if (pj.left <= 0) { if (!bt.includes(pj.k)) bt = [...bt, pj.k]; pj = null; } }
    else if (x && growOn(id) && (c.people || 0) >= 50 && x.u < 75 && (x.inc || 0) > 0) {
      const need = growNeed(id, x), ok = k => !bt.includes(k) && !growBanned(id, k) && ((x.well || 0) >= 25 || k === 'water' || k === 'granary');
      const best = Object.entries(need).filter(([k, v]) => ok(k) && v >= 0.3).sort((a, b) => b[1] - a[1])[0];
      if (best) pj = { k: best[0], left: GPROJ[best[0]].yrs, y0: C.y };
    }
    if (pj) D.pj[id] = pj; if (bt.length) D.bt[id] = bt;
    // the goods that make life better: a little more each year while it fits the purse and the income holds
    let q = D0.qd && D0.qd[id] || 0; const ipc = x && c.people > 0 ? (x.inc || 0) / c.people : 0, ipc0 = D0.ipc && D0.ipc[id] || 0;
    if (x && growOn(id)) {
      const share = (x.inc || 0) + x.qs > 0 ? x.qs / ((x.inc || 0) + x.qs) : 0;
      const falling = ipc0 > 0 && ipc < ipc0 * 0.97, tight = share >= TU('qolCap') * 0.95 || x.fam > 0.1 || (x.well || 0) < 20;
      if (falling || tight) q = Math.max(0, q - 0.08); else if ((x.well || 0) < 85) q = Math.min(0.5, q + 0.05);
    } else q = 0;
    if (q > 0.001) D.qd[id] = simRound(q); if (ipc > 0) D.ipc[id] = simRound(ipc);
  }
}
{ const da = dynAdvance; dynAdvance = function (C, E) { const D = da(C, E); try { growStep(C, E, D); } catch (err) { console.error('grow', err); } return D; }; }

// ---- the document ----
{
  const ld = ecoLoad, sr = ecoSerial;
  ecoLoad = function (b) {
    ld(b); b = b || {}; const g = b.grow && typeof b.grow === 'object' ? b.grow : {}; ECO.growOff = !!g.off; ECO.growNo = {}; ECO.growBan = {};
    for (const id of (Array.isArray(g.no) ? g.no : []).slice(0, 4000)) if (typeof id === 'string') ECO.growNo[ecoStr(id, 120)] = 1;
    for (const [id, v] of Object.entries(g.ban || {}).slice(0, 4000)) { const a = [...new Set((Array.isArray(v) ? v : []).filter(k => GPROJ[k]))]; if (a.length) ECO.growBan[ecoStr(id, 120)] = a; }
  };
  ecoSerial = function () {
    const o = sr(), no = Object.keys(ECO.growNo), ban = Object.keys(ECO.growBan);
    if (ECO.growOff || no.length || ban.length) o.grow = { ...(ECO.growOff ? { off: 1 } : {}), ...(no.length ? { no } : {}), ...(ban.length ? { ban: JSON.parse(JSON.stringify(ECO.growBan)) } : {}) };
    return o;
  };
}
// a change the owner makes to the works runs the years again from the year shown
const growChanged = () => { if (TL.on && typeof evChanged === 'function') evChanged(TL.cur); else ecoChanged(false); };

// ---- in the community's form ----
{
  const anchor = $('cfEdu') || $('cfTraits'); if (anchor && !$('cfGrow')) { const d = document.createElement('div'); d.className = 'optrow'; d.id = 'cfGrow'; anchor.insertAdjacentElement('afterend', d); }
  const fill = () => {
    const box = $('cfGrow'); if (!box) return; const v = sel ? visibleCities().find(c => c.id === sel) : null; if (!v || !ECON) { box.hidden = true; box.innerHTML = ''; return; } box.hidden = false;
    const dis = editable && !tlGuest() ? '' : ' disabled', on = !ECO.growNo[sel], p = growNow(sel), bt = growBuilt(sel), ban = ECO.growBan[sel] || [], q = growQd(sel), r = ecoGdp().find(rr => rr.c.id === sel);
    let h = `<div class="tr">${ico('hammer-nails')}<b>ชุมชนพัฒนาตัวเอง</b> <label><input type="checkbox" data-grow="self"${on ? ' checked' : ''}${dis}> ชุมชนนี้ทำเอง</label>${ECO.growOff ? ' <small>(ปิดทั้งแผนที่อยู่)</small>' : ''}</div>`;
    if (!TL.on) h += `<div class="tr w">ชุมชนเลือกและสร้างของให้ตัวเองเมื่อเปิดไทม์ไลน์ ปีละอย่าง จากส่วนเกินของรายได้ และค่อย ๆ ซื้อของที่ทำให้ชีวิตดีขึ้นเพิ่มโดยไม่ให้รายได้ตก</div>`;
    else {
      if (p) h += `<div class="tr">กำลังสร้าง <b>${esc(GPROJ[p.k].name)}</b> อีก ${p.left} ปี · ใช้ราว ${Math.round(Math.min(GPROJ[p.k].cost, TU('growCap')) * 1000) / 10}% ของรายได้ต่อปี <button type="button" class="btn sm" data-grow="stop" data-gk="${p.k}"${dis}>หยุด</button></div><div class="tr w">${esc(GPROJ[p.k].why)}</div>`;
      if (bt.length) h += `<div class="tr">สร้างเสร็จแล้ว: ${bt.map(k => `<span class="kinchip" title="${esc(GPROJ[k].why)}">${ico(GPIC[k])}${esc(GPROJ[k].name)} <a href="#" data-grow="stop" data-gk="${k}" title="รื้อออก">×</a></span>`).join(' ')}</div>`;
      if (!p && !bt.length) h += `<div class="tr w">${on && !ECO.growOff ? 'ยังไม่ได้สร้างอะไร ชุมชนจะเลือกเองเมื่อมีส่วนเกิน' : 'ปิดไว้'}</div>`;
      if (q > 0) h += `<div class="tr w">ซื้อของที่ทำให้ชีวิตดีขึ้นเพิ่ม ${Math.round(q * 100)}% (สบู่ ยา เสื้อผ้า ของใช้ในบ้าน และอื่น ๆ)${r && r.qolSpend ? ' ใช้ ' + Math.round(1000 * r.qolSpend / Math.max(1e-9, r.inc + r.qolSpend)) / 10 + '% ของรายได้' : ''}</div>`;
    }
    if (ban.length) h += `<div class="tr w">ห้ามสร้าง: ${ban.map(k => `${esc(GPROJ[k].name)} <a href="#" data-grow="allow" data-gk="${k}">ยกเลิก</a>`).join(' · ')}</div>`;
    box.innerHTML = h;
  };
  const rf = refreshForm; refreshForm = function () { rf(); fill(); };
  __on(document, 'change', e => { const el = e.target; if (!el || !el.dataset || el.dataset.grow !== 'self' || !editable || !sel) return; if (el.checked) delete ECO.growNo[sel]; else ECO.growNo[sel] = 1; growChanged(); fill(); });
  __on(document, 'click', e => {
    const a = e.target.closest ? e.target.closest('[data-grow="stop"],[data-grow="allow"]') : null; if (!a || !editable || !sel) return; e.preventDefault(); const k = a.dataset.gk; if (!GPROJ[k]) return;
    const s = new Set(ECO.growBan[sel] || []); if (a.dataset.grow === 'stop') s.add(k); else s.delete(k); if (s.size) ECO.growBan[sel] = [...s]; else delete ECO.growBan[sel]; growChanged(); fill();
  });
}
// the switch for the whole map, in the timeline's tab of the tuning (beside the years' figures)
{ const g = ecoGdpHTML; ecoGdpHTML = function () { return g() + growGdpHTML(); }; }
function growGdpHTML() {
  const dis = editable && !tlGuest() ? '' : ' disabled', D = dynC(); let n = 0, b = 0, cnt = {};
  if (D) { for (const p of Object.values(D.pj || {})) { n++; } for (const L of Object.values(D.bt || {})) for (const k of L) { b++; cnt[k] = (cnt[k] || 0) + 1; } }
  return `<h4>ชุมชนพัฒนาตัวเอง</h4><div class="tr"><label><input type="checkbox" data-grow="all"${!ECO.growOff ? ' checked' : ''}${dis}> ให้ชุมชนสร้างของและหาของที่ทำให้ชีวิตดีขึ้นเองเมื่อเปิดไทม์ไลน์</label></div>`
    + (D ? `<div class="tr w">ปีนี้กำลังสร้าง ${n} แห่ง · สร้างเสร็จแล้ว ${b} อย่าง${b ? ': ' + Object.entries(cnt).map(([k, v]) => esc(GPROJ[k].name) + ' ' + v).join(' · ') : ''}</div>` : '')
    + `<p class="note">ทุกปี ชุมชนที่ไม่อดอยากและไม่ลุกฮือเลือกของที่ขาดที่สุดหนึ่งอย่าง สุขภาพต่ำสร้างบ่อน้ำ อดอยากสร้างยุ้งฉาง อ่านออกน้อยสร้างโรงเรียน ยากจนสร้างลานตลาด รัฐคุมไม่ถึงซ่อมทาง ดินเสื่อมทำคันนา ถูกปล้นหรือไม่ปลอดภัยสร้างกำแพง ใช้รายได้ไม่เกินร้อยละ ${ecoPc(TU('growCap'))} ต่อปีจนเสร็จ และซื้อสบู่ ยา เสื้อผ้า และของใช้เพิ่มทีละน้อยตราบที่ไม่เกินร้อยละ ${ecoPc(TU('qolCap'))} ของรายได้และรายได้ต่อหัวไม่ตก หยุดหรือรื้อได้ในฟอร์มของชุมชน</p>`;
}
$('ecobody').addEventListener('change', e => { const el = e.target; if (!editable || el.dataset.grow !== 'all') return; ECO.growOff = !el.checked; growChanged(); setTimeout(() => ecoRender(), 200); });
