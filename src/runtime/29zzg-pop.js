// ---------- each people counted by its own ages (v0.30.0) ----------
// The owner (30 Nov 2026) asked how to make the count of people more real, and took Claude's first three steps:
// 1. count each people of a town for itself, with its own children, grown and old;
// 2. births come from the grown of each people, at that people's pace;
// 3. children die at their own rate, apart from the grown and the old.
// Before this the town had one share of children, workers and old, and the peoples only moved their shares against each other.
// Now D.ka keeps, for each town, each people's [children, grown, old] as parts of the town (all of them adding to one), and
// the year's births, deaths and growing up are reckoned for each people from its own life and pace. What the peoples do to
// each other (who leaves, what falls harder on whom, mixed children, being eaten) still runs in kinStep (29zr) on the
// peoples' totals, and the ages inside each people follow it.
// The numbers are Claude's, in the tuning panel, group 'ประชากรตามวัย'.
// v0.31.0 (the owner's step 8): set against fifty years on Gresland and the system test map, so a plain people is born at
// about 34 a thousand a year and dies at 32 to 38 (half its children before they grow up), and the whole map grows by about a
// tenth of a percent a year over the long run, with plague and hunger taking it down in bad decades. The base birth rate went
// from 0.038 to 0.05 and the children's death from 1.0 to 1.9.
Object.assign(ETUNE, {
  popChild: [1.9, 0.2, 4, 0.05, 'อัตราตายของเด็ก: หารด้วยอายุขัย (1 คือเด็กตายปีละหนึ่งส่วนอายุขัย ก่อนคูณอัตราตายของแท็บชีวิตตามปี)', 'ประชากรตามวัย'],
  popAdult: [0.4, 0.1, 2, 0.05, 'อัตราตายของผู้ใหญ่: หารด้วยอายุขัย', 'ประชากรตามวัย'],
  popOld: [0.2, 0.05, 1, 0.01, 'คนชรามีชีวิตต่ออีกราวเท่านี้ของอายุขัย บวกสามปี', 'ประชากรตามวัย'],
  popChildY: [15, 8, 30, 1, 'วัยเด็กของคนอายุขัยปกติ (ปี) เผ่าที่อายุยืนเป็นเด็กนานขึ้น เผ่าที่โตเร็วสั้นลง', 'ประชากรตามวัย'],
  popAdultY: [40, 20, 80, 1, 'วัยผู้ใหญ่ของคนอายุขัยปกติ (ปี)', 'ประชากรตามวัย'],
  popAref: [0.52, 0.3, 0.7, 0.01, 'ส่วนของผู้ใหญ่ที่อัตราเกิดพื้นฐานคิดไว้ อัตราเกิดต่อผู้ใหญ่คืออัตราเกิดพื้นฐานหารด้วยค่านี้', 'ประชากรตามวัย']
});
const POP_AGE_ROW = 'โครงสร้างอายุของประชากร';
// v0.31.0: a map with no peoples is counted as one plain people, '_', so its towns too have children who die apart
const POP_BASE = kinBlank('_', '', '#888888'), popRace = r => r === '_' ? POP_BASE : kinById(r);
// how a people's years stretch: long lives grow up slowly and bear fewer a year; quick growers come of age sooner
const popG = o => Math.pow(clamp(o.life * kinTrFx(o).life, 0.5, 6), 0.6);
function popRates(o, Lh, b0) {
  const F = kinTrFx(o), imm = kinIsImm(o), L = imm ? Infinity : Math.max(5, Lh * o.life * F.life), dd = TU('dynDeath'), g = popG(o);
  return {
    L, imm, qc: imm ? 0 : dd * TU('popChild') / L, qa: imm ? 0 : dd * TU('popAdult') / L, qo: imm ? 0 : 1 / (TU('popOld') * L + 3),
    Yc: TU('popChildY') * g / Math.max(0.2, o.breed * F.breed), Ya: imm ? Infinity : TU('popAdultY') * g,
    phi: b0 / TU('popAref') * o.birth * F.birth / g
  };
}
// what else kills (hunger, plague, raids, crowding...) falls a little harder on the young and the old
const POPW = [1.25, 0.85, 1.4];
const POP_CROWD = 'คนแน่นกว่าที่เคย';
const popExtra = x => { let e = 0; for (const p of x.dParts || []) if (p[0] !== POP_AGE_ROW && p[0] !== POP_CROWD && !/^อายุขัยราว/.test(p[0])) e += p[1]; return e; };
const popLh = (id, x) => { const H = typeof HEALTH !== 'undefined' && HEALTH.get(id); return H && H.score != null ? hLife(H.score) : x.life; };
// a town's peoples by age: from the years when there, else from its mix of peoples with the ages their lives give
function kaOf(D, id, mix) {
  const none = !ECO.kin.length, k = D && D.ka && D.ka[id], key = none ? '' : kinKey(kinMix0(id)), same = none || !D || !D.ks || D.ks[id] == null || D.ks[id] === key;
  if (k && same && Object.keys(k).some(popRace)) { const o = {}; for (const [r, v] of Object.entries(k)) if (popRace(r) && Array.isArray(v)) o[r] = v.slice(); if (Object.keys(o).length) return o; }
  const m = none ? { _: 1 } : (same && mix) || kinMix0(id), o = {}; let t = 0; for (const [r, s] of Object.entries(m)) { const ok = popRace(r); if (!ok || !(s > 0)) continue; const a = agInit(Math.min(100, 35 * ok.life * kinTrFx(ok).life)); if (kinIsImm(ok)) { a[1] += a[2]; a[2] = 0; } o[r] = a.map(v => v * s); t += s; }
  if (t > 0 && Math.abs(t - 1) > 1e-6) for (const r of Object.keys(o)) o[r] = o[r].map(v => v / t);
  return o;
}
const kaSum = ka => { const s = [0, 0, 0]; for (const v of Object.values(ka)) for (let i = 0; i < 3; i++) s[i] += v[i]; return s; };
// one year of one town: each people's births, deaths and growing up
// v0.31.0 (the owner's step 4): the land and food each people can live on. The town's old crowding (births slowed and deaths
// added as the town grows past its first size, pm) now falls on each people by how well the town feeds it by its own diet
// and how well the land suits it: q 1 is the town's average, more is a people the town can hold less of.
function popCtx(id, k, D, ka) {
  const pm = D && D.pm && D.pm[id] != null ? D.pm[id] : 1, E = ECON, MK = E && E.MK && E.MK[k], have = cat => { const b = MK && MK[cat]; return b && b[1] > 0 ? clamp((b[0] - b[3] + b[2]) / b[1], 0.2, 1.5) : 1; };
  const g = have('grain'), pr = have('protein'), h = kinHexOf(id), food = {}, land = {}; let fa = 0, t = 0;
  for (const [r, v] of Object.entries(ka)) { const o = popRace(r); if (!o) continue; const d = KDIET[o.diet] || KDIET.all, s = v[0] + v[1] + v[2];
    food[r] = clamp((d[1] * g + d[2] * pr) / Math.max(0.1, d[1] + d[2]), 0.3, 1.5); land[r] = clamp(1 + 0.3 * (h >= 0 ? (r === '_' ? 0 : kinFit(o, h).f) : 0), 0.6, 1.3); fa += s * food[r]; t += s; }
  fa = t > 0 ? fa / t : 1; const q = {}; for (const r of Object.keys(food)) q[r] = Math.sqrt(fa / food[r]) / land[r];
  return { pm, q };
}
function popYear(ka, Lh, b0, ext, ctx) {
  const S = kaSum(ka), T0 = Math.max(1e-9, S[0] + S[1] + S[2]), norm = (S[0] * POPW[0] + S[1] * POPW[1] + S[2] * POPW[2]) / T0 || 1, out = {}, info = {};
  for (const [r, [a, w, o]] of Object.entries(ka)) {
    const R = popRates(popRace(r), Lh, b0), eC = ext * POPW[0] / norm, eA = ext * POPW[1] / norm, eO = ext * POPW[2] / norm;
    const over = ctx ? Math.max(0, ctx.pm * (ctx.q[r] || 1) - 1) : 0, ec = 0.012 * over;
    const born = w * R.phi / (1 + 0.4 * over), dc = Math.min(0.9 * a, a * (R.qc * (ctx && ctx.km || 1) + eC + ec)), da = Math.min(0.9 * w, w * (R.qa + eA + ec)), dO = Math.min(0.9 * o, o * (R.qo + eO + ec));
    const up = a / R.Yc, old = isFinite(R.Ya) ? w / R.Ya : 0;
    out[r] = [Math.max(0, a + born - up - dc), Math.max(0, w + up - old - da), Math.max(0, o + old - dO)];
    info[r] = { born, dc, da, dO, a, w, o, L: R.L, hold: ctx ? 1 / Math.max(0.2, ctx.q[r] || 1) : 1, over };
  }
  return { out, info };
}
// the core's first step asks this for each town (29zo); null keeps the old way (no peoples on the map)
function popTown(c, k, x, D0, D) {
  const id = c.id, m0 = ECO.kin.length && D0.kin && D0.kin[id];
  const ka = kaOf(D0, id, m0 && Object.keys(m0).some(kinById) ? m0 : null); if (!Object.keys(ka).length) return null;
  const ctx = popCtx(id, k, D0, ka), b0 = (x.birth0 != null ? x.birth0 : x.birth) * (1 + 0.4 * Math.max(0, ctx.pm - 1));
  const { out } = popYear(ka, popLh(id, x), b0, popExtra(x), ctx);
  const S = kaSum(out), T = Math.max(0.05, S[0] + S[1] + S[2]), ka1 = {};
  for (const [r, v] of Object.entries(out)) ka1[r] = v.map(q => simRound(q / T));
  D.ka = D.ka || {}; D.ka[id] = ka1;
  return { T, ag: S.map(q => simRound(Math.max(0.01, q) / T)) };
}
// after the peoples have moved, bred across and suffered (kinStep), each people's ages follow its new share of the town
{ const da = dynAdvance; dynAdvance = function (C, E) { const D = da(C, E);
  try { if (D.ka) for (const [id, ka] of Object.entries(D.ka)) {
    const m = D.kin && D.kin[id]; if (!m) continue; const out = {};
    for (const [r, s] of Object.entries(m)) { if (!(s > 0)) continue; const v = ka[r], t = v ? v[0] + v[1] + v[2] : 0; out[r] = t > 1e-9 ? v.map(q => simRound(q * s / t)) : [0.3, 0.6, 0.1].map(q => simRound(q * s)); }
    if (Object.keys(out).length) D.ka[id] = out; else delete D.ka[id];
  } } catch (err) { console.error('pop ages', err); }
  return D; }; }
