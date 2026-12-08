// ---------- carriage: what each way costs on this map, what a line can carry, and how it fills (v0.33.0) ----------
// The owner, 1 Dec 2026, on Claude's logistics audit: fix it as recommended. Three of the fixes live here:
//  - each way's cost can be set for one map, from the costs the engine has always used or from the Roman proportions of the
//    ORBIS model (Diocletian's edict: sea 1, river downstream 5, upstream 10, wagon 52), and a river costs more against its
//    current than with it;
//  - a line carries only so much a year: past what its kind of way takes in comfort, each load costs more (no hard wall);
//  - a sea or river line carries more where its ports have the ships the town needs.
const HAULF = [['sea', 'ทะเลและทะเลสาบ', 0.02, 5], ['river', 'แม่น้ำใหญ่', 0.05, 5], ['small', 'แม่น้ำเล็ก (เทียบกับแม่น้ำใหญ่)', 0.2, 5], ['up', 'ทวนน้ำ (เทียบกับขาล่อง)', 1, 5],
  ['quay', 'ขึ้นลงที่ท่าของเมือง', 0.1, 5], ['bank', 'ขึ้นลงริมตลิ่ง', 0.1, 5], ['rail', 'ทางรถไฟ', 0.1, 5], ['road', 'ถนน', 0.1, 5], ['land', 'บกนอกถนน', 0.1, 5],
  ['dens', 'ส่วนลดเมื่อของวิ่งมาก (1 คือลดได้ถึงร้อยละ 25 และ 0 คือปิด)', 0, 2], ['back', 'ส่วนลดขากลับ (1 คือลดได้ถึงร้อยละ 30 และ 0 คือปิด)', 0, 2]];
