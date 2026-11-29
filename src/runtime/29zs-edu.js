// ---------- schooling: the community's schools and the state's policy (v0.26.0) ----------
// The owner (29 Nov 2026): education for communities and for states. A community keeps its own schools (a temple school, a
// town school, a guild's workshop, an academy); a state has a policy for the whole land. Schooling costs a share of the
// community's income every year, as the sanitation law does (29zk), and gives back readers, doctors (health), trained
// craftsmen (more made goods) and scholars (the state's knowledge grows faster while the years run).
// The figures (how many readers, doctors and scholars each school makes, and what it costs) are Claude's.
const EDUI = {
  temple: { name: 'โรงเรียนวัด', lit: 8, cost: 0.004, doc: 0.2, craft: 0, sch: 0.3, why: 'นักบวชสอนอ่านเขียนและตำรา ค่าดูแลถูก' },
  town: { name: 'โรงเรียนของเมือง', lit: 15, cost: 0.012, doc: 0.3, craft: 0.02, sch: 0.3, why: 'สอนลูกชาวบ้านอ่านเขียนคิดเลข' },
  guild: { name: 'โรงฝึกช่างของกิลด์', lit: 4, cost: 0.008, doc: 0, craft: 0.06, sch: 0, why: 'ฝึกลูกมือเป็นช่าง ทำของได้มากและดีขึ้น' },
  academy: { name: 'สถาบันวิชาการ', lit: 8, cost: 0.02, doc: 1, craft: 0.02, sch: 1.2, why: 'สอนแพทย์ นักปราชญ์ และวิชาชั้นสูง แพงที่สุด' },
};
const EDUP = {
  none: { name: 'ไม่มีนโยบาย', lit: 0, cost: 0, doc: 0, craft: 0, sch: 0, why: 'แต่ละชุมชนดูแลกันเอง' },
  temple: { name: 'ฝากศาสนาสอน', lit: 4, cost: 0.003, doc: 0.1, craft: 0, sch: 0.1, why: 'รัฐอุดหนุนวัดให้สอนลูกชาวบ้าน ถูกแต่ได้ไม่มาก' },
  public: { name: 'โรงเรียนหลวงทั่วประเทศ', lit: 12, cost: 0.015, doc: 0.2, craft: 0.02, sch: 0.2, why: 'ทุกชุมชนมีโรงเรียนของรัฐ แพงแต่คนอ่านออกมาก' },
  elite: { name: 'สอนเฉพาะลูกขุนนางและคนรวย', lit: 4, cost: 0.006, doc: 0.3, craft: 0, sch: 0.5, why: 'คนอ่านออกน้อย แต่ได้หมอและนักปราชญ์' },
};
ECO.edu = {};
let eduBuilt = id => [], growAnyF = () => false;   // filled in by 29zt                          // the schools a community built for itself while the years ran (29zt)
const eduInst = id => { const s = new Set((ECO.edu[id] || []).filter(k => EDUI[k])); for (const k of eduBuilt(id)) if (EDUI[k]) s.add(k); return [...s]; };
function eduOf(id) {
  const s = typeof govState === 'function' ? govState(id) : null, P = s && s.sys !== 'anar' && EDUP[s.edu] ? s.edu : 'none', o = { lit: 0, cost: 0, doc: 0, craft: 0, sch: 0, parts: [], pol: P, inst: eduInst(id) };
  const add = (n, x) => { for (const k of ['lit', 'cost', 'doc', 'craft', 'sch']) o[k] += x[k] || 0; if (x.lit) o.parts.push([n, x.lit]); };
  for (const k of o.inst) add(EDUI[k].name, EDUI[k]); if (P !== 'none') add('นโยบายการศึกษาของรัฐ (' + EDUP[P].name + ')', EDUP[P]);
  return o;
}
const eduAny = () => Object.keys(ECO.edu).length || ECO.states.some(s => s.edu && s.edu !== 'none') || growAnyF();
// upkeep, out of the community's income
{ const sa = socApply; socApply = function (rows) {
  const out = sa(rows); if (!ECON || !eduAny()) return out;
  for (const r of rows) { const e = eduOf(r.c.id); r.edu = e; if (e.cost > 0) { const c = e.cost * Math.max(0, r.inc); r.inc -= c; r.eduCost = c; } }
  return out;
}; }
// readers
function eduYear() {
  if (!eduAny()) return;
  for (const [id, x] of DYN.city) { const e = eduOf(id); if (!e.parts.length) continue; for (const [n, v] of e.parts) { x.lit += v; x.lParts.push([n, v]); } x.lit = clamp(x.lit, 0, 100); }
}
{ const dy = dynYear; dynYear = function (rows) { dy(rows); try { eduYear(); } catch (err) { console.error('edu', err); } }; }
// doctors
{ const ho = healthOf; healthOf = function (r, k) { const H = ho(r, k); if (!eduAny()) return H; const e = eduOf(r.c.id); if (!(e.doc > 0)) return H; const v = 6 * Math.min(1.5, e.doc / 0.5); H.parts.push(['หมอที่ผ่านการศึกษา', Math.round(v * 10) / 10]); H.score += v; return hRedo(H, r.c.id); }; }
// trained craftsmen
{ const sm = socMake; socMake = function (c, m) { const v = sm(c, m); if (!eduAny()) return v; const e = eduOf(c.id); return e.craft > 0 ? v * (1 + 2 * Math.min(0.15, e.craft)) : v; }; }
// scholars: each state's knowledge grows a little faster a year (29zo)
function eduStep(C, E, D) {
  if (!eduAny()) return; const w = new Map();
  for (const c of E.cities) { const s = govState(c.id); if (!s || s.sys === 'anar') continue; const e = eduOf(c.id), o = w.get(s.id) || w.set(s.id, [0, 0]).get(s.id); o[0] += (c.people || 0) * e.sch; o[1] += c.people || 0; }
  for (const [sid, [a, p]] of w) { const ix = p > 0 ? a / p : 0; if (ix > 0) D.kn[sid] = simRound((D.kn[sid] || 0) + 0.6 * ix); }
}
{ const da = dynAdvance; dynAdvance = function (C, E) { const D = da(C, E); try { eduStep(C, E, D); } catch (err) { console.error('edu', err); } return D; }; }

