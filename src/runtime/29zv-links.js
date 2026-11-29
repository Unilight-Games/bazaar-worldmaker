// ---------- loose ends tied (v0.26.2) ----------
// The owner (29 Nov 2026) asked whether every part is joined to the rest. Each lever was pulled alone against one map and
// every figure of every community read (test/_wire.js). Two ends hung loose:
//   the danger of the beasts moved nothing that showed: now it also makes a community less safe and kills a few each year,
//   and a wall or a fort keeps half of it out (29zj, wildRisk);
//   reading moved nothing but the state's knowledge: now a state governs a reading town more surely the next year, as its
//   orders and its books of tax reach clerks who can read them (carried while the years run, as last year's unrest is).
// The sizes are Claude's.
function linkYear() {
  if (!ECON) return; const E = ECON, k = TU('wildDanger') / 0.15;
  for (const [id, x] of DYN.city) {
    const c = E.cities[x.k]; if (!c || !c.wild || typeof wildRisk !== 'function') continue; const R = wildRisk(c); if (!(R.v > 0.02)) continue; const kb = ECO.kin.length && typeof kinTrTown === 'function' && kinTrAny() ? kinTrTown(id).beasts : 1; R.v *= kb;   // a people's marks keep the beasts off or not (29zrb)
    const sf = Math.min(20, 8 * R.v * k), d = Math.min(0.004, 0.001 * R.v * k), n = 'สัตว์ร้ายรอบชุมชน' + (R.top ? ' (' + R.top + ')' : '') + (R.walled ? ' กำแพงกันได้ครึ่งหนึ่ง' : '');
    if (sf >= 0.5) { x.sf = clamp(x.sf - sf, 0, 100); x.sParts.push([n, -Math.round(sf * 10) / 10]); }
    if (d >= 0.0001) { x.death += d; x.dParts.push(['ถูกสัตว์ร้ายทำร้าย', d]); }
  }
}
{ const dy = dynYear; dynYear = function (rows) { dy(rows); try { linkYear(); } catch (err) { console.error('links', err); } }; }
// reading, carried a year, into the state's reach
{ const da = dynAdvance; dynAdvance = function (C, E) { const D = da(C, E); try { D.lt = {}; for (const [id, x] of DYN.city) if (x.lit > 25.5) D.lt[id] = Math.round(x.lit); } catch (err) { console.error('links', err); } return D; }; }
{ const co = ctrlOf; ctrlOf = function (id) {
  const o = co(id); if (!o || o._lit || o.locked) return o; o._lit = 1; const D = dynC(), l = D && D.lt ? D.lt[id] || 0 : 0; const v = 0.12 * Math.max(0, l - 25); if (v < 0.5) return o;
  o.v = Math.min(100, o.v + v); o.parts.push(['เสมียนอ่านคำสั่งและบัญชีภาษีได้ (อ่านออก ' + l + '% เมื่อปีก่อน)', Math.round(v * 10) / 10, 'people']); return o;
}; }
