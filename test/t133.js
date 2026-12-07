// v0.47.0: the page on the web keeps its own files in the browser (src/web/sw.js). GitHub Pages lets a browser keep a file
// ten minutes; after that a visit asks the server about every file again, and on the owner's line a visit that downloaded
// nothing took 3.7 seconds to show the menu. Now the files of a version are answered from a cache of that version's name.
// This test serves a copy of dist-web/ by itself (python3 -I build.py first), so that it can put out a "new release" too:
//   1. a first visit sets the keeper up, and the keeper takes the files that visit fetched;
//   2. on the second visit every file of the page comes from the keeper, none from the network;
//   3. with the network cut the page still opens, and a map can be made and opened on it;
//   4. a new release is seen on the first visit after it (the page is asked of the network first), its keeper takes over,
//      and the older version's cache is thrown away;
//   5. the builds that are not the web's (the artifact's page, the one file) carry no keeper.
const { chromium } = require('playwright'); const fs = require('fs'), os = require('os'), path = require('path'), http = require('http');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m, x === undefined ? '' : x); if (!c) fails++; };
const WEB = path.join(__dirname, '..', 'dist-web'), TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'bw-web-'));
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.webp': 'image/webp', '.mp3': 'audio/mpeg' };
(async () => {
  fs.cpSync(WEB, TMP, { recursive: true });
  const hits = []; let down = false;
  const srv = http.createServer((q, s) => { const u = decodeURIComponent(q.url.split('?')[0]), f = path.join(TMP, u.endsWith('/') ? u + 'index.html' : u);
    if (down) { s.destroy(); return; }
    hits.push(q.url); if (!f.startsWith(TMP) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); s.end(); return; }
    s.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream', 'cache-control': 'max-age=600' }); fs.createReadStream(f).pipe(s); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const BASE = 'http://localhost:' + srv.address().port + '/';
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: { width: 1536, height: 900 } }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const menu = async () => { await p.waitForSelector('#newBtn', { timeout: 60000 }); await p.evaluate(() => { const v = document.getElementById('brVeil'); if (v) v.hidden = true; }); };
  const VER = fs.readFileSync(path.join(TMP, 'sw.js'), 'utf8').match(/const VER = '([0-9.]+)'/)[1];
  // 1. the first visit
  await p.goto(BASE + 'index.html'); await menu();
  await p.waitForFunction(() => navigator.serviceWorker && navigator.serviceWorker.controller, null, { timeout: 30000 });
  const kept = async () => p.evaluate(async () => { const out = {}; for (const k of await caches.keys()) out[k] = (await (await caches.open(k)).keys()).map(r => r.url.replace(location.origin + '/', '')); return out; });
  let K = null, n0 = -1, still = 0; for (let i = 0; i < 80 && still < 4; i++) { K = await kept(); const n = (K['bw-' + VER] || []).length; if (n >= 13 && n === n0) still++; else still = 0; n0 = n; await p.waitForTimeout(250); }
  const mine = K['bw-' + VER] || [];
  ok(Object.keys(K).length === 1 && !!K['bw-' + VER], 'the first visit sets up one cache, named by the version', Object.keys(K).join(' '));
  ok(mine.some(u => u.startsWith('index.html')) && mine.filter(u => /^engine\/.*\.js\?v=/.test(u)).length >= 12, 'holding the page and its scripts, taken from that same visit', mine.length + ' files');
  ok(!mine.some(u => u.startsWith('engine-en/')) && !mine.some(u => /\.mp3/.test(u)), 'and not the other language, nor the music');
  // 2. the second visit
  hits.length = 0; await p.reload(); await menu(); await p.waitForTimeout(1500);
  const asked = hits.filter(u => !/^\/sw\.js/.test(u));
  ok(asked.length === 1 && /^\/index\.html/.test(asked[0]), 'on the second visit the network is asked for the page alone', JSON.stringify(asked.slice(0, 6)) + (asked.length > 6 ? ' and ' + (asked.length - 6) + ' more' : ''));
  const res = await p.evaluate(() => performance.getEntriesByType('resource').filter(r => r.name.startsWith(location.origin)).map(r => [r.name.replace(location.origin + '/', '').slice(0, 40), r.transferSize]));
  ok(res.length >= 12 && res.every(r => r[1] === 0), 'every file of the page comes from the keeper', res.length + ' files, from the network: ' + JSON.stringify(res.filter(r => r[1] !== 0).slice(0, 4)));
  // 3. no network
  down = true; await ctx.setOffline(true);
  await p.reload().catch(() => {}); let offOk = true; try { await menu(); } catch (e) { offOk = false; }
  ok(offOk && await p.evaluate(() => typeof MME !== 'undefined' && !!MME.VERSION), 'with the network cut the page still opens', offOk ? await p.evaluate(() => MME.VERSION) : 'no menu');
  if (offOk) {
    await p.click('#newBtn'); await p.waitForTimeout(400);
    await p.evaluate(() => { const r = document.getElementById('nmSize-s'); r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); document.getElementById('nmTitle').value = 'offline'; }); await p.waitForTimeout(300); await p.evaluate(() => document.getElementById('nmCreate').click());
    let mapOk = true; try { await p.waitForFunction(() => MME.shell.cur && MME.shell.cur.rt && MME.shell.cur.rt.state().editable && MME.shell.cur.rt.state().econ, null, { timeout: 90000 }); } catch (e) { mapOk = false; }
    ok(mapOk, 'and a new map is made and opened on it');
  }
  ok(!errs.length, 'no page errors', errs.slice(0, 3).join(' | ')); await ctx.close(); down = false;
  // 4. a new release, in a browser that knows the old one: new addresses for the scripts, a new keeper
  const ctx2 = await browser.newContext({ viewport: { width: 1536, height: 900 } }); const p2 = await ctx2.newPage(); const errs2 = []; p2.on('pageerror', e => errs2.push(e.message));
  const menu2 = async () => { await p2.waitForSelector('#newBtn', { timeout: 60000 }); await p2.evaluate(() => { const v = document.getElementById('brVeil'); if (v) v.hidden = true; }); };
  const kept2 = async () => p2.evaluate(async () => { const out = {}; for (const k of await caches.keys()) out[k] = (await (await caches.open(k)).keys()).map(r => r.url.replace(location.origin + '/', '')); return out; });
  await p2.goto(BASE + 'index.html'); await menu2();
  for (let i = 0; i < 60; i++) { const k = await kept2(); if ((k['bw-' + VER] || []).some(u => u.startsWith('engine/runtime.js'))) break; await p2.waitForTimeout(250); }
  const NEW = '9.9.9';
  for (const f of ['index.html', 'en.html', 'sw.js']) { const q = path.join(TMP, f); fs.writeFileSync(q, fs.readFileSync(q, 'utf8').split('?v=' + VER).join('?v=' + NEW).split("const VER = '" + VER + "'").join("const VER = '" + NEW + "'")); }
  { const q = path.join(TMP, 'engine', 'shell.js'); fs.writeFileSync(q, fs.readFileSync(q, 'utf8').split("MME.VERSION = '" + VER + "'").join("MME.VERSION = '" + NEW + "'")); }
  await p2.goto(BASE + 'index.html'); await menu2();
  ok(await p2.evaluate(() => MME.VERSION) === NEW, 'a new release is seen on the first visit after it', await p2.evaluate(() => MME.VERSION));
  let K2 = null; for (let i = 0; i < 100; i++) { K2 = await kept2(); if (!K2['bw-' + VER] && (K2['bw-' + NEW] || []).some(u => u.startsWith('engine/runtime.js?v=' + NEW))) break; await p2.waitForTimeout(250); }
  ok(!K2['bw-' + VER], "its keeper takes over and throws the older version's cache away", Object.keys(K2).join(' '));
  ok((K2['bw-' + NEW] || []).some(u => u.startsWith('engine/runtime.js?v=' + NEW)), 'and takes the new files from that same visit', (K2['bw-' + NEW] || []).length + ' files');
  hits.length = 0; await p2.reload(); await menu2(); await p2.waitForTimeout(1200);
  const asked2 = hits.filter(u => !/^\/sw\.js/.test(u));
  ok(asked2.length === 1, 'so the next visit again asks the network for the page alone', JSON.stringify(asked2.slice(0, 5)));
  ok(!errs2.length, 'no page errors after the release', errs2.slice(0, 3).join(' | '));
  await browser.close(); srv.close();
  // 5. the other builds
  const has = f => fs.existsSync(f) && /serviceWorker/.test(fs.readFileSync(f, 'utf8'));
  ok(has(path.join(WEB, 'index.html')) && has(path.join(WEB, 'en.html')), 'both pages of the web build ask for the keeper');
  ok(!has(path.join(__dirname, '..', 'dist', 'index.html')) && !has(path.join(__dirname, '..', 'dist-offline', 'bazaar-worldmaker-offline.html')), 'the artifact page and the one file do not');
  fs.rmSync(TMP, { recursive: true, force: true }); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
