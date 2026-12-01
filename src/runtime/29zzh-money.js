// ---------- a town buys only what it can pay for (v0.32.0) ----------
// The owner (30 Nov 2026) asked whether towns trade by what they want. They did, through prices, but nothing held a town to
// what it could pay: a poor village bought dear grain as freely as a rich city. Claude proposed, and the owner took: each town
// has money for the year, and buys only so far as it lasts, the needful goods first and the fine ones last; what it would buy
// and cannot pay for stays short, so in a dear year the poor go hungry first.
// A town's money (in base value, as prices are) is
//   what it has to spare of its own goods, at its own price before trade (it sells them, or pledges them), and
//   a share of all it makes in a year (buyCash), more for a great town (BUY_RANK): the coin its people earn by work, rents,
//   dues and fees beyond the goods it sells.
// What its workshops make to spare is added when they have made it, before the made goods are traded.
// The numbers are Claude's, in the tuning panel, group 'ราคาและอุปสงค์'.
Object.assign(ETUNE, {
  buyOn: [1, 0, 1, 1, 'ชุมชนซื้อได้เท่าที่มีเงิน (1 เปิด 0 ปิด)', 'ราคาและอุปสงค์'],
  buyCash: [0.25, 0, 1, 0.01, 'เงินของชุมชนนอกจากของที่เหลือขาย: ส่วนของมูลค่าทั้งหมดที่ชุมชนผลิตในปี', 'ราคาและอุปสงค์']
});
// a great town draws rents, dues and fees from all around it, a hamlet only what its own hands earn
const BUY_RANK = [2.5, 1.8, 1, 0.8, 0.6];
// the order a town spends in: what keeps it alive, then what keeps it working, then the rest, and the fine things last
const BUY_FIRST = ['grain', 'protein', 'fuel', 'coal', 'salt', 'cloth', 'food', 'medicine', 'herbs', 'timber', 'tools', 'clothing', 'build', 'stone', 'fert', 'feed', 'ore', 'livestock', 'textile', 'leather', 'soap', 'oil', 'sugar', 'drink', 'pottery', 'furniture', 'ships', 'arms', 'paper', 'books', 'tech', 'mana'];
function buyOrder(cats) {
  const rank = c => { const i = BUY_FIRST.indexOf(c); return i >= 0 ? i : SOC_LUX.has(c) ? 200 : 100; };
  return [...cats].sort((a, b) => rank(a) - rank(b));
}
// what each town spent, and on what, for its card
let BUYBOOK = null;
const buySpent = (k, cat, v) => { if (!BUYBOOK || !BUYBOOK[k]) return; BUYBOOK[k].spent += v; BUYBOOK[k].by[cat] = (BUYBOOK[k].by[cat] || 0) + v; };
// the value of what a town has to spare of these classes, at its own price before trade
function buySpare(k, prod, need, cats) {
  let v = 0;
  for (const cat of cats) { let tot = 0, w = 0; for (const [id, x] of prod[k]) if (catOf(id) === cat) { tot += x; w += x * pvOf(id); } const nd = need[k][cat] || 0; if (!(tot > nd + 0.01)) continue; v += (tot - nd) * ePrice(cat, nd, tot) * ECAT[cat].v * (w / tot); }
  return v;
}
function buyMoney(cities, prod, need, plan) {
  // with the rule off, the book is still kept (what each would spend), and nobody runs out
  const last = new Map(); if (ECON && ECON.P1) ECON.cities.forEach((o, k) => last.set(o.id, ECON.P1[k]));
  const M = new Float64Array(cities.length); BUYBOOK = cities.map(() => ({ cash: 0, spare: 0, made: 0, spent: 0, by: {}, y: 0 })); const on = !!TU('buyOn');
  cities.forEach((c, k) => {
    let rent = 0; for (const [id, x] of prod[k]) { const cat = catOf(id); if (ECAT[cat] && !ECAT[cat].people) rent += x * ECAT[cat].v * pvOf(id); }
    // what its workshops would make at full supply, at what such goods fetched in the town after last year's trade (v0.33.0:
    // at their base worth, a state whose works made five times as much had five times the coin, though the glut had sunk
    // their price; the first year, with no year before it, takes the base worth)
    const lp = last.get(c.id); let made = 0; if (plan && plan[k]) for (const [m, q] of Object.entries(plan[k])) if (ECAT[m]) made += q * (HOOK.on('buyPx') && lp && lp[m] > 0 ? Math.min(lp[m], ECAT[m].v * 1.5) : ECAT[m].v);
    const cash = TU('buyCash') * BUY_RANK[c.ki] * (rent + made), spare = buySpare(k, prod, need, ERAW);
    M[k] = on ? cash + spare : Infinity; BUYBOOK[k].cash = cash; BUYBOOK[k].spare = spare; BUYBOOK[k].y = rent + made;
  });
  return M;
}
function buyCredit(cities, prod, need, cats, M) {
  cities.forEach((c, k) => { const v = buySpare(k, prod, need, cats); M[k] += v; if (BUYBOOK && BUYBOOK[k]) BUYBOOK[k].made = v; });
}
// the year's book, kept with the trade, and what it comes to for each town
{ const ec = econCompute; econCompute = function () { const r = ec.apply(this, arguments); try { if (ECON && BUYBOOK) ECON.buy = BUYBOOK; } catch (e) { } return r; }; }
function buyOf(k) {
  const E = ECON; if (!E || !E.buy || !E.buy[k]) return null; const b = E.buy[k], c = E.cities[k], broke = c.broke || {};
  const have = b.cash + b.spare + b.made, lack = Object.entries(broke).filter(([cat, q]) => q > 0.01).sort((x, y) => y[1] * ECAT[y[0]].v - x[1] * ECAT[x[0]].v);
  return { have, spent: b.spent, left: Math.max(0, have - b.spent), cash: b.cash, spare: b.spare + b.made, by: b.by, lack };
}
// the community card: the year's purse
{ const rf = refreshForm; refreshForm = function () { rf(); try {
  const anchor = $('cfMove') || $('cfStore') || $('cfTraits'); if (anchor && !$('cfBuy')) { const d = document.createElement('div'); d.className = 'optrow'; d.id = 'cfBuy'; anchor.insertAdjacentElement('afterend', d); }
  const box = $('cfBuy'), E = ECON; if (!box) return; box.hidden = true; box.innerHTML = ''; if (!E || !sel) return; const k = E.cities.findIndex(c => c.id === sel); if (k < 0) return; const B = buyOf(k); if (!B) return; box.hidden = false;
  const per = ECO.central && ECO.central.per ? ECO.central.per : 1, money = v => ecoNumF(v * per) + ' ' + esc(ECO.central.name);
  const top = Object.entries(B.by).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([cat, v]) => ECAT[cat].name + ' ' + Math.round(100 * v / Math.max(1e-9, B.spent)) + '%').join(' · ');
  let h = `<div class="tr"><b>เงินซื้อของปีนี้</b> ${money(B.have)} · ใช้ไป ${money(B.spent)} (${Math.round(100 * B.spent / Math.max(1e-9, B.have))}%)</div>`;
  h += `<div class="tr w"><small>มาจากของที่เหลือขาย ${money(B.spare)} และเงินจากงานกับค่าเช่า ${money(B.cash)}${top ? ' · ซื้อ ' + top : ''}</small></div>`;
  if (B.lack.length) h += `<div class="tr w" style="color:var(--bad,#e07a5f)">เงินหมดก่อนซื้อพอ ยังขาด ${B.lack.slice(0, 5).map(([cat]) => ECAT[cat].name).join(' ')}</div>`;
  box.innerHTML = `<div class="buybox" style="flex-basis:100%;width:100%">${h}</div>`;
} catch (err) { console.error('cf buy', err); } }; }
