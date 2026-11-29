// v0.25.1: resting the pointer on a state's ground brings up the state's figures (the owner, 29 Nov 2026)
const open = require('./_open');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m, x === undefined ? '' : x); if (!c) fails++; };
(async () => {
  const { browser, p, errs } = await open({ w: 1600, h: 1000 });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  const settle = async () => { await sl(1500); for (let k = 0; k < 40; k++) { const busy = await T(() => !!(MME.shell.cur.rt.test.econ() || {}).ms); if (busy) break; await sl(250); } await sl(3500); };
  await T(() => { const t = MME.shell.cur.rt.test, d = t.eco(), g = t.grid(); let cells = '';
    for (let i = 0; i < g.N; i++) { const c = i % g.COLS, r = (i / g.COLS) | 0; cells += r > g.ROWS * 0.05 && r < g.ROWS * 0.95 && c > g.COLS * 0.03 && c < g.COLS * 0.97 ? (c < g.COLS / 2 ? 'A' : 'B') : '.'; }
    d.cells = cells; d.states = [{ id: 'A', name: 'ตะวันตก', color: '#aa3333', sys: 'merc', gov: 'theocracy', rel: {} }, { id: 'B', name: 'ตะวันออก', color: '#3355aa', sys: 'merc', gov: 'absmon', rel: {} }]; t.ecoSet(d); }); await settle();
  // a spot on the eastern state's ground, away from any community, feature or zone
  const pt = await T(() => { const t = MME.shell.cur.rt.test, g = t.grid(), cs = t.cityAll(); for (let r = Math.round(g.ROWS * 0.5); r < g.ROWS * 0.9; r++) for (let c = Math.round(g.COLS * 0.6); c < g.COLS * 0.9; c++) { const i = r * g.COLS + c, [x, y] = t.hexC(i); if (cs.some(q => Math.hypot(q.x - x, q.y - y) < 60)) continue; const s = t.toScreen ? t.toScreen(x, y) : null; if (s) return { i, x: s[0], y: s[1] }; } return null; });
  ok(!!pt, 'found a bare spot on the eastern state', JSON.stringify(pt));
  if (pt) {
    await p.mouse.move(pt.x, pt.y); await sl(100); await p.mouse.move(pt.x + 2, pt.y + 1); await sl(1600);
    const txt = await T(() => { const e = document.querySelector('.peek'); return e && !e.hidden ? e.innerText : ''; });
    ok(/ตะวันออก/.test(txt) && /ความชอบธรรม/.test(txt) && /ความไม่สงบ/.test(txt), 'resting the pointer there brings up the state\'s figures', txt.replace(/\n/g, ' | ').slice(0, 300));
    await p.click('#modes button[data-mode="terrain"]').catch(() => {}); await sl(300);
    await p.mouse.move(pt.x + 6, pt.y + 4); await sl(100); await p.mouse.move(pt.x + 8, pt.y + 5); await sl(1600);
    ok(await T(() => { const e = document.querySelector('.peek'); return !e || e.hidden || !/ตะวันออก/.test(e.innerText); }), 'while painting the ground it stays away');
  }
  ok(!errs.length, 'no errors', errs.join(' | '));
  await browser.close(); console.log(fails ? fails + ' FAILED' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
