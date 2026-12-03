// ---------- fuel and warmth, the peoples' ways with the cold, the peoples of the wild, and the movement of people (v0.29.0) ----------
// The owner (30 Nov 2026):
//  1. fuel, and each people's own way with the seasons (moving away for the winter, heating); the hotter, the less fuel; special
//     ground of heat or fire gives fuel or saves it; herds of people fleeing the cold for warmer lands or the warm places; a town
//     with fuel enough gives off warmth; a community short of fuel loses much of its health
//  2. peoples who live out on the land beside the communities, like the beasts, thinly (some dangerous, raiding)
//  4. a map mode for the movement of people, its routes from community to community
// His choices (AskUserQuestion, 30 Nov 2026): several ways with the cold for each people, chosen on its card; the herds go and come
// back with the seasons; the peoples of the wild painted, with the people in each hex drawn by lot; the movement as a map mode
// and a card. The numbers are Claude's.
//
// Fuel was already wanted by the cold: a town's need of it is 0.4 + 0.6 x its heating need (06, climCity), Handerlaw a quarter of
// that. To it now: each people's way (KCOPE) and the warmth of the ground it owns (a feature's warm, 29i). Short of fuel in the
// cold, health falls by up to FUEL_PEN, by how much the way of the people there suffers from it (harm).

// ---- the ways with the cold ----
//              name                              icon           fuel  harm  what it does
const KCOPE = {
  hearth: ['เตาผิงและเครื่องทำความร้อน', 'fireplace', 1, 1, 'ก่อไฟในบ้านอย่างที่คนส่วนใหญ่ทำ ใช้เชื้อเพลิงเต็มที่ ขาดเชื้อเพลิงแล้วป่วยหนัก'],
  burrow: ['บ้านใต้ดินหรือโพรง', 'wood-cabin', 0.6, 0.8, 'ดินเก็บความอุ่นไว้ ใช้เชื้อเพลิงหกในสิบ'],
  fur: ['ขนหนาหรือไขมันกันหนาว', 'fur-shirt', 0.5, 0.5, 'ร่างกายกันหนาวเอง ใช้เชื้อเพลิงครึ่งเดียว ขาดเชื้อเพลิงก็ป่วยแค่ครึ่ง'],
  hiber: ['จำศีลหน้าหนาว', 'night-sleep', 0.3, 0.6, 'หลับยาวตลอดหน้าหนาว ใช้เชื้อเพลิงสามในสิบ แต่ช่วงนั้นทำงานไม่ได้ ผลผลิตของเผ่านี้หายไปตามส่วนของปีที่หนาว'],
  migr: ['อพยพหนีหนาวตามฤดู', 'footsteps', 1, 1, 'หน้าหนาวแปดในสิบของเผ่านี้ย้ายไปอยู่ที่อุ่นกว่า แล้วกลับมาเมื่ออากาศอุ่น คนที่อยู่บ้านเจอหนาวแค่สองในสิบ ไฟให้ความอุ่นใช้น้อยลงตามคนที่ไป แต่งานหายไปครึ่งหนึ่งของช่วงที่ไม่อยู่ มีคนตายระหว่างทาง และเมืองที่รับฝูงมามากจะแออัด'],
};
const COLD_T = 0, MIGR_AWAY = 0.8, MIGR_WORK = 0.5, HIB_LOSS = 0.35, FUEL_PEN = 35;
const copeOf = o => { const c = (o && Array.isArray(o.cope) ? o.cope : []).filter(k => KCOPE[k]); return c.length ? c : ['hearth']; };
// the share of the year a hex spends below a heat: by the seasons when the year is divided, else by the swing between its means
function shareBelow(h, thr) {
  if (h < 0) return 0; const A = climEnsure(), SE = A.seas && A.S ? A.seas : null;
  if (SE) { const tot = SE.reduce((a, s) => a + (s.len || 0), 0) || 1; let v = 0; SE.forEach((s, k) => { if (A.S[k].t[h] < thr) v += (s.len || 0); }); return v / tot; }
  if (isNaN(A.ts[h])) return 0; const m = (A.ts[h] + A.tw[h]) / 2, a = Math.max(0.01, (A.ts[h] - A.tw[h]) / 2); return 1 - Math.acos(clamp((thr - m) / a, -1, 1)) / Math.PI;
}
function copeFx(o, cs, hs) {
  const W = copeOf(o), stay = W.filter(w => w !== 'migr'); let f = 1, harm = 1;
  if (stay.length) { f = Math.min(...stay.map(w => KCOPE[w][2])); harm = Math.min(...stay.map(w => KCOPE[w][3])); }
  // v0.31.0 (the owner, 30 Nov 2026, asked how well the herds shield the people): the cold and the want of fuel come only
  // in the cold seasons, which is when eight in ten are gone; so those left meet two tenths of it. The fire for warmth (hs,
  // the part of the town's fuel that heats) falls with them. What it costs: half the work of the months away (mw).
  const mg = W.includes('migr'), away = mg ? MIGR_AWAY : 0;
  return { fuel: f * (1 - away * (hs == null ? 1 : hs)), harm: harm * (1 - away), hib: W.includes('hiber') ? HIB_LOSS * cs : 0, mw: mg ? MIGR_AWAY * cs * MIGR_WORK : 0, away: away * cs };
}
// a town as its peoples meet the cold (kept on the town for the year's reckoning)
function townFx(c) {
  if (c._wf && c._wf.ft === !!c.feats) return c._wf; const cs = shareBelow(c.h, COLD_T), cm = (c.cm && c.cm.fuel) || 0.4, hs = clamp((cm - 0.4) / Math.max(0.4, cm), 0, 1); let fuel = 0, harm = 0, hib = 0, mw = 0, t = 0;
  if (ECO.kin.length) kinEach(kinMix(c.id), (o, s) => { const x = copeFx(o, cs, hs); fuel += s * x.fuel; harm += s * x.harm; hib += s * x.hib; mw += s * x.mw; t += s; });
  const rest = Math.max(0, 1 - t); fuel += rest; harm += rest;
  let fw = 0; for (const [code, w] of Object.entries(c.feats || {})) { const kd = FK[code]; if (kd && kd.warm) fw += kd.warm * Math.min(1, w); }
  fw = clamp(fw, 0, 0.7);
  // v0.33.0: kept for the year only once the town's features are known; asked before them (the ground's goods are reckoned
  // first), the warmth of the ground was left out of the year's fuel from v0.29.0 to v0.32.0
  return (c._wf = { cs, fuel, harm, hib, mw, lost: Math.min(0.9, hib + mw), fw, ft: !!c.feats });
}
// how much a town short of fuel in the cold still draws people who move (29g): a town where they would freeze draws a tenth
const moveWarmth = (c, k) => { try { const F = fuelState(c, k); if (!F) return 1; const s = F.short * F.cw * townFx(c).harm; return 1 - 0.9 * Math.min(1, s); } catch (e) { return 1; } };
// what the need of fuel is multiplied by (09: the need of each town)
const fuelMul = c => { const x = townFx(c); return x.fuel * (1 - x.fw); };
// a people asleep for the winter makes nothing then
{ const sr = socRaw; socRaw = function (c, cat) { const v = sr(c, cat); if (!ECO.kin.length || !c || !c.id) return v; const h = townFx(c).lost; return h > 0 ? v * (1 - h) : v; }; }
{ const sm = socMake; socMake = function (c, m) { const v = sm(c, m); if (!ECO.kin.length || !c || !c.id) return v; const h = townFx(c).lost; return h > 0 ? v * (1 - h) : v; }; }

