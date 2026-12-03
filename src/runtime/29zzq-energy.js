
// ---------- the food energy of the grain class (v0.46.0) ----------
// The owner asked (3 Dec 2026) for everything the food audit recommended. Its last step: the grain class holds the staples and
// also the garden and the orchard, and a load of greens or apples fed a town as well as a load of wheat. Now each good of the
// class feeds by the energy it carries against a load of grain; the staples (grains, roots, beans) stay at one, as their
// yields a hex were set as food for people, and the rest feed less. What they do for the body beside the energy is the diet's
// (29zzn). The numbers are Claude's, from the calories of a kilogram as eaten:
//   vegetables 0.25, garden fruit 0.4, citrus 0.35, olives 0.6, dates 0.8, coconut 0.9, nuts 1.2 (fat makes them dense);
//   Gresland's: the soul-shaped fruit 0.4, the sun-root 0.6, the oasis fruit 0.8, the wind goblet and the water rope 0.4
// After the trade, what a town eats of the class is counted by its energy: the town's own and what it bought, each by the
// goods in it. A town that lives on its orchards is that much hungrier. The switch is 'foodEnergy'.
const GKCAL = { vegetables: 0.25, fruit: 0.4, citrus: 0.35, olives: 0.6, dates: 0.8, coconut: 0.9, nuts: 1.2, soulshape: 0.4, sunbeet: 0.6, oasisfruit: 0.8, windgoblet: 0.4, waterrope: 0.4 };
const kcalOf = id => GKCAL[id] != null ? GKCAL[id] : 1;
const KCAL = { town: [] };
function kcalYear(E) {
  KCAL.town = E.cities.map(() => null); if (!HOOK.on('foodEnergy')) return;
  const n = E.cities.length, inn = E.cities.map(() => [0, 0]);
  for (const f of E.flows) { if (f.cat !== 'grain') continue; for (const [id, x] of Object.entries(f.goods)) { if (!(x > 0)) continue; inn[f.to][0] += x * kcalOf(id); inn[f.to][1] += x; } }
  for (let k = 0; k < n; k++) {
    let a = 0, s = 0; for (const [id, x] of E.prod[k] || []) { if (!(x > 0) || catOf(id) !== 'grain') continue; a += x * kcalOf(id); s += x; }
    const eOwn = s > 0 ? a / s : 1, eIn = inn[k][1] > 0 ? inn[k][0] / inn[k][1] : 1, m = E.MK[k] && E.MK[k].grain; if (!m) continue;
    if (Math.abs(eOwn - 1) > 1e-4 || Math.abs(eIn - 1) > 1e-4) { m[0] *= eOwn; m[3] *= eOwn; m[2] *= eIn; }
    KCAL.town[k] = { own: eOwn, bought: eIn };
    const c = E.cities[k], lack = m[1] - Math.min(m[0], m[1]) + m[3] - m[2]; if (lack > 0.01 && (eOwn < 1 || eIn < 1)) (c.short || (c.short = {})).grain = Math.max((c.short || {}).grain || 0, lack);
  }
}
{ const sy = socYear; socYear = function (E) { try { kcalYear(E); } catch (err) { console.error('food energy', err); } return sy(E); }; }
{ const fp = foodPantryHTML; foodPantryHTML = function (f) {
  const h = fp(f); if (!HOOK.on('foodEnergy') || !ECON) return h; const k = ECON.cities.findIndex(c => c.id === f.id), K = KCAL.town[k]; if (!K || (K.own > 0.97 && K.bought > 0.97)) return h;
  return h + `<div class="tr w"><b>พลังงานจากหมวดธัญพืช</b>: ของที่ปลูกเองให้พลังงาน ${Math.round(K.own * 100)}% ของธัญพืช · ที่ซื้อมา ${Math.round(K.bought * 100)}% (ผัก ผลไม้ อิ่มน้อยกว่าข้าว)</div>`;
}; }