const HAULP = {
  base: { name: 'ค่าตั้งต้นของโปรแกรม', v: { ...HAUL0 } },
  // Roman: the sea and the rivers brought to the land's cost by the ORBIS proportions, the land left as it is (a cart road
  // already doubles the price of grain in about 460 km, near ORBIS's 300)
  roman: { name: 'สัดส่วนแบบโรมัน (ORBIS)', v: { ...HAUL0, sea: 0.12, river: 0.42, up: 2 } },
};
ECO.haul = { p: 'base', v: { ...HAUL0 } };
function haulApply() { HAULM = { ...HAUL0, ...(ECO.haul && ECO.haul.v || {}) }; }
const hv = (o, k) => o && typeof o[k] === 'number' ? o[k] : 1;
const haulEdited = () => HAULF.some(([k]) => Math.abs(hv(ECO.haul.v, k) - 1) > 1e-9);
// ---- what a line carries in comfort, in loads a year, by kind of way (Claude's numbers, set against the loads the test maps
// and Gresland carry: their busiest lines run at about their comfort, most well under it)
const LCAP = { sea: 60, river: 24, small: 6, rail: 40, road: 10, land: 3 };
const LOADS = new Map();                           // each line's load, smoothed over the years (half last year, half before)
let shipFill = new Map();
function linkCap(L, cities) {
  const sea = Math.max(0, L.wet - L.riv), riv = Math.max(0, L.riv - L.small), sm = L.small, rl = L.rail, rd = L.road, ln = Math.max(0, L.dry - L.rail - L.road), n = sea + riv + sm + rl + rd + ln;
  if (!n) return Infinity;
  const fa = shipFill.get(cities[L.ia].id), fb = shipFill.get(cities[L.ib].id), f = 0.5 + 0.5 * Math.min(1.5, ((fa == null ? 1 : fa) + (fb == null ? 1 : fb)) / 2);   // the ships the ports have
  const wet = x => x * f;
  return n / (sea / wet(LCAP.sea) + riv / wet(LCAP.river) + sm / wet(LCAP.small) + rl / LCAP.rail + rd / LCAP.road + ln / LCAP.land);
}
function linkCong(L, cities) {
  const o = LOADS.get(L.id), v = o ? o.v : 0; if (!(v > 0)) { L.cap = linkCap(L, cities); L.load = 0; L.cong = 1; return 1; }
  const cap = linkCap(L, cities), u = v / cap; L.cap = cap; L.load = u; L.cong = Math.min(10, 1 + u * u); return L.cong;
}
// v0.33.0, the owner's request of 1 Dec 2026 (one trip carries many trades): a line that runs busy costs less a load, for its
// wagons and boats go out full and often, up to a quarter off at half its comfort; past its comfort the crowding takes over, so
// a load's cost runs high when a line is idle, lowest at about a third of its comfort, and climbs when it is crammed. And the way with less on
// it costs less, up to three tenths off when nothing comes back, for the carts and boats go back anyway. Both from the loads
// of the years before, halved each year; both can be set from 0 to 2 in the carriage table. A line that swings all the same
// is held still (loadKeep, v0.48.0).
const DENS = 0.25, DENS_AT = 0.5, BACKD = 0.3, BACK_AT = 0.1;   // the return way counts once a line runs at a tenth of its comfort: carts go out and back on any line in use
function linkShare(L, cities, dir) {
  L.dsc = 0; if (dir > 0) L.bkF = 0; else L.bkB = 0;
  const o = LOADS.get(L.id); if (!o || !(o.v > 0)) return 1;
  const cap = isFinite(L.cap) ? L.cap : linkCap(L, cities); if (!isFinite(cap) || !(cap > 0)) return 1;
  const w = Math.min(1, o.v / cap / DENS_AT); let m = 1;
  if (HOOK.on('density')) { L.dsc = DENS * HAULM.dens * w; m *= 1 - L.dsc; }
  if (HOOK.on('backhaul')) { const mine = dir > 0 ? o.f : o.b, t = o.f + o.b, sh = t > 0 ? mine / t : 0.5, b = BACKD * HAULM.back * Math.min(1, o.v / cap / BACK_AT) * Math.max(0, 1 - 2 * sh); if (dir > 0) L.bkF = b; else L.bkB = b; m *= 1 - b; }
  return Math.max(0.2, m);
}
// what one way of a line costs: its kinds of way, each under the age of the two ends, and as full as it ran
function linkDirCost(L, cities, dir) {
  const c = dir > 0 ? L.cF : L.cB; if (!c) return L.cost;
  let m = { l: 1, w: 1, r: 1, q: 1 };
  if (HOOK.on('eraHaul')) { const a = eraModes(eraC(cities[L.ia])), b = eraModes(eraC(cities[L.ib])); m = { l: (a.l + b.l) / 2, w: (a.w + b.w) / 2, r: (a.r + b.r) / 2, q: (a.q + b.q) / 2 }; }
  const A = cities[L.ia], B = cities[L.ib], pw = HOOK.on('lawWork') ? ((A && A.lx ? A.lx.haul : 1) + (B && B.lx ? B.lx.haul : 1)) / 2 : 1;   // v0.34.0: convicts mend the roads, so the way by land costs less (29zzk)
  const s = (c.w * m.w + c.r * m.r + c.l * m.l * pw + c.q * m.q) * (typeof waterHaul === 'function' ? waterHaul(A, B) : 1); if (!(s > 0)) return L.cost;   // v0.39.0: a town of canals (29zzm)
  return s * (HOOK.on('capacity') ? linkCong(L, cities) : 1) * linkShare(L, cities, dir);
}
// before the year: the ships each port had last year; after it: each line's load
{ const ec = econCompute; econCompute = function () {
  shipFill = new Map(); const E0 = ECON; if (E0 && E0.MK) E0.cities.forEach((c, k) => { const m = E0.MK[k].ships; if (m && m[1] > 0.01) shipFill.set(c.id, clamp((m[0] - m[3] + m[2]) / m[1], 0, 1.5)); });
  haulApply(); SETTLE.moved = 0;
  const r = ec.apply(this, arguments);
  try { if (ECON && ECON.links) { const seen = new Set(); for (const L of ECON.links) { seen.add(L.id); loadKeep(L); } for (const id of [...LOADS.keys()]) if (!seen.has(id)) LOADS.delete(id); } } catch (e) { console.error('loads', e); }
  // v0.48.0: a map just opened can be worked a round or two more while its kept loads and heating splits still move, so the
  // first edit shows what it changed and not the end of the opening (on the scaled test map: up to 4.5% in well-being
  // otherwise). Off unless asked (SETTLE.on): on Gresland it cost 4.6 seconds of freezes at every opening and did not bring
  // the numbers to rest, as its 397 lines still set each other off.
  if (!tlQuiet) { SETTLE.n++; if (SETTLE.on && SETTLE.n < 5 && SETTLE.moved > 0) scheduleEcon(120); }
  return r; }; }