// ---- short of fuel in the cold ----
function fuelState(c, k) {
  const E = ECON, b = E && E.MK && E.MK[k] && E.MK[k].fuel; if (!b || !(b[1] > 0)) return null;
  const W = HOOK.on('eraWarm') ? eraWarmth(c, k) : null, ratio = W && W.need > 0 ? clamp(W.have / W.need, 0, 1.5) : clamp((b[0] - b[3] + b[2]) / b[1], 0, 1.5), cw = clamp((((c.cm && c.cm.fuel) || 0.4) - 0.4) / 0.6, 0, 1.5);
  return { ratio, short: Math.max(0, 1 - ratio), cw };
}
{ const ho = healthOf; healthOf = function (r, k) {
  const H = ho(r, k);
  try {
    const c = r.c; if (!c || (typeof lockOf === 'function' && lockOf('health', c.id))) return H; const F = fuelState(c, k); if (!F) return H; c.fuelR = F.ratio;
    const pen = FUEL_PEN * F.short * F.cw * townFx(c).harm;
    if (pen >= 0.5) { H.parts.push(['เชื้อเพลิงไม่พอให้ความอบอุ่น', -Math.round(pen * 10) / 10]); H.score -= pen; if (typeof hRedo === 'function') hRedo(H, c.id); }
  } catch (err) { console.error('warmth', err); }
  return H;
}; }

