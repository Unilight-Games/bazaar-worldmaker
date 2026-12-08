// ---------- where a good grows (v0.36.0, v0.37.0) ----------
// The owner (2 Dec 2026): he wants to say that a good grows only in country of a kind he sets. v0.36.0 gave each good an
// area made of the kinds of ground, a river, a lake, and the mountains or the sea within so many hexes. The same day he
// asked for the area in fine detail, and took the whole plan (v0.37.0):
//  - ranges of the climate and the ground: height, the warm and the cold season, rain, dryness, the growing season, slope,
//    and where on the map from north to south and west to east; each range may fade out past its ends, so that a hex
//    a little outside still grows some, less the further it lies
//  - the hexes around: near a kind of ground within so many hexes, so many sides of a kind, a navigable river, a mouth
//  - what lies on the map: a feature, a special zone, a kind of place within so many hexes, a state
//  - sets of conditions: the area is any of the sets that grow, less any set marked as left out
//  - named areas, kept with the map and used by many goods; an area for a whole class of goods, which a good of the class
//    takes unless it has its own
//  - an area painted by hand, more or less, and a good dug up in scattered deposits, a share of its area, the same hexes
//    each time
// Inside its area a good grows by its own rule, so a good of the Gresland lore keeps its formula. How: the stats of a
// town's land are counted again over the hexes of each area in use, each hex weighed by how well it suits, and the good's
// rule reads those. Only the hexes of the area are walked, once a year for each different area. The switch is 'goodWhere'.
ECO.cwhere = ECO.cwhere || {}; ECO.wpre = ECO.wpre || [];
const WHR = { keys: new Map(), cache: new Map(), fc: new Map(), stamp: '' };   // fc: what each condition makes of each hex, shared by every area that asks it
// the kinds of condition: [key, name, how it is set]
const WCK = [
  ['b', 'ภูมิประเทศ', 'codes'], ['r', 'มีแม่น้ำในช่อง', 'flag'], ['nv', 'แม่น้ำที่เรือแล่นได้', 'flag'], ['mo', 'ปากแม่น้ำ', 'flag'], ['l', 'ติดทะเลสาบ', 'flag'],
  ['nr', 'ใกล้ภูมิประเทศ', 'codesN'], ['ad', 'ล้อมด้วยภูมิประเทศ', 'codesN'],
  ['h', 'ความสูง', 'range'], ['ts', '', 'range'], ['tw', '', 'range'], ['p', 'ฝนทั้งปี', 'range'], ['ai', 'ความแห้งแล้ง', 'range'], ['gr', 'ฤดูเพาะปลูก', 'range'],
  ['sl', 'ความชัน', 'range'], ['y', 'ตำแหน่งเหนือใต้', 'range'], ['x', 'ตำแหน่งตะวันตกตะวันออก', 'range'],
  ['ft', 'ลักษณะพิเศษ', 'listN'], ['sz', 'เขตพิเศษ', 'list'], ['pt', 'ใกล้สถานที่', 'listN'], ['st', 'อยู่ในรัฐ', 'list']
];
const WCKM = Object.fromEntries(WCK.map(x => [x[0], x]));
const wckName = k => k === 'ts' || k === 'tw' ? CLL[k].name : WCKM[k][1];
// the ranges: unit, step, the gap a fade starts with, and the value of a hex
const WRANGE = {
  h: ['ม.', 50, 200, (A, i) => A.h[i]], ts: ['°C', 1, 3, (A, i) => A.ts[i]], tw: ['°C', 1, 3, (A, i) => A.tw[i]], p: ['มม.', 50, 200, (A, i) => A.p[i]],
  ai: ['', 0.05, 0.1, (A, i) => A.ai[i]], gr: ['% ของปี', 5, 10, (A, i) => A.grow ? 100 * A.grow[i] : (A.ts[i] >= 5 ? 100 : 0)],
  sl: ['ม.', 25, 100, (A, i) => { let m = 0; const hi = A.h[i]; for (let k = 0; k < 6; k++) { const v = NB[i * 6 + k]; if (v >= 0 && !isW(eff(v)) && !isNaN(A.h[v])) m = Math.max(m, Math.abs(A.h[v] - hi)); } return m; }],
  y: ['% จากขอบเหนือ', 5, 10, (A, i) => 100 * CY[i] / G.h], x: ['% จากขอบตะวันตก', 5, 10, (A, i) => 100 * CX[i] / G.w]
};
const WMAXN = { nr: 12, ad: 6, ft: 8, pt: 8 };
const wNum = (v, d) => { const n = +v; return Number.isFinite(n) ? n : d; };
function wcClean(c) {
  if (!c || !WCKM[c.k]) return null; const how = WCKM[c.k][2], o = { k: c.k };
  if (how === 'codes' || how === 'codesN') o.v = typeof c.v === 'string' ? [...new Set(c.v)].filter(ch => CODES.includes(ch)).join('') : '';
  if (how === 'list' || how === 'listN') o.v = Array.isArray(c.v) ? [...new Set(c.v.filter(x => typeof x === 'string').map(x => x.slice(0, 40)))].slice(0, 60) : [];
  if (how === 'codesN' || how === 'listN') o.n = clamp(Math.round(wNum(c.n, c.k === 'ad' ? 2 : 1)), c.k === 'ad' || c.k === 'nr' ? 1 : 0, WMAXN[c.k]);
  if (how === 'range') { o.lo = wNum(c.lo, 0); o.hi = wNum(c.hi, 0); if (o.lo > o.hi) [o.lo, o.hi] = [o.hi, o.lo]; const f = wNum(c.f, 0); if (f > 0) o.f = f; }
  return o;
}
const wsClean = s => s && typeof s === 'object' ? { ...(s.ex ? { ex: 1 } : {}), c: (Array.isArray(s.c) ? s.c : []).map(wcClean).filter(Boolean).slice(0, 16) } : null;
const wIds = a => Array.isArray(a) ? [...new Set(a.map(x => Math.round(+x)).filter(i => i >= 0 && i < N))].sort((x, y) => x - y).slice(0, 40000) : [];
// an area as kept: { sets, pre, pa, pc, dep }; the five fields of v0.36.0 read as one set
function whereClean(o) {
  if (!o || typeof o !== 'object') return null; if (o.all) return { all: 1 };   // v0.38.0: no area at all, over the class's and the good's nature
  const w = {};
  let sets = Array.isArray(o.sets) ? o.sets.map(wsClean).filter(Boolean).slice(0, 8) : [];
  if (!Array.isArray(o.sets)) {
    const c = []; if (typeof o.b === 'string' && o.b) c.push({ k: 'b', v: o.b }); if (o.r) c.push({ k: 'r' }); if (o.l) c.push({ k: 'l' });
    if (o.m >= 1) c.push({ k: 'nr', v: 'M', n: o.m }); if (o.c >= 1) c.push({ k: 'nr', v: 'Si', n: o.c });
    if (c.length) sets = [wsClean({ c })];
  }
  if (sets.length) w.sets = sets;
  if (typeof o.pre === 'string' && o.pre) w.pre = o.pre.slice(0, 40);
  const pa = wIds(o.pa), pc = wIds(o.pc); if (pa.length) w.pa = pa; if (pc.length) w.pc = pc;
  if (o.dep && typeof o.dep === 'object') w.dep = { d: clamp(wNum(o.dep.d, 0.2), 0.01, 1), s: Math.round(wNum(o.dep.s, 1)) % 1e6 };
  if (o.lim) w.lim = 1; const rt = wNum(o.rate, 0); if (rt > 0) w.rate = Math.min(rt, 1e4);   // v0.40.0: only a limit on the good's own rule; the yield of a hex of the area
  return Object.keys(w).some(k => k !== 'lim' && k !== 'rate') ? w : null;
}
const wpreById = id => ECO.wpre.find(p => p.id === id) || null;
// what an area comes to once its named set is put in
function whereEff(w) {
  const p = w.pre && wpreById(w.pre), sets = p ? p.sets : w.sets || [];
  return { sets, pa: w.pa || [], pc: w.pc || [], dep: w.dep || null, lim: !!w.lim, wet: sets.some(x => !x.ex && x.c.some(c => c.k === 'b' && /[SLi]/.test(c.v || ''))) };
}
const wcIdle = c => { const how = WCKM[c.k][2]; return (how === 'codes' || how === 'codesN') ? !c.v : (how === 'list' || how === 'listN') ? !c.v.length : false; };
function whereTrivial(E) {                         // an area that leaves no hex out
  const inc = E.sets.filter(s => !s.ex), ex = E.sets.filter(s => s.ex && s.c.some(c => !wcIdle(c)));
  const full = inc.length ? inc.some(s => s.c.every(wcIdle)) : !E.pa.length;
  return full && !ex.length && !E.dep && !E.pc.length;
}
const wHash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(36); };
const whereKeyE = E => 'w' + wHash(JSON.stringify(E));
// the good's own area, else its class's
const whereOwn = g => { const o = g.custom ? ECO.custom.find(x => x.id === g.id) : ECO.goods[g.id]; return o ? whereClean(o.where) : null; };
const whereBase = g => whereClean(ECO.cwhere[g.cat]) || (typeof whereNat === 'function' && whereNat(g) ? whereClean(whereNat(g)) : null);   // what a good takes when it has none of its own
const whereOf = g => { const o = whereOwn(g); return o ? (o.all ? null : o) : whereBase(g); };
// ---- how well each hex suits an area ----
function whereBfs(src, lim) {
  const d = new Uint8Array(N).fill(99), q = []; for (let i = 0; i < N; i++) if (src(i)) { d[i] = 0; q.push(i); }
  for (let h = 0; h < q.length; h++) { const u = q[h]; if (d[u] >= lim) continue; for (let k = 0; k < 6; k++) { const v = NB[u * 6 + k]; if (v >= 0 && d[v] > d[u] + 1) { d[v] = d[u] + 1; q.push(v); } } }
  return d;
}
const wRiver = i => (RV[i] === '1' && shownAt(i)) || URVH.has(i);
const wNbAny = (i, f) => { for (let k = 0; k < 6; k++) { const v = NB[i * 6 + k]; if (v >= 0 && f(v)) return true; } return false; };
function wcFactor(c, fac, A) {                     // multiplies each hex's factor by what this condition makes of it
  if (wcIdle(c)) return;
  const how = WCKM[c.k][2], mul = f => { for (let i = 0; i < N; i++) if (fac[i] > 0) fac[i] *= f(i); };
  if (c.k === 'b') mul(i => c.v.includes(eff(i)) ? 1 : 0);
  else if (c.k === 'r') mul(i => wRiver(i) ? 1 : 0);
  else if (c.k === 'nv') mul(i => NAVR[i] ? 1 : 0);
  else if (c.k === 'mo') mul(i => wRiver(i) && wNbAny(i, v => isSea(eff(v))) ? 1 : 0);
  else if (c.k === 'l') mul(i => eff(i) === 'L' || wNbAny(i, v => eff(v) === 'L') ? 1 : 0);
  else if (c.k === 'nr') { const d = whereBfs(i => c.v.includes(eff(i)), c.n); mul(i => d[i] <= c.n ? 1 : 0); }
  else if (c.k === 'ad') mul(i => { let n = 0; for (let k = 0; k < 6; k++) { const v = NB[i * 6 + k]; if (v >= 0 && c.v.includes(eff(v))) n++; } return n >= c.n ? 1 : 0; });
  else if (how === 'range') {
    const val = WRANGE[c.k][3], f = c.f || 0;
    mul(i => { const v = val(A, i); if (!Number.isFinite(v)) return 0; if (v >= c.lo && v <= c.hi) return 1; if (!f) return 0; const out = v < c.lo ? c.lo - v : v - c.hi; return Math.max(0, 1 - out / f); });
  }
  else if (c.k === 'ft') { const has = i => { const x = ECO.feat[i]; return !!x && x !== '.' && c.v.includes(x) && !!featAt(i); }; if (c.n) { const d = whereBfs(has, c.n); mul(i => d[i] <= c.n ? 1 : 0); } else mul(i => has(i) ? 1 : 0); }
  else if (c.k === 'sz') mul(i => c.v.includes(ECO.szc[i]) ? 1 : 0);
  else if (c.k === 'st') mul(i => c.v.includes(ECO.cells[i]) ? 1 : 0);
  else if (c.k === 'pt') { const at = new Uint8Array(N); for (const p of ptLike()) { if (!c.v.includes(p.k)) continue; const h = p.h != null ? p.h : hexAt(p.x, p.y); if (h >= 0) at[h] = 1; } const d = whereBfs(i => at[i] === 1, c.n); mul(i => d[i] <= c.n ? 1 : 0); }
}
function wcArr(c, A) {                            // one condition over the whole map, worked out once while the ground stands
  const key = JSON.stringify(c); let f = WHR.fc.get(key); if (f) return f;
  f = new Float32Array(N).fill(1); wcFactor(c, f, A); if (WHR.fc.size > 400) WHR.fc.clear(); WHR.fc.set(key, f); return f;
}
function whereSet(s, A) {
  const fac = new Float32Array(N).fill(1);
  for (const c of s.c) { if (wcIdle(c)) continue; const f = wcArr(c, A); for (let i = 0; i < N; i++) if (fac[i] > 0) fac[i] *= f[i]; }
  return fac;
}
const wNoise = (i, seed) => { let h = Math.imul(i ^ Math.imul(seed, 0x9e3779b1), 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
function whereSuit(E) {                            // 0 to 1 for each hex, and the hexes above 0
  const A = climEnsure(), s = new Float32Array(N), inc = E.sets.filter(x => !x.ex), ex = E.sets.filter(x => x.ex && x.c.some(c => !wcIdle(c)));
  if (inc.length) for (const x of inc) { const f = whereSet(x, A); for (let i = 0; i < N; i++) if (f[i] > s[i]) s[i] = f[i]; }
  else if (!E.pa.length) s.fill(1);
  for (const x of ex) { const f = whereSet(x, A); for (let i = 0; i < N; i++) if (f[i] > 0) s[i] *= 1 - f[i]; }
  if (E.dep) {                                     // scattered deposits: the share of the area where a patch and its hex score highest
    const cell = 5 * R, val = i => 0.65 * wNoise((Math.floor(CX[i] / cell) * 7919 + Math.floor(CY[i] / cell)) | 0, E.dep.s + 17) + 0.35 * wNoise(i, E.dep.s), sc = [];
    for (let i = 0; i < N; i++) if (s[i] > 0) sc.push(val(i));
    if (sc.length) { sc.sort((a, b) => b - a); const cut = sc[Math.min(sc.length - 1, Math.max(0, Math.ceil(sc.length * E.dep.d) - 1))]; for (let i = 0; i < N; i++) if (s[i] > 0 && val(i) < cut) s[i] = 0; }
  }
  for (const i of E.pa) s[i] = 1; for (const i of E.pc) s[i] = 0;
  const list = []; for (let i = 0; i < N; i++) if (s[i] > 0.001) list.push(i); else s[i] = 0;
  return { s, list };
}
function whereArea(E, key) { let a = WHR.cache.get(key); if (!a) { const t0 = performance.now(); a = whereSuit(E); WHR.tSuit = (WHR.tSuit || 0) + performance.now() - t0; WHR.cache.set(key, a); } return a; }
// ---- the year: each good with an area reads the stats of its area ----
{ const ap = ecoApply; ecoApply = function () {
  ap(); WHR.keys.clear();
  for (const g of EGOODS) {
    const w = whereOf(g); g.where = w; g.wk = null; if (!w) continue; const E = whereEff(w); if (whereTrivial(E)) continue;
    const key = whereKeyE({ ...E, lim: false }), f0 = g.f; g.wk = key; g.f0 = f0; g.wgrow = !E.lim; g.wrate = w.rate || 0; g.wwet = E.wet;
    if (!g.off) { const K = WHR.keys.get(key) || { E, ids: new Set(), terms: true }; K.ids.add(g.id); if (!g.terms || g.wgrow) K.terms = false; WHR.keys.set(key, K); }
    // v0.40.0: an area the owner sets makes the good grow in every hex of it, by its rule where that gives more, else by
    // a yield for each hex: his own, or the yield of the town on this map that grows it best for each hex it works
    g.f = H => {
      if (!H.wx) return f0(H); const Hm = H.wx[key]; if (!Hm) return 0; const nat = f0(Hm); if (!g.wgrow) return nat;
      const r = g.wrate || g.wrAuto || 0; return Math.max(nat, r * ((Hm.n || 0) + (g.wwet ? (Hm.lake || 0) + (Hm.sea || 0) : 0)));
    };
  }
}; }
// the areas are worked out again only when the ground under them may have changed, not every year
const whCells = () => { let h = 0; const C = ECO.cells; for (let i = 0; i < C.length; i++) h = (Math.imul(h, 31) + C[i].charCodeAt(0)) | 0; return h; };   // the states' land, which an area may ask for
const whGround = () => {                           // the ground and its weather, read the same each year unless something changed
  const A = climEnsure(); let h = 0, c = 0;
  for (let i = 0; i < N; i++) { h = (Math.imul(h, 31) + eff(i).charCodeAt(0)) | 0; if (i % 5 === 0) c = (c + (A.ts[i] * 7 + A.tw[i] * 3 + A.p[i] * 0.01 + (A.grow ? A.grow[i] * 50 : 0)) * ((i % 13) + 1)) % 1e9; }
  return h + ':' + Math.round(c);
};
const whStamp = () => { return [whGround(), whCells(), featStamp, szStamp, ED.rivers.length, URVH.size, visiblePoints().length].join('|'); };
{ const ep = ecoPrep; ecoPrep = function () { WHR.rated = false; const st = whStamp(); if (st !== WHR.stamp) { WHR.cache.clear(); WHR.fc.clear(); WHR.stamp = st; } return ep.apply(this, arguments); }; }
// the goods of a map made from scratch grow by rules of the ground alone (06-climate): for an area of only such goods, its
// hexes are walked for those rules and the places they count, and nothing else
// the yield of a hex of an area, when the owner sets none (v0.40.1): what one hex of the good's best ground gives on this
// map. The owner found the yield of v0.40.0 so small that his goods hardly grew (3 Dec 2026): it was what a middling town
// got for each hex of all its land, most of which was never the good's ground. Now the whole map is counted once, ground
// by ground (each kind of ground in each zone, as if one town worked all of it), and each good takes the yield per hex of
// the ground that gives it most, among grounds of five hexes or more. A good that grows on no ground of this map takes
// the middle of its class's. Water counts as ground for the goods of water.
function whAutoRates(Hs) {
  const grow = EGOODS.filter(g => g.wgrow && !g.wrate && !g.off); if (!grow.length) return;
  const key = WHR.stamp + '|' + EGOODS.length; if (WHR.densKey !== key) {
    const gi = new Map(), groups = [], own = new Int32Array(N).fill(-1);
    for (let i = 0; i < N; i++) { const k = eff(i) + '|' + ZO[i]; let g = gi.get(k); if (g == null) { g = groups.length; gi.set(k, g); groups.push({ zone: ZO[i] }); } own[i] = g; }
    const Hg = WHR.es(groups, own, () => 1), dens = new Map();
    for (const g of EGOODS) {
      const f = g.f0 || g.f; let best = 0;
      for (const H of Hg) { if (H.hexes < 5) continue; const n = H.n + H.lake + H.sea; if (!(n > 0)) continue; const v = f(H) / n; if (v > best) best = v; }
      dens.set(g.id, best);
    }
    WHR.dens = dens; WHR.densKey = key;
  }
  const byCat = {}; for (const g of EGOODS) { const d = WHR.dens.get(g.id) || 0; if (d > 0) (byCat[g.cat] || (byCat[g.cat] = [])).push(d); }
  for (const g of grow) { const d = WHR.dens.get(g.id) || 0, L = (byCat[g.cat] || []).sort((a, b) => a - b); g.wrAuto = d > 0 ? d : L.length ? L[Math.floor(L.length / 2)] : 0; }
}
function whereRuleStats(cities, own, wfn, a, ids) {
  const Hs = cities.map(() => ({ gx: {}, pt: { ruin: 0, harbour: 0, pillar: 0, oasis: 0 } }));
  for (const i of a.list) {
    const k = own[i]; if (k < 0) continue; const b = eff(i), R = RULEIX[b]; if (!R) continue;
    let mine = null; for (const t of R) if (ids.has(t.g)) (mine || (mine = [])).push(t); if (!mine) continue;
    const H = Hs[k], save = RULEIX[b]; RULEIX[b] = mine; ecoRuleHex(H, i, b, wfn(i, k) * a.s[i]); RULEIX[b] = save;
  }
  for (const p of ptLike()) { const h = p.h != null ? p.h : hexAt(p.x, p.y); if (h < 0 || !(a.s[h] > 0)) continue; const k = own[h]; if (k >= 0 && Hs[k].pt[p.k] != null) Hs[k].pt[p.k] += wfn(h, k) * a.s[h]; }
  return Hs;
}
{ const es = eStats; WHR.es = es; eStats = function (cities, own, wfn, list, sw) {
  const Hs = es(cities, own, wfn, list, sw); if (list || !WHR.keys.size || !HOOK.on('goodWhere')) return Hs; const t0 = performance.now();
  if (!WHR.rated) { WHR.rated = true; whAutoRates(Hs); }
  for (const [key, K] of WHR.keys) {
    const a = whereArea(K.E, key), Hm = !a.list.length ? null : K.terms ? whereRuleStats(cities, own, wfn, a, K.ids) : es(cities, own, wfn, a.list, a.s);
    Hs.forEach((H, k) => { (H.wx || (H.wx = {}))[key] = Hm ? Hm[k] : null; });
  }
  WHR.tAll = (WHR.tAll || 0) + performance.now() - t0; WHR.tStats = WHR.tAll - (WHR.tSuit || 0);
  return Hs;
}; }
// the fields of a town that grows none of a class plant the first good of it whose area takes in the town or the hexes
// beside it (29e-land); a good with no area takes any town
function whereTakes(g, c) {
  if (!g.wk || !HOOK.on('goodWhere')) return true; const K = WHR.keys.get(g.wk); if (!K) return true;
  const a = whereArea(K.E, g.wk), h = c.h != null ? c.h : hexAt(c.x, c.y); if (h < 0) return true;
  if (a.s[h] > 0) return true; for (let j = 0; j < 6; j++) { const v = NB[h * 6 + j]; if (v >= 0 && a.s[v] > 0) return true; }
  return false;
}
// ---- saving: the areas of whole classes, and the named areas ----
{ const sr = ecoSerial; ecoSerial = function () { const o = sr(); if (Object.keys(ECO.cwhere).length) o.cwhere = JSON.parse(JSON.stringify(ECO.cwhere)); if (ECO.wpre.length) o.wpre = JSON.parse(JSON.stringify(ECO.wpre)); return o; }; }
{ const ld = ecoLoad; ecoLoad = function (b) {
  ld(b); ECO.cwhere = {}; ECO.wpre = [];
  const cw = b && b.cwhere; if (cw && typeof cw === 'object') for (const [c, w] of Object.entries(cw)) { const x = whereClean(w); if (x) ECO.cwhere[String(c).slice(0, 20)] = x; }
  const wp = b && b.wpre; if (Array.isArray(wp)) for (const p of wp.slice(0, 40)) { if (!p || typeof p.id !== 'string') continue; ECO.wpre.push({ id: p.id.slice(0, 40), name: ecoStr(p.name, 60) || 'ชุดพื้นที่', sets: (Array.isArray(p.sets) ? p.sets : []).map(wsClean).filter(Boolean).slice(0, 8) }); }
}; }
// ---- the card: an area to edit, of a good or of a whole class ----
let whPaint = null, whBrushN = 1, whPainting = false, whStroke = {}, whDraft = null;
const whCatSel = () => ecoSel && ecoSel.startsWith('cat:') ? ecoSel.slice(4) : null;
function whereTarget() {                           // what the open card edits: the object that keeps the area, and under which key
  const cat = whCatSel(); if (cat) return ECAT[cat] ? { cat, name: ECAT[cat].name, o: ECO.cwhere, key: cat } : null;
  const g = ecoSel && ecoGood(ecoSel); if (!g) return null;
  return { g, name: g.name, get o() { return g.custom ? ECO.custom.find(x => x.id === g.id) : ecoOver(g.id); }, key: 'where' };
}
const whGet = T => T.cat ? ECO.cwhere[T.cat] || null : (T.g.custom ? (ECO.custom.find(x => x.id === T.g.id) || {}).where : (ECO.goods[T.g.id] || {}).where) || null;
function whEdit(T) {                               // the area to change, made if it is not there: a good with none starts from its class's
  const o = T.o; if (!o) return null; const k = T.key;
  let w = o[k];
  if (!w || typeof w !== 'object' || w.all) { const from = T.g && whereBase(T.g); w = o[k] = from ? JSON.parse(JSON.stringify(from)) : {}; }
  else if (!Array.isArray(w.sets)) { const c = whereClean(w); for (const x of Object.keys(w)) delete w[x]; Object.assign(w, c || {}); }
  if (!w.sets) w.sets = [];
  return w;
}
const whSets = w => { const p = w.pre && wpreById(w.pre); return p ? p.sets : w.sets; };
function whTidy(T) {
  if (!T) return; const o = T.o, k = T.key, w = whereClean(o[k]); if (w) o[k] = w; else delete o[k];
  if (T.g && !T.g.custom && !Object.keys(o).length) delete ECO.goods[T.g.id];
  for (const p of ECO.wpre) p.sets = p.sets.map(wsClean).filter(Boolean);
}
const whLand = (() => { const M = new Map(); return k => {
  const A = climEnsure(), kk = k + '|' + (A.stamp || 0) + '|' + N; if (M.has(kk)) return M.get(kk);
  let lo = Infinity, hi = -Infinity; for (let i = 0; i < N; i++) if (!isW(eff(i))) { const x = WRANGE[k][3](A, i); if (Number.isFinite(x)) { if (x < lo) lo = x; if (x > hi) hi = x; } }
  const r = lo <= hi ? [lo, hi] : [0, 0]; M.set(kk, r); return r; }; })();
const fmtRate = v => v >= 1 ? (+v).toFixed(2) : (+v).toPrecision(2);
const whFmt = (k, v) => WRANGE[k][1] < 1 ? (+v).toFixed(2) : Math.round(v).toLocaleString('en-US');
function whCondHTML(c, si, ci) {
  const how = WCKM[c.k][2], at = `data-ws="${si}" data-wc="${ci}"`;
  let h = `<div class="ewc"><div class="erow"><b>${esc(wckName(c.k))}</b><button type="button" class="btn sm warn" data-a="whcdel" ${at}>ลบเงื่อนไข</button></div>`;
  const chips = (sel, opts) => `<div class="echips">${opts.map(([v, name, col]) => `<button type="button" class="echip${sel(v) ? ' on' : ''}" data-a="whpick" ${at} data-v="${esc(v)}">${col ? `<i style="background:${col}"></i>` : ''}${esc(name)}</button>`).join('')}</div>`;
  if (how === 'codes' || how === 'codesN') {
    h += chips(v => (c.v || '').includes(v), [...CODES].map(b => [b, biomeInfo(b).name, chipColor(b)]));
    if (how === 'codesN') h += `<div class="erow"><label>${c.k === 'ad' ? 'ติดกันอย่างน้อย' : 'ในระยะ'} <input type="number" data-f="whn" ${at} min="1" max="${WMAXN[c.k]}" step="1" value="${c.n}"> ${c.k === 'ad' ? 'ด้านจากหกด้าน' : 'ช่อง'}</label></div>`;
  } else if (how === 'range') {
    const [u, st] = WRANGE[c.k], L = whLand(c.k);
    h += `<div class="erow"><label>ตั้งแต่ <input type="number" data-f="whlo" ${at} step="${st}" value="${c.lo}"></label><label>ถึง <input type="number" data-f="whhi" ${at} step="${st}" value="${c.hi}"></label><span class="w">${esc(u)}</span></div>`
      + `<div class="erow"><label>ไล่ระดับออกไปอีก <input type="number" data-f="whf" ${at} min="0" step="${st}" value="${c.f || 0}"> ${esc(u)}</label></div>`
      + `<div class="tr w">${tf('บนบกของแผนที่นี้อยู่ระหว่าง @1 ถึง @2', whFmt(c.k, L[0]), whFmt(c.k, L[1]))}${c.k === 'ai' ? ' · ' + ARID.map(([t, n], k) => n + ' ' + (k ? '≥ ' + ARID[k - 1][0] : '< ' + t)).join(', ') : ''}</div>`;
  } else if (how === 'list' || how === 'listN') {
    const opts = c.k === 'ft' ? Object.entries(FK).map(([code, k]) => [code, k.name]) : c.k === 'sz' ? (ECO.sz || []).map(z => [z.id, z.name, z.col]) : c.k === 'st' ? ECO.states.map(s => [s.id, s.name, s.color]) : Object.keys(D.pointKinds).map(k => [k, kindInfo(k).name]);
    h += opts.length ? chips(v => c.v.includes(v), opts) : `<div class="tr w">${c.k === 'ft' ? 'แผนที่นี้ยังไม่มีชนิดลักษณะพิเศษ' : c.k === 'sz' ? 'แผนที่นี้ยังไม่มีเขตพิเศษ' : c.k === 'st' ? 'แผนที่นี้ยังไม่มีรัฐ' : 'ยังไม่มีชนิดสถานที่'}</div>`;
    if (how === 'listN') h += `<div class="erow"><label>ในระยะ <input type="number" data-f="whn" ${at} min="0" max="${WMAXN[c.k]}" step="1" value="${c.n}"> ช่อง</label>${c.n ? '' : '<span class="w">ศูนย์คือต้องอยู่ในช่องนั้นเอง</span>'}</div>`;
  }
  return h + '</div>';
}
function whereHTML(g) { const T = whereTarget(); return T && T.g === g ? whereEditorHTML(T) : ''; }   // in the good's card (29-economy calls this)
function whereEditorHTML(T) {
  const own = whGet(T), ownC = whereClean(own), clsW = T.g && whereClean(ECO.cwhere[T.g.cat]), natW = T.g && !clsW && whereNat(T.g) ? whereClean(whereNat(T.g)) : null, w0 = T.g ? whereOf(T.g) : ownC;
  const E = w0 && whereEff(w0), triv = !E || whereTrivial(E);
  let h = `<h4>${T.cat ? 'พื้นที่ที่เกิดได้ของทั้งหมวด' : 'พื้นที่ที่เกิดได้'}</h4><div class="ewhere">`;
  if (T.cat) h += `<p class="note">${tf('สินค้าทุกชนิดในหมวด@1ใช้พื้นที่นี้ ยกเว้นชนิดที่ตั้งพื้นที่ของตัวเองไว้', esc(T.name))}</p>`;
  else if (!ownC && clsW) h += `<p class="note">${tf('ตอนนี้ใช้พื้นที่ของหมวด@1 แก้ตรงนี้แล้วสินค้านี้จะมีพื้นที่ของตัวเอง เริ่มจากพื้นที่ของหมวด', esc(ECAT[T.g.cat].name))}</p>`;
  else if (!ownC && natW) h += `<p class="note">${'พื้นที่ตั้งต้นตามธรรมชาติของสินค้านี้ในโลกจริง คิดจากอากาศ ฝน และฤดูเพาะปลูก พืชที่ฝนไม่พอยังปลูกได้ริมแม่น้ำหรือทะเลสาบ แก้ตรงนี้แล้วจะเป็นพื้นที่ของสินค้านี้เอง กดคืนค่าตั้งต้นของสินค้านี้เพื่อกลับมาใช้พื้นที่ตั้งต้น'}</p>`;
  else if (ownC && ownC.all && (clsW || natW)) h += `<p class="note">${'ปิดพื้นที่ตั้งต้นไว้ สินค้านี้เกิดได้ทุกที่ที่สูตรของมันให้ผล'}</p>`;
  h += `<p class="note">${triv ? 'ยังไม่จำกัด เกิดได้ทุกที่ที่สูตรของมันให้ผล เพิ่มชุดเงื่อนไขด้านล่างเพื่อให้เกิดเฉพาะพื้นที่นั้น' : (w0 && w0.lim ? 'เกิดเฉพาะช่องที่ตรงชุดเงื่อนไขชุดใดชุดหนึ่งและไม่ตรงชุดที่ยกเว้น ในชุดเดียวกันต้องตรงทุกข้อ ในพื้นที่ได้ผลผลิตตามสูตรเดิม ช่องที่สูตรเดิมไม่ให้ผลก็ไม่มีสินค้านี้ ช่องที่ตรงไม่เต็มที่ได้น้อยลงตามสัดส่วน' : 'สินค้าเกิดในทุกช่องที่ตรงชุดเงื่อนไขชุดใดชุดหนึ่งและไม่ตรงชุดที่ยกเว้น ในชุดเดียวกันต้องตรงทุกข้อ เมืองที่อาณาเขตครอบช่องเหล่านั้นเก็บเกี่ยวได้ ช่องที่ตรงไม่เต็มที่ได้น้อยลงตามสัดส่วน')}</p>`;
  const w = (ownC && !ownC.all ? ownC : T.g ? (clsW || natW) : null) || {}, pre = w.pre && wpreById(w.pre), sets = pre ? pre.sets : w.sets || [];
  if (!triv || sets.length) {
    const g = T.g, auto = g && g.wrAuto, grow = !w.lim;
    h += `<div class="erow"><label>ในพื้นที่นี้ <select data-f="whlim"><option value="0"${grow ? ' selected' : ''}>สินค้าเกิดทุกช่อง</option><option value="1"${grow ? '' : ' selected'}>จำกัดเฉพาะ ผลผลิตตามสูตรเดิม</option></select></label></div>`;
    if (grow) h += `<div class="erow"><label>ผลผลิตต่อช่อง <input type="number" data-f="whrate" min="0" step="any" value="${w.rate || ''}" placeholder="${T.cat ? 'อัตโนมัติ' : auto ? fmtRate(auto) : 'อัตโนมัติ'}"></label><span class="w">${'เว้นว่างไว้ใช้ค่าอัตโนมัติ คือผลผลิตต่อช่องบนภูมิประเทศที่ดีที่สุดของสินค้านี้ในแผนที่ ช่องที่สูตรเดิมให้ผลมากกว่าใช้สูตรเดิม'}</span></div>`;
    else if (g && ECON && !ECON.prod.some(m => (m.get(g.id) || 0) > 0)) h += `<p class="note warn">${'ปีนี้ไม่มีเมืองไหนเก็บสินค้านี้ได้ เพราะในพื้นที่นี้สูตรเดิมไม่ให้ผล หรืออาณาเขตของเมืองไม่ครอบพื้นที่ เลือกให้สินค้าเกิดทุกช่องเพื่อให้เกิดในพื้นที่จริง'}</p>`;
  }
  h += `<div class="erow"><label>ใช้ชุดพื้นที่ <select data-f="whpre"><option value="">ตั้งเอง</option>${ECO.wpre.map(p => `<option value="${esc(p.id)}"${w.pre === p.id ? ' selected' : ''}>${esc(p.name)}</option>`).join('')}</select></label></div>`;
  if (pre) h += `<div class="erow"><label>ชื่อชุด <input type="text" data-f="whpname" maxlength="60" value="${esc(pre.name)}"></label><button type="button" class="btn sm warn" data-a="whpdel">ลบชุดนี้</button></div>`
    + `<p class="note">${tf('แก้เงื่อนไขตรงนี้คือแก้ชุด @1 ซึ่งใช้อยู่ @2 แห่ง ทุกแห่งเปลี่ยนตาม', '<b>' + esc(pre.name) + '</b>', whPreUse(pre.id))}</p>`;
  sets.forEach((s, si) => {
    h += `<div class="ewset${s.ex ? ' ex' : ''}"><div class="erow"><b>${tf('ชุดที่ @1', si + 1)}</b><select data-f="whex" data-ws="${si}"><option value="0"${s.ex ? '' : ' selected'}>เกิดในพื้นที่นี้</option><option value="1"${s.ex ? ' selected' : ''}>ยกเว้นพื้นที่นี้</option></select><button type="button" class="btn sm warn" data-a="whsdel" data-ws="${si}">ลบชุด</button></div>`
      + s.c.map((c, ci) => whCondHTML(c, si, ci)).join('')
      + `<div class="erow"><select data-f="whadd" data-ws="${si}"><option value="">เพิ่มเงื่อนไข…</option>${WCK.map(([k]) => `<option value="${k}">${esc(wckName(k))}</option>`).join('')}</select></div></div>`;
  });
  h += `<div class="btns"><button type="button" class="btn" data-a="whsnew">เพิ่มชุดเงื่อนไข</button>${sets.length && !pre ? '<button type="button" class="btn" data-a="whpsave">บันทึกเป็นชุดพื้นที่ใหม่</button>' : ''}</div>`;
  h += `<div class="erow"><label><input type="checkbox" data-f="whdep"${w.dep ? ' checked' : ''}> แหล่งกระจายเป็นจุด เช่น สายแร่</label>${w.dep ? `<label>มีในพื้นที่ร้อยละ <input type="number" data-f="whdepd" min="1" max="100" step="1" value="${Math.round(w.dep.d * 100)}"></label><button type="button" class="btn sm" data-a="whdeps">สุ่มตำแหน่งใหม่</button>` : ''}</div>`;
  const pa = (w.pa || []).length, pc = (w.pc || []).length;
  h += `<div class="erow"><span>ระบายเอง</span><button type="button" class="btn sm${whPaint === 'a' ? ' on' : ''}" data-a="whpaint" data-v="a">เพิ่มพื้นที่</button><button type="button" class="btn sm${whPaint === 'c' ? ' on' : ''}" data-a="whpaint" data-v="c">ตัดพื้นที่</button>${whPaint ? '<button type="button" class="btn sm" data-a="whpaint" data-v="">หยุดระบาย</button>' : ''}<label>แปรง <input type="number" data-f="whbn" min="0" max="6" step="1" value="${whBrushN === FILL ? 1 : whBrushN}"${whBrushN === FILL ? ' disabled' : ''}></label><button type="button" class="btn sm bkt${whBrushN === FILL ? ' on' : ''}" data-a="whfill" title="${FILL_TIP}">ถังสี</button></div>`;
  if (pa || pc) h += `<div class="erow"><span class="w">${tf('ระบายเพิ่ม @1 ช่อง ตัดออก @2 ช่อง', pa, pc)}${!sets.some(s => !s.ex) && pa ? ' ' + 'ไม่มีชุดเงื่อนไขที่ให้เกิด พื้นที่จึงมีเฉพาะช่องที่ระบายเพิ่ม' : ''}</span><button type="button" class="btn sm" data-a="whpclear">ล้างที่ระบาย</button></div>`;
  if (!triv) {
    const a = whereSuit(E); let n = 0, land = 0, sum = 0; for (const i of a.list) { n++; sum += a.s[i]; if (!isW(eff(i))) land++; }
    if (ECON && ECON.hin && T.g) {                 // v0.40.1: how much of the area the towns reach this year
      let inn = 0, out = 0; for (const i of a.list) { if (ECON.hin[i] >= 0) inn++; else if (T.g.far && ECON.hout && ECON.hout[i] >= 0) out++; }
      h += `<div class="tr w">${tf('ในปีนี้ เมืองทำกินถึง @1 ช่องของพื้นที่', fmtN(inn))}${T.g.far ? ' ' + tf('และส่งคนไปทำไกลเมืองอีก @1 ช่อง', fmtN(out)) : ''}</div>`;
      if (inn + out < 0.1 * n) h += `<p class="note warn">${T.g.far ? 'พื้นที่ส่วนใหญ่อยู่นอกอาณาเขตของเมือง สินค้าเกิดแต่ไม่มีใครเก็บเกี่ยว ตั้งชุมชนใกล้พื้นที่เพื่อเก็บเกี่ยว' : 'พื้นที่ส่วนใหญ่อยู่นอกอาณาเขตของเมือง สินค้าเกิดแต่ไม่มีใครเก็บเกี่ยว ตั้งชุมชนใกล้พื้นที่ หรือติ๊กส่งคนออกไปทำไกลเมืองได้ด้านบน'}</p>`;
    }
    h += `<div class="tr w">${tf('ตรงเงื่อนไข @1 ช่อง', fmtN(n))}${land !== n ? ' ' + tf('(บนบก @1 ช่อง)', fmtN(land)) : ''}${n && sum / n < 0.995 ? ' ' + tf('เหมาะเฉลี่ยร้อยละ @1', Math.round(100 * sum / n)) : ''} ${'ระบายสีให้ดูบนแผนที่ขณะเปิดการ์ดนี้'}</div>`;
  }
  h += `<div class="btns">${own && !(ownC && ownC.all) ? `<button type="button" class="btn" data-a="whclear">${T.g && (clsW || natW) ? 'กลับไปใช้พื้นที่ตั้งต้น' : 'ล้างพื้นที่'}</button>` : ''}${T.g && (clsW || natW) && !(ownC && ownC.all) ? '<button type="button" class="btn" data-a="whall">ไม่จำกัดพื้นที่</button>' : ''}${ownC && ownC.all ? '<button type="button" class="btn" data-a="whclear">กลับไปใช้พื้นที่ตั้งต้น</button>' : ''}</div>`;
  return h + '</div>';
}
function whPreUse(id) {
  let n = 0; const is = w => w && w.pre === id;
  for (const o of Object.values(ECO.goods)) if (is(o.where)) n++; for (const o of ECO.custom) if (is(o.where)) n++; for (const w of Object.values(ECO.cwhere)) if (is(w)) n++;
  return n;
}
// the class's own card, opened from its fold in the goods tab
function whereCatBtn(c) { return editable ? `<div class="btns"><button type="button" class="btn sm" data-a="whcat" data-c="${esc(c)}">${ECO.cwhere[c] ? 'พื้นที่ของทั้งหมวด (ตั้งแล้ว)' : 'พื้นที่ของทั้งหมวด'}</button></div>` : ''; }
{ const gh = ecoGoodsHTML; ecoGoodsHTML = function () {
  const cat = whCatSel(), h = gh(); if (!cat || !ECAT[cat]) return h;
  const card = `<div class="eform"><h3>${esc(ECAT[cat].name)}</h3>` + whereEditorHTML(whereTarget()) + `<div class="btns"><button type="button" class="btn" data-a="whclose">ปิด</button></div></div>`;
  const at = h.indexOf('</div>') + 6; return h.slice(0, at) + card + h.slice(at);
}; }
function whChanged() { whTidy(whereTarget()); whKey = ''; ecoChanged(true); ecoRender(); requestDraw(); }
$('ecobody').addEventListener('click', e => {
  if (e.target.closest('[data-a="gsel"],[data-a="gclose"],[data-a="gnew"],[data-a="gdel"],[data-a="greset"]')) { whPaint = null; setTimeout(requestDraw, 0); }   // the shading follows the card
  const b = e.target.closest('[data-a^="wh"]'); if (!b || !editable) return;
  e.stopPropagation(); const a = b.dataset.a;
  if (a === 'whcat') { ecoSel = 'cat:' + b.dataset.c; whPaint = null; ecoRender(); requestDraw(); $('ecobody').scrollIntoView({ block: 'nearest' }); return; }
  if (a === 'whclose') { ecoSel = null; whPaint = null; ecoRender(); requestDraw(); return; }
  if (a === 'whpaint') { whPaint = b.dataset.v || null; ecoRender(); requestDraw(); return; }
  if (a === 'whfill') { whBrushN = whBrushN === FILL ? 1 : FILL; ecoRender(); requestDraw(); return; }   // v0.48.0: the bucket (29zzr)
  const T = whereTarget(); if (!T) return;
  if (a === 'whclear') { delete T.o[T.key]; whPaint = null; whChanged(); return; }
  if (a === 'whall') { T.o[T.key] = { all: 1 }; whPaint = null; whChanged(); return; }
  const w = whEdit(T); if (!w) return; const sets = whSets(w), si = +b.dataset.ws, ci = +b.dataset.wc;
  if (a === 'whsnew') { if (sets.length < 8) sets.push({ c: [] }); }
  else if (a === 'whsdel') sets.splice(si, 1);
  else if (a === 'whcdel') { if (sets[si]) sets[si].c.splice(ci, 1); }
  else if (a === 'whpick') {
    const c = sets[si] && sets[si].c[ci]; if (!c) return; const v = b.dataset.v;
    if (typeof c.v === 'string') c.v = c.v.includes(v) ? c.v.replace(v, '') : c.v + v; else c.v = c.v.includes(v) ? c.v.filter(x => x !== v) : [...c.v, v];
  }
  else if (a === 'whpsave') { const id = 'wp' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); ECO.wpre.push({ id, name: tf('ชุดพื้นที่ @1', ECO.wpre.length + 1), sets: JSON.parse(JSON.stringify(w.sets || [])) }); w.pre = id; }
  else if (a === 'whpdel') {                       // a named area goes: whoever used it keeps a copy as its own
    const p = wpreById(w.pre); if (!p) return; const copy = JSON.stringify(p.sets);
    const fix = x => { if (x && x.pre === p.id) { delete x.pre; x.sets = JSON.parse(copy); } };
    for (const o of Object.values(ECO.goods)) fix(o.where); for (const o of ECO.custom) fix(o.where); for (const x of Object.values(ECO.cwhere)) fix(x);
    ECO.wpre = ECO.wpre.filter(x => x.id !== p.id);
  }
  else if (a === 'whdeps') { if (w.dep) w.dep.s = (w.dep.s + 1 + Math.floor(Math.random() * 997)) % 1e6; }
  else if (a === 'whpclear') { delete w.pa; delete w.pc; }
  else return;
  whChanged();
}, true);
$('ecobody').addEventListener('change', e => {
  const el = e.target, f = el.dataset.f; if (!f || !/^wh/.test(f) || !editable) return;
  e.stopPropagation();
  if (f === 'whbn') { whBrushN = clamp(Math.round(+el.value) || 0, 0, 6); return; }
  const T = whereTarget(); if (!T) return; const w = whEdit(T); if (!w) return; const sets = whSets(w), si = +el.dataset.ws, ci = +el.dataset.wc;
  const c = sets[si] && sets[si].c[ci], num = +el.value;
  if (f === 'whadd') {
    const k = el.value; if (!WCKM[k] || !sets[si]) return; const how = WCKM[k][2], o = { k };
    if (how === 'codes') o.v = ''; if (how === 'codesN') { o.v = k === 'nr' ? 'M' : ''; o.n = k === 'ad' ? 2 : 1; } if (how === 'list') o.v = []; if (how === 'listN') { o.v = []; o.n = 0; }
    if (how === 'range') { const L = whLand(k), st = WRANGE[k][1]; o.lo = Math.floor(L[0] / st) * st; o.hi = Math.ceil(L[1] / st) * st; }
    sets[si].c.push(o);
  }
  else if (f === 'whex') { if (sets[si]) { if (el.value === '1') sets[si].ex = 1; else delete sets[si].ex; } }
  else if (f === 'whn') { if (c) c.n = Math.round(num) || 0; }
  else if (f === 'whlo' || f === 'whhi') { if (c && Number.isFinite(num) && el.value !== '') c[f === 'whlo' ? 'lo' : 'hi'] = num; }
  else if (f === 'whf') { if (c) { if (num > 0) c.f = num; else delete c.f; } }
  else if (f === 'whpre') { if (el.value && wpreById(el.value)) w.pre = el.value; else delete w.pre; }
  else if (f === 'whpname') { const p = wpreById(w.pre); if (p) p.name = el.value.trim().slice(0, 60) || p.name; }
  else if (f === 'whdep') { if (el.checked) w.dep = { d: 0.2, s: 1 + Math.floor(Math.random() * 9999) }; else delete w.dep; }
  else if (f === 'whdepd') { if (w.dep && num > 0) w.dep.d = clamp(num / 100, 0.01, 1); }
  else if (f === 'whlim') { if (el.value === '1') w.lim = 1; else delete w.lim; }
  else if (f === 'whrate') { if (num > 0) w.rate = num; else delete w.rate; }
  else return;
  whChanged();
}, true);
// ---- painting the area by hand ----
const whPaintOn = () => mode === 'econ' && ecoTab === 'goods' && !!whPaint && editable && !!whereTarget();
function whPaintAt(e) {
  const T = whereTarget(); if (!T) return; const w = whEdit(T); if (!w) return;
  const [mx, my] = toMap(e.clientX, e.clientY), ids = brushPath(whStroke, mx, my, whBrushN); if (!ids.length) return;
  const A = new Set(w.pa || []), C = new Set(w.pc || []);
  for (const i of ids) { if (whPaint === 'a') { A.add(i); C.delete(i); } else { C.add(i); A.delete(i); } }
  w.pa = [...A]; w.pc = [...C]; whDraft = true; whKey = ''; requestDraw();
}
box.addEventListener('pointerdown', e => {
  if (!whPaintOn() || e.button !== 0 || spaceDown || e.target !== cv) return;
  e.stopPropagation(); e.preventDefault(); whPainting = true; whStroke = {}; whDraft = null; whPaintAt(e);
}, true);
__on(window, 'pointermove', e => { if (whPainting) whPaintAt(e); });
__on(window, 'pointerup', () => { if (!whPainting) return; whPainting = false; if (whDraft) whChanged(); });
{ const rn = reachNow; reachNow = function () {
  if (!whPaintOn() || !cursor || pinch || spaceDown || (act && act.k === 'pan')) return rn.apply(this, arguments);
  const h = hexAt(cursor[0], cursor[1]); if (h < 0) return null; const cells = [...brushShow(h, whBrushN)];
  return { h, n: whBrushN, tint: whPaint === 'a' ? '236,200,96' : '200,90,80', cells, all: cells.length };
}; }
// ---- on the map: the area of the card that is open, brighter where it suits better ----
let whCv = null, whKey = '';
function whereShown() {
  if (mode !== 'econ' || ecoTab !== 'goods' || !ecoSel) return null; const T = whereTarget(); if (!T) return null;
  const w = T.g ? whereOf(T.g) : whereClean(ECO.cwhere[T.cat]); if (!w) return null; const E = whereEff(w); if (whereTrivial(E)) return null;
  return { E, col: (ECAT[T.g ? T.g.cat : T.cat] || {}).col || '#e0b040' };
}
function whereSheet(X) {
  const key = whereKeyE(X.E) + '|' + X.col + '|' + (ECON ? ECON.ver : 0); if (key === whKey && whCv) return whCv; whKey = key;
  if (!whCv) { whCv = document.createElement('canvas'); whCv.width = Math.max(1, Math.ceil(G.w / (2 * SHK))); whCv.height = Math.max(1, Math.ceil(G.h / (2 * SHK))); }
  const c = whCv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, whCv.width, whCv.height); c.setTransform(0.5 / SHK, 0, 0, 0.5 / SHK, 0, 0);
  const { s } = whereSuit(X.E), lv = [[], [], [], [], []];
  c.beginPath(); for (let i = 0; i < N; i++) if (!(s[i] > 0)) hexPath(c, i, 1.01); else lv[Math.min(4, Math.floor(s[i] * 5))].push(i);
  c.fillStyle = 'rgba(14,12,10,0.62)'; c.fill();
  lv.forEach((L, k) => { if (!L.length) return; c.beginPath(); for (const i of L) hexPath(c, i, 1.01); c.fillStyle = X.col; c.globalAlpha = 0.12 + 0.07 * k; c.fill(); c.globalAlpha = 0.35 + 0.15 * k; c.strokeStyle = X.col; c.lineWidth = 1.1; c.stroke(); });
  c.globalAlpha = 1;
  return whCv;
}
// drawn over the states' tint, under the names, so it reads whatever else is shown
{ const under = drawUnderNames; drawUnderNames = function () {
  if (under) under(); const X = whereShown(); if (!X) return; const s = whereSheet(X);
  ctx.save(); ctx.setTransform(dpr * view.s, 0, 0, dpr * view.s, dpr * view.x, dpr * view.y); ctx.globalAlpha = 1; ctx.drawImage(s, 0, 0, s.width * 2 * SHK, s.height * 2 * SHK); ctx.restore();
}; }
// ---------- where the goods of our world grow by nature (v0.38.0) ----------
// The owner (2 Dec 2026): the basic goods should grow where they grow in the real world. On a map made from scratch, whose
// warmth and rain the climate works out as our world's (°C and mm), each good that lives or grows takes an area by its
// nature: the warmth of its warm and its cold season, the rain, the growing season, the height. A crop that needs more
// rain than falls also grows by a river or a lake, as fields are watered. The ores, the stone, the salt and the fish keep
// the rules of their ground. The numbers are mine, after the FAO's crop requirements (ECOCROP, the agro-ecological
// zones), widened so that a hex at the edge still grows some: each range fades out past its ends. Gresland keeps its lore.
// The owner's own area for a good comes first, then the area he set for its class, then this. The switch is 'goodWhere0'.
const WN = (() => {
  const r = (k, lo, hi, f) => ({ k, lo, hi, f }), I = 1e9;
  const T = (lo, hi = 60, f = 3) => r('ts', lo, hi, f), W = (lo, hi = 40, f = 3) => r('tw', lo, hi, f), P = (lo, hi = 20000, f = 200) => r('p', lo, hi, f);
  const G = (lo, f = 10) => r('gr', lo, 100, f), Hh = (lo, hi, f) => r('h', lo, hi, f), A = (lo, hi, f) => r('ai', lo, hi, f);
  const one = (...c) => ({ lim: 1, sets: [{ c }] });   // a limit on the rules of the ground, which already say on what ground it grows
  const wet = (base, p) => ({ lim: 1, sets: [{ c: [...base, p] }, { c: [...base, { k: 'r' }] }, { c: [...base, { k: 'l' }] }] });   // rain, or water brought from a river or a lake
  return {
    // grain and the fields
    wheat: wet([T(12, 26, 4), G(35)], P(300, 1300, 150)), barley: wet([T(9, 24, 4), G(25)], P(250, 1100, 150)),
    rice: wet([T(20, 36, 3), G(50)], P(1000, 20000, 300)), millet: wet([T(18, 36, 3), G(40)], P(300, 1600, 150)),
    tubers: wet([T(10, 24, 4), G(30)], P(400, 2500, 150)), plantain: wet([T(22, 40, 3), W(15, 40, 4)], P(900, 20000, 250)),
    pulses: wet([T(12, 30, 4), G(35)], P(300, 1300, 150)), vegetables: one(T(10, 32, 4), G(30)),
    fruit: wet([T(14, 26, 3), W(-20, 8, 5)], P(400, 2000, 150)), citrus: wet([T(22, 40, 3), W(8, 40, 3)], P(800, 20000, 300)),
    olives: one(T(20, 30, 3), W(3, 14, 3), P(200, 1000, 200)), nuts: wet([T(16, 28, 3), W(-10, 10, 4)], P(300, 2000, 150)),
    coconut: one(T(24, 40, 2), W(20, 40, 2), P(1000, 20000, 300), Hh(-I, 600, 200)),
    // beasts
    cattle: wet([T(8, 32, 4)], P(300, 20000, 150)), sheep: one(T(6, 30, 4), P(150, 1500, 400)), goats: one(T(6, 36, 4)),
    pigs: wet([T(10, 32, 4)], P(400, 20000, 150)), poultry: one(T(8, 40, 4)), reindeer: one(T(-30, 18, 3), W(-60, -5, 5)),
    camel: one(A(0, 0.3, 0.15)), yak: one(T(-30, 16, 3), Hh(2000, I, 700)), insects: one(T(20, 40, 4)),
    horses: one(T(6, 34, 4)), oxen: one(T(10, 40, 4)), mules: one(T(12, 40, 4)), elephants: one(T(24, 40, 2), W(15, 40, 3)), ivory: one(T(24, 40, 2), W(15, 40, 3)),
    // spices and herbs
    spice: one(T(24, 40, 2), W(18, 40, 3), P(1500, 20000, 400)), cinnamon: one(T(24, 40, 2), W(18, 40, 3), P(1500, 20000, 400)),
    cloves: one(T(24, 40, 2), W(20, 40, 2), P(1500, 20000, 400)), ginger: wet([T(22, 40, 3), W(12, 40, 4)], P(1200, 20000, 300)),
    chili: wet([T(18, 40, 3), W(5, 40, 5)], P(500, 20000, 200)), saffron: one(T(18, 30, 3), W(-10, 8, 4), P(200, 700, 150)),
    honey: one(T(12, 40, 4), G(30)), tea: one(T(18, 30, 3), W(2, 40, 4), P(1200, 20000, 300)),
    // wood
    softwood: one(T(8, 24, 4)), hardwood: one(T(14, 28, 3), W(-15, 10, 5)), tropicalwood: one(T(24, 40, 2), W(18, 40, 3), P(1200, 20000, 300)),
    bamboo: one(T(18, 40, 3), W(0, 40, 4), P(900, 20000, 300)), cork: one(T(20, 30, 3), W(4, 14, 3), P(400, 1100, 150)),
    finewood: one(T(24, 40, 2), W(16, 40, 3)), peat: one(T(-30, 20, 3), A(0.65, 99, 0.2)),
    // fibres
    wool: one(T(6, 30, 4), P(150, 1500, 400)), cashmere: one(T(-30, 24, 3), A(0, 0.5, 0.15)),
    flax: wet([T(12, 24, 3)], P(400, 1500, 150)), hemp: one(T(14, 30, 3), G(35)),
    jute: wet([T(24, 40, 2)], P(1200, 20000, 300)), cotton: wet([T(22, 40, 2), G(55)], P(500, 1500, 200)),
    // the crops of trade
    sugar: wet([T(24, 40, 2), W(15, 40, 3)], P(1200, 20000, 300)), cocoa: one(T(24, 40, 2), W(20, 40, 2), P(1500, 20000, 300), Hh(-I, 800, 200)),
    coffee: one(T(18, 28, 2), W(12, 40, 3), P(1200, 20000, 300)), tobacco: wet([T(20, 40, 3), G(45)], P(400, 20000, 150)),
    wine: wet([T(16, 26, 3), W(-10, 12, 4)], P(300, 1000, 200)), silk: wet([T(18, 40, 3), W(-5, 40, 4)], P(600, 20000, 200)),
    dyes: one(T(22, 40, 3), W(12, 40, 4)), incense: one(T(24, 40, 3), A(0, 0.35, 0.15)), furs: one(T(-30, 20, 3), W(-60, 0, 5))
  };
})();
const whereNat = g => BLANK && !g.custom && HOOK.on('goodWhere0') && WN[g.id] ? WN[g.id] : null;
