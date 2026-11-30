// v0.30.0 picture: each people of a town by its ages, on the system test map with its own five peoples
const open = require('./_open');
(async () => {
  const { browser, p, errs } = await open({ w: 1536, h: 1300, testmap: true });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  const tl = () => T(() => MME.shell.cur.rt.test.tl()), idle = async () => { for (let k = 0; k < 600; k++) { await sl(800); const r = await tl(); if (!r.run && k > 1) return r; } };
  await sl(6000); await T(() => { const b = document.querySelector('#tlbar [data-tl="on"]'); if (b) b.click(); }); await sl(2500);
  const y0 = (await tl()).from; await T(y => MME.shell.cur.rt.test.tlGo(y), y0 + 30); await idle();
  const id = await T(() => { const t = MME.shell.cur.rt.test; return t.cityAll().map(c => c.id).sort((a, b) => Object.keys(t.kin(b)).length - Object.keys(t.kin(a)).length)[0]; });
  await T(id => MME.shell.cur.rt.test.pickCity(id), id); await sl(2000);
  await T(() => { let e = document.getElementById('cfDyn'); while (e && e !== document.body) { const cs = getComputedStyle(e); if (/auto|scroll|hidden/.test(cs.overflowY)) { e.style.maxHeight = 'none'; e.style.height = 'auto'; e.style.overflow = 'visible'; } e = e.parentElement; } }); await sl(600);
  const el = await p.$('#cfDyn .popkin'); if (el) await el.screenshot({ path: '/tmp/w30-ages.png' });
  console.log(await T(() => (document.querySelector('#cfDyn .popkin') || {}).textContent), JSON.stringify(await T(() => MME.shell.cur.rt.test.dynHist().slice(-1))), 'errors', errs.length, errs.slice(0, 2).join(' | '));
  await browser.close();
})().catch(e => { console.error('FAILED', e.message.slice(0, 600)); process.exit(1); });