// ---- the peoples of the wild ----
// ECO.kinw: for each people, the hexes it lives on out on the land; its race card sets how thick (d 1-3) and how dangerous (0-5)
ECO.kinw = {};
const KWILD_D = [['', ''], ['เบาบาง', [3, 15]], ['พอมี', [10, 40]], ['หนาแน่นสำหรับป่า', [30, 100]]];
// v0.41.0 (the owner, 3 Dec 2026, asking whether the wild peoples were too few): a hex's people were a fixed count whatever
// the hex's size, 3 to 100, so a 34 km hex of a thousand square kilometres held as many as a 5 km one. Now each thickness is
// people per hundred square kilometres, after the counts of hunter-gatherers of our world (Binford 2001: the thinnest about
// one, the threshold of packing about 1.6 to 9, fishers about 49 and plant-gatherers some 80 at their thickest): thin 1 to 3,
// some 3 to 10, thick for the wild 10 to 50; times the hex's area. The switch is 'wildArea'.
const KWILD_KM2 = [null, [1, 3], [3, 10], [10, 50]];
const kwildHexKm2 = () => 0.866 * dynKm() * dynKm();
const kwildRange = d => HOOK.on('wildArea') ? KWILD_KM2[d].map(v => v * kwildHexKm2() / 100) : KWILD_D[d][1];
const kwildLabel = d => HOOK.on('wildArea') ? `${KWILD_D[d][0]} (${KWILD_KM2[d][0]}-${KWILD_KM2[d][1]} คนต่อ 100 ตร.กม. ราว ${socN(Math.max(1, kwildRange(d)[0]))}-${socN(Math.max(1, kwildRange(d)[1]))} คนต่อช่อง)` : `${KWILD_D[d][0]} (${KWILD_D[d][1][0]}-${KWILD_D[d][1][1]} คนต่อช่อง)`;
const KWILD_DANGER = [[0, 'สงบ ไม่ยุ่งกับใคร'], [1, 'ระแวงคนแปลกหน้า'], [2, 'ปล้นบ้างเป็นครั้งคราว'], [3, 'ปล้นบ่อย'], [4, 'ดุร้าย'], [5, 'อันตรายมาก']];
const kwildOf = o => ({ d: clamp(Math.round(+(o.wild && o.wild.d) || 1), 1, 3), danger: clamp(Math.round(+(o.wild && o.wild.danger) || 0), 0, 5) });
{ const kc = kinClean; kinClean = function (o, i, ids) { const b = kc(o, i, ids); b.cope = (Array.isArray(o.cope) ? o.cope : []).filter((k, j, a) => KCOPE[k] && a.indexOf(k) === j).slice(0, 5); if (!b.cope.length) b.cope = ['hearth']; b.wild = kwildOf(o); return b; }; }
{
  const ld = ecoLoad, sr = ecoSerial;
  ecoLoad = function (b) { ld(b); ECO.kinw = {}; for (const [id, L] of Object.entries((b && b.kinw) || {})) { if (!kinById(id) || !Array.isArray(L)) continue; const s = [...new Set(L.filter(i => Number.isInteger(i) && i >= 0 && i < N))]; if (s.length) ECO.kinw[id] = s; } KINW.stamp++; };
  ecoSerial = function () { const o = sr(); const w = {}; for (const [id, L] of Object.entries(ECO.kinw)) if (kinById(id) && L.length) w[id] = L.slice(); if (Object.keys(w).length) o.kinw = w; return o; };
}
const KINW = { pick: null, stamp: 0, pop: null, popKey: '' };
const kinHash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
// how many live on one hex: by lot in the range of its thickness, more where the land suits the people
function wildPopAt(o, i) {
  const r = kwildRange(kwildOf(o).d), u = ((Math.imul(i + 1, 2654435761) ^ kinHash(o.id)) >>> 0) % 1000 / 1000, f = clamp(1 + 0.25 * kinFit(o, i).f, 0.3, 1.3);
  return Math.max(1, Math.round((r[0] + u * (r[1] - r[0])) * f));
}
// every people's wild hexes with the people on each (counted again when the map or the peoples change)
function wildAll() {
  const key = KINW.stamp + '|' + KIN.stamp + '|' + painted.size; if (KINW.pop && KINW.popKey === key) return KINW.pop; KINW.popKey = key;
  const out = []; for (const [id, L] of Object.entries(ECO.kinw)) { const o = kinById(id); if (!o) continue; for (const i of L) { if (isW(eff(i))) continue; out.push({ id, o, h: i, n: wildPopAt(o, i) }); } }
  return (KINW.pop = out);
}
const wildSum = id => { let h = 0, n = 0; for (const w of wildAll()) if (w.id === id) { h++; n += w.n; } return { h, n }; };
// a dangerous people near a town: less safety, some dead (as the beasts do, 29zj and 29zv)
function wildThreat(c) {
  let v = 0; for (const w of wildAll()) { const g = kwildOf(w.o).danger; if (!g) continue; const d = dynHex(c.h, w.h); if (d > 5) continue; v += g * (HOOK.on('wildArea') ? Math.pow(w.n / 60, 0.6) : w.n / 60) * (1 - d / 6) * (kinTrFx(w.o).viol || 1); }
  return v;
}

// ---- the year: the cold drives people on, the wild raids, and why people move ----
{ const dy = dynYear; dynYear = function (rows) {
  dy(rows);
  try {
    const E = ECON; if (!E) return;
    E.cities.forEach((c, k) => {
      const x = DYN.city.get(c.id); if (!x) return;
      const F = fuelState(c, k), s = F ? F.short * F.cw * townFx(c).harm : 0;
      // v0.31.1: those who choose where to go weigh the cold more than those who stay weigh leaving (29zo: the movers' choice)
      if (s > 0.02) { x.att -= 20 * s; x.refuge = (x.refuge || 0) + 0.04 * s; x.coldS = s; }
      const v = Object.keys(ECO.kinw).length ? wildThreat(c) : 0;
      if (v > 0.2) { const sf = Math.min(25, v), dd = Math.min(0.004, v * 0.0002); x.sf = Math.max(0, x.sf - sf); if (x.sParts) x.sParts.push(['ชนเผ่าในป่าที่ปล้นอยู่ใกล้ ๆ', -Math.round(sf * 10) / 10]); x.death += dd; if (x.dParts) x.dParts.push(['ถูกชนเผ่าในป่าปล้น', dd]); x.wildV = v; }
      // why people leave, the strongest push first
      const part = re => { let a = 0; for (const p of x.dParts || []) if (re.test(p[0])) a += p[1]; return a; };
      const W = [['raid', 0.25 * (part(/ปล้น/) > 0 ? Math.min(1, part(/ปล้น/) * 200) : 0)], ['hunger', 0.07 * (x.fam || 0)], ['plague', x.pl ? 0.05 : 0], ['unrest', (x.u || 0) >= 75 ? 0.04 : 0], ['cold', 0.04 * s]].sort((a, b) => b[1] - a[1]);
      x.mvWhy = W[0][1] > 0.005 ? W[0][0] : 'better';
    });
  } catch (err) { console.error('warmth year', err); }
}; }

