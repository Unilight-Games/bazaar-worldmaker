// v0.49.0: a place name on the map has a history (key 'l:<name's id>', 29zzs). On the system test map: a name is put down; its
// form in the names mode has a button that opens the writer for it; a written history shows in the card over the name on the map,
// and in the card that comes up when the pointer rests on the name in the side panel; it goes out and comes back in with the
// economy's document.
const open = require('./_open');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m, x === undefined ? '' : x); if (!c) fails++; };
(async () => {
  const { browser, p, errs } = await open({ testmap: true, w: 1536, h: 900 });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  await sl(4000);
  const NAME = 'ทุ่งหินเก่า', HIST = 'ทุ่งนี้เคยเป็นที่ประชุมของเผ่าต่าง ๆ';
  // a spot in sight: the middle of the map on screen
  const at = await T(() => { const r = document.getElementById('map').getBoundingClientRect(); return { sx: r.left + r.width / 2, sy: r.top + r.height / 2 }; });
  const w = await T(([sx, sy]) => MME.shell.cur.rt.test.toWorld ? MME.shell.cur.rt.test.toWorld(sx, sy) : null, [at.sx, at.sy]);
  ok(Array.isArray(w), 'a point on the map can be found for the name', JSON.stringify(w));
  const id = await T(([x, y, t]) => MME.shell.cur.rt.test.labelPut(x, y, t), [w[0], w[1], NAME]); await sl(400);
  ok((await T(() => MME.shell.cur.rt.test.labels())).some(l => l.id === id && l.text === NAME), 'the name is on the map', id);
  // its form: the button
  await p.click('#modes button[data-mode="label"]'); await sl(300);
  const s = await T(([x, y]) => MME.shell.cur.rt.test.toScreen(x, y), [w[0], w[1]]);
  await p.mouse.click(s[0], s[1]); await sl(400);
  const b = await T(() => { const e = document.getElementById('lfNote'); return e && !document.getElementById('labelForm').classList.contains('pane-off') ? { note: e.dataset.note, nt: e.dataset.nt, text: e.textContent } : null; });
  ok(b && b.note === 'l:' + id && b.text === 'เขียนประวัติ' && b.nt.includes(NAME), 'the name\'s form has a button to write its history', JSON.stringify(b));
  await p.click('#lfNote'); await sl(400);
  const title = await T(() => { const e = document.querySelector('.mmodal:not([hidden]) #ntTitle'); return e ? e.textContent : null; });
  ok(title && title.includes(NAME), 'the button opens the writer for that name', title);
  await T(() => document.getElementById('ntClose').click()); await sl(300);
  await T(() => { const d = document.getElementById('lfDone'); if (d) d.click(); }); await sl(200);
  // a history, on the map
  await T(([k, h]) => MME.shell.cur.rt.test.noteSet(k, '<p>' + h + '</p>'), ['l:' + id, HIST]);
  await p.click('#modes button[data-mode="view"]'); await sl(300);   // the card over the ground comes up in the viewing mode
  await p.mouse.move(s[0] + 40, s[1] + 40); await sl(200); await p.mouse.move(s[0], s[1], { steps: 3 }); await sl(600);
  const tipText = await T(() => document.getElementById('tip').textContent);
  ok(tipText.includes(HIST), 'the card over the name on the map shows its history', tipText.slice(0, 120));
  // the card in the side panel
  await T(n => { const a = document.querySelector('aside'), d = document.createElement('p'); d.id = 't140'; d.textContent = n; a.insertBefore(d, a.firstChild); }, NAME);
  const pt = await T(() => { const e = document.getElementById('t140'); e.scrollIntoView({ block: 'center' }); const r = document.createRange(); r.selectNodeContents(e); const q = r.getClientRects()[0]; return { x: q.left + Math.min(q.width / 2, 12), y: q.top + q.height / 2 }; });
  await p.mouse.move(700, 450); await sl(300); await p.mouse.move(pt.x, pt.y, { steps: 3 }); await sl(900);
  const L = await T(() => MME.shell.cur.rt.test.lore());
  ok(L.shown && L.key === 'l:' + id && L.text.includes('ชื่อสถานที่บนแผนที่') && L.text.includes(HIST), 'resting on the name in the side panel brings its history', L.key + ' / ' + L.text.slice(0, 80));
  // it goes out and comes back with the economy's document
  const kept = await T(k => { const t = MME.shell.cur.rt.test, d = t.eco(); t.ecoSet(d); return [!!(d.notes && d.notes[k]), t.noteOf(k)]; }, 'l:' + id);
  ok(kept[0] && kept[1].includes('ประชุม'), 'the history goes out and comes back in with the economy\'s document', JSON.stringify(kept).slice(0, 100));
  ok(!errs.length, 'no page errors', errs.slice(0, 3).join(' | '));
  await browser.close();
  console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error('TEST FAILED', e.message); process.exit(1); });
