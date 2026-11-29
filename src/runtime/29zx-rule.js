// ---------- who rules, and how they come to rule (v0.27.0) ----------
// The owner (29 Nov 2026): the way a democracy elects and the way every other regime picks its leader should matter to the
// state. His choices: rulers really change while the years run; four ways of voting (all vote by districts, all vote for a
// share of seats, the vote kept to property or class, lot or a council choosing for the people) and four families of the rest
// (blood in several forms, a body of electors, the strongest or the army, a test of ability), and his own way besides; and
// it should reach legitimacy and stability, how content each class is, the policy the winner brings, and the danger of the
// change itself. Each way is a handful of numbers, so the owner's own way is the same numbers set by hand.
// The numbers are Claude's.
const LWHO = { poor: 'คนยากจน', low: 'ชนชั้นล่าง', mid: 'ชนชั้นกลาง', hi: 'ชนชั้นสูง', nob: 'ขุนนาง', cler: 'นักบวช', army: 'กองทัพ', sch: 'ปราชญ์' };
const LCLS = ['poor', 'low', 'mid', 'hi'];
// who: whose voice chooses (0 to 1) · term: years in office, 0 for life · fair: legitimacy the way itself gives · risk: chance a
// change turns into a crisis · swing: how far policy leans to those who chose · skill: how able the chosen tend to be · coup:
// a yearly chance the ruler is pushed out · age: the age the new ruler comes in at · elect: the people expect a say · lot: the
// leaning is drawn by lot · coal: governments of many parties · part: the land is shared among heirs
const LEADM = {
  fptp: ['elect', 'ทุกคนมีสิทธิ์ เลือกตั้งแบบแบ่งเขต', 'เขตละหนึ่งที่นั่ง ผู้ได้เสียงมากสุดในเขตได้ไป เสียงข้างมากได้เปรียบ ชนกลุ่มน้อยแทบไม่มีที่นั่ง', { who: { poor: 1, low: 1, mid: 1, hi: 1 }, term: 4, fair: 4, risk: 0.05, swing: 0.6, skill: 0, age: [40, 60], elect: 1, minor: 4 }],
  pr: ['elect', 'ทุกคนมีสิทธิ์ เลือกตั้งแบบสัดส่วน', 'ทุกกลุ่มได้ที่นั่งตามคะแนน คนพอใจกว้าง แต่รัฐบาลผสมตัดสินใจช้า', { who: { poor: 1, low: 1, mid: 1, hi: 1 }, term: 4, fair: 6, risk: 0.04, swing: 0.3, skill: 0, age: [40, 60], elect: 1, coal: 1, minor: -4 }],
  census: ['elect', 'จำกัดสิทธิ์เลือกตั้งตามทรัพย์สิน', 'เฉพาะคนมีทรัพย์และเจ้าของที่ดินเลือกได้ นโยบายเอียงไปทางคนรวย', { who: { mid: 1, hi: 1 }, term: 4, fair: 0, risk: 0.1, swing: 0.6, skill: 0.05, age: [40, 60], elect: 1 }],
  lot: ['elect', 'จับฉลากพลเมืองเป็นสภา', 'สุ่มพลเมืองมานั่งสภาเป็นวาระสั้น ซื้อเสียงไม่ได้ แต่ผู้นำมือใหม่เสมอ', { who: { poor: 1, low: 1, mid: 1, hi: 1 }, term: 2, fair: 5, risk: 0.03, swing: 0.4, skill: -0.1, age: [30, 60], elect: 1, lot: 1 }],
  indirect: ['elect', 'สภาเลือกผู้นำทางอ้อม', 'ประชาชนเลือกสภา สภาเลือกผู้นำ คนรู้สึกห่างจากผู้นำ', { who: { low: 0.5, mid: 1, hi: 1, nob: 0.5 }, term: 6, fair: 1, risk: 0.06, swing: 0.4, skill: 0.05, age: [45, 65], elect: 1 }],
  primo: ['blood', 'บุตรคนโตสืบทอด', 'รู้ล่วงหน้าว่าใครจะขึ้น แต่ได้คนเก่งหรือไม่ขึ้นกับโชค', { who: { nob: 0.5 }, term: 0, fair: 3, risk: 0.08, swing: 0.3, skill: 0, age: [18, 40] }],
  chosen: ['blood', 'ผู้ปกครองเลือกทายาทเอง', 'เลือกลูกหลานที่เก่งที่สุด แต่ทายาทที่ไม่ได้รับเลือกอาจไม่ยอม', { who: { nob: 0.5 }, term: 0, fair: 1, risk: 0.14, swing: 0.3, skill: 0.1, age: [20, 40] }],
  senior: ['blood', 'ญาติอาวุโสที่สุดสืบทอด', 'ผู้นำมีประสบการณ์แต่ครองได้ไม่นาน', { who: { nob: 0.5 }, term: 0, fair: 2, risk: 0.1, swing: 0.3, skill: 0.05, age: [45, 65] }],
  partition: ['blood', 'แบ่งดินแดนให้บุตรทุกคน', 'ลูกทุกคนได้ส่วนแบ่ง อำนาจส่วนกลางหลวมไปสิบปีหลังสืบทอด', { who: { nob: 0.5 }, term: 0, fair: 2, risk: 0.2, swing: 0.3, skill: 0, age: [18, 40], part: 1 }],
  nobles: ['elect0', 'คณะขุนนางเลือก', 'เจ้าผู้ครองแคว้นเลือกประมุข ประมุขต้องเอาใจผู้เลือก', { who: { hi: 1, nob: 1 }, term: 0, fair: 2, risk: 0.12, swing: 0.5, skill: 0.05, age: [35, 55] }],
  clergy: ['elect0', 'สภานักบวชเลือก', 'นักบวชชั้นสูงเลือกผู้นำจากผู้ทรงศีล', { who: { cler: 1 }, term: 0, fair: 3, risk: 0.08, swing: 0.3, skill: 0.05, age: [45, 65] }],
  council: ['elect0', 'ที่ประชุมหัวหน้าเผ่า', 'หัวหน้าเผ่าและแม่ทัพประชุมเลือก การแย่งชิงเกิดได้ง่าย', { who: { nob: 1, army: 1, low: 0.5 }, term: 0, fair: 2, risk: 0.18, swing: 0.4, skill: 0.05, age: [30, 50] }],
  strongest: ['force', 'ผู้แข็งแกร่งที่สุดขึ้นครอง', 'ใครชนะคู่แข่งได้คนนั้นปกครอง ผู้นำเก่งแต่ถูกท้าทายตลอด', { who: { army: 1 }, term: 0, fair: 0, risk: 0.3, swing: 0.4, skill: 0.1, age: [25, 45], coup: 0.04 }],
  army: ['force', 'กองทัพตั้งผู้นำ', 'นายพลตั้งผู้นำ กองทัพพอใจ คนอื่นจำต้องยอม', { who: { army: 1 }, term: 0, fair: -4, risk: 0.25, swing: 0.5, skill: 0, age: [40, 60], coup: 0.06 }],
  exam: ['merit', 'สอบคัดเลือก', 'ใครก็สอบได้ ได้ผู้นำเก่ง แต่ขุนนางเก่าไม่พอใจ', { who: { sch: 1, mid: 0.5 }, term: 8, fair: 2, risk: 0.05, swing: 0.3, skill: 0.2, age: [35, 55], stab: -1 }],
  trial: ['merit', 'ประลองความสามารถหรือเวท', 'ผู้ชนะการประลองได้ครอง ผู้นำเก่งในทางที่ประลอง', { who: { sch: 1, army: 0.5 }, term: 0, fair: 1, risk: 0.1, swing: 0.3, skill: 0.15, age: [25, 45] }],
  sages: ['merit', 'สภาปราชญ์ตัดสิน', 'ปราชญ์ชั้นสูงพิจารณาผู้เหมาะสม', { who: { sch: 1, cler: 0.5 }, term: 10, fair: 2, risk: 0.06, swing: 0.3, skill: 0.15, age: [45, 65] }],
};
const LEADG = [['elect', 'การเลือกตั้ง'], ['blood', 'สืบสายเลือด'], ['elect0', 'คณะผู้เลือก'], ['force', 'กำลังและกองทัพ'], ['merit', 'ความสามารถ']];
const LDEF = { absmon: 'primo', conmon: 'primo', feudal: 'primo', mandala: 'senior', empire: 'chosen', elective: 'nobles', theocracy: 'clergy', republic: 'fptp', merchrep: 'census', citystate: 'fptp', federation: 'pr', confed: 'indirect', tribal: 'council', khanate: 'council', oligarchy: 'census', junta: 'army', party: 'indirect', company: 'census', commune: 'lot', magocracy: 'exam' };
const LLEAN = { elite: 'เอียงไปทางชนชั้นสูง', middle: 'อยู่ตรงกลาง', common: 'เอียงไปทางคนทั่วไป' };
// a state's way, as numbers: the owner's own, else the chosen, else the regime's usual one
function leadOf(s) {
  if (!s || s.sys === 'anar') return null; const L = s.lead || {};
  if (L.m === 'custom' && L.c) { const c = L.c; return { id: 'custom', g: 'custom', name: c.name || 'วิธีที่กำหนดเอง', why: 'วิธีที่ผู้สร้างกำหนดเอง', p: { who: c.who || {}, term: c.term || 0, fair: c.fair || 0, risk: c.risk || 0, swing: c.swing != null ? c.swing : 0.4, skill: c.skill || 0, age: [30, 55], coup: c.coup || 0, elect: (c.term || 0) > 0 && LCLS.some(k => (c.who || {})[k] > 0) ? 1 : 0 } }; }
  const id = LEADM[L.m] ? L.m : LDEF[s.gov] || 'primo', z = LEADM[id]; return { id, g: z[0], name: z[1], why: z[2], p: z[3], set: !!LEADM[L.m] };
}
const leanFrom = (who, r) => { const e = (who.hi || 0) + (who.nob || 0) + 0.5 * (who.mid || 0), c = (who.poor || 0) + (who.low || 0); if (r != null) return r < 0.33 ? 'elite' : r < 0.67 ? 'middle' : 'common'; const x = (c - e) / Math.max(0.5, c + e); return x > 0.3 ? 'common' : x < -0.3 ? 'elite' : 'middle'; };
// the ruler now: carried while the years run, else the way's own picture of one
function ruler(s) {
  const M = leadOf(s); if (!M) return null; const D = dynC(), r = D && D.rl && D.rl[s.id];
  if (r) return { ...r, M };
  return { y0: null, age: Math.round((M.p.age[0] + M.p.age[1]) / 2), lean: leanFrom(M.p.who, M.p.lot ? 0.5 : null), skill: 0, crisis: 0, how: '', M };
}
// ---- what it does ----
// legitimacy: the way, the ruler's ability, a child on the throne, a crisis; an elected leader does not start low
legitMore = (s, add) => {
  const R = ruler(s); if (!R) return; const P = R.M.p;
  add('วิธีขึ้นสู่อำนาจ: ' + R.M.name, P.fair);
  if (P.term > 0) { const D = dynC(), a = D && D.age && D.age[s.id] != null ? D.age[s.id] : 30; if (a < 5) add('ได้รับเลือกตามวาระ', 10 - 2 * a); }
  add('ความสามารถของผู้นำ', 8 * R.skill); if (R.age < 16) add('ผู้ปกครองยังเป็นเด็ก มีผู้สำเร็จราชการ', -6); if (R.crisis > 0) add('วิกฤตช่วงเปลี่ยนผู้นำ', -12);
};
// stability, and well-being by who the policy leans to
{ const sa = socApply; socApply = function (rows) {
  const out = sa(rows); if (!ECON || !ECO.states.length) return out; const memo = new Map();
  for (const r of rows) { const s = r.s; if (!s || s.sys === 'anar') continue; let R = memo.get(s.id); if (R === undefined) memo.set(s.id, R = ruler(s)); if (!R) continue; const P = R.M.p;
    const st = (P.coal ? -2 : 0) + (P.stab || 0) + 4 * R.skill + (R.age < 16 ? -3 : 0) + (R.crisis > 0 ? -10 : 0);
    if (Math.abs(st) >= 0.3 && r.stab != null) { r.stab = clamp(r.stab + st, 0, 100); if (r.stabWhy) r.stabWhy.push(['ผู้นำและวิธีขึ้นสู่อำนาจ', Math.round(st * 10) / 10]); }
    const cl = r.cls, tot = cl ? LCLS.reduce((a, k) => a + (cl[k] ? cl[k].n : 0), 0) : 0, low = tot > 0 ? ((cl.poor ? cl.poor.n : 0) + (cl.low ? cl.low.n : 0)) / tot : 0.7;
    const w = (R.lean === 'common' ? 3 : R.lean === 'elite' ? -3 : 0) * P.swing * low; if (Math.abs(w) >= 0.3) { r.well = clamp(r.well + w, 0, 100); if (r.wellWhy) r.wellWhy.push(['นโยบายของผู้นำ (' + LLEAN[R.lean] + ')', Math.round(w * 10) / 10]); } }
  return out;
}; }
// unrest: the classes with no say where a say is expected, the minorities under a winner takes all, the policy, a crisis
function leadYear(rows) {
  if (!ECO.states.length) return; const memo = new Map();
  for (const [id, x] of DYN.city) {
    const s = govState(id); if (!s || s.sys === 'anar') continue; let R = memo.get(s.id); if (R === undefined) memo.set(s.id, R = ruler(s)); if (!R) continue;
    const P = R.M.p, r = rows && rows[x.k], cl = r && r.cls, tot = cl ? LCLS.reduce((a, k) => a + (cl[k] ? cl[k].n : 0), 0) : 0, sh = k => tot > 0 && cl[k] ? cl[k].n / tot : 0;
    const uadd = (t, v) => { if (Math.abs(v) >= 0.5) { x.u = clamp(x.u + v, 0, 100); x.uParts.push([t, Math.round(v * 10) / 10]); } };
    if (P.elect) { let out = 0; for (const k of LCLS) out += sh(k) * (1 - clamp(P.who[k] || 0, 0, 1)); uadd('ไม่มีสิทธิ์เลือกตั้ง', 14 * out); if (P.minor && x.mn > 0.02) uadd(P.minor > 0 ? 'ชนกลุ่มน้อยไม่มีที่นั่งในสภา' : 'ชนกลุ่มน้อยมีที่นั่งในสภา', P.minor * x.mn * 2); }
    const lo = sh('poor') + sh('low'); if (R.lean === 'elite') uadd('นโยบายของผู้นำเอียงไปทางชนชั้นสูง', 6 * P.swing * lo); else if (R.lean === 'common') uadd('นโยบายของผู้นำเอียงไปทางคนทั่วไป', -4 * P.swing * lo);
    if (R.crisis > 0) uadd('วิกฤตช่วงเปลี่ยนผู้นำ', 15);
  }
}
{ const dy = dynYear; dynYear = function (rows) { dy(rows); try { leadYear(rows); } catch (err) { console.error('lead', err); } }; }
// the state's reach: an able ruler, a land shared among heirs
{ const co = ctrlOf; ctrlOf = function (id) {
  const o = co(id); if (!o || o._lead || o.locked) return o; o._lead = 1; const s = govState(id), R = s ? ruler(s) : null; if (!R) return o; const D = dynC();
  let v = 5 * R.skill; const part = D && D.pt && D.pt[s.id] > (SIMC ? SIMC.y : 0); if (part) v -= 10; if (Math.abs(v) < 0.5) return o;
  o.v = clamp(o.v + v, 0, 100); o.parts.push([part ? 'ดินแดนถูกแบ่งให้ทายาทหลายคน' : 'ความสามารถของผู้นำ', Math.round(v * 10) / 10, 'state']); return o;
}; }
// a crisis slows the work
{ const pm = dynProdMul; dynProdMul = function (id, cat, made) { const f = pm(id, cat, made), D = dynC(); if (!D || !D.rl) return f; const s = govState(id), r = s && D.rl[s.id]; return r && r.crisis > 0 ? f * 0.93 : f; }; }

