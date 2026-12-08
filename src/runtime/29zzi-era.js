// ---------- the age of a state's learning, and the power its works run on (v0.33.0) ----------
// The owner, 1 Dec 2026: each state is set to an age, four before the industrial revolution and two after, and to the main
// power its workshops burn. The ages are the owner's names. Every number is Claude's and relative to the middle age, which
// changes nothing, so a map whose states were never set runs as it did.
//   ind   what a worker makes in the workshops          yld   what the fields give
//   (v0.33.0, tried on four test worlds: at 1 load of coal for each load made, no state could dig or buy enough, and its
//   machines stood at a tenth; at 0.3, and mines three times as deep, a state with coal in its hills runs them at four tenths)
//   en    power a workshop needs for each load made    hl, hw, hr  what carriage costs over land, afloat and by rail
//         (v0.33.0, the logistics audit: the industrial age made steam and rail cheap and left the carts much as they were;
//         hr 0 is an age without railways, whose rails are priced as a royal road)
//   lit   reading, points added                         med   health, points added (medicine, then clean water)
//   birth births, beside what longer lives already do   fuel  fuel a head burns for its heat (left at 1: the machines burn as power)
//   ps    the share of the age's gain in the workshops that is machines, and waits on the power; the rest is skill and order
//   hc    the share of heating and forge fuel bought as coal when wood and coal cost the same; price moves it (fuelShare)
//   want  what a head asks of the goods of comfort   dig   what the mines and wells bring up (and twice that of the state's own power after the revolution)
const ERA0 = [
  { k: 'med', hc: 0.04, ps: 0, dig: 1, n: 'ยุคกลาง', ind: 1, yld: 1, en: 0, hl: 1, hw: 1, hr: 0, lit: 0, med: 0, birth: 1, fuel: 1, want: 1, def: 'wood', d: 'งานฝีมือในโรงช่าง แรงคนกับแรงสัตว์ ไร่นาแบบสามแปลง' },
  { k: 'ren', hc: 0.05, ps: 0, dig: 1.03, n: 'ยุคฟื้นฟูศิลปะวิทยา', ind: 1.15, yld: 1.05, en: 0, hl: 0.95, hw: 0.85, hr: 0, lit: 8, med: 1, birth: 1, fuel: 1, want: 1.05, def: 'wood', d: 'สมาคมช่าง แท่นพิมพ์ บัญชีคู่ และโรงเรียนในเมือง' },
  { k: 'exp', hc: 0.06, ps: 0, dig: 1.08, n: 'ยุคสำรวจ', ind: 1.3, yld: 1.1, en: 0, hl: 0.9, hw: 0.7, hr: 0, lit: 12, med: 0, birth: 1, fuel: 1, want: 1.1, def: 'wood', d: 'เรือใบเดินสมุทร พืชใหม่จากแดนไกล และโรคใหม่ที่มาตามเรือ' },
  { k: 'enl', hc: 0.12, ps: 0.4, dig: 1.2, n: 'ยุคเรืองปัญญา', ind: 1.6, yld: 1.3, en: 0.1, hl: 0.8, hw: 0.65, hr: 0, lit: 20, med: 4, birth: 1, fuel: 1, want: 1.2, def: 'flow', d: 'โรงงานริมน้ำ การปลูกพืชหมุนเวียน ถนนดี และเครื่องจักรไอน้ำรุ่นแรก' },
  { k: 'ind', hc: 0.3, ps: 0.8, dig: 3, n: 'ยุคปฏิรูปอุตสาหกรรม', ind: 3, yld: 1.5, en: 0.3, hl: 0.75, hw: 0.4, hr: 1, lit: 25, med: 6, birth: 0.97, fuel: 1, want: 1.6, def: 'coal', post: 1, d: 'โรงงานเครื่องจักร ทางรถไฟ เรือกลไฟ และเมืองที่โตเร็วกว่าน้ำสะอาด' },
  { k: 'mod', hc: 0.2, ps: 0.9, dig: 3, n: 'ยุคสมัยใหม่', ind: 5, yld: 2.2, en: 0.35, hl: 0.5, hw: 0.3, hr: 0.7, lit: 40, med: 16, birth: 0.8, fuel: 1, want: 2.2, def: 'mix', post: 1, d: 'ไฟฟ้า ปุ๋ยเคมี ยาฆ่าเชื้อ และพลังงานจากหลายแหล่ง' }
];
// the ages in force on this map: the ages above with what the owner changed of them (ECO.eras, eraBuild below)
let ERAS = ERA0.map(e => ({ ...e }));
const ERA_GRP = [['ก่อนปฏิวัติอุตสาหกรรม', 0, 4], ['หลังปฏิวัติอุตสาหกรรม', 4, 6]];
const ERAK = Object.fromEntries(ERAS.map((e, i) => [e.k, i]));
// the power: what a load made burns, by class of goods, and how much water and wind stand in. On a map of our own world the
// class that is mana is crude oil, so oil burns from it there and mana is not offered; a fantasy map has no oil of its own, and
// its owner makes a class for it if the world has one.
const ENERGY = {
  wood: { n: 'ไม้และถ่าน', from: 0, cats: { fuel: 1.5 }, ind: 1, d: 'เผาฟืนและถ่านไม้ หาได้ทุกที่แต่กินป่าและหนักต่อแรงที่ได้' },
  flow: { n: 'กังหันน้ำและกังหันลม', from: 0, flow: 1, ind: 1, flowInd: 0.1, d: 'ไม่ต้องซื้อเชื้อเพลิง แต่แรงขึ้นกับที่ตั้ง เมืองริมแม่น้ำได้เต็ม ริมทะเลได้ลม เมืองบนที่แห้งได้น้อย' },
  coal: { n: 'ถ่านหิน', from: 3, cats: { coal: 1 }, ind: 1.1, d: 'แรงกว่าไม้ต่อน้ำหนัก ต้องขุดและขนมาก' },
  oil: { n: 'น้ำมัน', from: 4, cats: { mana: 0.7 }, ind: 1.2, real: 1, d: 'แรงสูงและขนง่าย ต้องมีบ่อหรือซื้อจากรัฐที่มี' },
  mana: { n: 'มานา', from: 0, cats: { mana: 0.5 }, ind: 1.1, en0: 0.1, magic: 1, d: 'ศิลาเวทเป็นแรงขับ ใช้น้อยแต่แพงและหายาก ใช้ได้ทุกยุค' },
  mix: { n: 'หลายแหล่งผสมกัน', from: 5, cats: BLANK ? { coal: 0.45, mana: 0.2 } : { coal: 0.5, fuel: 0.1, mana: 0.05 }, flow: 0.25, ind: 1.25, flowInd: 0.05, d: 'ถ่านหิน น้ำมัน น้ำ และลมรวมกัน ขาดอย่างหนึ่งไม่ล้มทั้งระบบ' }
};
const FLOW_AT = [0.35, 1, 0.75];                     // dry ground (wind only), a river or lake, the sea
const eraIx = s => s && ERAK[s.era] != null ? ERAK[s.era] : 0;
function eraOf(s) { return ERAS[eraIx(s)]; }
// v0.33.0 (the owner, 1 Dec 2026): a class of goods the owner made can be a power of its own. Its works buy that class and no
// other: a state on it with none at home must buy it in.
const ucEn = k => typeof k === 'string' && k[0] === 'u' ? ECO.ucats.find(u => u.id === k && u.en && ECAT[u.id]) : null;
function energyDef(k) {
  if (ENERGY[k]) return ENERGY[k]; const u = ucEn(k); if (!u) return null;
  return { n: ECAT[u.id].name, from: ERAK[u.ef] || 0, cats: { [u.id]: u.ep }, ind: 1.15, en0: 0.1, own: 1, d: tf('พลังงานที่สร้างเองจากประเภท “@1” ใช้ @2 หน่วยต่อของที่เครื่องจักรทำได้หนึ่งหน่วย ใช้ของประเภทอื่นแทนไม่ได้', ECAT[u.id].name, u.ep) };
}
const energyOk = (k, i) => { const g = energyDef(k); return !!g && g.from <= i && !(g.magic && BLANK) && !(g.real && !BLANK); };
function energyKey(s) { const i = eraIx(s), k = s && s.ern; return energyOk(k, i) ? k : ERAS[i].def; }
const eraSt = c => c.sto !== undefined ? c.sto : (c.st && ECO.states.find(s => s.id === c.st)) || null;
const eraC = c => eraOf(eraSt(c));
// what the age and the power do to a town's workshops: hands, and power burnt for each load
function eraInd(c) { const s = eraSt(c), e = eraOf(s), g = energyDef(energyKey(s)); return e.ind * g.ind * (1 + (g.flowInd || 0) * FLOW_AT[c.port || 0]); }
// The machines are what the power drives: a town without it still makes what its hands and its order make, and only the
// machines' share of the gain (Ih is the rest) waits on the power. A power of its own (mana, a class the owner made) wants a
// little even in an age that burns none.
const eraHand = (I, ps) => Math.pow(I, 1 - ps);
const eraPs = (e, g) => Math.max(e.ps, g.en0 ? 0.3 : 0);
function eraWorkNeed(c, p, nk) {
  const s = eraSt(c), e = eraOf(s), g = energyDef(energyKey(s)), en = Math.max(e.en, g.en0 || 0), I = eraInd(c), ps = eraPs(e, g); c.eNeed = 0; if (!(en > 0) || !g.cats || !(I > 1) || !(ps > 0)) return;
  let t = 0; for (const m in p) t += p[m]; t *= en * (1 - eraHand(I, ps) / I); c.eNeed = t;
  for (const [cat, w] of Object.entries(g.cats)) nk[cat] += t * w;
}
function eraWorkFill(c, nk, gk) {
  const s = eraSt(c), e = eraOf(s), g = energyDef(energyKey(s)), I = eraInd(c), ps = eraPs(e, g); c.eFill = 1; if (!(I > 1) || !(ps > 0)) return 1;
  let f = 0, q = 0; for (const [cat, x] of Object.entries(g.cats || {})) { const h = cat === 'coal' ? (c.hCoal || 0) + (c.wCoal || 0) : 0, n = nk[cat] - h; f += x * (n > 1e-9 ? clamp((gk[cat] - h) / n, 0, 1) : 1); q += x; }   // the hearths and forges have the coal first
  if (g.flow) { f += g.flow * FLOW_AT[c.port || 0]; q += g.flow; }
  c.eFill = q ? f / q : 1; const Ih = eraHand(I, ps);
  return (Ih + (I - Ih) * c.eFill) / I;
}
// what the ground gives up: a later age digs deeper, and after the revolution digs twice as hard for its own power
const DIGCAT = new Set(['ore', 'stone', 'fuel', 'coal', 'rare', 'mana']);
const ENGOODS = { wood: g => g.id === 'charcoal', coal: g => g.id === 'coal', oil: g => g.cat === 'mana', mana: g => g.cat === 'mana' };
ENGOODS.mix = g => ENGOODS.coal(g) || ENGOODS.oil(g);
// and the fields and herds give more (v0.33.0: the land plan of 29e works only where a town needs whole hexes of fields, which
// a town of a few thousand on a map of 30 to 60 km hexes never does, so the age's yield is laid on the ground's own goods too:
// grain in full, meat, milk and beasts by half)
const FARMCAT = { grain: 1, protein: 0.5, livestock: 0.5 };
function eraDig(cities, prod) {
  const byId = new Map(EGOODS.map(g => [g.id, g])), dig = HOOK.on('eraDig'), yld = HOOK.on('eraYield');
  cities.forEach((c, k) => {
    const s = eraSt(c), e = eraOf(s); if (e.dig === 1 && e.yld === 1) return; const ek = energyKey(s), own = ENGOODS[ek] || (g => g.cat === ek);
    for (const [id, v] of prod[k]) { const g = byId.get(id); if (!g) continue;
      if (dig && (DIGCAT.has(g.cat) || ucEn(g.cat))) prod[k].set(id, v * e.dig * (e.post && own(g) ? 2 : 1));
      else if (yld && FARMCAT[g.cat]) prod[k].set(id, v * (1 + (e.yld - 1) * FARMCAT[g.cat])); }
  });
}
// the goods of comfort a later age asks more of; what keeps people well or teaches them is reckoned against need, and is left
const ERA_WANT = new Set(['tools', 'tech', 'drink', 'furniture', 'build', 'textile', 'pottery', 'jewelry', 'perfume', 'clothing', 'leather', 'sugar', 'carpet', 'oil']);
// the heating: part of it burns coal, which the hearths have before the works do, and a town's coal to spare beyond all it
// needs warms it as well as wood does (29zzf)
// Wood and coal stand in for each other by price (v0.33.0, Claude's fix for the coal towns cut off by coal's own class): a town
// splits the fuel of its hearths and of its forges and kilns between the two by what each cost it last year, from a base the
// age sets (hc), with an elasticity of two; the machines' power is apart, and burns only what the state chose.
const FUEL_EL = 2, FUEL_SPLIT = [0.01, 0.85];
let fuelPx = { ver: -1, at: new Map(), used: new Map() };
function fuelShare(c) {
  const E = ECON, hc = eraC(c).hc; if (!ECAT.coal) return 0;
  if (fuelPx.ver !== (E ? E.ver : -2)) { fuelPx = { ver: E ? E.ver : -2, at: new Map(), used: new Map() }; if (E && E.P1) E.cities.forEach((o, k) => fuelPx.at.set(o.id, [E.P1[k].fuel, E.P1[k].coal])); }
  if (fuelPx.used.has(c.id)) return fuelPx.used.get(c.id);
  const px = fuelPx.at.get(c.id), pf = px && px[0] > 0 ? px[0] : ECAT.fuel.v, pc = px && px[1] > 0 ? px[1] : ECAT.coal.v, r = Math.pow(pf / pc, FUEL_EL);
  const s = fuelSettle(c.id, clamp(hc * r / (1 - hc + hc * r), FUEL_SPLIT[0], FUEL_SPLIT[1])); fuelPx.used.set(c.id, s); return s;
}
// v0.48.0: a split that swings is held still. Coal dear, the town burns wood; wood dear the next year, it burns coal: a cobweb
// that never ends with an elasticity of two (the audit of 7 Dec 2026: with nothing changed, one community of the 180 on the
// scaled test map went back and forth between a health of 33 and of 57, a life of 37 years and of 56, from one working to the
// next). A town whose split went one way and then came back the other keeps the middle of the two, and the prices settle under
// it. It follows again only when the prices ask for a split outside the two it swung between, by a hundredth, the same way on
// two workings running: a change from outside (a mine opened, a road, a new age). A split that only moves one way is never held.
// The split is asked once a working for each town, and every pass of that working gets the same.
const FUELMEM = new Map();                         // town → { s: the split used, raw: what the prices asked, d, hold, lo, hi, hw }
function fuelSettle(id, raw) {
  const o = FUELMEM.get(id); if (!o) { FUELMEM.set(id, { s: raw, raw, d: 0, hold: 0 }); return raw; }
  const d = Math.abs(raw - o.raw) > 1e-4 ? raw - o.raw : 0;
  if (o.hold && !HOOK.on('fuelHold')) { o.hold = 0; o.d = 0; }
  if (o.hold) { const way = raw > o.hi + 0.01 ? 1 : raw < o.lo - 0.01 ? -1 : 0; if (way && way === o.hw) { o.hold = 0; o.hw = 0; o.d = 0; } else o.hw = way; }
  else if (HOOK.on('fuelHold') && d * o.d < 0) { o.hold = 1; o.hw = 0; o.lo = Math.min(raw, o.raw); o.hi = Math.max(raw, o.raw); o.s = (raw + o.raw) / 2; }
  if (!o.hold) { if (Math.abs(raw - o.s) > 0.01 && typeof SETTLE !== 'undefined') SETTLE.moved++; o.s = raw; o.d = d; }
  o.raw = raw; return o.s;
}
function eraHeat(c, m) { const sh = fuelShare(c), h = m.fuel * sh; m.fuel -= h; m.coal = (m.coal || 0) + h; c.hCoal = h; c.heatF = m.fuel; c.cShare = sh; }
// the forges and kilns: the same share of the fuel their recipes take is bought as coal
function eraWorkFuel(c, p, nk) {
  let f = 0; for (const m in p) { const q = EWORK[m] && EWORK[m].in && EWORK[m].in.fuel; if (q > 0) f += p[m] * q; }
  const x = f * (c.cShare || 0); nk.fuel = Math.max(0, nk.fuel - x); nk.coal = (nk.coal || 0) + x; c.wCoal = x;
}
// what of the town's coal is left for the machines once the hearths and the forges have theirs, and how far the fuel of the
// two together goes for the forges and kilns
function coalForPower(c, nk, gk) { return Math.max(0, (gk.coal || 0) - (c.hCoal || 0) - (c.wCoal || 0)); }
function fuelFamilyFill(c, nk, gk) {
  const pw = Math.max(0, (nk.coal || 0) - (c.hCoal || 0) - (c.wCoal || 0)), used = Math.min(pw, coalForPower(c, nk, gk));
  const n = (nk.fuel || 0) + (nk.coal || 0) - pw; return n > 1e-9 ? clamp(((gk.fuel || 0) + (gk.coal || 0) - used) / n, 0, 1) : 1;
}
function eraWarmth(c, k) {
  const E = ECON, f = E && E.MK && E.MK[k] && E.MK[k].fuel, q = E && E.MK && E.MK[k] && E.MK[k].coal; if (!f) return null;
  const av = b => b ? Math.max(0, b[0] - b[3] + b[2]) : 0, h = c.hCoal || 0, cq = av(q), cw = q ? Math.min(cq, h) + Math.max(0, cq - q[1]) : 0;   // the hearths' share first, and what is over when the works have theirs
  return { have: av(f) + cw, need: f[1] + h };
}
function eraWant(c, m) { const w = eraC(c).want; if (w !== 1) for (const cat in m) if (ERA_WANT.has(cat)) m[cat] *= w; }
// what an age does to each kind of way: land, afloat, by rail (an age without railways: as a royal road), a quay half and half
function eraModes(e) { const hr = e.hr > 0 ? e.hr : (0.6 * HAULM.road) / (RAIL_STEP * HAULM.rail); return { l: e.hl, w: e.hw, r: hr, q: (e.hl + e.hw) / 2 }; }
const eraNoRail = c => !(eraC(c).hr > 0);
// ---------- the state card ----------
function eraFxLine(e) {
  const o = [], x = v => Math.round(v * 100) / 100;
  if (e.ind !== 1) o.push(tf('ผลิตในโรงงานต่อคน ×@1', x(e.ind))); if (e.yld !== 1) o.push(tf('ผลผลิตไร่นา ×@1', x(e.yld))); if (e.hl !== 1) o.push(tf('ขนทางบก ×@1', x(e.hl))); if (e.hw !== 1) o.push(tf('ขนทางน้ำ ×@1', x(e.hw))); o.push(e.hr > 0 ? tf('ทางรถไฟ ×@1', x(e.hr)) : 'ยังไม่มีทางรถไฟ ทางรถไฟที่วาดไว้คิดราคาเท่าถนนหลวง');
  if (e.want !== 1) o.push(tf('คนต้องการของใช้ ×@1', x(e.want))); if (e.dig !== 1) o.push(tf('ขุดเหมืองได้ ×@1', x(e.dig))); if (e.fuel !== 1) o.push(tf('เชื้อเพลิงทำความร้อนต่อคน ×@1', x(e.fuel)));
  if (e.lit) o.push(tf('การอ่านออก @1', (e.lit > 0 ? '+' : '') + e.lit)); if (e.med) o.push(tf('สุขภาพ @1', (e.med > 0 ? '+' : '') + e.med));
  if (e.birth !== 1) o.push(tf('การเกิด ×@1', x(e.birth))); if (e.en && e.ps) o.push(tf('เครื่องจักรกินพลังงาน @1 ต่อของหนึ่งหน่วย ส่วนที่เป็นเครื่องจักรร้อยละ @2 ของที่เพิ่ม ต้องได้พลังงานถึงจะเดิน', e.en, Math.round(100 * e.ps)));
  return o.length ? o.join(' · ') : 'จุดตั้งต้น ตัวเลขทุกตัวเท่าเดิม';
}
function eraStateFill(s) {
  if (!ECON || !ECON.cities) return null; let n = 0, f = 0;
  for (const c of ECON.cities) if (c.sto === s && c.eNeed != null && (c.eNeed > 0 || energyDef(energyKey(s)).flow)) { const w = Math.max(0.01, c.pop || 1); n += w; f += w * (c.eFill != null ? c.eFill : 1); }
  return n ? f / n : null;
}
function eraStateForm(s) {
  const dis = editable ? '' : ' disabled', i = eraIx(s), e = ERAS[i], ek = energyKey(s), g = energyDef(ek), fill = eraStateFill(s);
  const opts = ERA_GRP.map(([gn, a, b]) => `<optgroup label="${gn}">${ERAS.slice(a, b).map((x, j) => `<option value="${x.k}"${a + j === i ? ' selected' : ''}>${x.n}</option>`).join('')}</optgroup>`).join('');
  const op = ([k, x]) => `<option value="${k}"${k === ek ? ' selected' : ''}>${esc(x.n)}</option>`, mine = ECO.ucats.filter(u => u.en && energyOk(u.id, i)).map(u => [u.id, energyDef(u.id)]);
  const eo = Object.entries(ENERGY).filter(([k]) => energyOk(k, i)).map(op).join('') + (mine.length ? `<optgroup label="พลังงานที่สร้างเอง">${mine.map(op).join('')}</optgroup>` : '');
  return `<div class="ssec"><h5>ยุคและพลังงาน</h5>` + ecoIn('ยุคของรัฐ', `<select data-f="sera"${dis}>${opts}</select>`)
    + `<div class="tr w">${esc(e.d)}<br>${esc(eraFxLine(e))}</div>`
    + ecoIn('พลังงานหลัก', `<select data-f="sern"${dis}>${eo}</select>`)
    + `<div class="tr w">${esc(g.d)}${fill != null ? esc(tf(' · โรงงานของรัฐได้พลังงานเฉลี่ยร้อยละ @1 ของที่ต้องใช้', Math.round(100 * fill))) : ''}</div></div>`;
}
$('ecobody').addEventListener('change', e => {
  const el = e.target; if (!editable || (el.dataset.f !== 'sera' && el.dataset.f !== 'sern')) return;
  const box = el.closest('[data-s]'), s = box && ECO.states.find(x => x.id === box.dataset.s); if (!s) return;
  if (el.dataset.f === 'sera') { if (ERAK[el.value] == null) return; if (el.value === 'med') delete s.era; else s.era = el.value; if (s.ern && !energyOk(s.ern, eraIx(s))) delete s.ern; }
  else { if (!energyOk(el.value, eraIx(s))) return; if (el.value === ERAS[eraIx(s)].def) delete s.ern; else s.ern = el.value; }
  ecoChanged(false); ecoRender();
});
// a state set past the middle age shows it on its folded card
{ const sc = stateChips; stateChips = function (s, cnt) { const i = eraIx(s); return sc(s, cnt) + (i ? `<span class="chip0" title="${esc(ERAS[i].n + ' · ' + energyDef(energyKey(s)).n)}">${esc(ERAS[i].n.replace(/^ยุค/ /* i18n:re */, ''))}</span>` : ''); }; }
// ---------- a class of the owner's own as power ----------
function eraUcatForm(u) {
  const ef = ERAK[u.ef] != null ? u.ef : 'ind';
  return `<div class="erow"><label title="รัฐเลือกประเภทนี้เป็นพลังงานหลักได้ บนการ์ดรัฐ"><input type="checkbox" data-f="uen"${u.en ? ' checked' : ''}> ใช้เป็นพลังงานได้</label>`
    + (u.en ? `<label>ใช้ต่อของหนึ่งหน่วย <input type="number" data-f="uep" min="0.05" max="5" step="0.05" value="${u.ep}"></label><label>ใช้ได้ตั้งแต่ <select data-f="uef">${ERA_GRP.map(([gn, a, b]) => `<optgroup label="${gn}">${ERAS.slice(a, b).map(x => `<option value="${x.k}"${x.k === ef ? ' selected' : ''}>${x.n}</option>`).join('')}</optgroup>`).join('')}</select></label>` : '')
    + `</div>` + (u.en ? `<div class="tr w">${esc(tf('รัฐที่ใช้ @1 รัฐ เมืองของรัฐเหล่านั้นซื้อประเภทนี้ให้เครื่องจักร ถ้าหาไม่ได้ ส่วนที่เป็นเครื่องจักรจะหยุด', ECO.states.filter(s => energyKey(s) === u.id).length))}</div>` : '');
}
$('ecobody').addEventListener('change', e => {
  const el = e.target, f = el.dataset.f; if (!editable || (f !== 'uen' && f !== 'uep' && f !== 'uef')) return;
  const box = el.closest('[data-u]'), u = box && ECO.ucats.find(x => x.id === box.dataset.u); if (!u) return;
  if (f === 'uen') { if (el.checked) { u.en = 1; if (!(u.ep > 0)) u.ep = 1; if (ERAK[u.ef] == null) u.ef = 'ind'; } else { delete u.en; for (const s of ECO.states) if (s.ern === u.id) delete s.ern; } }
  else if (f === 'uep') { const v = parseFloat(el.value); if (v > 0) u.ep = clamp(v, 0.05, 5); }
  else if (f === 'uef' && ERAK[el.value] != null) { u.ef = el.value; for (const s of ECO.states) if (s.ern === u.id && !energyOk(u.id, eraIx(s))) delete s.ern; }
  ecoChanged(false); ecoRender();
});
{ const ld = ecoLoad; ecoLoad = function (b) { ld(b); const raw = new Map(((b && Array.isArray(b.ucats)) ? b.ucats : []).filter(x => x && typeof x.id === 'string').map(x => [x.id, x]));
  for (const u of ECO.ucats) { const r = raw.get(u.id); if (!r || !r.en) continue; u.en = 1; u.ep = ecoNum(r.ep, 0.05, 5, 1); u.ef = ERAK[r.ef] != null ? r.ef : 'ind'; } }; }
{ const ld = ecoLoad; ecoLoad = function (b) { ld(b); const raw = new Map(((b && Array.isArray(b.states)) ? b.states : []).filter(x => x && typeof x.id === 'string').map(x => [x.id, x]));
  for (const s of ECO.states) { const r = raw.get(s.id); delete s.era; delete s.ern; if (!r) continue; if (ERAK[r.era] > 0) s.era = r.era; if (typeof r.ern === 'string' && energyOk(r.ern, eraIx(s)) && r.ern !== ERAS[eraIx(s)].def) s.ern = r.ern; } }; }
