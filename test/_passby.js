const open = require('./_open');
(async () => {
  const M = process.env.MAP || 'harsh', o = M === 'gres' ? {} : M.startsWith('/') ? (process.env.TESTMAP = M, { testmap: 'harsh' }) : { testmap: M };
  const { browser, p, errs } = await open(Object.assign({ w: 1400, h: 900 }, o));
  await p.waitForTimeout(+(process.env.WAIT || 12000));
  const r = await p.evaluate(() => MME.shell.cur.rt.test.passBy());
  console.log(M, JSON.stringify(r));
  await browser.close();
})();
