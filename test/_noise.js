const open = require('./_open');
(async () => {
  const { browser, p } = await open({ w: 1400, h: 900, testmap: 'harsh' });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  const settle = async () => { await sl(1500); for (let k = 0; k < 40; k++) { const busy = await T(() => !!(MME.shell.cur.rt.test.econ() || {}).ms); if (busy) break; await sl(250); } await sl(3500); };
  await sl(5000);
  for (let i = 0; i < 4; i++) { await T(() => MME.shell.cur.rt.test.hookOff([])); await settle(); console.log(JSON.stringify(await T(() => MME.shell.cur.rt.test.sig()))); }
  await T(() => MME.shell.cur.rt.test.hookOff(['fuelMul'])); await settle(); console.log('fuelMul off', JSON.stringify(await T(() => MME.shell.cur.rt.test.sig())));
  console.log(JSON.stringify(await T(() => MME.shell.cur.rt.test.warmth ? MME.shell.cur.rt.test.warmth().slice(0, 5) : null)));
  await browser.close();
})();
