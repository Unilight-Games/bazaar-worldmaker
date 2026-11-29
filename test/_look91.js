const open = require('./_open');
(async () => {
  const { browser, p, errs } = await open({ w: 1600, h: 1000 });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  await T(() => { const t = MME.shell.cur.rt.test, d = t.eco(), g = t.grid(); let cells = ''; const w = [], e = [];
    for (let i = 0; i < g.N; i++) { const c = i % g.COLS, r = (i / g.COLS) | 0; cells += r > g.ROWS * 0.05 && r < g.ROWS * 0.95 && c > g.COLS * 0.03 && c < g.COLS * 0.97 ? (c < g.COLS / 2 ? 'A' : 'B') : '.'; (c < g.COLS / 2 ? w : e).push(i); }
    d.cells = cells; d.states = [{ id: 'A', name: 'ตะวันตก', color: '#aa3333', sys: 'merc', gov: 'absmon', rel: {} }, { id: 'B', name: 'ตะวันออก', color: '#3355aa', sys: 'merc', gov: 'absmon', rel: {} }];
    d.kin = [{ id: 'kbig', name: 'ร่างใหญ่', col: '#aa7733', size: 2.5, life: 1.5, birth: 0.6, work: { mine: 2, smith: 1 }, rel: { ksml: -1 }, nomix: ['ksml'] }, { id: 'ksml', name: 'ตัวเล็ก', col: '#33aa77', size: 0.6, birth: 1.4, breed: 1.5, work: { farm: 1 }, dom: 2 }];
    d.kinc = { kbig: w, ksml: e }; t.ecoSet(d); }); await sl(9000);
  await p.click('#modes button[data-mode="econ"]'); await sl(300); await p.click('#ecoTab button[data-t="kin"]'); await sl(800);
  await T(() => { const d = document.querySelector('#ecobody details[data-kid="kbig"]'); d.open = true; d.scrollIntoView(); }); await sl(500);
  const el = await p.$('#ecocard'); await el.screenshot({ path: 'test/shots/look91-tab.png' });
  const ids = await T(() => MME.shell.cur.rt.test.dynAll().map(x => x.id)); const seam = await T(ids => ids.find(id => { const m = MME.shell.cur.rt.test.kin(id); return m.kbig > 0 && m.ksml > 0; }) || ids[0], ids);
  await T(id => { const d = MME.shell.cur.rt.test.eco(); d.edu = { [id]: ['temple', 'guild'] }; MME.shell.cur.rt.test.ecoSet(d); }, seam); await sl(6000);
  await T(id => MME.shell.cur.rt.test.pickCity(id), seam); await sl(1500);
  await T(() => document.getElementById('cfKin').scrollIntoView()); await sl(400);
  const f = await p.$('#cityForm') || await p.$('#cfKin'); 
  const box = await T(() => { const b = document.getElementById('cfKin').closest('.card,.float,section,form') || document.getElementById('cfKin').parentElement; b.id = b.id || 'cfHost'; return '#' + b.id; });
  await (await p.$(box)).screenshot({ path: 'test/shots/look91-form.png' });
  console.log(errs.join('|') || 'no errors', box);
  await browser.close();
})();
