// v0.49.0: the search over the whole map and the table of every community (29zzt). On the system test map: a part of a
// community's name finds it, and choosing it takes the camera there with its card open in the trade mode; a state opens its card
// in the states tab, a dish its card in the food tab, a people its card in the peoples tab; a word written in a community's notes
// finds that community and opens the note; "/" puts the cursor in the box. The table lists every community, orders by a column,
// sifts by kind, state and shortage, changes the kind and the labour law of many at once (one step of undo for the kinds), and
// goes out as CSV and comes back in.
const open = require('./_open');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m, x === undefined ? '' : x); if (!c) fails++; };
(async () => {
  const { browser, p, errs } = await open({ testmap: true, w: 1536, h: 900 });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  const X = 'MME.shell.cur.rt.test';
  await p.waitForFunction(() => MME.shell.cur.rt.test.cities().length > 10, null, { timeout: 60000 }); await sl(2500);
  const cities = await T(() => MME.shell.cur.rt.test.cities());
  // ---- the box ----
  const c0 = [...cities].sort((a, b) => b.name.length - a.name.length)[0], part = c0.name.slice(1, 4);
  await p.click('#mfindBtn'); await p.keyboard.type(part); await sl(250);
  const list = await T(() => [...document.querySelectorAll('#mfindList .mfrow')].map(b => b.textContent));
  ok(list.length > 0 && list.some(t => t.includes(c0.name)), 'a part of a community\'s name finds it', `"${part}": ${list.slice(0, 3).join(' | ')}`);
  const hits = await T(q => MME.shell.cur.rt.test.find(q), part), at = hits.findIndex(h => h.k === 'c' && h.id === c0.id);
  for (let i = 0; i < at; i++) await p.keyboard.press('ArrowDown');
  await p.keyboard.press('Enter'); await sl(900);
  const went = await T(id => { const x = MME.shell.cur.rt.test, c = x.cityXY(id), xy = Array.isArray(c) ? c : [c.x, c.y], r = document.getElementById('map').getBoundingClientRect(), h3 = document.querySelector('#tradebody h3'); return { mode: MME.shell.cur.rt.state().mode, card: h3 ? h3.textContent : '', dx: xy[0] - (r.left + r.width / 2), dy: xy[1] - (r.top + r.height / 2), w: r.width, list: document.getElementById('mfindList').hidden && document.getElementById('mfindBox').hidden }; }, c0.id);
  ok(went.mode === 'trade' && went.card.includes(c0.name) && went.list, 'choosing it opens its card in the trade mode', `${went.mode} "${went.card}"`);
  ok(Math.abs(went.dx) < went.w * 0.2 && Math.abs(went.dy) < 160, 'and the camera goes to it', `${Math.round(went.dx)}, ${Math.round(went.dy)} px from the middle`);
  const st = await T(() => MME.shell.cur.rt.test.eco().states[0]);
  ok(await T(n => MME.shell.cur.rt.test.findGo('s', n), st.id), 'a state can be chosen');
  await sl(500);
  const sOpen = await T(id => { const d = document.querySelector(`#ecobody details[data-fold="st${id}"]`); return { mode: MME.shell.cur.rt.state().mode, open: !!d && d.open }; }, st.id);
  ok(sOpen.mode === 'econ' && sOpen.open, 'a state opens its card in the states tab', JSON.stringify(sOpen));
  const sPos = await T(id => MME.shell.cur.rt.test.findPos('s', id), st.id);
  ok(sPos && sPos.h >= 0 && await T(([h, id]) => { const e = MME.shell.cur.rt.test.eco(); return e.cells[h] === id || (MME.shell.cur.rt.test.cellState ? MME.shell.cur.rt.test.cellState(h) === id : true); }, [sPos.h, st.id]), 'and its place is a hex of its own', JSON.stringify(sPos));
  const dish = (await T(() => MME.shell.cur.rt.test.find('ข้าว'))).find(h => h.k === 'd');
  if (dish) { await T(([k, id]) => MME.shell.cur.rt.test.findGo(k, id), ['d', dish.id]); await sl(400); ok(await T(id => { const d = document.querySelector(`#ecobody details[data-dish="${id}"]`), b = document.querySelector(`#ecobody input[data-d0="${id}"]`); return MME.shell.cur.rt.state().mode === 'econ' && (d ? d.open : !!b && b.closest('details').open); }, dish.id), 'a dish opens its card in the food tab (or the fold of the starting dishes)', dish.name); }
  else ok(false, 'a dish is found by its name');
  const kin = await T(() => (MME.shell.cur.rt.test.eco().kin || [])[0]);
  if (kin) { await T(([k, id]) => MME.shell.cur.rt.test.findGo(k, id), ['k', kin.id]); await sl(400); ok(await T(id => { const d = document.querySelector(`#ecobody details[data-kid="${id}"]`); return !!d && d.open; }, kin.id), 'a people opens its card in the peoples tab', kin.name); }
  // a word in a note
  const c1 = cities[3], WORD = 'มังกรหินอ่อน';
  await T(([id, w]) => MME.shell.cur.rt.test.noteSet('c:' + id, `<p>ตำนานเล่าว่ามี${w}หลับอยู่ใต้ตลาด</p>`), [c1.id, WORD]); await sl(300);
  const nh = await T(w => MME.shell.cur.rt.test.find(w), WORD);
  ok(nh.length === 1 && nh[0].k === 'c' && nh[0].id === c1.id && nh[0].note === 'c:' + c1.id, 'a word written in a community\'s notes finds that community', JSON.stringify(nh));
  await T(() => { document.getElementById('mfind').value = ''; }); await p.click('#mfindBtn'); await p.keyboard.type(WORD); await sl(250); await p.keyboard.press('Enter'); await sl(700);
  const nt = await T(() => { const t = document.getElementById('ntTitle'), box = t ? t.closest('.mmodal') : null; return box && !box.hidden ? t.textContent : null; });
  ok(nt && nt.includes(c1.name), 'and choosing it opens the note', nt);
  await T(() => { const b = document.getElementById('ntClose'); if (b) b.click(); }); await sl(200);
  await T(() => { document.getElementById('mfind').value = ''; document.getElementById('mfind').blur(); }); await p.mouse.click(700, 500); await sl(200);
  await p.keyboard.press('Slash'); await sl(150);
  ok(await T(() => document.activeElement && document.activeElement.id === 'mfind' && !document.getElementById('mfindBox').hidden), '"/" opens the box and puts the cursor in it');
  await p.keyboard.type('ฮฮฮฮฮ'); await sl(200);
  ok(await T(() => !!document.querySelector('#mfindList .mfnone')), 'a name that is nowhere says so');
  await p.keyboard.press('Escape'); await p.keyboard.press('Escape'); await sl(100);
  ok(await T(() => document.getElementById('mfindBox').hidden), 'Esc on an empty box shuts it');
  ok(await T(() => ['mfindBox', 'mfindBtn', 'mtable'].every(id => { const e = document.getElementById(id); return !!e && !!e.closest('#mapbox') && !e.closest('.mapbar, #toolbar'); })), 'the box and the table sit over the map, so the bar of tools keeps its height (t25 measures it)');
  // ---- the table ----
  await T(() => MME.shell.cur.rt.test.tool({ mode: 'view' })); await sl(300);
  await p.click('#mtable'); await sl(500);
  const vis = await T(() => MME.shell.cur.rt.state().cities);
  const t0 = await T(() => ({ shown: !document.querySelector('.ctcard').closest('.mmodal').hidden, rows: document.querySelectorAll('.cttab tbody tr').length }));
  ok(t0.shown && t0.rows === vis, 'the table lists every community', `${t0.rows} rows, ${vis} communities`);
  const r0 = await T(() => MME.shell.cur.rt.test.ctRows());
  ok(r0.every((r, i) => i === 0 || r0[i - 1].people >= r.people), 'it starts with the most people first', r0.slice(0, 3).map(r => Math.round(r.people)).join(' '));
  await p.click('.cttab th[data-ck="name"]'); await sl(250);
  const r1 = await T(() => MME.shell.cur.rt.test.ctRows());
  ok(r1.every((r, i) => i === 0 || r1[i - 1].name.localeCompare(r.name, 'th') <= 0), 'a column clicked orders by it', r1.slice(0, 3).map(r => r.name).join(' '));
  const kinds = [...new Set(r0.map(r => r.kind))], k0 = kinds.find(k => r0.filter(r => r.kind === k).length >= 2) || kinds[0];
  await p.selectOption('#ctKind', k0); await sl(250);
  const r2 = await T(() => MME.shell.cur.rt.test.ctRows());
  ok(r2.length === r0.filter(r => r.kind === k0).length && r2.every(r => r.kind === k0), 'it sifts by kind', `${k0}: ${r2.length}`);
  await p.selectOption('#ctKind', ''); await p.selectOption('#ctSt', st.id); await sl(250);
  const r3 = await T(() => MME.shell.cur.rt.test.ctRows());
  ok(r3.length > 0 && r3.length < r0.length && r3.every(r => r.st === st.id), 'and by state', `${st.name}: ${r3.length}`);
  await p.selectOption('#ctSt', ''); await p.selectOption('#ctShort', 'any'); await sl(250);
  const r4 = await T(() => MME.shell.cur.rt.test.ctRows());
  ok(r4.every(r => r.short.length > 0) && r4.length === r0.filter(r => r.short.length > 0).length, 'and by what it lacks', `${r4.length} short of something`);
  await p.selectOption('#ctShort', 'food'); await sl(250);
  const r5 = await T(() => MME.shell.cur.rt.test.ctRows()), fd = r => r.short.some(c => c === 'grain' || c === 'protein' || c === 'food');
  ok(r5.every(fd) && r5.length === r0.filter(fd).length, 'or what it lacks of food', `${r5.length} short of food (a tenth or more unmet)`);
  await p.selectOption('#ctShort', ''); await sl(200);
  // many at once: the kind, then the labour law
  const pick = r1.filter(r => r.kind !== 'village').slice(0, 3).map(r => r.id), undo0 = await T(() => MME.shell.cur.rt.state().undo);
  for (const id of pick) await p.click(`.cttab input[data-cs="${id}"]`);
  await sl(150); await p.selectOption('#ctSetKind', 'village'); await p.click('#ctApply'); await sl(800);
  const kAfter = await T(ids => { const v = MME.shell.cur.rt.test.cityAll(); return ids.map(id => (v.find(c => c.id === id) || {}).kind); }, pick), undo1 = await T(() => MME.shell.cur.rt.state().undo);
  ok(kAfter.every(k => k === 'village') && undo1 === undo0 + 1, 'ticked rows change kind together, in one step of undo', `${kAfter.join(' ')}, undo ${undo0} -> ${undo1}`);
  await T(() => document.getElementById('undo').click()); await sl(800);
  const kBack = await T(ids => { const v = MME.shell.cur.rt.test.cityAll(); return ids.map(id => (v.find(c => c.id === id) || {}).kind); }, pick);
  ok(kBack.every((k, i) => k === r1.find(r => r.id === pick[i]).kind), 'and one undo brings them all back', kBack.join(' '));
  await p.selectOption('#ctLawG', 'hours'); await sl(100); await p.selectOption('#ctLawV', 'long'); await p.click('#ctApply'); await sl(800);
  const law = await T(ids => { const L = MME.shell.cur.rt.test.eco().lawc || {}; return ids.map(id => L[id] && L[id].hours); }, pick);
  ok(law.every(h => h === 'long'), 'and take a labour law together', law.join(' '));
  // CSV out and back in
  const csv = await T(() => MME.shell.cur.rt.test.ctCsv()), lines = csv.replace(/^﻿/, '').trim().split(/\r\n/);
  ok(lines[0] === 'id,name,kind,state,x,y,people,people_set,wellbeing,gdp,short,note' && lines.length === vis + 1, 'the table goes out as CSV, one line a community', `${lines.length - 1} lines`);
  const target = r1[0], NEWNAME = 'ท่าน้ำ "ใหม่", ฝั่งตะวันออก';
  const back = await T(([csv, id, nm]) => { const rows = csv.replace(/^﻿/, '').trim().split(/\r\n/), head = rows[0]; const line = rows.find(l => l.startsWith(id + ',')); const cells = []; let cur = '', q = false; for (let i = 0; i < line.length; i++) { const ch = line[i]; if (q) { if (ch === '"') { if (line[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += ch; } else if (ch === '"') q = true; else if (ch === ',') { cells.push(cur); cur = ''; } else cur += ch; } cells.push(cur); cells[1] = nm; cells[7] = '12345'; const enc = v => /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; return '﻿' + head + '\r\n' + cells.map(enc).join(',') + '\r\nnot-a-community,x,village,,1,1,,,,,,\r\n'; }, [csv, target.id, NEWNAME]);
  const msg = await T(t => MME.shell.cur.rt.test.ctImport(t), back); await sl(900);
  const after = await T(id => ({ name: (MME.shell.cur.rt.test.cityAll().find(c => c.id === id) || {}).name, pop: (MME.shell.cur.rt.test.eco().pop || {})[id] }), target.id);
  ok(after.name === NEWNAME && after.pop === 12345 && /1/.test(msg), 'a CSV read back renames and sets the head count by the community\'s id, and counts what it could not match', `${JSON.stringify(after)} | ${msg}`);
  // a row's name goes to the community
  await sl(300); await p.click(`.cttab [data-cgo="${target.id}"]`); await sl(900);
  const gone = await T(() => ({ hidden: document.querySelector('.ctcard').closest('.mmodal').hidden, mode: MME.shell.cur.rt.state().mode, card: (document.querySelector('#tradebody h3') || {}).textContent || '' }));
  ok(gone.hidden && gone.mode === 'trade' && gone.card.includes('ท่าน้ำ'), 'a row\'s name closes the table and opens the community\'s card', JSON.stringify(gone));
  ok(errs.length === 0, 'no errors on the page', errs.slice(0, 3).join(' | '));
  console.log(fails ? `FAILED ${fails}` : 'ALL OK'); await browser.close(); process.exit(fails ? 1 : 0);
})().catch(e => { console.error('TEST FAILED', e); process.exit(1); });
