// ---------- the labour pool and the labour laws of workshops and fields (v0.34.0) ----------
// The owner (1 Dec 2026) asked for workshop policies with many measures to choose from, the dark ones among them (children's
// work, convicts' work), and for harvest standards; he took Claude's way of doing it:
// 1. the hands come from the people: a town's workshops and fields are worked by its grown, as a share against the map's mean,
//    so a town of children and old works less, and the map as a whole the same as before;
// 2. each law moves one lever of that pool (who works, how long, how safe, who owns the field), and its price comes through
//    the systems already there: health, deaths, children's deaths, literacy, unrest, leaving and coming;
// 3. most of the price comes later: children kept from school grow up unlettered, so a town's skill falls over the years of
//    a childhood (the stock D.lq, carried by the timeline), and the dead of long hours and of convict work are gone for good;
// 4. the age's share of machine work sets what unskilled hands are worth: long hours, children and convicts give half their
//    gain in a hand workshop and all of it under machines.
// The old order of work (EREG, 29g) is read from old maps and turned into these laws. The figures are Claude's, set against
// thirty years on both test maps (test t113): no law is better than the plain one in everything over thirty years, and the dark
// ones gain early and lose later.
const LAWG = {
  hours: { n: 'ชั่วโมงทำงาน', o: {
    one: { n: 'กะเดียว', d: 'ทำงานกลางวันกะเดียว ค่ากลาง' },
    two: { n: 'สองกะ', d: 'โรงงานเดินทั้งกลางวันและกลางคืน ได้ของมากขึ้น ต้องจ่ายค่าแรงกะดึก และคนทำงานกลางคืนสุขภาพแย่ลงเล็กน้อย', out: 0.12, cost: 0.06, hp: -1, well: -2 },
    long: { n: 'กะยาว', d: 'คนงานทำวันละสิบสี่ถึงสิบหกชั่วโมง ได้ของมากขึ้น คนล้า ป่วย และบาดเจ็บ', out: 0.25, hp: -4, die: 0.001, well: -10, un: 4, move: 1.3, prof: 0.12, poor: 0.04, job: -0.02 },
    non: { n: 'ทำงานไม่หยุด กะต่อกะ', dark: 1, d: 'เครื่องจักรไม่เคยหยุด คนงานกินนอนในโรงงาน ได้ของมากที่สุด คนตายและหนีมากที่สุด', out: 0.4, hp: -8, die: 0.003, well: -18, un: 10, move: 1.6, att: 0.85, prof: 0.18, poor: 0.06, job: -0.03 } } },
  kids: { n: 'แรงงานเด็ก', o: {
    no: { n: 'ห้ามใช้แรงงานเด็ก', d: 'เด็กไม่ทำงานในโรงงานและเหมือง' },
    app: { n: 'เด็กโตเป็นลูกมือช่าง', d: 'เด็กโตช่วยงานในโรงช่าง ได้มือเพิ่มเล็กน้อย เด็กเรียนน้อยลงบ้าง', kw: 0.15, lq: 0.2 },
    fac: { n: 'แรงงานเด็กในโรงงาน', dark: 1, d: 'เด็กทำงานเต็มวันในโรงงาน ได้ของมากขึ้นทันที เด็กไม่ได้เรียนและตายมากขึ้น คนรุ่นนั้นโตมาเป็นแรงงานไร้ฝีมือ', kw: 0.35, lq: 0.5, kd: 1.3, hp: -3, well: -8, un: 5 },
    mine: { n: 'เด็กลงเหมืองและปล่องไฟ', dark: 1, d: 'เด็กตัวเล็กมุดเข้าอุโมงค์เหมืองและปล่องไฟ ได้แร่ ถ่านหิน และเชื้อเพลิงมากขึ้น เด็กตายมาก', km: 0.5, lq: 0.4, kd: 1.6, hp: -6, well: -8, un: 8 } } },
  pris: { n: 'แรงงานนักโทษ', o: {
    none: { n: 'ไม่ใช้แรงงานนักโทษ', d: 'นักโทษอยู่ในคุก' },
    works: { n: 'นักโทษทำงานโยธา', d: 'นักโทษสร้างและซ่อมถนน ค่าขนทางบกถูกลงเล็กน้อย', pr: 0.005, haul: 0.95, well: -1 },
    lease: { n: 'ให้เช่านักโทษแก่เหมืองและโรงงาน', dark: 1, d: 'ผู้ประกอบการเช่านักโทษไปทำงานหนักโดยไม่จ่ายค่าแรง นักโทษตายมาก และแย่งงานคนจน', pr: 0.02, prw: 2, die: 0.0015, un: 4, job: 0.02, move: 1.15 },
    camp: { n: 'ค่ายแรงงาน', dark: 1, d: 'รัฐจับคนพเนจรและคนจนเข้าค่าย ใช้แรงงานแลกอาหาร ได้แรงงานมาก แต่ทุกคนกลัว รัฐที่ผู้ปกครองรวบอำนาจไว้คนเดียวกดความไม่สงบไว้ได้ครึ่งหนึ่ง', pr: 0.04, prw: 1.5, die: 0.005, well: -12, un: 8, unAuto: 0.5, att: 0.85, tour: -0.2, job: 0.03 } } },
  safe: { n: 'ความปลอดภัยและสวัสดิการ', o: {
    none: { n: 'ไม่มี', d: 'คนงานที่ป่วยหรือบาดเจ็บดูแลตัวเอง' },
    doc: { n: 'หมอประจำโรงงาน', d: 'หมอรักษาคนงานที่ป่วยและบาดเจ็บ หักลบผลของงานหนักต่อสุขภาพได้ครึ่งหนึ่ง', hp: 3, hcut: 0.5, cost: 0.03 },
    ins: { n: 'ประกันอุบัติเหตุและเงินชดเชย', d: 'คนงานที่บาดเจ็บและครอบครัวของคนที่ตายได้เงินชดเชย ความเป็นอยู่ดีขึ้น ดึงคนย้ายเข้า', well: 5, un: -3, att: 1.15, cost: 0.06, prof: -0.04 } } },
  form: { n: 'รูปแบบการผลิต', o: {
    fac: { n: 'โรงงาน', d: 'ช่างทำงานรวมกันในโรงงาน' },
    home: { n: 'งานช่างตามบ้าน', d: 'ผลผลิตน้อยลง มูลค่าสินค้าสูงขึ้น ความเป็นอยู่ดีขึ้น งานหนักได้ผลครึ่งเดียว' } } },
  harv: { n: 'แรงงานช่วงเก็บเกี่ยว', field: 1, o: {
    seas: { n: 'ตามฤดู', d: 'คนในไร่เก็บเกี่ยวกันเอง' },
    fam: { n: 'ทั้งครัวเรือนลงไร่', d: 'เด็กช่วยเก็บเกี่ยว แรงงานในไร่เพิ่ม เด็กเรียนน้อยลงเล็กน้อย', fk: 0.3, lq: 0.1 },
    levy: { n: 'เกณฑ์แรงงานเก็บเกี่ยว', d: 'รัฐเกณฑ์คนในเมืองไปช่วยเก็บเกี่ยว แรงงานในไร่เพิ่มมาก โรงงานขาดคน', fld: 1.2, well: -6, un: 3 } } },
  ten: { n: 'ระบบที่ดิน', field: 1, o: {
    own: { n: 'ชาวนาถือที่เอง', d: 'ชาวนาเป็นเจ้าของที่ที่ตัวเองทำ' },
    share: { n: 'เช่านาแบ่งผล', d: 'ชาวนาเช่าที่ของเจ้าที่ดินและแบ่งผลผลิตให้ ชาวนาจนลง ช่องว่างระหว่างคนรวยกับคนจนกว้างขึ้น', poor: 0.03, well: -4 },
    serf: { n: 'ไพร่ติดที่ดิน', dark: 1, d: 'ไพร่ทำงานในที่ของเจ้านายและย้ายถิ่นไม่ได้ ผลผลิตในไร่เพิ่มเล็กน้อย คนอยู่กับที่แม้ชีวิตแย่ ลูกไพร่ไม่ได้เรียน ลุกฮือเมื่ออดอยาก', fld: 1.1, lock: 0.3, lq: 0.3, well: -10, un: 4, unFam: 12, poor: 0.06 },
    slave: { n: 'ไร่ทาส', dark: 1, slave: 1, d: 'ทาสทำงานในไร่ใหญ่ของเจ้าของ ใช้ได้เมื่อกฎทาสของรัฐอนุญาต ทาสในไร่นับเป็นแรงงานสองเท่าของคนอิสระ', sw: 2 / 1.5, die: 0.002, un: 6 } } },
};
const LAWK = Object.keys(LAWG), LAW0 = Object.fromEntries(LAWK.map(k => [k, Object.keys(LAWG[k].o)[0]]));
const LAW_AUTO = new Set(['absmon', 'empire', 'junta', 'party', 'company']);   // forms of rule where one hand holds the power: fear keeps the camps quiet
// v0.34.0 (the owner's go-ahead of 2 Dec 2026): every law's numbers can be set for the map, one measure at a time, as the ages
// can (29zzi). LAWG0 keeps the defaults; ECO.laws holds the owner's changes (v: numbers, n: names); lawBuild lays them over.
const LAWG0 = JSON.parse(JSON.stringify(LAWG));
// [field, label, low, high, step, the value when the measure does not name it]
const LAWF = {
  out: ['ผลผลิตโรงงานเพิ่ม (0.25 คือร้อยละ 25)', 0, 2, 0.01, 0], cost: ['ค่าใช้จ่าย เป็นส่วนของมูลค่าสินค้าโรงงาน', 0, 0.5, 0.01, 0],
  hp: ['สุขภาพ (แต้ม)', -30, 30, 0.5, 0], die: ['ตายเพิ่มต่อคนต่อปี (0.001 คือหนึ่งต่อพัน)', 0, 0.05, 0.0005, 0],
  well: ['ความเป็นอยู่ (แต้ม)', -50, 50, 1, 0], un: ['ความไม่สงบ (แต้ม)', -30, 30, 0.5, 0], unAuto: ['ความไม่สงบในรัฐที่ผู้ปกครองรวบอำนาจ (เท่า)', 0, 2, 0.05, 1],
  unFam: ['ความไม่สงบเพิ่มเมื่ออดอยาก (แต้ม)', 0, 40, 1, 0], move: ['คนย้ายออก (เท่า)', 0.1, 3, 0.05, 1], att: ['แรงดึงดูดคนย้ายเข้า (เท่า)', 0.3, 2, 0.05, 1],
  tour: ['แรงดึงดูดนักท่องเที่ยว (บวกหรือลบ)', -1, 1, 0.05, 0], prof: ['ส่วนของกำไรที่เข้าคนรวยเพิ่ม', -0.3, 0.3, 0.01, 0], poor: ['ความจนเพิ่ม', 0, 0.3, 0.01, 0],
  job: ['คนว่างงานเพิ่ม (ส่วนของคนทำงาน)', -0.1, 0.1, 0.005, 0], kw: ['เด็กหนึ่งคนทำงานในโรงงานได้กี่ส่วนของผู้ใหญ่', 0, 1, 0.05, 0],
  km: ['แร่และเชื้อเพลิงเพิ่ม ต่อสัดส่วนเด็กเทียบผู้ใหญ่', 0, 2, 0.05, 0], lq: ['ส่วนของเด็กที่ไม่ได้เรียน', 0, 1, 0.05, 0], kd: ['เด็กตาย (เท่า)', 1, 4, 0.05, 1],
  pr: ['นักโทษ เป็นส่วนของประชากร', 0, 0.2, 0.005, 0], prw: ['นักโทษหนึ่งคนทำงานได้กี่เท่าของคนอิสระ', 0, 4, 0.1, 0], haul: ['ค่าขนทางบก (เท่า)', 0.5, 1.5, 0.01, 1],
  hcut: ['ส่วนของผลต่อสุขภาพจากชั่วโมงทำงานที่หักลบได้', 0, 1, 0.05, 0], fk: ['เด็กหนึ่งคนช่วยในไร่ได้กี่ส่วนของผู้ใหญ่', 0, 1, 0.05, 0],
  fld: ['แรงงานในไร่ (เท่า)', 0.5, 2, 0.05, 1], mk: ['ผลผลิตโรงงาน (เท่า)', 0.3, 1.5, 0.01, 1], lock: ['ไพร่ย้ายออกได้ (เท่าของปกติ)', 0, 1, 0.05, 1], sw: ['ทาสในไร่ (เท่าของที่กฎทาสนับ)', 0.5, 3, 0.05, 1],
};
const LAWGF = { hours: ['out', 'cost', 'hp', 'die', 'well', 'un', 'move', 'att', 'prof', 'poor', 'job'], kids: ['kw', 'km', 'lq', 'kd', 'hp', 'well', 'un'], pris: ['pr', 'prw', 'die', 'haul', 'well', 'un', 'unAuto', 'job', 'move', 'att', 'tour'],
  safe: ['hp', 'hcut', 'cost', 'well', 'un', 'att', 'prof'], harv: ['fk', 'fld', 'mk', 'lq', 'well', 'un'], ten: ['fld', 'lock', 'lq', 'poor', 'well', 'un', 'unFam', 'sw', 'die'] };
