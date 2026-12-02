// ---------- the life of the communities over the years (v0.24.0) ----------
// The owner (29 Nov 2026) asked for all thirteen: births and deaths with the young, the working and the old; people moving to
// better places and fleeing raids, hunger and plague, taking their culture and faith with them; cultures and faiths drifting
// to their neighbours and the ruler's; plague as an event that runs along the trade; tired soil and cut forest; unrest that
// grows into riots and revolt; the ruler's legitimacy; reading and the knowledge a state builds up; how safe a town is; the
// tax that leaks away far from the seat; the food in store; map modes for each of these; and charts over the years.
// Every number here is worked out each year from the year as it stands. What changes the next year (the people, their
// mix, the soil, the forest, plague, the riots, knowledge, how long a ruler has reigned) is carried by the timeline in
// SIMC.dyn, so with the timeline off the map shows each figure and what it would do, and nothing piles up.
// The levers and their numbers are Claude's, for the owner to change (the tuning panel, group 'ชีวิตของชุมชนตามปี').
Object.assign(ETUNE, {
  dynBirth: [0.05, 0.01, 0.08, 0.001, 'อัตราเกิดพื้นฐานต่อคนต่อปี (ลดลงเมื่ออายุขัยยืนขึ้น)', 'ชีวิตของชุมชนตามปี'],
  dynDeath: [1.3, 0.5, 2, 0.05, 'อัตราตาย: หารด้วยอายุขัย (1 คือคนตายปีละหนึ่งส่วนอายุขัย)', 'ชีวิตของชุมชนตามปี'],
  dynMove: [0.012, 0, 0.05, 0.001, 'คนย้ายจากที่แย่ไปที่ดีกว่าปีละเท่านี้ของประชากร (ไม่นับผู้ลี้ภัย)', 'ชีวิตของชุมชนตามปี'],
  dynMix: [1, 0, 3, 0.1, 'ความเร็วที่วัฒนธรรมและศาสนากลืนกัน (1 คือปกติ)', 'ชีวิตของชุมชนตามปี'],
  dynPlague: [1, 0, 3, 0.1, 'โอกาสเกิดโรคระบาด (1 คือปกติ)', 'ชีวิตของชุมชนตามปี'],
  dynSoil: [0.012, 0, 0.05, 0.001, 'ดินเสื่อมปีละเท่านี้ต่อการทำนาเข้มข้นหนึ่งเท่า', 'ชีวิตของชุมชนตามปี'],
  farLeak: [0.04, 0, 0.2, 0.005, 'ภาษีส่วนกลางรั่วระหว่างทางทุกร้อยกิโลเมตรที่เกินระยะปลอด', 'ชีวิตของชุมชนตามปี'],
  farFree: [250, 0, 2000, 10, 'ระยะปลอดการรั่วจากเมืองหลวงหรือเมืองที่ตั้งหน่วยปกครอง (กิโลเมตร)', 'ชีวิตของชุมชนตามปี'],
});
// ---- the frightening marks of a culture and a faith (the owner, 29 Nov 2026: cannibalism and the like) ----
// Each works through the same levers as the other marks, and through this file: deaths, unrest, safety, raids, plague,
// reading and legitimacy. None of them touches children.
Object.assign(CULT, {
  cannibal: { name: 'กินเนื้อคน', why: 'กินเนื้อศัตรูที่ฆ่าได้และกินคนตายยามอดอยาก ตายจากความอดอยากน้อยลงครึ่งหนึ่ง สุขภาพ −5 (โรคจากเนื้อคน) นักท่องเที่ยวน้อยลงมาก เสถียรภาพ +1', fx: { att: -0.12, stab: 1 }, dark: 1 },
  headhunt: { name: 'ล่าหัว', why: 'นักรบนำหัวศัตรูกลับมาแขวนเป็นเกียรติ รัฐที่ผู้ปกครองถือธรรมเนียมนี้ปล้นบ่อยขึ้นหนึ่งในสี่ ความปลอดภัย −6 ความไม่สงบ +2 คนตายเพิ่มปีละ 2 ต่อพัน เสถียรภาพ +1', fx: { stab: 1, arms: 1.05 }, dark: 1 },
  bloodfeud: { name: 'ความแค้นสืบตระกูล', why: 'ตระกูลล้างแค้นกันข้ามรุ่นไม่จบ คนตายเพิ่มปีละ 4 ต่อพัน ความปลอดภัย −15 ความไม่สงบ +5 เสถียรภาพ −2', fx: { stab: -2 }, dark: 1 },
  berserk: { name: 'นักรบคลั่ง', why: 'นักรบเสพยาและเข้าทรงก่อนออกรบ ทำอาวุธได้มากขึ้น 15% ความปลอดภัย −4 ความไม่สงบ +3 คนตายเพิ่มปีละ 1 ต่อพัน', fx: { arms: 1.15 }, dark: 1 },
  grimlaw: { name: 'โทษทัณฑ์โหดร้าย', why: 'ประหาร ตัดมือ และเสียบประจานกลางเมือง ความปลอดภัย +12 ความไม่สงบ −12 ความเป็นอยู่ −3 นักท่องเที่ยวน้อยลง', fx: { well: -3, att: -0.04 }, dark: 1 },
  bonehouse: { name: 'ประดับด้วยกระดูก', why: 'กองกะโหลกและโบสถ์ที่ตกแต่งด้วยกระดูกบรรพชน ดึงนักท่องเที่ยวที่ชอบของแปลก ศักดิ์สิทธิ์ขึ้น สุขภาพ −1', fx: { att: 0.05, holy: 0.3 }, dark: 1 },
});
Object.assign(RELT, {
  humansac: { name: 'บูชายัญมนุษย์', why: 'สังเวยเชลยและผู้ถูกเลือกบนแท่นบูชา คนตายเพิ่มปีละ 3 ต่อพัน เสถียรภาพ +4 ศักดิ์สิทธิ์ขึ้น ความชอบธรรมของผู้ปกครอง +2 (เทวาธิปไตย +5) นักท่องเที่ยวน้อยลง', fx: { stab: 4, holy: 1, att: -0.06 }, dark: 1 },
  flowerwar: { name: 'สงครามจับเชลย', why: 'ออกรบเพื่อจับคนไปบูชายัญ รัฐที่ผู้ปกครองนับถือปล้นบ่อยขึ้นสี่ในสิบ ทำอาวุธได้มากขึ้น 10% ความไม่สงบ +2', fx: { arms: 1.1 }, dark: 1 },
  witchhunt: { name: 'ล่าแม่มด', why: 'กล่าวหาและเผาคนที่ถูกมองว่าเป็นแม่มด คนตายเพิ่มปีละ 2 ต่อพัน การรู้หนังสือ −8 ความรู้สะสมช้าลงครึ่งหนึ่ง สุขภาพ −2 ยามอดอยากหรือโรคระบาดความไม่สงบขึ้นเพียงครึ่งเดียวเพราะมีแพะรับบาป', dark: 1 },
  deathcult: { name: 'บูชาความตาย', why: 'ยกย่องความตายเหนือชีวิต ยามอดอยากหรือโรคระบาดความไม่สงบขึ้นเพียงครึ่งเดียว เกิดน้อยลง 10% ความเป็นอยู่ −1 ความชอบธรรมของผู้ปกครอง +2', fx: { well: -1 }, dark: 1 },
  flagellant: { name: 'ทรมานตนไถ่บาป', why: 'ขบวนเฆี่ยนตีตนเองเดินจากเมืองสู่เมือง โอกาสเกิดโรคระบาดมากขึ้น 30% สุขภาพ −2 เสถียรภาพ +2', fx: { stab: 2 }, dark: 1 },
  endocannibal: { name: 'กินศพญาติในพิธีศพ', why: 'กินร่างผู้ล่วงลับเพื่อเก็บวิญญาณไว้ในตระกูล สุขภาพ −6 (โรคสมองฝ่อจากการกินเนื้อสมอง) เสถียรภาพ +2', fx: { stab: 2 }, dark: 1 },
  retainer: { name: 'ฝังคนเป็นตามเจ้านาย', why: 'เมื่อผู้ปกครองตาย ข้ารับใช้และทาสถูกฝังตามไปด้วย คนตายเพิ่มปีละ 1 ต่อพัน ความชอบธรรมของผู้ปกครอง +3 ความเป็นอยู่ −1', fx: { well: -1 }, dark: 1 },
  keepdead: { name: 'เก็บศพไว้ในเรือน', why: 'ศพบรรพชนอยู่ร่วมเรือนกับคนเป็น สุขภาพ −4 โอกาสเกิดโรคระบาดมากขึ้น 30% เสถียรภาพ +2', fx: { stab: 2 }, dark: 1 },
});
Object.assign(HBEL, { cannibal: -5, bonehouse: -1, witchhunt: -2, flagellant: -2, endocannibal: -6, keepdead: -4 });
// deaths a year per head, from violence and rite
const DVIOL = { bloodfeud: 0.004, humansac: 0.003, headhunt: 0.002, witchhunt: 0.002, berserk: 0.001, retainer: 0.001 };

