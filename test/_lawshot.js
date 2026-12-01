const open = require('./_open');
(async () => {
  const { browser, p } = await open({ w: 1700, h: 1300, testmap: true });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  await sl(12000);
  const S = await T(() => MME.shell.cur.rt.test.eco().states.map(s => s.id)), A = S[0];
  await T(A => { const t = MME.shell.cur.rt.test, d = t.eco(); const s = d.states.find(s => s.id === A); s.law = { hours: 'long', kids: 'fac', pris: 'works', safe: 'doc' }; s.era = 'ind'; const id = t.lawRows().filter(r => r.st === A).sort((a, b) => b.people - a.people)[0].id; d.lawc = { [id]: { ten: 'serf' } }; t.ecoSet(d); }, A); await sl(9000);
  await p.click('#modes button[data-mode="econ"]'); await sl(300); await p.click('#ecoTab button[data-t="states"]').catch(() => {}); await sl(1500);
  const sec = await p.$('[data-s="' + A + '"] .lawsec'); if (sec) { await sec.scrollIntoViewIfNeeded(); await sl(400); await sec.screenshot({ path: 'test/shots/shot-law-state.png' }); } else console.log('no law section');
  const id2 = await T(A => { const t = MME.shell.cur.rt.test, R = t.lawRows().filter(r => r.st === A); return R.sort((a, b) => b.people - a.people)[0].id; }, A);
  await T(id => MME.shell.cur.rt.test.pickTown(id), id2); await sl(2500);
  await T(() => { const d = document.querySelector('#tradebody details.lawfold'); if (d) { d.open = true; d.id = 'lawfoldx'; } }); await sl(400);
  const f = await p.$('#lawfoldx'); if (f) { await f.scrollIntoViewIfNeeded(); await sl(300); await f.screenshot({ path: 'test/shots/shot-law-town.png' }); } else console.log('no town fold');
  await browser.close();
})();