// ---- herds fleeing the cold, and back again ----
const MVWHY = { better: ['หาที่อยู่ที่ดีกว่า', '#d8c25a'], hunger: ['หนีความอดอยาก', '#e08a3c'], cold: ['หนีหนาว เชื้อเพลิงไม่พอ', '#e6f2ff'], plague: ['หนีโรคระบาด', '#b07ad0'], raid: ['หนีการปล้น', '#d0443c'], unrest: ['หนีความวุ่นวาย', '#c0607a'], seas: ['ย้ายตามฤดูในรัฐ', '#8fd06a'], herd: ['อพยพหนีหนาวตามฤดู', '#bfe3ff'] };
let SMIG = [], smigKey = '';
// the warm places: hexes whose ground gives warmth, and the towns with fuel enough in the cold
function warmTowns() { const E = ECON; if (!E) return []; return E.cities.map((c, k) => ({ c, k })).filter(({ c, k }) => { const F = fuelState(c, k); return F && F.ratio >= 0.85 && F.cw > 0.15; }); }
function warmHexes() {
  const S = new Set(); for (const { c } of warmTowns()) { const r = c.ki <= 1 ? 2 : 1; for (const i of brush(c.h, r + 1)) S.add(i); }
  return S;
}
function smigNow() {
  const A = climEnsure(), SE = A.seas && A.S ? A.seas : null, E = ECON; if (!SE || !E || !ECO.kin.length) return (SMIG = []);
  const key = E.ver + '|' + A.stamp + '|' + KIN.stamp + '|' + KINW.stamp + '|' + painted.size; if (key === smigKey) return SMIG; smigKey = key;
  const feats = []; for (let i = 0; i < N; i++) { const kd = featAt(i); if (kd && kd.warm) feats.push([i, kd.warm]); }
  const warm = new Set(warmTowns().map(w => w.k)), out = [];
  const target = (h, away) => {         // the best warm place within reach, for the seasons a people is away
    let best = null; const Tk = Math.min(...away.map(k => A.S[k].t[h]));
    E.cities.forEach((c, j) => { if (c.h === h) return; const d = dynHex(h, c.h); if (d > 30) return; const Tj = Math.min(...away.map(k => A.S[k].t[c.h])); if (!(Tj >= COLD_T + 3 || warm.has(j))) return; const sc = (Tj - Tk) + (warm.has(j) ? 6 : 0) - 0.6 * d; if (!best || sc > best.sc) best = { sc, h: c.h, j }; });
    for (const [i, w] of feats) { const d = dynHex(h, i); if (d > 30 || d < 1) continue; const sc = Math.max(0, Math.min(...away.map(k => A.S[k].t[i])) - Tk) + 20 * w - 0.6 * d; if (!best || sc > best.sc) best = { sc, h: i, j: -1 }; }
    return best;
  };
  E.cities.forEach((c, k) => {
    const away = []; SE.forEach((s, q) => { if (A.S[q].t[c.h] < COLD_T) away.push(q); }); if (!away.length) return;
    kinEach(kinMix(c.id), (o, s) => { if (!copeOf(o).includes('migr')) return; const q = (c.people || 0) * s * MIGR_AWAY; if (!(q >= 5)) return; const t = target(c.h, away); if (t) out.push({ a: c.h, b: t.h, q, col: o.col, name: o.name, seas: away.map(i => SE[i].id), from: c.name }); });
  });
  // the peoples of the wild move too: their hexes gathered in clumps of a few hexes
  const clump = new Map(); for (const w of wildAll()) { if (!copeOf(w.o).includes('migr')) continue; const key2 = w.id + '|' + Math.round(CX[w.h] / (DY * 5)) + '|' + Math.round(CY[w.h] / (DY * 5)); const g = clump.get(key2) || clump.set(key2, { o: w.o, h: w.h, n: 0 }).get(key2); g.n += w.n; }
  for (const g of clump.values()) { const away = []; SE.forEach((s, q) => { if (A.S[q].t[g.h] < COLD_T) away.push(q); }); if (!away.length) continue; const q = g.n * MIGR_AWAY; if (!(q >= 3)) continue; const t = target(g.h, away); if (t) out.push({ a: g.h, b: t.h, q, col: g.o.col, name: g.o.name, seas: away.map(i => SE[i].id), wild: true }); }
  return (SMIG = out);
}
// a line with people walking on it: a bow from a to b, dots along it, an arrowhead at the end
function drawWalk(c, ax, ay, bx, by, col, w, px, dots, dash) {
  const mx = (ax + bx) / 2, my = (ay + by) / 2, dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1, cx = mx - dy * 0.18, cy = my + dx * 0.18;
  c.strokeStyle = col; c.lineWidth = w; c.setLineDash(dash ? [4 * px, 3 * px] : []); c.beginPath(); c.moveTo(ax, ay); c.quadraticCurveTo(cx, cy, bx, by); c.stroke(); c.setLineDash([]);
  const at = t => [(1 - t) * (1 - t) * ax + 2 * (1 - t) * t * cx + t * t * bx, (1 - t) * (1 - t) * ay + 2 * (1 - t) * t * cy + t * t * by];
  if (dots) { c.fillStyle = col; for (let i = 1; i <= dots; i++) { const [x, y] = at(i / (dots + 1)); c.beginPath(); c.arc(x, y, Math.max(1.2 * px, w * 0.9), 0, 2 * Math.PI); c.fill(); } }
  const [ex, ey] = at(0.93), ang = Math.atan2(by - ey, bx - ex), s = Math.max(5 * px, w * 2.6);
  c.fillStyle = col; c.beginPath(); c.moveTo(bx, by); c.lineTo(bx - s * Math.cos(ang - 0.45), by - s * Math.sin(ang - 0.45)); c.lineTo(bx - s * Math.cos(ang + 0.45), by - s * Math.sin(ang + 0.45)); c.closePath(); c.fill();
  return L;
}
function drawHerds(c, px) {
  const L = smigNow().filter(f => f.seas.includes(clSeas)); if (!L.length) return 0;
  c.save(); c.lineCap = 'round'; c.globalAlpha = 0.85;
  for (const f of L) { const w = clamp(Math.sqrt(f.q) / 14, 0.8, 4) * px; drawWalk(c, CX[f.a], CY[f.a], CX[f.b], CY[f.b], f.col || '#bfe3ff', w, px, clamp(Math.round(Math.sqrt(f.q) / 6), 3, 12), true); }
  c.restore(); return L.length;
}

