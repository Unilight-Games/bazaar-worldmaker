// ---------- the ways goods travel ----------
// boats: the sea and the lakes, and the rivers wide enough for a barge (the user's big rivers and rivers, and the map's wider ones);
// caravans: any land, cheap on a road and dear off it. A load changes from one to the other at a city's quay for little,
// anywhere else for more.
const NAVW = 2.2;
// v0.18.5, the owner's rule: a river takes small boats and ferries only; a great river takes the merchant ships. NAVR marks a hex of
// a navigable river 2 when a merchant ship gets up it (the user's great rivers, and the map's rivers at least NAVBIG wide) and 1 when
// only small boats do (the user's rivers, and the map's narrower navigable ones). Goods carried up a small boat's river cost ESMALL
// times a ship's river: small loads, slow going. Both numbers are Claude's.
const NAVBIG = 3.3, ESMALL = 3.5;
const WATR = new Uint8Array(N), NAVR = new Uint8Array(N), RIVM = new Uint8Array(N), PORTZ = new Uint8Array(N);
// v0.33.0: which way a river flows, for each link of it: RIVD[u] bit k set when going from u to its k-th neighbour is downstream
const RIVD = new Uint8Array(N);
// v0.33.0 (the owner, 1 Dec 2026): what each way costs, as multipliers of the base costs below, for one map (29zzj sets them
// from ECO.haul): the sea and the lakes, the great rivers, the small boats' rivers, going upriver, a quay, a bank, the railway,
// the roads, and open land
const HAUL0 = { sea: 1, river: 1, small: 1, up: 1, quay: 1, bank: 1, rail: 1, road: 1, land: 1, dens: 1, back: 1 };   // dens, back: the discounts of a busy line and of the return way (29zzj)
let HAULM = { ...HAUL0 };
const ICEF = new Float32Array(N), ICEX = new Float32Array(N).fill(1);   // v0.28.1: the share of the year a hex lies frozen, and what that does to a boat's step (29zze)
const NPX = new Float32Array(N), NPY = new Float32Array(N), NPC = new Uint16Array(N);
// v0.46.2 (the owner, 4 Dec 2026: the canal he cut between Luxonia and Estrecreek carried nothing): a canal is still water
// behind locks, so its links are kept apart from a river's. CANM[u] bit k set when the way from u to its k-th neighbour runs
// along a canal: no current either way, and a step costs ECANAL, a sheltered coastal lane's price, under the map's sea
// multiplier. Before, a canal was costed as a river (0.22 a hex, and twice that against the way it was drawn), and under the
// Roman carriage table a sea lane a hex off the shore cost about an eighth of it, so ships sailed round. The number is Claude's.
const CANM = new Uint8Array(N), ECANAL = 0.11;
function eLink(u, v, can) { const k = nbIndex(u, v); if (k < 0) return; RIVM[u] |= 1 << k; RIVM[v] |= 1 << REVK[k]; if (can) { CANM[u] |= 1 << k; CANM[v] |= 1 << REVK[k]; } }
function eRiverRun(xs, ys, runs, cls, can) {      // one navigable stretch: the hexes it passes, linked in order; cls 2 ships, 1 small boats; can, a canal
  let prev = -1; const hs = [];
  for (let j = 0; j < xs.length; j++) {
    const h = hexAt(xs[j], ys[j]); if (h < 0) { prev = -1; continue; }
    if (!WATR[h]) { NAVR[h] = Math.max(NAVR[h], cls || 2); NPX[h] += xs[j]; NPY[h] += ys[j]; NPC[h]++; }
    if (prev >= 0 && prev !== h) eLink(prev, h, can);
    if (prev !== h) hs.push(h);
    prev = h;
  }
  if (hs.length) runs.push({ hs, a: [xs[0], ys[0]], b: [xs[xs.length - 1], ys[ys.length - 1]], can: !!can });
}
function eWaterways() {
  WATR.fill(0); NAVR.fill(0); RIVM.fill(0); CANM.fill(0); NPX.fill(0); NPY.fill(0); NPC.fill(0);
  for (let i = 0; i < N; i++) if (isW(eff(i))) WATR[i] = 1;
  const runs = [];
  for (const r of BRIV) {
    if (r.s || r.w < NAVW) continue;
    let xs = [], ys = [];
    for (let j = r.s0; j < r.s1; j++) {
      if (sampleOff(j)) { if (xs.length > 1) eRiverRun(xs, ys, runs, r.w >= NAVBIG ? 2 : 1); xs = []; ys = []; continue; }
      xs.push(BS.x[j]); ys.push(BS.y[j]);
    }
    if (xs.length > 1) eRiverRun(xs, ys, runs, r.w >= NAVBIG ? 2 : 1);
  }
  for (const r of ED.rivers) {
    if (r.kind !== 'big' && r.kind !== 'river' && r.kind !== 'canal') continue;   // v0.21.0: a canal carries sea-going ships
    const d = RDER.get(r.id); if (!d) continue;
    const xs = [], ys = [];                          // the drawn line, half a unit apart, so no hex on it is skipped
    for (let i = 0; i < d.q.length - 1; i++) { const a = d.q[i], b = d.q[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.5)); for (let s = 0; s < n; s++) { xs.push(a[0] + (b[0] - a[0]) * s / n); ys.push(a[1] + (b[1] - a[1]) * s / n); } }
    const e = d.q[d.q.length - 1]; xs.push(e[0]); ys.push(e[1]);
    eRiverRun(xs, ys, runs, r.kind === 'big' || r.kind === 'canal' ? 2 : 1, r.kind === 'canal');
  }
  for (let i = 0; i < N; i++) if (NPC[i]) { NPX[i] /= NPC[i]; NPY[i] /= NPC[i]; } else { NPX[i] = CX[i]; NPY[i] = CY[i]; }
  // which way each stretch flows (v0.33.0): the end beside the sea or a lake is its mouth; failing that, the end beside another
  // navigable river (a tributary joins its main stream); failing both, the stretch flows as it was drawn, source first
  RIVD.fill(0);
  const wetBy = h => { for (let k = 0; k < 6; k++) { const v = NB[h * 6 + k]; if (v >= 0 && WATR[v]) return true; } return false; };
  const navBy = (h, own) => { for (let k = 0; k < 6; k++) { const v = NB[h * 6 + k]; if (v >= 0 && NAVR[v] && !own.has(v)) return true; } return false; };
  for (const r of runs) {
    const own = new Set(r.hs), a = r.hs[0], b = r.hs[r.hs.length - 1];
    if (r.can) { r.mouth = -1; continue; }           // v0.46.2: a canal has no current, and no mouth
    let fwd = true; if (r.hs.length > 1) { const wa = wetBy(a), wb = wetBy(b); if (wa !== wb) fwd = wb; else { const na = navBy(a, own), nb = navBy(b, own); if (na !== nb) fwd = nb; } }
    const seq = fwd ? r.hs : r.hs.slice().reverse();
    for (let i = 0; i + 1 < seq.length; i++) { const k = nbIndex(seq[i], seq[i + 1]); if (k >= 0) RIVD[seq[i]] |= 1 << k; }
    r.mouth = seq[seq.length - 1];
  }
  // a river that ends a step short of the sea, a lake or another river flows on into it: each end of a stretch is joined to the
  // nearest water or navigable river beside it, so a mouth reaches the sea and a tributary its main stream
  for (const r of runs) {
    const own = new Set(r.hs);
    for (const [h, p] of [[r.hs[0], r.a], [r.hs[r.hs.length - 1], r.b]]) {
      if (h < 0 || WATR[h]) continue;
      let best = -1, bd = 1e9;
      for (let k = 0; k < 6; k++) {
        const v = NB[h * 6 + k]; if (v < 0 || own.has(v) || !(WATR[v] || NAVR[v])) continue;
        const d = Math.hypot((NAVR[v] ? NPX[v] : CX[v]) - p[0], (NAVR[v] ? NPY[v] : CY[v]) - p[1]); if (d < bd) { bd = d; best = v; }
      }
      if (best >= 0 && bd <= 1.6 * DY) { eLink(h, best, r.can); if (r.can) continue; if (h === r.mouth) { const k = nbIndex(h, best); if (k >= 0) RIVD[h] |= 1 << k; } else { const k = nbIndex(best, h); if (k >= 0 && !WATR[best]) RIVD[best] |= 1 << k; } }
    }
  }
  // how far each water hex lies from the shore: boats keep to the coast, so their lanes gather along it
  SHORE.fill(0);
  let ring = [];
  for (let i = 0; i < N; i++) if (WATR[i]) for (let k = 0; k < 6; k++) { const v = NB[i * 6 + k]; if (v >= 0 && !WATR[v]) { SHORE[i] = 1; ring.push(i); break; } }
  for (let d = 2; d <= 3; d++) { const nx = []; for (const u of ring) for (let k = 0; k < 6; k++) { const v = NB[u * 6 + k]; if (v >= 0 && WATR[v] && !SHORE[v]) { SHORE[v] = d; nx.push(v); } } ring = nx; }
  for (let i = 0; i < N; i++) if (WATR[i] && !SHORE[i]) SHORE[i] = 4;
}
const SHORE = new Uint8Array(N);
const WCOST = { S: [0, 0.1, 0.15, 0.2, 0.25], L: [0, 0.11, 0.16, 0.21, 0.26] };   // a lane one hex off the shore is the cheapest
WCOST.i = WCOST.S;                                  // the archipelago: sheltered channels, as cheap as the open sea
// The shipping lanes: on each sea and each lake the boats keep to one network joining its harbours and river mouths. It grows
// from one harbour, each time reaching out to the nearest harbour not yet joined, so every load on that water shares its lanes.
const LANE = new Uint8Array(N), LANEH = new Uint8Array(N), WCOMP = new Int32Array(N);
function eLanes(cities) {
  LANE.fill(0); LANEH.fill(0); WCOMP.fill(-1);
  let nc = 0;
  for (let i = 0; i < N; i++) {                     // the bodies of water, one number each
    if (!WATR[i] || WCOMP[i] >= 0) continue;
    const st = [i]; WCOMP[i] = nc;
    while (st.length) { const u = st.pop(); for (let k = 0; k < 6; k++) { const v = NB[u * 6 + k]; if (v >= 0 && WATR[v] && WCOMP[v] < 0) { WCOMP[v] = nc; st.push(v); } } }
    nc++;
  }
  const term = new Set();
  for (const c of cities) {                         // each city's quay: its nearest water hex on every body of water beside it
    const best = new Map();
    for (const u of [c.h, ...[0, 1, 2, 3, 4, 5].map(k => NB[c.h * 6 + k])]) {
      if (u < 0 || WATR[u]) continue;
      for (let k = 0; k < 6; k++) { const v = NB[u * 6 + k]; if (v < 0 || !WATR[v]) continue; const d = Math.hypot(CX[v] - c.x, CY[v] - c.y), b = best.get(WCOMP[v]); if (!b || d < b[1]) best.set(WCOMP[v], [v, d]); }
    }
    for (const [v] of best.values()) term.add(v);
  }
  for (let i = 0; i < N; i++) if (NAVR[i] && RIVM[i]) for (let k = 0; k < 6; k++) if (RIVM[i] >> k & 1) { const v = NB[i * 6 + k]; if (v >= 0 && WATR[v]) term.add(v); }   // river mouths
  const left = new Set(term), dist = new Float32Array(N), from = new Int32Array(N), seen = new Uint32Array(N), done = new Uint32Array(N);
  let stp = 0;
  while (left.size) {
    const seed = left.values().next().value, comp = WCOMP[seed], tree = [seed];
    left.delete(seed); LANEH[seed] = 1;
    for (;;) {                                       // from the whole network out to the nearest harbour not yet on it
      const s = ++stp; HN2 = 0; let hit = -1;
      for (const t of tree) { seen[t] = s; dist[t] = 0; from[t] = -1; hpush2(t, 0); }
      while (HN2) {
        const u = hpop2(); if (done[u] === s) continue; done[u] = s;
        if (left.has(u)) { hit = u; break; }
        for (let k = 0; k < 6; k++) {
          const v = NB[u * 6 + k]; if (v < 0 || !WATR[v] || WCOMP[v] !== comp || done[v] === s) continue;
          const nd = dist[u] + WCOST[eff(v)][SHORE[v]];
          if (seen[v] !== s || nd < dist[v]) { seen[v] = s; dist[v] = nd; from[v] = u; hpush2(v, nd); }
        }
      }
      if (hit < 0) break;
      left.delete(hit);
      for (let v = hit; v >= 0 && !LANEH[v]; v = from[v]) {   // the way back becomes a lane
        const w = from[v]; LANEH[v] = 1; tree.push(v);
        if (w >= 0) { const k = nbIndex(v, w); if (k >= 0) { LANE[v] |= 1 << k; LANE[w] |= 1 << REVK[k]; } }
      }
    }
  }
}
let RAIL_STEP = 0.3;                                  // one hex by rail, against 0.6 on a royal road and about 2.4 over open grass (mine)
const CAR = { g: 2.4, s: 2.4, v: 2.4, x: 2.4, h: 2.4, e: 2.4, p: 2.6, r: 2.5, y: 2.6, u: 4, c: 3, d: 4.2, t: 4.5, n: 6, f: 3.6, o: 3.4, k: 5, j: 6, w: 6, m: 5.5, a: 3.6, M: 9 };
function caravanStep(u, k, v) {
  const x = EX[u * 6 + k];
  if (RAILE.has(u * 6 + k)) return RAIL_STEP * HAULM.rail;     // a train: cheaper than the best road (v0.17.0)
  if (RDE.has(u * 6 + k)) { const lv = Math.min(RDH[u], RDH[v]); return (lv >= 3 ? 0.6 : lv === 2 ? 0.75 : 0.95) * HAULM.road; }
  const b = eff(v); let c = ((b === 'a' || ZO[v] === 'J') && !NEARC[v] ? 30 : CAR[b] || 3) * HAULM.land;
  return c + (x & 2 ? 3 : x & 1 ? 0.3 : 0) * (1 - Math.min(ICEF[u], ICEF[v])) + EDGEC[u * 6 + k];   // v0.28.1: a frozen river is crossed on the ice   // v0.23.0: a wall in the way
}
const ESEA = 0.11, ELAKE = 0.13, ERIV = 0.22, EQUAY = 0.5, EBANK = 3;
// how far the searches for lines reach, in cost (v0.33.0: set by the hex's real size, 29-economy, so a fine map reaches as far
// in kilometres as a coarse one: 320 at Gresland's 34 km a hex, about 4,500 km over open grass)
let EMAX = 320;
const EWILDR = 12;   // a river through the Florans' jungle away from the towns: boats creep, and pay for it
// The price rule: price = base × (1 + 0.75 × clamp((buy − sell) / min(buy, sell), −1, 1)), here as a share of the base
const eShare = (buy, sell) => { const m = Math.min(buy, sell); if (m <= 1e-6) return buy > sell + 1e-6 ? 1.75 : sell > buy + 1e-6 ? 0.25 : 1; return 1 + 0.75 * Math.max(-1, Math.min(1, (buy - sell) / m)); };
// v0.23.0: prices by class (the owner, 28 Nov 2026: a famine should cost more than three quarters again, and what nobody must
// have should sell less when it is dear). A class has a steepness e (how hard the price answers a shortage) and a demand
// response eta (how far buying falls as the price rises: hardly for bread, much for perfume). With demand N, supply S and the
// demand at a price p being N p^-eta (luxuries swing hard on rarity, yet buyers drop away fastest), the market clears where p = (N p^-eta / S)^e, that is p = (N / S)^(e / (1 + e eta)),
// held between a floor and a ceiling. Old markets show it: food doubled in a season in England in 1315, and rice went from under
// six rupees a maund to over a hundred in parts of Bengal in 1943. Claude's numbers, each open in the table of classes.
const ECLASS = {
  need: { name: 'ของจำเป็น', e: 1.5, eta: 0.1, lo: 0.3, hi: 6, why: 'ขาดแล้วราคาพุ่งได้ถึง 6 เท่า คนยังต้องซื้อแม้แพง' },
  norm: { name: 'ของทั่วไป', e: 1, eta: 0.5, lo: 0.3, hi: 3, why: 'ราคาขึ้นได้ถึง 3 เท่า แพงแล้วคนซื้อน้อยลง' },
  lux: { name: 'ของฟุ่มเฟือย', e: 1.5, eta: 0.6, lo: 0.25, hi: 3, why: 'ของหายากราคาแกว่งแรง ขึ้นได้ถึง 3 เท่า แต่แพงแล้วคนซื้อน้อยลงมากที่สุด' },
};
const ECLS0 = { grain: 'need', protein: 'need', salt: 'need', fuel: 'need', coal: 'need', medicine: 'need', luxury: 'lux', rare: 'lux', jewelry: 'lux', perfume: 'lux', carpet: 'lux', mana: 'lux' };
const eCls = cat => ECLASS[ECAT[cat] && ECAT[cat].el] || ECLASS.norm;
const eX = C => C.e / (1 + C.e * C.eta) * TU('priceSteep');
function ePrice(cat, buy, sell) {               // the price of a class in a market, as a share of its base value
  const C = eCls(cat), hi = C.hi * TU('priceHi');
  if (sell <= 1e-6) return buy > 1e-6 ? hi : 1; if (buy <= 1e-6) return C.lo;
  return clamp(Math.pow(buy / sell, eX(C)), C.lo, hi);
}
const eWant = (cat, need, p) => need * Math.pow(p, -eCls(cat).eta);   // what a market still buys at that price
const EKAPPA = 0.078;   // a unit of travel cost, in base value per load of bulk 1: the continent trades as much as under the old range rule,
                        // and the price gaps now decide who trades with whom