// the year as shown: each town's births and deaths are what its peoples and their ages give
const POPY = new Map();
// v0.31.0 (the owner's step 5): who is rich and who is poor goes by people. The town's classes (29g) are shared out among its
// peoples by standing: the ruling people rises, a people its rulers hate sinks, a hated one among neighbours sinks a little, and
// the shares are fitted so every class and every people still adds up.
const KCLS = new Map(), KCLQ = ['hi', 'mid', 'low', 'poor', 'slave'], KCLW = [1.2, 0.6, 0, -0.8, -1.4];
function kinClassOf(id, m) {
  const cl = KCLS.get(id); if (!cl || !m) return null; const ids = Object.keys(m).filter(r => kinById(r) && m[r] > 0); if (ids.length < 2) return null;
  const T = KCLQ.map(q => cl[q] ? cl[q].n : 0), tt = T.reduce((a, v) => a + v, 0); if (!(tt > 0)) return null; const col = T.map(v => v / tt);
  const R = kinRulers(govState(id)), st = r => { let v = 0; if (R && R.r === r) v += 1; else if (R && kinById(R.r) && kinById(R.r).rel[r] === -1) v -= 1; v -= 1.5 * kinHated(m, r); return clamp(v, -2, 1.5); };
  const X = {}; for (const r of ids) { const sv = st(r); X[r] = col.map((c, i) => m[r] * c * Math.exp(KCLW[i] * sv)); }
  for (let it = 0; it < 12; it++) {
    for (let i = 0; i < 5; i++) { let s = 0; for (const r of ids) s += X[r][i]; if (s > 0) for (const r of ids) X[r][i] *= col[i] / s; }
    for (const r of ids) { const s = X[r].reduce((a, v) => a + v, 0); if (s > 0) X[r] = X[r].map(v => v * m[r] / s); }
  }
  const out = {}; for (const r of ids) { const s = X[r].reduce((a, v) => a + v, 0) || 1; out[r] = X[r].map(v => v / s); } return out;
}
// the poor go hungrier and sicker: a people with more of its own in want bears more of the town's hunger and plague
{ const ku = kinUneven; kinUneven = function (id, k, x, m, E, fit, memo) {
  const U = ku(id, k, x, m, E, fit, memo);
  try { if (U.ids.length < 2) return U; const C = kinClassOf(id, m); if (!C) return U; const part = re => { let v = 0; for (const p of x.dParts || []) if (re.test(p[0])) v += p[1]; return v; };
    const hard = part(/^ความอดอยาก|^โรคระบาด/); if (!(hard > 0)) return U; const want = r => C[r] ? C[r][3] + C[r][4] + 0.5 * C[r][2] : 0; let wm = 0; for (const r of U.ids) wm += m[r] * want(r); if (!(wm > 0)) return U;
    for (const r of U.ids) { const e = 0.5 * hard * (want(r) / wm - 1); if (Math.abs(e) < 1e-4) continue; U.ex[r] += e; U.why[r].push([e > 0 ? 'ยากจนกว่าเผ่าอื่นจึงอดและป่วยหนักกว่า' : 'มีกินมีใช้กว่าเผ่าอื่นจึงรอดมากกว่า', e]); }
  } catch (err) { console.error('kin class', err); }
  return U; }; }
{ const dy = dynYear; dynYear = function (rows) { KCLS.clear(); try { for (const r of rows || []) if (r && r.c && r.cls) KCLS.set(r.c.id, r.cls); } catch (e) { } dy(rows); POPY.clear(); if (!ECON) return;
  try { const D = dynC(), byS = new Map();
    for (const [id, x] of DYN.city) {
      const ka = kaOf(D, id, null); if (!Object.keys(ka).length) continue; const ctx = popCtx(id, x.k, D, ka), b0 = x.birth, d0 = x.death, Lh = popLh(id, x), ext = popExtra(x), { info } = popYear(ka, Lh, b0 * (1 + 0.4 * Math.max(0, ctx.pm - 1)), ext, ctx);
      let born = 0, dead = 0, kids = 0, kd = 0; for (const v of Object.values(info)) { born += v.born; dead += v.dc + v.da + v.dO; kids += v.a; kd += v.dc; }
      const S = kaSum(ka), T = Math.max(1e-9, S[0] + S[1] + S[2]);
      x.birth0 = b0; x.death0 = d0; x.birth = born / T; x.death = dead / T; x.ag = S.map(q => q / T);
      x.dParts = (x.dParts || []).filter(p => p[0] !== POP_CROWD); { let cw = 0, ct = 0; for (const v of Object.values(info)) { const n = v.a + v.w + v.o; cw += n * 0.012 * v.over; ct += n; } if (ct > 0 && cw / ct > 0.0005) x.dParts.push([POP_CROWD, cw / ct]); }
      const sum = x.dParts.reduce((a, p) => a + p[1], 0), gap = x.death - sum; if (Math.abs(gap) > 0.0005) x.dParts = [...x.dParts, [POP_AGE_ROW, gap]];
      POPY.set(id, { info, T, kidDeath: kids > 0 ? kd / kids : 0 });
      const s = typeof govState === 'function' ? govState(id) : null; if (s) { const o = byS.get(s.id) || { p: 0, b: 0, d: 0 }; const p = x.people || 0; o.p += p; o.b += x.birth * p; o.d += x.death * p; byS.set(s.id, o); }
    }
    for (const [sid, o] of byS) { const st = DYN.state.get(sid); if (st && o.p > 0) { st.b = o.b / o.p; st.d = o.d / o.p; } }
  } catch (err) { console.error('pop year', err); } }; }
