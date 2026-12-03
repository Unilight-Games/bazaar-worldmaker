
// ---------- fresh food spoils on the road; salt, smoke, cold and the sun keep it (v0.44.0) ----------
// The owner asked (3 Dec 2026) for everything the food audit recommended. Its third step: fresh fish, milk, fruit and greens
// went as far as sacks of grain. Now a load of fresh food loses a share on its way, by how long the way takes and how warm the
// land it left is; what the sending town can salt, smoke, dry, freeze or put up in its workshops keeps. And the cold season
// takes the fresh greens off the table where nothing was put by, which is when scurvy came. Every number is Claude's.
//   fresh share   how much of a good goes bad at all (sea fish 0.9, the lake's catch half salted already 0.5, greens 0.9,
//                 apples 0.7, citrus 0.5, cattle 0.3 for their milk, the rest walks)
//   keeping       days a fresh load keeps at 20°C (fish 2, meat 3, milk 2, greens 7, fruit 14, citrus 30), doubling for each
//                 ten degrees cooler (a load leaving a land below freezing hardly spoils)
//   the way       days on the road from the hexes between the towns and the kilometres of a hex: 60 km a day by water, 25
//                 by caravan, 35 mixed
//   lost          fresh share × (1 − what the sender can keep) × (1 − e^(−days / keeping days))
//   keeping by    salt (fish and meat to 0.6, greens 0.4, cheese 0.5), smoke with fuel (0.25), the sun of a hot dry land (fish
//                 and meat 0.5, fruit 0.6), a hard winter's freeze (0.4), the workshops of preserved food (0.4); at most 0.9
// What is lost never reaches the buyer: the town is short by that much (its market, its diet, its health). The switch is 'fresh'.
const GFRESH = {
  seafish: ['fish', 0.9, 2], lakefish: ['fish', 0.5, 2], shellfish: ['fish', 1, 1.5], cattle: ['dairy', 0.3, 2], goats: ['dairy', 0.3, 2], yak: ['dairy', 0.3, 2], camel: ['dairy', 0.2, 2],
  reindeer: ['meat', 0.3, 3], game: ['meat', 0.6, 3], pigs: ['meat', 0.2, 3], poultry: ['meat', 0.4, 3], insects: ['meat', 0.5, 2],
  vegetables: ['veg', 0.9, 7], fruit: ['fruit', 0.7, 14], citrus: ['fruit', 0.5, 30], plantain: ['fruit', 0.5, 10], tubers: ['veg', 0.2, 60], dates: ['fruit', 0.1, 60],
  amberdairy: ['dairy', 0.6, 2], dodod: ['meat', 0.4, 3], bison: ['meat', 0.3, 3], cavehog: ['meat', 0.2, 3], drake: ['meat', 0.4, 3], phantomgame: ['meat', 0.2, 3],
  dragonalgae: ['veg', 0.4, 5], soulshape: ['fruit', 0.5, 14], sunbeet: ['veg', 0.3, 30], oasisfruit: ['fruit', 0.2, 30], windgoblet: ['veg', 0.6, 7], waterrope: ['veg', 0.6, 7],
};
const FRESHN = { fish: 'ปลาและอาหารทะเล', meat: 'เนื้อสด', dairy: 'นมสด', veg: 'ผักสด', fruit: 'ผลไม้สด' };
// v0.46.1 (the owner, 3 Dec 2026): the owner says which goods are fresh and of what kind, for any good of the map, his own too;
// a kind's share and days are Claude's: fish 0.9 and 2 days, meat 0.5 and 3, milk 0.5 and 2, greens 0.8 and 7, fruit 0.6 and 14
const GFRESHK = { fish: [0.9, 2], meat: [0.5, 3], dairy: [0.5, 2], veg: [0.8, 7], fruit: [0.6, 14] };
ECO.gfresh = {};
const freshOf = id => { const o = ECO.gfresh[id]; if (o === 'none') return null; if (o && GFRESHK[o]) return GFRESH[id] && GFRESH[id][0] === o ? GFRESH[id] : [o, ...GFRESHK[o]]; if (GFRESH[id]) return GFRESH[id]; if (/^an\.[a-z0-9]+\.protein$/.test(id)) { const s = id.split('.')[1], k = typeof WK === 'object' && WK[s]; return [k && k.ft === 'fish' ? 'fish' : 'meat', 0.6, k && k.ft === 'fish' ? 2 : 3]; } return null; };
const FRESH = { key: '', town: [] };
// what a town can keep of each kind of fresh food, 0 to 0.9
function freshKeep(E, k) {
  const c = E.cities[k], A = climEnsure(), h = c.h, fill = cat => { const m = E.MK[k] && E.MK[k][cat]; return m && m[1] > 0 ? clamp((Math.min(m[0], m[1]) - m[3] + m[2]) / m[1], 0, 1) : 0; };
  const ts = h >= 0 && !isNaN(A.h[h]) ? A.ts[h] : 15, tw = h >= 0 && !isNaN(A.h[h]) ? A.tw[h] : 0, p = h >= 0 && !isNaN(A.h[h]) ? A.p[h] : 800;
  const salt = fill('salt'), fuel = fill('fuel'), dry = clamp((ts - 20) / 8, 0, 1) * clamp((800 - p) / 500, 0, 1), cold = clamp((-tw - 3) / 15, 0, 1);
  let work = 0; for (const [id, x] of E.prod[k] || []) if (id.startsWith('food:') && x > 0.01) { work = 1; break; }
  const one = L => Math.min(0.9, 1 - L.reduce((a, [w, x]) => a * (1 - w * x), 1));
  return { ts, fish: one([[0.6, salt], [0.25, fuel], [0.5, dry], [0.4, cold], [0.4, work]]), meat: one([[0.6, salt], [0.25, fuel], [0.5, dry], [0.4, cold], [0.4, work]]),
    dairy: one([[0.5, salt], [0.4, cold], [0.3, work]]), veg: one([[0.4, salt], [0.3, cold], [0.3, dry], [0.4, work]]), fruit: one([[0.6, dry], [0.3, work], [0.2, cold]]), salt, cold, dry, work };
}
function freshSpoil(E) {
  FRESH.town = E.cities.map(() => ({ lost: {}, got: {}, keep: null })); if (!HOOK.on('fresh')) return;
  const km = ENV.meta && +ENV.meta.kmPerHex || 34, K = E.cities.map((c, k) => freshKeep(E, k));
  for (let k = 0; k < E.cities.length; k++) FRESH.town[k].keep = K[k];
  for (const f of E.flows) {
    if (f.cat !== 'protein' && f.cat !== 'grain') continue; const a = E.cities[f.from], b = E.cities[f.to]; if (!a || !b || !(a.h >= 0) || !(b.h >= 0)) continue;
    const days = dynHex(a.h, b.h) * km / (f.by === 'water' ? 60 : f.by === 'caravan' ? 25 : 35), kp = K[f.from];
    let lost = 0;
    for (const [id, x] of Object.entries(f.goods)) {
      const F = freshOf(id); if (!F || !(x > 0)) continue; const [kind, share, life] = F;
      const lifeT = life * Math.pow(2, (20 - kp.ts) / 10), q = share * (1 - kp[kind]) * (1 - Math.exp(-days / Math.max(0.1, lifeT))), y = x * q;
      if (!(y > 1e-5)) continue; f.goods[id] = x - y; lost += y; const T = FRESH.town[f.to]; T.lost[id] = (T.lost[id] || 0) + y; T.got[id] = (T.got[id] || 0) + x;
    }
    if (lost > 0) { f.amt = Math.max(0, f.amt - lost); f.spoil = lost; const m = E.MK[f.to][f.cat]; if (m) m[2] = Math.max(0, m[2] - lost); if (E.got && E.got[f.to]) E.got[f.to][f.cat] = Math.max(0, (E.got[f.to][f.cat] || 0) - lost);
      const c = E.cities[f.to], lack = (m ? m[1] - m[0] - m[2] : 0); if (lack > 0.01) (c.short || (c.short = {}))[f.cat] = Math.max((c.short || {})[f.cat] || 0, lack); }
  }
}
{ const sy = socYear; socYear = function (E) { try { freshSpoil(E); } catch (err) { console.error('fresh', err); } return sy(E); }; }
// v0.46.1 (the owner, 3 Dec 2026, on Claude's note that traders bought fresh food from afar not knowing it would spoil): a
// trader now counts what the way would cost him in spoiled cargo before he buys. What a seller's load of grain or protein is
// made of, and what the seller could keep of each kind, are last year's (the trade of a year is settled before its own
// spoilage is known); the days are the hexes between the towns at 35 km a day. The share expected lost comes off the load's
// worth at the buyer's price, so a far fresh trade earns less and is made less, and a salted or dried one goes as before.
const FRESHT = { ver: -1, prof: new Map(), at: new Map() };
function freshProfile(id, cat) {
  const E = ECON; if (!E || !E.prod) return null;
  if (FRESHT.ver !== E.ver) { FRESHT.ver = E.ver; FRESHT.prof.clear(); FRESHT.at = new Map(E.cities.map((c, k) => [c.id, k])); }
  const key = id + '|' + cat; if (FRESHT.prof.has(key)) return FRESHT.prof.get(key);
  const k = FRESHT.at.get(id), T = k != null ? FRESH.town[k] : null; let out = null;
  if (k != null && E.prod[k]) { let all = 0; const L = []; for (const [g, x] of E.prod[k]) { if (!(x > 0) || catOf(g) !== cat) continue; all += x; const F = freshOf(g); if (F) L.push([x, F]); }
    if (all > 0 && L.length) out = { L: L.map(([x, F]) => [x / all, F]), keep: T && T.keep ? T.keep : null }; }
  FRESHT.prof.set(key, out); return out;
}
function freshRisk(ci, cj, cat) {
  if ((cat !== 'grain' && cat !== 'protein') || !HOOK.on('fresh') || !HOOK.on('freshTrade') || !ci || !cj || !(ci.h >= 0) || !(cj.h >= 0)) return 0;
  const P = freshProfile(ci.id, cat); if (!P) return 0; const kp = P.keep || { ts: 15, fish: 0, meat: 0, dairy: 0, veg: 0, fruit: 0 };
  const days = dynHex(ci.h, cj.h) * (ENV.meta && +ENV.meta.kmPerHex || 34) / 35; let q = 0;
  for (const [fr, [kind, share, life]] of P.L) q += fr * share * (1 - (kp[kind] || 0)) * (1 - Math.exp(-days / Math.max(0.1, life * Math.pow(2, (20 - kp.ts) / 10))));
  return clamp(q, 0, 1);
}
{ const ee = ecoEarn; ecoEarn = function (i, j, cat, pi, pj, v, t, bulk, phase, w) {
  const m = ee(i, j, cat, pi, pj, v, t, bulk, phase, w); if (!(m > 0)) return m;
  const q = freshRisk(ECOX.C[i], ECOX.C[j], cat); return q > 0.001 ? m - q * pj * v : m;
}; }
// the cold season without stores: the fresh greens are gone from the table until spring, unless pickled, dried or cellared
// (the store's step counts too, 29zy); the diet's greens fall by up to a half where the winter is hard, and its starch a little
// where nothing is put by for the lean months before the harvest
{ const dof = dietOf; dietOf = function (c, k) {
  const D = dof(c, k); if (!D || D.winter != null || !HOOK.on('fresh')) return D;
  const A = climEnsure(), h = c.h, tw = h >= 0 && !isNaN(A.h[h]) ? A.tw[h] : 5, S = clamp((-tw + 2) / 20, 0, 1), T = FRESH.town[k], kp = T && T.keep;
  const st = typeof storeTier === 'function' ? storeTier(c.id).t : 0, keepV = Math.max(kp ? kp.veg : 0, st / 4), keepG = Math.max(st / 3, kp ? kp.salt * 0.3 : 0);
  D.winter = S; D.P.greens *= 1 - 0.5 * S * (1 - keepV); D.P.starch *= 1 - 0.15 * S * (1 - keepG);
  const vals = Object.values(D.P), lo = Math.min(...vals); D.score = Math.round(100 * (vals.reduce((a, x) => a + x, 0) + lo) / 6); D.keepV = keepV;
  return D;
}; }
// in the community's card: what it lost on the way, and what it can keep
{ const fp = foodPantryHTML; foodPantryHTML = function (f) {
  const h = fp(f); if (!HOOK.on('fresh') || !ECON) return h; const k = ECON.cities.findIndex(c => c.id === f.id), T = FRESH.town[k]; if (!T || !T.keep) return h;
  const L = Object.entries(T.lost).filter(([id]) => T.got[id] > 0).map(([id, y]) => [id, y / T.got[id]]).filter(x => x[1] >= 0.05).sort((a, b) => b[1] - a[1]);
  const kp = T.keep, pc = x => Math.round(x * 100) + '%';
  const D = typeof dietOf === 'function' ? dietOf(ECON.cities[k], k) : null;
  return h + `<div class="tr w"><b>เก็บรักษาได้</b>: ${['fish', 'meat', 'dairy', 'veg', 'fruit'].map(q => `${FRESHN[q]} ${pc(kp[q])}`).join(' · ')}</div>`
    + (L.length ? `<div class="tr w"><b>ของสดที่ซื้อมาเสียระหว่างทาง</b>: ${L.slice(0, 5).map(([id, q]) => `${esc(goodName(id))} ${pc(q)}`).join(' · ')}</div>` : '')
    + (D && D.winter > 0.2 ? `<div class="tr w"><b>หน้าหนาว</b>: ผักสดหายจากโต๊ะ เก็บไว้ได้ ${pc(D.keepV || 0)}</div>` : '');
}; }

