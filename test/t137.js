// v0.48.0: a name's history when the pointer rests on it (29zzs). The owner asked (8 Dec 2026) that the foods, the wild animals,
// the regions, the peoples and each community can have a history, shown when the pointer rests on the name.
// Here, on the harsh system test map: a history is written for a community, a people, an animal, a starting dish and a region
// (the test map has no regions of its own, so one is named here); resting on each name where the side panel prints it brings the
// card with that history; leaving it takes the card away; a name glued inside a sentence brings nothing; a name with no history
// says so and offers to write it, and the button opens the writer; a dish card has its button; a dish's history survives the
// economy's document going out and in again.
const open = require('./_open');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m, x === undefined ? '' : x); if (!c) fails++; };
(async () => {
  const { browser, p, errs } = await open({ testmap: true, w: 1536, h: 900 });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  const ver = () => T(() => MME.shell.cur.rt.test.econ().ver);
  const settle = async () => { let last = -1, same = 0; for (let k = 0; k < 400 && same < 6; k++) { await sl(500); const v = await ver(); if (v === last) same++; else { same = 0; last = v; } } };
  await settle();
  const lore = () => T(() => MME.shell.cur.rt.test.lore());
  // the first of the names given that the side panel prints standing apart and in sight: its name and a point on it
  const spot = names => T(names => {
    const J = ch => !!ch && /[฀-๿A-Za-z]/.test(ch), aside = document.querySelector('aside');
    for (const name of names) {
      const w = document.createTreeWalker(aside, NodeFilter.SHOW_TEXT);
      for (let n = w.nextNode(); n; n = w.nextNode()) {
        const el = n.parentElement; if (!el || el.closest('input, select, textarea, option') || !el.offsetParent) continue;
        const t = n.nodeValue; for (let i = t.indexOf(name); i >= 0; i = t.indexOf(name, i + 1)) {
          if (J(t[i - 1]) || J(t[i + name.length])) continue;
          el.scrollIntoView({ block: 'center' });
          const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + name.length); const b = r.getClientRects()[0];
          if (b && b.width > 2 && b.top > 0 && b.bottom < innerHeight) return { name, x: b.left + Math.min(b.width / 2, 14), y: b.top + b.height / 2 };
        }
      }
    }
    return null;
  }, names);
  const away = async () => { await p.mouse.move(700, 450); await sl(500); };
  const restOn = async at => { await away(); await p.mouse.move(at.x, at.y, { steps: 4 }); await sl(900); return lore(); };
  const names = await T(() => { const L = MME.shell.cur.rt.test.loreNames(), by = {}; for (const n of L) (by[n.k] = by[n.k] || []).push(n); return by; });
  ok(['c', 'k', 'a', 'd'].every(k => names[k] && names[k].length), 'the test map has communities, peoples, animals and dishes to name', Object.entries(names).map(([k, v]) => k + ' ' + v.length).join(', '));
  await T(() => MME.shell.cur.rt.test.zoneName('Q', 'ทุ่งทดสอบลอร์'));
  const hist = { c: 'ประวัติชุมชนทดสอบ', k: 'ประวัติเผ่าทดสอบ', a: 'ประวัติสัตว์ทดสอบ', d: 'ประวัติอาหารทดสอบ', z: 'ประวัติภูมิภาคทดสอบ' };
  // ---- each kind where its own tab prints it
  const tryKind = async (k, open, label) => {
    await open(); await sl(700);
    const at = await spot(names[k].map(n => n.name)); if (!at) { ok(false, label + ': its name is printed in the side panel'); return; }
    const n = names[k].find(x => x.name === at.name);
    await T(([key, h]) => MME.shell.cur.rt.test.noteSet(key, '<p>' + h + '</p>'), [k + ':' + n.id, hist[k]]); await sl(300);
    const at2 = await spot([n.name]); const L = await restOn(at2 || at);
    ok(L.shown && L.key === k + ':' + n.id && L.text.includes(n.name) && L.text.includes(hist[k]), label + ': resting on the name brings its history', n.name + ' / ' + L.key + ' / ' + L.text.slice(0, 90));
    if (k === 'c') { await away(); const L2 = await lore(); ok(!L2.shown, 'and leaving the name takes the card away', JSON.stringify(L2).slice(0, 80)); }
  };
  await p.click('#modes button[data-mode="econ"]'); await sl(600);
  await tryKind('c', async () => { await p.click('#ecoTab [data-t="gdp"]'); }, 'a community');
  await tryKind('k', async () => { await p.click('#ecoTab [data-t="kin"]'); }, 'a people');
  await tryKind('d', async () => { await p.click('#ecoTab [data-t="food"]'); await T(() => { for (const d of document.querySelectorAll('#ecobody details[data-fold="dish0"]')) d.open = true; }); }, 'a dish');
  await p.click('#modes button[data-mode="info"]'); await sl(500);
  await tryKind('a', async () => { await p.click('#ifTool [data-t="animal"]'); }, 'a wild animal');
  // ---- a region, and a name glued inside a sentence, on lines put into the panel here
  const kin0 = names.k[0];
  await T(([z, kn]) => { const b = document.getElementById('infobody'); const d = document.createElement('div'); d.id = 't137'; d.innerHTML = `<p>${z}</p><p>เผ่า${kn}ทนหนาวได้ดี</p><p>${kn}</p>`; b.insertBefore(d, b.firstChild); }, ['ทุ่งทดสอบลอร์', kin0.name]);
  await T(h => MME.shell.cur.rt.test.noteSet('z:Q', '<p>' + h + '</p>'), hist.z);
  const pt = i => T(i => { const e = document.querySelectorAll('#t137 p')[i]; e.scrollIntoView({ block: 'center' }); const r = document.createRange(); r.selectNodeContents(e); const b = r.getClientRects()[0]; return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; }, i);
  let L = await restOn(await pt(0));
  ok(L.shown && L.key === 'z:Q' && L.text.includes(hist.z) && L.text.includes('ภูมิภาค'), 'a region: resting on its name brings its history', L.key + ' / ' + L.text.slice(0, 80));
  L = await restOn(await pt(1));
  ok(!L.shown, 'a people\'s name glued inside a sentence brings nothing', L.key);
  // ---- no history yet: says so and offers the writer
  await T(id => MME.shell.cur.rt.test.noteSet('k:' + id, ''), kin0.id);
  L = await restOn(await pt(2));
  ok(L.shown && L.key === 'k:' + kin0.id && L.text.includes('ยังไม่มีประวัติ') && L.text.includes('เขียนประวัติ'), 'a name with no history says so and offers to write it', L.text.slice(0, 80));
  await p.click('.lorecard [data-note]'); await sl(400);
  const writer = await T(() => { const b = document.querySelector('.mmodal:not([hidden]) #ntTitle'); return b ? b.textContent : null; });
  ok(writer && writer.includes(kin0.name), 'and its button opens the writer for that name', writer);
  await T(() => document.getElementById('ntClose').click()); await sl(300);
  ok(!(await lore()).shown, 'the card is gone once the writer opens');
  // ---- a dish: its card has the button, and its history goes out and comes in with the economy's document
  await p.click('#modes button[data-mode="econ"]'); await sl(400); await p.click('#ecoTab [data-t="food"]'); await sl(500);
  const dishBtn = await T(() => { const t = MME.shell.cur.rt.test, d = t.eco(); d.dishes = [{ id: 'dtest137', name: 'แกงทดสอบ', kind: 'main', need: ['rice'] }]; t.ecoSet(d); return true; }); await settle();
  await T(() => { const d = document.querySelector('#ecobody details[data-dish="dtest137"]'); if (d) d.open = true; }); await sl(200);
  const btn = await T(() => { const b = document.querySelector('#ecobody details[data-dish="dtest137"] [data-note="d:dtest137"]'); return b ? b.textContent : null; });
  ok(dishBtn && btn === 'เขียนประวัติ', 'a dish of the map has a button to write its history', btn);
  await T(() => MME.shell.cur.rt.test.noteSet('d:dtest137', '<p>ต้มในหม้อดิน</p>'));
  const kept = await T(() => { const t = MME.shell.cur.rt.test, d = t.eco(); t.ecoSet(d); return [d.notes && d.notes['d:dtest137'], t.noteOf('d:dtest137')]; });
  ok(kept[0] && /หม้อดิน/.test(kept[1]), 'a dish\'s history goes out and comes back in with the economy\'s document', JSON.stringify(kept));
  ok(!errs.length, 'no page errors', errs.slice(0, 3).join(' | '));
  await browser.close();
  console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error('TEST FAILED', e.message); process.exit(1); });
