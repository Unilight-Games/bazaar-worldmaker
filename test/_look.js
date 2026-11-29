const open = require('./_open');
(async () => { const { browser, p, errs } = await open({ w: 1600, h: 1000 });
  await p.evaluate(() => { const t = MME.shell.cur.rt.test, d = t.eco(); d.cul = [{ id: 'c1', name: 'ชาวทดสอบ', col: '#777777', tr: ['teahouse', 'fishfolk'], ban: ['pork', 'alcohol'] }]; d.culc = { c1: [...Array(t.grid().N).keys()] }; t.ecoSet(d); });
  await p.waitForTimeout(3000); await p.click('#modes button[data-mode="econ"]'); await p.waitForTimeout(300); await p.click('#ecoTab button[data-t="cul"]'); await p.waitForTimeout(800);
  await p.evaluate(() => { const d = document.querySelector('#ecobody details[data-bid="c1"]'); d.open = true; d.querySelector('.fban').scrollIntoView({ block: 'center' }); }); await p.waitForTimeout(500);
  await p.screenshot({ path: '/tmp/shots/foodrule.png', clip: { x: 1180, y: 60, width: 420, height: 940 } });
  console.log(JSON.stringify(errs)); await browser.close(); })();