const G2 = new Float32Array(N * 2), D2 = new Uint32Array(N * 2), S2 = new Uint32Array(N * 2);
const HP2 = new Int32Array(N * 14), HF2 = new Float32Array(N * 14);
let HN2 = 0, st2 = 0;
let HMAX2 = 0;   // v0.33.0: the most the heap held (the arrays hold N × 14; a write past them is lost without a word)
function hpush2(id, f) { let i = HN2++; if (HN2 > HMAX2) HMAX2 = HN2; while (i > 0) { const p = (i - 1) >> 1; if (HF2[p] <= f) break; HP2[i] = HP2[p]; HF2[i] = HF2[p]; i = p; } HP2[i] = id; HF2[i] = f; }
function hpop2() {
  const top = HP2[0], lid = HP2[--HN2], lf = HF2[HN2]; let i = 0;
  for (;;) { let c = 2 * i + 1; if (c >= HN2) break; if (c + 1 < HN2 && HF2[c + 1] < HF2[c]) c++; if (HF2[c] >= lf) break; HP2[i] = HP2[c]; HF2[i] = HF2[c]; i = c; }
  if (HN2) { HP2[i] = lid; HF2[i] = lf; }
  return top;
}
// every way on from one state: by caravan to the next land hex, onto a boat at a river or a lane, along a lane or a river,
// and ashore again. near, for a line by water, keeps the caravans to the ground beside its own cities.
function eNext(t, mode, near, f) {
  if (AVOIDZ) { const f0 = f, Z = AVOIDZ; const zx = TU('rivalStep'); f = (s, x) => f0(s, Z[s >> 1] ? x * zx : x); }
  const h = t >> 1;
  if ((t & 1) === 0) {                               // on land, with a caravan
    for (let k = 0; k < 6; k++) { const v = NB[h * 6 + k]; if (v < 0 || WATR[v] || (near && !near[v])) continue; f(v * 2, caravanStep(h, k, v)); }
    if (mode !== 'land') {
      const q = PORTZ[h] ? EQUAY * HAULM.quay : EBANK * HAULM.bank;
      if (NAVR[h]) f(h * 2 + 1, q);
      for (let k = 0; k < 6; k++) { const v = NB[h * 6 + k]; if (v >= 0 && LANEH[v]) f(v * 2 + 1, q); }   // boats wait on the lanes
    }
  } else {                                           // afloat
    const wet = WATR[h];
    for (let k = 0; k < 6; k++) {
      const v = NB[h * 6 + k]; if (v < 0) continue;
      if (wet && WATR[v] && (LANE[h] >> k & 1)) f(v * 2 + 1, WCOST[eff(v)][SHORE[v]] * ICEX[v] * HAULM.sea);
      else if (CANM[h] >> k & 1) f(v * 2 + 1, ECANAL * HAULM.sea * ICEX[v]);   // v0.46.2: still water behind locks, the same both ways
      else if (RIVM[h] >> k & 1) {
        const up = (RIVD[h] >> k & 1) ? 1 : (RIVD[v] >> REVK[k] & 1) ? HAULM.up : 1;   // v0.33.0: against the current, when the river's way is known
        f(v * 2 + 1, (ZO[v] === 'J' && !NEARC[v] ? ERIV * EWILDR : ERIV) * HAULM.river * (NAVR[h] === 1 || NAVR[v] === 1 ? ESMALL * HAULM.small : 1) * ICEX[v] * up);   // v0.18.5: small boats only
      }
    }
    if (!wet) f(h * 2, PORTZ[h] ? EQUAY * HAULM.quay : EBANK * HAULM.bank);
    else for (let k = 0; k < 6; k++) { const v = NB[h * 6 + k]; if (v >= 0 && !WATR[v]) f(v * 2, PORTZ[v] ? EQUAY * HAULM.quay : EBANK * HAULM.bank); }
  }
}
// what one step from a state to the next costs, and what a whole way costs
function eStep(a, b) { let c = Infinity; eNext(a, 'auto', null, (t, x) => { if (t === b && x < c) c = x; }); return c; }
function ePathCost(st) { const z0 = AVOIDZ; AVOIDZ = null; try { return ePathCost0(st); } finally { AVOIDZ = z0; } }
function ePathCost0(st) { let c = 0; for (let i = 0; i + 1 < st.length; i++) c += eStep(st[i], st[i + 1]); return c; }
// the cheapest way from one city to every hex, on land (state 2h) or afloat (2h+1); prev, when given, keeps the way back
function eSearch(src, prev, lim) {
  const s = ++st2, cap = lim || EMAX; HN2 = 0; let g = 0, from = -1;
  const go = (t, c) => { const x = g + c; if (x > cap) return; if (S2[t] !== s || x < G2[t]) { S2[t] = s; G2[t] = x; if (prev) prev[t] = from; hpush2(t, x); } };
  S2[src * 2] = s; G2[src * 2] = 0; if (prev) prev[src * 2] = -1; hpush2(src * 2, 0);
  while (HN2) { const t = hpop2(); if (D2[t] === s) continue; D2[t] = s; g = G2[t]; from = t; eNext(t, 'auto', null, go); }
  return s;
}
// the same from many cities at once: every state learns which of them is nearest (own) and the way back to it (prev).
// att marks the states lines already run through: a step onto one costs EATTK of its price, so a new line joins them.
function eMulti(srcs, att, prev, own) {
  const s = ++st2; HN2 = 0; let g = 0, from = -1, ow = -1;
  const go = (t, c) => { const x = g + (att && att[t] ? c * EATTK : c); if (x > EMAX) return; if (S2[t] !== s || x < G2[t]) { S2[t] = s; G2[t] = x; prev[t] = from; own[t] = ow; hpush2(t, x); } };
  for (const [t, o] of srcs) { if (S2[t] === s) continue; S2[t] = s; G2[t] = 0; prev[t] = -1; own[t] = o; hpush2(t, 0); }
  while (HN2) { const t = hpop2(); if (D2[t] === s) continue; D2[t] = s; g = G2[t]; from = t; ow = own[t]; eNext(t, 'auto', null, go); }
  return s;
}