// ---- the document: the community's schools; the state's policy rides on the state ----
{
  const ld = ecoLoad, sr = ecoSerial;
  ecoLoad = function (b) {
    ld(b); b = b || {}; ECO.edu = {};
    for (const [id, v] of Object.entries(b.edu || {}).slice(0, 4000)) { const a = [...new Set((Array.isArray(v) ? v : []).filter(k => EDUI[k]))]; if (a.length) ECO.edu[ecoStr(id, 120)] = a; }
    const raw = new Map(((Array.isArray(b.states)) ? b.states : []).filter(x => x && typeof x.id === 'string').map(x => [x.id, x]));
    for (const s of ECO.states) { const r = raw.get(s.id); if (r && EDUP[r.edu] && r.edu !== 'none') s.edu = r.edu; }
  };
  ecoSerial = function () { const o = sr(); if (Object.keys(ECO.edu).length) o.edu = JSON.parse(JSON.stringify(ECO.edu)); return o; };
}

// ---- in the community's form ----
const eduPer = (n, per) => { const v = n * per / 1000; return v >= 10 ? socN(v) + ' คน' : v >= 1 ? Math.round(v) + ' คน' : v > 0 ? 'ไม่ถึงหนึ่งคน' : 'ไม่มี'; };
{
  const anchor = $('cfTraits'); if (anchor && !$('cfEdu')) { const d = document.createElement('div'); d.className = 'optrow'; d.id = 'cfEdu'; anchor.insertAdjacentElement('afterend', d); }
  const fill = () => {
    const box = $('cfEdu'); if (!box) return; const v = sel ? visibleCities().find(c => c.id === sel) : null; if (!v || !ECON) { box.hidden = true; box.innerHTML = ''; return; } box.hidden = false;
    const dis = editable ? '' : ' disabled', own = new Set(ECO.edu[sel] || []), built = new Set(eduBuilt(sel)), e = eduOf(sel), x = typeof dynCity === 'function' ? dynCity(sel) : null, ppl = x ? x.people : 0;
    box.innerHTML = `<span class="lbl">${ico('book-cover')}การศึกษา</span>` + Object.entries(EDUI).map(([k, t]) => `<label class="trait" title="${esc(t.why)} อ่านออก +${t.lit} ค่าดูแล ${Math.round(t.cost * 1000) / 10}% ของรายได้"><input type="checkbox" data-edu="${k}"${own.has(k) || built.has(k) ? ' checked' : ''}${built.has(k) && !own.has(k) ? ' disabled' : dis}> ${esc(t.name)}${built.has(k) && !own.has(k) ? ' (ชุมชนสร้างเอง)' : ''}</label>`).join('')
      + (e.inst.length || e.pol !== 'none' ? `<div class="tr w">อ่านออกเพิ่ม ${e.lit} · ค่าดูแล ${Math.round(e.cost * 1000) / 10}% ของรายได้ทุกปี · หมอ${eduPer(ppl, e.doc)} · ช่างที่ฝึกมา ${Math.round(e.craft * 100)}% ของแรงงาน (ของทำมือ +${Math.round(200 * Math.min(0.15, e.craft))}%) · นักปราชญ์${eduPer(ppl, e.sch)}${e.pol !== 'none' ? ' · รวมนโยบายของรัฐ' : ''}</div>` : '<div class="tr w">ยังไม่มีโรงเรียน คนอ่านออกได้จากชนชั้นกลาง ชนชั้นสูง ตำรา และความเชื่อ</div>');
  };
  const rf = refreshForm; refreshForm = function () { rf(); fill(); };
  __on(document, 'change', e => {
    const el = e.target; if (!el || !el.dataset || !el.dataset.edu || !editable || !sel || !EDUI[el.dataset.edu]) return;
    const a = new Set(ECO.edu[sel] || []); if (el.checked) a.add(el.dataset.edu); else a.delete(el.dataset.edu);
    if (a.size) ECO.edu[sel] = Object.keys(EDUI).filter(k => a.has(k)); else delete ECO.edu[sel]; ecoChanged(false); fill();
  });
}
// ---- in the state's card ----
{ const rs = raidStateHTML; raidStateHTML = function (s) {
  const h = rs(s); if (s.sys === 'anar') return h; const dis = editable ? '' : ' disabled', cur = EDUP[s.edu] ? s.edu : 'none';
  return h + `<label class="ef"><span>นโยบายการศึกษา</span><select data-f="sedu"${dis}>${Object.entries(EDUP).map(([k, v]) => `<option value="${k}"${k === cur ? ' selected' : ''}>${esc(v.name)}</option>`).join('')}</select></label><div class="tr w">${esc(EDUP[cur].why)}${cur !== 'none' ? ` · อ่านออก +${EDUP[cur].lit} ทุกชุมชน · ค่าดูแล ${Math.round(EDUP[cur].cost * 1000) / 10}% ของรายได้ชุมชน` : ''}</div>`;
}; }
$('ecobody').addEventListener('change', e => { const el = e.target; if (!editable || el.dataset.f !== 'sedu') return; const b0 = el.closest('[data-s]'), s = b0 && ECO.states.find(x => x.id === b0.dataset.s); if (!s || !EDUP[el.value]) return; if (el.value === 'none') delete s.edu; else s.edu = el.value; ecoChanged(false); ecoRender(); });
