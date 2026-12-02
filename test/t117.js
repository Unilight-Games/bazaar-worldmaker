// v0.36.0: the owner sets the area a good may grow in; outside it the good is gone, inside it grows by its own rule
const open = require('./_open');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m, x === undefined ? '' : x); if (!c) fails++; };
(async () => {
  const { browser, p, errs } = await open({ w: 1600, h: 1000, testmap: process.env.TESTMAP_KIND || true });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  const settle = async () => { await sl(1500); for (let k = 0; k < 40; k++) { const busy = await T(() => !!(MME.shell.cur.rt.test.econ() || {}).ms); if (busy) break; await sl(250); } await sl(3500); };
  const setWhere = (id, w) => T(([id, w]) => { const t = MME.shell.cur.rt.test, d = t.eco(); d.goods[id] = { ...(d.goods[id] || {}) }; if (w) d.goods[id].where = w; else delete d.goods[id].where; t.ecoSet(d); }, [id, w]);
  const sum = id => T(id => MME.shell.cur.rt.test.goodSum(id), id);
  await sl(5000);
  await T(() => MME.shell.cur.rt.test.hookOff(['goodWhere0'])); await settle();   // v0.38.0: the areas by nature off, to test the owner's own
  // the good grown most widely, and two kinds of ground it grows on
  const pick = await T(() => {
    const t = MME.shell.cur.rt.test, L = t.goodsList().filter(g => g.terms && !g.off).map(g => ({ ...g, s: t.goodSum(g.id) })).filter(g => g.s > 0).sort((a, b) => b.s - a.s);
    return L.slice(0, 6).map(g => g.id);
  });
  ok(pick.length > 0, 'the test map grows goods', pick.join(','));
  const id = pick[0], s0 = await sum(id);
  // a river in the hex: less, and some
  await setWhere(id, { lim: 1, r: 1 }); await settle();
  const s1 = await sum(id);
  ok(s1 > 0 && s1 < s0 * 0.9, 'only by rivers: some of it, less than before', JSON.stringify({ s0: +s0.toFixed(2), s1: +s1.toFixed(2) }));
  // both conditions: no more than the river alone
  await setWhere(id, { lim: 1, r: 1, m: 2 }); await settle();
  const s2 = await sum(id);
  ok(s2 <= s1 + 1e-6, 'a river and the mountains near: no more than the river alone', JSON.stringify({ s1: +s1.toFixed(2), s2: +s2.toFixed(2) }));
  // ground it never grows on: none of it
  await setWhere(id, { lim: 1, b: 'S' }); await settle();
  ok((await sum(id)) < 1e-6, 'on the open sea only: none of it', '');
  // the switch off: as before
  await T(() => MME.shell.cur.rt.test.hookOff(['goodWhere', 'goodWhere0'])); await settle();
  const s3 = await sum(id);
  ok(Math.abs(s3 - s0) < s0 * 0.02, 'with the switch off it grows as before', JSON.stringify({ s0: +s0.toFixed(2), s3: +s3.toFixed(2) }));
  await T(() => MME.shell.cur.rt.test.hookOff(['goodWhere0'])); await setWhere(id, null); await settle();
  ok(Math.abs((await sum(id)) - s0) < s0 * 0.02, 'and with no area set, as before', '');
  // the card: pick the good, press a kind of ground, the area is kept and the map shaded
  await p.click('#modes button[data-mode="econ"]'); await sl(300); await p.click('#ecoTab button[data-t="goods"]'); await sl(500);
  await T(id => document.querySelector(`#ecobody .egood[data-g="${id}"]`).click(), id); await sl(600);
  const card0 = await T(() => document.querySelector('#ecobody .eform').textContent);
  ok(/พื้นที่ที่เกิดได้/.test(card0) && /ยังไม่จำกัด/.test(card0), 'the card has the area, not yet set', '');
  const sel = (f, v, ws) => T(([f, v, ws]) => { const e = document.querySelector(`#ecobody [data-f="${f}"]${ws != null ? `[data-ws="${ws}"]` : ''}`); e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); }, [f, v, ws]);
  await T(() => document.querySelector('#ecobody [data-a="whsnew"]').click()); await sl(300);
  await sel('whadd', 'b', 0); await sl(300);
  const chip = await T(() => { const b = [...document.querySelectorAll('#ecobody [data-a="whpick"]')].find(x => x.dataset.v === 'g') || document.querySelector('#ecobody [data-a="whpick"]'); b.click(); return b.dataset.v; });
  await sl(300); await sel('whadd', 'r', 0); await settle();
  const saved = await T(id => MME.shell.cur.rt.test.eco().goods[id], id);
  const cs = saved && saved.where && saved.where.sets && saved.where.sets[0].c;
  ok(cs && cs[0].k === 'b' && cs[0].v === chip && cs[1].k === 'r', 'a set with a kind of ground and a river is kept with the map', JSON.stringify(saved && saved.where));
  const card1 = await T(() => document.querySelector('#ecobody .eform').textContent);
  ok(/ตรงเงื่อนไข [\d,]+ ช่อง/.test(card1), 'the card counts the hexes inside', (card1.match(/ตรงเงื่อนไข[^ร]*/) || [''])[0]);
  await p.screenshot({ path: 'test/shots/117-where.png' });
  await T(() => { const t = MME.shell.cur.rt.test; t.ecoSet(t.eco()); }); await sl(300);
  const again = await T(id => MME.shell.cur.rt.test.eco().goods[id], id);
  ok(again && again.where && again.where.sets[0].c.length === 2, 'loading the save keeps the area', '');
  await T(id => { if (!document.querySelector('#ecobody .eform')) document.querySelector(`#ecobody .egood[data-g="${id}"]`).click(); }, id); await sl(300);
  await T(() => document.querySelector('#ecobody [data-a="whclear"]').click()); await settle();
  const gone = await T(id => MME.shell.cur.rt.test.eco().goods[id], id);
  ok(!gone, 'clearing the area leaves the good as it ships', JSON.stringify(gone));
  await T(() => document.querySelector('#ecobody [data-a="gnew"]').click()); await sl(400);
  await T(() => document.querySelector('#ecobody [data-a="whsnew"]').click()); await sl(300);
  await sel('whadd', 'nr', 0); await settle();
  const cu = await T(() => MME.shell.cur.rt.test.eco().custom.slice(-1)[0]);
  ok(cu && cu.where && cu.where.sets[0].c[0].k === 'nr', 'a good he adds keeps its area', JSON.stringify(cu && cu.where));
  ok(!errs.length, 'no page errors', errs.slice(0, 3).join(' | '));
  await browser.close();
  console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
