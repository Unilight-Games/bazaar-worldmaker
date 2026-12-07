
// ---------- wild animals (v0.23.0) ----------
// The owner asked (28 Nov 2026) for wild animals: kinds of the setting's own, made, described, given stats and the goods they
// yield, placed by pin or by brush; living where the climate, the ground and the people allow, fewer as the towns spread; some
// tamed into herds; some keeping a fixed home they defend and do not leave.
// Where a kind lives, hex by hex, each year:
//   fit       its ground (the kinds of ground it lives on), its warmth (the year's mean, full inside its range and gone five
//             degrees beyond) and its rain the same way; one that needs a river, a lake or the sea's edge lives only beside them
//   people    every community presses on the land round it, harder and further as it is greater; a shy kind gives way sooner
//   the owner a brush adds a kind's range where the owner wants it or takes it away; a pin is a den, a nest or a herd's ground.
//             A kind that keeps a fixed home lives only within its range of its pins once it has any
// What it does:
//   hunting   a community takes the goods of the kinds on the land it works (meat, hides, fur, ivory...) by how many live there
//   herds     a kind that can be tamed is kept as a herd by the communities that have it, as beasts of work or for meat and milk
//   danger    beasts that kill make the people of their land live a little worse
//   food      its meat goes on the table (29zf) as the meat it is
// The kinds of our own world are Claude's set, on for a new map and off on Gresland, whose own beasts are the owner's to add.
const WGLYPH = { hoof: 'สัตว์กีบ', paw: 'สัตว์อุ้งเท้า', bird: 'นก', fish: 'ปลา', trunk: 'สัตว์ใหญ่', scale: 'สัตว์เกล็ด', beast: 'สัตว์ในตำนาน' };
const WWATER = { '': 'ไม่จำเป็น', river: 'ต้องมีแม่น้ำหรือทะเลสาบ', coast: 'ริมทะเล', water: 'อยู่ในน้ำ' };
const WILD0 = {
  deer: { name: 'กวางป่า', col: '#b07a4a', g: 'hoof', on: 'fokaejghv', t: [-5, 26], p: [400, 3000], dens: 0.8, shy: 0.6, y: { protein: 0.008, cloth: 0.004 }, ft: 'venison' },
  boar: { name: 'หมูป่า', col: '#6e5a48', g: 'hoof', on: 'fokajewme', t: [0, 30], p: [300, 4000], dens: 0.7, shy: 0.4, danger: 2, y: { protein: 0.01 }, tame: { cat: 'protein', rate: 0.02 }, ft: 'pork' },
  wolf: { name: 'หมาป่า', col: '#8a8f99', g: 'paw', on: 'fokthsxgn', t: [-15, 22], p: [150, 2000], dens: 0.3, shy: 0.7, terr: 1, range: 3, danger: 3, y: { luxury: 0.002 }, tame: { cat: 'livestock', rate: 0.003 } },
  bear: { name: 'หมี', col: '#5a3e2a', g: 'paw', on: 'fokaM', t: [-10, 20], p: [300, 3000], dens: 0.2, shy: 0.8, terr: 1, range: 4, danger: 4, size: 4, y: { protein: 0.004, luxury: 0.003 } },
  aurochs: { name: 'วัวป่าออรอค', col: '#4e3a2c', g: 'hoof', on: 'goehsx', t: [0, 24], p: [300, 1800], dens: 0.4, shy: 0.7, danger: 3, size: 4, y: { protein: 0.02, cloth: 0.006 }, tame: { cat: 'protein', rate: 0.03 }, ft: 'beef' },
  horse: { name: 'ม้าป่า', col: '#9a6e3e', g: 'hoof', on: 'xsg', t: [-5, 22], p: [150, 900], dens: 0.6, shy: 0.6, danger: 1, size: 3, y: { protein: 0.006 }, tame: { cat: 'livestock', rate: 0.012 } },
  saiga: { name: 'ละมั่งสเตปป์และกาเซลล์', col: '#c8a066', g: 'hoof', on: 'xscdy', t: [-5, 30], p: [80, 600], dens: 0.7, shy: 0.6, y: { protein: 0.008, luxury: 0.001 }, ft: 'venison' },
  camel: { name: 'อูฐป่า', col: '#c49a5c', g: 'hoof', on: 'dycx', t: [5, 35], p: [0, 350], dens: 0.3, shy: 0.6, danger: 1, size: 4, y: { protein: 0.006 }, tame: { cat: 'livestock', rate: 0.01 }, ft: 'camel' },
  elephant: { name: 'ช้างป่า', col: '#8c8c84', g: 'trunk', on: 'jvw', t: [18, 35], p: [500, 4000], dens: 0.3, shy: 0.7, danger: 3, size: 5, y: { luxury: 0.006 }, tame: { cat: 'livestock', rate: 0.006 } },
  tiger: { name: 'เสือ', col: '#d9822b', g: 'paw', on: 'jvwfoa', t: [-5, 32], p: [400, 4000], dens: 0.12, shy: 0.9, terr: 1, range: 5, danger: 5, size: 4, y: { luxury: 0.002 } },
  lion: { name: 'สิงโต', col: '#c9a24a', g: 'paw', on: 'vsc', t: [15, 35], p: [200, 1200], dens: 0.15, shy: 0.8, terr: 1, range: 5, danger: 5, size: 4, y: { luxury: 0.001 } },
  beaver: { name: 'บีเวอร์และนาก', col: '#7a5a3a', g: 'paw', on: 'fomwg', t: [-10, 18], p: [400, 3000], water: 'river', dens: 0.5, shy: 0.7, size: 1, y: { luxury: 0.004 } },
  fox: { name: 'สุนัขจิ้งจอก', col: '#c8642e', g: 'paw', on: 'fokgsxtec', t: [-20, 25], p: [100, 2500], dens: 0.4, shy: 0.5, size: 1, y: { luxury: 0.002 } },
  ibex: { name: 'แพะภูเขาและแกะป่า', col: '#a89070', g: 'hoof', on: 'M', t: [-10, 22], p: [150, 2500], dens: 0.5, shy: 0.7, size: 2, y: { protein: 0.006, cloth: 0.004 }, tame: { cat: 'protein', rate: 0.015 }, ft: 'goat' },
  caribou: { name: 'กวางเรนเดียร์ป่า', col: '#9aa0a8', g: 'hoof', on: 'tnf', t: [-20, 5], p: [150, 1200], dens: 0.6, shy: 0.6, size: 3, y: { protein: 0.01, cloth: 0.006 }, tame: { cat: 'livestock', rate: 0.006 }, ft: 'venison' },
  seal: { name: 'แมวน้ำและวอลรัส', col: '#6a7a8a', g: 'fish', on: 'tnfh', t: [-20, 8], p: [0, 3000], water: 'coast', dens: 0.5, shy: 0.6, size: 3, y: { fuel: 0.008, luxury: 0.002, protein: 0.004 }, ft: 'seal' },
  salmon: { name: 'ปลาแซลมอนว่ายทวนน้ำ', col: '#d87a6a', g: 'fish', on: 'fokthgs', t: [-5, 15], p: [300, 4000], water: 'river', dens: 0.7, shy: 0.3, size: 1, y: { protein: 0.02 }, ft: 'fish' },
  fowl: { name: 'เป็ดและห่านป่า', col: '#7a9a6a', g: 'bird', on: 'mwpeg', t: [-10, 30], p: [400, 4000], water: 'river', dens: 0.8, shy: 0.5, size: 1, y: { protein: 0.006, luxury: 0.001 }, tame: { cat: 'protein', rate: 0.008 }, ft: 'chicken' },
  croc: { name: 'จระเข้', col: '#4a6a3a', g: 'scale', on: 'wmjp', t: [20, 35], p: [600, 4000], water: 'river', dens: 0.3, shy: 0.6, danger: 4, size: 4, y: { cloth: 0.004 } },
  falcon: { name: 'เหยี่ยวและนกอินทรี', col: '#8a6a4a', g: 'bird', on: 'Mxsdcy', t: [-10, 35], p: [0, 2500], dens: 0.3, shy: 0.8, terr: 1, range: 3, size: 1, y: { luxury: 0.002 } },
  yak: { name: 'จามรีป่า', col: '#3a3430', g: 'hoof', on: 'xtM', t: [-15, 10], p: [100, 1200], dens: 0.4, shy: 0.7, size: 4, y: { protein: 0.01, cloth: 0.006 }, tame: { cat: 'protein', rate: 0.02 }, ft: 'yak' },
};
// v0.41.0 (the owner, 3 Dec 2026): how many head of each kind live on a square kilometre of the ground that suits it best,
// after the densities of our world's wild (red deer 2 to 10, wild boar 1 to 5, wolves a few per hundred, tigers one or two per
// hundred, a lion pride's ground some 0.05 to 0.15, saiga herds 5 or so, ducks and geese of the marshes tens). Claude's numbers;
// a kind of the owner's own takes one by its size. A hex holds its thickness there times its area; the hunters' take of a
// kind follows its head count against this number, so a kind the owner makes thicker gives more.
const WKM2 = { deer: 5, boar: 3, wolf: 0.03, bear: 0.05, aurochs: 1.5, horse: 1, saiga: 5, camel: 0.2, elephant: 0.4, tiger: 0.015, lion: 0.08, beaver: 1, fox: 0.5, ibex: 2, caribou: 2, seal: 3, salmon: 100, fowl: 15, croc: 0.5, falcon: 0.05, yak: 0.8 };
const WKM2_SIZE = [20, 10, 4, 1.5, 0.5, 0.2];
const wKm2Def = (s, k) => WKM2[s] != null && WILD0[s] ? WKM2[s] : WKM2_SIZE[clamp(Math.round(k.size != null ? k.size : 2), 0, 5)];
const wKm2 = (s, k) => k.km2 > 0 ? k.km2 : wKm2Def(s, k);
const wKmRatio = (s, k) => wKm2(s, k) / Math.max(1e-6, wKm2Def(s, k));
const wHexKm2 = () => 0.866 * (ENV.meta && +ENV.meta.kmPerHex || 34) ** 2;
// head on one hex from its thickness there (the kind's own dens times its fit, the press of the people taken off)
const wHeads = (s, k, v) => v / Math.max(0.01, k.dens) * wKm2(s, k) * wHexKm2();
function wildHeads(s) { const k = WK[s]; if (!k) return 0; const d = wildDens(s); let a = 0; for (let i = 0; i < N; i++) if (d[i] > 0.01) a += d[i]; return wHeads(s, k, a); }
// v0.42.0: horse, seal and offal on the list; a beast of work that was tamed (a horse, a reindeer) is eaten when it is culled,
// and the seal's blubber is food in the north as well as fuel
const W_FT = ['', 'venison', 'beef', 'mutton', 'goat', 'pork', 'chicken', 'egg', 'fish', 'shellfish', 'camel', 'yak', 'milk', 'horse', 'seal', 'offal'];
ECO.wild = {}; ECO.wadd = {}; ECO.wdeny = {}; ECO.wpins = [];
let WK = {}, wStamp = 0, wPick = null, wSel = null, wTool = 'add', wShow = false;
function wildKinds() {
  const K = {}, on = BLANK;
  for (const [id, z] of Object.entries(WILD0)) { const o = ECO.wild[id] || {}; if (o.del || (!on && !o.use)) continue; K[id] = { glyph: 'hoof', water: '', danger: 0, size: 2, terr: 0, range: 3, shy: 0.5, tame: null, ft: '', desc: '', ...z, g: z.g, ...o, y: o.y ? { ...o.y } : { ...z.y }, base: true, edited: !!ECO.wild[id] }; }
  for (const [id, o] of Object.entries(ECO.wild)) if (!WILD0[id] && !o.del) K[id] = { name: 'สัตว์ชนิดใหม่', col: '#b08c5a', g: 'beast', on: 'gfo', t: [-10, 35], p: [0, 5000], water: '', dens: 0.4, shy: 0.5, terr: 0, range: 3, danger: 0, size: 2, tame: null, ft: '', desc: '', ...o, y: { ...(o.y || {}) }, base: false };
  return K;
}
WK = wildKinds();
// v0.34.0: the tables the year reads are rebuilt on any change of goods or carriage (ecoApply clears the goods' index), and
// the wild beasts' goods were lost with them, so a town's card failed on its game and its furs: register them again after
{ const ea = ecoApply; ecoApply = function () { ea(); try { wildRegister(); } catch (err) { console.error('wild goods', err); } }; }
function wildChanged(tables) { WK = wildKinds(); wStamp++; WD.key = ''; wildRegister(); ecoChanged(!!tables); if (mode === 'info' && iptool === 'animal') wildCard(); requestDraw(); }
function wildRegister() {
  for (const id of [...GBY.keys()]) if (id.startsWith('an.')) GBY.delete(id);
  for (const [s, k] of Object.entries(WK)) { for (const cat of Object.keys(k.y)) if (ECAT[cat]) GBY.set('an.' + s + '.' + cat, { id: 'an.' + s + '.' + cat, name: ECAT[cat].name + 'จาก' + k.name, cat }); if (k.tame && ECAT[k.tame.cat]) GBY.set('an.' + s + '.tame', { id: 'an.' + s + '.tame', name: k.name + 'ที่เลี้ยงไว้', cat: k.tame.cat }); }
}
// ---- the document ----
{
  const ld = ecoLoad, sr = ecoSerial;
  ecoLoad = function (b) {
    ld(b); b = b || {}; ECO.wild = {}; ECO.wadd = {}; ECO.wdeny = {}; ECO.wpins = [];
    const okId = id => typeof id === 'string' && /^[a-z][a-z0-9]{1,20}$/.test(id), num = (v, lo, hi, d) => ecoNum(v, lo, hi, d);
    for (const [id, o] of Object.entries(b.wild || {}).slice(0, 80)) {
      if (!okId(id) || !o || typeof o !== 'object') continue; const z = {};
      if (o.del) z.del = 1; if (o.use) z.use = 1; if (typeof o.on === 'string') z.on = o.on.replace(/[^A-Za-z]/g, '').slice(0, 30);
      if (typeof o.name === 'string') z.name = o.name.slice(0, 40); if (/^#[0-9a-f]{6}$/i.test(o.col || '')) z.col = o.col; if (WGLYPH[o.g]) z.g = o.g; if (o.water != null && WWATER[o.water] != null) z.water = o.water;
      if (typeof o.desc === 'string') z.desc = o.desc.slice(0, 600);
      if (Array.isArray(o.t)) z.t = [num(o.t[0], -60, 60, -10), num(o.t[1], -60, 60, 30)]; if (Array.isArray(o.p)) z.p = [num(o.p[0], 0, 9000, 0), num(o.p[1], 0, 9000, 4000)];
      for (const f of ['dens', 'shy']) if (o[f] != null) z[f] = num(o[f], 0, 1, 0.5); for (const f of ['danger', 'size']) if (o[f] != null) z[f] = num(o[f], 0, 5, 0);
      if (o.km2 != null && +o.km2 > 0) z.km2 = num(o.km2, 0.0001, 100000, 1);
      if (o.terr != null) z.terr = o.terr ? 1 : 0; if (o.range != null) z.range = num(o.range, 1, 12, 3); if (W_FT.includes(o.ft)) z.ft = o.ft;
      if (o.y && typeof o.y === 'object') { z.y = {}; for (const [cat, r] of Object.entries(o.y).slice(0, 12)) if (typeof cat === 'string' && cat.length <= 40 && +r > 0) z.y[cat] = Math.min(1, +r); }
      if (o.tame === null) z.tame = null; else if (o.tame && typeof o.tame === 'object' && typeof o.tame.cat === 'string') z.tame = { cat: o.tame.cat.slice(0, 40), rate: num(o.tame.rate, 0, 1, 0.01) };
      ECO.wild[id] = z;
    }
    for (const key of ['wadd', 'wdeny']) for (const [id, list] of Object.entries(b[key] || {}).slice(0, 80)) if (okId(id) && Array.isArray(list)) ECO[key][id] = new Set(list.filter(i => Number.isInteger(i) && i >= 0 && i < N).slice(0, N));
    for (const p of (Array.isArray(b.wpins) ? b.wpins : []).slice(0, 2000)) if (p && okId(p.s) && Number.isFinite(+p.x) && Number.isFinite(+p.y)) ECO.wpins.push({ id: typeof p.id === 'string' ? p.id.slice(0, 20) : uid('w'), s: p.s, x: r1(+p.x), y: r1(+p.y), name: ecoStr(p.name, 60) });
    WK = wildKinds(); wStamp++; WD.key = ''; wildRegister();
  };
  ecoSerial = function () {
    const o = sr(); if (Object.keys(ECO.wild).length) o.wild = JSON.parse(JSON.stringify(ECO.wild));
    for (const key of ['wadd', 'wdeny']) { const m = {}; for (const [id, s] of Object.entries(ECO[key])) if (s.size) m[id] = [...s]; if (Object.keys(m).length) o[key] = m; }
    if (ECO.wpins.length) o.wpins = ECO.wpins.map(p => ({ ...p })); return o;
  };
}
// ---- where each kind lives ----
const WD = { key: '', d: new Map(), press: null };
function wildPress() {                                    // how hard the people press on each hex, 0 to 1
  const P = new Float32Array(N).fill(1), cs = ECON ? ECON.cities : [];
  for (const c of cs) {
    const h = c.h != null ? c.h : hexAt(c.x, c.y); if (h < 0) continue; const pop = Math.max(0.2, c.pop), a = clamp(0.3 + 0.15 * Math.log2(1 + pop), 0.3, 0.95), r = 1.5 + 0.6 * Math.log2(1 + pop);
    for (const i of brush(h, Math.ceil(3 * r))) { const d = Math.hypot(CX[i] - CX[h], CY[i] - CY[h]) / DY; P[i] *= 1 - Math.min(0.95, a * Math.exp(-d / r)); }
  }
  for (let i = 0; i < N; i++) P[i] = 1 - P[i]; return P;
}
// v0.40.2 (the owner, 3 Dec 2026: some beasts gave nothing on Gresland): a kind's warmth was the year's mean, and Gresland's
// season of white is some sixty degrees below nothing on every hex, so that mean shut out every beast of a temperate or a
// warm land. On a map of the lore, whose cold season is beyond nature, a kind lives by the warmth of the warm season, its
// band raised by eight degrees (about what the warm season stands above the year's mean in a temperate land); a map made
// from scratch, whose seasons are our world's, keeps the year's mean. The switch is 'wildWarm'.
function wildDens(id) {
  const key = wStamp + '|' + (CL_ARR ? CL_ARR.stamp : 0) + '|' + (ECON ? ECON.ver : 0) + '|' + painted.size;
  if (WD.key !== key) { WD.key = key; WD.d.clear(); WD.press = null; }
  let d = WD.d.get(id); if (d) return d; const k = WK[id]; d = new Float32Array(N); WD.d.set(id, d); if (!k) return d;
  const A = climEnsure(), P = WD.press || (WD.press = wildPress()), on = new Set(k.on || ''), add = ECO.wadd[id], deny = ECO.wdeny[id];
  const band = (v, lo, hi, soft) => v >= lo && v <= hi ? 1 : clamp(1 - (v < lo ? lo - v : v - hi) / soft, 0, 1);
  const nearW = i => { if (RV[i] === '1' || RV[i] === '2' || URVH.has(i)) return 'river'; for (let j = 0; j < 6; j++) { const v = NB[i * 6 + j]; if (v < 0) continue; const b = eff(v); if (b === 'L') return 'river'; if (isSea(b)) return 'coast'; } return ''; };
  for (let i = 0; i < N; i++) {
    const b = eff(i); if (deny && deny.has(i)) continue; let f = 0;
    if (k.water === 'water') f = isW(b) ? 1 : 0;
    else if (!isW(b)) {
      f = on.has(b) ? 1 : 0;
      if (f && !isNaN(A.h[i])) f *= (BLANK || !HOOK.on('wildWarm') ? band((A.ts[i] + A.tw[i]) / 2, k.t[0], k.t[1], 5) : band(A.ts[i], k.t[0] + 8, k.t[1] + 8, 5)) * band(A.p[i], k.p[0], k.p[1], Math.max(100, 0.25 * (k.p[1] - k.p[0])));
      if (f && k.water) { const w = nearW(i); if (!w || (k.water === 'coast' && w !== 'coast')) f = 0; }
    }
    if (add && add.has(i)) f = Math.max(f, 0.9);
    if (f > 0.01) d[i] = k.dens * f * Math.pow(1 - P[i], 1 + 3 * (k.shy || 0));
  }
  const pins = ECO.wpins.filter(p => p.s === id);
  if (pins.length) {
    const ph = pins.map(p => hexAt(p.x, p.y)).filter(h => h >= 0), rr = k.range || 3;
    if (k.terr) { const keep = new Float32Array(N); for (const h of ph) for (const i of brush(h, Math.ceil(rr) + 1)) { const dd = Math.hypot(CX[i] - CX[h], CY[i] - CY[h]) / DY; if (dd > rr) continue; keep[i] = Math.max(keep[i], Math.max(d[i], k.dens * 0.7 * (1 - dd / (rr + 1)))); } d.set(keep); }
    else for (const h of ph) for (const i of brush(h, 2)) d[i] = Math.max(d[i], k.dens * 0.6);
  }
  return d;
}
// ---- the year: hunting, herds, and the beasts that kill ----
{
  const fp = featProd; featProd = function (cities, prod, own, dist) {
    fp(cities, prod, own, dist); const ids = Object.keys(WK); for (const c of cities) c.wild = {}; if (!ids.length) return;
    const D = ids.map(id => wildDens(id)), n = cities.length;
    for (let i = 0; i < N; i++) { const k = own[i]; if (k < 0 || k >= n) continue; const c = cities[k], w = Math.max(0.5, 1 - 0.5 * dist[i] / Math.max(1, c.reach)); for (let s = 0; s < ids.length; s++) { const v = D[s][i]; if (v > 0.01) c.wild[ids[s]] = (c.wild[ids[s]] || 0) + v * w; } }
    cities.forEach((c, k) => {
      for (const [s, amt] of Object.entries(c.wild)) {
        const kd = WK[s]; for (const [cat, r] of Object.entries(kd.y)) { if (!ECAT[cat] || ECAT[cat].made || ECAT[cat].people || !(r > 0)) continue; const id = 'an.' + s + '.' + cat; prod[k].set(id, (prod[k].get(id) || 0) + r * amt * wKmRatio(s, kd) * orgProd(c, cat) * socRaw(c, cat)); }
        if (kd.tame && ECAT[kd.tame.cat] && amt >= 0.3) { const id = 'an.' + s + '.tame'; prod[k].set(id, (prod[k].get(id) || 0) + kd.tame.rate * Math.sqrt(amt) * Math.sqrt(Math.max(0.2, c.pop)) * socRaw(c, kd.tame.cat)); }
      }
    });
  };
}
// v0.26.2: how dangerous the beasts round a community are, 0 and up: each kind's numbers near it times how far its danger
// is past one; a wall or a fort keeps half of it out. The wiring check of 29 Nov 2026 found the old measure moved nothing.
function wildRisk(c) {
  let v = 0, top = null, tv = 0; for (const [s, a] of Object.entries(c.wild || {})) { const kd = WK[s]; if (!kd || !(kd.danger >= 2)) continue; const x = a * (kd.danger - 1); v += x; if (x > tv) { tv = x; top = kd.name; } }
  const tr = typeof comTr === 'function' ? comTr(c.id) : [], walled = tr.includes('wall') || tr.includes('fort') || (tr.includes('island') && HOOK.on('waterTown')) || c.kind === 'fort' || (typeof growHas === 'function' && growHas(c.id, 'wall'));
  return { v: v * (walled ? 0.5 : 1) / 4, top, walled };
}
Object.assign(ETUNE, { wildDanger: [0.15, 0, 2, 0.01, 'แรงของสัตว์ร้ายต่อความเป็นอยู่ ความปลอดภัย และการตายของชุมชน (0.15 คือปกติ)', 'สัตว์ป่า'] });
// v0.26.2: the well-being lost to the beasts is scaled so it shows (it hardly did: 29zv)
{ const sa = socApply; socApply = function (rows) {
  sa(rows); if (!ECON) return rows;
  rows.forEach((r, k) => { const c = ECON.cities[k]; if (!c || !c.wild) return; const pen = Math.min(4, 2.5 * wildRisk(c).v * TU('wildDanger') / 0.15); if (pen < 0.3) return; r.well = clamp(r.well - pen, 0, 100); if (r.wellWhy) r.wellWhy.push(['สัตว์ร้ายในพื้นที่', -Math.round(pen * 10) / 10]); });
  return rows;
}; }
// ---- the meat of the wild on the table ----
{ const fy = foodYear; foodYear = function () { for (const [s, k] of Object.entries(WK)) { const t = k.ft || null; for (const cat of Object.keys(k.y)) { const id = 'an.' + s + '.' + cat; if (cat === 'protein') GTAG[id] = [t || 'venison']; else delete GTAG[id]; } const tm = 'an.' + s + '.tame'; if (k.tame && k.tame.cat === 'protein') GTAG[tm] = [t || 'venison', 'milk']; else if (k.tame && k.tame.cat === 'livestock') GTAG[tm] = !HOOK.on('foodGroups') ? ['mare'] : s === 'horse' ? ['horse', 'mare'] : t ? [t, 'offal'] : []; else delete GTAG[tm]; if (k.y.fuel && (t === 'seal' || s === 'seal') && HOOK.on('foodGroups')) GTAG['an.' + s + '.fuel'] = ['seal']; } return fy(); }; }
// ---- on the map: where the chosen kind lives as dots, the pins as rings ----
const wildShown = () => (mode === 'info' && iptool === 'animal') || wShow;
let wCv = null, wCvKey = '';
function wildSheet() {
  const ids = wPick && WK[wPick] ? [wPick] : Object.keys(WK), key = WD.key + '|' + ids.join() + '|' + wStamp; if (wCv && wCvKey === key) return wCv; wCvKey = key;
  if (!wCv) { wCv = document.createElement('canvas'); wCv.width = Math.max(1, Math.ceil(G.w / SHK)); wCv.height = Math.max(1, Math.ceil(G.h / SHK)); }
  const c = wCv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, wCv.width, wCv.height); c.setTransform(1 / SHK, 0, 0, 1 / SHK, 0, 0);
  const D = ids.map(id => wildDens(id));
  for (let s = 0; s < ids.length; s++) { const k = WK[ids[s]], d = D[s]; c.beginPath(); for (let i = 0; i < N; i++) { const v = d[i]; if (v < 0.04) continue; if (ids.length > 1) { let top = true; for (let t = 0; t < ids.length; t++) if (D[t][i] > v) { top = false; break; } if (!top) continue; } const r = R * (0.18 + 0.4 * Math.min(1, v)), ox = ((i * 7) % 5 - 2) * R * 0.08; c.moveTo(CX[i] + ox + r, CY[i]); c.arc(CX[i] + ox, CY[i], r, 0, 2 * Math.PI); } c.globalAlpha = 0.85; c.fillStyle = k.col; c.fill(); c.lineWidth = R * 0.05; c.strokeStyle = 'rgba(20,16,12,.7)'; c.stroke(); c.globalAlpha = 1; }
  return wCv;
}
{ const dg = drawOverGround; drawOverGround = function (c, w, h, live) { if (dg) dg(c, w, h, live); if (!live || !wildShown() || !Object.keys(WK).length) return; const s = wildSheet(); c.drawImage(s, 0, 0, s.width * SHK, s.height * SHK); }; }
{
  const top = drawOnTop; drawOnTop = function (c, px) {
    if (top) top(c, px); if (!wildShown()) return;
    for (const p of ECO.wpins) { const k = WK[p.s]; if (!k) continue; if (wPick && p.s !== wPick && mode === 'info') continue; const rr = Math.max(5 * px, R * 0.45);
      if (k.terr) { c.beginPath(); c.arc(p.x, p.y, (k.range || 3) * DY, 0, 2 * Math.PI); c.setLineDash([4 * px, 4 * px]); c.lineWidth = 1.2 * px; c.strokeStyle = k.col; c.stroke(); c.setLineDash([]); }
      c.beginPath(); c.arc(p.x, p.y, rr, 0, 2 * Math.PI); c.fillStyle = 'rgba(20,18,16,.85)'; c.fill(); c.lineWidth = 2 * px; c.strokeStyle = k.col; c.stroke();
      c.font = `700 ${rr * 1.1}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = k.col; c.fillText(k.name.replace(/^สัตว์/ /* i18n:re */, '').slice(0, 1), p.x, p.y + rr * 0.05);
      if (p.name && view.s > 1.2) { c.font = `600 ${10 * px}px serif`; c.lineWidth = 3 * px; c.strokeStyle = 'rgba(16,16,20,.8)'; c.strokeText(p.name, p.x, p.y + rr * 1.9); c.fillStyle = '#f6ecd4'; c.fillText(p.name, p.x, p.y + rr * 1.9); } }
  };
}
{
  const ctl = document.querySelector('#mapbox .ctl'); if (ctl && !$('wildBtn')) { const b = document.createElement('button'); b.type = 'button'; b.id = 'wildBtn'; b.setAttribute('aria-pressed', 'false'); b.textContent = 'สัตว์ป่า'; b.title = 'แสดงถิ่นของสัตว์ป่าและหมุดถิ่นประจำ'; ctl.insertBefore(b, $('seasonBtn')); b.onclick = () => { wShow = !wShow; b.setAttribute('aria-pressed', String(wShow)); requestDraw(); }; }
}
// ---- the tool: in the information mode, beside the special zones ----
{
  const row = $('ifTool'); if (row && !row.querySelector('[data-t="animal"]')) { const b = document.createElement('button'); b.type = 'button'; b.dataset.t = 'animal'; b.textContent = 'สัตว์ป่า'; row.appendChild(b); }
  const si = setIptool; setIptool = function (t) {
    if (t !== 'animal') { si(t); return; }
    si('pick'); iptool = 'animal'; segPick('ifTool', 't', 'animal', setIptool); $('ifKind').hidden = true;
    $('ifHint').textContent = editable ? 'เลือกชนิดสัตว์ในแผงข้าง แล้วเลือกเครื่องมือ: ระบายถิ่นเพิ่ม ระบายห้ามอยู่ หรือปักหมุดถิ่นประจำ เลือกขนาดแปรงใต้เครื่องมือ หรือกด [ กับ ] คลิกขวาลากเพื่อลบสิ่งที่ระบาย' : 'ดูถิ่นของสัตว์ป่า';
    wildCard(); requestDraw();
  };
  segPick('ifTool', 't', iptool, setIptool);
  const ri = renderInfoCard; renderInfoCard = function () { if (mode === 'info' && iptool === 'animal') { $('infocard').hidden = false; wildCard(); return; } ri(); };
}
let wAct = null;
function wildPaintAt(e) {
  const [mx, my] = toMap(e.clientX, e.clientY), ids = brushPath(wAct, mx, my, bsize); if (!ids.length) return;
  const key = wAct.deny ? 'wdeny' : 'wadd', other = wAct.deny ? 'wadd' : 'wdeny', S = ECO[key][wPick] || (ECO[key][wPick] = new Set()), O = ECO[other][wPick];
  for (const i of ids) { if (wAct.erase) { if (S.has(i)) { S.delete(i); wAct.n++; } } else { if (!S.has(i)) { S.add(i); wAct.n++; } if (O && O.has(i)) O.delete(i); } }
  wStamp++; WD.key = ''; requestDrawHexes(ids, mx, my, bsize);
}
box.addEventListener('pointerdown', e => {
  if (mode !== 'info' || iptool !== 'animal' || !editable || spaceDown || e.target !== cv || (e.button !== 0 && e.button !== 2)) return;
  e.stopPropagation(); e.preventDefault(); if (!wPick || !WK[wPick]) { flash('เลือกชนิดสัตว์ในแผงข้างก่อน'); return; }
  const [mx, my] = toMap(e.clientX, e.clientY), h = hexAt(mx, my); if (h < 0) return;
  if (wTool === 'pin') {
    const near = ECO.wpins.find(p => p.s === wPick && Math.hypot(p.x - mx, p.y - my) < Math.max(8 / view.s, R * 0.6));
    const before = JSON.stringify(ECO.wpins);
    if (e.button === 2 || near) { if (near) ECO.wpins = ECO.wpins.filter(p => p !== near); }
    else ECO.wpins.push({ id: uid('w'), s: wPick, x: r1(mx), y: r1(my), name: '' });
    if (JSON.stringify(ECO.wpins) !== before) { pushOp({ k: 'wpin', a: before, b: JSON.stringify(ECO.wpins) }); wildChanged(true); }
    return;
  }
  wAct = { before: wildSnap(), deny: wTool === 'deny', erase: e.button === 2, n: 0 }; wildPaintAt(e);
}, true);
box.addEventListener('contextmenu', e => { if (mode === 'info' && iptool === 'animal') e.preventDefault(); });
__on(window, 'pointermove', e => { if (wAct) wildPaintAt(e); });
__on(window, 'pointerup', () => { if (!wAct) return; const a = wAct.before, n = wAct.n; wAct = null; if (n) { pushOp({ k: 'wpaint', a, b: wildSnap() }); wildChanged(true); } else requestDraw(); });
const wildSnap = () => JSON.stringify({ a: Object.fromEntries(Object.entries(ECO.wadd).map(([k, s]) => [k, [...s]])), d: Object.fromEntries(Object.entries(ECO.wdeny).map(([k, s]) => [k, [...s]])) });
{ const ap = applyOp; applyOp = function (op, dir, fx) {
  if (op.k === 'wpin') { ECO.wpins = JSON.parse(dir > 0 ? op.b : op.a); wildChanged(false); return; }
  if (op.k === 'wpaint') { const o = JSON.parse(dir > 0 ? op.b : op.a); ECO.wadd = Object.fromEntries(Object.entries(o.a).map(([k, l]) => [k, new Set(l)])); ECO.wdeny = Object.fromEntries(Object.entries(o.d).map(([k, l]) => [k, new Set(l)])); wildChanged(false); return; }
  return ap(op, dir, fx);
}; }
// ---- the card: the kinds, what each is, where it lives and what it gives ----
// v0.24.0: animals by region at one press (the owner, 29 Nov 2026). Every kind of our world is weighed against the map as it
// stands (its ground, warmth, rain, rivers and coasts, and the towns): the kinds with ground enough to live on are turned on and
// live there by the same rules as always; the ones with none are put away. The owner's own kinds and any kind the owner has
// edited are left as they are.
let wAutoMsg = '';
function wildAuto() {
  const was = JSON.parse(JSON.stringify(ECO.wild)), edited = id => was[id] && Object.keys(was[id]).some(k => k !== 'use' && k !== 'del');
  for (const id of Object.keys(WILD0)) { const o = ECO.wild[id] || (ECO.wild[id] = {}); o.use = 1; delete o.del; }
  WK = wildKinds(); wStamp++; WD.key = '';
  let land = 0; for (let i = 0; i < N; i++) if (!isW(eff(i))) land++; const need = Math.max(6, Math.round(0.002 * land)), on = [], off = [];
  for (const id of Object.keys(WILD0)) { if (edited(id)) { ECO.wild[id] = was[id]; continue; } const d = wildDens(id); let n = 0; for (let i = 0; i < N; i++) if (d[i] > 0.05) n++; (n >= need ? on : off).push([id, n]); }
  for (const [id] of off) { if (BLANK) ECO.wild[id] = { del: 1 }; else delete ECO.wild[id]; }
  for (const [id] of on) ECO.wild[id] = BLANK ? {} : { use: 1 }; for (const id of Object.keys(ECO.wild)) if (WILD0[id] && !Object.keys(ECO.wild[id]).length) delete ECO.wild[id];
  on.sort((a, b) => b[1] - a[1]);
  wAutoMsg = on.length ? 'ใส่สัตว์ตามภูมิภาค ' + on.length + ' ชนิด: ' + on.map(([id]) => WILD0[id].name).join(' · ') + (off.length ? ' · ไม่มีถิ่นที่เหมาะบนแผนที่นี้ ' + off.length + ' ชนิด: ' + off.map(([id]) => WILD0[id].name).join(' · ') : '') : 'ไม่มีสัตว์ชนิดไหนมีถิ่นที่เหมาะบนแผนที่นี้';
  wildChanged(true); flash('ใส่สัตว์ตามภูมิภาค ' + on.length + ' ชนิด');
  return { on: on.map(x => x[0]), off: off.map(x => x[0]) };
}
function wildCard() {
  if (mode !== 'info' || iptool !== 'animal') return; const body = $('infobody'); if (!body) return;
  const dis = editable ? '' : ' disabled', cnt = {}; if (ECON) for (const c of ECON.cities) for (const s of Object.keys(c.wild || {})) cnt[s] = (cnt[s] || 0) + 1;
  const raws = ERAW.filter(cat => !ECAT[cat].people), codes = CODES.split('').filter(b => b !== 'S' && b !== 'i');
  let h = `<h3>สัตว์ป่า</h3>`;
  if (editable) h += `<div class="erow"><span class="lbl">เครื่องมือ</span><div class="seg" id="wTool">${[['add', 'ระบายถิ่นเพิ่ม'], ['deny', 'ระบายห้ามอยู่'], ['pin', 'ปักหมุดถิ่นประจำ']].map(([k, n]) => `<button type="button" data-wt="${k}" aria-pressed="${k === wTool}">${n}</button>`).join('')}</div></div>`
    // v0.23.1: the size of the brush, in sight beside the tool (the owner, 28 Nov 2026); the same size as the terrain brush and [ ]
    + (wTool !== 'pin' ? `<div class="erow"><span class="lbl">ขนาดแปรง</span>${brushSeg('wBn', bsize)}</div>` : '');
  h += `<div class="pal fpal" id="wPal">${Object.entries(WK).map(([s, k]) => `<button type="button" class="sw" data-ws="${s}" aria-pressed="${s === wPick}"><i style="background:${k.col}"></i>${esc(k.name)}</button>`).join('')}</div>`;
  h += `<div class="btns"><button type="button" class="btn" data-wa="new"${dis}>เพิ่มสัตว์ชนิดใหม่</button><button type="button" class="btn" data-wa="auto"${dis} title="ดูภูมิประเทศ อุณหภูมิ ฝน แม่น้ำ และชายฝั่งของแผนที่ แล้วเปิดสัตว์ที่มีถิ่นเหมาะ ปิดตัวที่ไม่มีที่อยู่">ใส่สัตว์ตามภูมิภาคอัตโนมัติ</button>${!BLANK ? `<button type="button" class="btn" data-wa="earth"${dis}>เปิดสัตว์ของโลกจริงทั้งชุด</button>` : ''}</div>` + (wAutoMsg ? `<p class="note">${esc(wAutoMsg)}</p>` : '');
  for (const [s, k] of Object.entries(WK)) {
    const open = wSel === s;
    h += `<details class="tfold fk" data-wk="${s}"${open ? ' open' : ''}><summary><i class="sdot" style="background:${k.col}"></i>${esc(k.name)} <small>ราว ${socN(wildHeads(s))} ตัว · ${cnt[s] || 0} ชุมชน${k.terr ? ' · หวงถิ่น' : ''}${k.tame ? ' · เลี้ยงได้' : ''}${k.danger >= 3 ? ' · อันตราย' : ''}</small></summary>`;
    if (open) h += `<div class="erow"><label>ชื่อ <input type="text" data-wf="name" maxlength="40" value="${esc(k.name)}"${dis}></label><label>สี <input type="color" data-wf="col" value="${k.col}"${dis}></label><label>ลักษณะ <select data-wf="g"${dis}>${Object.entries(WGLYPH).map(([v, t]) => `<option value="${v}"${v === k.g ? ' selected' : ''}>${t}</option>`).join('')}</select></label></div>`
      + `<div class="erow"><label style="flex:1">คำอธิบาย <textarea data-wf="desc" maxlength="600" rows="2" style="width:100%"${dis}>${esc(k.desc || '')}</textarea></label></div>`
      + `<div class="btns"><button type="button" class="btn" data-note="a:${s}" data-nt="${esc(k.name)}">${noteOf('a:' + s) ? 'อ่านและแก้ข้อมูลเพิ่มเติม' : 'เขียนข้อมูลเพิ่มเติม'}</button></div>`
      + `<div class="tr"><b>ค่าสถานะ</b></div><div class="ftax"><label>ขนาด <input type="number" data-wf="size" min="0" max="5" step="1" value="${k.size}"${dis}></label><label>อันตราย <input type="number" data-wf="danger" min="0" max="5" step="1" value="${k.danger}"${dis}></label><label title="จำนวนตัวต่อตารางกิโลเมตรในถิ่นที่เหมาะที่สุด">ตัวต่อ ตร.กม. <input type="number" data-wf="km2" min="0.0001" max="100000" step="any" value="${+wKm2(s, k).toPrecision(3)}"${dis}></label><label>ชุกชุม <input type="number" data-wf="dens" min="0" max="1" step="0.05" value="${k.dens}"${dis}></label><label title="ยิ่งมากยิ่งหนีคนเร็ว">ขี้อาย <input type="number" data-wf="shy" min="0" max="1" step="0.05" value="${k.shy}"${dis}></label></div>`
      + `<div class="erow"><label><input type="checkbox" data-wf="terr"${k.terr ? ' checked' : ''}${dis}> หวงถิ่น ไม่ย้ายถิ่น</label><label>รัศมีถิ่น <input type="number" data-wf="range" min="1" max="12" step="1" value="${k.range}"${dis}> ช่อง</label></div>`
      + `<div class="tr"><b>ถิ่นที่อยู่</b> <span class="w">ภูมิประเทศที่อยู่ได้</span></div><div class="polset">${codes.map(b => `<label><input type="checkbox" data-wb="${b}"${(k.on || '').includes(b) ? ' checked' : ''}${dis}> ${esc(biomeInfo(b).name)}</label>`).join('')}</div>`
      + `<div class="ftax"><label>อุณหภูมิเฉลี่ย <input type="number" data-wf="t0" min="-60" max="60" step="1" value="${k.t[0]}"${dis}> ถึง <input type="number" data-wf="t1" min="-60" max="60" step="1" value="${k.t[1]}"${dis}> °C</label><label>ฝน <input type="number" data-wf="p0" min="0" max="9000" step="50" value="${k.p[0]}"${dis}> ถึง <input type="number" data-wf="p1" min="0" max="9000" step="50" value="${k.p[1]}"${dis}> มม.</label><label>น้ำ <select data-wf="water"${dis}>${Object.entries(WWATER).map(([v, t]) => `<option value="${v}"${v === (k.water || '') ? ' selected' : ''}>${t}</option>`).join('')}</select></label></div>`
      + `<div class="tr"><b>ทรัพยากรจากการล่า</b> <span class="w">ต่อความหนาแน่นหนึ่งหน่วยในพื้นที่เก็บเกี่ยว</span></div>`
      + Object.entries(k.y).filter(([cat]) => ECAT[cat]).map(([cat, r]) => `<div class="erow"><span class="lbl">${esc(ECAT[cat].name)}</span><input type="number" data-wy="${cat}" min="0" max="1" step="0.001" value="${r}"${dis}><button type="button" class="btn warn" data-wa="ydel" data-cat="${cat}"${dis}>ลบ</button></div>`).join('')
      + `<div class="erow"><select data-wa="yadd"${dis}><option value="">เพิ่มทรัพยากร…</option>${raws.filter(cat => !(cat in k.y)).map(cat => `<option value="${cat}">${esc(ECAT[cat].name)}</option>`).join('')}</select><label>เนื้อเป็น <select data-wf="ft"${dis}>${W_FT.map(t => `<option value="${t}"${t === (k.ft || '') ? ' selected' : ''}>${t ? esc(FTAG[t] || t) : 'เนื้อสัตว์ป่า'}</option>`).join('')}</select></label></div>`
      + `<div class="erow"><label><input type="checkbox" data-wf="tame"${k.tame ? ' checked' : ''}${dis}> เลี้ยงเป็นปศุสัตว์ได้</label>${k.tame ? `<label>ได้ <select data-wf="tcat"${dis}>${['livestock', 'protein', 'cloth', 'luxury'].map(cat => `<option value="${cat}"${cat === k.tame.cat ? ' selected' : ''}>${esc(ECAT[cat].name)}</option>`).join('')}</select></label><label>อัตรา <input type="number" data-wf="trate" min="0" max="1" step="0.001" value="${k.tame.rate}"${dis}></label>` : ''}</div>`
      + `<div class="btns">${k.base ? `<button type="button" class="btn" data-wa="reset"${k.edited ? '' : ' disabled'}${dis}>คืนค่าตั้งต้น</button>` : ''}<button type="button" class="btn warn" data-wa="del"${dis}>${k.base ? 'ซ่อนชนิดนี้' : 'ลบชนิดนี้'}</button></div>`;
    h += `</details>`;
  }
  const hid = Object.keys(WILD0).filter(s => (ECO.wild[s] && ECO.wild[s].del) || (!BLANK && !(ECO.wild[s] && ECO.wild[s].use)));
  if (hid.length) h += `<details class="efold"><summary>ชนิดที่ปิดไว้ ${hid.length} ชนิด</summary><div class="eform">${hid.map(s => `<button type="button" class="btn" data-wa="unhide" data-s="${s}"${dis}>${esc(WILD0[s].name)}</button>`).join(' ')}</div></details>`;
  h += `<p class="note">ความหนาแน่นคิดจากภูมิประเทศ อุณหภูมิ ฝน และน้ำที่สัตว์ต้องการ แล้วลดลงตามแรงกดดันจากชุมชนรอบ ๆ สัตว์ขี้อายหายเร็วกว่า ชุมชนได้ทรัพยากรจากการล่าสัตว์ในพื้นที่เก็บเกี่ยว สัตว์ที่เลี้ยงได้กลายเป็นปศุสัตว์ของชุมชนที่มีมันมาก สัตว์อันตรายทำให้ความเป็นอยู่ลดลงเล็กน้อย สัตว์หวงถิ่นที่ปักหมุดแล้วอยู่เฉพาะในรัศมีของหมุด</p>`;
  body.innerHTML = h;
}
const wildEdit = (s, f) => { const o = ECO.wild[s] || (ECO.wild[s] = {}); if (WILD0[s] && !BLANK) o.use = 1; f(o, WK[s]); wildChanged(true); };
$('infobody') && $('infobody').addEventListener('click', e => {
  if (mode !== 'info' || iptool !== 'animal') return; const t = e.target.closest ? e.target : null; if (!t) return;
  const ws = t.closest('[data-ws]'); if (ws) { wPick = wPick === ws.dataset.ws ? null : ws.dataset.ws; wSel = wPick || wSel; wCvKey = ''; wildCard(); requestDraw(); return; }
  const wt = t.closest('[data-wt]'); if (wt) { wTool = wt.dataset.wt; wildCard(); return; }
  const wb = t.closest('#wBn [data-bn]'); if (wb) { setBsize(+wb.dataset.bn); wildCard(); requestDraw(); return; }
  const b = t.closest('button[data-wa]'); if (!b || !editable) return; const a = b.dataset.wa, d = b.closest('[data-wk]'), s = d ? d.dataset.wk : null;
  if (a === 'new') { let id; do { id = 'u' + Math.random().toString(36).slice(2, 8); } while (ECO.wild[id] || WILD0[id]); ECO.wild[id] = { name: 'สัตว์ชนิดใหม่', col: '#b08c5a', g: 'beast', on: 'gfo', t: [-10, 35], p: [0, 5000], dens: 0.4, shy: 0.5, y: { protein: 0.006 } }; wSel = wPick = id; wildChanged(true); }
  else if (a === 'auto') wildAuto();
  else if (a === 'earth') { for (const id of Object.keys(WILD0)) { const o = ECO.wild[id] || (ECO.wild[id] = {}); o.use = 1; delete o.del; } wildChanged(true); }
  else if (a === 'ydel' && s) wildEdit(s, (o, k) => { o.y = { ...k.y }; delete o.y[b.dataset.cat]; });
  else if (a === 'reset' && s) { delete ECO.wild[s]; if (!BLANK) ECO.wild[s] = { use: 1 }; wildChanged(true); }
  else if (a === 'del' && s) { if (WILD0[s]) ECO.wild[s] = { ...(ECO.wild[s] || {}), del: 1 }; else delete ECO.wild[s]; if (wPick === s) wPick = null; wildChanged(true); }
  else if (a === 'unhide') { const id = b.dataset.s, o = ECO.wild[id] || (ECO.wild[id] = {}); delete o.del; if (!BLANK) o.use = 1; wildChanged(true); }
});
$('infobody') && $('infobody').addEventListener('toggle', e => { const d = e.target; if (d.dataset && d.dataset.wk && d.open && wSel !== d.dataset.wk) { wSel = d.dataset.wk; wildCard(); } }, true);
$('infobody') && $('infobody').addEventListener('change', e => {
  if (mode !== 'info' || iptool !== 'animal' || !editable) return; const el = e.target;
  if (el.dataset.wa === 'yadd' && el.value) { const s = el.closest('[data-wk]').dataset.wk; wildEdit(s, (o, k) => { o.y = { ...k.y, [el.value]: 0.004 }; }); return; }
  const d = el.closest('[data-wk]'); if (!d) return; const s = d.dataset.wk, k = WK[s]; wSel = s;
  if (el.dataset.wb) { wildEdit(s, o => { const on = new Set((k.on || '').split('')); if (el.checked) on.add(el.dataset.wb); else on.delete(el.dataset.wb); o.on = [...on].join('') || 'g'; }); return; }
  if (el.dataset.wy) { wildEdit(s, o => { o.y = { ...k.y, [el.dataset.wy]: ecoNum(el.value, 0, 1, 0) }; if (!(o.y[el.dataset.wy] > 0)) delete o.y[el.dataset.wy]; }); return; }
  const f = el.dataset.wf; if (!f) return;
  wildEdit(s, o => {
    if (f === 'name') o.name = (el.value.trim() || k.name).slice(0, 40); else if (f === 'col') o.col = /^#[0-9a-f]{6}$/i.test(el.value) ? el.value : k.col; else if (f === 'g') o.g = WGLYPH[el.value] ? el.value : 'beast';
    else if (f === 'desc') o.desc = el.value.slice(0, 600); else if (f === 'water') o.water = WWATER[el.value] != null ? el.value : ''; else if (f === 'ft') o.ft = W_FT.includes(el.value) ? el.value : '';
    else if (f === 'km2') { const v = ecoNum(el.value, 0.0001, 100000, wKm2Def(s, k)); if (Math.abs(v - wKm2Def(s, k)) < 1e-9) delete o.km2; else o.km2 = v; }
    else if (f === 'terr') o.terr = el.checked ? 1 : 0; else if (f === 'range') o.range = ecoNum(el.value, 1, 12, 3);
    else if (f === 'size' || f === 'danger') o[f] = ecoNum(el.value, 0, 5, 0); else if (f === 'dens' || f === 'shy') o[f] = ecoNum(el.value, 0, 1, 0.5);
    else if (f === 't0' || f === 't1') { o.t = [...k.t]; o.t[f === 't0' ? 0 : 1] = ecoNum(el.value, -60, 60, 0); } else if (f === 'p0' || f === 'p1') { o.p = [...k.p]; o.p[f === 'p0' ? 0 : 1] = ecoNum(el.value, 0, 9000, 0); }
    else if (f === 'tame') o.tame = el.checked ? { cat: 'livestock', rate: 0.008 } : null; else if (f === 'tcat') o.tame = { ...(k.tame || { rate: 0.008 }), cat: ECAT[el.value] ? el.value : 'livestock' }; else if (f === 'trate') o.tame = { ...(k.tame || { cat: 'livestock' }), rate: ecoNum(el.value, 0, 1, 0.008) };
  });
});
// ---- the community's card and the peek ----
const wildLv = a => a >= 3 ? 'ชุกชุม' : a >= 1 ? 'มาก' : a >= 0.3 ? 'พอมี' : 'น้อย';
function wildOf(id) { const c = ECON ? ECON.cities.find(x => x.id === id) : null; return c && c.wild ? Object.entries(c.wild).filter(([s]) => WK[s]).sort((a, b) => b[1] - a[1]) : []; }
{
  const anchor = $('cfFood'); if (anchor && !$('cfWild')) { const d = document.createElement('div'); d.className = 'optrow'; d.id = 'cfWild'; anchor.insertAdjacentElement('afterend', d); }
  const fill = () => { const box = $('cfWild'); if (!box) return; const L = sel ? wildOf(sel) : []; if (!L.length) { box.hidden = true; box.innerHTML = ''; return; } box.hidden = false;
    const tame = L.filter(([s, a]) => WK[s].tame && a >= 0.3).map(([s]) => esc(WK[s].name)), bad = L.filter(([s]) => WK[s].danger >= 3).map(([s]) => esc(WK[s].name));
    box.innerHTML = `<div class="tr"><b>สัตว์ป่าในพื้นที่</b> <span class="w">${L.slice(0, 8).map(([s, a]) => `${esc(WK[s].name)} (${wildLv(a)} ราว ${socN(wHeads(s, WK[s], a))} ตัว)`).join(' · ')}</span></div>` + (tame.length ? `<div class="tr w">เลี้ยงเป็นปศุสัตว์: ${tame.join(' · ')}</div>` : '') + (bad.length ? `<div class="tr w">สัตว์อันตราย: ${bad.join(' · ')}</div>` : ''); };
  const rf = refreshForm; refreshForm = function () { rf(); fill(); };
  const rt = renderTradeCard; renderTradeCard = function () { rt(); if (mode === 'city') fill(); };
}
{ const px = peekCityExtra; peekCityExtra = (c, E) => { const L = wildOf(c.id); return px(c, E) + (L.length ? `<div class="s">สัตว์ป่า: ${L.slice(0, 3).map(([s]) => esc(WK[s].name)).join(' · ')}</div>` : ''); }; }
{ const lt = landTipHTML; landTipHTML = function (id) { const ids = Object.keys(WK); if (!ids.length || !wildShown()) return lt(id); const L = ids.map(s => [s, wildDens(s)[id]]).filter(x => x[1] > 0.04).sort((a, b) => b[1] - a[1]); return lt(id) + (L.length ? `<div class="s">สัตว์ป่า: ${L.slice(0, 4).map(([s, v]) => `${esc(WK[s].name)} ${Math.round(v * 100)}% ราว ${socN(wHeads(s, WK[s], v))} ตัว`).join(' · ')}</div>` : ''); }; }
wildRegister();
