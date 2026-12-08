// ---------- what the herds cost, and following kin (v0.31.0) ----------
// The owner (30 Nov 2026) asked how well the herds shield a people from the cold. They shield it most of all (29zzf), and
// now they pay for it: some die on the road, the towns that take in many for the winter grow crowded, and (29zzf) half the
// work of the months away is lost. And the last of Claude's population steps the owner took: people follow those who went
// before them; a road once walked from one town to another draws more along it for some years after.
Object.assign(ETUNE, {
  migrDie: [0.006, 0, 0.03, 0.001, 'คนที่อพยพตามฤดูตายระหว่างทางปีละเท่านี้ของคนที่ไป', 'ประชากรตามวัย'],
  migrCrowd: [0.015, 0, 0.06, 0.001, 'เมืองที่รับฝูงหน้าหนาวเท่ากับคนของตัวเอง ตายเพิ่มปีละเท่านี้ (น้อยกว่าหนึ่งในสิบไม่นับ)', 'ประชากรตามวัย'],
  chainMig: [1, 0, 4, 0.1, 'การย้ายตามญาติ: เส้นทางที่คนเคยย้ายไปดึงคนตามไปอีก (0 คือไม่มี)', 'ประชากรตามวัย']
});
// the year's herds by town: who left, who came
function herdLoad() {
  const E = ECON, out = new Map(), inn = new Map(); if (!E) return { out, inn };
  const byH = new Map(E.cities.map(c => [c.h, c]));
  for (const f of smigNow()) { const a = byH.get(f.a), b = byH.get(f.b); if (a) out.set(a.id, (out.get(a.id) || 0) + f.q); if (b) inn.set(b.id, (inn.get(b.id) || 0) + f.q); }
  return { out, inn };
}
{ const dy = dynYear; dynYear = function (rows) { dy(rows);
  try { if (!ECO.kin.length || !ECON) return; const L = herdLoad();
    for (const [id, x] of DYN.city) {
      const c = ECON.cities[x.k]; if (!c) continue; const fx = townFx(c), p = Math.max(1, x.people || 0);
      // the road: those who go each winter, whether or not the year is divided into seasons
      const went = (L.out.get(id) || 0) / p;
      let msh = 0; if (fx.cs > 0.02) kinEach(kinMix(id), (o, s) => { if (copeOf(o).includes('migr')) msh += s * MIGR_AWAY; });
      const die = TU('migrDie') * Math.max(msh, went); if (die > 0.0002) { x.dParts.push(['ตายระหว่างทางอพยพ', die]); x.death += die; }
      // the hosts
      const h = (L.inn.get(id) || 0) / p; if (h > 0.1) { const v = TU('migrCrowd') * Math.min(1, h); x.dParts.push(['ผู้อพยพหน้าหนาวมาแออัด', v]); x.death += v; x.att -= 15 * Math.min(1, h); x.herdIn = h; }
    }
  } catch (err) { console.error('herds', err); } }; }
// following kin: each year's moves are remembered (D.cn, from town to town, people), fading by a quarter a year
const popChain = (D0, from, to) => { const m = D0 && D0.cn && D0.cn[from]; if (!m || !m[to]) return 1; const x = DYN.city.get(from), p = Math.max(1, (x && x.people) || 1); return 1 + TU('chainMig') * Math.min(2, m[to] / (0.005 * p)); };
{ const da = dynAdvance; dynAdvance = function (C, E) { const D = da(C, E);
  try { const D0 = C.dyn || {}, cn = {}, cs = E.cities;
    for (const [from, m] of Object.entries(D0.cn || {})) for (const [to, q] of Object.entries(m)) { const v = q * 0.75; if (v >= 1) (cn[from] = cn[from] || {})[to] = v; }
    for (const [k, j, q] of DYNMOVE) { const a = cs[k], b = cs[j]; if (!a || !b || !(q > 0)) continue; const m = cn[a.id] = cn[a.id] || {}; m[b.id] = (m[b.id] || 0) + q; }
    for (const [from, m] of Object.entries(cn)) { const top = Object.entries(m).sort((x, y) => y[1] - x[1]).slice(0, 4); cn[from] = Object.fromEntries(top.map(([t, v]) => [t, Math.round(v)])); }
    if (Object.keys(cn).length) D.cn = cn;
  } catch (err) { console.error('chain', err); }
  return D; }; }