const SETTLE = { n: 0, moved: 0, on: false };                 // workings since the map was opened, and how many kept loads or splits moved in this one
// v0.48.0: a line that swings is held still. The return-way discount falls as the return way fills, and a load is all or
// nothing: where one load rides only for the discount, its riding takes the discount away, it leaves, the discount comes back,
// and it rides again. Halving each year did not stop that: the kept load ends up going round a third of the jump above and
// below where the discount turns (the audit of 7 Dec 2026: with nothing changed, the well-being of 42 of 44 communities on the
// test map went back and forth by up to 7.3% from one working to the next, for ever). So a line whose load went one way and
// then came back the other is held where it stands: its kept load stops following, the costs it gives stop moving, and what
// it carries settles, somewhere in the band it was swinging over. It follows again only when what it carries leaves that band
// by a twentieth of the band's top, the same way on two workings running: a change from outside (a new road, a new town, a
// line that grew). A line that only climbs or only falls toward its level is never held.
const LOAD_SEES = 1e-4, LOAD_FREES = 0.05;
// how much of the kept load stays from before: half when the timeline works the years in between one after another, where the
// years are a history and trade keeps its habits; none when the year shown is worked again, where working it again is only the
// way to its settled state and the halving only drew that out (on the scaled test map numbers still moved by 6% at the eighth
// working with nothing changed)
const LOAD_KEEP = () => !HOOK.on('loadHalf') || tlQuiet ? 0.5 : 0;
function loadKeep(L) {
  const o = LOADS.get(L.id), v = L.vol, d = L.fwd - L.back;
  if (o == null) { LOADS.set(L.id, { v, f: L.fwd, b: L.back, pv: v, pd: d, dv: 0, dd: 0, hold: 0 }); return; }
  const size = Math.max(1e-3, v, o.pv), sees = x => Math.abs(x) > LOAD_SEES * size, dv = sees(v - o.pv) ? v - o.pv : 0, dd = sees(d - o.pd) ? d - o.pd : 0;
  if (o.hold && !HOOK.on('loadHold')) { o.hold = 0; o.dv = 0; o.dd = 0; }   // the rule switched off lets go of what it held
  if (o.hold) {
    const m = LOAD_FREES * Math.max(1e-3, o.hi, Math.abs(o.dlo), Math.abs(o.dhi)), out = (x, lo, hi) => x > hi + m ? 1 : x < lo - m ? -1 : 0;
    const way = out(v, o.lo, o.hi) || 2 * out(d, o.dlo, o.dhi);
    if (way && way === o.hw) { o.hold = 0; o.hw = 0; o.dv = 0; o.dd = 0; } else o.hw = way;
  } else if (HOOK.on('loadHold') && (dv * o.dv < 0 || dd * o.dd < 0)) { o.hold = 1; o.hw = 0; o.lo = Math.min(v, o.pv); o.hi = Math.max(v, o.pv); o.dlo = Math.min(d, o.pd); o.dhi = Math.max(d, o.pd); }
  if (!o.hold) { const k = LOAD_KEEP(), v0 = o.v; o.v = k * o.v + (1 - k) * v; o.f = k * o.f + (1 - k) * L.fwd; o.b = k * o.b + (1 - k) * L.back; o.dv = dv; o.dd = dd; if (Math.abs(o.v - v0) > LOAD_FREES * Math.max(0.05, v0)) SETTLE.moved++; }
  o.pv = v; o.pd = d;
}
// what a stop is a stretch of, for its card (11)
function stopWhy(L) { const M = ECON && ECON.links.find(x => x.id === L.on); return M ? tf('ช่วงหนึ่งของ@1 @2 ถึง @3 ที่ผ่านชุมชนนี้ ชุมชนจึงขึ้นลงของบนเส้นนั้นได้', linkName(M), ECON.cities[M.ia].name, ECON.cities[M.ib].name) : 'ช่วงหนึ่งของเส้นที่ผ่านชุมชนนี้'; }
// ---- the line's card: how full it runs, and a railway an age has not reached
{ const tl = tradeLinkHTML; tradeLinkHTML = function (L) {
  let h = tl(L); if (!L || L.fail || !ECON) return h;
  const A = ECON.cities[L.ia], B = ECON.cities[L.ib];
  if (isFinite(L.cap) && L.load != null) h += `<div class="tr${L.load > 1 ? ' mine' : ' w'}">${esc(tf('รับได้สบาย ๆ ราว @1 หน่วยต่อปี ปีก่อนใช้ไปร้อยละ @2', fmtL(L.cap), Math.round(100 * L.load)))}${L.cong > 1.05 ? esc(tf(' ทางแน่น ค่าขนเพิ่มร้อยละ @1', Math.round(100 * (L.cong - 1)))) : ''}</div>`;
  if (L.dsc > 0.005) h += `<div class="tr w">${esc(tf('ของวิ่งมาก เกวียนและเรือออกเต็มลำ ค่าขนลดร้อยละ @1', Math.round(100 * L.dsc)))}</div>`;
  for (const [b, X] of [[L.bkF, A], [L.bkB, B]]) if (b > 0.005) h += `<div class="tr w">${esc(tf('ขากลับจาก@1 ของน้อยกว่า ลดอีกร้อยละ @2', X.name, Math.round(100 * b)))}</div>`;
  if (L.rail > 0 && (eraNoRail(A) || eraNoRail(B))) h += `<div class="tr mine">ทางรถไฟช่วงนี้อยู่ในรัฐที่ยังไม่ถึงยุคที่มีทางรถไฟ คิดราคาเท่าถนนหลวง</div>`;
  if (L.cF && L.cB && Math.abs(L.cF.w - L.cB.w) > 0.01) h += `<div class="tr w">${esc(tf('ทางน้ำขาไป @1 ขากลับ @2 (ทวนน้ำแพงกว่า)', fmtL(L.cF.w), fmtL(L.cB.w)))}</div>`;
  return h; }; }