// ---------- the community's heating: a hearth in each house, or pipes of hot water ----------
// The owner, 1 Dec 2026: a community can be marked as heated by pipes, a utility like its sewers. The pipes' own boilers warm
// a little of the town (PIPE_BASE of its heating), and each workshop running in it adds a fifth of that, from heat that would
// otherwise go up its chimney. The share stops at PIPE_MAX.
Object.assign(COMT, { dheat: { name: 'มีท่อส่งความร้อน', why: 'ส่งน้ำร้อนจากหม้อต้มกลางและจากโรงงานเข้าบ้าน ลดเชื้อเพลิงทำความร้อนร้อยละ 8 และเพิ่มอีกร้อยละ 20 ของค่านั้นต่อโรงงานที่เผาเชื้อเพลิงหนึ่งแห่งในชุมชน สูงสุดร้อยละ 60' } });
const PIPE_BASE = 0.08, PIPE_PER = 0.2, PIPE_MAX = 0.6;
// v0.33.0 (the owner): only a workshop that burns fuel counts: one whose recipe takes fuel or coal, or any workshop of a town
// whose machines run on a power that is burnt (wood, coal, oil, a mix, or a class the owner made). Water, wind and mana stones
// burn nothing.
const energyBurns = g => !!g && !!g.cats && Object.keys(g.cats).some(k => k === 'fuel' || k === 'coal' || (k === 'mana' && BLANK) || !!ucEn(k));
// v0.33.0 (the owner: count only the workshops that burn fuel; then, Claude's fix, count them by how much they burn): a town's
// fuel-burning works are reckoned in standard workshops, PIPE_UNIT being what one kind of fuel-burning workshop of a city of
// 7,000 burns in a year at the middle age (measured on the mild test map: a city burns 0.75 over ten kinds); a capital comes
// to about 23, a city 10, a market town 2.6, a village a tenth.
const PIPE_UNIT = 0.075;
function heatPipe(c, p, nk) {
  c.pipe = 0; c.pipeN = 0; if (!comTr(c.id).includes('dheat')) return;
  let b = 0; for (const m in p) { const q = EWORK[m] && EWORK[m].in; if (q) b += p[m] * ((q.fuel || 0) + (q.coal || 0)); }
  if (c.eNeed > 0 && energyBurns(energyDef(energyKey(eraSt(c))))) b += c.eNeed;
  const n = b / PIPE_UNIT, s = Math.min(PIPE_MAX, PIPE_BASE * (1 + PIPE_PER * n)), hf = c.heatF || 0, hc = c.hCoal || 0; c.pipe = s; c.pipeN = n; c.pipeB = b;
  nk.fuel = Math.max(0, nk.fuel - hf * s); if (hc > 0) { nk.coal = Math.max(0, nk.coal - hc * s); c.hCoal = hc * (1 - s); }
}
// ---------- the ages of this map, as the owner sets them (v0.33.0) ----------
// Every number of the six ages can be changed for one map, and every age renamed; the two groups and the order stay, as the
// powers open by the order of the ages. Bounds keep a value where the years still run (the 30-year runs of t111).
const ERAF = [['ind', 'ผลิตในโรงงานต่อคน (เท่า)', 0.2, 10, 0.05], ['ps', 'ส่วนที่เป็นเครื่องจักร ต้องใช้พลังงาน (0 ถึง 1)', 0, 1, 0.05], ['en', 'พลังงานต่อของหนึ่งหน่วย', 0, 5, 0.05],
  ['yld', 'ผลผลิตไร่นา (เท่า)', 0.2, 5, 0.05], ['dig', 'ขุดเหมือง (เท่า)', 0.2, 10, 0.05], ['hl', 'ค่าขนทางบก (เท่า)', 0.1, 3, 0.01], ['hw', 'ค่าขนทางน้ำ (เท่า)', 0.1, 3, 0.01], ['hr', 'ค่าขนทางรถไฟ (เท่า) 0 คือยังไม่มีทางรถไฟ', 0, 3, 0.01], ['want', 'คนต้องการของใช้ (เท่า)', 0.2, 5, 0.05],
  ['lit', 'การอ่านออก (บวกแต้ม)', -50, 80, 1], ['med', 'สุขภาพ (บวกแต้ม)', -30, 40, 1], ['birth', 'การเกิด (เท่า)', 0.2, 2, 0.01], ['fuel', 'เชื้อเพลิงทำความร้อนต่อคน (เท่า)', 0.2, 5, 0.05],
  ['hc', 'ส่วนของเชื้อเพลิงที่ซื้อเป็นถ่านหินเมื่อราคาเท่ากัน', 0, 0.95, 0.01]];
