const open = require('./_open');
(async () => {
  const o = process.env.MAP === 'gres' ? {} : process.env.MAP === 'rand' ? { random: true, size: 'm', seed: +(process.env.SEED || 77), land: 55, km: 40, climate: process.env.CLIM || 'temperate' } : { testmap: process.env.MAP || 'harsh' };
  const { browser, p, errs } = await open(Object.assign({ w: 1400, h: 900 }, o));
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  await sl(9000);
  console.log(process.env.MAP || 'harsh', JSON.stringify(await T(() => MME.shell.cur.rt.test.normals())));
  if (process.env.DETAIL) for (const r of await T(c => MME.shell.cur.rt.test.mkCat(c), process.env.DETAIL)) console.log(JSON.stringify(r));
  await browser.close();
})();
