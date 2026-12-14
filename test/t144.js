// v0.52.0: the patch notes (src/patches.js). The notes run newest first from the version the page carries, each with a title,
// notes of three kinds and no characters the English tool cuts at. The button on the menu, the version tag, the foot of the
// map's side panel and the shortcut card open them; the window searches, folds, closes with Esc and on its backdrop, and keeps
// the map's keys to itself while open. A browser that used the page before the notes sees v0.52.0 as unread (a dot on the
// buttons), a first visit sees nothing unread, and opening the notes clears the mark. A link ending with #patches opens them.
// The English page shows them in English. On the system test map for the map part.
const open = require('./_open');
const BASE = process.env.BASEURL || 'http://localhost:8765/';
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m, x === undefined ? '' : x); if (!c) fails++; };
(async () => {
  const { browser, ctx, p, errs } = await open({ testmap: true, w: 1536, h: 900 });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  const shut = () => T(() => MME.patchesClose && MME.patchesClose());
  const shown = () => T(() => { const v = document.querySelector('.patchveil'); return !!v && !v.hidden; });
  // ---- the notes themselves ----
  const D = await T(() => ({ ver: MME.VERSION, P: MME.PATCHES }));
  const cmp = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d; } return 0; };
  ok(D.P.length > 80 && D.P[0].v === D.ver, 'the newest note is the version the page carries', `${D.P.length} releases, newest v${D.P[0].v}, page v${D.ver}`);
  ok(D.P.every((q, i) => /^\d+\.\d+\.\d+$/.test(q.v) && (!i || cmp(D.P[i - 1].v, q.v) > 0)), 'versions run strictly newest first');
  ok(D.P.every(q => q.t && q.n.length && q.n.every(([k, s]) => 'ncf'.includes(k) && k.length === 1 && s.length > 4 && !/["`=<>{}]/.test(s + q.t))), 'every release has a title and notes of the three kinds, clear of the cut characters');
  ok(D.P.some(q => q.v === '0.51.0') && D.P.some(q => q.v === '0.19.0') && D.P[D.P.length - 1].v === '0.1.1', 'the notes reach back to v0.1.1');
  // ---- on the map: the foot of the side panel and the shortcut card ----
  ok(await T(() => !!document.querySelector('#vfoot [data-patches]') && /Bazaar Worldmaker v0\.\d+/.test(document.getElementById('vfoot').textContent)), 'the foot of the side panel carries the version as a link');
  await T(() => document.querySelector('#vfoot [data-patches]').scrollIntoView()); await p.click('#vfoot [data-patches]'); await sl(300);
  const over = await T(() => { const r = document.querySelector('.patchsheet').getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + 30); return !!e && !!e.closest('.patchsheet'); });
  ok(await shown() && over, 'it opens the notes over the map');
  const first = await T(() => { const d = document.querySelectorAll('#patchBody details.pv'); return { n: d.length, v0: d[0].dataset.v, open0: d[0].open, notes: d[0].querySelectorAll('li').length, kinds: [...d[0].querySelectorAll('.pk')].map(e => e.className) }; });
  ok(first.n === D.P.length && first.v0 === D.ver && first.open0 && first.notes === D.P[0].n.length, 'every release is listed, the newest open', JSON.stringify(first).slice(0, 160));
  // the map's keys wait while the window is open: L would step the map view
  const view0 = await T(() => MME.shell.cur.rt.test.mm().now);
  await p.keyboard.press('KeyL'); await sl(200);
  const view1 = await T(() => MME.shell.cur.rt.test.mm().now);
  ok(view0 === view1 && await shown(), 'the map keys wait while the notes are open', `${view0} / ${view1}`);
  await p.keyboard.press('Escape'); await sl(200);
  ok(!(await shown()), 'Esc closes the notes');
  await T(() => { const t = document.activeElement; if (t && t.blur) t.blur(); }); await p.keyboard.press('KeyL'); await sl(250);
  const view2 = await T(() => MME.shell.cur.rt.test.mm().now);
  ok(view2 !== view1, 'and with the notes closed the same key steps the map view', `${JSON.stringify(view1)} then ${JSON.stringify(view2)}`);
  await p.keyboard.press('Shift+KeyL'); await sl(250);
  await T(() => { const b = document.querySelector('.mapopt [data-hud="keys"]'); if (b) b.click(); }); await sl(300);
  const kl = await T(() => !!document.querySelector('[data-patches]') && [...document.querySelectorAll('[data-patches]')].some(b => /บันทึกแพทช์|Patch notes/.test(b.textContent) && b.offsetParent));
  ok(kl, 'the shortcut card has a patch notes link');
  if (kl) { await T(() => [...document.querySelectorAll('[data-patches]')].find(b => /บันทึกแพทช์|Patch notes/.test(b.textContent) && b.offsetParent).click()); await sl(300); ok(await shown(), 'and it opens the notes'); await shut(); }
  // ---- search, fold, backdrop ----
  await T(() => MME.patchesOpen()); await sl(200);
  await p.fill('#patchFind', 'คลอง'); await sl(200);
  const s1 = await T(() => { const vis = [...document.querySelectorAll('#patchBody details.pv')].filter(d => !d.hidden); return { v: vis.map(d => d.dataset.v), lis: vis.reduce((a, d) => a + [...d.querySelectorAll('li')].filter(l => !l.hidden).length, 0), allHit: vis.every(d => [...d.querySelectorAll('li')].filter(l => !l.hidden).every(l => l.textContent.includes('คลอง') || d.querySelector('summary').textContent.includes('คลอง'))), sub: document.getElementById('patchSub').textContent }; });
  ok(s1.v.includes('0.46.2') && s1.v.includes('0.39.0') && s1.v.length < D.P.length / 3 && s1.allHit, 'a word finds the releases that mention it, and only the notes that hold it', `${s1.v.join(' ')} | ${s1.sub}`);
  ok(new RegExp(String(s1.lis)).test(s1.sub), 'the line under the title counts what was found', s1.sub);
  await p.fill('#patchFind', '0.31'); await sl(200);
  const s2 = await T(() => [...document.querySelectorAll('#patchBody details.pv')].filter(d => !d.hidden).map(d => d.dataset.v));
  ok(s2.length === 5 && s2.every(v => v.startsWith('0.31')), 'a version number finds its releases', s2.join(' '));
  await p.fill('#patchFind', 'zzqqxx'); await sl(200);
  ok(await T(() => [...document.querySelectorAll('#patchBody details.pv')].every(d => d.hidden) && /ไม่พบ|Nothing/.test(document.getElementById('patchSub').textContent)), 'a word in no note says so');
  await p.fill('#patchFind', ''); await sl(200);
  ok(await T(() => [...document.querySelectorAll('#patchBody details.pv')].every(d => !d.hidden) && document.querySelectorAll('#patchBody li:not([hidden])').length === MME.PATCHES.reduce((a, q) => a + q.n.length, 0)), 'clearing the box brings every release back');
  await p.click('#patchFold'); await sl(150);
  const f1 = await T(() => ({ all: [...document.querySelectorAll('#patchBody details.pv')].every(d => d.open), label: document.getElementById('patchFold').textContent }));
  await p.click('#patchFold'); await sl(150);
  const f2 = await T(() => [...document.querySelectorAll('#patchBody details.pv')].every(d => !d.open));
  ok(f1.all && f2, 'the fold button opens every release, then folds them all', f1.label);
  await p.mouse.click(8, 450); await sl(200);
  ok(!(await shown()), 'a click on the backdrop closes the notes');
  await T(() => MME.patchesOpen('0.40.0')); await sl(300);
  ok(await T(() => { const d = document.querySelector('#patchBody details.pv[data-v="0.40.0"]'), b = document.getElementById('patchBody').getBoundingClientRect(), r = d.getBoundingClientRect(); return d.open && r.top >= b.top - 2 && r.top < b.top + 60; }), 'opening at a version scrolls to it, open');
  await shut();
  ok(errs.length === 0, 'no page errors on the map', errs.join(' | '));
  // ---- unread: a browser that used the page before the notes, and a first visit ----
  const pg = await ctx.newPage(); const e2 = []; pg.on('pageerror', e => e2.push(e.message));
  await pg.goto(BASE + 'index.html'); await pg.waitForSelector('#patchBtn', { timeout: 60000 });
  await pg.evaluate(() => { localStorage.removeItem('mme.patchSeen'); localStorage.setItem('mme-ui', 'm'); });
  await pg.reload(); await pg.waitForSelector('#patchBtn', { timeout: 60000 }); await pg.waitForTimeout(500);
  const u1 = await pg.evaluate(() => ({ fresh: document.documentElement.classList.contains('pfresh'), seen: localStorage.getItem('mme.patchSeen'), dot: getComputedStyle(document.getElementById('patchBtn'), '::after').content, vtag: document.getElementById('vtag').hasAttribute('data-patches') }));
  ok(u1.fresh && u1.seen === '0.51.0' && u1.dot !== 'none', 'a browser that used the page before sees the notes as unread, with a dot', JSON.stringify(u1));
  await pg.click('#patchBtn'); await pg.waitForTimeout(300);
  const u2 = await pg.evaluate(() => ({ open: !document.querySelector('.patchveil').hidden, unread: [...document.querySelectorAll('#patchBody details.pv')].filter(d => d.querySelector('.punread')).map(d => d.dataset.v), opened: [...document.querySelectorAll('#patchBody details.pv')].filter(d => d.open).map(d => d.dataset.v) }));
  ok(u2.open && u2.unread.join() === D.ver && u2.opened.includes(D.ver), 'the menu button opens them with the new release marked unread', JSON.stringify(u2));
  const u3 = await pg.evaluate(() => ({ fresh: document.documentElement.classList.contains('pfresh'), seen: localStorage.getItem('mme.patchSeen') }));
  ok(!u3.fresh && u3.seen === D.ver, 'opening them clears the mark', JSON.stringify(u3));
  await pg.evaluate(() => MME.patchesClose()); await pg.click('#vtag'); await pg.waitForTimeout(250);
  ok(await pg.evaluate(() => !document.querySelector('.patchveil').hidden && document.activeElement && document.activeElement.id === 'patchBody'), 'the version tag opens them too, with the notes focused');
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(150);
  ok(await pg.evaluate(() => document.activeElement && document.activeElement.id === 'vtag'), 'closing gives the focus back to what opened them');
  await pg.evaluate(() => localStorage.clear()); await pg.reload(); await pg.waitForSelector('#patchBtn', { timeout: 60000 }); await pg.waitForTimeout(400);
  ok(await pg.evaluate(() => !document.documentElement.classList.contains('pfresh') && localStorage.getItem('mme.patchSeen') === MME.VERSION), 'a first visit has nothing unread');
  await pg.evaluate(() => localStorage.setItem('mme.patchSeen', '0.49.0')); await pg.reload(); await pg.waitForSelector('#patchBtn', { timeout: 60000 }); await pg.waitForTimeout(400);
  await pg.click('#patchBtn'); await pg.waitForTimeout(250);
  const u4 = await pg.evaluate(() => [...document.querySelectorAll('#patchBody details.pv')].filter(d => d.querySelector('.punread')).map(d => d.dataset.v));
  ok(u4.length === 3 && u4.includes('0.50.0') && !u4.includes('0.49.0'), 'every release after the last one read is unread', u4.join(' '));
  await pg.goto(BASE + 'index.html#patches'); await pg.waitForSelector('#patchBtn', { timeout: 60000 }); await pg.waitForTimeout(1200);
  ok(await pg.evaluate(() => { const v = document.querySelector('.patchveil'); return !!v && !v.hidden; }), 'a link ending with #patches opens the page with the notes up');
  ok(e2.length === 0, 'no page errors on the menu', e2.join(' | '));
  // ---- the English page ----
  const pe = await ctx.newPage(); const e3 = []; pe.on('pageerror', e => e3.push(e.message));
  await pe.goto(BASE + 'en.html'); await pe.waitForSelector('#patchBtn', { timeout: 60000 }); await pe.waitForTimeout(400);
  await pe.click('#patchBtn'); await pe.waitForTimeout(300);
  await pe.evaluate(() => { for (const d of document.querySelectorAll('#patchBody details.pv')) d.open = true; });
  const en = await pe.evaluate(() => { const t = document.querySelector('.patchsheet').innerText; return { thai: (t.match(/[฀-๿]+/g) || []).slice(0, 5), btn: document.getElementById('patchBtn').textContent, kinds: [...new Set([...document.querySelectorAll('.pk')].map(e => e.textContent))].join(','), sub: document.getElementById('patchSub').textContent }; });
  ok(!en.thai.length && en.btn === 'Patch notes' && en.kinds === 'New,Changed,Fixed', 'the English page shows the notes in English', JSON.stringify(en));
  ok(e3.length === 0, 'no page errors on the English page', e3.join(' | '));
  await browser.close();
  console.log(fails ? fails + ' FAILED' : 'ALL OK'); process.exit(fails ? 1 : 0);
})().catch(e => { console.log('FAIL crashed', e && e.stack || e); process.exit(1); });