// ---- the owner's freshness of a good: saved with the map, set in the good's card ----
{
  const ld = ecoLoad, sr = ecoSerial;
  ecoLoad = function (b) { ld(b); ECO.gfresh = {}; for (const [id, v] of Object.entries((b && b.gfresh) || {}).slice(0, 400)) if (typeof id === 'string' && id.length <= 40 && (v === 'none' || GFRESHK[v])) ECO.gfresh[id] = v; FRESHT.ver = -1; };
  ecoSerial = function () { const o = sr(); if (Object.keys(ECO.gfresh).length) o.gfresh = { ...ECO.gfresh }; return o; };
}
const freshCardHTML = g => {
  if (!g || !['grain', 'protein'].includes(catOf(g.id))) return '';
  const own = ECO.gfresh[g.id], def = GFRESH[g.id] ? GFRESH[g.id][0] : /^an\./.test(g.id) ? 'meat' : '', cur = own || def || 'none', dis = editable ? '' : ' disabled';
  return `<div class="erow"><label title="ของสดเสียระหว่างทางตามจำนวนวันและความร้อน เมืองผู้ส่งเก็บรักษาได้ด้วยเกลือ ควัน แดด ความหนาว และโรงงานอาหารแปรรูป">ความสด <select data-gfresh="${esc(g.id)}"${dis}><option value="none"${cur === 'none' ? ' selected' : ''}>เก็บได้นาน ไม่เน่า</option>${Object.keys(GFRESHK).map(k => `<option value="${k}"${cur === k ? ' selected' : ''}>${esc(FRESHN[k])}</option>`).join('')}</select></label>${own ? '<small class="w">ตั้งเอง</small>' : def ? '<small class="w">ค่าตั้งต้น</small>' : ''}</div>`;
};
{ const wh = whereHTML; whereHTML = function (g) { let f = ''; try { f = freshCardHTML(g); } catch (e) { } return f + wh(g); }; }
$('ecobody').addEventListener('change', e => {
  const el = e.target; if (!el.dataset || !el.dataset.gfresh || !editable) return; const id = el.dataset.gfresh, def = GFRESH[id] ? GFRESH[id][0] : /^an\./.test(id) ? 'meat' : 'none';
  if (el.value === def) delete ECO.gfresh[id]; else ECO.gfresh[id] = el.value; FRESHT.ver = -1; ecoChanged(true); ecoRender();
});
