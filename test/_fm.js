const open = require('./_open');
(async () => { const { browser, p } = await open({ w: 1400, h: 900, testmap: 'harsh' }); await p.waitForTimeout(9000);
  const r = await p.evaluate(() => MME.shell.cur.rt.test.fuelMuls()); console.log(r[0][5]); for (const x of r.slice(0, 44)) if (x[1] !== 1) console.log(JSON.stringify(x.slice(0, 5))); console.log('ones', r.filter(x => x[1] === 1).length, 'of', r.length);
  await browser.close(); })();
