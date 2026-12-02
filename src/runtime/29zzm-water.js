// ---------- towns of canals, and towns on islands (v0.39.0) ----------
// The owner asked (2 Dec 2026) what canals through a town and a town on islands like Venice do to the lives of its people,
// and took the answer: two marks a community may carry, each working through the levers the town already has.
//   canal   canals through the town: boats carry its goods to the quay and the market, so a line of trade that ends here
//           costs less (×0.92 for each such end); still water takes the town's waste and breeds mosquitoes, so health
//           falls (−4, and −2 more as warm as the place is), less with drains and water pipes (the mark of a water
//           system) and with the state's rule of hygiene; plague is a little likelier (×1.1); something to see (+0.05)
//   island  the town stands on islands in the sea or a lagoon: hard to come at, so safer (+6) and harder to raid, and the
//           beasts of the wild do not cross; little ground to till (one hex less); no fresh water under it, only rain in
//           cisterns and water brought by boat (health −5, half with a water system, half again if a river or a lake is
//           at hand); a port that the plague reaches by ship (×1.3), the extra halved by a strict rule of hygiene, which
//           keeps ships and their men apart for a time; and something to see (+0.1)
// Venice's cisterns (close to 6,000), its watermen bringing river water across the lagoon, its plague by ship and its
// lazarets (1423, 1468), and Bangkok's canals filled in as hazards to health, are what the numbers stand on; the numbers
// themselves are mine, set beside the marks that were here. The switch is 'waterTown'.
Object.assign(COMT, {
  canal: { name: 'มีคูคลองในเมือง', att: 0.05, why: 'เรือขนของถึงท่าและตลาด เส้นการค้าที่มาถึงเมืองนี้ถูกลง น้ำนิ่งรับของเสียและเป็นที่ยุงชุม สุขภาพแย่ลงถ้าไม่มีประปาและท่อระบายน้ำหรือกฎสุขอนามัย โรคระบาดเกิดง่ายขึ้นเล็กน้อย มีของให้ชม' },
  island: { name: 'เมืองเกาะ', reach: -1, att: 0.1, why: 'ล้อมรอบด้วยน้ำ ปลอดภัยขึ้นและถูกปล้นยาก สัตว์ร้ายเข้าไม่ถึง ที่ทำกินน้อยลงหนึ่งช่อง ไม่มีน้ำจืดใต้ดิน ต้องพึ่งน้ำฝนและน้ำที่ขนมาทางเรือ โรคระบาดมากับเรือได้ง่าย กฎสุขอนามัยเข้มงวดช่วยกักเรือได้ มีของให้ชม' },
});
const waterOn = () => HOOK.on('waterTown');
const wtHas = (c, k) => !!c && waterOn() && comTr(c.id).includes(k);
// the trade: a line that ends at a town of canals costs less (29zzj)
const waterHaul = (A, B) => (wtHas(A, 'canal') ? 0.92 : 1) * (wtHas(B, 'canal') ? 0.92 : 1);
// health (29zk): the canals' still water, and an island's want of fresh water
function waterHealth(c, tr, law, warm, water, add) {
  if (!waterOn()) return; const sew = tr.includes('sewer'), soft = law === 'strict' ? 0.5 : law === 'basic' ? 0.75 : 1;
  if (tr.includes('canal')) { add('คลองน้ำนิ่งรับของเสีย', -4 * (sew ? 0.25 : 1) * soft); add('ยุงจากคลองน้ำนิ่ง', -2 * clamp(warm, 0, 1.2) * soft); }
  if (tr.includes('island')) add('น้ำจืดมีน้อย ต้องพึ่งน้ำฝนและน้ำที่ขนมาทางเรือ', -5 * (sew ? 0.5 : 1) * (water ? 0.5 : 1));
}
// the plague this year (29zo): by ship to an island, through the canals' water
const waterPlague = (tr, law) => { if (!waterOn()) return 1; let m = 1; if (tr.includes('island')) m *= law === 'strict' ? 1.15 : 1.3; if (tr.includes('canal')) m *= 1.1; return m; };
// what the form says when the ground looks like it: a town most of whose sides are water
{ const cf = comForm; comForm = function () {
  cf(); if (!sel || !$('cfFx')) return; const v = visibleCities().find(c => c.id === sel); if (!v) return;
  const h = v.h != null ? v.h : hexAt(v.x, v.y); if (h < 0 || comTr(sel).includes('island')) return;
  let wet = 0; for (let k = 0; k < 6; k++) { const u = NB[h * 6 + k]; if (u >= 0 && isW(eff(u))) wet++; }
  if (wet >= 4) { const el = $('cfFx'); el.hidden = false; el.textContent = (el.textContent ? el.textContent + ' · ' : '') + tf('ช่องนี้มีน้ำล้อมรอบ @1 ด้านจากหกด้าน ถ้าเป็นเมืองบนเกาะ ติ๊กคุณลักษณะเมืองเกาะได้', wet); }
}; }