ECO.laws = { v: {}, n: {} };
function lawBuild() { const L = ECO.laws; for (const g of LAWK) for (const k of Object.keys(LAWG0[g].o)) { const v = L.v[g] && L.v[g][k] || {}, n = L.n[g] && L.n[g][k]; LAWG[g].o[k] = Object.assign({}, LAWG0[g].o[k], v, n ? { n } : {}); } }
const lawEdited = () => { let n = 0; const L = ECO.laws || {}; for (const g of Object.keys(L.v || {})) for (const k of Object.keys(L.v[g])) n += Object.keys(L.v[g][k]).length; for (const g of Object.keys(L.n || {})) n += Object.keys(L.n[g]).length; return n; };
ECO.lawc = {};
Object.assign(ETUNE, {
  labAgeOn: [1, 0, 1, 1, 'แรงงานมาจากผู้ใหญ่วัยทำงาน: 1 คือเมืองที่มีเด็กหรือคนแก่มากทำงานได้น้อยลง 0 คือนับประชากรทั้งเมืองแบบเดิม', 'นโยบายแรงงาน'],
  labSkill: [0.15, 0, 1, 0.05, 'ผู้ใหญ่ที่ไม่ได้เรียนตอนเด็ก ผลผลิตโรงงานลดเท่านี้เมื่อคนทั้งรุ่นไม่ได้เรียน', 'นโยบายแรงงาน'],
  labShare: [1, 0, 3, 0.05, 'ไร่กับโรงงานใช้คนกองเดียวกัน: ชุมชนที่ไร่ใช้คนมากกว่าชุมชนชนิดเดียวกันหนึ่งส่วน โรงงานได้คนน้อยลงเท่านี้ส่วน 0 คือปิด', 'นโยบายแรงงาน'],
  labLit: [0.6, 0, 1, 0.05, 'ผู้ใหญ่ที่ไม่ได้เรียนตอนเด็ก การอ่านออกที่เหนือขั้นต่ำลดเท่านี้เมื่อคนทั้งรุ่นไม่ได้เรียน', 'นโยบายแรงงาน'],
});
// a state's law, and a town's own where it sets one
const lawSt = s => { const o = {}, L = s && s.law || {}; for (const k of LAWK) o[k] = LAWG[k].o[L[k]] ? L[k] : LAW0[k]; return o; };
function lawOf(id, s) { const o = lawSt(s), c = ECO.lawc[id] || {}; for (const k of LAWK) if (LAWG[k].o[c[k]]) o[k] = c[k]; return o; }
const lawSlaveOk = s => !s || s.sys === 'anar' || (s.slave && s.slave !== 'abol');
// each town's share of children and of the grown, this year or as its peoples' lives make them
function lawAges(id) { try { const ka = kaOf(dynC(), id, null), S = kaSum(ka), T = S[0] + S[1] + S[2]; if (T > 0) return [S[0] / T, S[1] / T]; } catch (e) { } return [0.35, 0.52]; }
const lawQ = (id, q) => { const D = dynC(); return D ? (D.lq && D.lq[id]) || 0 : q; };   // the share of the grown kept from school as children: steady when no years run
// what the laws do to one town (c.lx), from its state's age and its own ages
function lawFx(c, a, k, abar) {
  const s = eraSt(c), L = lawOf(c.id, s), e = eraOf(s), m = 0.5 + 0.5 * Math.min(1, (e.ps || 0) / 0.8), hand = L.form === 'home' ? 0.5 : 1, on = HOOK.on('lawWork');
  const x = { L, out: 1, dig: 1, fld: 1, mk: 1, cost: 0, prof: 0, poor: 0, job: 0, move: 1, att: 1, tour: 0, haul: 1, kd: 1, sw: 1, lq: 0, hp: [], die: [], well: [], un: [], pr: 0, kw: 0, a, k, base: 1, Q: 0 };
  x.base = HOOK.on('labPool') && TU('labAgeOn') > 0 ? clamp(a / Math.max(0.1, abar), 0.6, 1.5) : 1;
  if (!on) { x.out = x.base; x.fld = x.base; return x; }
  const O = {}; for (const g of LAWK) O[g] = LAWG[g].o[L[g]];
  if (O.ten.slave && !lawSlaveOk(s)) O.ten = LAWG.ten.o.own;
  const H = O.hours, K = O.kids, P = O.pris, S = O.safe, V = O.harv, T = O.ten, ab = Math.max(0.1, abar);
  x.kw = (K.kw || 0) * m; x.pr = P.pr || 0;
  const pool = x.base + x.kw * k / ab + x.pr * (P.prw || 0) * m / ab;
  let lq = 1 - (1 - (K.lq || 0)) * (1 - (V.lq || 0)) * (1 - (T.lq || 0)); x.lq = lq; x.Q = lawQ(c.id, lq);
  x.out = pool * (1 + (H.out || 0) * m * hand) * (1 - TU('labSkill') * x.Q) * (V.mk || 1);
  x.dig = (1 + (K.km || 0) * k / ab) * (1 + x.pr * (P.prw || 0) / ab);
  x.fld = x.base * (1 + (V.fk || 0) * k / ab) * (V.fld || 1) * (T.fld || 1);
  x.shift = V.fld || 1;   // the levy moves grown town folk into the fields, which the workshops lose (lawShare); serfs were in the fields already
  for (const o of [H, K, P, S, V, T]) {
    x.cost += o.cost || 0; x.prof += o.prof || 0; x.poor += o.poor || 0; x.job += o.job || 0; x.move *= o.move || 1; x.move *= o.lock || 1; x.att *= o.att || 1; x.tour += o.tour || 0; x.haul *= o.haul || 1; x.kd *= o.kd || 1; x.sw *= o.sw || 1;
    const ua = o.unAuto != null && s && LAW_AUTO.has(s.gov) ? o.unAuto : 1;
    if (o.well) x.well.push([o.n, o.well]); if (o.un || o.unFam) x.un.push([o.n, (o.un || 0) * ua, (o.unFam || 0) * ua]); if (o.die) x.die.push([o.n, o.die]);
  }
  const hhp = (H.hp || 0) * (1 - clamp(S.hcut || 0, 0, 1)); if (hhp) x.hp.push([H.n, hhp]); if (K.hp) x.hp.push([K.n, K.hp]); if (S.hp) x.hp.push([S.n, S.hp]);
  return x;
}
// before the year: each town's hands
{ const sp = socPrep; socPrep = function (cities) {
  sp(cities);
  try {
    const ag = cities.map(c => lawAges(c.id)); let w = 0, t = 0; cities.forEach((c, k) => { const p = Math.max(0, c.people || c.pop || 0); w += p * ag[k][1]; t += p; }); const abar = t > 0 ? w / t : 0.52;
    cities.forEach((c, k) => {
      const x = lawFx(c, ag[k][1], ag[k][0], abar); c.lx = x;
      c.reg = x.L.form === 'home' ? 'home' : 'shift';
      c.work = (c.reg === 'home' ? TU('regHomeOut') : 1) * (1 + TU('labMake') * c.lab) * x.out;
      c.att = clamp(c.att + x.tour, 0, 1);
    });
  } catch (err) { console.error('labour', err); }
}; }
// v0.35.0 (the owner's go-ahead of 2 Dec 2026): the fields and the workshops draw on one pool of the grown. A town's kind already
// sets how much of its work is in the fields and how much in the workshops (a village farms, a city makes), so a town is set
// against the towns of its own kind: one whose fields hold more of its people than its kind's mean makes that much less in its
// workshops, and one whose fields hold fewer makes more. The harvest levy moves grown hands into the fields, so it
// draws on the workshops through this pool; serfdom does not, for its serfs farmed already and only work longer days for their lords,
// nor do the children who help with the harvest, for they are not the workshops' hands.
function lawShare(cities) {
  const fs = cities.map(c => { const h = c.harv, x = c.lx; if (!h || !(c.pop > 0)) return null; return clamp(h.L / c.pop, 0, 0.95); }), by = new Map();
  cities.forEach((c, k) => { if (fs[k] == null) return; const o = by.get(c.ki) || { s: 0, w: 0 }; o.s += fs[k] * c.pop; o.w += c.pop; by.set(c.ki, o); });
  cities.forEach((c, k) => {
    const x = c.lx; if (!x || fs[k] == null) return; const o = by.get(c.ki), m0 = o && o.w > 0 ? o.s / o.w : fs[k];
    const lev = Math.max(0, (x.shift || 1) - 1), m = clamp((1 - TU('labShare') * (fs[k] - m0)) * (1 - lev), 0.6, 1.4);   // the levy and the serfs' days take that share of the workshops' hands
    x.fs = fs[k] + (1 - fs[k]) * lev; x.fs0 = m0; x.share = m; c.work *= m;
  });
}
{ const ha = harvApply; harvApply = function (cities, prod, own, dist) { const r = ha(cities, prod, own, dist); if (HOOK.on('sharePool')) try { lawShare(cities); } catch (err) { console.error('labour share', err); } return r; }; }
// the children in the mines and the convicts dig more of what is dug
{ const ed = eraDig; eraDig = function (cities, prod) { ed(cities, prod); if (!HOOK.on('lawWork')) return; const byId = new Map(EGOODS.map(g => [g.id, g]));
  cities.forEach((c, k) => { const x = c.lx; if (!x || Math.abs(x.dig - 1) < 1e-6) return; for (const [id, v] of prod[k]) { const g = byId.get(id); if (g && (DIGCAT.has(g.cat) || g.cat === 'coal')) prod[k].set(id, v * x.dig); } }); }; }