// ---- the movement of people: a map mode ----
let SOCPAIRS = [];
{ const ml = mapModeList; mapModeList = function () { const L = ml(), at = L.findIndex(x => x[0] === 'kin'); L.splice(at >= 0 ? at + 1 : L.length, 0, ['move', 'พลวัตประชากร', 'ลูกศรการย้ายถิ่นระหว่างชุมชน หนาตามจำนวนคน สีตามเหตุที่ย้าย']); return L; }; }
if (typeof ICMM !== 'undefined') ICMM.move = 'footsteps';
// the movement of people is a view of its own, like the peoples' one
{ const mn = mapModeNow; mapModeNow = function () { return BEL.view === 'move' ? 'move' : mn(); }; }
{ const ms = mapModeSet; mapModeSet = function (k, quiet) { if (k !== 'move') return ms(k, quiet); BEL.view = 'move'; ADM.vt = null; admSheetKey = ''; mapModeRender(); requestDraw(); }; }
const moveOn = () => typeof mapModeNow === 'function' && mapModeNow() === 'move' && !(mode === 'econ' && ['adm', 'cul', 'rel', 'kin'].includes(ecoTab));
// the year's moves: from the timeline when it runs, else the settled picture of who moves where (29g)
// why the people of a town leave it, read off the town as it stands (without the timeline)
let SOCWHY = [];
{ const sa = socApply; socApply = function (rows) { const out = sa(rows), E = ECON; SOCWHY = [];
  try { if (E && Array.isArray(out)) out.forEach((r, k) => { const c = E.cities[k]; if (!r || !c) return; const F = fuelState(c, k);
    SOCWHY[k] = F && F.cw > 0.15 && F.short >= 0.2 ? 'cold' : r.incF < 0 ? 'hunger' : wildThreat(c) >= 0.6 ? 'raid' : r.stab != null && r.stab < 30 ? 'unrest' : 'better'; }); } catch (e) { }
  return out; }; }
// The owner wanted the routes of people between communities. Every mover spread over every town makes a tangle, so the
// picture keeps the net flow of each pair, each town's two biggest, and of those the ninety biggest on the map.
function moveFlowsAll() {
  const E = ECON; if (!E) return [];
  const raw = dynC() && DYNMOVE.length ? DYNMOVE.filter(f => f[2] >= 1).map(([k, j, q]) => { const x = DYN.city.get(E.cities[k].id); return { k, j, q, why: (x && x.mvWhy) || 'better' }; })
    : SOCPAIRS.map(([k, j, q, w]) => ({ k, j, q, why: w === 'seas' ? 'seas' : SOCWHY[k] || 'better' }));
  const net = new Map();
  for (const f of raw) { const key = f.k < f.j ? f.k + ',' + f.j : f.j + ',' + f.k, g = net.get(key) || net.set(key, { a: Math.min(f.k, f.j), b: Math.max(f.k, f.j), q: 0, wa: {}, wb: {} }).get(key), s = f.k === g.a ? 1 : -1; g.q += s * f.q; const W = s > 0 ? g.wa : g.wb; W[f.why] = (W[f.why] || 0) + f.q; }
  const L = []; for (const g of net.values()) { if (Math.abs(g.q) < 1) continue; const fw = g.q > 0, W = fw ? g.wa : g.wb; L.push({ k: fw ? g.a : g.b, j: fw ? g.b : g.a, q: Math.abs(g.q), why: Object.entries(W).sort((x, y) => y[1] - x[1])[0][0] }); }
  const per = new Map(); for (const f of L.sort((x, y) => y.q - x.q)) { const n = per.get(f.k) || 0; if (n < 2) { per.set(f.k, n + 1); f.keep = true; } }
  return L;
}
const moveFlows = () => moveFlowsAll().filter(f => f.keep).slice(0, 90);
function drawMoves(c, px) {
  const E = ECON; if (!E) return; const F = moveFlows(); if (!F.length && !SMIG.length) return;
  const top = Math.max(1, ...F.map(f => f.q));
  c.save(); c.lineCap = 'round';
  for (const f of F.reverse()) { const a = E.cities[f.k], b = E.cities[f.j]; if (!a || !b) continue; const w = clamp(0.8 + 3.6 * Math.sqrt(f.q / top), 0.8, 4.4) * px; c.globalAlpha = 0.5; c.lineWidth = w + 1.8 * px; c.strokeStyle = 'rgba(20,16,10,0.75)'; { const mx = (CX[a.h] + CX[b.h]) / 2, my = (CY[a.h] + CY[b.h]) / 2, dx = CX[b.h] - CX[a.h], dy = CY[b.h] - CY[a.h]; c.beginPath(); c.moveTo(CX[a.h], CY[a.h]); c.quadraticCurveTo(mx - dy * 0.18, my + dx * 0.18, CX[b.h], CY[b.h]); c.stroke(); } c.globalAlpha = 0.7 + 0.3 * Math.sqrt(f.q / top); drawWalk(c, CX[a.h], CY[a.h], CX[b.h], CY[b.h], MVWHY[f.why][1], w, px, 0, f.why === 'seas'); }
  for (const f of smigNow()) { c.globalAlpha = 0.6; drawWalk(c, CX[f.a], CY[f.a], CX[f.b], CY[f.b], MVWHY.herd[1], clamp(Math.sqrt(f.q) / 14, 0.6, 3) * px, px, 0, true); }
  c.restore();
}
{ const un = drawUnderNames; drawUnderNames = function () {
  try {
    const on = moveOn(), herds = clSeas && !on;
    if (on || herds) { ctx.setTransform(dpr * view.s, 0, 0, dpr * view.s, dpr * view.x, dpr * view.y); ctx.globalAlpha = 1; const px = 1 / view.s; if (on) drawMoves(ctx, px); else drawHerds(ctx, px); }
  } catch (err) { console.error('moves', err); }
  if (un) un();
}; }
// the key, under the map-mode button
{ const mr = mapModeRender; mapModeRender = function () { mr(); try { const el = mmEl; if (!el) return; const old = el.querySelector('.mvleg'); if (old) old.remove(); if (!moveOn()) return;
  const d = document.createElement('div'); d.className = 'mmleg mvleg'; d.innerHTML = `<b>พลวัตประชากร</b>` + Object.entries(MVWHY).map(([k, [n, col]]) => `<span class="mvk"><i style="background:${col}"></i>${esc(n)}</span>`).join('') + `<small>${dynC() ? 'การย้ายถิ่นของปีที่แสดง' : 'เปิดไทม์ไลน์เพื่อดูการย้ายถิ่นตามปี'}</small>`; el.appendChild(d); } catch (err) { console.error('moveleg', err); } }; }