// ---- the table, at the top of the classes of goods
function haulHTML() {
  const dis = editable ? '' : ' disabled', H = ECO.haul, p = HAULP[H.p] ? H.p : 'custom';
  const pick = `<select data-haulp${dis}>${Object.entries(HAULP).map(([k, x]) => `<option value="${k}"${k === p ? ' selected' : ''}>${x.name}</option>`).join('')}<option value="custom"${p === 'custom' ? ' selected' : ''}>กำหนดเอง</option></select>`;
  const rows = HAULF.map(([k, lab, lo, hi]) => ecoIn(lab, `<input type="number" style="width:6em" data-haul="${k}" min="${lo}" max="${hi}" step="0.01" value="${hv(H.v, k)}"${dis}>`)).join('');
  const body = `<p class="note">ตัวคูณต้นทุนการขนส่งของแต่ละทางบนแผนที่นี้ 1 คือค่าตั้งต้นของโปรแกรม สัดส่วนแบบโรมันมาจากแบบจำลอง ORBIS ของ Stanford ที่คิดจากกฎหมายราคาของจักรพรรดิไดโอคลีเชียน ทะเลถูกที่สุด แม่น้ำแพงกว่าราว 5 เท่า ทวนน้ำ 10 เท่า และรถม้าบนบกราว 52 เท่า ทางน้ำที่ทวนกระแสรู้ทิศจากปากแม่น้ำ แม่น้ำที่วาดเองให้วาดจากต้นน้ำไปปลายน้ำ</p><p class="note">เส้นที่มีของวิ่งมากคิดค่าขนต่อหน่วยถูกลง เพราะเกวียนและเรือออกเต็มลำและออกถี่ ส่วนทิศที่มีของน้อยกว่าคิดถูกลงอีก เพราะเกวียนและเรือต้องกลับอยู่แล้ว คิดจากของที่วิ่งในปีก่อน ๆ ตั้ง 0 เพื่อปิด</p>`
    + ecoIn('ชุดค่า', pick) + rows;
  return efold('haul', 'ค่าขนส่งของแผนที่นี้', haulEdited() ? (HAULP[p] ? HAULP[p].name : 'กำหนดเอง') : 'ค่าตั้งต้น', body, false);
}
{ const ch = ecoCatsHTML; ecoCatsHTML = function () { return haulHTML() + ch(); }; }
$('ecobody').addEventListener('change', e => {
  const el = e.target; if (!editable || !el.dataset || (el.dataset.haul == null && el.dataset.haulp == null)) return;
  if (el.dataset.haulp != null) { const P = HAULP[el.value]; if (!P) return; ECO.haul = { p: el.value, v: { ...P.v } }; }
  else { const F = HAULF.find(f => f[0] === el.dataset.haul), v = parseFloat(el.value); if (!F || !isFinite(v)) return; ECO.haul.v[F[0]] = clamp(v, F[2], F[3]); ECO.haul.p = Object.keys(HAULP).find(k => HAULF.every(([q]) => Math.abs(hv(HAULP[k].v, q) - hv(ECO.haul.v, q)) < 1e-9)) || 'custom'; }
  haulApply(); ecoChanged(true); ecoRender();
});
{ const sr = ecoSerial; ecoSerial = function () { const o = sr(); if (haulEdited()) o.haul = JSON.parse(JSON.stringify(ECO.haul)); return o; }; }
{ const ld = ecoLoad; ecoLoad = function (b) {
  const r = b && b.haul && typeof b.haul === 'object' ? b.haul : {}, v = { ...HAUL0 };
  for (const [k, , lo, hi] of HAULF) if (r.v && typeof r.v[k] === 'number' && isFinite(r.v[k])) v[k] = clamp(r.v[k], lo, hi);
  ECO.haul = { p: HAULP[r.p] ? r.p : 'custom', v }; if (!Object.keys(HAULP).some(k => k === ECO.haul.p)) ECO.haul.p = Object.keys(HAULP).find(k => HAULF.every(([q]) => Math.abs(hv(HAULP[k].v, q) - v[q]) < 1e-9)) || 'custom';
  haulApply(); SETTLE.n = 0; ld(b); }; }   // v0.48.0: the kept loads stay through an undo or a friend's change (29yh); a new map starts with none
