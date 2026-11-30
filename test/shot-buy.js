// v0.32.0 picture: a community's purse on its card, on the system test map
const open = require('./_open');
(async () => {
  const { browser, p, errs } = await open({ w: 1536, h: 1300, testmap: true });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  await sl(7000);
  const B = await T(() => MME.shell.cur.rt.test.buy()), x = B.filter(b => b.lack.length).sort((a, b) => b.people - a.people)[0] || B[0];
  await T(id => MME.shell.cur.rt.test.pickCity(id), x.id); await sl(2000);
  await T(() => { let e = document.getElementById('cfBuy'); while (e && e !== document.body) { const cs = getComputedStyle(e); if (/auto|scroll|hidden/.test(cs.overflowY)) { e.style.maxHeight = 'none'; e.style.height = 'auto'; e.style.overflow = 'visible'; } e = e.parentElement; } }); await sl(500);
  const el = await p.$('#cfBuy'); if (el) await el.screenshot({ path: '/tmp/w32-buy.png' });
  console.log(x.name, await T(() => (document.getElementById('cfBuy') || {}).textContent), 'errors', errs.length); await browser.close();
})().catch(e => { console.error('FAILED', e.message.slice(0, 600)); process.exit(1); });
