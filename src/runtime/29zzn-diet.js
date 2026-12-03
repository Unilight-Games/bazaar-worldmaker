
// ---------- what the food does for the body (v0.43.0) ----------
// The owner asked (3 Dec 2026) for everything the food audit recommended. Its second step: a measure of how good a common
// table is, in five parts, in place of counting its dishes alone; the sicknesses of a poor diet the world has known; and the
// healer's herbs, not every herb and spice, for the health that herbs bring. Every number is Claude's.
// The five parts, 0 to 1 each, for the common people of a community:
//   starch    the grain the market filled against the town's need (bread, rice, porridge: the body's fuel)
//   protein   the meat, fish, milk and beans the market filled against the need
//   fat       oil, butter, lard and the fat of the seas in the pantry, a head (full at 0.15 a head)
//   greens    vegetables and fruit, fresh or kept, in the pantry, a head (full at 0.12 a head)
//   salt      the salt the market filled against the need
// The diet, 0 to 100, is their mean, the weakest counting double. Health: (diet − 50) / 40 × 6, from −6 to +4; the old measure
// of the table's variety stays at nine tenths of its weight (measured: the test maps' mean health moves under a point, Gresland's,
// whose white season leaves few greens and whose grain is thin, about two down).
// The sicknesses of want, each only where its cause is:
//   scurvy    greens under a fifth of full, anywhere (no longer the cold alone); raw meat and offal in the cold still keep it off
//   pellagra  maize more than three fifths of the starch and few beans; a culture that cooks maize with lime or ash is spared
//   beriberi  rice more than seven tenths of the starch in a market town or larger (where rice is milled white) and protein short
//   goitre    no fish, seafood or sea-salt and no sea within reach; worse in the mountains
//   lack of protein in children: protein under half filled and the starch mostly roots (cassava, potato)
// The healer's herbs: 'medicinal herbs' in the pantry, a head (full at 0.01), in place of the whole class of herbs and spices.
// The switch is 'dietQ'.
Object.assign(CULT, { nixtamal: { name: 'หุงข้าวโพดกับน้ำด่าง', why: 'แช่และต้มข้าวโพดกับปูนหรือขี้เถ้าก่อนกิน กินข้าวโพดเป็นหลักได้โดยไม่เป็นโรคเพลลากรา' } });
const DIETP = [['starch', 'แป้ง'], ['protein', 'โปรตีน'], ['fat', 'ไขมัน'], ['greens', 'ผักผลไม้'], ['salt', 'เกลือ']];
const DIET = { key: '', m: new Map() };
function dietOf(c, k) {
  const E = ECON; if (!E || !c) return null; const key = E.ver + '|' + FUSR.stamp + '|' + BEL.stamp;
  if (DIET.key !== key) { DIET.key = key; DIET.m.clear(); }
  if (DIET.m.has(c.id)) return DIET.m.get(c.id);
  const f = typeof foodOf === 'function' ? foodOf(c.id) : null; if (!f) return null;
  const pan = f.pan, ban = f.ban || new Set(), v = t => ban.has(t) ? 0 : pan.get(t) || 0, sum = L => L.reduce((a, t) => a + v(t), 0);
  const fill = cat => { const mk = E.MK && E.MK[k] && E.MK[k][cat]; if (!mk || !(mk[1] > 0)) return 1; return clamp((Math.min(mk[0], mk[1]) - mk[3] + mk[2]) / mk[1], 0, 1); };
  // a good gives several ingredients at once (cattle are beef, milk, butter, cheese...): count the fat and the greens by the
  // ingredients that are mostly that, at a share each, so one herd does not count as six
  const fat = clamp((v('oil') + v('olive') * 0.5 + v('coconut') * 0.4 + v('sesame') * 0.5 + v('butter') * 0.25 + v('lard') * 0.25 + v('seal') * 0.5 + v('nuts') * 0.3 + v('peanut') * 0.4) / 0.15, 0, 1);
  const greens = clamp((v('veg') + v('squash') * 0.5 + v('tomato') + v('allium') * 0.3 + v('fruit') + v('citrus') + v('grape') * 0.7 + v('dates') * 0.5 + v('seaweed') * 0.5 + v('mushroom') * 0.3 + v('pickle') * 0.3) / 0.12, 0, 1);
  const P = { starch: fill('grain'), protein: fill('protein'), fat, greens, salt: fill('salt') };
  const vals = Object.values(P), lo = Math.min(...vals), score = Math.round(100 * (vals.reduce((a, x) => a + x, 0) + lo) / 6);
  const starchT = sum(['wheat', 'barley', 'rice', 'millet', 'maize', 'oats', 'potato', 'cassava']) || 1e-9;
  const D = { P, score, maize: v('maize') / starchT, rice: v('rice') / starchT, roots: (v('potato') + v('cassava')) / starchT, beans: sum(['beans', 'soy', 'peanut']), sea: sum(['fish', 'shellfish', 'seaweed', 'seal', 'fishsauce']), mherb: v('mherb') };
  DIET.m.set(c.id, D); return D;
}
// is the sea within the town's reach (for the salt of the sea and its fish)
const dietCoast = c => { if (!(c.h >= 0)) return false; for (const i of brush(c.h, 3)) if (isSea(eff(i))) return true; return false; };
{ const ho = healthOf; healthOf = function (r, k) {
  const H = ho(r, k);
  try {
    const c = r.c; if (!c || !HOOK.on('dietQ') || (typeof lockOf === 'function' && lockOf('health', c.id))) return H;
    const D = dietOf(c, k); if (!D) return H;
    const set = (re, v) => { const i = H.parts.findIndex(p => re.test(p[0])); if (i < 0) return; H.score += v - H.parts[i][1]; if (Math.abs(v) < 0.05) H.parts.splice(i, 1); else H.parts[i][1] = Math.round(v * 10) / 10; };
    const add = (t, v) => { if (Math.abs(v) < 0.3) return; H.parts.push([t, Math.round(v * 10) / 10]); H.score += v; };
    // the variety of the table at half its weight, the diet's quality beside it
    { const i = H.parts.findIndex(p => p[0] === 'อาหารของคนทั่วไป'); if (i >= 0) set(/^อาหารของคนทั่วไป$/, H.parts[i][1] * 0.9); }
    add(tf('คุณภาพอาหาร @1/100', D.score), clamp((D.score - 50) / 40 * 6, -6, 4));
    // the healer's herbs
    { const i = H.parts.findIndex(p => p[0] === 'สมุนไพร'); if (i >= 0) { H.score -= H.parts[i][1]; H.parts.splice(i, 1); } add('สมุนไพรยา', 3 * clamp(D.mherb / 0.01, 0, 1)); }
    // the sicknesses of want
    const b = typeof belCity === 'function' ? belCity(c.id) : null, tr = [...(b && b.rel ? b.rel.tr : []), ...(b && b.cul ? b.cul.tr : [])];
    const coldRaw = H.parts.some(p => /วิตามินจากเนื้อและเครื่องในดิบ/.test(p[0]));
    const oldScurvy = H.parts.findIndex(p => /โรคลักปิดลักเปิด/.test(p[0])); if (oldScurvy >= 0) { H.score -= H.parts[oldScurvy][1]; H.parts.splice(oldScurvy, 1); }
    if (D.P.greens < 0.2 && !coldRaw) add('ขาดผักผลไม้ (โรคลักปิดลักเปิด)', -3 * (1 - D.P.greens / 0.2));
    if (D.maize > 0.6 && D.beans < 0.05 && !tr.includes('nixtamal')) add('กินข้าวโพดเป็นหลัก (โรคเพลลากรา)', -4 * clamp((D.maize - 0.6) / 0.3, 0.3, 1));
    if (D.rice > 0.7 && c.ki <= 2 && D.P.protein < 0.85) add('ข้าวขัดขาวเป็นหลัก (โรคเหน็บชา)', -3 * clamp((D.rice - 0.7) / 0.25, 0.3, 1));
    if (D.sea < 0.01 && !dietCoast(c)) { let m = 0, n = 0; for (const i of brush(c.h >= 0 ? c.h : 0, 3)) { const e = eff(i); if (isW(e)) continue; n++; if (e === 'M') m++; } add('ขาดไอโอดีนในแผ่นดินลึก (โรคคอพอก)', -1.5 - 2 * (n ? m / n : 0)); }
    if (D.P.protein < 0.5 && D.roots > 0.5) add('เด็กขาดโปรตีน (กินแต่แป้งจากหัวมัน)', -3 * (1 - D.P.protein / 0.5));
    hRedo(H, c.id);
  } catch (err) { console.error('diet', err); }
  return H;
}; }
// in the community's card, under the pantry
{ const fp = foodPantryHTML; foodPantryHTML = function (f) {
  const h = fp(f); if (!HOOK.on('dietQ') || !ECON) return h; const k = ECON.cities.findIndex(c => c.id === f.id); const c = ECON.cities[k]; if (!c) return h;
  const D = dietOf(c, k); if (!D) return h; const bar = x => x >= 0.85 ? 'ครบ' : x >= 0.5 ? 'พอใช้' : x >= 0.2 ? 'น้อย' : 'ขาด';
  return `<div class="tr w"><b>คุณภาพอาหาร ${D.score}/100</b> · ${DIETP.map(([p, n]) => `${n} <span class="${D.P[p] < 0.5 ? 'neg' : ''}">${bar(D.P[p])}</span>`).join(' · ')}</div>` + h;
}; }
