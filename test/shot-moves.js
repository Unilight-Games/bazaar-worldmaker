// v0.31.2 picture: the movement of people on the system test map, whole map
const open = require('./_open');
(async () => {
  const { browser, p, errs } = await open({ w: 1536, h: 860, testmap: true });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  await sl(6000); await p.mouse.move(5, 400);
  await p.click('#mapModes [data-mmopen]'); await sl(300); await p.click('#mapModes [data-mm="move"]'); await sl(2500);
  await p.screenshot({ path: process.env.OUT || '/tmp/w312-moves.png' });
  console.log(JSON.stringify(await T(() => MME.shell.cur.rt.test.moveDiag().dist)), 'errors', errs.length); await browser.close();
})().catch(e => { console.error('FAILED', e.message.slice(0, 600)); process.exit(1); });
