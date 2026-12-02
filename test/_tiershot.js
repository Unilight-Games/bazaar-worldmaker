const open = require('./_open');
(async () => {
  const { browser, p } = await open({ w: 1700, h: 1300, testmap: true });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  await sl(12000);
  const id = await T(() => MME.shell.cur.rt.test.lawRows().sort((a, b) => b.people - a.people)[0].id);
  await T(id => MME.shell.cur.rt.test.pickTown(id), id); await sl(2500);
  const box = await T(() => { const b = document.querySelector('#tradebody .statpanel'); if (!b) return null; b.id = 'stx'; b.querySelectorAll('details').forEach(d => d.open = false); return true; });
  if (box) { const e = await p.$('#stx'); await e.scrollIntoViewIfNeeded(); await sl(300); await e.screenshot({ path: 'test/shots/shot-tiers.png' }); }
  await p.click('#modes button[data-mode="econ"]'); await sl(300); await p.click('#ecoTab button[data-t="gdp"]').catch(() => {}); await sl(1500);
  const pr = await T(() => { const c = [...document.querySelectorAll('#ecobody .chip0.pros')]; return c.map(x => x.textContent).slice(0, 12).join(' | '); });
  console.log('pros chips:', pr);
  await T(() => { const c = document.querySelector('#ecobody .chip0.pros'); const d = c && (c.closest('details') || c.parentElement.parentElement); if (d) { d.id = 'prx'; if (d.tagName === 'DETAILS') d.open = true; } });
  const e2 = await p.$('#prx'); if (e2) { await e2.scrollIntoViewIfNeeded(); await sl(300); await e2.screenshot({ path: 'test/shots/shot-pros.png' }); }
  await p.click('#ecoTab button[data-t="states"]').catch(() => {}); await sl(1500);
  await T(() => { const b = document.querySelector('#ecobody .statpanel'); if (b) { b.id = 'stx2'; const d = b.closest('details'); if (d) d.open = true; } });
  const e3 = await p.$('#stx2'); if (e3) { await e3.scrollIntoViewIfNeeded(); await sl(300); await e3.screenshot({ path: 'test/shots/shot-tiers.png' }); } else console.log('no statpanel');
  await browser.close();
})();
