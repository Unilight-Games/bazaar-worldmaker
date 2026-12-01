const open = require('./_open');
(async () => { const { browser, p } = await open({ w: 1400, h: 900, testmap: true }); const T = (f, a) => p.evaluate(f, a); await p.waitForTimeout(12000);
  const B = await T(() => MME.shell.cur.rt.test.buy()); for (const x of B.filter(x => x.lack.length)) console.log(JSON.stringify({ n: x.name, have: +x.have.toFixed(2), spent: +x.spent.toFixed(2), lack: x.lack, foodBroke: x.foodBroke, by: x.by }).slice(0, 400));
  const g = await T(() => MME.shell.cur.rt.test.mkCat('grain')); for (const r of g.filter(r => /นาเรธ/.test(r.name))) console.log(JSON.stringify(r));
  await browser.close(); })();
