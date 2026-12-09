// ---------- people fitted to what a community can feed: "enough to live on" (v0.50.0) ----------
// The owner, 9 Dec 2026, asked whether a button should set a community's people and size to the level of having enough, and took
// Claude's recommendation: a button that fits the head count to what the land and the purse can feed, on the communities chosen,
// written as a count of the owner's own so it can be seen, undone and sent out as CSV; the kind of the community is left alone.
// What "enough" means here (Claude's reading, for the owner to tune):
//   - the food a community eats (grain and protein) comes to what it needs (FIT.ok, for rounding), from its own fields and what it
//     can buy with its own money: a town eats no more than its need, so a margin above it cannot be asked; a cut aims its fields
//     at FIT.aim of the need, a little over; and
//   - its well-being is at least 50, the band the stats call "plain" (not rich, not wanting).
// Only the people move, and how far depends on why the town is hungry. Trying it on the test map and on Gresland:
//   1. short of land (its fields fall short of what its people need, lack): fewer people need fewer fields, and the land a cut
//      frees feeds its neighbours too. These are cut a step at a time, down to a twentieth if they must. On Gresland at the middle
//      level the three desert cities of 891,199 (eating 12% to 21% of their need) came to 44,600 to 49,000 and ate 72% to 100%,
//      their well-being from 14 to 21 up to 54 to 61;
//   2. land enough, but hungry: most hungry towns of both maps. Cutting them seldom feeds them, because their hunger is the kind of
//      food (one grew 16 times the meat it eats and too little grain, and could not buy grain: v0.51.0 found this, v0.50.0 had
//      read it as food sold away, which the market does not do below a town's own need), money, or poor ground. Such a town
//      is cut no further than half, and keeps the cut only if it then eats its fill; otherwise it gets all its people back and the
//      result says why. (Kept partial cuts halved Gresland's towns for a few points of food each; the owner's map is not for that.)
// Well-being under 50 with the food enough is not a matter of people: the card names the largest thing that pulls it down.
const FIT = { ok: 0.98, aim: 1.1, floor: 0.05, floorLand: 0.5, rounds: 6, lo: 0.1, hi: 0.95, up: 4, grow: 3, growStep: 2 };   // lo: a step cuts to no less than a tenth (Gresland's desert cities at 12% of their food needed that)
const FIT_FOOD = ['grain', 'protein'];
const fitNice = n => { n = Math.max(10, n); const u = n < 1000 ? 10 : n < 1e5 ? 100 : n < 1e7 ? 1000 : 10000; return Math.round(n / u) * u; };
// what a community eats and grows this year, and how it lives
function fitRead() {
  const E = ECON; if (!E || !E.MK) return new Map();
  const rows = ecoIncome(ecoGdp()), by = new Map(rows.map(r => [r.c.id, r])), out = new Map();
  E.cities.forEach((c, k) => {
    let made = 0, need = 0, kept = 0, bought = 0; const byc = {};
    for (const cat of FIT_FOOD) { const m = E.MK[k] && E.MK[k][cat]; if (!m) continue; made += m[0]; need += m[1]; kept += Math.max(0, Math.min(m[0] - m[3], m[1])); bought += m[2]; byc[cat] = m; }
    const r = by.get(c.id);
    out.set(c.id, { k, by: byc, base: c.pop * ECO.unit, need, made, cov: need > 0 ? (kept + bought) / need : 1, q: need > 0 ? made / need : 1, lack: c.land ? c.land.lack : 0, well: r ? r.well : null, why: r && r.wellWhy ? r.wellWhy : [] });
  });
  return out;
}
// why a town that grows food enough in all still goes hungry: one kind over and another short ('mix', with the two kinds), or
// food sold below its own need ('sells', rare: the market sells only what is over a town's need)
function fitKind(R) {
  if (!R || !R.by) return { why: 'poor' }; const over = [], short = [];
  for (const [cat, m] of Object.entries(R.by)) { if (m[3] > 0.01 && m[0] - m[3] < m[1] - 0.01) return { why: 'sells' }; if (m[0] > m[1] * 1.02) over.push(cat); else if (m[0] + m[2] < m[1] * 0.98) short.push(cat); }
  return over.length && short.length ? { why: 'mix', over: over[0], short: short[0] } : { why: 'poor' };
}
// the largest thing that pulls a community's well-being down, in the card's own words
const fitWhy = R => { const w = (R.why || []).filter(x => x[1] < 0).sort((a, b) => a[1] - b[1])[0]; return w ? w[0] : ''; };
// one step for one community: the people it should have next, or null when it is done, with the reason
function fitStep(R, P, P0, grow, floor) {
  if (!R || !(R.need > 0)) return { P, done: 'none' };
  const t = FIT.aim;
  if (R.cov >= FIT.ok) {
    if (P < P0 && R.q > 1.5 * t) return { P: Math.min(P0, P * Math.min(FIT.up, R.q / t)) };   // cut too far: give some back
    if (grow && P < P0 * FIT.grow && R.q >= 1.5 * t && (R.well == null || R.well >= 50)) return { P: Math.min(P0 * FIT.grow, P * Math.min(FIT.growStep, R.q / t)), grew: true };
    return { P, done: 'ok' };
  }
  if (R.q >= t) return { P, done: fitKind(R).why };   // its fields grow enough in all: the wrong kind, or (rarely) sold below its need
  const s = clamp(Math.max(R.q, R.cov) / t, FIT.lo, FIT.hi), Pn = Math.max(P0 * (floor || FIT.floor), P * s);
  if (Pn >= P - 1) return { P, done: 'floor' };
  return { P: Pn };
}
// a first guess for the list before anything is changed: one step from what the year shows
function fitPlan(ids, grow) {
  const R = fitRead(), plan = [];
  for (const id of ids) { const r = R.get(id); if (!r) continue; const P0 = ECO.pop[id] > 0 ? ECO.pop[id] : r.base, st = fitStep(r, P0, P0, grow, r.lack > 0.05 ? FIT.floor : FIT.floorLand); const to = st.done ? P0 : fitNice(st.P); plan.push({ id, from: Math.round(P0), to, cov: r.cov, q: r.q, done: st.done || '', crowded: r.lack > 0.05 }); }
  return plan;
}
// the rounds: each writes the counts, works the year out at once, and reads it again; the economy's save and its step of undo
// come once at the end, so the whole fitting is one step back
let FITRUN = null, FITLAST = null;   // FITLAST: the counts before the last fitting, for its own step back
// the counts as they were before the last fitting (the economy's own undo takes the same step back too)
function fitUndo() { const L = FITLAST; if (!L || !editable) return false; FITLAST = null; ECO.pop = Object.assign({}, L.pop); ECO.tier = L.tier; ECO.total = L.total; ecoChanged(true); return true; }
async function fitRun(ids, grow, onRound) {
  if (FITRUN || !editable || !ECON) return null;
  FITRUN = { n: 0 };
  const tier0 = ECO.tier, total0 = ECO.total, pop0 = Object.assign({}, ECO.pop), R0 = fitRead();
  const map0 = ECON.cities.reduce((a, c) => a + c.pop, 0) * ECO.unit;
  // a level of people for the whole map shares what is left among the towns not counted by hand (ecoScale): left set, every
  // other town would take up the people cut here. The level is let go and the people a head held where it stands.
  if (ECO.total > 0) { ECO.tier = ''; ECO.total = 0; }
  const P0 = new Map(), P = new Map(), done = new Map(), grew = new Set(); let rounds = 0;
  for (const id of ids) { const r = R0.get(id); if (!r) continue; const p = ECO.pop[id] > 0 ? ECO.pop[id] : r.base; P0.set(id, p); P.set(id, p); }
  // a town short of land (lack) is cut down to a twentieth if it must: the land it frees feeds its neighbours too. A town with land
  // enough is cut no further than half, and keeps the cut only if it comes to eat its fill; otherwise it gets all its people back,
  // since its hunger is a matter of money or of poor ground, which fewer people do not mend
  const crowdedOf = id => !!R0.get(id) && R0.get(id).lack > 0.05;   // as the year stood before the fitting: a neighbour's change does not make a town crowded midway
  const setP = (id, n) => { P.set(id, n); if (n === P0.get(id) && !(pop0[id] > 0)) delete ECO.pop[id]; else ECO.pop[id] = n; };
  const work = async () => { await new Promise(r => setTimeout(r, 0)); econCompute(); clearTimeout(econTimer); econTimer = 0; econDirty = false; };   // the page draws between workings; the settling rounds the kept state asks for are these rounds
  let R = R0; const hist = new Map();   // a town short of land: its people and food the round before
  try {
    for (let round = 1; round <= FIT.rounds; round++) {
      let moved = 0;
      for (const id of P.keys()) {
        if (done.has(id)) continue;
        const r = R.get(id), crowded = crowdedOf(id);
        if (round > 3 && !crowded) continue;   // a town with land enough has had its three steps (to half at most): what it eats now decides it
        let st = fitStep(r, P.get(id), P0.get(id), grow, crowded ? FIT.floor : FIT.floorLand);
        // a town short of land that has taken one step: the food a head is read as a share fixed by the land and a share that grows
        // with fewer people (food = a + b / people), from the two rounds, and the people that give FIT.aim are aimed at directly. On
        // Gresland's desert cities this reaches in two or three rounds what the plain steps reached in five or six
        const H = hist.get(id);
        if (crowded && !st.done && H && r && r.cov > H[1] + 0.005 && P.get(id) < H[0]) {
          const b = (r.cov - H[1]) / (1 / P.get(id) - 1 / H[0]), a = r.cov - b / P.get(id);
          if (b > 0 && FIT.aim > a) st = { P: clamp(b / (FIT.aim - a), Math.max(P0.get(id) * FIT.floor, P.get(id) * FIT.lo), P.get(id) * FIT.hi) };
        }
        if (crowded && r) hist.set(id, [P.get(id), r.cov]);
        if (st.done) { if (st.done !== 'ok') done.set(id, st.done); continue; }   // 'ok' is looked at again next round: the towns round it move too
        const n = Math.min(5e7, fitNice(st.P)); if (n === Math.round(P.get(id))) continue;
        setP(id, n); moved++; if (st.grew) grew.add(id);
      }
      rounds = round; FITRUN.n = round; if (onRound) onRound(round, moved);
      if (!moved) break;
      try { await work(); } catch (err) { console.error('fit', err); break; }
      R = fitRead();
    }
    // the towns with land enough that did not come to eat their fill get their people back, and the year is worked again; a town
    // fed only while a neighbour was cut may go short when the neighbour gets its people back, so this is done until none moves
    for (let pass = 0; pass < 3; pass++) {
      let back = 0;
      for (const id of P.keys()) { const r = R.get(id); if (r && !crowdedOf(id) && r.cov < FIT.ok && P.get(id) < P0.get(id) - 1) { setP(id, P0.get(id)); done.set(id, r.q >= 1 ? fitKind(r).why : 'poor'); back++; } }
      for (const id of P.keys()) if (P.get(id) !== P0.get(id) && Math.abs(P.get(id) - P0.get(id)) < 0.01 * P0.get(id)) { setP(id, P0.get(id)); back++; }   // a change under one in a hundred is not worth a count of its own
      if (!back) break;
      try { await work(); } catch (err) { console.error('fit', err); break; } R = fitRead();
    }
  } finally { FITRUN = null; }
  const res = [];
  for (const [id, p0] of P0) {
    const r = R.get(id), r0 = R0.get(id), p = P.get(id); if (!r) continue;
    let why = done.get(id) || '';
    if (r.cov >= FIT.ok && r.well != null && r.well < 50) why = 'well';
    else if (r.cov >= FIT.ok) why = 'ok';
    else if (!why || why === 'ok') why = r.q >= 1 ? fitKind(r).why : p <= p0 * FIT.floor * 1.01 ? 'floor' : crowdedOf(id, r) ? 'short' : 'poor';
    if (why === 'mix' && r.cov >= FIT.ok) why = 'ok';
    const kd = why === 'mix' ? fitKind(r) : null;
    res.push({ id, from: Math.round(p0), to: Math.round(p), cov0: r0 ? r0.cov : 0, cov: r.cov, well0: r0 ? r0.well : null, well: r.well, why, pull: why === 'well' ? fitWhy(r) : '', mix: kd && kd.over ? [kd.over, kd.short] : null, grew: grew.has(id), crowded: crowdedOf(id, r0) });
  }
  const changed = res.some(x => x.to !== x.from) || ECO.tier !== tier0;
  if (changed) { FITLAST = { pop: pop0, tier: tier0, total: total0 }; ecoChanged(false); } else { ECO.pop = pop0; ECO.tier = tier0; ECO.total = total0; }
  const map1 = ECON ? ECON.cities.reduce((a, c) => a + c.pop, 0) * ECO.unit : map0;
  return { res, map0, map1, tierLet: tier0 !== ECO.tier ? tier0 : null, rounds };
}
const FIT_WHY = {
  ok: 'พอแล้ว', well: 'อาหารพอแล้ว ความเป็นอยู่ยังต่ำ', sells: 'ขายอาหารออกจนเหลือไม่พอกินเอง', mix: 'อาหารผิดชนิด',
  poor: 'ลดถึงครึ่งหนึ่งแล้วยังไม่พอ จึงคงคนเดิมไว้ ที่ดินพอ ที่ขาดเป็นเรื่องเงินซื้ออาหารหรือดินที่ปลูกได้น้อย',
  floor: 'ลดเหลือหนึ่งในยี่สิบแล้วยังไม่พอ ที่ดินแถบนี้เลี้ยงคนได้น้อย', short: 'ที่ดินไม่พอ ลดแล้วยังไม่ถึง กดอีกครั้งเพื่อปรับต่อ', none: 'ไม่ได้กินธัญพืชหรือเนื้อจากตลาด'
};
const fitWhyText = (why, mix) => why === 'mix' && mix ? tf('อาหารผิดชนิด มี@1เหลือแต่ขาด@2 และหาซื้อไม่ได้', ECAT[mix[0]] ? ECAT[mix[0]].name : mix[0], ECAT[mix[1]] ? ECAT[mix[1]].name : mix[1]) : (FIT_WHY[why] || '');
const fitPct = v => Math.round(100 * Math.min(v, 9.99)) + '%';
function fitResHTML(out) {
  const R = out.res, cut = R.filter(x => x.to < x.from), up = R.filter(x => x.to > x.from), ok = R.filter(x => x.why === 'ok' || x.why === 'well');
  let h = `<div class="tr">${esc(tf('ปรับแล้ว @1 ชุมชน: ลด @2 เพิ่ม @3 · อาหารพอ @4 จาก @5 ชุมชน', cut.length + up.length, cut.length, up.length, ok.length, R.length))}`
    + ` · ${esc(tf('ประชากรทั้งแผนที่ @1 → @2 คน', socN(out.map0), socN(out.map1)))}</div>`;
  if (out.tierLet) h += `<div class="tr w">${esc('ระดับประชากรทั้งแผนที่เปลี่ยนเป็นกำหนดเอง เมืองอื่นจึงคงจำนวนคนเดิม')}</div>`;
  const rows = R.filter(x => x.to !== x.from || x.why !== 'ok').sort((a, b) => (a.to === a.from) - (b.to === b.from) || (a.why === 'ok') - (b.why === 'ok') || b.from - a.from).slice(0, 30);   // the towns that changed first
  if (rows.length) h += `<table class="cttab fittab"><thead><tr><th>${esc('ชุมชน')}</th><th class="n">${esc('คน')}</th><th class="n">${esc('อาหารที่ได้')}</th><th class="n">${esc('ความเป็นอยู่')}</th><th>${esc('ผล')}</th></tr></thead><tbody>`
    + rows.map(x => { const c = visibleCities().find(v => v.id === x.id); return `<tr><td><button type="button" class="lnk" data-cgo="${esc(x.id)}">${esc(c ? c.name : x.id)}</button></td><td class="n">${socN(x.from)}${x.to !== x.from ? ' → ' + socN(x.to) : ''}</td><td class="n">${fitPct(x.cov0)} → ${fitPct(x.cov)}</td><td class="n">${x.well0 == null ? '-' : Math.round(x.well0)} → ${x.well == null ? '-' : Math.round(x.well)}</td><td>${esc(fitWhyText(x.why, x.mix))}${x.pull ? ' ' + esc(tf('เพราะ@1', x.pull)) : ''}${x.grew ? ' <small>' + esc('(เพิ่มคน)') + '</small>' : ''}</td></tr>`; }).join('') + '</tbody></table>';
  return h;
}
function fitPlanHTML(plan) {
  const ch = plan.filter(x => x.to !== x.from), stay = plan.length - ch.length;
  let h = `<div class="tr">${esc(tf('รอบแรกจะลองลด @1 จาก @2 ชุมชน แล้วคิดเศรษฐกิจซ้ำได้ถึง @3 รอบ ชุมชนที่ที่ดินพอจะลดได้ไม่เกินครึ่ง และถ้ายังไม่พอกินจะได้คนเดิมคืน ชุมชนที่ที่ดินไม่พอลดได้ถึงหนึ่งในยี่สิบ', ch.length, plan.length, FIT.rounds))}</div>`;
  if (ch.length) h += `<div class="tr w">${ch.sort((a, b) => b.from - a.from).slice(0, 8).map(x => { const c = visibleCities().find(v => v.id === x.id); return `${esc(c ? c.name : x.id)} ${socN(x.from)} → ${esc(tf('ราว @1', socN(x.to)))} (${esc(tf('อาหาร @1', fitPct(x.cov)))})`; }).join(' · ')}${ch.length > 8 ? ' …' : ''}</div>`;
  if (stay) h += `<div class="tr w">${esc(tf('อีก @1 ชุมชนไม่ต้องเปลี่ยนจากรอบแรก บางแห่งอาหารพออยู่แล้ว บางแห่งปลูกได้พอแต่ขายออก', stay))}</div>`;
  return h;
}

