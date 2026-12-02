// sample pictures of a detailed area on the system test map: a range that fades, a second set, and a set left out
const open = require('./_open');
(async () => {
  const { browser, p, errs } = await open({ w: 1600, h: 1000, testmap: process.env.KIND || true });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  const settle = async () => { await sl(1500); for (let k = 0; k < 40; k++) { const busy = await T(() => !!(MME.shell.cur.rt.test.econ() || {}).ms); if (busy) break; await sl(250); } await sl(3500); };
  await sl(5000);
  const id = process.env.GOOD || 'millet';
  const q = await T(() => { const t = MME.shell.cur.rt.test; return { p: [t.landQuant('p', 0.45), t.landQuant('p', 0.9)], h: t.landQuant('h', 0.5) }; });
  const r50 = v => Math.round(v / 50) * 50;
  const w = { sets: [
    { c: [{ k: 'p', lo: r50(q.p[0]), hi: r50(q.p[1]), f: 250 }, { k: 'h', lo: 0, hi: r50(q.h), f: 300 }] },
    { c: [{ k: 'r' }, { k: 'b', v: 'gshexv' }] },
    { ex: 1, c: [{ k: 'nr', v: 'M', n: 1 }] } ] };
  const s0 = await T(id => MME.shell.cur.rt.test.goodSum(id), id);
  await T(([id, w]) => { const t = MME.shell.cur.rt.test, d = t.eco(); d.goods[id] = { where: w }; t.ecoSet(d); }, [id, w]); await settle();
  console.log(id, 'before', s0.toFixed(1), 'after', (await T(id => MME.shell.cur.rt.test.goodSum(id), id)).toFixed(1));
  await p.click('#modes button[data-mode="econ"]'); await sl(300); await p.click('#ecoTab button[data-t="goods"]'); await sl(500);
  await T(id => document.querySelector(`#ecobody .egood[data-g="${id}"]`).click(), id); await sl(1500);
  await T(() => [...document.querySelectorAll('#ecobody h4')].find(h => /พื้นที่ที่เกิดได้/.test(h.textContent)).scrollIntoView()); await sl(600);
  await p.screenshot({ path: 'test/shots/118-a.png' });
  await T(() => document.querySelector('#ecobody [data-a="whsnew"]').scrollIntoView({ block: 'end' })); await sl(500);
  await p.screenshot({ path: 'test/shots/118-b.png' });
  console.log('errs', errs.length, errs.slice(0, 2).join(' | '));
  await browser.close();
})();