// ---- the community's card: who comes, who goes, and why ----
{
  const anchor = $('cfStore') || $('cfEdu') || $('cfTraits'); if (anchor && !$('cfMove')) { const d = document.createElement('div'); d.className = 'optrow'; d.id = 'cfMove'; anchor.insertAdjacentElement('afterend', d); }
  const fill = () => {
    const box = $('cfMove'); if (!box) return; const E = ECON, k = E && sel ? E.cities.findIndex(c => c.id === sel) : -1; if (k < 0) { box.hidden = true; box.innerHTML = ''; return; }
    const c = E.cities[k], F = moveFlowsAll(), out = F.filter(f => f.k === k).sort((a, b) => b.q - a.q), inn = F.filter(f => f.j === k).sort((a, b) => b.q - a.q);
    const H = smigNow(), hOut = H.filter(f => f.a === c.h), hIn = H.filter(f => f.b === c.h), Fs = fuelState(c, k), fx = townFx(c);
    const row = (L, to) => L.slice(0, 5).map(f => `<div class="tr w"><i class="sdot" style="background:${MVWHY[f.why][1]}"></i>${esc((E.cities[to ? f.j : f.k] || {}).name || '')} · ราว ${socN(f.q)} คน · ${esc(MVWHY[f.why][0])}</div>`).join('');
    box.hidden = false;
    box.innerHTML = `<span class="lbl">${ico('footsteps')}การย้ายถิ่น${dynC() ? 'ปีนี้' : ''}</span>`
      + (out.length ? `<div class="tr"><b>ย้ายออก ราว ${socN(out.reduce((a, f) => a + f.q, 0))} คน</b></div>` + row(out, true) : '<div class="tr w">ไม่มีใครย้ายออก</div>')
      + (inn.length ? `<div class="tr"><b>ย้ายเข้า ราว ${socN(inn.reduce((a, f) => a + f.q, 0))} คน</b></div>` + row(inn, false) : '<div class="tr w">ไม่มีใครย้ายเข้า</div>')
      + (hOut.length ? `<div class="tr w">${ico('footsteps')}หน้าหนาว ${esc(hOut.map(f => f.name + ' ราว ' + socN(f.q) + ' คน').join(' · '))} อพยพไปที่อุ่นกว่า แล้วกลับมา</div>` : '')
      + (hIn.length ? `<div class="tr w">${ico('footsteps')}หน้าหนาวมีผู้อพยพมาพัก ราว ${socN(hIn.reduce((a, f) => a + f.q, 0))} คน</div>` : '')
      + (Fs && Fs.cw > 0.1 ? `<div class="tr w">${ico('wood-pile')}เชื้อเพลิง ${Math.round(Math.min(1.5, Fs.ratio) * 100)}% ของที่ต้องใช้${fx.fw > 0.01 ? ' · ความอบอุ่นจากพื้นที่ลดเชื้อเพลิง ' + Math.round(fx.fw * 100) + '%' : ''}${c.pipe ? tf(' · ท่อส่งความร้อนลดเชื้อเพลิงทำความร้อน @1% (โรงงานที่เผาเชื้อเพลิง เทียบเท่า @2 แห่ง)', Math.round(c.pipe * 100), Math.round(c.pipeN * 10) / 10) : ''}${Fs.ratio >= 0.85 ? ' · ให้ความอบอุ่นแก่รอบ ๆ' : Fs.short > 0.1 ? ' · หนาวจนป่วย' : ''}</div>` : '');
  };
  // the peoples of the town year by year, while the timeline runs (owner, 30 Nov 2026: the population's history for each race)
  const kinChart = c => {
    const ys = [...TL.hist.keys()].sort((a, b) => a - b).filter(y => TL.hist.get(y).ck && TL.hist.get(y).ck[c.id]); if (ys.length < 2) return '';
    const ids = []; for (const y of ys) for (const r of Object.keys(TL.hist.get(y).ck[c.id])) if (!ids.includes(r) && kinById(r)) ids.push(r);
    const tot = ys.map(y => ids.reduce((a, r) => a + (TL.hist.get(y).ck[c.id][r] || 0), 0)), top = Math.max(1, ...tot), W = 260, H = 70;
    const X = i => 4 + (W - 8) * i / (ys.length - 1), Y = v => H - 4 - (H - 10) * v / top;
    let base = ys.map(() => 0), svg = '';
    for (const r of ids) { const up = ys.map((y, i) => base[i] + (TL.hist.get(y).ck[c.id][r] || 0));
      svg += `<path d="M${ys.map((y, i) => X(i).toFixed(1) + ' ' + Y(up[i]).toFixed(1)).join(' L')} L${ys.map((y, i) => X(i).toFixed(1) + ' ' + Y(base[i]).toFixed(1)).reverse().join(' L')} Z" fill="${kinById(r).col}" fill-opacity="0.8" stroke="${kinById(r).col}" stroke-width="0.6"/>`; base = up; }
    const last = TL.hist.get(ys[ys.length - 1]).ck[c.id], first = TL.hist.get(ys[0]).ck[c.id];
    const keyline = ids.map(r => { const a = first[r] || 0, b = last[r] || 0; return `<span class="mvk"><i class="sdot" style="background:${kinById(r).col}"></i>${esc(kinById(r).name)} ${socN(b)}${a > 0 ? ' (' + (b >= a ? '+' : '') + Math.round(100 * (b - a) / a) + '%)' : ' (ใหม่)'}</span>`; }).join(' ');
    return `<div class="kinhistbox" style="flex-basis:100%;width:100%"><div class="tr"><b>ประชากรแต่ละเผ่า ปี ${ys[0]} ถึง ${ys[ys.length - 1]}</b></div><svg class="kinhist" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="max-width:100%;display:block;margin:4px 0" role="img" aria-label="ประชากรแต่ละเผ่าตามปี">${svg}</svg><div class="tr w">${keyline}</div></div>`;
  };
  const rf = refreshForm; refreshForm = function () { rf(); try { fill(); const box = $('cfMove'), E = ECON, c = E && sel ? E.cities.find(x => x.id === sel) : null; if (box && c && !box.hidden) box.insertAdjacentHTML('beforeend', kinChart(c)); } catch (err) { console.error('cfMove', err); } };
}

