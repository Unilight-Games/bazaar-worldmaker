// v0.29.0 picture: the peoples of one town year by year
const open = require('./_open');
(async () => {
  const { browser, p, errs } = await open({ w: 1536, h: 1300, testmap: true });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  const tl = () => T(() => MME.shell.cur.rt.test.tl()), idle = async () => { for (let k = 0; k < 600; k++) { await sl(800); const r = await tl(); if (!r.run && k > 1) return r; } };
  await T(() => { const t = MME.shell.cur.rt.test, d = t.eco(), g = t.grid(), m = {}; for (let i = 0; i < g.N; i++) m[i] = 'k1,k2,k3';
    d.kin = [{ id: 'k1', name: 'มนุษย์เกรส', col: '#c08a3e', cope: ['hearth'], rel: { k3: -1 } }, { id: 'k2', name: 'คนแคระ', col: '#7f8fb0', cope: ['burrow'] }, { id: 'k3', name: 'ชาวขนหนา', col: '#5f9f5a', cope: ['fur'] }];
    d.kinc = {}; d.kinm = m; t.ecoSet(d); }); await sl(9000);
  await T(() => { const b = document.querySelector('#tlbar [data-tl="on"]'); if (b) b.click(); }); await sl(2500);
  const y0 = (await tl()).from; await T(y => MME.shell.cur.rt.test.tlGo(y), y0 + 40); await idle();
  const id = await T(() => { const t = MME.shell.cur.rt.test; return t.cityAll().sort((a, b) => (b.people || 0) - (a.people || 0))[3].id; });
  await T(id => MME.shell.cur.rt.test.pickCity(id), id); await sl(2000);
  await T(() => { const e = document.querySelector('#cfMove svg.kinhist'); if (e) e.scrollIntoView({ block: 'center' }); }); await sl(800);
  const r = await T(() => { const e = document.getElementById('cfMove'); const b = e.getBoundingClientRect(); return [b.x, b.y, b.width, b.height]; });
  await p.screenshot({ path: '/tmp/w29-8-kinhist.png' });
  await T(() => { let e = document.getElementById('cfMove'); while (e && e !== document.body) { const cs = getComputedStyle(e); if (/auto|scroll|hidden/.test(cs.overflowY)) { e.style.maxHeight = 'none'; e.style.height = 'auto'; e.style.overflow = 'visible'; } e = e.parentElement; } }); await sl(500);
  await (await p.$('#cfMove')).screenshot({ path: '/tmp/w29-8c-kinhist.png' });
  await p.screenshot({ path: '/tmp/w29-8b-kinhist.png', clip: { x: Math.max(0, r[0] - 8), y: Math.max(0, r[1] - 8), width: Math.min(900, r[2] + 16), height: Math.min(700, r[3] + 16) } });
  console.log(await T(() => (document.querySelector('.kinhistbox') || {}).textContent), await T(() => JSON.stringify(MME.shell.cur.rt.test.kinWhy ? MME.shell.cur.rt.test.kinWhy() : null)));
  console.log('box', r, 'errors', errs.length, errs.slice(0, 2).join(' | ')); await browser.close();
})().catch(e => { console.error('FAILED', e.message.slice(0, 600)); process.exit(1); });