// ---- the years: rulers age, die, serve out their terms, are pushed out; a new one comes, sometimes through a crisis ----
function leadStep(C, E, D) {
  const D0 = C.dyn || {}, y = C.y; D.rl = {}; D.rh = {}; D.pt = {};
  for (const s of ECO.states) {
    if (s.sys === 'anar') continue; const M = leadOf(s), P = M.p, cap = dynCapId(s), rnd = k => dynRnd(y, s.id + ':ld:' + k);
    let r = D0.rl && D0.rl[s.id] ? { ...D0.rl[s.id] } : null; const hist = (D0.rh && D0.rh[s.id] || []).slice(-9);
    if (D0.pt && D0.pt[s.id] > y) D.pt[s.id] = D0.pt[s.id];
    if (!r || r.m !== M.id) { const a0 = P.age; r = { m: M.id, y0: y - (D.age && D.age[s.id] != null ? D.age[s.id] : 0), age: Math.round(a0[0] + rnd('a0') * (a0[1] - a0[0])), lean: leanFrom(P.who, P.lot ? rnd('l0') : null), skill: 0, crisis: 0, end: P.term > 0 ? y + P.term : 0, how: '' }; }
    r.age++; if (r.crisis > 0) r.crisis--;
    // what ends a rule: the term, death (the ruler's people decide how long a life is), a push from below
    const life = 60 * (cap && typeof kinLife === 'function' ? kinLife(cap) : 1), undying = cap && typeof kinImm === 'function' && kinImm(cap) >= 0.5;
    const pDie = undying ? 0.005 : r.age > 0.8 * life ? Math.min(0.5, 0.06 + 0.03 * (r.age - 0.8 * life) * 60 / life) : 0.008;
    const L0 = DYN.state.get(s.id), uAvg = L0 ? L0.u : 20, lg = L0 && L0.L != null ? L0.L : 50;
    const pCoup = (P.coup || 0) + Math.max(0, (uAvg - 45) / 300) + Math.max(0, (35 - lg) / 400);
    let how = ''; if (P.term > 0 && y >= r.end) how = 'term'; else if (rnd('die') < pDie) how = 'death'; else if (rnd('coup') < pCoup) how = 'coup';
    if (how) {
      const a = P.age, heir = M.g === 'blood' && how === 'death', child = heir && rnd('child') < 0.15;
      r = { m: M.id, y0: y, age: child ? 6 + Math.round(rnd('ca') * 9) : Math.round(a[0] + rnd('age') * (a[1] - a[0])), lean: leanFrom(P.who, P.lot || how === 'coup' ? rnd('lean') : (rnd('sw') < 0.3 ? rnd('lean') : null)), skill: clamp((rnd('sk') + rnd('sk2') - 1) * 0.8 + P.skill, -1, 1), crisis: 0, end: P.term > 0 ? y + P.term : 0, how };
      // a peaceful term barely risks a crisis; a death a little more; a push from below always
      const risk = how === 'coup' ? 1 : P.risk * (how === 'term' ? 0.5 : 1) * clamp(1.5 - lg / 100, 0.5, 1.5) * (1 + uAvg / 100);
      if (rnd('crisis') < risk) r.crisis = 1 + Math.floor(rnd('cy') * (P.risk >= 0.25 || how === 'coup' ? 3 : 2));
      if (P.part && how === 'death') D.pt[s.id] = y + 10;
      if (D.age) D.age[s.id] = 0;
      hist.push({ y, how, lean: r.lean, sk: Math.round(r.skill * 100) / 100, cr: r.crisis, m: M.id });
    }
    D.rl[s.id] = r; if (hist.length) D.rh[s.id] = hist;
  }
}
{ const da = dynAdvance; dynAdvance = function (C, E) { const D = da(C, E); try { leadStep(C, E, D); } catch (err) { console.error('lead', err); } return D; }; }

