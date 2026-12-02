// sample picture: a town with canals and on islands, on the system test map
const open = require('./_open');
(async () => {
  const { browser, p, errs } = await open({ w: 1600, h: 1000, testmap: process.env.KIND || true });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  await sl(5000);
  const id = await T(() => { const t = MME.shell.cur.rt.test; return t.cities().map(c => [c.id, t.townWater(c.id).flows]).sort((a, b) => b[1] - a[1])[0][0]; });
  await T(id => { const t = MME.shell.cur.rt.test, d = t.eco(); d.tr = d.tr || {}; d.tr[id] = [...new Set([...(d.tr[id] || []), 'canal', 'island'])]; t.ecoSet(d); }, id); await sl(9000);
  console.log(JSON.stringify((await T(id => MME.shell.cur.rt.test.townWater(id), id)).parts.filter(x => /คลอง|ยุง|น้ำจืด/.test(x[0]))));
  await p.click('#modes button[data-mode="city"]'); await sl(500);
  const pt = await T(id => { const t = MME.shell.cur.rt.test, c = t.cities().find(c => c.id === id), xy = t.hexCenter(c.h); return t.toScreen(xy[0], xy[1]); }, id);
  await p.mouse.click(pt[0], pt[1]); await sl(1200);
  await T(() => { const e = document.getElementById('cfTraits'); if (e) e.scrollIntoView({ block: 'center' }); }); await sl(500);
  await p.screenshot({ path: 'test/shots/120-town.png' });
  console.log('errs', errs.length);
  await browser.close();
})();