// ---- in the table of communities (29zzt): the ticked rows ----
const CTFIT = { plan: null, out: null, busy: '', grow: false };
{
  const cr = ctRender;
  ctRender = function () {
    cr.apply(this, arguments); if (ctEl.hidden || !editable) return;
    const bar = $('ctBody').querySelector('.ctedit'); if (!bar) return;
    const n = CTV.sel.size, dis = n && !CTFIT.busy ? '' : ' disabled';
    bar.insertAdjacentHTML('beforeend', `<button type="button" class="btn" id="ctFit"${dis} title="${esc('ปรับจำนวนคนของชุมชนที่ติ๊กไว้ให้อาหารพอกิน (ได้ครบตามที่ต้องการจากไร่ของตัวเองและที่ซื้อได้) เขียนเป็นจำนวนคนที่ตั้งเอง ย้อนได้ในก้าวเดียว')}">${esc('ปรับคนให้พอมีพอกิน')}</button><label class="fitgrow"><input type="checkbox" id="ctGrow"${CTFIT.grow ? ' checked' : ''}${dis}> ${esc('เพิ่มคนในเมืองที่อาหารเหลือด้วย')}</label>`);
    let box = '';
    if (CTFIT.busy) box = `<div class="tr w">${esc(CTFIT.busy)}</div>`;
    else if (CTFIT.plan) box = fitPlanHTML(CTFIT.plan) + `<div class="btns"><button type="button" class="btn brass" id="ctFitGo">${esc('ใช้')}</button><button type="button" class="btn" id="ctFitNo">${esc('ยกเลิก')}</button></div>`;
    else if (CTFIT.out) box = fitResHTML(CTFIT.out) + `<div class="btns">${FITLAST ? `<button type="button" class="btn" id="ctFitUndo">${esc('ย้อนการปรับนี้')}</button>` : ''}<button type="button" class="btn" id="ctFitNo">${esc('ปิดผล')}</button></div>`;
    if (box) bar.insertAdjacentHTML('afterend', `<div class="ctfit">${box}</div>`);
  };
}
$('ctBody').addEventListener('change', e => { if (e.target.id === 'ctGrow') { CTFIT.grow = e.target.checked; CTFIT.plan = null; } }, true);
$('ctBody').addEventListener('click', async e => {
  const id = e.target.id;
  if (id === 'ctFit') { if (!CTV.sel.size) return; CTFIT.out = null; CTFIT.plan = fitPlan([...CTV.sel], CTFIT.grow); ctRender(); e.stopPropagation(); return; }
  if (id === 'ctFitNo') { CTFIT.plan = null; CTFIT.out = null; ctRender(); e.stopPropagation(); return; }
  if (id === 'ctFitUndo') { e.stopPropagation(); fitUndo(); CTFIT.out = null; CTV.msg = 'ย้อนการปรับคนแล้ว'; ctRender(); return; }
  if (id === 'ctFitGo') {
    e.stopPropagation(); const ids = CTFIT.plan ? CTFIT.plan.map(x => x.id) : [...CTV.sel]; CTFIT.plan = null; CTV.msg = '';
    CTFIT.busy = tf('กำลังคิดรอบที่ @1 จาก @2', 1, FIT.rounds); ctRender();
    const out = await fitRun(ids, CTFIT.grow, r => { CTFIT.busy = tf('กำลังคิดรอบที่ @1 จาก @2', Math.min(FIT.rounds, r + 1), FIT.rounds); ctRender(); });
    CTFIT.busy = ''; CTFIT.out = out; ctRender(); requestDraw();
  }
}, true);