// ---- what last year handed this year ----
const belCity0 = belCity;
const dynC = () => (TL.on && SIMC && SIMC.dyn) || null;
const dynGet = (k, id, d) => { const D = dynC(); return D && D[k] && D[k][id] != null ? D[k][id] : d; };
const dynRnd = (y, s) => { let h = 2166136261 ^ (y | 0); for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h ^= h >>> 13; h = Math.imul(h, 2246822507); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
const dynTr = id => { const b = belCity(id); return [...(b && b.cul ? b.cul.tr : []), ...(b && b.rel ? b.rel.tr : [])]; };
const agInit = life => { const f = clamp((life - 22) / 78, 0, 1), k = 0.42 - 0.2 * f, o = 0.04 + 0.16 * f; return [k, 1 - k - o, o]; };
const dynHex = (a, b) => Math.hypot(CX[a] - CX[b], CY[a] - CY[b]) / DY;
const dynKm = () => ENV.meta && +ENV.meta.kmPerHex || 34;
// a converted community keeps the culture or faith its people now hold, while the timeline runs
belCity = function (id) {
  const b = belCity0(id), D = dynC(), v = D && D.cv && D.cv[id]; if (!v) return b;
  return { cul: v.cul ? belById('cul', v.cul) || b.cul : b.cul, rel: v.rel ? belById('rel', v.rel) || b.rel : b.rel };
};
dynPop = id => dynGet('pm', id, 1);
// the ruler's culture and faith: those of the seat of the state
function dynCapId(s) { const k = ECOX.cap ? ECOX.cap.get(s) : null; return k != null && ECOX.C && ECOX.C[k] ? ECOX.C[k].id : s.cap || null; }
const dynRulerTr = s => { const id = s && dynCapId(s); return id ? dynTr(id) : []; };

// ---- legitimacy (7): the form of rule, whether the ruler shares the people's faith and culture, how long the line has held ----
const LEGB = { '': 50, absmon: 55, conmon: 62, feudal: 55, elective: 52, mandala: 55, empire: 50, theocracy: 58, republic: 60, merchrep: 55, citystate: 60, federation: 55, confed: 45, tribal: 60, khanate: 50, oligarchy: 40, junta: 30, party: 42, company: 35, commune: 55, magocracy: 50 };
const LEGC = new Map();
let legitMore = (s, add) => {};
function legitOf(s) {
  if (!s || s.sys === 'anar' || !ECON) return null;
  const D = dynC(), key = ECON.ver + '|' + (D ? SIMC.y : '') + '|' + BEL.stamp + '|' + GOVSTAMP + '|' + (s.gov || '');
  const c0 = LEGC.get(s.id); if (c0 && c0.key === key) return c0.v;
  let tot = 0; const rel = new Map(), cul = new Map(); let rv = 0;
  for (const c of ECON.cities) { if (govState(c.id) !== s) continue; const b = belCity(c.id), p = c.people || 0; tot += p; if (b.rel) rel.set(b.rel, (rel.get(b.rel) || 0) + p); if (b.cul) cul.set(b.cul, (cul.get(b.cul) || 0) + p); if (D && D.un && D.un[c.id] >= 75) rv += p; }
  const capId = dynCapId(s), rb = capId ? belCity(capId) : { cul: null, rel: null }, parts = [], th = s.gov === 'theocracy';
  let L = LEGB[s.gov] != null ? LEGB[s.gov] : 50; parts.push([(GOV[s.gov] || GOV['']).name.replace(/ \(.*\)$/, ''), L]);
  const add = (t, v) => { if (Math.abs(v) >= 0.5) { L += v; parts.push([t, Math.round(v * 10) / 10]); } };
  if (rb.rel && tot > 0) { const sh = (rel.get(rb.rel) || 0) / tot; add('ผู้ปกครองนับถือ' + rb.rel.name + ' เหมือนคน ' + Math.round(sh * 100) + '%', (th ? 40 : 20) * (sh - 0.5)); }
  if (rb.cul && tot > 0) { const sh = (cul.get(rb.cul) || 0) / tot; add('ผู้ปกครองมีวัฒนธรรม' + rb.cul.name + ' เหมือนคน ' + Math.round(sh * 100) + '%', 10 * (sh - 0.5)); }
  const age = D && D.age && D.age[s.id] != null ? D.age[s.id] : 30;
  add(age < 5 ? 'ผู้ปกครองเพิ่งขึ้นครองได้ ' + age + ' ปี' : 'ครองอำนาจมาแล้ว ' + age + ' ปี', age < 5 ? -(10 - 2 * age) : Math.min(12, age / 4));
  const rt = rb.rel ? rb.rel.tr : [];
  if (rt.includes('humansac')) add('บูชายัญมนุษย์', th ? 5 : 2); if (rt.includes('deathcult')) add('บูชาความตาย', 2); if (rt.includes('retainer')) add('ฝังคนเป็นตามเจ้านาย', 3);
  if (tot > 0 && rv > 0) add('ชุมชนที่ลุกฮือ', -25 * rv / tot);
  legitMore(s, add);   // v0.27.0: the ruler and the way they came to rule (29zx)
  L = clamp(L, 0, 100);
  const v = { L, parts, stab: (L - 50) * 0.2, tax: 0.8 + 0.4 * L / 100, corr: 1.3 - 0.6 * L / 100 }; LEGC.set(s.id, { key, v }); return v;
}
{ const gf = govFx; govFx = function (s) { const v = gf(s), L = legitOf(s); if (!L) return v; return { ...v, stab: v.stab + L.stab, taxC: v.taxC * L.tax, corr: v.corr * L.corr, why: [...v.why, ['stab', 'ความชอบธรรมของผู้ปกครอง', Math.round(L.stab * 10) / 10]] }; }; }

// ---- tax leakage (10): what the local men keep of the centre's tax, the farther from a seat the more ----
let dynFarKey = '', dynFarM = new Map();
taxFar = (r, s) => {
  const E = ECON; if (!E || !s) return 0; const key = E.ver + '|' + TU('farLeak') + '|' + TU('farFree');
  if (dynFarKey !== key) { dynFarKey = key; dynFarM = new Map(); }
  if (dynFarM.has(r.c.id)) return dynFarM.get(r.c.id).leak;
  const at = new Map(E.cities.map(c => [c.id, c.h])), capId = dynCapId(s), hc = capId != null ? at.get(capId) : null, h = r.c.h != null ? r.c.h : hexAt(r.c.x, r.c.y);
  let d = hc != null && h >= 0 ? dynHex(h, hc) * dynKm() : 0, near = 0;
  if (ECO.adm && ECO.adm.length && typeof admCity === 'function') { const ch = admCity(r.c.id); for (const t of [0, 1, 2]) { const u = ch[t], hs = u && u.seat != null ? at.get(u.seat) : null; if (hs != null && h >= 0) { near++; d = Math.min(d, dynHex(h, hs) * dynKm() + 0.35 * d); } } }
  d *= 1 - 0.1 * near;
  const leak = clamp(TU('farLeak') * Math.max(0, d - TU('farFree')) / 100, 0, 0.45);
  dynFarM.set(r.c.id, { leak, km: Math.round(d) }); return leak;
};
// riots and revolt (6), carried from last year: a town in revolt pays nothing, a rioting one little
taxMul = r => { const u = dynGet('un', r.c.id, 0), p = dynGet('pl', r.c.id, null); return (u >= 75 ? 0 : u >= 55 ? 0.6 : 1) * (p ? 0.8 : 1); };

// ---- what the year makes: soil, forest, hands, knowledge, plague and riots ----
// ---- what slows the wearing of soil and forest, and what brings them back (the owner, 29 Nov 2026) ----
const ELAND = { '': ['ไม่มีนโยบาย', 'ชาวบ้านทำนาและตัดไม้ตามใจ'], rotate: ['บังคับปลูกพืชหมุนเวียน', 'ดินเสื่อมช้าลง 40% ธัญพืชลด 2%'], forest: ['ป่าสงวนและปลูกป่าทดแทน', 'ป่าหมดช้าลงครึ่งหนึ่ง งอกคืนเร็วขึ้นครึ่งหนึ่ง ไม้และเชื้อเพลิงลด 8%'], both: ['ทั้งสองอย่าง', 'ดินเสื่อมช้าลง 40% ป่าหมดช้าลงครึ่งหนึ่ง ธัญพืชลด 2% ไม้และเชื้อเพลิงลด 8%'] };
Object.assign(CULT, {
  rotation: { name: 'ปลูกพืชหมุนเวียน', why: 'สลับถั่วกับธัญพืชและปล่อยแปลงพัก ดินเสื่อมช้าลงครึ่งหนึ่ง ฟื้นเร็วขึ้นครึ่งหนึ่ง', fav: ['beans'] },
  forester: { name: 'ปลูกป่าทดแทน', why: 'ตัดหนึ่งต้นปลูกคืนหนึ่งต้น ป่าหมดช้าลงครึ่งหนึ่ง งอกคืนเร็วเป็นสองเท่า' },
});
Object.assign(RELT, {
  sacredgrove: { name: 'ป่าศักดิ์สิทธิ์', why: 'ป่าบางผืนเป็นที่สถิตของเทพ ห้ามตัด ป่าหมดช้าลงหกในสิบ ไม้และเชื้อเพลิงลด 10% เสถียรภาพ +1', fx: { stab: 1 } },
  fallowyear: { name: 'ปีพักดิน', why: 'ทุกเจ็ดปีปล่อยนาพักหนึ่งปี ดินเสื่อมช้าลง 40% ฟื้นเร็วเป็นสองเท่า ธัญพืชลด 4%' },
});
function landCare(id, k, s) {
  const E = ECON, tr = dynTr(id), has = t => tr.includes(t), pol = s && ELAND[s.land] ? s.land : '', c = E && E.cities[k];
  const o = { dm: 1, rm: 1, rec: 0, lm: 1, gm: 1, grain: 1, wood: 1, soil: [], forest: [] };
  const put = (L, n) => { if (!L.includes(n)) L.push(n); }, sd = (n, m) => { o.dm *= m; put(o.soil, n); }, sr = (n, m) => { o.rm *= m; put(o.soil, n); }, fl = (n, m) => { o.lm *= m; put(o.forest, n); }, fg = (n, m) => { o.gm *= m; put(o.forest, n); };
  if (has('agrarian')) sd(CULT.agrarian.name, 0.7); if (has('rotation')) { sd(CULT.rotation.name, 0.5); sr(CULT.rotation.name, 1.5); } if (has('gardener')) sr(CULT.gardener.name + ' (ปุ๋ยหมัก)', 1.2);
  if (has('fallowyear')) { sd(RELT.fallowyear.name, 0.6); sr(RELT.fallowyear.name, 2); o.grain *= 0.96; }
  if (pol === 'rotate' || pol === 'both') { sd(ELAND.rotate[0], 0.6); o.grain *= 0.98; }
  if (c && c.land && c.land.terrace > 0) sd('นาขั้นบันไดกันดินพัง', 0.8);
  const have = cat => { const m = E && E.MK && E.MK[k] && E.MK[k][cat]; return m && m[1] > 0 ? clamp((m[0] - m[3] + m[2]) / m[1], 0, 1) : 0; };
  const fz = have('fert'), mn = have('livestock'); if (fz > 0.05) { o.rec += 0.012 * fz; o.soil.push('ปุ๋ย'); } if (mn > 0.05) { o.rec += 0.004 * mn; o.soil.push('มูลสัตว์'); }
  if (has('woodland')) { fl(CULT.woodland.name, 0.8); fg(CULT.woodland.name, 1.5); } if (has('forester')) { fl(CULT.forester.name, 0.5); fg(CULT.forester.name, 2); }
  if (has('sacredgrove')) { fl(RELT.sacredgrove.name, 0.4); o.wood *= 0.9; }
  if (pol === 'forest' || pol === 'both') { fl(ELAND.forest[0], 0.5); fg(ELAND.forest[0], 1.5); o.wood *= 0.92; }
  return o;
}
function dynProdMul(id, cat, made) {
  const D = dynC(); if (!D) return 1; let f = 1;
  const ag = D.ag && D.ag[id]; if (ag) f *= clamp(ag[1] / 0.58, 0.7, 1.25);
  if (!made) { if (cat === 'grain' || cat === 'livestock') f *= D.soil && D.soil[id] != null ? D.soil[id] : 1; if (cat === 'timber' || cat === 'fuel') f *= D.wood && D.wood[id] != null ? D.wood[id] : 1; }
  if (!made && (cat === 'grain' || cat === 'timber' || cat === 'fuel') && ECON) { const k = ECON.cities.findIndex(c => c.id === id); if (k >= 0) { const o = landCare(id, k, typeof govState === 'function' ? govState(id) : null); f *= cat === 'grain' ? o.grain : o.wood; } }
  const s = typeof govState === 'function' ? govState(id) : null, kn = s && D.kn ? D.kn[s.id] || 0 : 0; if (kn) f *= 1 + (made ? 0.15 : 0.05) * kn / 50;
  const p = D.pl && D.pl[id]; if (p) f *= Math.max(0.6, 1 - 1.5 * p.s);
  if (TL.events && TL.events.length && typeof evAt === 'function') { const ev = evAt(id, typeof govState === 'function' ? govState(id) : null); if (ev.prod) f *= Math.max(0.3, 1 + ev.prod); if (ev.grain && cat === 'grain') f *= Math.max(0.2, 1 + ev.grain); }
  const u = D.un && D.un[id] || 0; if (u >= 75) f *= 0.8; else if (u >= 55) f *= 0.92;
  return f;
}
{ const sr = socRich; socRich = function (cities, prod) {
  if (dynC()) cities.forEach((c, k) => { for (const [gid, v] of [...prod[k]]) { if (gid.endsWith(':stock')) continue; const cat = catOf(gid); if (!ERAW.includes(cat)) continue; const f = dynProdMul(c.id, cat, false); if (f !== 1) prod[k].set(gid, v * f); } });
  return sr(cities, prod);
}; }
{ const sm = socMake; socMake = function (c, m) { const v = sm(c, m); if (!dynC()) return v; const f = dynProdMul(c.id, m, true); return f !== 1 ? v * f : v; }; }
// safety (9), plague and the frightening marks keep visitors and merchants away; a safe town is pleasant to live in
{ const cf = comFx; comFx = function (id, kind) {
  const o = cf(id, kind), D = dynC(); if (!D) return o;
  const sf = D.sf && D.sf[id], p = D.pl && D.pl[id]; if (sf == null && !p) return o;
  const att = (o.att || 0) * (sf != null ? clamp(0.4 + 0.6 * sf / 70, 0.4, 1.15) : 1) * (p ? 0.4 : 1);
  return { ...o, att, well: (o.well || 0) + (sf != null ? clamp((sf - 60) / 10, -3, 2) : 0), mid: (o.mid || 0) - (sf != null ? 0.02 * Math.max(0, (50 - sf) / 50) : 0) };
}; }
// raiding grows with the ruler's taste for heads and captives
{ const rw = raidWill; raidWill = function (s) { const v = rw(s); if (!v || !s) return v; const t = dynRulerTr(s); return v * (t.includes('headhunt') ? 1.25 : 1) * (t.includes('flowerwar') ? 1.4 : 1); }; }

// ---- the year in numbers (1, 2, 4, 6, 8, 9, 11): worked out after the year's incomes ----
let DYN = { city: new Map(), state: new Map(), stamp: 0 };
const DUN = [['สงบ', '#6cc07a', 'ผู้คนพอใจ ไม่มีเหตุวุ่นวาย'], ['คุกรุ่น', '#d8c25a', 'บ่นและประท้วงเล็ก ๆ แต่ยังเสียภาษีตามปกติ'], ['จลาจล', '#e08a3c', 'ปิดถนนและเผาโกดัง ผลผลิตลด 8% ภาษีเข้ารัฐได้ราว 60% ในปีถัดไป'], ['ลุกฮือ', '#d0443c', 'ไม่ยอมเสียภาษี ผลผลิตลด 20% ความชอบธรรมของผู้ปกครองตก']];
const dunLv = u => u < 30 ? 0 : u < 55 ? 1 : u < 75 ? 2 : 3;
function dynYear(rows) {
  const E = ECON, city = new Map(), state = new Map(); DYN = { city, state, stamp: DYN.stamp + 1 }; if (!E || !rows || !rows.length) return;
  const D = dynC(), C = D ? SIMC : null, y = D ? SIMC.y : null, top = Math.max(1e-9, ...E.cities.map(c => c.through || 0));
  rows.forEach((r, k) => {
    const c = r.c, id = c.id, ec = E.cities[k]; if (!ec) return;
    const H = r.health || (typeof HEALTH !== 'undefined' ? HEALTH.get(id) : null), life = H ? H.life : 40, hs = H ? H.score : 50, tr = dynTr(id), has = t => tr.includes(t);
    const mk = cat => E.MK && E.MK[k] && E.MK[k][cat], have = cat => { const m = mk(cat); if (!m) return 0; return clamp((m[0] - m[3] + m[2]) / Math.max(1e-6, m[1]), 0, 1.5); };
    // food: what the town has of grain and protein against what it eats; the store, while the years run
    let fS = 0, fB = 0; for (const cat of ['grain', 'protein']) { const m = mk(cat); if (m) { fS += Math.max(0, m[0] - m[3] + m[2]); fB += m[1]; } }
    const fr = fB > 0 ? fS / fB : 1, cut = ec.foodCut != null ? ec.foodCut : 1;
    const fam = clamp(Math.max((0.6 - fr) / 0.45, (0.85 - cut) / 0.6), 0, 1) * (has('preserve') ? 0.8 : 1);
    const st = C && C.stock[id], months = C ? (fB > 0 ? 12 * ((st && st.grain || 0) + (st && st.protein || 0)) / fB : 0) : null;
    const pl = D && D.pl && D.pl[id] || null, un0 = D && D.un ? D.un[id] || 0 : 0, pm = D && D.pm && D.pm[id] || 1, stay = Math.min(1, pm / 0.6);   // a town grown past its old size is crowded; the last few in a dying one are those who can live there
    // births and deaths (1)
    const f = clamp((life - 35) / 55, 0, 1);
    const birth = TU('dynBirth') * (1 - 0.45 * f) * (has('bigfamily') ? 1.2 : 1) * (has('smallfam') ? 0.8 : 1) * (has('midwife') ? 1.04 : 1) * (has('deathcult') ? 0.9 : 1) * (0.8 + 0.2 * Math.min(1, fr)) * (1 - 0.3 * fam) * (pl ? 0.85 : 1) / (1 + 0.4 * Math.max(0, pm - 1)) * (r.s && HOOK.on('eraBirth') ? eraOf(r.s).birth : 1);
    let viol = 0; for (const t of tr) viol += DVIOL[t] || 0;
    const dParts = [['อายุขัยราว ' + life + ' ปี', TU('dynDeath') / life]];
    if (fam > 0.01) dParts.push([has('cannibal') ? 'ความอดอยาก (กินคนตายจึงรอดมากขึ้น)' : 'ความอดอยาก', 0.04 * fam * stay * (has('cannibal') ? 0.5 : 1)]);
    if (pl) dParts.push(['โรคระบาด', pl.s * (1 - hs / 200)]);
    if (viol) dParts.push(['การฆ่าและพิธีกรรม', viol]);
    if (pm > 1.05) dParts.push(['คนแน่นกว่าที่เคย', 0.012 * (pm - 1)]);
    if (ec.lx) for (const [t, v] of ec.lx.die) dParts.push([tf('งานหนัก: @1', t), v]);   // v0.34.0: long hours, convicts, slaves in the fields (29zzk)
    if (un0 >= 75) dParts.push(['การปราบการลุกฮือ', 0.008]);
    const EVX = typeof evAt === 'function' ? evAt(id, r.s) : null; if (EVX) for (const [e, f] of EVX.list) { const d0 = (EVK[e.k][1].death || 0) * f; if (d0) dParts.push([evLabel(e, f), d0]); }
    if (r.raid) dParts.push(['การปล้นสะดม', 0.02 * r.raid.share]);
    const death = dParts.reduce((a, x) => a + x[1], 0), ag = D && D.ag && D.ag[id] || agInit(life);
    // the classes: how far apart the rich and the poor are
    const cl = r.cls, hiH = cl && cl.hi.n > 0.5 ? cl.hi.inc / cl.hi.n : 0, loN = cl ? cl.low.n + cl.poor.n : 0, loH = loN > 0.5 ? (cl.low.inc + cl.poor.inc) / loN : 0, gap = hiH > 0 && loH > 0 ? Math.max(1, hiH / loH) : 4;
    const free = cl ? Math.max(1, cl.hi.n + cl.mid.n + cl.low.n + cl.poor.n) : 1, midSh = cl ? cl.mid.n / free : 0.1, hiSh = cl ? cl.hi.n / free : 0.03;
    // the minority inside the town, carried by the years (2, 3)
    const mx = D && D.mix && D.mix[id], b = belCity(id), shOf = (kk, o) => !o ? 1 : !mx || !mx[kk] ? 1 : mx[kk][o.id] || 0;
    const mn = Math.max(1 - shOf('c', b.cul), 1 - shOf('r', b.rel));
    // unrest (6)
    const s = r.s, m = s && C && C.money[s.id], infl = m ? m.infl || 0 : 0, scape = has('witchhunt') || has('deathcult') ? 0.5 : 1;
    const uParts = []; let u = 0; const uadd = (t, v) => { if (Math.abs(v) >= 0.5) { u += v; uParts.push([t, Math.round(v * 10) / 10]); } };
    uadd('เสถียรภาพ ' + Math.round(r.stab == null ? 55 : r.stab), 0.9 * (60 - (r.stab == null ? 55 : r.stab)));
    if (infl > 0.03) uadd('เงินเฟ้อ ' + Math.round(infl * 1000) / 10 + '% ต่อปี', Math.min(25, 150 * (infl - 0.03)));
    uadd('ช่องว่างระหว่างคนรวยกับคนจน ' + Math.round(gap) + ' เท่า', 5 * clamp(Math.log2(gap) - 4, 0, 4));
    if (fam > 0.01) uadd('ความอดอยาก', 35 * fam * scape); if (pl) uadd('โรคระบาด', 18 * scape);
    if (mn > 0.02) uadd('ชนกลุ่มน้อยในเมือง ' + Math.round(mn * 100) + '%', 14 * mn * (has('xeno') ? 1.5 : 1));
    if (D && D.rv && D.rv[id] > 0) uadd('ลุกฮือมาแล้ว ' + D.rv[id] + ' ปี', 8);
    if (EVX) for (const [e, f] of EVX.list) { const v0 = (EVK[e.k][1].unrest || 0) * f; if (v0) uadd(evLabel(e, f), v0); }
    for (const [t, v] of [['bloodfeud', 5], ['berserk', 3], ['headhunt', 2], ['flowerwar', 2], ['grimlaw', -12]]) if (has(t)) uadd((CULT[t] || RELT[t]).name, v);
    if (ec.lx) for (const [t, v, vf] of ec.lx.un) uadd(t, v + (fam > 0.01 ? vf * Math.min(1, fam / 0.3) : 0));   // v0.34.0 (29zzk)
    u = clamp(u, 0, 100);
    // safety (9)
    const F = s && s.sys !== 'anar' && typeof fiscOf === 'function' ? fiscOf(s) : null, pol = F ? 30 * ((F.bud.mil || 0) + (F.bud.adm || 0)) / 2 : 0;
    const h = c.h != null ? c.h : hexAt(c.x, c.y), z = h >= 0 && typeof szAt === 'function' ? szAt(h) : null, ctr = comTr(id);
    const sParts = [['พื้นฐาน', 72]]; let sf = 72; const sadd = (t, v) => { if (Math.abs(v) >= 0.5) { sf += v; sParts.push([t, Math.round(v * 10) / 10]); } };
    sadd('ความเหลื่อมล้ำ', -6 * clamp(Math.log2(gap) - 4, 0, 4)); if (ctr.includes('slum')) sadd('ย่านแออัด', -12);
    sadd('ความไม่สงบ', -0.35 * u); if (r.raid) sadd('ถูกปล้น', -(8 + 25 * r.raid.share)); sadd('เมืองใหญ่คนแปลกหน้ามาก', -2 * clamp(Math.log2(Math.max(1, ec.people) / 20000), 0, 4));
    if (pol) sadd('งบกลาโหมและบริหารของรัฐ', pol); if (z) sadd(z.name, { war: -20, unrest: -10, bandit: -15 }[z.kind] || -5);
    for (const [t, v] of [['bloodfeud', -15], ['headhunt', -6], ['berserk', -4], ['grimlaw', 12], ['clan', 3], ['highland', 2]]) if (has(t)) sadd((CULT[t] || RELT[t]).name, v);
    if (ctr.includes('wall')) sadd('กำแพงเมือง', 4);
    if (ctr.includes('island') && HOOK.on('waterTown')) sadd('ล้อมรอบด้วยน้ำ', 6);   // v0.39.0 (29zzm)
    sf = clamp(sf, 0, 100);
    // reading (8)
    const kn = s && D && D.kn ? D.kn[s.id] || 0 : 0, gtr = s && typeof govTraits === 'function' ? govTraits(s) : [];
    const lParts = []; let lit = 3; const ladd = (t, v) => { if (Math.abs(v) >= 0.5) { lit += v; lParts.push([t, Math.round(v * 10) / 10]); } };
    ladd('ชนชั้นกลาง', 55 * midSh); ladd('ชนชั้นสูง', 40 * hiSh); ladd('ตำราที่หาได้', 15 * Math.min(1, have('books'))); ladd('กระดาษและหมึก', 5 * Math.min(1, have('paper')));
    for (const [t, v] of [['scholarly', 8], ['literate', 12], ['monastic', 6], ['story', 2], ['poet', 2], ['mission', 3], ['priestly', 3], ['witchhunt', -8]]) if (has(t)) ladd((CULT[t] || RELT[t]).name, v);
    for (const [t, v] of [['literacy', 10], ['library', 6], ['censor', -4]]) if (gtr.includes(t)) ladd(GTR[t][0], v);
    if (s && HOOK.on('eraLit')) ladd(tf('การศึกษาของ@1', eraOf(s).n), eraOf(s).lit);   // v0.33.0 (29zzi)
    if (c.kind === 'monastery') ladd('วัดและอาราม', 15); ladd('เมืองใหญ่มีโรงเรียน', 3 * clamp(Math.log2(Math.max(1, ec.people) / 5000), 0, 3)); if (kn) ladd('ความรู้สะสมของรัฐ', 0.1 * kn);
    if (ec.lx && ec.lx.Q > 0.002) ladd('ผู้ใหญ่ที่ไม่ได้เรียนตอนเด็ก', -TU('labLit') * ec.lx.Q * Math.max(0, lit - 3));   // v0.34.0: children kept from school (29zzk)
    lit = clamp(lit, 0, 100);
    // plague (4): this year's chance
    const law = H && H.law || 'none', pr = clamp([0.004, 0.015, 0.04][H ? H.plague : 1] * (1 + 0.25 * Math.max(0, Math.log2(Math.max(1, ec.people) / 5000))) * (law === 'strict' ? 0.5 : law === 'basic' ? 0.8 : 1) * (has('flagellant') ? 1.3 : 1) * (has('keepdead') ? 1.3 : 1) * (typeof waterPlague === 'function' ? waterPlague(ctr, law) : 1) * (1 + 0.5 * Math.min(1, (ec.through || 0) / top)) * TU('dynPlague'), 0, 0.5);
    // how good a place it is to move to (2)
    const pros = typeof PROSY !== 'undefined' && PROSY.city.get(id), att = 0.35 * (pros ? pros.score : 50) + 0.2 * sf + 0.2 * (100 - u) + 25 * Math.min(1, fr) - (pl ? 30 : 0) - 40 * fam - 15 * Math.max(0, pm - 1);
    const fl = taxFar !== null && dynFarM.get(id);
    const x = { id, life, birth, death, dParts, ag, fam, fr, months, pl, pr, u, uParts, sf, sParts, lit, lParts, gap, mn, att, k, people: ec.people,
      refuge: (0.25 * (r.raid ? r.raid.share : 0) + 0.07 * fam + (pl ? 0.05 : 0) + (un0 >= 75 ? 0.04 : 0)) * stay, mg: D && D.mg ? D.mg[id] || 0 : 0,
      soil: D && D.soil && D.soil[id] != null ? D.soil[id] : 1, wood: D && D.wood && D.wood[id] != null ? D.wood[id] : 1, rv: D && D.rv ? D.rv[id] || 0 : 0,
      leak: fl ? fl.leak : 0, km: fl ? fl.km : 0, taxFar: r.taxFar || 0, hs, care: landCare(id, k, s), stab: r.stab };
    { const s0 = x.soil, w0 = x.wood, cap = C && C.cap[id] || {}, over = Math.max(0, ((cap.timber || 1) + (cap.fuel || 1)) / 2 - 1); x.dSoil = dynSoilStep(s0, ec.land && ec.land.intens || 1, x.care); x.dWood = dynWoodStep(w0, over, 0, x.care); }
    city.set(id, x);
    if (s && s.sys !== 'anar') { const o = state.get(s.id) || { s, p: 0, gdp: 0, u: 0, sf: 0, lit: 0, hs: 0, life: 0, b: 0, d: 0, pl: 0, fam: 0, rv: 0, n: 0 }; const p = ec.people; o.p += p; o.gdp += r.gdp || 0; o.u += u * p; o.sf += sf * p; o.lit += lit * p; o.hs += hs * p; o.life += life * p; o.b += birth * p; o.d += death * p; o.n++; if (pl) o.pl++; if (fam > 0.3) o.fam++; if (u >= 75) o.rv++; state.set(s.id, o); }
  });
  for (const o of state.values()) { const p = Math.max(1e-9, o.p); for (const q of ['u', 'sf', 'lit', 'hs', 'life', 'b', 'd']) o[q] /= p; const L = legitOf(o.s); o.L = L ? L.L : null; o.kn = D && D.kn ? D.kn[o.s.id] || 0 : 0; const m = C && C.money[o.s.id]; o.infl = m ? m.infl || 0 : null; }
  if (!TL.on && TL.hist && TL.hist.size) TL.hist.clear();
}
{ const inc = ecoIncome; ecoIncome = function (rows) { const out = inc(rows); try { dynYear(out); } catch (err) { console.error('dyn', err); } return out; }; }
const dynCity = id => { if (!DYN.city.size && ECON) ecoIncome(ecoGdp()); return DYN.city.get(id) || null; };
const dynState = id => { if (!DYN.city.size && ECON) ecoIncome(ecoGdp()); return DYN.state.get(id) || null; };

// ---- the year turns: people born and dying, moving, mixing; plague, soil, forest, riots, knowledge (carried) ----
// a year's change of the soil and the forest: wear against rest and what is put back
const dynSoilStep = (s0, it, cr) => -TU('dynSoil') * Math.max(0, it - 1) * cr.dm + (it <= 1.05 ? 0.006 : 0.002) * cr.rm * (1 - s0) + cr.rec * (1 - s0);
const dynWoodStep = (w0, over, grow, cr) => -(0.015 * over + grow) * cr.lm + 0.008 * (1 - w0) * cr.gm * (over < 0.05 ? 1 : 0.4);
let DYNMOVE = [];
function dynAdvance(C, E) {
  const D0 = C.dyn || {}, y = C.y, D = { pm: {}, ag: {}, mix: {}, cv: {}, pl: {}, imm: {}, soil: {}, wood: {}, un: {}, rv: {}, kn: {}, age: {}, mg: {}, sf: {}, sb: {}, ct: {}, lg: {} }, X = DYN.city, cs = E.cities, n = cs.length;
  const pm0 = id => D0.pm && D0.pm[id] != null ? D0.pm[id] : 1, P = cs.map(c => c.people || 0), base = cs.map((c, k) => P[k] / pm0(c.id)), pm = cs.map(c => pm0(c.id));
  // 1. births, deaths, ageing
  cs.forEach((c, k) => {
    const x = X.get(c.id); if (!x) return;
    // v0.30.0: where the map has peoples, each is counted by its own ages (29zzg)
    if (typeof popTown === 'function') { const R = popTown(c, k, x, D0, D); if (R) { D.ag[c.id] = R.ag; pm[k] *= R.T; return; } }
    const [a0, w0, o0] = x.ag, L = x.life, cs1 = clamp(0.6 - 0.5 * (L - 22) / 78, 0.1, 0.6), os = clamp(0.25 + 0.45 * (L - 22) / 78, 0.25, 0.7), d = x.death;
    const dk = Math.min(a0 * 0.9, d * cs1), dO = Math.min(o0 * 0.9, d * os), dw = Math.max(0, d - dk - dO);
    const a1 = a0 + x.birth - a0 / 15 - dk, w1 = w0 + a0 / 15 - w0 / 45 - dw, o1 = o0 + w0 / 45 - dO, T = Math.max(0.05, a1 + w1 + o1);
    D.ag[c.id] = [a1, w1, o1].map(v => simRound(Math.max(0.01, v) / T)); pm[k] *= T;
  });
  // 2. moving: from worse places to better ones near by, and refugees from raids, hunger, plague and revolt
  const nb = cs.map((c, k) => { const L = []; for (let j = 0; j < n; j++) if (j !== k) { const d = dynHex(c.h, cs[j].h); if (d <= 14) L.push([j, d]); } return L.sort((a, b) => a[1] - b[1]).slice(0, 8); });
  const mix0 = id => { const m = D0.mix && D0.mix[id]; if (m) return { c: { ...(m.c || {}) }, r: { ...(m.r || {}) } }; const b = belCity(id); return { c: b.cul ? { [b.cul.id]: 1 } : {}, r: b.rel ? { [b.rel.id]: 1 } : {} }; };
  const mix = cs.map(c => mix0(c.id)), inn = new Float64Array(n), out = new Float64Array(n), carry = cs.map(() => ({ c: {}, r: {} }));
  let aw = 0, ap = 0; cs.forEach((c, k) => { const x = X.get(c.id); if (x) { aw += x.att * P[k]; ap += P[k]; } }); const meanA = ap > 0 ? aw / ap : 50;
  const fl = [];
  // v0.31.2: where the map has the movers' rule (29zzfb), it chooses for everyone at once, so a full town sends the rest on
  if (typeof moveYearFlows === 'function') { for (const f of moveYearFlows(cs, X, P, meanA, D0)) { fl.push(f); inn[f[1]] += f[2]; } }
  else cs.forEach((c, k) => {
    // v0.31.1: a town that would freeze them looks worse to those choosing it (coldS, 29zzf)
    const x = X.get(c.id); if (!x || !P[k]) return; const go = P[k] * clamp(TU('dynMove') * clamp((meanA - x.att) / 35, 0, 1) + x.refuge, 0, 0.08); if (go < 1) return;
    const to = nb[k].map(([j, d]) => { const z = X.get(cs[j].id); if (!z) return null; const za = z.att - (z.coldS ? 25 * Math.min(1.5, z.coldS) : 0); return za > x.att + 3 ? [j, (za - x.att) * Math.sqrt(P[j] + 1) / Math.pow(1 + d / 10, 2) * (typeof popChain === 'function' ? popChain(D0, c.id, cs[j].id) : 1)] : null; }).filter(Boolean); const W = to.reduce((a, t) => a + t[1], 0); if (!(W > 0)) return;
    for (const [j, w] of to) { const q = go * w / W; fl.push([k, j, q]); inn[j] += q; }
  });
  // a town takes in at most 4% of its people a year: the rest stay home
  const fac = cs.map((c, j) => inn[j] > 0.04 * P[j] ? 0.04 * P[j] / inn[j] : 1); inn.fill(0);
  DYNMOVE = [];   // v0.26.0: who moved where this year, for the peoples that go with them (29zr)
  for (const [k, j, q0] of fl) { const q = q0 * fac[j]; DYNMOVE.push([k, j, q]); out[k] += q; inn[j] += q; for (const kk of ['c', 'r']) for (const [id, sh] of Object.entries(mix[k][kk])) carry[j][kk][id] = (carry[j][kk][id] || 0) + sh * q; }
  cs.forEach((c, k) => {
    if (!base[k]) return; pm[k] += (inn[k] - out[k]) / base[k]; const P1 = Math.max(1, P[k] - out[k]);
    if (inn[k] > 0) for (const kk of ['c', 'r']) { const m = mix[k][kk], tot = P1 + inn[k]; const all = new Set([...Object.keys(m), ...Object.keys(carry[k][kk])]); const nm = {}; for (const id of all) nm[id] = ((m[id] || 0) * P1 + (carry[k][kk][id] || 0)) / tot; mix[k][kk] = nm; }
    if (P[k] > 0 && (inn[k] || out[k])) D.mg[c.id] = Math.round((inn[k] - out[k]) / P[k] * 1000);
  });
  // 3. culture and faith drift to the neighbours and the ruler's (a strong faith pulls harder; the closed resist)
  cs.forEach((c, k) => {
    const s = govState(c.id), rt = s ? dynRulerTr(s) : [], rb = s ? belCity(dynCapId(s) || '') : null, tr = dynTr(c.id), has = t => tr.includes(t);
    for (const kk of ['c', 'r']) {
      const m = mix[k][kk]; if (!Object.keys(m).length) continue; const nbm = {}; let nw = 0;
      for (const [j, d] of nb[k].slice(0, 6)) { const w = (P[j] + 1) / Math.pow(1 + d / 4, 2) * (kk === 'r' && dynTr(cs[j].id).some(t => t === 'mission' || t === 'zealot') ? 1.6 : 1); nw += w; for (const [id, sh] of Object.entries(mix[j][kk])) nbm[id] = (nbm[id] || 0) + sh * w; }
      const own = rb ? (kk === 'c' ? rb.cul : rb.rel) : null, sp = !own ? 0 : kk === 'r' ? (s.gov === 'theocracy' ? 0.6 : rt.includes('zealot') ? 0.45 : rt.includes('tolerant') ? 0.1 : 0.25) : (s.gov === 'empire' ? 0.1 : 0.2);
      const rate = TU('dynMix') * (kk === 'c' ? 0.012 * (has('insular') || has('xeno') ? 0.5 : 1) * (has('cosmo') ? 1.5 : 1) : 0.015 * (has('zealot') || has('militant') ? 0.6 : 1));
      const pull = {}; for (const [id, v] of Object.entries(nbm)) pull[id] = (pull[id] || 0) + 0.55 * (nw > 0 ? v / nw : 0); if (own) pull[own.id] = (pull[own.id] || 0) + sp; for (const [id, v] of Object.entries(m)) pull[id] = (pull[id] || 0) + (0.45 - sp) * v;
      const all = new Set([...Object.keys(m), ...Object.keys(pull)]); let nm = {}; for (const id of all) nm[id] = (1 - rate) * (m[id] || 0) + rate * (pull[id] || 0);
      const keep = Object.entries(nm).filter(([, v]) => v >= 0.01).sort((a, b) => b[1] - a[1]).slice(0, 4), t = keep.reduce((a, e) => a + e[1], 0); nm = Object.fromEntries(keep.map(([id, v]) => [id, simRound(v / t)])); mix[k][kk] = nm;
    }
    const mm = mix[k], hasMin = ['c', 'r'].some(kk => Object.keys(mm[kk]).length > 1); if (hasMin) D.mix[c.id] = mm;
    // the people now hold another culture or faith: the town takes it
    const o = belCity0(c.id), cv = {}; for (const [kk, key] of [['c', 'cul'], ['r', 'rel']]) { const top = Object.entries(mm[kk]).sort((a, b) => b[1] - a[1])[0]; if (top && o[key] && top[0] !== o[key].id && belById(key, top[0])) cv[key] = top[0]; } if (cv.cul || cv.rel) D.cv[c.id] = cv;
  });
  // 4. plague: it runs its course, then the town is spared a while; a new one breaks out by chance and along the trade
  for (const [id, v] of Object.entries(D0.imm || {})) if (v > y) D.imm[id] = v;
  const inf = new Float64Array(n), ftot = new Float64Array(n), sick = new Set(cs.map((c, k) => D0.pl && D0.pl[c.id] ? k : -1).filter(k => k >= 0));
  for (const fw of E.flows) { if (fw.cat === 'labor') continue; ftot[fw.to] += fw.amt; if (sick.has(fw.from)) inf[fw.to] += fw.amt; }
  cs.forEach((c, k) => {
    const id = c.id, p0 = D0.pl && D0.pl[id], x = X.get(id); if (!x) return;
    if (p0) { if (p0.t > 1) D.pl[id] = { t: p0.t - 1, s: simRound(p0.s * 0.6) }; else D.imm[id] = y + 9; return; }
    if (D.imm[id] > y || ECO.plague === 'manual') return;
    let risk = x.pr + (ftot[k] > 0 ? 0.25 * inf[k] / ftot[k] : 0); for (const [j, d] of nb[k]) if (d <= 5 && sick.has(j)) risk += 0.06; risk = Math.min(0.6, risk);
    if (dynRnd(y, id + ':pl') < risk) { const tr = dynTr(id); D.pl[id] = { t: dynRnd(y, id + ':pt') < 0.35 ? 2 : 1, s: simRound(clamp(0.03 + 0.15 * (1 - x.hs / 100), 0.03, 0.2) * (tr.includes('cleanly') ? 0.8 : 1)) }; }
  });
  // 5. soil worn by hard farming, rested otherwise; forest cut faster than it grows
  cs.forEach((c, k) => {
    const id = c.id, s0 = D0.soil && D0.soil[id] != null ? D0.soil[id] : 1, w0 = D0.wood && D0.wood[id] != null ? D0.wood[id] : 1, it = c.land && c.land.intens || 1, tr = dynTr(id);
    const cr = landCare(id, k, govState(id)), sw = dynSoilStep(s0, it, cr);
    const s1 = clamp(s0 + sw, 0.4, 1); if (Math.abs(s1 - 1) > 0.002) D.soil[id] = simRound(s1);
    const cap = C.cap[id] || {}, over = Math.max(0, ((cap.timber || 1) + (cap.fuel || 1)) / 2 - 1), grow = pm[k] > pm0(id) ? 0.003 : 0;
    const w1 = clamp(w0 + dynWoodStep(w0, over, grow, cr), 0.15, 1); if (Math.abs(w1 - 1) > 0.002) D.wood[id] = simRound(w1);
  });
  // 6. unrest, and how long a town has been in revolt
  for (const [id, x] of X) { if (x.u >= 1) D.un[id] = Math.round(x.u); if (x.u >= 75) D.rv[id] = (D0.rv && D0.rv[id] || 0) + 1; D.sf[id] = Math.round(x.sf); if (x.stab != null) D.sb[id] = simRound(x.stab); const ct = typeof ctrlOf === 'function' ? ctrlOf(id) : null; if (ct) D.ct[id] = Math.round(ct.v); }   // v0.25.0: safety, stability and the state's reach carried (29zq)
  // 7, 8. how long each ruler has held, and what each state has learnt
  for (const s of ECO.states) {
    D.age[s.id] = (D0.age && D0.age[s.id] != null ? D0.age[s.id] : 30) + 1;
    const o = DYN.state.get(s.id); if (o && o.L != null) D.lg[s.id] = simRound(o.L); if (!o) { if (D0.kn && D0.kn[s.id]) D.kn[s.id] = D0.kn[s.id]; continue; }
    const k0 = D0.kn && D0.kn[s.id] || 0, slow = dynRulerTr(s).includes('witchhunt') ? 0.5 : 1, k1 = k0 + (0.6 * o.lit - k0) * 0.05 * slow; if (k1 > 0.05) D.kn[s.id] = simRound(k1);
  }
  cs.forEach((c, k) => { const v = clamp(pm[k], 0.15, 5); if (Math.abs(v - 1) > 0.0005) D.pm[c.id] = simRound(v); });
  dynRecord(y, E);
  return D;
}
{ const sa = simAdvance; simAdvance = function (C, E) { const N = sa(C, E); try { N.dyn = dynAdvance(C, E); } catch (err) { console.error('dyn', err); N.dyn = C.dyn; } return N; }; }

// ---- the years in charts (13): one line a year for the world and each state ----
TL.hist = new Map();
const DYNM = [['p', 'ประชากร', v => dynN(v)], ['gdp', 'ผลผลิตรวม', v => dynN(v)], ['g', 'การเติบโตของประชากร (ต่อพันต่อปี)', v => v.toFixed(1)], ['b', 'อัตราเกิด (ต่อพันต่อปี)', v => v.toFixed(1)], ['d', 'อัตราตาย (ต่อพันต่อปี)', v => v.toFixed(1)], ['kd', 'เด็กตาย (ต่อพันเด็กต่อปี)', v => v.toFixed(1)], ['life', 'อายุขัยเฉลี่ย (ปี)', v => v.toFixed(0)], ['hs', 'สุขภาพเฉลี่ย', v => v.toFixed(0)],
  ['u', 'ความไม่สงบเฉลี่ย', v => v.toFixed(0)], ['sf', 'ความปลอดภัยเฉลี่ย', v => v.toFixed(0)], ['lit', 'การรู้หนังสือ (%)', v => v.toFixed(0)], ['L', 'ความชอบธรรมของผู้ปกครอง', v => v.toFixed(0)], ['infl', 'เงินเฟ้อ (% ต่อปี)', v => v.toFixed(1)], ['kn', 'ความรู้สะสม', v => v.toFixed(1)], ['pl', 'ชุมชนที่มีโรคระบาด', v => v.toFixed(0)], ['fam', 'ชุมชนที่อดอยาก', v => v.toFixed(0)], ['rv', 'ชุมชนที่ลุกฮือ', v => v.toFixed(0)]];
const dynN = v => v >= 1e6 ? (v / 1e6).toFixed(2) + ' ล้าน' : v >= 1e4 ? Math.round(v / 1000) + ' พัน' : String(Math.round(v));
function dynRecord(y) {
  if (!SIMK.size) TL.hist.clear();
  const sum = o => ({ p: o.p, gdp: o.gdp, g: 1000 * (o.b - o.d), life: o.life, hs: o.hs, u: o.u, sf: o.sf, lit: o.lit, L: o.L, infl: o.infl != null ? 100 * o.infl : null, kn: o.kn, pl: o.pl, fam: o.fam, rv: o.rv });
  const w = { p: 0, gdp: 0, b: 0, d: 0, life: 0, hs: 0, u: 0, sf: 0, lit: 0, pl: 0, fam: 0, rv: 0 }; let pp = 0;
  for (const x of DYN.city.values()) { const p = x.people || 0; pp += p; w.p += p; w.b += x.birth * p; w.d += x.death * p; w.life += x.life * p; w.hs += x.hs * p; w.u += x.u * p; w.sf += x.sf * p; w.lit += x.lit * p; if (x.pl) w.pl++; if (x.fam > 0.3) w.fam++; if (x.u >= 75) w.rv++; }
  let g = 0; for (const o of DYN.state.values()) g += o.gdp; const q = Math.max(1e-9, pp);
  const W = { p: w.p, gdp: g, g: 1000 * (w.b - w.d) / q, life: w.life / q, hs: w.hs / q, u: w.u / q, sf: w.sf / q, lit: w.lit / q, L: null, infl: null, kn: null, pl: w.pl, fam: w.fam, rv: w.rv };
  TL.hist.set(y, { w: W, s: Object.fromEntries([...DYN.state.values()].map(o => [o.s.id, sum(o)])) });
}
{ const sf = simForget; simForget = function (y) { sf(y); for (const k of [...TL.hist.keys()]) if (k > y) TL.hist.delete(k); }; }
const DYNUI = { m: 'p', s: '' };
function dynChart() {
  const ys = [...TL.hist.keys()].sort((a, b) => a - b), M = DYNM.find(x => x[0] === DYNUI.m) || DYNM[0];
  const pts = ys.map(yy => { const h = TL.hist.get(yy), o = DYNUI.s ? h.s[DYNUI.s] : h.w; return o && o[M[0]] != null && isFinite(o[M[0]]) ? [yy, o[M[0]]] : null; }).filter(Boolean);
  const opts = DYNM.map(([k, n]) => `<option value="${k}"${k === M[0] ? ' selected' : ''}>${esc(n)}</option>`).join(''), sts = `<option value="">ทั้งแผนที่</option>` + ECO.states.map(s => `<option value="${s.id}"${s.id === DYNUI.s ? ' selected' : ''}>${esc(s.name)}</option>`).join('');
  let svg = '';
  if (pts.length >= 2) {
    const W = 320, H = 130, x0 = pts[0][0], x1 = pts[pts.length - 1][0]; let lo = Math.min(...pts.map(p => p[1])), hi = Math.max(...pts.map(p => p[1])); if (hi - lo < 1e-9) { hi += 1; lo -= 1; }
    const X = v => 34 + (W - 44) * (v - x0) / Math.max(1, x1 - x0), Y = v => 10 + (H - 30) * (1 - (v - lo) / (hi - lo));
    svg = `<svg class="dynchart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(M[1])}"><line x1="34" y1="${H - 20}" x2="${W - 10}" y2="${H - 20}" class="ax"/><line x1="34" y1="10" x2="34" y2="${H - 20}" class="ax"/>`
      + `<polyline points="${pts.map(p => X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1)).join(' ')}" class="ln"/>`
      + `<text x="30" y="14" text-anchor="end">${esc(M[2](hi))}</text><text x="30" y="${H - 20}" text-anchor="end">${esc(M[2](lo))}</text><text x="34" y="${H - 6}">ปี ${x0}</text><text x="${W - 10}" y="${H - 6}" text-anchor="end">ปี ${x1}</text></svg>`;
  }
  return `<div class="erow"><label class="ef"><span>ค่า</span><select data-dynm="1">${opts}</select></label><label class="ef"><span>ของ</span><select data-dyns="1">${sts}</select></label></div>`
    + (svg || `<p class="note">${TL.on ? 'ยังมีข้อมูลไม่ถึงสองปี เลื่อนปีบนไทม์ไลน์ไปข้างหน้าแล้วกราฟจะขึ้น' : 'เปิดไทม์ไลน์แล้วเลื่อนปีไปข้างหน้า แต่ละปีที่คิดแล้วจะเก็บไว้เป็นจุดบนกราฟ'}</p>`);
}
$('ecobody').addEventListener('change', e => { const el = e.target; if (el.dataset.dynm) { DYNUI.m = el.value; ecoRender(); } else if (el.dataset.dyns) { DYNUI.s = el.value; ecoRender(); } });

// ---- in the city card, the peek, the state's card and the overview ----
const dunChip = u => { const L = DUN[dunLv(u)]; return `<span class="chip0 pros" style="border-color:${L[1]};color:${L[1]}" title="${esc(L[2])}">${esc(L[0])}</span>`; };
const dPct = v => Math.round(v * 100) + '%', perK = v => (v * 1000).toFixed(1);
const topParts = (L, n) => L.filter(x => x[0] !== 'พื้นฐาน').sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, n).map(([w, v]) => `${esc(w)} ${v > 0 ? '+' : ''}${v}`).join(' · ');
{ const px = peekCityExtra; peekCityExtra = (c, E) => { const x = dynCity(c.id); if (!x) return px(c, E); return px(c, E) + `<div class="m">ความไม่สงบ: <b style="color:${DUN[dunLv(x.u)][1]}">${esc(DUN[dunLv(x.u)][0])}</b> · ปลอดภัย ${Math.round(x.sf)} · อ่านออก ${Math.round(x.lit)}%${x.pl ? ' · <b style="color:#d0443c">โรคระบาด</b>' : ''}${x.fam > 0.3 ? ' · <b style="color:#e08a3c">อดอยาก</b>' : ''}</div>`; }; }
{
  const anchor = $('cfHealth') || $('cfPros'); if (anchor && !$('cfDyn')) { const d = document.createElement('div'); d.className = 'optrow'; d.id = 'cfDyn'; anchor.insertAdjacentElement('afterend', d); }
  const fill = () => {
    const box = $('cfDyn'); if (!box) return; const x = sel ? dynCity(sel) : null; if (!x) { box.hidden = true; box.innerHTML = ''; return; } box.hidden = false; const on = !!dynC(), L = [];
    // v0.25.0: every figure as one row with its tier, its line and where it comes from (29zq)
    L.push(`<div class="tr"><b>ค่าสถานะของชุมชน</b> <small>กดแต่ละแถวเพื่อดูที่มาและล็อกค่า</small></div>` + statPanel(sel));
    L.push(`<div class="tr w">เด็ก ${dPct(x.ag[0])} · วัยทำงาน ${dPct(x.ag[1])} · คนชรา ${dPct(x.ag[2])} · เกิด ${perK(x.birth)} ตาย ${perK(x.death)} ต่อพันคนต่อปี${x.rv ? ` · ลุกฮือมาแล้ว ${x.rv} ปี` : ''}</div>`);
    const b = belCity(sel), mx = on && SIMC.dyn.mix && SIMC.dyn.mix[sel], minor = kk => mx && mx[kk] ? Object.entries(mx[kk]).filter(([id]) => !(kk === 'c' ? b.cul && b.cul.id === id : b.rel && b.rel.id === id)).map(([id, v]) => { const o = belById(kk === 'c' ? 'cul' : 'rel', id); return o ? `${esc(o.name)} ${dPct(v)}` : ''; }).filter(Boolean) : [];
    const mi = [...minor('c'), ...minor('r')]; if (mi.length) L.push(`<div class="tr w">คนกลุ่มอื่นในเมือง: ${mi.join(' · ')}</div>`);
    const tr = (v, up, dn) => Math.abs(v) < 0.0005 ? 'คงที่' : (v > 0 ? up : dn) + ' ' + (Math.abs(v) * 100).toFixed(1) + '%';
    L.push(`<div class="tr w">ดินอุดม ${dPct(x.soil)} (${tr(x.dSoil, 'ฟื้นปีละ', 'เสื่อมปีละ')})${x.care.soil.length ? ' ช่วยโดย ' + x.care.soil.map(esc).join(' · ') : ''} · ป่าเหลือ ${dPct(x.wood)} (${tr(x.dWood, 'งอกคืนปีละ', 'หมดปีละ')})${x.care.forest.length ? ' ช่วยโดย ' + x.care.forest.map(esc).join(' · ') : ''} · ${x.pl ? `<b style="color:#d0443c">โรคระบาดกำลังระบาด</b> (อีก ${x.pl.t} ปี)` : `โอกาสเกิดโรคระบาดปีนี้ ${(x.pr * 100).toFixed(1)}%`}</div>`);
    if (!on) L.push(`<p class="note">ตัวเลขเหล่านี้คิดจากปีที่แสดง เปิดไทม์ไลน์แล้วเลื่อนปี คนจะเกิด ตาย ย้ายถิ่น กลืนวัฒนธรรม ดินและป่าจะเปลี่ยน และโรคระบาดกับการลุกฮือจะเกิดขึ้นจริง</p>`);
    L.push(profileBox(profileCity(sel)));
    box.innerHTML = L.join('');
  };
  const rf = refreshForm; refreshForm = function () { rf(); fill(); };
  const rt = renderTradeCard; renderTradeCard = function () { rt(); if (mode === 'city') fill(); };
}
{ const rs = raidStateHTML; raidStateHTML = function (s) { const L = legitOf(s), o = dynState(s.id); if (!L) return rs(s);
  const dis = editable ? '' : ' disabled', cur = ELAND[s.land] ? s.land : '';
  return rs(s) + `<label class="ef"><span>รักษาดินและป่า</span><select data-f="sland"${dis}>${Object.entries(ELAND).map(([k, v]) => `<option value="${k}"${k === cur ? ' selected' : ''}>${v[0]}</option>`).join('')}</select></label><div class="tr w">${esc(ELAND[cur][1])}</div>`
    + `<div class="tr w"><b>ความชอบธรรมของผู้ปกครอง ${Math.round(L.L)}</b> จาก 100: ${L.parts.map(([w, v], i) => i === 0 ? `${esc(w)} ${v}` : `${esc(w)} ${v > 0 ? '+' : ''}${v}`).join(' · ')} · เสถียรภาพ ${L.stab >= 0 ? '+' : ''}${L.stab.toFixed(1)} เก็บภาษีได้ ×${L.tax.toFixed(2)}</div>`
    + (o ? `<div class="tr w">ความไม่สงบเฉลี่ย ${Math.round(o.u)} · ความปลอดภัย ${Math.round(o.sf)} · อ่านออกเขียนได้ ${Math.round(o.lit)}%${o.kn ? ` · ความรู้สะสม ${o.kn.toFixed(1)}` : ''}${o.rv ? ` · ลุกฮือ ${o.rv} ชุมชน` : ''}</div>` : ''); }; }
