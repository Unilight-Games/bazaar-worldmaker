// v0.47.0: one map, two languages, one world. Until v0.46.2 the English page reckoned another world from the same map: eighteen
// rules of the year found their rows by patterns written in Thai (the granary's relief of famine, the row of old age left out
// of the extra deaths, a people's crowding, scurvy, raids as a reason to leave), the English build put the rows' text into
// English and left the patterns alone, and so on the English page no rule found its row. On the system test map the deaths
// came out up to 2.7 times the Thai page's and the health mark 0 where it was 2.8. Two cards lost their folds the same way,
// by headings named in Thai as the names of fields. No test opened the English page with a world on it.
// Here: both system test maps, opened on both pages; every number of every community must agree, the trade must agree, the
// amounts of every cause row must agree, and the town's trade card must fold into the same folds. Then the build's own guard:
// a pattern or a field name that holds Thai stops the English build, unless it is marked.
const open = require('./_open'); const fs = require('fs'), os = require('os'), path = require('path'), cp = require('child_process');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m, x === undefined ? '' : x); if (!c) fails++; };
const numbers = (a, b, at, out) => {   // every number in a, against the one at the same place in b
  if (typeof a === 'number' || typeof b === 'number') { if (typeof a !== typeof b || Math.abs(a - b) > 1e-9 * Math.max(1, Math.abs(a), Math.abs(b))) out.push(at + ': ' + a + ' / ' + b); return; }
  if (a == null || b == null) { if ((a == null) !== (b == null)) out.push(at + ': ' + a + ' / ' + b); return; }
  if (typeof a === 'string' || typeof b === 'string') return;       // text is what differs by language
  if (Array.isArray(a)) { if (!Array.isArray(b) || a.length !== b.length) { out.push(at + ': lists of ' + a.length + ' / ' + (b && b.length)); return; } a.forEach((x, i) => numbers(x, b[i], at + '[' + i + ']', out)); return; }
  if (typeof a === 'object') for (const k of Object.keys(a)) numbers(a[k], b[k], at ? at + '.' + k : k, out);
};
(async () => {
  for (const kind of ['harsh', 'mild']) {
    const got = {};
    for (const page of ['index.html', 'en.html']) {
      const { browser, p, errs } = await open({ testmap: kind === 'mild' ? 'mild' : true, page, w: 1536, h: 900 });
      const T = (f, a) => p.evaluate(f, a);
      let last = -1, same = 0; for (let k = 0; k < 400 && same < 10; k++) { await p.waitForTimeout(500); const v = await T(() => MME.shell.cur.rt.test.econ().ver); if (v === last) same++; else { same = 0; last = v; } }
      got[page] = await T(() => { const t = MME.shell.cur.rt.test, e = t.econ(); return { lang: window.MME_LANG, wire: t.wire(), trade: { flows: e.flows, vol: e.vol, val: e.val, links: e.links }, dyn: t.wire().map(r => JSON.parse(JSON.stringify(t.dyn(r.id) || null))) }; });
      const city = got[page].wire[0].id; await T(id => MME.shell.cur.rt.test.pickTown(id), city); await p.waitForTimeout(1800);
      got[page].folds = await T(() => [...document.querySelectorAll('#tradebody details[data-tfold]')].map(d => d.dataset.tfold));
      got[page].loose = await T(() => [...document.querySelectorAll('#tradebody > h3, #tradebody > h4')].length);
      got[page].errs = errs.slice(0, 3); await browser.close();
    }
    const th = got['index.html'], en = got['en.html'], tag = kind + ' map: ';
    ok(th.lang === 'th' && en.lang === 'en', tag + 'the two pages are the Thai one and the English one', th.lang + ' ' + en.lang);
    ok(th.wire.length > 20 && th.wire.length === en.wire.length && th.wire.every((r, i) => r.id === en.wire[i].id), tag + 'the same communities in the same order', th.wire.length);
    const d1 = []; numbers(th.wire, en.wire, '', d1);
    ok(!d1.length, tag + 'every number of every community is the same in both languages', d1.length ? d1.length + ' differ, e.g. ' + d1.slice(0, 4).join(' | ') : th.wire.length + ' communities');
    const d2 = []; numbers(th.trade, en.trade, '', d2);
    ok(!d2.length, tag + 'the trade is the same', JSON.stringify(th.trade));
    const d3 = []; numbers(th.dyn, en.dyn, '', d3);
    const rowsN = th.dyn.reduce((a, x) => a + (x && x.dParts ? x.dParts.length : 0) + (x && x.uParts ? x.uParts.length : 0), 0);
    ok(rowsN > 40 && !d3.length, tag + 'the amount of every cause row is the same (deaths, unrest, safety and the rest)', d3.length ? d3.length + ' differ, e.g. ' + d3.slice(0, 4).join(' | ') : rowsN + ' rows of deaths and unrest');
    ok(th.folds.length >= 8 && JSON.stringify(th.folds) === JSON.stringify(en.folds), tag + "the town's trade card folds into the same folds", JSON.stringify(en.folds));
    ok(th.loose === en.loose, tag + 'and leaves the same headings outside a fold', th.loose + ' ' + en.loose);
    ok(!th.errs.length && !en.errs.length, tag + 'no page errors', [...th.errs, ...en.errs].join(' | '));
  }
  // the guard in tools/i18n.js
  const tool = path.join(__dirname, '..', 'tools', 'i18n.js'), dict = path.join(__dirname, '..', 'src', 'i18n', 'en.json'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'i18n-'));
  const run = (name, src) => { const f = path.join(tmp, name); fs.writeFileSync(f, src); const r = cp.spawnSync('node', [tool, 'js', f, f + '.out', dict], { encoding: 'utf8' }); return r.status; };
  ok(run('a.js', "const f = p => /^ความอดอยาก/.test(p[0]);\n") === 3, 'the English build stops on a pattern that holds Thai');
  ok(run('b.js', "const k = { 'คู่ค้า': 1 };\n") === 3, 'and on a field named in Thai');
  ok(run('c.js', "const f = s => s.replace(/^ยุค/ /* i18n:re */, '');\n") === 0, 'a pattern marked i18n:re passes');
  ok(run('d.js', "const f = s => s.replace(/[^a-z0-9ก-๙]+/g, '-');\n") === 0, 'Thai inside a class of characters passes');
  ok(run('e.js', "const u = { 'ล้าน': 1e6 };   // i18n:keep\n") === 0, 'a line marked i18n:keep passes');
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
