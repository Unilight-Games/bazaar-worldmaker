// ---------- one food in place of another (v0.51.0) ----------
// The owner (9 Dec 2026) took Claude's recommendation of a rule that a town's own food feeds its people before the market takes it.
// Looking for where to put it, Claude found the market already does so (a town eats its own make up to its need, and sells only
// what is over, 09-trade-year), and that the hunger it meant to mend had another cause: a town counts its grain and its protein
// (meat, milk, fish, beans) apart, and one cannot stand for the other. On Gresland at the middle level 37 of the 42 towns that
// were hungry with food enough in all were hungry so: a herding town with ten times the meat it eats and too little grain, and
// no buyer near for the meat. In our own world people eat what there is: herders live mostly on milk and meat, fishers on fish,
// and grain farmers make up for little meat with more grain and pulses (general knowledge, not looked up this time).
// So before the market, the food a town grows over its own need stands in for the food it lacks, up to a share of that need
// (foodSwap, Claude's half, in the tuning panel; 0 switches it off). A load stands for a load, as the market counts them; what
// it covers is no longer asked of the market, and what is eaten so is no longer for sale. Quality of diet is the business of the
// five parts of food (v0.43.0), which still see a town that eats meat in place of bread as eating less grain.
Object.assign(ETUNE, {
  foodSwap: [0.5, 0, 1, 0.05, 'อาหารที่เหลือชนิดหนึ่ง (ธัญพืช หรือเนื้อ นม ปลา ถั่ว) กินแทนอีกชนิดที่ขาดได้ถึงส่วนนี้ของที่ต้องการ 0 คือปิด', 'ราคาและอุปสงค์'],
});
const FSWAP = [['grain', 'protein'], ['protein', 'grain']];   // [the one short, the one over]
let SWAPBOOK = null;                                          // what each town ate of one food in place of the other, for its card
function foodSwap(cities, prod, need) {
  const share = TU('foodSwap'); SWAPBOOK = cities.map(() => null); if (!(share > 0)) return;
  cities.forEach((c, k) => {
    const made = { grain: 0, protein: 0 };
    for (const [id, x] of prod[k]) { const cat = catOf(id); if (cat === 'grain' || cat === 'protein') made[cat] += x; }
    for (const [short, over] of FSWAP) {
      const nS = need[k][short] || 0, nO = need[k][over] || 0, gap = nS - made[short], spare = made[over] - nO;
      if (!(gap > 0.001 && spare > 0.001)) continue;
      const x = Math.min(gap, spare, share * nS);
      need[k][short] = nS - x; need[k][over] = nO + x;
      (SWAPBOOK[k] || (SWAPBOOK[k] = {}))[short] = [over, x, nS];
    }
  });
}
// the town's card says so, in the food it ate in place of the other
function swapLine(k) {
  const S = SWAPBOOK && SWAPBOOK[k]; if (!S) return '';
  return Object.entries(S).map(([short, [over, x, nS]]) => tf('กิน@1ที่เหลือแทน@2ที่ขาด @3 ของที่ต้องการ', ECAT[over] ? ECAT[over].name : over, ECAT[short] ? ECAT[short].name : short, Math.round(100 * x / Math.max(1e-9, nS)) + '%')).join(' · ');
}