// ---- the document: the way rides on the state ----
{ const ld = ecoLoad; ecoLoad = function (b) {
  ld(b); const raw = new Map(((b && Array.isArray(b.states)) ? b.states : []).filter(x => x && typeof x.id === 'string').map(x => [x.id, x]));
  for (const s of ECO.states) { const r = raw.get(s.id), L = r && r.lead; delete s.lead; if (!L || typeof L !== 'object') continue; const o = {};
    if (LEADM[L.m]) o.m = L.m; else if (L.m === 'custom' && L.c && typeof L.c === 'object') { const c = L.c, who = {}; for (const k of Object.keys(LWHO)) { const v = +((c.who || {})[k]); if (v > 0) who[k] = clamp(v, 0, 1); }
      o.m = 'custom'; o.c = { name: ecoStr(c.name, 60) || 'วิธีที่กำหนดเอง', who, term: clamp(Math.round(+c.term || 0), 0, 60), fair: clamp(+c.fair || 0, -15, 15), risk: clamp(+c.risk || 0, 0, 0.6), swing: clamp(c.swing != null ? +c.swing : 0.4, 0, 1), skill: clamp(+c.skill || 0, -0.5, 0.5), coup: clamp(+c.coup || 0, 0, 0.2) }; }
    if (o.m) s.lead = o; }
}; }