// ---- the network kept from year to year (v0.33.0, Claude's fix 6 of the logistics audit) ----
// The lines were laid anew every year though nothing they rest on had moved: a year of the extra-large test world spent two of
// its five seconds on them. Now they are kept while everything they rest on is the same: the towns and their ranks and quays,
// the user's lines, centres and parents, the ground, the roads and railways, the rivers and lanes, ice, walls, the states and
// their quarrels, the carriage table, the hex's size and the switches. A line kept is a fresh copy, with this year's loads empty.
const netHash = (h, x) => Math.imul(h ^ x, 16777619) >>> 0;
function netSig(cities) {
  let h = 2166136261;
  const str = s => { s = String(s); for (let i = 0; i < s.length; i++) h = netHash(h, s.charCodeAt(i)); };
  const arr = a => { for (let i = 0; i < a.length; i++) h = netHash(h, (a[i] * 1024) | 0); };
  for (const c of cities) str(c.id + ':' + c.h + ':' + hubRank(c) + ':' + (c.port || 0) + ':' + (c.st || '') + ';');
  str(JSON.stringify([...ED.tlinks]) + JSON.stringify([...ED.tlhid]) + JSON.stringify([...ED.tparent]) + JSON.stringify([...ED.hubs]));
  for (let i = 0; i < N; i++) h = netHash(h, eff(i).charCodeAt(0));
  for (const k of RDE) h = netHash(h, k); for (const k of RAILE) h = netHash(h, k ^ 0x5bd1e995);
  arr(RDH); arr(NAVR); arr(RIVM); arr(CANM); arr(RIVD); arr(LANE); arr(ICEF); arr(ICEX); arr(EDGEC); arr(NEARC); str(typeof ZO === 'string' ? ZO : '');
  str(ECO.cells.join ? ECO.cells.join('') : ECO.cells); str(JSON.stringify(ECO.states.map(s => [s.id, s.sys, s.rel])));
  str(JSON.stringify(HAULM) + EMAX + ':' + ECOX.km + ':' + RAIL_STEP + ':' + TU('rivalStep') + ':' + [...HOOK.off].join(','));
  return h;
}
let NETC = null;
{ const en = eNetwork; eNetwork = function (cities) {
  if (!HOOK.on('netCache')) { NETC = null; return en(cities); }
  const sig = netSig(cities), idx = new Map(cities.map((c, k) => [c.id, k]));
  if (NETC && NETC.sig === sig && cities.length === NETC.n) {
    cities.forEach(c => { const o = NETC.cs.get(c.id); if (!o) return; c.rank = o.rank; c.chosen = o.chosen; c.hub = o.hub; c.stop = o.stop; c.mesh = o.mesh; c.home = o.home != null && idx.has(o.home) ? idx.get(o.home) : -1; });
    NETC.hits++; HOOK.on('localLinks'); HOOK.on('passStops');   // the kept lines hold the local tracks laid with them
    return NETC.links.map(L => Object.assign({}, L, { ia: idx.get(L.a), ib: idx.get(L.b), vol: 0, fwd: 0, back: 0, goods: new Map(), cats: new Map(), cdir: new Map() }));
  }
  const out = en(cities);
  NETC = { sig, n: cities.length, hits: 0, links: out.map(L => Object.assign({}, L)), cs: new Map(cities.map(c => [c.id, { rank: c.rank, chosen: c.chosen, hub: c.hub, stop: c.stop, mesh: c.mesh, home: c.home >= 0 ? cities[c.home].id : null }])) };
  return out; }; }