// ---------- where movers go (v0.31.2) ----------
// The owner (30 Nov 2026) asked: what if people went to the nearest town with fuel and the best life? Claude's answer, which he
// took: the towns that would not freeze them and live clearly better are the choice; each is scored by how much better it lives
// less how far it is; the movers of a town split over the three best (six, two and a half, one and a half in ten), so they do
// not all pour into one town and pour out again the next year; a town takes in only so many, and the rest go on down the list;
// where no such town is near they go to the least bad one that is still better, and where none is better they stay.
Object.assign(ETUNE, {
  migDist: [0.25, 0, 2, 0.01, 'คนย้ายเลือกเมืองใกล้: ทุกร้อยกิโลเมตรที่ไกลขึ้นหักคะแนนเท่านี้ (คะแนนคือ ln ของความน่าอยู่ที่ดีกว่า)', 'ย้ายถิ่นและท่องเที่ยว'],
  migMargin: [0.05, 0, 0.5, 0.01, 'คนย้ายไปเฉพาะเมืองที่น่าอยู่กว่าเมืองตัวเองอย่างน้อยเท่านี้', 'ย้ายถิ่นและท่องเที่ยว'],
  migCap: [0.3, 0.02, 1, 0.01, 'เมืองหนึ่งรับคนย้ายเข้าได้ไม่เกินเท่านี้ของคนตัวเอง ส่วนที่เกินไปเมืองถัดไป', 'ย้ายถิ่นและท่องเที่ยว'],
  migReach: [1200, 100, 5000, 50, 'คนย้ายมองหาเมืองในระยะเท่านี้กิโลเมตร (ในไทม์ไลน์เจ็ดในสิบของระยะนี้ เพราะเป็นการย้ายของปีเดียว)', 'ย้ายถิ่นและท่องเที่ยว']
});
const MOVE_SPLIT = [0.6, 0.25, 0.15], moveKm = (a, b) => dynHex(a, b) * kmHexNow();
// v0.49.0, the owner's go-ahead of 9 Dec 2026: the way a state's incomers spread (29g ESPREAD) works again. Since the movers
// choose for themselves (v0.31.2) the choice only nudged the order of the towns, and the largest town of a state took the same
// share of its incomers whichever way was set (13% on Gresland, t34). Now each way shapes the choice:
//   clump: size counts for much (a town twice as large weighs as much as one twice as good to live in), so much that a big town is
//          worth moving to for its size alone (the pull of size counts toward the margin a town must be better by), and nearly
//          all go to the first town they choose;
//   even:  of the towns worth moving to, the smaller is the better choice, the movers split evenly over up to eight of them, and a
//          small town takes in as many as a town of the state's middling size could (a third of its own people would hold it back).
//   by pull and with the seasons: as before.
// On Gresland the busiest town of a state takes 17% of its incomers clumped, 13% by pull and 9% evenly, and the twenty smallest
// towns 10%, 20% and 32% (t34); on the system test map clumped puts 71% in one town where by pull the busiest has 25% (t139).
const MOVE_WAY = {
  nat: { sz: 0.15, far: 1, split: MOVE_SPLIT, cap: 1 },
  season: { sz: 0.15, far: 1, split: MOVE_SPLIT, cap: 1 },
  clump: { sz: 1, far: 1, split: [0.85, 0.1, 0.05], cap: 1, pull: true },
  even: { sz: -0.6, far: 1, split: [0.125, 0.125, 0.125, 0.125, 0.125, 0.125, 0.125, 0.125], cap: 1, mean: true },
};
const moveWay = m => MOVE_WAY[m] || MOVE_WAY.nat;
// a town where those who come would freeze: short of fuel in the cold (29zzf)
const moveFreezes = (c, k) => { try { const F = fuelState(c, k); return !!F && F.short * F.cw * townFx(c).harm > 0.15; } catch (e) { return false; } };
// the ranked choices for one town's movers: [j, score], best first; which towns may be chosen at all is ok's (better by the margin,
// within reach); the score, distance and all, only orders them
function moveRank(k, n, ok, score) {
  const good = [], poor = [];
  for (let j = 0; j < n; j++) { if (j === k) continue; const v = ok(j); if (!v) continue; const sc = score(j); if (!isFinite(sc)) continue; (v === 2 ? good : poor).push([j, sc]); }
  const L = good.length ? good : poor; return L.sort((a, b) => b[1] - a[1]);
}
// share one town's movers out: three best, then on down the list while the towns are full; returns what was sent
function moveSend(L, q, cap, put, split) {
  let i = 0, sent = 0;
  for (const sh of split || MOVE_SPLIT) { let want = q * sh;
    while (want > 0.5 && i < L.length) { const j = L[i][0], take = Math.min(want, cap[j]); if (take > 0.5) { put(j, take); cap[j] -= take; want -= take; sent += take; } i++; } }
  return sent;
}
// the settled picture (29g socApply), state by state; a town that would freeze them is not chosen while a warm one is near
const MP = { rows: null, cap: null };
function movePick(rows, A, base, ks, s, mode, mOut, mIn) {
  const E = ECON, n = rows.length; if (MP.rows !== rows) { MP.rows = rows; MP.cap = base.map(b => TU('migCap') * b); }
  const cap = MP.cap, reach = TU('migReach'), dk = TU('migDist'), mg = Math.log(1 + TU('migMargin')), border = 0.75 * (1 - clamp(TU('migWorld'), 0, 1));
  const W = HOOK.on('moveWay') ? moveWay(mode) : { sz: mode === 'clump' ? 0.5 : mode === 'even' ? 0 : 0.15, far: 1, split: MOVE_SPLIT, cap: 1 }, sz = W.sz, frz = rows.map((r, k) => moveFreezes(r.c, k));
  let room = cap;
  if (W.cap !== 1) room = cap.map((c, j) => ks.includes(j) ? c + (W.cap - 1) * TU('migCap') * base[j] : c);   // clumped: the state's own towns take in more
  else if (W.mean && ks.length) { const mid = [...ks].map(j => base[j]).sort((a, b) => a - b)[ks.length >> 1]; room = cap.map((c, j) => ks.includes(j) && base[j] < mid ? c + TU('migCap') * (mid - base[j]) : c); }   // even: a small town of the state, as much as a middling one
  for (const k of [...ks].sort((a, b) => A[a] - A[b])) {
    if (!(mOut[k] > 0.5)) { mOut[k] = 0; continue; } const h = rows[k].c.h;
    const dz = W.pull ? sz - MOVE_WAY.nat.sz : 0, big = j => dz ? dz * Math.log(Math.max(1, base[j]) / Math.max(1, base[k])) : 0;   // the way's pull of size, over the natural one, counts toward a town worth going to
    const ok = j => { const o = rows[j].s || null; if (o !== s && ecoRival(s, o)) return 0; if (moveKm(h, rows[j].c.h) > reach / W.far) return 0; if (Math.log(A[j] / A[k]) + big(j) < mg) return 0; return frz[j] ? 1 : 2; };
    const score = j => Math.log(A[j] / A[k]) - dk * W.far * moveKm(h, rows[j].c.h) / 100 - ((rows[j].s || null) !== s ? border : 0) + sz * Math.log(Math.max(1, base[j]) / Math.max(1, base[k]));
    const L = moveRank(k, n, ok, score);
    mOut[k] = moveSend(L, mOut[k], room, (j, q) => { mIn[j] += q; if (typeof SOCPAIRS !== 'undefined' && q >= 1) SOCPAIRS.push([k, j, q, 'move']); }, W.split);
  }
}
// the timeline (29zo): the year's movers, worst town first, by the same rule on the towns' attraction (att, 0 to 100)
function moveYearFlows(cs, X, P, meanA, D0) {
  const n = cs.length, out = [], cap = P.map(p => 0.04 * p), reach = TU('migReach') * 0.7, dk = TU('migDist'), mg = 100 * TU('migMargin') * 0.6;
  // how a town looks to those choosing it: its attraction, less the cold it would put them in (29zzf)
  const za = z => z.att - (z.coldS ? 25 * Math.min(1.5, z.coldS) : 0);
  const order = cs.map((c, k) => k).sort((a, b) => ((X.get(cs[a].id) || {}).att || 0) - ((X.get(cs[b].id) || {}).att || 0));
  for (const k of order) {
    const c = cs[k], x = X.get(c.id); if (!x || !P[k]) continue; const go = P[k] * clamp(TU('dynMove') * clamp((meanA - x.att) / 35, 0, 1) + x.refuge, 0, 0.08); if (go < 1) continue;
    const W = HOOK.on('moveWay') ? moveWay(c.sto && c.sto.spread) : MOVE_WAY.nat, dz = W.sz - MOVE_WAY.nat.sz, dp = W.pull ? dz : 0;   // v0.49.0: the state's way (above), over the natural one
    const ok = j => { const z = X.get(cs[j].id); if (!z || !P[j]) return 0; if (moveKm(c.h, cs[j].h) > reach / W.far) return 0; if (za(z) + (dp ? 25 * dp * Math.log(Math.max(1, P[j]) / Math.max(1, P[k])) : 0) < x.att + Math.max(3, mg)) return 0; return z.coldS > 0.15 ? 1 : 2; };
    const score = j => { const z = X.get(cs[j].id); return (za(z) - x.att) / 25 - dk * W.far * moveKm(c.h, cs[j].h) / 100 + Math.log(typeof popChain === 'function' ? popChain(D0, c.id, cs[j].id) : 1) + (dz ? dz * Math.log(Math.max(1, P[j]) / Math.max(1, P[k])) : 0); };
    moveSend(moveRank(k, n, ok, score), go, cap, (j, q) => out.push([k, j, q]), W.split);
  }
  return out;
}