// ---- on the community's own form (city mode) ----
{
  const pop = $('cfPop'); if (pop && pop.parentNode) {
    pop.parentNode.insertAdjacentHTML('afterend', `<button type="button" class="btn" id="cfFit" title="${esc('ปรับจำนวนคนของชุมชนนี้ให้อาหารพอกิน เขียนเป็นจำนวนคนที่ตั้งเอง ย้อนได้')}">${esc('พอมีพอกิน')}</button>`);
    pop.closest('.optrow').insertAdjacentHTML('afterend', `<div class="optrow fitnote" id="cfFitNote" hidden></div>`);
  }
}
const cfFitShow = (h) => { const n = $('cfFitNote'); if (!n) return; n.innerHTML = h || ''; n.hidden = !h; };
$('cfFit').onclick = () => {
  if (!sel || !editable || !ECON) return; const plan = fitPlan([sel], false)[0];
  if (!plan) { cfFitShow(esc('ยังไม่มีผลของปีนี้ให้อ่าน')); return; }
  if (plan.done) { const kd = plan.done === 'mix' ? fitKind(fitRead().get(sel)) : null; cfFitShow(esc(fitWhyText(plan.done, kd && kd.over ? [kd.over, kd.short] : null)) + ` <button type="button" class="btn" data-fitx="1">${esc('ปิด')}</button>`); return; }
  cfFitShow(`${esc(tf('อาหารตอนนี้ @1 ของที่ต้องการ รอบแรกประมาณ @2 → ราว @3 คน', fitPct(plan.cov), socN(plan.from), socN(plan.to)))} <button type="button" class="btn brass" data-fitgo="1">${esc('ใช้')}</button><button type="button" class="btn" data-fitx="1">${esc('ยกเลิก')}</button>`);
};
$('cfFitNote') && $('cfFitNote').addEventListener('click', async e => {
  if (e.target.dataset.fitx) { cfFitShow(''); return; }
  if (e.target.dataset.fitundo) { fitUndo(); cfFitShow(''); if (sel) ecoCityForm(); return; }
  if (e.target.dataset.fitgo) {
    const id = sel; cfFitShow(esc(tf('กำลังคิดรอบที่ @1 จาก @2', 1, FIT.rounds)));
    const out = await fitRun([id], false, r => cfFitShow(esc(tf('กำลังคิดรอบที่ @1 จาก @2', Math.min(FIT.rounds, r + 1), FIT.rounds))));
    const x = out && out.res[0]; if (sel === id) ecoCityForm();
    cfFitShow(x ? `${esc(tf('@1 → @2 คน · อาหาร @3 → @4', socN(x.from), socN(x.to), fitPct(x.cov0), fitPct(x.cov)))} · ${esc(fitWhyText(x.why, x.mix))}${x.pull ? ' ' + esc(tf('เพราะ@1', x.pull)) : ''}${FITLAST && x.to !== x.from ? ` <button type="button" class="btn" data-fitundo="1">${esc('ย้อน')}</button>` : ''} <button type="button" class="btn" data-fitx="1">${esc('ปิด')}</button>` : '');
  }
});
{ const rf = refreshForm; refreshForm = function () { const was = $('cfFitNote') ? $('cfFitNote').dataset.for : null; rf.apply(this, arguments); if ($('cfFitNote') && was !== sel) { $('cfFitNote').dataset.for = sel || ''; cfFitShow(''); } }; }