// ---- in the state's card ----
const leadPct = v => Math.round(v * 100) + '%';
function leadSkill(v) { return v >= 0.5 ? 'ยอดเยี่ยม' : v >= 0.15 ? 'เก่ง' : v > -0.15 ? 'พอใช้' : v > -0.5 ? 'อ่อน' : 'ไร้ความสามารถ'; }
const LHOW = { term: 'ครบวาระ', death: 'ผู้นำคนก่อนเสียชีวิต', coup: 'ถูกโค่นอำนาจ', '': '' };
function leadHTML(s) {
  const M = leadOf(s); if (!M) return ''; const dis = editable ? '' : ' disabled', L = s.lead || {}, cur = L.m || '', P = M.p, R = ruler(s), D = dynC(), hist = D && D.rh && D.rh[s.id] || [];
  let h = `<label class="ef"><span>${ico({ elect: 'vote', blood: 'crown', elect0: 'gavel', force: 'mailed-fist', merit: 'scroll-quill', custom: 'gears' }[M.g])}วิธีเลือกผู้นำ</span><select data-f="slead"${dis}><option value=""${!cur ? ' selected' : ''}>ตามระบอบ (${esc(LEADM[LDEF[s.gov] || 'primo'][1])})</option>${LEADG.map(([g, gn]) => `<optgroup label="${esc(gn)}">${Object.entries(LEADM).filter(([, z]) => z[0] === g).map(([k, z]) => `<option value="${k}"${k === cur ? ' selected' : ''}>${esc(z[1])}</option>`).join('')}</optgroup>`).join('')}<option value="custom"${cur === 'custom' ? ' selected' : ''}>กำหนดเอง…</option></select></label>`;
  h += `<div class="tr w">${esc(M.why)} · ${P.term > 0 ? 'วาระ ' + P.term + ' ปี' : 'ครองตลอดชีพ'} · ผู้มีเสียง: ${Object.entries(P.who).filter(([, v]) => v > 0).map(([k, v]) => LWHO[k] + (v < 1 ? ' (ครึ่งเสียง)' : '')).join(' ') || 'ไม่มี'} · ความชอบธรรม ${P.fair > 0 ? '+' : ''}${P.fair} · เสี่ยงวิกฤตเมื่อเปลี่ยน ${leadPct(P.risk)}${P.coup ? ' · เสี่ยงถูกโค่นปีละ ' + leadPct(P.coup) : ''}</div>`;
  if (cur === 'custom') { const c = L.c || {}, w = c.who || {};
    h += `<div class="eform leadc"><div class="erow"><label>ชื่อวิธี <input type="text" data-lc="name" maxlength="60" value="${esc(c.name || '')}"${dis}></label><label>วาระ (ปี, 0 คือตลอดชีพ) <input type="number" data-lc="term" min="0" max="60" step="1" value="${c.term || 0}" style="width:4.5em"${dis}></label></div>`
      + `<div class="erow"><span class="lbl">ผู้มีเสียง</span>${Object.entries(LWHO).map(([k, n]) => `<label><select data-lw="${k}"${dis}>${[[0, 'ไม่มี'], [0.5, 'ครึ่งเสียง'], [1, 'เต็มเสียง']].map(([v, t]) => `<option value="${v}"${(w[k] || 0) === v ? ' selected' : ''}>${t}</option>`).join('')}</select> ${esc(n)}</label>`).join('')}</div>`
      + `<div class="erow"><label>ความชอบธรรม <input type="number" data-lc="fair" min="-15" max="15" step="1" value="${c.fair || 0}" style="width:4em"${dis}></label><label>เสี่ยงวิกฤต % <input type="number" data-lc="risk" min="0" max="60" step="1" value="${Math.round((c.risk || 0) * 100)}" style="width:4em"${dis}></label><label>นโยบายแกว่ง % <input type="number" data-lc="swing" min="0" max="100" step="5" value="${Math.round((c.swing != null ? c.swing : 0.4) * 100)}" style="width:4em"${dis}></label><label>ความสามารถ <input type="number" data-lc="skill" min="-50" max="50" step="5" value="${Math.round((c.skill || 0) * 100)}" style="width:4em"${dis}></label><label>ถูกโค่นปีละ % <input type="number" data-lc="coup" min="0" max="20" step="1" value="${Math.round((c.coup || 0) * 100)}" style="width:4em"${dis}></label></div></div>`; }
  if (R) h += `<div class="tr">${ico('crown')}<b>ผู้นำ</b> ${R.y0 != null ? 'ขึ้นสู่อำนาจปี ' + R.y0 + (R.how ? ' (' + LHOW[R.how] + ')' : '') + ' · ' : ''}อายุ ${R.age} ปี${R.age < 16 ? ' (มีผู้สำเร็จราชการ)' : ''} · ${LLEAN[R.lean]} · ความสามารถ${leadSkill(R.skill)}${R.end ? ' · หมดวาระปี ' + R.end : ''}${R.crisis > 0 ? ' · <b style="color:#d0443c">วิกฤตอีก ' + R.crisis + ' ปี</b>' : ''}</div>`;
  if (hist.length) h += `<div class="tr w">ประวัติการเปลี่ยนผู้นำ: ${hist.slice(-6).reverse().map(e => `ปี ${e.y} ${LHOW[e.how]}${e.cr ? ' เกิดวิกฤต ' + e.cr + ' ปี' : ''}`).join(' · ')}</div>`;
  else if (!D) h += `<div class="tr w">เปิดไทม์ไลน์แล้วผู้นำจะแก่ ตาย ครบวาระ หรือถูกโค่น และมีผู้นำคนใหม่ขึ้นตามวิธีนี้</div>`;
  return h;
}
{ const rs = raidStateHTML; raidStateHTML = function (s) { const h = rs(s); return s.sys === 'anar' ? h : h + leadHTML(s); }; }
$('ecobody').addEventListener('change', e => {
  const el = e.target; if (!editable || !el.dataset) return; const f = el.dataset.f === 'slead' ? 'm' : el.dataset.lc ? 'c' : el.dataset.lw ? 'w' : ''; if (!f) return;
  const b0 = el.closest('[data-s]'), s = b0 && ECO.states.find(x => x.id === b0.dataset.s); if (!s) return;
  if (f === 'm') { if (!el.value) delete s.lead; else if (el.value === 'custom') { const M = leadOf(s); s.lead = { m: 'custom', c: { name: 'วิธีที่กำหนดเอง', who: { ...M.p.who }, term: M.p.term, fair: M.p.fair, risk: M.p.risk, swing: M.p.swing, skill: M.p.skill, coup: M.p.coup || 0 } }; } else s.lead = { m: el.value }; }
  else { const c = s.lead && s.lead.c; if (!c) return; if (f === 'w') { const v = +el.value; if (v > 0) c.who[el.dataset.lw] = v; else delete c.who[el.dataset.lw]; }
    else { const k = el.dataset.lc, v = +el.value; if (k === 'name') c.name = el.value.trim().slice(0, 60) || c.name; else if (k === 'term') c.term = clamp(Math.round(v || 0), 0, 60); else if (k === 'fair') c.fair = clamp(v || 0, -15, 15); else if (k === 'risk') c.risk = clamp((v || 0) / 100, 0, 0.6); else if (k === 'swing') c.swing = clamp((v || 0) / 100, 0, 1); else if (k === 'skill') c.skill = clamp((v || 0) / 100, -0.5, 0.5); else if (k === 'coup') c.coup = clamp((v || 0) / 100, 0, 0.2); } }
  LEGC.clear(); if (TL.on && typeof evChanged === 'function') evChanged(TL.cur); else ecoChanged(false); setTimeout(() => ecoRender(), 200);
});
