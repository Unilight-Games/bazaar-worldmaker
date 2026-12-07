// ---------- the society worked out once for each state of the world (v0.47.0) ----------
// ecoIncome(ecoGdp()) works out every community's people: labour, society, slaves, classes, prosperity, the year's births and
// deaths, the organisations' books. Some 45 places ask for it, each for itself: a card asks, each wrapper of that card asks
// again, a tab asks once for every state on it. Nothing kept the answer, though between two asks nothing has changed (five
// asks in a row give the same rows to the last digit). On a map of 180 communities one answer costs about a seventh of a
// second, and opening the states' tab asked seven times: 1.3 seconds of a frozen page, 1.9 for the organisations' tab.
//
// Here the rows are kept until something that feeds them moves:
//   - the year is worked out again (ECON.ver), or is being worked out: inside econCompute nothing is kept at all, for its
//     inputs change as it goes;
//   - the owner changes anything: every change goes through ecoChanged (ecoStamp) or scheduleEcon;
//   - a figure is locked or freed, the timeline's year moves, a what-if begins or ends, a test switches a modifier off;
//   - the reader presses a key or a button: nothing kept outlives a press, so a handler that changed something by its own
//     road, with none of the above, still gets fresh rows.
// A test switches the keeping off (test.onceOff) and wants the same numbers and the same cards either way (t132).
// Each asker gets a list of its own (it may sort it); the rows in it are shared, as they are read and not written by those
// who ask. ecoGdp gives fresh copies of its rows to each asker, as it always made them anew.
// Measured on 180 communities: the states' tab 1.33 s to 0.64, organisations 1.93 to 0.31, GDP 1.34 to 0.23, a click on a
// community in the trade 0.83 to 0.04, with every number and every card's markup unchanged.
const ONCE = { hit: 0, miss: 0, off: false };        // how often the rows were kept and how often worked out; off: a test asks for no keeping
{
  const inc = ecoIncome, gdp = ecoGdp, ec = econCompute, se = scheduleEcon, ap = ecoApply;
  let memo = null, base = null, busy = 0, gen = 0;
  const key = () => gen + '|' + ECON.ver + '|' + ecoStamp + '|' + JSON.stringify(ECO.lock) + '|' + (TL.on ? TL.cur + ':' + (SIMC ? SIMC.y : '') : '') + '|' + (WHATIF ? 1 : 0) + '|' + [...HOOK.off].join(',');
  ecoGdp = function () {
    if (busy || !ECON || ONCE.off) return gdp();
    const k = key(); if (!base || base.E !== ECON || base.k !== k) base = { E: ECON, k, rows: gdp() };
    return base.rows.map(r => ({ ...r }));
  };
  ecoIncome = function (rows) {
    if (busy || !ECON || ONCE.off) return inc(rows);
    const k = key(); if (memo && memo.E === ECON && memo.k === k) { ONCE.hit++; return memo.rows.slice(); }
    ONCE.miss++; const out = inc(rows); memo = { E: ECON, k: key(), rows: out }; return out.slice();
  };
  const drop = () => { gen++; memo = null; base = null; STORE_KIND = null; };
  econCompute = function () { busy++; drop(); try { return ec.apply(this, arguments); } finally { busy--; drop(); } };
  scheduleEcon = function (ms) { drop(); return se.apply(this, arguments); };
  ecoApply = function () { drop(); return ap.apply(this, arguments); };
  for (const ev of ['pointerdown', 'pointerup', 'keydown', 'input', 'change']) __on(document, ev, drop, true);
}
