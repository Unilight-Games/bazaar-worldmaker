
// ---------- fasts and offerings, a culture's own kitchen, the foods of hunger, the rations of armies and ships (v0.45.0) ----------
// The owner asked (3 Dec 2026) for everything the food audit recommended. Its fourth step. Every number is Claude's.
//   faiths    four marks beside the old fasting: days without meat (fish in its place), a month of fasting by day and feasting by
//             night, offerings of rice, liquor and incense, and the sacrifice of beasts shared out as meat
//   cultures  a culture names the ingredients or groups of its kitchen (rice, rye bread, mare's milk...); dishes of them come to
//             its table half again as often and are what its towns are known for. The herders, the woodland folk and the river
//             folk lean to their own without being told
//   hunger    in a year short of grain, the land round a town feeds part of the gap with the food of hunger: bark bread, acorns,
//             roots and wild greens, more where there is forest, steppe roots where there is not. It spares part of the deaths
//             of hunger and costs some sickness of its own
//   rations   a garrison needs preserved food and salt on top of its people's bread (0.3 loads of preserved food and 0.03 of
//             salt for each thousand men a year); a port that sends ships out stocks hard biscuit and salted meat for its crews
//             (0.004 of preserved food and 0.0015 of salt a head of the port, about a twelfth more than a port's own)
// The switch is 'rites' for the faiths' and cultures' marks and kitchen, 'famineFood' and 'rations' for the other two.
Object.assign(RELT, {
  meatless: { name: 'งดเนื้อบางวัน', why: 'บางวันในสัปดาห์และช่วงก่อนเทศกาลกินปลาแทนเนื้อ อาหารปลาขึ้นโต๊ะบ่อยขึ้น ใช้เนื้อสัตว์น้อยลงเล็กน้อย', need: { protein: 0.95 }, fav: ['fish', 'fwfish', 'shellfish', 'seaweed'] },
  fastmonth: { name: 'เดือนถือศีลอด', why: 'อดอาหารกลางวันหนึ่งเดือน กินเลี้ยงยามค่ำ ขนมหวานและอินทผลัมขึ้นโต๊ะมากขึ้น ความเป็นอยู่ +0.5', fx: { well: 0.5 }, need: { grain: 0.97, sugar: 1.15 }, fav: ['dates', 'sugar', 'honey', 'fruit'] },
  offerings: { name: 'ถวายของเซ่นไหว้', why: 'ถวายข้าว เหล้า และเครื่องหอมแก่ศาลและบรรพชน ใช้ธัญพืช เครื่องดื่ม และของหอมมากขึ้น เสถียรภาพ +1', fx: { stab: 1 }, need: { grain: 1.03, drink: 1.1, perfume: 1.2, luxury: 1.05 } },
  sacrifice: { name: 'บูชายัญสัตว์', why: 'เชือดสัตว์บูชาในวันสำคัญแล้วแบ่งเนื้อกันกิน ใช้ปศุสัตว์และเนื้อมากขึ้น ความเป็นอยู่ +0.5', fx: { well: 0.5 }, need: { protein: 1.05, livestock: 1.1 }, fav: ['mutton', 'goat', 'beef'] },
});
Object.assign(CULT.nomadic, { fav: ['milk', 'mare', 'mutton', 'horse', 'cheese'] });
if (CULT.woodland) Object.assign(CULT.woodland, { fav: ['venison', 'mushroom', 'herb', 'nuts', 'fruit'] });
if (CULT.riverfolk) Object.assign(CULT.riverfolk, { fav: ['fwfish', 'fish', 'rice'] });
if (CULT.seafaring) Object.assign(CULT.seafaring, { fav: ['fish', 'shellfish', 'seaweed', 'fishsauce'] });
// the herders' and the hunters' dishes
DISH0.push(...[
  ['kurut', 'นมเปรี้ยวตากแห้งและคูรุต', 'side', ['milk|mare', 'salt']],
  ['borts', 'เนื้อตากลมของคนเร่ร่อน', 'main', ['mutton|beef|horse|yak|camel']],
  ['pemmican', 'เพมมิแคน (เนื้อป่นกับไขและผลไม้แห้ง)', 'main', ['venison|beef', 'lard|seal', 'fruitany']],
  ['hardtack', 'ขนมปังแข็งและเนื้อเค็มของกองทัพ', 'staple', ['wheat|barley|oats', 'salt', 'meat']],
].map(([id, name, kind, need]) => ({ id, name, kind, need, alc: 0, base: 1 })));
// a culture's own kitchen: the ingredients or groups it names
{
  const ld = ecoLoad; ecoLoad = function (b) {
    ld(b); b = b || {};
    for (const o of ECO.cul || []) { const raw = (Array.isArray(b.cul) ? b.cul : []).find(x => x && x.id === o.id); const fav = [...new Set((raw && Array.isArray(raw.fav) ? raw.fav : []).filter(t => typeof t === 'string' && t.length <= 40))].slice(0, 16); if (fav.length) o.fav = fav; else delete o.fav; }
  };
}
belFavRow = (o, dis) => {
  const fav = o.fav || [];
  return `<div class="tr"><b>ครัวของวัฒนธรรม</b> <span class="w">วัตถุดิบหรือกลุ่มที่ชอบ อาหารจากของเหล่านี้ขึ้นโต๊ะบ่อยขึ้นครึ่งหนึ่งและเป็นของขึ้นชื่อ</span></div><div class="erow fban">`
    + (fav.length ? fav.map(t => `<span class="chip0">${esc(ftagName(t))}${dis ? '' : `<button type="button" class="lnk" data-bfav="${esc(t)}" title="เอาออก">×</button>`}</span>`).join('') : '<span class="w">ยังไม่ได้ตั้ง กินตามของที่มี</span>')
    + `<select data-bfav-add="1"${dis}><option value="">เพิ่มของที่ชอบ…</option>${fTagOpts(fav, true)}</select></div>`;
};
$('ecobody').addEventListener('change', e => {
  const el = e.target; if (!el.dataset || !el.dataset.bfavAdd || ecoTab !== 'cul' || !editable || !el.value) return;
  const d = el.closest('[data-bid]'), o = d ? belById(ecoTab, d.dataset.bid) : null; if (!o) return;
  o.fav = [...new Set([...(o.fav || []), el.value])]; belChanged(true);
});
$('ecobody').addEventListener('click', e => {
  const b = e.target.closest ? e.target.closest('[data-bfav]') : null; if (!b || ecoTab !== 'cul' || !editable) return;
  const d = b.closest('[data-bid]'), o = d ? belById(ecoTab, d.dataset.bid) : null; if (!o) return;
  o.fav = (o.fav || []).filter(t => t !== b.dataset.bfav); if (!o.fav.length) delete o.fav; belChanged(true);
});
const favHit = (d, L) => d.need.some(r => r.split('|').some(q => L.includes(q) || L.some(g => FGROUP[g] && (FGROUP[g].includes(q) || g === q))));
cuisineMore = (d, b) => { if (!HOOK.on('rites') || !b || !b.cul || !b.cul.fav || !b.cul.fav.length) return 1; return favHit(d, b.cul.fav) ? 1.6 : 1; };
// ---- the food of hunger ----
const FAMF = { key: '', m: new Map() };
function famineFoodAt(c) {
  if (!(c.h >= 0)) return { forest: 0, steppe: 0, r: 0 }; let n = 0, fo = 0, st = 0;
  for (const i of brush(c.h, 3)) { const b = eff(i); if (isW(b)) continue; n++; if (FOREST.has(b)) fo++; else if ('gsxhe'.includes(b)) st++; }
  const forest = n ? fo / n : 0, steppe = n ? st / n : 0; return { forest, steppe, r: Math.min(0.5, 0.45 * forest + 0.15 * steppe) };
}
function famineYear() {
  if (!HOOK.on('famineFood')) return;
  for (const [id, x] of DYN.city) {
    if (!(x.fam > 0.01) || !x.dParts) continue; const c = ECON && ECON.cities.find(q => q.id === id); if (!c) continue;
    const F = famineFoodAt(c); if (!(F.r > 0.02)) continue;
    let dd = 0; for (const p of x.dParts) if (/^ความอดอยาก/.test(p[0])) { const v = p[1] * F.r; p[1] -= v; dd += v; }
    if (!(dd > 0)) continue; const sick = dd * 0.25;
    x.dParts.push(['อาหารยามอด (เปลือกไม้ ลูกโอ๊ก ราก) ช่วยไว้', -Math.round(dd * 1e4) / 1e4], ['ป่วยจากอาหารยามอด', Math.round(sick * 1e4) / 1e4]);
    x.death -= dd - sick; x.famFood = F;
  }
}
{ const dy = dynYear; dynYear = function (rows) { dy(rows); try { famineYear(); } catch (err) { console.error('famine food', err); } }; }
// ---- the rations of garrisons and ships ----
const RATION = { food: 0.3, salt: 0.03 }, SHIPR = { food: 0.004, salt: 0.0015 };
function rationOf(c) {
  const out = { food: 0, salt: 0, men: 0, ship: false }; if (!HOOK.on('rations')) return out;
  if (typeof ARMY === 'object' && ARMY && ARMY.st) for (const S of ARMY.st.values()) { const i = S.seats ? S.seats.indexOf(c.id) : -1; if (i < 0) continue; const share = i === 0 ? (S.seats.length > 1 ? 0.4 : 1) : 0.6 / (S.seats.length - 1), men = (S.men || 0) * share; out.men += men; for (const k in RATION) out[k] += RATION[k] * men / 1000; }
  if (c.port && ECAT.ships) { out.ship = true; for (const k in SHIPR) out[k] += SHIPR[k] * Math.max(0, c.pop); }
  return out;
}
{ const an = armyNeed; armyNeed = (c, cat) => { const v = an(c, cat); if (cat !== 'food' && cat !== 'salt') return v; try { const R = rationOf(c); return v + (R[cat] || 0); } catch (e) { return v; } }; }
// ---- in the community's card ----
{ const fp = foodPantryHTML; foodPantryHTML = function (f) {
  const h = fp(f); if (!ECON) return h; const c = ECON.cities.find(q => q.id === f.id); if (!c) return h; let out = h;
  const b = typeof belCity === 'function' ? belCity(c.id) : null; if (HOOK.on('rites') && b && b.cul && b.cul.fav && b.cul.fav.length) out += `<div class="tr w"><b>ครัวของ${esc(b.cul.name)}</b>: ${b.cul.fav.map(t => esc(ftagName(t))).join(' · ')}</div>`;
  const R = rationOf(c); if (R.food > 0.001) out += `<div class="tr w"><b>เสบียง</b>: ${R.men >= 1 ? 'กองทหาร ' + socN(R.men) + ' นาย' : ''}${R.men >= 1 && R.ship ? ' และ' : ''}${R.ship ? 'ลูกเรือ' : ''} ใช้อาหารแปรรูป ${R.food.toFixed(2)} เกลือ ${R.salt.toFixed(3)} หน่วยต่อปี</div>`;
  const x = DYN.city && DYN.city.get(c.id); if (x && x.famFood) out += `<div class="tr w"><b>อาหารยามอด</b>: ป่ารอบเมือง ${Math.round(x.famFood.forest * 100)}% ช่วยลดคนตายจากความอดอยาก ${Math.round(x.famFood.r * 100)}%</div>`;
  return out;
}; }