$('ecobody').addEventListener('change', e => { const el = e.target; if (!editable || el.dataset.f !== 'sland') return; const box0 = el.closest('[data-s]'), s = box0 && ECO.states.find(x => x.id === box0.dataset.s); if (!s || !ELAND[el.value]) return; if (!el.value) delete s.land; else s.land = el.value; ecoChanged(false); ecoRender(); });
{ const ld = ecoLoad; ecoLoad = function (b) { ld(b); const raw = new Map(((b && Array.isArray(b.states)) ? b.states : []).filter(x => x && typeof x.id === 'string').map(x => [x.id, x])); for (const s of ECO.states) { const r = raw.get(s.id); if (r && ELAND[r.land] && r.land) s.land = r.land; } }; }
{ const sc = stateChips; stateChips = function (s, cnt) { const L = legitOf(s); return sc(s, cnt) + (L ? `<span class="chip0" title="ความชอบธรรมของผู้ปกครอง">ชอบธรรม ${Math.round(L.L)}</span>` : ''); }; }
{ const g = ecoGdpHTML; ecoGdpHTML = function () { return g() + dynGdpHTML(); }; }
function dynGdpHTML() {
  if (!ECON) return ''; ecoIncome(ecoGdp()); if (!DYN.city.size) return '';
  let p = 0, b = 0, d = 0, pl = 0, fam = 0; const lv = [0, 0, 0, 0]; for (const x of DYN.city.values()) { p += x.people; b += x.birth * x.people; d += x.death * x.people; lv[dunLv(x.u)]++; if (x.pl) pl++; if (x.fam > 0.3) fam++; }
  const st = [...DYN.state.values()].sort((a, c) => (c.L || 0) - (a.L || 0));
  return `<h4>ชีวิตของชุมชน</h4><div class="tr w">เกิด ${perK(b / Math.max(1, p))} ตาย ${perK(d / Math.max(1, p))} ต่อพันคนต่อปี · ${DUN.map((x, i) => `${dunChip(i * 25 + 1)} ${lv[i]}`).join(' ')}${pl ? ` · โรคระบาด ${pl} ชุมชน` : ''}${fam ? ` · อดอยาก ${fam} ชุมชน` : ''}</div>`
    + st.map(o => `<div class="tr"><i class="sdot" style="background:${o.s.color}"></i><a href="#" data-sopen="${o.s.id}">${esc(o.s.name)}</a> <small>ชอบธรรม ${o.L != null ? Math.round(o.L) : '–'} · ไม่สงบ ${Math.round(o.u)} · ปลอดภัย ${Math.round(o.sf)} · อ่านออก ${Math.round(o.lit)}%${o.infl != null ? ` · เงินเฟ้อ ${(o.infl * 100).toFixed(1)}%` : ''}</small></div>`).join('')
    + `<h4>ค่าสถานะตามปี</h4>` + dynChart()
    + `<p class="note">คนเกิดและตายตามอายุขัย อาหาร โรคระบาด และความเชื่อ ย้ายจากที่แย่ไปที่ดีกว่าใกล้ ๆ และหนีการปล้น ความอดอยาก โรคระบาด และการลุกฮือ พาวัฒนธรรมและศาสนาไปด้วย วัฒนธรรมและศาสนาค่อย ๆ กลืนไปทางเพื่อนบ้านและทางผู้ปกครอง ความไม่สงบมาจากเสถียรภาพ เงินเฟ้อ ความเหลื่อมล้ำ ความอดอยาก โรคระบาด และชนกลุ่มน้อย เกินครึ่งเป็นจลาจล เกินสามในสี่เป็นการลุกฮือที่ไม่เสียภาษี ความชอบธรรมมาจากแบบการปกครอง ศาสนาและวัฒนธรรมของผู้ปกครองเทียบกับคนส่วนใหญ่ และเวลาที่ครองอำนาจ ภาษีส่วนกลางรั่วตามระยะทางจากเมืองหลวงหรือเมืองที่ตั้งหน่วยปกครอง สิ่งที่สะสมข้ามปีเกิดขึ้นเมื่อเปิดไทม์ไลน์เท่านั้น</p>`;
}