// the community card: each people's ages, births and deaths
{ const rf = refreshForm; refreshForm = function () { rf(); try {
  const box = $('cfDyn'), P = sel ? POPY.get(sel) : null; if (!box || box.hidden || !P) return; const L = Object.entries(P.info).filter(([r]) => kinById(r)); if (!L.length) return;
  const pk = v => (v * 1000).toFixed(0), pc = v => Math.round(v * 100) + '%';
  let h = `<div class="tr"><b>แต่ละเผ่าตามวัย</b> <small>ต่อพันคนของเผ่านั้นต่อปี</small></div>`;
  const CL = kinClassOf(sel, kinMix(sel));
  for (const [r, v] of L.sort((a, b) => (b[1].a + b[1].w + b[1].o) - (a[1].a + a[1].w + a[1].o))) {
    const o = kinById(r), t = Math.max(1e-9, v.a + v.w + v.o);
    const Cl = CL && CL[r], cls = Cl ? ' · ' + KCLQ.map((q, i) => Cl[i] >= 0.005 ? CLS[q] + ' ' + pc(Cl[i]) : '').filter(Boolean).join(' ') : '';
    h += `<div class="tr w"><i class="sdot" style="background:${o.col}"></i>${esc(o.name)} · เด็ก ${pc(v.a / t)} ผู้ใหญ่ ${pc(v.w / t)} ชรา ${pc(v.o / t)} · เกิด ${pk(v.born / t)} ตาย ${pk((v.dc + v.da + v.dO) / t)} · เด็กตาย ${v.a > 0 ? pk(v.dc / v.a) : 0} ต่อพันเด็ก${isFinite(v.L) ? '' : ' · ไม่แก่ตาย'}${Math.abs(v.hold - 1) > 0.03 ? ' · ที่ดินและอาหารรับเผ่านี้ได้ ' + pc(v.hold) + ' ของค่าเฉลี่ย' : ''}${v.over > 0.02 ? ' · แน่นเกินที่รับได้' : ''}${cls}</div>`;
  }
  box.insertAdjacentHTML('beforeend', `<div class="popkin" style="flex-basis:100%;width:100%">${h}</div>`);
} catch (err) { console.error('cfDyn ages', err); } }; }
// each year's births and deaths of the whole map, per thousand, for the charts (and for setting the rates)
{ const dr = dynRecord; dynRecord = function (y, E) { dr(y, E); try { const h = TL.hist.get(y); if (!h) return; let p = 0, b = 0, d = 0, kd = 0, kn = 0; for (const x of DYN.city.values()) { const q = x.people || 0; p += q; b += x.birth * q; d += x.death * q; const P = POPY.get(x.id); if (P) { kd += P.kidDeath * q * x.ag[0]; kn += q * x.ag[0]; } }
  if (p > 0) { h.w.b = 1000 * b / p; h.w.d = 1000 * d / p; } if (kn > 0) h.w.kd = 1000 * kd / kn; } catch (err) { } }; }
