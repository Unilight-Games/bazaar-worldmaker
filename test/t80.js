// v0.23.0: the timeline in a room. The owner asked (28 Nov 2026) that the map's owner alone moves the year and keeps the record:
// a friend sees the year and edits the map of it; the owner files a friend's edits with its own, so two people editing one year
// keep both; before the year moves the room sends what it holds; and a run through other years' maps on the owner's page
// neither throws away a friend's edit nor sends the years in between to the room.
const { chromium } = require('playwright');
const URL = 'http://localhost:8765/index.html';
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: { width: 1536, height: 820 } });
  // NET='{"delay":300,"jitter":300,"loss":0.05}' tries the room as a poor line would carry it (the tabs' room reads mme-net)
  if (process.env.NET) await ctx.addInitScript(n => { try { localStorage.setItem('mme-net', n); } catch (err) { /* no storage */ } }, process.env.NET);
  const A = await ctx.newPage(), B = await ctx.newPage(); const errs = []; let bad = 0;
  const ok = (name, v, extra) => { if (!v) bad++; console.log((v ? 'ok   ' : 'FAIL ') + name + (extra != null ? ' | ' + extra : '')); };
  for (const [n, p] of [['A', A], ['B', B]]) p.on('pageerror', e => errs.push(n + ' ' + e.message));
  const H = (p, f, a) => p.evaluate(f, a);
  const ready = p => p.waitForFunction(() => MME.shell.cur && MME.shell.cur.rt && MME.shell.cur.rt.state().editable && MME.shell.cur.rt.state().econ, null, { timeout: 120000 });
  const tl = p => H(p, () => MME.shell.cur.rt.test.tl());
  const idle = async (p, max = 120) => { for (let k = 0; k < max; k++) { await p.waitForTimeout(800); const r = await tl(p); if (!r.run && k > 1) return r; } return tl(p); };
  const stName = (p, id) => H(p, id => ((MME.shell.cur.rt.test.eco().states || []).find(s => s.id === id) || {}).name || null, id);
  const setName = (p, id, nm) => H(p, ([id, nm]) => { const t = MME.shell.cur.rt.test, d = t.eco(); const s = d.states.find(x => x.id === id); s.name = nm; t.ecoSet(d); }, [id, nm]);
  const waitFor = async (p, f, a, ms = 20000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await H(p, f, a)) return true; await p.waitForTimeout(300); } return false; };
  await A.goto(URL); await A.waitForSelector('.mapcard[data-id="gresland"]', { timeout: 60000 }); await A.click('.mapcard[data-id="gresland"] [data-act="open"]'); await ready(A); await A.waitForTimeout(2000);
  await H(A, () => { const t = MME.shell.cur.rt.test, d = t.eco(), g = t.grid(); let cells = ''; for (let i = 0; i < g.N; i++) { const c = i % g.COLS, r = (i / g.COLS) | 0; cells += r > g.ROWS * 0.1 && r < g.ROWS * 0.9 && c > g.COLS * 0.05 && c < g.COLS * 0.95 ? (c < g.COLS / 2 ? 'A' : 'B') : '.'; } d.cells = cells;
    d.states = [{ id: 'A', name: 'ตะวันตก', color: '#aa3333', sys: 'merc', gov: 'absmon', rel: {} }, { id: 'B', name: 'ตะวันออก', color: '#3355aa', sys: 'merc', gov: 'elective', rel: {} }]; t.ecoSet(d); });
  await A.waitForTimeout(5000);
  await H(A, () => document.querySelector('#tlbar [data-tl="on"]').click()); await A.waitForTimeout(2500);
  const y0 = (await tl(A)).from;
  // the room
  await A.click('#roomOpen'); await A.waitForTimeout(200); if (await A.isVisible('#roomNameIn')) { await A.fill('#roomNameIn', 'เจ้าของ'); await A.keyboard.press('Enter'); }
  await A.waitForSelector('#roomPanel:not([hidden])', { timeout: 20000 }); const code = (await A.textContent('#roomCode')).trim();
  await B.goto(URL); await B.waitForSelector('#joinBtn', { state: 'visible', timeout: 60000 }); await B.fill('#myName', 'บี'); await B.fill('#joinCode', code); await B.click('#joinBtn'); await ready(B); await B.waitForTimeout(3000);
  let rb = await tl(B);
  ok('a friend sees the timeline on, at the owner\'s year', rb.on && rb.cur === y0, JSON.stringify([rb.on, rb.cur]));
  ok('and the bar shows the year without buttons: the owner moves it', await H(B, () => !document.querySelector('#tlbar [data-tl="next"]') && /เจ้าของแผนที่เลื่อนปี/.test(document.getElementById('tlbar').innerText)));
  await H(B, y => MME.shell.cur.rt.test.tlGo(y), y0 + 5); await B.waitForTimeout(1500);
  ok('a friend\'s page cannot move the year', (await tl(B)).cur === y0 && (await tl(A)).cur === y0);
  // the owner moves on ten years: the friend follows
  await H(A, y => MME.shell.cur.rt.test.tlGo(y), y0 + 10); await idle(A);
  ok('the owner moves the year and the friend follows', await waitFor(B, y => MME.shell.cur.rt.test.tl().cur === y, y0 + 10), (await tl(B)).cur);
  // the friend renames a state in that year: the owner files it
  await setName(B, 'A', 'ตะวันตกของบี');
  ok('a friend\'s edit reaches the owner', await waitFor(A, () => (MME.shell.cur.rt.test.eco().states.find(s => s.id === 'A') || {}).name === 'ตะวันตกของบี'));
  ok('and the owner files it under that year', await waitFor(A, y => { const e = MME.shell.cur.rt.test.tlFold(y); return !!e && e.states.find(s => s.id === 'A').name === 'ตะวันตกของบี'; }, y0 + 10), JSON.stringify((await tl(A)).keys));
  // both edit the same year at the same moment: both kept
  await Promise.all([setName(A, 'B', 'ตะวันออกของเอ'), H(B, () => { const t = MME.shell.cur.rt.test, d = t.eco(); d.goods = { ...(d.goods || {}), wheat: { pct: 0.5 }, amber: { pct: 0.5 } }; t.ecoSet(d); })]);
  await waitFor(A, y => { const e = MME.shell.cur.rt.test.tlFold(y); return e.states.find(s => s.id === 'B').name === 'ตะวันออกของเอ' && Object.keys(e.goods || {}).length > 0; }, y0 + 10, 25000);
  const fold = await H(A, y => { const e = MME.shell.cur.rt.test.tlFold(y); return { b: e.states.find(s => s.id === 'B').name, g: Object.keys(e.goods || {}).length }; }, y0 + 10);
  ok('two people editing one year at once both stay in its record', fold.b === 'ตะวันออกของเอ' && fold.g > 0, JSON.stringify(fold));
  // back five years and on twenty: both pages see the year as it stood
  await H(A, y => MME.shell.cur.rt.test.tlGo(y), y0 + 5); await idle(A); await waitFor(B, y => MME.shell.cur.rt.test.tl().cur === y, y0 + 5); await B.waitForTimeout(2500);
  ok('five years earlier both pages show the old names', (await stName(A, 'A')) === 'ตะวันตก' && (await stName(B, 'A')) === 'ตะวันตก', [await stName(A, 'A'), await stName(B, 'A')].join(' / '));
  await H(A, y => MME.shell.cur.rt.test.tlGo(y), y0 + 20); await idle(A); await waitFor(B, y => MME.shell.cur.rt.test.tl().cur === y, y0 + 20); await B.waitForTimeout(2500);
  ok('ten years later both show the new ones', (await stName(A, 'A')) === 'ตะวันตกของบี' && (await stName(B, 'B')) === 'ตะวันออกของเอ', [await stName(A, 'A'), await stName(B, 'B')].join(' / '));
  // a friend's edit just before the year moves lands in the year it was made
  await setName(B, 'A', 'แก้ก่อนเปลี่ยนปี'); await B.waitForTimeout(80);
  await H(A, y => MME.shell.cur.rt.test.tlGo(y), y0 + 30); await idle(A);
  const at20 = await H(A, y => MME.shell.cur.rt.test.tlFold(y).states.find(s => s.id === 'A').name, y0 + 20);
  ok('an edit made just before the owner moves the year is filed in the year it was made', at20 === 'แก้ก่อนเปลี่ยนปี', at20);
  // the owner runs through other years' maps while the friend edits: the friend's edit survives, the years in between stay home
  await H(A, () => MME.shell.cur.rt.test.tlForget()); await H(A, y => MME.shell.cur.rt.test.tlGo(y), y0); await idle(A);
  await waitFor(B, y => MME.shell.cur.rt.test.tl().cur === y, y0); await B.waitForTimeout(2500);
  await H(A, () => MME.shell.cur.rt.test.tlForget());
  const go = H(A, y => MME.shell.cur.rt.test.tlGo(y), y0 + 25);
  await A.waitForTimeout(3500); const running = await tl(A);
  await setName(B, 'B', 'แก้ระหว่างเจ้าของคิด');
  await go; await idle(A); await A.waitForTimeout(4000);
  ok('the owner\'s run went through other years\' maps', running.run != null, JSON.stringify(running.run));
  ok('a friend\'s edit made during the owner\'s run is kept on both pages', (await stName(A, 'B')) === 'แก้ระหว่างเจ้าของคิด' && (await stName(B, 'B')) === 'แก้ระหว่างเจ้าของคิด', [await stName(A, 'B'), await stName(B, 'B')].join(' / '));
  ok('and filed under the year shown', await waitFor(A, y => MME.shell.cur.rt.test.tlFold(y).states.find(s => s.id === 'B').name === 'แก้ระหว่างเจ้าของคิด', y0 + 25));
  ok('the friend never saw the years in between: the name of the year shown on both', (await stName(B, 'A')) === (await stName(A, 'A')), [await stName(A, 'A'), await stName(B, 'A')].join(' / '));
  ok('no page errors', !errs.length, JSON.stringify(errs.slice(0, 3)));
  await browser.close();
  console.log(bad ? bad + ' FAILED' : 'ALL OK');
})();