// ---- the stat map modes (12): each community's ground washed by its figure ----
const DSTAT = [
  ['health', 'สุขภาพ', 0, 100, 1, id => { const H = typeof HEALTH !== 'undefined' && HEALTH.get(id); return H ? H.score : null; }],
  ['life', 'อายุขัย', 20, 90, 1, id => { const x = dynCity(id); return x ? x.life : null; }],
  ['pros', 'ความรุ่งเรือง', 0, 100, 1, id => { const p = typeof PROSY !== 'undefined' && PROSY.city.get(id); return p ? p.score : null; }],
  ['grow', 'ประชากรเพิ่มลด', -20, 20, 1, id => { const x = dynCity(id); return x ? 1000 * (x.birth - x.death) + (x.mg || 0) : null; }],
  ['unrest', 'ความไม่สงบ', 0, 100, -1, id => { const x = dynCity(id); return x ? x.u : null; }],
  ['safe', 'ความปลอดภัย', 0, 100, 1, id => { const x = dynCity(id); return x ? x.sf : null; }],
  ['lit', 'การรู้หนังสือ', 0, 100, 1, id => { const x = dynCity(id); return x ? x.lit : null; }],
  ['legit', 'ความชอบธรรม', 0, 100, 1, id => { const s = govState(id), L = s ? legitOf(s) : null; return L ? L.L : null; }],
  ['infl', 'เงินเฟ้อ', -5, 15, -1, id => { const s = govState(id), m = s && dynC() && SIMC.money[s.id]; return m ? 100 * (m.infl || 0) : null; }],
  ['food', 'อาหารพอกิน', 0.4, 1.4, 1, id => { const x = dynCity(id); return x ? x.fr : null; }],
  ['plague', 'โรคระบาด', 0, 0.06, -1, id => { const x = dynCity(id); return x ? (x.pl ? 0.06 : x.pr) : null; }],
  ['minor', 'ชนกลุ่มน้อย', 0, 0.5, -1, id => { const x = dynCity(id); return x ? x.mn : null; }],
  ['leak', 'ภาษีรั่ว', 0, 0.3, -1, id => { const x = dynCity(id); return x ? x.leak : null; }],
  ['soil', 'ความอุดมของดิน', 0.4, 1, 1, id => { const x = dynCity(id); return x ? x.soil : null; }],
  ['wood', 'ป่าที่เหลือ', 0.15, 1, 1, id => { const x = dynCity(id); return x ? x.wood : null; }],
];
const dstatOf = v => DSTAT.find(x => 'x:' + x[0] === v) || null;
const dynRamp = t => { t = clamp(t, 0, 1); const a = [[208, 68, 60], [224, 168, 60], [214, 206, 90], [108, 192, 122], [60, 150, 200]], q = t * (a.length - 1), i = Math.min(a.length - 2, Math.floor(q)), f = q - i; return `rgb(${a[i].map((v, j) => Math.round(v + (a[i + 1][j] - v) * f)).join(',')})`; };
let dynOwnKey = '', dynOwn = null, dynCv = null, dynCvKey = '';
function dynOwnNow() {
  const E = ECON; if (!E) return null; if (dynOwnKey === E.ver && dynOwn) return dynOwn; dynOwnKey = E.ver; dynOwn = new Int16Array(N).fill(-1);
  const dist = new Int8Array(N).fill(99); let q = []; E.cities.forEach((c, k) => { if (c.h >= 0) { dynOwn[c.h] = k; dist[c.h] = 0; q.push(c.h); } });
  for (let r = 1; r <= 6 && q.length; r++) { const nx = []; for (const u of q) for (let j = 0; j < 6; j++) { const v = NB[u * 6 + j]; if (v < 0 || dist[v] <= r || isW(eff(v))) continue; dist[v] = r; dynOwn[v] = dynOwn[u]; nx.push(v); } q = nx; }
  return dynOwn;
}
function dynSheet(st) {
  const E = ECON, key = st[0] + '|' + E.ver + '|' + DYN.stamp; if (dynCv && key === dynCvKey) return dynCv; dynCvKey = key;
  if (!dynCv) { dynCv = document.createElement('canvas'); dynCv.width = Math.max(1, Math.ceil(G.w / (3 * SHK))); dynCv.height = Math.max(1, Math.ceil(G.h / (3 * SHK))); }
  const c = dynCv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, dynCv.width, dynCv.height); c.setTransform(1 / (3 * SHK), 0, 0, 1 / (3 * SHK), 0, 0);
  const own = dynOwnNow(), col = E.cities.map(cc => { const v = st[5](cc.id); if (v == null || !isFinite(v)) return null; const t = (v - st[2]) / (st[3] - st[2]); return dynRamp(st[4] > 0 ? t : 1 - t); });
  const by = new Map(); for (let i = 0; i < N; i++) { const k = own[i]; if (k < 0 || !col[k]) continue; (by.get(col[k]) || by.set(col[k], []).get(col[k])).push(i); }
  for (const [cl, hs] of by) { c.beginPath(); for (const i of hs) hexPath(c, i, 1.03); c.fillStyle = cl; c.fill(); }
  return dynCv;
}
{ const dg = drawOverGround; drawOverGround = function (c, w, h, live) { if (dg) dg(c, w, h, live); if (!live || !ECON) return; const st = dstatOf(BEL.view); if (!st || (mode === 'econ' && (ecoTab === 'adm' || ecoTab === 'cul' || ecoTab === 'rel'))) return; ecoIncome(ecoGdp()); const s = dynSheet(st); c.save(); c.globalAlpha = 0.5; c.drawImage(s, 0, 0, s.width * 3 * SHK, s.height * 3 * SHK); c.restore(); }; }
const dynLegend = st => `<div class="mmleg"><b>${esc(st[1])}</b><span class="mmramp" style="background:linear-gradient(90deg,${[0, 0.25, 0.5, 0.75, 1].map(t => dynRamp(st[4] > 0 ? t : 1 - t)).join(',')})"></span><small>${st[4] > 0 ? 'น้อย → มาก (ดี)' : 'น้อย (ดี) → มาก'}${st[6] ? ' · ' + esc(st[6]) : ''}</small></div>`;