// ---- the race card: its ways with the cold, and its life on the land ----
{ const kt = kinTrHTML; kinTrHTML = function (o, dis) {
  const on = new Set(copeOf(o)), W = kwildOf(o), S = wildSum(o.id), pick = KINW.pick === o.id;
  return `<div class="tr"><b>${ico('snowflake-1')}รับมือกับหน้าหนาว</b> <small>เลือกได้หลายวิธี</small></div><div class="kcope">`
    + Object.entries(KCOPE).map(([k, [n, ic, f, , why]]) => `<label class="ktr${on.has(k) ? ' on' : ''}" title="${esc(why)}"><input type="checkbox" data-kcope="${k}"${on.has(k) ? ' checked' : ''}${dis}><span>${ico(ic)}<b>${esc(n)}</b><small>${esc(why)}</small></span></label>`).join('') + `</div>`
    + `<div class="tr"><b>${ico('goblin-camp')}อยู่กับธรรมชาติ</b> <small>${S.h ? S.h + ' ช่อง · ราว ' + socN(S.n) + ' คน' : 'ยังไม่มี'}</small></div>`
    + `<div class="btns"><button type="button" class="btn${pick ? ' on' : ''}" data-kwl="pick"${dis}>${pick ? 'กำลังระบายถิ่นในป่า' : 'ระบายถิ่นในป่า'}</button>${S.h ? `<button type="button" class="btn" data-kwl="clear"${dis}>ล้างถิ่นในป่า</button>` : ''}</div>`
    + `<div class="erow kinnum"><label>ความหนาแน่น <select data-kwf="d"${dis}>${[1, 2, 3].map(v => `<option value="${v}"${W.d === v ? ' selected' : ''}>${esc(kwildLabel(v))}</option>`).join('')}</select></label><label>ท่าที <select data-kwf="danger"${dis}>${KWILD_DANGER.map(([v, n]) => `<option value="${v}"${W.danger === v ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select></label></div>`
    + (pick ? `<div class="tr w">ลากบนแผนที่เพื่อวางถิ่นของเผ่านี้นอกชุมชน คลิกขวาลากเพื่อลบ จำนวนคนในแต่ละช่องสุ่มตามความหนาแน่น และมากขึ้นในที่ที่เหมาะกับเผ่า</div>` : '')
    + kt(o, dis);
}; }
$('ecobody').addEventListener('change', e => {
  if (ecoTab !== 'kin' || !editable) return; const el = e.target; if (!el.dataset) return; const d = el.closest('[data-kid]'), o = d ? kinById(d.dataset.kid) : null; if (!o) return;
  if (el.dataset.kcope) { const s = new Set(copeOf(o)); if (el.checked) s.add(el.dataset.kcope); else s.delete(el.dataset.kcope); o.cope = Object.keys(KCOPE).filter(k => s.has(k)); if (!o.cope.length) o.cope = ['hearth']; kinChanged(true); }
  else if (el.dataset.kwf) { const w = kwildOf(o); w[el.dataset.kwf] = +el.value; o.wild = w; KINW.stamp++; kinChanged(true); }
});
$('ecobody').addEventListener('click', e => {
  if (ecoTab !== 'kin' || !editable) return; const b = e.target.closest('[data-kwl]'); if (!b) return; const d = b.closest('[data-kid]'), o = d ? kinById(d.dataset.kid) : null; if (!o) return;
  if (b.dataset.kwl === 'pick') { KINW.pick = KINW.pick === o.id ? null : o.id; if (KINW.pick) { KIN.pick = null; KIN.erase = false; } ecoRender(); requestDraw(); }
  else if (b.dataset.kwl === 'clear') { const was = (ECO.kinw[o.id] || []).slice(); if (!was.length) return; pushOp({ k: 'kinw', id: o.id, a: was, b: [] }); delete ECO.kinw[o.id]; KINW.stamp++; kinChanged(true); }
});
// painting a people's wild hexes: before the peoples' own brush (it would take the right button for itself)
let kinwAct = null;
function kinwPaintAt(e) {
  const [mx, my] = toMap(e.clientX, e.clientY), ids = brushPath(kinwAct, mx, my, KIN.n); if (!ids.length) return; const S = kinwAct.set;
  for (const i of ids) { if (isW(eff(i))) continue; if (kinwAct.erase) S.delete(i); else S.add(i); }
  KINW.stamp++; requestDraw();
}
__on(window, 'pointerdown', e => {
  if (!KINW.pick || mode !== 'econ' || ecoTab !== 'kin' || !editable || spaceDown || e.target !== cv || (e.button !== 0 && e.button !== 2)) return;
  e.stopPropagation(); e.preventDefault(); const id = KINW.pick, was = (ECO.kinw[id] || []).slice(); kinwAct = { id, was, set: new Set(was), erase: e.button === 2 }; kinwPaintAt(e);
}, true);
__on(window, 'pointermove', e => { if (kinwAct) kinwPaintAt(e); });
__on(window, 'pointerup', () => { if (!kinwAct) return; const A = kinwAct; kinwAct = null; const now = [...A.set].sort((a, b) => a - b); if (now.join() === A.was.join()) return; pushOp({ k: 'kinw', id: A.id, a: A.was, b: now }); if (now.length) ECO.kinw[A.id] = now; else delete ECO.kinw[A.id]; KINW.stamp++; kinChanged(false); });
{ const ap = applyOp; applyOp = function (op, dir, fx) { if (op.k !== 'kinw') return ap(op, dir, fx); const L = dir > 0 ? op.b : op.a; if (L.length) ECO.kinw[op.id] = L.slice(); else delete ECO.kinw[op.id]; KINW.stamp++; kinChanged(false); }; }
// a people deleted takes its wild hexes with it
{ const kc = kinChanged; kinChanged = function (t) { for (const id of Object.keys(ECO.kinw)) if (!kinById(id)) delete ECO.kinw[id]; if (KINW.pick && !kinById(KINW.pick)) KINW.pick = null; kc(t); }; }
// the brush's reach shows for the wild hexes too (29zzc)
{ const rn = reachNow; reachNow = function () { if (KINW.pick && mode === 'econ' && ecoTab === 'kin' && cursor && editable && !spaceDown && !(act && act.k === 'pan')) { const h = hexAt(cursor[0], cursor[1]); if (h >= 0) { const o = kinById(KINW.pick), all = brush(h, KIN.n), c = o && /^#[0-9a-f]{6}$/i.test(o.col) ? o.col : '#c8c8c8'; return { h, n: KIN.n, tint: [1, 3, 5].map(k => parseInt(c.slice(k, k + 2), 16)).join(','), cells: all.filter(i => !isW(eff(i))), all: all.length }; } } return rn(); }; }
// on the map: in the peoples' mode and tab, the wild hexes lightly in the people's colour, dotted by how many live there
{ const og = drawOverGround; drawOverGround = function (c, w, h, live) {
  if (og) og(c, w, h, live);
  if (!live || !Object.keys(ECO.kinw).length) return; const show = (mode === 'econ' && ecoTab === 'kin') || (typeof mapModeNow === 'function' && mapModeNow() === 'kin'); if (!show) return;
  const L = wildAll(); if (!L.length) return; c.save();
  const by = new Map(); for (const x of L) (by.get(x.o) || by.set(x.o, []).get(x.o)).push(x);
  for (const [o, xs] of by) {
    c.globalAlpha = 0.22; c.fillStyle = o.col; c.beginPath(); for (const x of xs) hexPath(c, x.h, 1.02); c.fill();
    c.globalAlpha = 0.85; c.fillStyle = o.col; const g = kwildOf(o).danger;
    for (const x of xs) { const k = clamp(Math.round(x.n / 25), 1, 4); for (let j = 0; j < k; j++) { const a = (kinHash(x.h + ':' + j) % 628) / 100, r = DY * 0.28; c.beginPath(); c.arc(CX[x.h] + Math.cos(a) * r, CY[x.h] + Math.sin(a) * r, DY * 0.07, 0, 2 * Math.PI); c.fill(); } }
    if (g >= 2) { c.globalAlpha = 0.5; c.strokeStyle = '#d0443c'; c.lineWidth = DY * 0.05; c.beginPath(); for (const x of xs) hexPath(c, x.h, 0.8); c.stroke(); }
  }
  c.restore();
}; }
// the peoples' own brush and the wild brush are held one at a time
$('ecobody').addEventListener('click', e => { if (ecoTab === 'kin' && e.target.closest('[data-kl="pick"]')) KINW.pick = null; }, true);

// each year of the timeline keeps how many of each people live in each town, for the chart on the community's card
{ const da = dynAdvance; dynAdvance = function (C, E) { const D = da(C, E);
  try { const h = TL.hist.get(C.y); if (h && D.kin) { const ck = {}; for (const c of E.cities) { const x = DYN.city.get(c.id), m = D.kin[c.id], p = (x && x.people) || c.people || 0; if (!m || !(p > 0)) continue; const o = {}; for (const [r, sh] of Object.entries(m)) if (sh > 0) o[r] = Math.round(p * sh); ck[c.id] = o; } h.ck = ck; } } catch (err) { console.error('kin history', err); }
  return D; }; }
// The cold falls on each people by its own way with it (owner, 30 Nov 2026: each race meets the seasons its own way). Where a
// town is short of fuel in the cold, a people that needs the fire dies more than one with thick fur or that went away for
// the winter, and its share of the town falls.
{ const ku = kinUneven; kinUneven = function (id, k, x, m, E, fit, memo) {
  const U = ku(id, k, x, m, E, fit, memo);
  try { const c = E && E.cities[k]; if (!c || U.ids.length < 2) return U; const F = fuelState(c, k); if (!F || !(F.short > 0.05) || !(F.cw > 0.1)) return U;
    const cs = shareBelow(c.h, COLD_T), hm = {}; let mean = 0; for (const r of U.ids) { hm[r] = copeFx(kinById(r), cs).harm; mean += m[r] * hm[r]; }
    const sev = 0.06 * F.short * Math.min(1, F.cw);
    for (const r of U.ids) { const e = sev * (hm[r] - mean); if (Math.abs(e) < 1e-4) continue; U.ex[r] += e; U.why[r].push([e > 0 ? 'หนาวตายมากกว่าเพราะต้องพึ่งไฟแต่เชื้อเพลิงไม่พอ' : 'ทนหนาวได้ดีกว่าตอนเชื้อเพลิงขาด', e]); } } catch (err) { console.error('kin cold', err); }
  return U; }; }