ECO.eras = { v: {}, n: {} };
function eraBuild() {
  const E = ECO.eras || { v: {}, n: {} };
  ERAS = ERA0.map(e => { const o = { ...e, ...(E.v[e.k] || {}) }; if (E.n[e.k]) o.n = E.n[e.k]; return o; });
}
const eraEdited = () => { const E = ECO.eras || {}; return Object.keys(E.v || {}).length + Object.keys(E.n || {}).length; };
// one age at a time: the side panel is narrow, so the age is picked from a list and its numbers stand one under another
let ERA_SEL = 'med';
function eraTableHTML() {
  const dis = editable ? '' : ' disabled', E = ECO.eras, e = ERAS.find(x => x.k === ERA_SEL) || ERAS[0], ed = k => Object.keys(E.v[k] || {}).length + (E.n[k] ? 1 : 0);
  const pick = `<select data-erasel aria-label="ยุคที่จะแก้">${ERA_GRP.map(([gn, a, b]) => `<optgroup label="${gn}">${ERAS.slice(a, b).map(x => `<option value="${x.k}"${x.k === e.k ? ' selected' : ''}>${esc(x.n)}${ed(x.k) ? ' *' : ''}</option>`).join('')}</optgroup>`).join('')}</select>`;
  const z = ERA0.find(x => x.k === e.k);
  const rows = ERAF.map(([f, lab, lo, hi, st]) => { const ch = E.v[e.k] && E.v[e.k][f] != null; return `<label class="ef"><span>${lab}${ch ? esc(tf(' (ค่าตั้งต้น @1)', z[f])) : ''}</span><input type="number" style="width:6em${ch ? ';font-weight:700' : ''}" data-eraf="${e.k}|${f}" min="${lo}" max="${hi}" step="${st}" value="${e[f]}"${dis}></label>`; }).join('');
  const body = `<p class="note">เลือกยุคแล้วแก้ตัวเลขของยุคนั้น ทุกค่าเทียบกับยุคกลางของค่าตั้งต้น เปลี่ยนชื่อยุคได้ ลำดับและกลุ่มคงที่ เพราะพลังงานแต่ละชนิดเปิดตามลำดับยุค ยุคที่แก้แล้วมีเครื่องหมาย *</p>`
    + ecoIn('ยุค', pick) + ecoIn('ชื่อยุค', `<input type="text" data-eran="${e.k}" maxlength="40" value="${esc(e.n)}"${dis}>`) + rows
    + `<div class="btns"><button type="button" class="btn" data-erareset${eraEdited() ? '' : ' disabled'}${dis}>กลับค่าตั้งต้นของทุกยุค</button></div>`;
  return efold('eras', 'ยุคของแผนที่นี้', eraEdited() ? tf('แก้แล้ว @1 ค่า', eraEdited()) : 'ค่าตั้งต้น', body, false);
}
{ const es = ecoStatesHTML; ecoStatesHTML = function () { return eraTableHTML() + es(); }; }
$('ecobody').addEventListener('change', e => {
  const el = e.target; if (el.dataset && el.dataset.erasel != null) { if (ERAK[el.value] != null) { ERA_SEL = el.value; ecoRender(); } return; }
  if (!editable || !el.dataset || (el.dataset.eraf == null && el.dataset.eran == null)) return;
  const E = ECO.eras;
  if (el.dataset.eran != null) { const k = el.dataset.eran, v = el.value.trim().slice(0, 40), z = ERA0.find(x => x.k === k); if (!z) return; if (!v || v === z.n) delete E.n[k]; else E.n[k] = v; }
  else { const [k, f] = el.dataset.eraf.split('|'), F = ERAF.find(x => x[0] === f), z = ERA0.find(x => x.k === k), v = parseFloat(el.value); if (!F || !z || !isFinite(v)) return;
    const w = clamp(v, F[2], F[3]), o = E.v[k] || (E.v[k] = {}); if (Math.abs(w - z[f]) < 1e-9) delete o[f]; else o[f] = w; if (!Object.keys(o).length) delete E.v[k]; }
  eraBuild(); ecoChanged(false); ecoRender();
});
$('ecobody').addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-erareset]'); if (!b || !editable) return; ECO.eras = { v: {}, n: {} }; eraBuild(); ecoChanged(false); ecoRender(); });
{ const sr = ecoSerial; ecoSerial = function () { const o = sr(); if (eraEdited()) o.eras = JSON.parse(JSON.stringify(ECO.eras)); return o; }; }
{ const ld = ecoLoad; ecoLoad = function (b) {
  const E = { v: {}, n: {} }, r = b && b.eras && typeof b.eras === 'object' ? b.eras : {};
  for (const z of ERA0) { const n = r.n && typeof r.n[z.k] === 'string' ? r.n[z.k].trim().slice(0, 40) : ''; if (n && n !== z.n) E.n[z.k] = n;
    const v = r.v && r.v[z.k]; if (v && typeof v === 'object') for (const [f, , lo, hi] of ERAF) if (typeof v[f] === 'number' && isFinite(v[f])) { const w = clamp(v[f], lo, hi); if (Math.abs(w - z[f]) > 1e-9) (E.v[z.k] = E.v[z.k] || {})[f] = w; } }
  ECO.eras = E; eraBuild(); ld(b); }; }
