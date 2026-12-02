
// ---------- health and hygiene (v0.23.0) ----------
// The owner asked (28 Nov 2026) for health and hygiene with a measure in levels, as prosperity has, hanging on the ground, the
// culture, the faith, the food, the laws of the town, and goods and services.
// A community's health, 0 to 100, from 48:
//   ground    the share of its worked land that is swamp, wet jungle or paddy, where fevers breed (to −15), less where the
//             year is cool; dry waste and the hard cold (to −4); a river or a lake for clean water (+3); hills and mountains (+2)
//   crowding  the more people, the faster sickness passes (−2.5 for each doubling past a market town's size); a slum (−8)
//   food      the variety of the common table (to +8); land too short to feed it (to −10)
//   goods     medicine (to +10), soap (to +6) and herbs (to +3), as far as what reaches the town meets its need
//   services  water and drains (+8), a house of healing (+6), an organisation of charity (+3) or of faith (+1.5)
//   belief    cleansing rites and bathhouses (+5, +4), folk healers (+4), holy water (+2), fasting or no meat (+1)
//   law       the state's rules for the town: none, basic (wells and refuse, +4) or strict (drains and quarantine, +9, at a
//             hundredth of the town's income)
//   raids     a raiding ground (−4)
//   raw food  a culture that eats meat and fish raw (asked 28 Nov 2026, after Isan's koi pla and Siberia's frozen fish): liver
//             flukes from raw freshwater fish (to −8, as warm as the land is, since the far north eats its fish frozen and
//             hard freezing kills the young flukes), sickness from raw pork and blood (to −4), raw greens washed in foul water
//             (−2, none with drains or a strict law), all halved by a strict law; but in the cold, where greens and fruit are
//             scarce, raw meat and offal keep the vitamins that cooking loses (+4). The cold without greens and without raw
//             food brings scurvy (−3)
// Its level, by bands: dire under 35, poor under 50, fair under 65, good under 80, excellent above. How long people live follows
// (hLife below, since v0.23.1; it was 22 years and 0.4 for each point), and the chance of a plague the other way. Health lifts or lowers well-being (to ±3), and
// prosperity counts it (29zg). Every number is Claude's.
// v0.23.1 (the owner, 29 Nov 2026: people should live longer, a hundred years at most): how long people live on average runs from
// 22 years at no health to 100 at full health, slowly where health is poor and faster as it gets good: 48 points (where every
// community starts) give about 48 years, 65 about 63, 80 about 78, 100 a hundred. All three numbers are in the Numbers tab.
Object.assign(ETUNE, {
  lifeMin: [22, 15, 60, 1, 'อายุขัยเฉลี่ยเมื่อสุขภาพต่ำสุด (ปี)', 'สุขภาพและอายุขัย'],
  lifeMax: [100, 40, 130, 1, 'อายุขัยเฉลี่ยเมื่อสุขภาพเต็มร้อย (ปี)', 'สุขภาพและอายุขัย'],
  lifeCurve: [1.5, 0.5, 3, 0.1, 'ความโค้งของอายุขัย: 1 คืออายุขัยเพิ่มเท่ากันทุกคะแนน มากกว่า 1 คือขึ้นช้าตอนสุขภาพแย่และเร่งขึ้นตอนสุขภาพดี', 'สุขภาพและอายุขัย'],
});
const hLife = s => { const lo = TU('lifeMin'), hi = Math.max(lo, TU('lifeMax')); return Math.round(lo + (hi - lo) * Math.pow(clamp(s, 0, 100) / 100, TU('lifeCurve'))); };
const HLV = [
  ['ทรุดโทรม', '#a8402e', 'โรคชุกชุม คนตายเร็ว เด็กรอดน้อย'],
  ['อ่อนแอ', '#c8803c', 'เจ็บป่วยบ่อย โรคระบาดมาเป็นระยะ'],
  ['ไม่ดีไม่ร้าย', '#c8b450', 'เจ็บป่วยตามฤดู แต่คนส่วนใหญ่รอด'],
  ['แข็งแรง', '#6aae5a', 'น้ำสะอาด อาหารพอ หมอและยาหาได้'],
  ['สมบูรณ์', '#3c9c9c', 'คนแข็งแรง อายุยืน โรคระบาดแทบไม่มี'],
];
const ESAN = { none: ['ไม่มีกฎ', 0, 0, 'แต่ละบ้านจัดการน้ำและขยะเอง'], basic: ['พื้นฐาน', 4, 0, 'บ่อน้ำสาธารณะ ที่ทิ้งขยะนอกเมือง และห้ามทิ้งของเสียลงน้ำดื่ม สุขภาพ +4'], strict: ['เข้มงวด', 9, 0.01, 'ท่อระบายน้ำ ตรวจตลาด และกักคนป่วยเมื่อมีโรคระบาด สุขภาพ +9 ใช้รายได้ของเมืองหนึ่งในร้อย'] };
Object.assign(COMT, {
  sewer: { name: 'มีประปาและท่อระบายน้ำ', well: 1, why: 'น้ำสะอาด ของเสียไม่ค้างในเมือง สุขภาพ +8' },
  hospital: { name: 'มีโรงหมอหรือโรงพยาบาล', well: 1, att: 0.02, why: 'รักษาคนป่วยและคนเดินทาง สุขภาพ +6' },
});
Object.assign(RELT, {
  ablution: { name: 'ชำระล้างร่างกาย', why: 'ล้างมือล้างเท้าก่อนพิธีและก่อนกินทุกวัน สุขภาพ +5' },
  healers: { name: 'นักบวชผู้รักษา', why: 'ศาสนสถานรับรักษาคนป่วย สุขภาพ +4 ใช้สมุนไพรมากขึ้น', need: { herbs: 1.1 } },
});
Object.assign(CULT, {
  bathhouse: { name: 'โรงอาบน้ำสาธารณะ', why: 'อาบน้ำร่วมกันเป็นกิจวัตร ใช้สบู่มากขึ้น สุขภาพ +4', need: { soap: 1.3 } },
  rawfood: { name: 'กินดิบ', why: 'ก้อยปลา ลาบเลือด เนื้อและปลาดิบ เสี่ยงพยาธิและเชื้อโรคเมื่อมีปลาน้ำจืดหรือหมู (เบาลงในแดนหนาวที่กินปลาแช่แข็ง) แต่ได้วิตามินจากเนื้อดิบในแดนหนาวที่ขาดผักผลไม้' },
  folkmed: { name: 'หมอพื้นบ้าน', why: 'รู้จักสมุนไพรรอบตัว สุขภาพ +4', need: { herbs: 1.15 } },
});
const HBEL = { ablution: 5, healers: 4, bathhouse: 4, folkmed: 4, water: 2, fasting: 1, veggie: 1 };
let HEALTH = new Map(), HSTATE = new Map();
function healthOf(r, k) {
  const E = ECON, c = r.c, h = c.h != null ? c.h : hexAt(c.x, c.y), parts = []; let s = 48;
  const add = (why, v) => { if (Math.abs(v) >= 0.5) { parts.push([why, Math.round(v * 10) / 10]); s += v; } };
  // the ground the community works
  let n = 0, fever = 0, dry = 0, hill = 0; const A = climEnsure();
  for (const i of brush(h >= 0 ? h : 0, 4)) { const b = eff(i); if (isW(b)) continue; n++; if (b === 'm' || b === 'w' || b === 'j' || b === 'p') fever++; if (b === 'd' || b === 'y' || b === 'n' || b === 't') dry++; if (b === 'M') hill++; }
  const warm = h >= 0 && !isNaN(A.h[h]) ? clamp(((A.ts[h] + A.tw[h]) / 2 - 8) / 14, 0.2, 1.2) : 1;
  if (n) { add('ไข้ป่าจากบึง ป่าดงดิบ และนาน้ำขัง', -15 * (fever / n) * warm); add('แดนแห้งแล้งหรือหนาวจัด', -4 * dry / n); add('อากาศดีบนเนินเขา', Math.min(2, 4 * hill / n)); }
  let water = false; if (h >= 0) { if (RV[h] === '1' || URVH.has(h)) water = true; for (let j = 0; j < 6 && !water; j++) { const v = NB[h * 6 + j]; if (v >= 0 && (eff(v) === 'L' || RV[v] === '1')) water = true; } }
  if (water) add('มีแม่น้ำหรือทะเลสาบให้น้ำสะอาด', 3);
  // crowding
  const ppl = r.people, tr = comTr(c.id);
  add('คนอยู่แออัด โรคติดต่อง่าย', -2.5 * Math.max(0, Math.log2(Math.max(1, ppl) / 5000)));
  if (tr.includes('slum')) add('ย่านแออัด', -8);
  // food
  const f = typeof foodOf === 'function' ? foodOf(c.id) : null; if (f) add('อาหารของคนทั่วไป', clamp((f.low.length - 6) * 0.8, -4, 8));
  if (E.cities[k] && E.cities[k].foodCut < 1) add('ที่ดินไม่พอเลี้ยงคน', -10 * (1 - E.cities[k].foodCut));
  // goods and services
  const have = cat => { const mk = E.MK && E.MK[k] && E.MK[k][cat]; if (!mk) return 0; const need = Math.max(1e-6, mk[1]); return clamp((mk[0] - mk[3] + mk[2]) / need, 0, 1.5); };
  { const m = 10 * Math.min(1, have('medicine')) - 2, so = 6 * Math.min(1, have('soap')) - 1; add(m >= 0 ? 'ยาและตำรับยา' : 'ขาดยา', m); add(so >= 0 ? 'สบู่' : 'ขาดสบู่', so); } add('สมุนไพร', 3 * Math.min(1, have('herbs')));
  if (tr.includes('sewer')) add('ประปาและท่อระบายน้ำ', 8); if (tr.includes('hospital')) add('โรงหมอหรือโรงพยาบาล', 6);
  for (const o of E.cities[k] ? E.cities[k].org || [] : []) { if (o.kind === 'charity') add('องค์กรการกุศล ' + o.name, 3); else if (o.kind === 'faith') add('องค์กรศาสนา ' + o.name, 1.5); }
  // belief
  const b = typeof belCity === 'function' ? belCity(c.id) : null; for (const t of [...(b && b.rel ? b.rel.tr : []), ...(b && b.cul ? b.cul.tr : [])]) if (HBEL[t]) add((RELT[t] || CULT[t]).name, HBEL[t]);
  // law
  const st = r.s, law = st && ESAN[st.san] ? st.san : 'none'; if (law !== 'none') add('กฎสุขอนามัยของรัฐ (' + ESAN[law][0] + ')', ESAN[law][1]);
  if (typeof waterHealth === 'function') waterHealth(c, tr, law, warm, water, add);   // v0.39.0: canals and islands (29zzm)
  if (st && HOOK.on('eraMed')) add(tf('การแพทย์ของ@1', eraOf(st).n), eraOf(st).med);   // v0.33.0 (29zzi)
  if (r.raid) add('อยู่ในเขตปล้น', -4);
  // raw food, and the cold without greens
  const F = typeof foodYear === 'function' ? foodYear() : null, pan = f && f.pan, ban = f && f.ban || new Set();
  const rich = t => { if (!pan || ban.has(t)) return 0; const v = pan.get(t) || 0, m = F && F.mean.get(t) || 0; return v >= Math.max(0.004, 0.2 * m) && m > 0 ? Math.min(1, v / m) : 0; };
  const cold = warm < 0.5, greens = Math.max(rich('veg'), rich('fruit'), rich('citrus'), rich('grape'), rich('dates'));
  const allTr = [...(b && b.rel ? b.rel.tr : []), ...(b && b.cul ? b.cul.tr : [])], raw = allTr.includes('rawfood');
  if (raw) {
    const soft = law === 'strict' ? 0.5 : 1;
    add('พยาธิใบไม้ตับจากปลาน้ำจืดดิบ', -8 * rich('fwfish') * clamp(warm, 0.25, 1.2) * soft);
    add('เชื้อโรคจากหมูและเลือดดิบ', -4 * rich('pork') * soft);
    if (rich('veg') && !tr.includes('sewer') && law !== 'strict') add('ผักสดล้างน้ำไม่สะอาด', law === 'basic' ? -1 : -2);
    if (cold && greens < 0.3) add('วิตามินจากเนื้อและเครื่องในดิบในแดนไร้ผัก', 4);
  } else if (cold && greens < 0.3 && f) add('ขาดผักผลไม้ในแดนหนาว (โรคลักปิดลักเปิด)', -3);
  s = clamp(s, 0, 100); const lv = s < 35 ? 0 : s < 50 ? 1 : s < 65 ? 2 : s < 80 ? 3 : 4;
  return { score: s, lv, life: hLife(s), plague: s < 40 ? 2 : s < 62 ? 1 : 0, parts, law };
}
{ const sa = socApply; socApply = function (rows) {
  const out = sa(rows); HEALTH = new Map(); HSTATE = new Map(); if (!ECON) return out;
  rows.forEach((r, k) => {
    const H = healthOf(r, k); HEALTH.set(r.c.id, H); r.health = H;
    const w = clamp((H.score - 55) / 8, -3, 3); if (Math.abs(w) >= 0.3) { r.well = clamp(r.well + w, 0, 100); if (r.wellWhy) r.wellWhy.push([w > 0 ? 'สุขภาพแข็งแรง' : 'สุขภาพอ่อนแอ', Math.round(w * 10) / 10]); }
    if (H.law === 'strict') r.inc -= ESAN.strict[2] * Math.max(0, r.inc);
    if (r.s) { const o = HSTATE.get(r.s.id) || { s: r.s, w: 0, sum: 0 }; o.w += r.people; o.sum += H.score * r.people; HSTATE.set(r.s.id, o); }
  });
  for (const o of HSTATE.values()) { o.score = o.w > 0 ? o.sum / o.w : 0; o.lv = o.score < 35 ? 0 : o.score < 50 ? 1 : o.score < 65 ? 2 : o.score < 80 ? 3 : 4; }
  return out;
}; }
const hChip = lv => `<span class="chip0 pros" style="border-color:${HLV[lv][1]};color:${HLV[lv][1]}" title="${esc(HLV[lv][2])}">สุขภาพ${esc(HLV[lv][0])}</span>`;
const PLAGUE = ['ต่ำ', 'ปานกลาง', 'สูง'];
const hCity = id => { if (!HEALTH.size && ECON) ecoIncome(ecoGdp()); return HEALTH.get(id) || null; };
const hState = id => { if (!HSTATE.size && ECON) ecoIncome(ecoGdp()); return HSTATE.get(id) || null; };
{ const sc = stateChips; stateChips = function (s, cnt) { const p = hState(s.id); return sc(s, cnt) + (p ? hChip(p.lv) : ''); }; }
{ const px = peekCityExtra; peekCityExtra = (c, E) => { const H = hCity(c.id); return px(c, E) + (H ? `<div class="m">สุขภาพ: <b style="color:${HLV[H.lv][1]}">${esc(HLV[H.lv][0])}</b> ${H.imm >= 0.999 ? ' · ไม่มีใครแก่ตาย' : ' · อายุขัยราว ' + H.life + ' ปี'}</div>` : ''); }; }
{
  const anchor = $('cfPros'); if (anchor && !$('cfHealth')) { const d = document.createElement('div'); d.className = 'optrow'; d.id = 'cfHealth'; anchor.insertAdjacentElement('afterend', d); }
  const fill = () => { const box = $('cfHealth'); if (!box) return; const H = sel ? hCity(sel) : null; if (!H) { box.hidden = true; box.innerHTML = ''; return; } box.hidden = false;
    const pos = H.parts.filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]), neg = H.parts.filter(x => x[1] < 0).sort((a, b) => a[1] - b[1]);
    box.innerHTML = `<div class="tr"><b>สุขภาพและสุขอนามัย</b> ${hChip(H.lv)} <small>คะแนน ${Math.round(H.score)} จาก 100 · อายุขัยเฉลี่ยราว ${H.life} ปี · เสี่ยงโรคระบาด${PLAGUE[H.plague]}</small></div>` + (H.imm >= 0.999 ? `<div class="tr w">ทั้งชุมชนไม่แก่ตาย อายุขัยข้างบนเป็นของคนที่แก่ตายได้ถ้ามีมาอยู่</div>` : typeof kinLivesTxt === 'function' && kinLivesTxt(H) ? `<div class="tr w">${esc(kinLivesTxt(H))}</div>` : '')
      + (pos.length ? `<div class="tr w">ช่วย: ${pos.slice(0, 5).map(([w, v]) => `${esc(w)} +${v}`).join(' · ')}</div>` : '') + (neg.length ? `<div class="tr w">ซ้ำเติม: ${neg.slice(0, 5).map(([w, v]) => `${esc(w)} ${v}`).join(' · ')}</div>` : ''); };
  const rf = refreshForm; refreshForm = function () { rf(); fill(); };
  const rt = renderTradeCard; renderTradeCard = function () { rt(); if (mode === 'city') fill(); };
}
// the state's law, beside its raiding in the card
{ const rs = raidStateHTML; raidStateHTML = function (s) { const dis = editable ? '' : ' disabled', cur = ESAN[s.san] ? s.san : 'none', H = hState(s.id);
  return rs(s) + `<label class="ef"><span>กฎสุขอนามัยของเมือง</span><select data-f="ssan"${dis}>${Object.entries(ESAN).map(([k, v]) => `<option value="${k}"${k === cur ? ' selected' : ''}>${v[0]}</option>`).join('')}</select></label><div class="tr w">${esc(ESAN[cur][3])}${H ? ` · สุขภาพเฉลี่ยของรัฐ ${Math.round(H.score)} (${esc(HLV[H.lv][0])})` : ''}</div>`; }; }
