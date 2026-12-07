
// ---------- the timeline: a span of years, edits dated by year, and an economy carried from year to year (v0.23.0) ----------
// The owner asked (28 Nov 2026) for a span of years the user sets, the map's data changed year by year, and a year shown as
// it stood when the slider reaches it; with it, three things the single year could not hold: works that grow where prices
// pay (supply answering price), stores held back or let go as prices move (hoarding), and money with its price level
// (inflation). He chose: an edit made in a year holds from that year on until another edit changes it; only the edits are
// kept, never a copy of each year; the economy keeps a resting point every ten years and reuses the roads when the map
// stands still; and the years are worked out one at a time with the page still answering. Money comes from precious metal
// dug and coined, and from states that print when they spend more than they take in.
//
// The record: base, the whole map as it stood in the first year (every document the map saves), and keys, year → for each
// document the difference from the year before, in the room's own form of a difference (net.js): letter by letter for the
// terrain and the land of states, thing by thing for lists with an id, key by key for plain objects. A year's map is the base
// with every difference up to that year laid on in order; an edit made in a year is that year's difference, worked out
// against the year before, so what later years changed still lies on top of it.
const SYNCF = MME.sync || null;
// In a room (the owner asked, 28 Nov 2026): the owner of the map alone turns the timeline on or off, sets its span, moves the
// year and writes the record. A friend sees the year and the bar, edits the map of that year as always, and the owner's page
// files every edit it takes in, a friend's as well as its own, so two people editing one year never overwrite each other's
// record. Before the year moves the owner asks the room to send what it has not yet sent, and waits for the answers (two
// seconds at most, on a poor line up to six): an edit made in one year does not land in the next.
const tlGuest = () => !!(ENV.room && ENV.room.role && ENV.room.role !== 'host');
const TLDOCS = () => [...Object.keys(DOCS), 'economy', 'climate'];
let TL = { on: false, from: 1000, to: 1100, cur: 1000, base: null, keys: {} };
let tlLoaded = false, tlDirty = false, tlSaving = false, tlT = 0, tlBusy = 0, tlRecT = 0, tlFoldC = null;
const tlJ = v => JSON.stringify(v === undefined ? null : v);
const tlClone = v => v == null ? null : JSON.parse(JSON.stringify(v));
function tlNow() { const o = {}; for (const k of Object.keys(DOCS)) o[k] = tlClone(serial(k)); o.economy = tlClone(ecoSerial()); o.climate = tlClone(clSerial()); return o; }
const tlYears = () => Object.keys(TL.keys).map(Number).filter(Number.isFinite).sort((a, b) => a - b);
function tlApply(s, p) { const o = { ...s }; for (const k in p) if (SYNCF) o[k] = SYNCF.patch(k, s[k], p[k]); return o; }
function tlDiff(a, b) { const p = {}; for (const k of TLDOCS()) { if (tlJ(a[k]) === tlJ(b[k])) continue; const d = SYNCF.diff(k, a[k], b[k]); if (!SYNCF.empty(d)) p[k] = d; } return p; }
function tlFold(y, before) {                       // the map as it stood in year y (before: without that year's own edits)
  if (!TL.base) return null;
  const key = y + (before ? 'b' : '');
  if (tlFoldC && tlFoldC.key === key) return tlFoldC.s;
  let s = TL.base; for (const yy of tlYears()) { if (yy > y || (before && yy === y)) break; s = tlApply(s, TL.keys[yy]); }
  tlFoldC = { key, s }; return s;
}
// ---- keeping the record ----
// keys travel as ks, one entry per year and document ('1010|economy'), so a room sends again only the piece that changed
const tlSerial = () => { const ks = {}; for (const [y, p] of Object.entries(TL.keys)) for (const [k, d] of Object.entries(p)) ks[y + '|' + k] = d; return { v: 2, on: TL.on, from: TL.from, to: TL.to, cur: TL.cur, base: TL.base, ks, ...(TL.events && TL.events.length ? { ev: TL.events } : {}) }; };   // v0.25.0: the owner's events (29zq)
function tlLoad(b) {
  b = b && typeof b === 'object' ? b : {};
  const yr = (v, d) => Number.isFinite(+v) ? Math.round(clamp(+v, -99999, 99999)) : d;
  TL.on = !!b.on && !!b.base; TL.from = yr(b.from, 1000); TL.to = Math.max(TL.from + 1, yr(b.to, TL.from + 100)); TL.cur = clamp(yr(b.cur, TL.from), TL.from, TL.to);
  const old = { from: TL.from, base: TL.base, keys: TL.keys };
  TL.base = b.base && typeof b.base === 'object' ? b.base : null; TL.keys = {};
  for (const [y, p] of Object.entries(b.keys || {})) if (Number.isFinite(+y) && p && typeof p === 'object') TL.keys[Math.round(+y)] = p;   // as v1 kept them
  for (const [yk, d] of Object.entries(b.ks || {})) { const [y, k] = yk.split('|'); if (!Number.isFinite(+y) || !k || !d || typeof d !== 'object') continue; (TL.keys[Math.round(+y)] || (TL.keys[Math.round(+y)] = {}))[k] = d; }
  tlFoldC = null;
  // what was worked out stays good up to the first year whose record changed (a friend's page hears every record the owner writes)
  if (old.from !== TL.from || tlJ(old.base) !== tlJ(TL.base)) SIMK.clear();
  else { const ys = new Set([...Object.keys(old.keys), ...Object.keys(TL.keys)]); let first = Infinity; for (const y of ys) if (tlJ(old.keys[y]) !== tlJ(TL.keys[y])) first = Math.min(first, +y); if (first < Infinity) simForget(first); }
}
async function tlSaveNow() { if (!ENV.db || !tlLoaded || !tlDirty || tlSaving || tlGuest()) return; if (simBusy()) { clearTimeout(tlT); tlT = setTimeout(tlSaveNow, 400); return; } tlSaving = true; tlDirty = false; try { await ENV.db.doc('map/timeline').set(tlSerial()); } catch (err) { tlDirty = true; } tlSaving = false; if (tlDirty) tlSaveNow(); }
function tlChanged() { tlDirty = true; clearTimeout(tlT); tlT = setTimeout(tlSaveNow, ENV.saveDelay || 500); tlRender(); }
if (ENV.db) ENV.db.doc('map/timeline').onSnapshot(s => {
  if (tlLoaded && (tlDirty || tlSaving)) return false;
  if (simBusy()) return false;                       // taken once the years in between are done
  const had = tlLoaded, was = TL.cur, on0 = TL.on; tlLoaded = true; tlLoad(s && s.exists ? s.data() : null);
  if (had && tlGuest() && (TL.cur !== was || TL.on !== on0)) tlFollow();   // the owner moved the year: the map of it comes as the owner's edits do
  tlRender(); return true;
}); else tlLoaded = true;
// every edit, of the ground or the economy or the climate, is the current year's: worked out a moment after it settles
function tlTouch() { if (!TL.on || tlBusy || !TL.base || tlGuest()) return; clearTimeout(tlRecT); tlRecT = setTimeout(tlRecord, 600); }
function tlRecord() {
  clearTimeout(tlRecT); tlRecT = 0; if (!TL.on || tlBusy || !TL.base || !SYNCF || tlGuest() || simBusy()) return;
  const now = tlNow(), prev = tlFold(TL.cur, true), d = tlDiff(prev, now);   // the first year too keeps its edits apart: the start is written once
  if (Object.keys(d).length) TL.keys[TL.cur] = d; else delete TL.keys[TL.cur];
  tlFoldC = null; simForget(TL.cur); tlChanged();
}
{ const st = settle; settle = function (fx) { st(fx); tlTouch(); }; }
{ const ec = ecoChanged; ecoChanged = function (t) { ec(t); tlTouch(); }; }
{ const cc = clChanged; clChanged = function () { cc(); tlTouch(); }; }
for (const k of ['eco', 'clim']) { const S = SIDE[k], ld = S.load; S.load = b => { ld(b); tlTouch(); }; }
// what the room brings in is filed too, on the owner's page: a friend's edits come as documents, not as strokes
{ const al = afterLoad; afterLoad = function (k) { al(k); tlTouch(); }; }
{ const ld = ecoLoad; ecoLoad = function (b) { ld(b); tlTouch(); }; }
{ const ld = clLoad; clLoad = function (b) { ld(b); tlTouch(); }; }
// ---- showing a year ----
let tlQuiet = false;                              // while the years in between are worked out: no drawing, no saving, no rebuild
function tlLoadState(S, live) {
  live = live || tlNow(); tlBusy++;
  try {
    for (const k of Object.keys(DOCS)) if (tlJ(S[k]) !== tlJ(live[k])) { loadDoc(k, tlClone(S[k])); afterLoad(k); if (!tlQuiet) scheduleSave(k); }
    if (tlJ(S.economy) !== tlJ(live.economy)) { ecoLoad(tlClone(S.economy)); if (!tlQuiet) { ecoDirty = true; clearTimeout(ecoT); ecoT = setTimeout(ecoSaveNow, 300); } }
    if (tlJ(S.climate) !== tlJ(live.climate)) { clLoad(tlClone(S.climate)); CL_DIRTY = true; CL_BK = null; if (!tlQuiet) { clDirty = true; clearTimeout(clT); clT = setTimeout(clSaveNow, 300); } }
  } finally { tlBusy--; }
}
let tlMoving = false;
async function tlShow(y) {                         // move to a year: its map at once, its economy as the years before it allow
  if (!TL.on || !TL.base || tlGuest() || tlMoving) return;
  y = clamp(Math.round(y), TL.from, TL.to);
  if (simRun && simRun.y !== y) simStop(true);
  if (ENV.room && ENV.room.hold) { tlMoving = true; tlRender(); try { await ENV.room.hold(6000); } catch (err) { /* the room answers or not: six seconds at most */ } tlMoving = false; }
  if (tlRecT) tlRecord();
  const S = tlFold(y); tlLoadState(S);
  TL.cur = y; simSkip = null; tlClearSteps(); tlChanged();
  // the year's map goes out at once, before any run through the years: a friend then edits the year shown, and the owner's later
  // saves never carry an older year over a friend's edit
  try { await tlFlush(); } catch (err) { console.error(err); }
  scheduleEcon(60); ecoRender(); renderClimCard(); requestDraw();
}
async function tlFlush() {
  for (const k of Object.keys(DOCS)) { clearTimeout(saveT[k]); if (dirty[k] && !saving[k]) await save(k); }
  await ecoFlush(); clearTimeout(clT); await clSaveNow(); clearTimeout(tlT); await tlSaveNow();
}
function tlClearSteps() { undoS.length = 0; redoS.length = 0; updateHistory(); for (const k of ['eco', 'clim']) if (SIDE[k]) sideSeen(k); }
// a friend's page: the owner moved the year (or turned the timeline on or off); the map arrives as the owner's edits
function tlFollow() { if (simRun) simStop(true); simSkip = null; tlClearSteps(); tlHoldOff(); scheduleEcon(60); ecoRender(); requestDraw(); }
// a friend's page, asked by the owner to send what it has: the map waits a moment, then the year moves
let tlHoldT = 0;
function tlHoldOn() { tlVeil.hidden = false; tlVeil.innerHTML = '<div class="tlvbox"><b>เจ้าของแผนที่กำลังเปลี่ยนปี</b><span>รอสักครู่ กำลังส่งงานที่แก้ไว้ให้เจ้าของ</span></div>'; clearTimeout(tlHoldT); tlHoldT = setTimeout(tlHoldOff, 15000); }   // until the owner's new year arrives (tlFollow), fifteen seconds at most
function tlHoldOff() { clearTimeout(tlHoldT); tlHoldT = 0; if (!simRun || !simRun.load) tlVeil.hidden = true; }
// ---- the economy carried from year to year ----
// What a year hands the next (Claude's numbers, each in the numbers tab under หลายปี):
//   works     a city's output of a class grows by a share of how far its price stood above the base (simGrow), and shrinks
//             where it stood below, at most 8% a year up and 6% down; between half and twice what the ground gives, and no more
//             than 1.35 times for what the fields and the herds give, since the land is what it is. Workshops the same way.
//   stores    what a city could not sell goes into store, and spoils: food fast (a third of the meat and fish kept, four
//             fifths of the grain), metal and cloth slowly. Each year a share of the store comes to market: half, less when
//             the price has been rising (simHoard: a merchant holds back for a dearer year), more when it has been falling.
//             A store holds no more than two years of the city's own need.
//   money     each state starts with as much money as a year of its output. Half the worth of the precious metal it digs is
//             coined (simMint), a share of its trade surplus comes in as coin and its deficit goes out (simSpecie), and a state
//             that prints spends what its treasury lacks in new money (simPrint). Its price level follows money over output,
//             halfway each year; inflation is the change. Inflation past 5% a year costs well-being (up to 8), deflation past
//             5% costs less (up to 4).
Object.assign(ETUNE, {
  simGrow: [0.15, 0, 1, 0.01, 'การผลิตโตปีละเท่านี้ของส่วนที่ราคาเกินราคาฐาน (และหดเมื่อราคาต่ำ)', 'หลายปี'],
  simHoard: [0.8, 0, 3, 0.05, 'พ่อค้ากักของเมื่อราคากำลังขึ้น: ยิ่งสูงยิ่งกักมาก', 'หลายปี'],
  simMint: [0.5, 0, 1, 0.05, 'ส่วนของมูลค่าโลหะมีค่าที่ขุดได้ที่กลายเป็นเหรียญ', 'หลายปี'],
  simSpecie: [0.3, 0, 1, 0.05, 'ส่วนของดุลการค้าที่ไหลเข้าออกเป็นเหรียญ', 'หลายปี'],
  simPrint: [1, 0, 2, 0.05, 'รัฐที่พิมพ์เงินพิมพ์เท่านี้ของเงินที่คลังขาด', 'หลายปี'],
});
let storeCap = (c, cat, need) => 2 * need + 0.5, storeKeep = (c, cat, k) => k;
const SIMKEEP = { grain: 0.8, protein: 0.35, salt: 0.95, herbs: 0.7, livestock: 0.8, food: 0.75, drink: 0.85, feed: 0.7, fert: 0.9 };
const SIMLAND = new Set(['grain', 'protein', 'livestock']);
const EPRINT = { auto: ['ตามระบอบ', null], never: ['ไม่พิมพ์', 0], deficit: ['พิมพ์เมื่อขาดดุล', 1] };
const PRINTGOV = new Set(['absmon', 'empire', 'junta', 'khanate', 'theocracy']);
const simPrints = s => !s ? 0 : EPRINT[s.print] && s.print !== 'auto' ? EPRINT[s.print][1] : PRINTGOV.has(s.gov) ? 1 : 0;
let SIMC = null, simLag = null;
const simBusy = () => !!(simRun && simRun.load);      // loading the maps of other years: saving and taking the room's documents wait                    // simLag: last year's answers of the states, for a year on the way (29g)                                   // what the year being worked out was handed
const SIMK = new Map();                            // year → what that year was handed: every tenth year, and the latest
const simNeutral = y => ({ y, cap: {}, capM: {}, stock: {}, rf: {}, lp: {}, money: {} });
function simForget(y) { for (const k of [...SIMK.keys()]) if (k > y) SIMK.delete(k); }
const simRound = v => Math.round(v * 1000) / 1000;
// the year's goods: the works as grown, and what the stores let go
{ const sr = socRich; socRich = function (cities, prod) {
  const C = TL.on ? SIMC : null;
  if (C) cities.forEach((c, k) => {
    const cap = C.cap[c.id], st = C.stock[c.id], rf = C.rf[c.id] || {};
    if (cap) for (const [id, v] of [...prod[k]]) { const f = cap[catOf(id)]; if (f && ERAW.includes(catOf(id))) prod[k].set(id, v * f); }
    if (st) for (const [cat, q] of Object.entries(st)) { const r = q * (rf[cat] != null ? rf[cat] : 0.5); if (r > 0.01 && ECAT[cat]) prod[k].set(cat + ':stock', r); }
  });
  return sr(cities, prod);
}; }
{ const sm = socMake; socMake = function (c, m) { const v = sm(c, m), C = TL.on ? SIMC : null, f = C && C.capM[c.id] && C.capM[c.id][m]; return f ? v * f : v; }; }
function simAdvance(C, E) {
  const N = simNeutral(C.y + 1), rows = ecoIncome(ecoGdp()), per = ECO.central.per;
  E.cities.forEach((c, k) => {
    const id = c.id, cap0 = C.cap[id] || {}, capM0 = C.capM[id] || {}, st0 = C.stock[id] || {}, rf0 = C.rf[id] || {}, lp0 = C.lp[id] || {};
    const cap = {}, capM = {}, stock = {}, rf = {}, lp = {};
    const grow = (f0, p, lim) => clamp((f0 || 1) * (1 + clamp(TU('simGrow') * (p - 1), -0.06, 0.08)), 0.5, lim);
    for (const cat of ECATS) {
      const mk = E.MK[k][cat]; if (!mk || ECAT[cat].people) continue; const p = E.P1[k][cat] || 1; lp[cat] = simRound(p);
      if (ECAT[cat].made) { if (E.plan[k][cat] > 0) { const f = grow(capM0[cat], p, 2); if (Math.abs(f - 1) > 0.004) capM[cat] = simRound(f); } }
      else if (mk[0] - (st0[cat] || 0) > 0.01) { const f = grow(cap0[cat], p, SIMLAND.has(cat) ? 1.35 : 2); if (Math.abs(f - 1) > 0.004) cap[cat] = simRound(f); }
      // the store: what was held back, and what did not sell, less what spoiled
      const held = (st0[cat] || 0) * (1 - (rf0[cat] != null ? rf0[cat] : 0.5));
      let unsold = 0; for (const [gid, x] of E.left[k]) if (x > 0 && catOf(gid) === cat) unsold += x;
      const s = Math.min(storeCap(c, cat, mk[1] || 0), (held + unsold) * storeKeep(c, cat, SIMKEEP[cat] != null ? SIMKEEP[cat] : 0.9));   // v0.27.0: what the town's stores hold and keep (29zy)
      if (s > 0.02) { stock[cat] = simRound(s); const p0 = lp0[cat] || p; rf[cat] = simRound(clamp(0.5 - TU('simHoard') * (p - p0) / Math.max(0.5, p0), 0.1, 0.9)); }
    }
    if (Object.keys(cap).length) N.cap[id] = cap; if (Object.keys(capM).length) N.capM[id] = capM; if (Object.keys(stock).length) { N.stock[id] = stock; N.rf[id] = rf; } N.lp[id] = lp;
  });
  // money: each state's
  const by = new Map(); rows.forEach((r, k) => { if (!r.s) return; const o = by.get(r.s.id) || { s: r.s, y: 0, metal: 0 }; o.y += r.gdp; const mk = E.MK[k].rare; if (mk) o.metal += mk[0] * (E.P1[k].rare || 1) * ECAT.rare.v * catPV(E, k, 'rare') * per; by.set(r.s.id, o); });
  for (const [sid, o] of by) {
    const m0 = C.money[sid], b = SOC && SOC.books ? SOC.books.get(sid) : null, F = typeof FISC !== 'undefined' && FISC.st ? FISC.st.get(sid) : null;
    const M = m0 ? m0.M : o.y, M0 = m0 ? m0.M0 : o.y, Y0 = m0 ? m0.Y0 : o.y, L = m0 ? m0.L : 1;
    const mint = TU('simMint') * o.metal, specie = TU('simSpecie') * (b ? b.net || 0 : 0), print = simPrints(o.s) * TU('simPrint') * Math.max(0, -(F ? F.treasury || 0 : 0));
    const M1 = Math.max(0.2 * M0, M + mint + specie + print), Lt = (M1 / Math.max(1e-9, M0)) / (Math.max(1e-9, o.y) / Math.max(1e-9, Y0)), L1 = clamp(L + 0.5 * (Lt - L), 0.05, 1e6);
    N.money[sid] = { M: M1, M0, Y0, L: L1, infl: L1 / L - 1, mint, specie, print, y: o.y };
  }
  return N;
}
// inflation is felt
{ const sa = socApply; socApply = function (rows) {
  const out = sa(rows); const C = TL.on ? SIMC : null; if (!C) return out;
  for (const r of rows) { const m = r.s && C.money[r.s.id]; if (!m || !m.infl) continue; const i = m.infl, w = i > 0.05 ? -Math.min(8, 40 * (i - 0.05)) : i < -0.05 ? -Math.min(4, 20 * (-i - 0.05)) : 0;
    if (w) { r.well = clamp(r.well + w, 0, 100); if (r.wellWhy) r.wellWhy.push([i > 0 ? 'เงินเฟ้อ' : 'เงินฝืด', Math.round(w * 10) / 10]); } }
  return out;
}; }
// the years in between, one at a time, the page answering between them; the map drawn and saved only at the end
let simRun = null;
{ const ec = econCompute; econCompute = function () {
  if (!TL.on || !TL.base || tlQuiet) return ec();
  const y = TL.cur, C = SIMK.get(y) || (y === TL.from ? simNeutral(y) : null);
  if (C) { SIMC = C; const E = ec(); try { const nx = simAdvance(C, E); SIMK.set(y, C); if (!SIMK.has(y + 1)) SIMK.set(y + 1, nx); E.sim = { C, next: nx }; } catch (err) { console.error('years', err); } return E; }
  if (simSkip === y) { let t0 = TL.from; for (const k of SIMK.keys()) if (k <= y && k > t0) t0 = k; SIMC = SIMK.get(t0) || simNeutral(TL.from); return ec(); }
  simStart(y); return ECON || ec();
}; }
let simSkip = null;
function simStart(y) {
  if (simRun && simRun.y === y) return; if (simRun) simRun.stop = true;
  let t0 = TL.from; for (const k of SIMK.keys()) if (k <= y && k > t0) t0 = k;
  // the map differs on the way: the run loads it, so the page waits. A friend's page never does: it works the years in between on
  // the map it holds, so it never stops to wait and never holds back a friend's edit; its carried numbers may differ a little
  const load = !tlGuest() && tlYears().some(k => k > t0 && k <= y);
  const R = simRun = { y, t: t0, C: SIMK.get(t0) || simNeutral(TL.from), stop: false, n: y - t0, kn: -1, load, live0: load ? tlNow() : null }; tlRender();
  const step = () => {
    if (R.stop || simRun !== R) return;
    if (R.t >= y) { simEnd(R); return; }
    tlQuiet = true; if (R.load) rebuildQ = rebuildQ || -1;
    const t0 = performance.now();
    try { const kn = tlYears().filter(yy => yy <= R.t).length; if (R.load && kn !== R.kn) { tlLoadState(tlFold(R.t)); R.kn = kn; }   // the map changes only in a year with edits
      SIMC = R.C; simLag = { pol: R.lag && R.lag.pol, fx: R.lag && R.lag.fx, lab: R.lag && R.lag.lab }; const ta = performance.now(), E = econCompute(), tb = performance.now(); R.lag = simLag.next; simLag = null; R.C = simAdvance(R.C, E); (TL.ms2 || (TL.ms2 = [])).push([Math.round(tb - ta), Math.round(performance.now() - tb)]); R.t++; if ((R.t - TL.from) % 10 === 0) SIMK.set(R.t, R.C); }
    catch (err) { console.error('years', err); R.stop = true; }
    finally { tlQuiet = false; simLag = null; }
    (TL.ms || (TL.ms = [])).push(Math.round(performance.now() - t0)); if (TL.ms.length > 50) TL.ms.shift();
    tlRender(); setTimeout(step, 0);
  };
  setTimeout(step, 30);
}
const tlVeil = document.createElement('div'); tlVeil.className = 'tlveil'; tlVeil.hidden = true; document.body.appendChild(tlVeil);
// v0.47.0: the veil sits on the page's body, outside the map's own screen, so closing the map did not take it away: every map
// ever opened left its veil there, and the veil's listener held that whole map in memory (some 10 MB and 1,970 nodes a time)
__offs.push(() => tlVeil.remove());
tlVeil.addEventListener('click', e => { if (!e.target.closest('[data-tl="stop"]') || !simRun) return; simStop(); });
function simRestore(R) {                             // the page as it was before the run, to the letter: nothing to save, nothing sent
  if (!R.load) return; tlQuiet = true; try { tlLoadState(R.live0); } finally { tlQuiet = false; }
  if (rebuildQ === -1) rebuildQ = 0; rebuildAll();
}
function simStop(quiet) { const R = simRun; if (!R) return; R.stop = true; simRun = null; if (!quiet) simSkip = R.y; tlQuiet = false; simRestore(R); if (!quiet) scheduleEcon(20); requestDraw(); tlRender(); }
{ const d = draw; draw = function () { if (simBusy()) return; return d.apply(this, arguments); }; }
// saves wait while another year's map is loaded; so do the room's documents (the store hands them again until they are taken)
{ const sv = save; save = function (k) { if (simBusy()) { clearTimeout(saveT[k]); saveT[k] = setTimeout(() => save(k), 400); return; } return sv(k); }; }
{ const es = ecoSaveNow; ecoSaveNow = function () { if (simBusy()) { clearTimeout(ecoT); ecoT = setTimeout(ecoSaveNow, 400); return; } return es(); }; }
{ const cs = clSaveNow; clSaveNow = function () { if (simBusy()) { clearTimeout(clT); clT = setTimeout(clSaveNow, 400); return; } return cs(); }; }
{ const os = onSnap; onSnap = function (k, snap) { if (simBusy()) return false; return os(k, snap); }; }
function simEnd(R) {
  SIMK.set(R.y, R.C); simRun = null;
  simRestore(R);                                     // the year asked for, as the page held it
  clearTimeout(econTimer); econDirty = false;
  try { econCompute(); } catch (err) { console.error(err); }
  tprev = null; requestDraw(); renderTradeCard(); renderClimCard(); ecoRender(); tlRender();
}
// the roads and the lines between cities, again for every year the map does not change under them
{ const en = eNetwork; let memo = null;
  eNetwork = function (cities) {
    if (!TL.on || !simRun) { memo = null; return en(cities); }
    const key = tlJ([TLDOCS().filter(k => k !== 'economy' && k !== 'climate').map(k => tlJ(serial(k))), ECO.cells.join(''), ECO.states.map(s => [s.id, s.rel, s.sys]), cities.map(c => c.id + ':' + c.h)]);
    let h = 2166136261; for (let i = 0; i < key.length; i++) { h ^= key.charCodeAt(i); h = Math.imul(h, 16777619); }
    if (memo && memo.h === h) return memo.links.map(L => ({ ...L }));
    const links = en(cities); memo = { h, links: links.map(L => ({ ...L })) }; return links;
  };
}
// ---- the bar: the year, the slider, the span ----
const tlEl = document.createElement('div'); tlEl.className = 'tlbar'; tlEl.id = 'tlbar';
$('mapbox').appendChild(tlEl);
for (const ev of ['pointerdown', 'wheel', 'click', 'keydown']) tlEl.addEventListener(ev, e => e.stopPropagation());
let tlOpen = false, tlMini = (() => { try { return localStorage.getItem('mme-tlmini') === '1'; } catch (err) { return false; } })();   // folded to the year alone (the owner: the bar must not hide the map)
function tlRender() {
  if (!tlEl) return; const ed = editable;
  if (!TL.on) { tlEl.innerHTML = ed && !tlGuest() ? `<button type="button" class="tlon" data-tl="on" title="เปิดช่วงปี: แก้แผนที่เป็นรายปี และคิดเศรษฐกิจต่อเนื่องหลายปี">ไทม์ไลน์</button>` : ''; tlEl.classList.remove('open'); tlPlace(); return; }
  if (tlGuest()) { tlEl.classList.remove('open'); tlEl.classList.add('mini'); tlEl.innerHTML = `<div class="tlrow" title="เจ้าของแผนที่เป็นคนเลื่อนปี"><b class="tlyear">ปี ${TL.cur}</b><small class="tlwho">เจ้าของแผนที่เลื่อนปี</small></div>${simRun && !simRun.load ? `<span class="tlbusy">กำลังคิดเศรษฐกิจปี ${simRun.t}</span>` : ''}`; tlPlace(); return; }
  const ys = tlYears().filter(y => y >= TL.from && y <= TL.to), span = Math.max(1, TL.to - TL.from), pct = y => (100 * (y - TL.from) / span).toFixed(2);
  if (!tlHoldT) tlVeil.hidden = !(simRun && simRun.load); if (simRun && simRun.load) { const n = Math.max(1, simRun.n), d = simRun.y - simRun.t; tlVeil.innerHTML = `<div class="tlvbox"><b>กำลังคิดเศรษฐกิจปี ${simRun.t}</b><span>อีก ${d} ปีจะถึงปี ${simRun.y}</span><i style="--p:${(100 * (n - d) / n).toFixed(0)}%"></i><button type="button" class="btn" data-tl="stop">หยุดไว้ที่ปีนี้</button><small>เศรษฐกิจของแต่ละปีต่อจากปีก่อนหน้า ระบบเก็บจุดพักทุก 10 ปี ครั้งหน้าที่ย้อนมาจะเร็วขึ้น</small></div>`; }
  const busy = simRun && !simRun.load ? `<span class="tlbusy">กำลังคิดเศรษฐกิจปี ${simRun.t} (ถึงปี ${simRun.y}) <button type="button" data-tl="stop">หยุด</button></span>` : tlMoving ? '<span class="tlbusy">รอแขกในห้องส่งงานที่ค้าง</span>' : '';
  const mini = tlMini || tlAuto; tlEl.classList.toggle('open', tlOpen); tlEl.classList.toggle('mini', mini);
  if (mini) { tlEl.innerHTML = `<div class="tlrow"><button type="button" data-tl="prev" title="ปีก่อน"${TL.cur <= TL.from ? ' disabled' : ''}>◀</button><b class="tlyear" title="ปีที่แสดง">ปี ${TL.cur}</b><button type="button" data-tl="next" title="ปีถัดไป"${TL.cur >= TL.to ? ' disabled' : ''}>▶</button>${tlAuto ? '' : '<button type="button" data-tl="mini" title="กางแถบไทม์ไลน์">⇔</button>'}</div>`; tlPlace(); return; }
  tlEl.innerHTML = `<div class="tlrow"><button type="button" data-tl="prev" title="ปีก่อน"${TL.cur <= TL.from ? ' disabled' : ''}>◀</button><b class="tlyear" title="ปีที่แสดง">ปี ${TL.cur}</b><button type="button" data-tl="next" title="ปีถัดไป"${TL.cur >= TL.to ? ' disabled' : ''}>▶</button>`
    + `<div class="tltrack"><input type="range" data-tl="year" min="${TL.from}" max="${TL.to}" step="1" value="${TL.cur}" aria-label="ปี">${ys.map(y => `<i class="tlkey" style="left:${pct(y)}%" title="ปี ${y} มีการแก้"></i>`).join('')}</div>`
    + `<button type="button" data-tl="set" title="ตั้งช่วงปี"${tlOpen ? ' aria-pressed="true"' : ''}>⚙</button><button type="button" data-tl="mini" title="พับแถบให้เหลือแค่ปี">–</button></div>${busy}`
    + (tlOpen ? `<div class="tlset"><label>ปีแรก <input type="number" data-tl="from" value="${TL.from}" step="1"${ed ? '' : ' disabled'}></label><label>ปีสุดท้าย <input type="number" data-tl="to" value="${TL.to}" step="1"${ed ? '' : ' disabled'}></label>`
      + `<span class="tlnote">ปีที่มีการแก้ ${ys.length} ปี · การแก้ในปีหนึ่งมีผลตั้งแต่ปีนั้นไปจนกว่าจะแก้อีก · เศรษฐกิจเก็บจุดพักทุก 10 ปี</span>`
      + (ed ? `<button type="button" data-tl="off" class="warn">ปิดไทม์ไลน์</button>` : '') + `</div>` : '');
  tlPlace();
}
// the bar keeps out of the way (the owner, 28 Nov 2026: it must not hide the map or any other control). It takes the widest free
// stretch along the bottom of the map between whatever sits there (the scale bar, the world line, the game look's bar, the
// minimap, a docked panel, the zoom buttons); in a narrow stretch it folds to the year alone; with no room at all it rises
// above them.
let tlAuto = false, tlPlaceT = 0;
function tlPlace() {
  const mb = $('mapbox').getBoundingClientRect(); if (!mb.width) return;
  const vis = el => { if (!el || el === tlEl || tlEl.contains(el) || el.hidden) return false; const cs = getComputedStyle(el); return cs.display !== 'none' && cs.visibility !== 'hidden' && +cs.opacity > 0; };
  const band = 40, all = [...document.querySelectorAll('#scalebar, .worldline, .hud, .minimap, .minitog, .mapmodes, .hotbar, .keyhint, #mapbox .zoom, #mapbox .keyspanel, #mapscreen aside, #vtag, #tuChip, #tutor:not([hidden]) .tu-box')].filter(vis).map(e => e.getBoundingClientRect()).filter(r => r.width > 0 && r.height > 0);
  const low = all.filter(r => r.bottom > mb.bottom - band && r.top < mb.bottom && r.right > mb.left && r.left < mb.right);
  const L = mb.left + 8, Rr = mb.right - 8, cuts = low.map(r => [Math.max(L, r.left - 6), Math.min(Rr, r.right + 6)]).sort((a, b) => a[0] - b[0]);
  const free = []; let x = L; for (const [a, b] of cuts) { if (a > x) free.push([x, a]); x = Math.max(x, b); } if (Rr > x) free.push([x, Rr]);
  const mid = (mb.left + mb.right) / 2, best = free.sort((p, q) => (q[1] - q[0]) - (p[1] - p[0]) || Math.abs((p[0] + p[1]) / 2 - mid) - Math.abs((q[0] + q[1]) / 2 - mid))[0];
  const room = best ? best[1] - best[0] : 0, wantMini = room < 240, auto = wantMini && !tlMini && TL.on;
  if (auto !== tlAuto) { tlAuto = auto; tlRender(); return; }
  let bottom = 10, w = Math.min(400, room - 4), cx = best ? (best[0] + best[1]) / 2 : mid;
  const need = tlMini || tlAuto || !TL.on ? 130 : 240;
  if (room < need) { const top = Math.min(...low.map(r => r.top)); bottom = Math.max(10, mb.bottom - top + 6); w = 400; cx = mid; }
  tlEl.style.width = (tlMini || tlAuto || !TL.on) ? 'auto' : Math.max(230, w) + 'px';
  tlEl.style.bottom = bottom + 'px'; tlEl.style.left = (cx - mb.left) + 'px'; tlEl.style.transform = 'translateX(-50%)';
}
__on(window, 'resize', () => { clearTimeout(tlPlaceT); tlPlaceT = setTimeout(tlPlace, 120); });
{ const beat = setInterval(() => { if (document.visibilityState === 'visible' && tlEl.isConnected) tlPlace(); }, 1200); __offs.push(() => clearInterval(beat)); }   // panels open and fold without telling: a light look now and then
tlEl.addEventListener('input', e => { const el = e.target; if (el.dataset.tl === 'year') { const b = tlEl.querySelector('.tlyear'); if (b) b.textContent = 'ปี ' + el.value; } });
tlEl.addEventListener('change', e => {
  const el = e.target, k = el.dataset.tl; if (!k) return;
  if (tlGuest()) return tlRender();
  if (k === 'year') { tlShow(+el.value); return; }
  if (!editable) return;
  if (k === 'from' || k === 'to') { const v = Math.round(+el.value); if (!Number.isFinite(v)) return tlRender(); tlSpan(k === 'from' ? v : TL.from, k === 'to' ? v : TL.to); }
});
tlEl.addEventListener('click', e => {
  const b = e.target.closest('[data-tl]'); if (!b || b.tagName === 'INPUT' || tlGuest()) return; const k = b.dataset.tl;
  if (k === 'on' && editable) { tlStart(); return; }
  if (k === 'prev') tlShow(TL.cur - 1); else if (k === 'next') tlShow(TL.cur + 1);
  else if (k === 'set') { tlOpen = !tlOpen; tlRender(); }
  else if (k === 'stop' && simRun) simStop();
  else if (k === 'mini') { tlMini = !tlMini; tlOpen = false; try { localStorage.setItem('mme-tlmini', tlMini ? '1' : '0'); } catch (err) { /* this view keeps nothing */ } tlRender(); }
  else if (k === 'off' && editable) { if (b.dataset.arm) { TL.on = false; SIMK.clear(); SIMC = null; tlOpen = false; tlChanged(); scheduleEcon(60); } else { b.dataset.arm = '1'; b.textContent = 'กดอีกครั้งเพื่อปิด (แผนที่คงเป็นปี ' + TL.cur + ')'; } }
});
function tlStart() {                              // the span begins at the world's year when it names one; turned on again, the map as it is joins the year it shows
  const wy = ECO.world && String(ECO.world.year || '').match(/-?\d+/), y0 = wy ? +wy[0] : 1000;
  if (!TL.base) { TL.from = y0; TL.to = y0 + 100; TL.cur = y0; TL.keys = {}; }
  TL.on = true; tlFoldC = null; SIMK.clear(); simSkip = null;
  if (!TL.base) TL.base = tlNow(); else tlRecord();
  tlChanged(); scheduleEcon(60);
}
function tlSpan(from, to) {                        // a new span: years before the first fold into it, years past the last are kept but unseen
  if (tlRecT) tlRecord();
  to = Math.max(from + 1, to);
  if (from > TL.from) { let s = TL.base; for (const y of tlYears()) { if (y > from) break; s = tlApply(s, TL.keys[y]); delete TL.keys[y]; } TL.base = s; }
  TL.from = from; TL.to = to; tlFoldC = null; SIMK.clear();
  const c = clamp(TL.cur, from, to); if (c !== TL.cur) tlShow(c); else { tlChanged(); scheduleEcon(60); }
}
// ---- money in the books: a state's coin, price level and inflation, in the GDP tab and on the state's card ----
{ const g = ecoGdpHTML; ecoGdpHTML = function () { return g() + simGdpHTML(); }; }
function simGdpHTML() {
  if (!TL.on || !ECON || !ECON.sim) return '';
  const { C, next } = ECON.sim, rows = Object.entries(next.money).map(([id, m]) => ({ s: ECO.states.find(x => x.id === id), m, prev: C.money[id] })).filter(r => r.s);
  if (!rows.length) return '';
  const pc = x => (x >= 0 ? '+' : '') + (100 * x).toFixed(1) + '%';
  return `<h4 id="tlMoney">เงินและราคาในปี ${TL.cur}</h4>` + rows.map(({ s, m, prev }) => { const L = prev ? prev.L : 1, inf = prev ? prev.infl || 0 : 0;
    return `<div class="tr"><i class="sdot" style="background:${s.color}"></i><b>${esc(s.name)}</b> <small>ระดับราคา ×${L.toFixed(2)} · เงินเฟ้อ ${pc(inf)} ต่อปี · ${simPrints(s) ? 'พิมพ์เงินเมื่อขาดดุล' : 'ไม่พิมพ์เงิน'}</small></div>`
      + `<div class="tr w">ปีนี้เหรียญเข้าจากการขุด ${socN(m.mint)} จากดุลการค้า ${socN(m.specie)} พิมพ์เพิ่ม ${socN(m.print)} ปริมาณเงินปีหน้า ${socN(m.M)}</div>`; }).join('')
    + `<p class="note">ราคาในตลาดแสดงเป็นราคาจริงเทียบราคาฐาน ระดับราคาคือค่าเงินของรัฐ ราคาที่จ่ายเป็นเหรียญคือราคาจริงคูณระดับราคา เงินเฟ้อเกินปีละ 5% ทำให้ความเป็นอยู่แย่ลง</p>`;
}
{ const rs = raidStateHTML; raidStateHTML = function (s) { const dis = editable ? '' : ' disabled', cur = EPRINT[s.print] ? s.print : 'auto';
  return rs(s) + `<label class="ef"><span>การพิมพ์เงิน</span><select data-f="sprint"${dis}>${Object.entries(EPRINT).map(([k, v]) => `<option value="${k}"${k === cur ? ' selected' : ''}>${v[0]}${k === 'auto' ? ' (' + (PRINTGOV.has(s.gov) ? 'พิมพ์' : 'ไม่พิมพ์') + ')' : ''}</option>`).join('')}</select></label>`; }; }
$('ecobody').addEventListener('change', e => { const el = e.target; if (!editable || el.dataset.f !== 'sprint') return; const box0 = el.closest('[data-s]'), s = box0 && ECO.states.find(x => x.id === box0.dataset.s); if (!s || !EPRINT[el.value]) return; if (el.value === 'auto') delete s.print; else s.print = el.value; ecoChanged(false); ecoRender(); });
{ const ld = ecoLoad; ecoLoad = function (b) { ld(b); const raw = new Map(((b && Array.isArray(b.states)) ? b.states : []).filter(x => x && typeof x.id === 'string').map(x => [x.id, x])); for (const s of ECO.states) { const r = raw.get(s.id); if (r && EPRINT[r.print] && r.print !== 'auto') s.print = r.print; } }; }
tlRender();
