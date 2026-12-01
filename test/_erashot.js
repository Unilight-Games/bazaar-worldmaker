const open = require('./_open');
(async () => {
  const { browser, p } = await open({ w: 1700, h: 1100, testmap: 'harsh' });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  await sl(5000);
  await T(() => { const t = MME.shell.cur.rt.test, d = t.eco(); d.states[0].era = 'ind'; d.states[0].ern = 'coal'; d.eras = { v: { ind: { ind: 3.5 } }, n: { ind: 'ยุคไอน้ำ' } }; t.ecoSet(d); }); await sl(12000);
  await p.click('#modes button[data-mode="econ"]'); await sl(300); await p.click('#ecoTab button[data-t="states"]').catch(() => {}); await sl(1500);
  await T(() => { const f = document.querySelector('#ecobody details[data-fold="eras"]'); if (f) f.open = true; }); await sl(500); await T(() => { const q = document.querySelector('#ecobody [data-erasel]'); q.value = 'ind'; q.dispatchEvent(new Event('change', { bubbles: true })); }); await sl(800);
  const a = await p.$('#ecobody details[data-fold="eras"]'); await a.scrollIntoViewIfNeeded(); await a.screenshot({ path: 'test/shots/shot-eratable.png' });
  const b = await p.$('#ecobody [data-s="' + (await T(() => MME.shell.cur.rt.test.eco().states[0].id)) + '"] .ssec:has([data-f="sera"])'); await b.scrollIntoViewIfNeeded(); await b.screenshot({ path: 'test/shots/shot-era.png' });
  await browser.close();
})();