$('ecobody').addEventListener('change', e => { const el = e.target; if (!editable || el.dataset.f !== 'ssan') return; const box0 = el.closest('[data-s]'), s = box0 && ECO.states.find(x => x.id === box0.dataset.s); if (!s || !ESAN[el.value]) return; if (el.value === 'none') delete s.san; else s.san = el.value; ecoChanged(false); ecoRender(); });
{ const ld = ecoLoad; ecoLoad = function (b) { ld(b); const raw = new Map(((b && Array.isArray(b.states)) ? b.states : []).filter(x => x && typeof x.id === 'string').map(x => [x.id, x])); for (const s of ECO.states) { const r = raw.get(s.id); if (r && ESAN[r.san] && r.san !== 'none') s.san = r.san; } }; }
{ const g = ecoGdpHTML; ecoGdpHTML = function () { return g() + healthGdpHTML(); }; }
function healthGdpHTML() {
  if (!ECON) return ''; ecoIncome(ecoGdp()); if (!HEALTH.size) return ''; const cnt = [0, 0, 0, 0, 0]; let ls = 0, lw = 0; for (const [id, H] of HEALTH) { cnt[H.lv]++; } for (const r of ecoGdp()) { const H = HEALTH.get(r.c.id); if (H) { ls += H.life * r.people; lw += r.people; } }
  const st = [...HSTATE.values()].sort((a, b) => b.score - a.score);
  return `<h4>สุขภาพและสุขอนามัย</h4><div class="tr w">ชุมชนแต่ละระดับ: ${HLV.map((x, t) => `${hChip(t)} ${cnt[t]}`).join(' ')}</div>${lw ? `<div class="tr w">อายุขัยเฉลี่ยทั้งแผนที่ราว ${Math.round(ls / lw)} ปี</div>` : ''}`
    + st.map(o => `<div class="tr"><i class="sdot" style="background:${o.s.color}"></i><a href="#" data-sopen="${o.s.id}">${esc(o.s.name)}</a> ${hChip(o.lv)} <small>คะแนน ${Math.round(o.score)}</small></div>`).join('')
    + `<p class="note">สุขภาพคิดจากภูมิประเทศรอบชุมชน (บึง ป่าดงดิบ และนาน้ำขังเสี่ยงไข้ป่า) น้ำสะอาด ความแออัด อาหาร ยา สบู่ และสมุนไพรที่หาได้ ประปา โรงหมอ องค์กรการกุศล ความเชื่อ และกฎสุขอนามัยของรัฐ สุขภาพดีทำให้ความเป็นอยู่ดีขึ้น และนับรวมในความเจริญรุ่งเรือง</p>`;
}
