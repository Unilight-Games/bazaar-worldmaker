const open = require('./_open');
(async () => { const M = process.env.MAP || 'harsh', o = M === 'gres' ? {} : { testmap: M };
  const { browser, p } = await open(Object.assign({ w: 1400, h: 900 }, o)); await p.waitForTimeout(12000);
  console.log(M, JSON.stringify(await p.evaluate(l => MME.shell.cur.rt.test.detour(l), +(process.env.LIM || 30)))); await browser.close(); })();