// the children kept from school, carried by the years: the share of the grown who never learned moves toward the share of the
// children kept from it, over a childhood
{ const da = dynAdvance; dynAdvance = function (C, E) { const D = da(C, E); try {
  const D0 = C.dyn || {}; D.lq = {};
  for (const c of E.cities) { const q = c.lx ? c.lx.lq : 0, q0 = D0.lq && D0.lq[c.id] != null ? D0.lq[c.id] : 0, q1 = q0 + (q - q0) / Math.max(4, TU('popChildY')); if (q1 > 1e-4) D.lq[c.id] = simRound(q1); }
} catch (err) { console.error('labour years', err); } return D; }; }
// the children's deaths in the town's year of ages (29zzg)
{ const pc = popCtx; popCtx = function (id, k, D, ka) { const o = pc(id, k, D, ka); const c = ECON && ECON.cities[k]; o.km = c && c.lx && c.id === id ? c.lx.kd : 1; return o; }; }
// health
{ const ho = healthOf; healthOf = function (r, k) { const H = ho(r, k); try {
  const c = r.c, x = c && c.lx; if (!x || !x.hp.length || (typeof lockOf === 'function' && lockOf('health', c.id))) return H;
  const cap = typeof ceilOf === 'function' ? ceilOf('health', c.id) : null;
  for (const [t, v0] of x.hp) { const v = v0 > 0 && cap ? Math.max(0, Math.min(v0, cap.v - H.score)) : v0; if (Math.abs(v) < 0.05) continue; H.parts.push([tf('แรงงาน: @1', t), Math.round(v * 10) / 10]); H.score += v; }
  if (typeof hRedo === 'function') hRedo(H, c.id);
} catch (err) { console.error('labour health', err); } return H; }; }
// saving: the states' laws travel with the states; the towns' own here; old maps' order of work becomes the laws
{ const ld = ecoLoad; ecoLoad = function (b) {
  ld(b); b = b || {}; ECO.lawc = {};
  const raw = new Map((Array.isArray(b.states) ? b.states : []).filter(x => x && typeof x.id === 'string').map(x => [x.id, x]));
  const clean = (o, keep0) => { const L = {}; if (o && typeof o === 'object') for (const k of LAWK) if (typeof o[k] === 'string' && LAWG[k].o[o[k]] && (keep0 || o[k] !== LAW0[k])) L[k] = o[k]; return L; };   // a town keeps a first choice: it may opt out of its state's law
  const fromReg = r => r === 'home' ? { form: 'home' } : r === 'sweat' ? { hours: 'long' } : r === 'care' ? { hours: 'two', safe: 'ins' } : {};
  for (const s of ECO.states) { const r = raw.get(s.id) || {}; const L = Object.assign(fromReg(r.reg), clean(r.law)); if (Object.keys(L).length) s.law = L; else delete s.law; s.reg = ''; }
  for (const [id, v] of Object.entries(b.lawc || {}).slice(0, 4000)) { const L = clean(v, true); if (Object.keys(L).length) ECO.lawc[ecoStr(id, 120)] = L; }
  for (const [id, r] of Object.entries(ECO.regime || {})) { const L = Object.assign(fromReg(r), ECO.lawc[id] || {}); if (Object.keys(L).length) ECO.lawc[id] = L; }
  ECO.regime = {};
}; }
{ const sr = ecoSerial; ecoSerial = function () { const o = sr(); if (Object.keys(ECO.lawc).length) o.lawc = JSON.parse(JSON.stringify(ECO.lawc)); return o; }; }
// the forms
const lawOpt = (g, cur, first) => (first != null ? `<option value="">${esc(first)}</option>` : '') + Object.entries(LAWG[g].o).map(([k, o]) => `<option value="${k}"${k === cur ? ' selected' : ''}>${esc(o.n)}</option>`).join('');
function lawStateHTML(s, dis) {
  const L = lawSt(s); let h = `<h5>นโยบายแรงงาน</h5><div class="tr w">รัฐตั้งทุกหมวด เมืองตั้งทับได้ทีละหมวดในการ์ดเมือง</div>`;
  for (const g of LAWK) {
    const o = LAWG[g].o[L[g]];
    h += ecoIn(LAWG[g].n, `<select data-f="law:${g}"${dis}>${lawOpt(g, L[g])}</select>`) + `<div class="tr w${o.dark ? ' lawdark' : ''}">${esc(o.d)}${g === 'ten' && o.slave && !lawSlaveOk(s) ? ' ' + esc('รัฐนี้เลิกทาสแล้ว ไร่ทาสจึงยังไม่มีผล') : ''}</div>`;
  }
  return `<div class="ssec lawsec">${h}</div>`;
}
const lawPc = v => Math.round(v * 1000) / 10;
function lawCityHTML(c, dis) {
  const s = eraSt(c), base = lawSt(s), own = ECO.lawc[c.id] || {}, x = c.lx; let h = '';
  for (const g of LAWK) h += `<div class="optrow"><span class="lbl">${esc(LAWG[g].n)}</span><select data-sf="law:${g}"${dis}>${lawOpt(g, own[g] || '', tf('ตามรัฐ (@1)', LAWG[g].o[base[g]].n))}</select></div>`;
  if (x) {
    const t = [];
    if (Math.abs(x.base - 1) >= 0.01) t.push(tf('ผู้ใหญ่วัยทำงานร้อยละ @1 ของคนในเมือง ทำงานได้ @2 เท่าของเมืองทั่วไปในแผนที่', Math.round(100 * x.a), x.base.toFixed(2)));
    if (x.kw > 0) t.push(tf('เด็กซึ่งเป็นร้อยละ @1 ของคนในเมืองทำงานในโรงงาน คนหนึ่งทำงานได้ราวร้อยละ @2 ของผู้ใหญ่', Math.round(100 * x.k), Math.round(100 * x.kw)));
    if (x.L.kids === 'mine') t.push(tf('เด็กลงเหมือง แร่และเชื้อเพลิงที่ขุดได้เพิ่มร้อยละ @1', Math.round(100 * (x.dig - 1))));
    if (x.pr > 0) t.push(tf('นักโทษราว @1 คน', socN(x.pr * (c.people || 0))));
    if (x.Q >= 0.005) t.push(tf('ผู้ใหญ่ราวร้อยละ @1 ไม่ได้เรียนตอนเด็ก การอ่านออกและฝีมือช่างลดลง', Math.round(100 * x.Q)));
    else if (x.lq > 0) t.push(tf('เด็กร้อยละ @1 ไม่ได้เรียน ผลจะเห็นเมื่อคนรุ่นนี้โตขึ้น', Math.round(100 * x.lq)));
    const die = x.die.reduce((a, p) => a + p[1], 0); if (die > 0) t.push(tf('ตายเพิ่มปีละ @1 ต่อพันคน', (die * 1000).toFixed(1)));
    if (x.kd > 1.001) t.push(tf('เด็กตายเพิ่ม @1 เท่า', x.kd.toFixed(1)));
    if (Math.abs(x.out - 1) >= 0.01) t.push(tf('ผลผลิตโรงงาน ×@1', x.out.toFixed(2)));
    if (Math.abs(x.fld - 1) >= 0.01) t.push(tf('แรงงานในไร่ ×@1', x.fld.toFixed(2)));
    if (x.share != null && Math.abs(x.share - 1) >= 0.01) t.push(tf('ไร่ใช้คนร้อยละ @1 ของชุมชน ชุมชนชนิดเดียวกันใช้ร้อยละ @2 โรงงานจึงได้คน ×@3', Math.round(100 * x.fs), Math.round(100 * x.fs0), x.share.toFixed(2)));
    if (t.length) h += `<div class="tr w">${t.map(esc).join(' · ')}</div>`;
  }
  return `<details class="efold lawfold" data-fold="lawc"><summary>${ico('hammer')}นโยบายแรงงานของเมือง</summary>${h}</details>`;
}
function lawSet(L, g, v, keep0) { if (!LAWG[g]) return false; if (LAWG[g].o[v] && (keep0 || v !== LAW0[g])) L[g] = v; else delete L[g]; return true; }
$('ecobody').addEventListener('change', e => {
  const el = e.target, f = el && el.dataset ? el.dataset.f || '' : ''; if (!editable || !f.startsWith('law:')) return;
  const box = el.closest('[data-s]'), s = box ? ECO.states.find(x => x.id === box.dataset.s) : null; if (!s) return;
  const L = s.law || {}; if (!lawSet(L, f.slice(4), el.value)) return; if (Object.keys(L).length) s.law = L; else delete s.law;
  ecoChanged(false); ecoRender();
});
$('tradebody').addEventListener('change', e => {
  const el = e.target, f = el && el.dataset ? el.dataset.sf || '' : ''; if (!editable || !f.startsWith('law:') || !tsel) return;
  const L = ECO.lawc[tsel] || {}; if (!lawSet(L, f.slice(4), el.value, true)) return; if (Object.keys(L).length) ECO.lawc[tsel] = L; else delete ECO.lawc[tsel];
  ecoChanged(false); renderTradeCard();
});
// the table of the laws' numbers, in the states tab under the ages' table: one measure at a time
let LAW_SEL = 'hours:long';
const lawV0 = (g, k, f) => { const o = LAWG0[g].o[k]; return o[f] != null ? o[f] : LAWF[f][4]; };
function lawTableHTML() {
  const dis = editable ? '' : ' disabled', L = ECO.laws, [g, k] = LAW_SEL.split(':'), o = LAWG[g].o[k], ed = (g, k) => Object.keys(L.v[g] && L.v[g][k] || {}).length + (L.n[g] && L.n[g][k] ? 1 : 0);
  const pick = `<select data-lawsel aria-label="มาตรการที่จะแก้">${LAWK.filter(x => LAWGF[x]).map(x => `<optgroup label="${esc(LAWG[x].n)}">${Object.keys(LAWG[x].o).map(y => `<option value="${x}:${y}"${x === g && y === k ? ' selected' : ''}>${esc(LAWG[x].o[y].n)}${ed(x, y) ? ' *' : ''}</option>`).join('')}</optgroup>`).join('')}</select>`;
  const rows = LAWGF[g].map(f => { const [lab, lo, hi, st, d0] = LAWF[f], v = o[f] != null ? o[f] : d0, ch = L.v[g] && L.v[g][k] && L.v[g][k][f] != null; return `<label class="ef"><span>${esc(lab)}${ch ? esc(tf(' (ค่าตั้งต้น @1)', lawV0(g, k, f))) : ''}</span><input type="number" style="width:6em${ch ? ';font-weight:700' : ''}" data-lawf="${g}:${k}:${f}" min="${lo}" max="${hi}" step="${st}" value="${v}"${dis}></label>`; }).join('');
  const body = `<p class="note">เลือกมาตรการแล้วแก้ตัวเลขของมาตรการนั้นสำหรับแผนที่นี้ ผลที่เกี่ยวกับงานหนัก แรงงานเด็ก และนักโทษได้เต็มเมื่อยุคใช้เครื่องจักร และได้ครึ่งเดียวในโรงช่าง มาตรการที่แก้แล้วมีเครื่องหมาย *</p>`
    + ecoIn('มาตรการ', pick) + ecoIn('ชื่อ', `<input type="text" data-lawn="${g}:${k}" maxlength="40" value="${esc(o.n)}"${dis}>`) + `<div class="tr w">${esc(o.d)}</div>` + rows
    + `<div class="btns"><button type="button" class="btn" data-lawreset${lawEdited() ? '' : ' disabled'}${dis}>กลับค่าตั้งต้นของทุกมาตรการ</button></div>`;
  return efold('laws', 'นโยบายแรงงานของแผนที่นี้', lawEdited() ? tf('แก้แล้ว @1 ค่า', lawEdited()) : 'ค่าตั้งต้น', body, false);
}
{ const es = ecoStatesHTML; ecoStatesHTML = function () { return lawTableHTML() + es(); }; }   // above the states, after the ages' table (29zzi)
$('ecobody').addEventListener('change', e => {
  const el = e.target; if (!el || !el.dataset) return;
  if (el.dataset.lawsel != null) { const [g, k] = el.value.split(':'); if (LAWG[g] && LAWG[g].o[k]) { LAW_SEL = el.value; ecoRender(); } return; }
  if (!editable || (el.dataset.lawf == null && el.dataset.lawn == null)) return;
  const L = ECO.laws;
  if (el.dataset.lawn != null) { const [g, k] = el.dataset.lawn.split(':'), z = LAWG0[g] && LAWG0[g].o[k]; if (!z) return; const v = el.value.trim().slice(0, 40), m = L.n[g] || (L.n[g] = {}); if (!v || v === z.n) delete m[k]; else m[k] = v; if (!Object.keys(m).length) delete L.n[g]; }
  else { const [g, k, f] = el.dataset.lawf.split(':'), F = LAWF[f], v = parseFloat(el.value); if (!F || !LAWG0[g] || !LAWG0[g].o[k] || !isFinite(v)) return;
    const w = clamp(v, F[1], F[2]), G = L.v[g] || (L.v[g] = {}), o = G[k] || (G[k] = {}); if (Math.abs(w - lawV0(g, k, f)) < 1e-9) delete o[f]; else o[f] = w; if (!Object.keys(o).length) delete G[k]; if (!Object.keys(G).length) delete L.v[g]; }
  lawBuild(); ecoChanged(false); ecoRender();
});
$('ecobody').addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-lawreset]'); if (!b || !editable) return; ECO.laws = { v: {}, n: {} }; lawBuild(); ecoChanged(false); ecoRender(); });
{ const sr = ecoSerial; ecoSerial = function () { const o = sr(); if (lawEdited()) o.laws = JSON.parse(JSON.stringify(ECO.laws)); return o; }; }
{ const ld = ecoLoad; ecoLoad = function (b) {
  const L = { v: {}, n: {} }, r = b && b.laws && typeof b.laws === 'object' ? b.laws : {};
  for (const g of LAWK) for (const k of Object.keys(LAWG0[g].o)) {
    const n = r.n && r.n[g] && typeof r.n[g][k] === 'string' ? r.n[g][k].trim().slice(0, 40) : ''; if (n && n !== LAWG0[g].o[k].n) (L.n[g] = L.n[g] || {})[k] = n;
    const v = r.v && r.v[g] && r.v[g][k]; if (v && typeof v === 'object') for (const f of LAWGF[g] || []) if (typeof v[f] === 'number' && isFinite(v[f])) { const F = LAWF[f], w = clamp(v[f], F[1], F[2]); if (Math.abs(w - lawV0(g, k, f)) > 1e-9) { const G = L.v[g] = L.v[g] || {}; (G[k] = G[k] || {})[f] = w; } }
  }
  ECO.laws = L; lawBuild(); ld(b); }; }
