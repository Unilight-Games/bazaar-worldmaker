// ---------- the season's surface: snow and parched ground (v0.28.0) ----------
// The owner asked (29 Nov 2026) whether cold turns the map to snow and heat to desert, and whether that should be a layer of its
// own for the seasons; on 30 Nov 2026 he chose the layer. It never touches the terrain painted: it lies over the ground only while a
// season is shown (the season button, or the climate card's season), from that season's own heat and rain:
//  - snow where the season's mean is below freezing, thicker the colder; a light frost just above it
//  - parched ground where the season is hot (over 20°C) and its rain falls short of the year's mean: the hotter and the drier,
//    the browner
// Deserts and lands of ice already painted keep their own look. It is drawn under the other layers (states, figures), and is off
// while painting terrain or rivers, so the ground painted is the ground seen. The button beside the season's turns it off.
let surfOn = (() => { try { return localStorage.getItem('mme-surf') !== '0'; } catch (err) { return true; } })();
let surfCv = null, surfKey = '', surfAny = false, surfStat = null;
const SURF_DRYK = 'dyu', SURF_ICEK = 'n';
function surfSheet() {
  if (!surfOn || !clSeas) return null;
  const A = climEnsure(), SE = A.seas; if (!SE || !A.S) return null;
  const k = SE.findIndex(s => s.id === clSeas); if (k < 0) return null;
  const key = clSeas + '|' + A.stamp + '|' + painted.size + '|' + (typeof ecoStamp !== 'undefined' ? ecoStamp : 0) + '|' + (ECON ? ECON.ver : 0);
  if (key === surfKey) return surfAny ? surfCv : null;
  surfKey = key; surfAny = false;
  if (!surfCv) { surfCv = document.createElement('canvas'); surfCv.width = Math.max(1, Math.ceil(G.w / 3)); surfCv.height = Math.max(1, Math.ceil(G.h / 3)); }
  const c = surfCv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, surfCv.width, surfCv.height); c.setTransform(surfCv.width / G.w, 0, 0, surfCv.height / G.h, 0, 0);
  const tot = SE.reduce((a, s) => a + (s.len || 0), 0) || 1, snow = [], frost = [], dry = [], melt = [], WS = typeof warmHexes === 'function' ? warmHexes() : null;   // v0.29.0: a town with fuel enough keeps its ground clear
  let land = 0, nS = 0, nD = 0, hiT = -99, hot = 0, hotDry = 0;
  for (let i = 0; i < N; i++) {
    const b = eff(i); if (isW(b)) continue; land++;
    const T = A.S[k].t[i]; let m = 0; SE.forEach((s, j) => { m += A.S[j].p[i] * (s.len || 0); }); m /= tot; const r = m > 0.01 ? A.S[k].p[i] / m : 1;
    if (T > hiT) hiT = T; if (T > 22) { hot++; if (r < 0.8) hotDry++; }
    if (T < 0 && !SURF_ICEK.includes(b)) { if (WS && WS.has(i)) melt.push([i, 0.16]); else snow.push([i, clamp(0.45 + (-T) / 12, 0.45, 0.9)]); nS++; }
    else if (T < 2 && !SURF_ICEK.includes(b)) frost.push([i, 0.22]);
    else if (T > 20 && r < 0.95 && !SURF_DRYK.includes(b)) { const d = clamp((T - 20) / 12, 0, 1) * clamp((0.95 - r) / 0.5, 0, 1); if (d > 0.12) { dry.push([i, clamp(0.12 + 0.5 * d, 0.15, 0.6)]); nD++; } }
  }
  const put = (L, col) => { const by = new Map(); for (const [i, a] of L) { const q = Math.round(a * 10) / 10; (by.get(q) || by.set(q, []).get(q)).push(i); } for (const [a, hs] of by) { c.globalAlpha = a; c.fillStyle = col; c.beginPath(); for (const i of hs) hexPath(c, i, 1.03); c.fill(); } };
  put(frost, 'rgb(226,236,244)'); put(snow, 'rgb(240,245,250)'); put(melt, 'rgb(236,226,210)'); put(dry, 'rgb(205,178,118)'); c.globalAlpha = 1;
  const nI = typeof iceDraw === 'function' ? iceDraw(c, A, k, iceNear()) : 0;   // v0.28.1: the frozen waters
  surfAny = snow.length + frost.length + dry.length + nI > 0; surfStat = { snow: land ? nS / land : 0, dry: land ? nD / land : 0, hiT, hot: land ? hot / land : 0, hotDry: land ? hotDry / land : 0 };
  return surfAny ? surfCv : null;
}
// under everything else drawn over the ground
{ const og = drawOverGround; drawOverGround = function (c, w, h, live) { if (mode !== 'river' && mode !== 'terrain') { const s = surfSheet(); if (s) c.drawImage(s, 0, 0, w, h); } if (og) og(c, w, h, live); }; }
// the button, and a word on the season when it changes
{
  const b = $('surfBtn');
  const label = () => { if (!b) return; b.setAttribute('aria-pressed', surfOn ? 'true' : 'false'); b.title = surfOn ? 'หิมะและพื้นดินแห้งแล้งตามฤดูที่แสดง (กดเพื่อปิด) ไม่เปลี่ยนภูมิประเทศที่ระบายไว้ เห็นเมื่อเลือกฤดู' : 'เปิดหิมะและพื้นดินแห้งแล้งตามฤดูที่แสดง'; };
  if (b) { label(); b.onclick = () => { surfOn = !surfOn; surfKey = ''; label(); try { localStorage.setItem('mme-surf', surfOn ? '1' : '0'); } catch (err) { /* this view keeps nothing */ } if (surfOn && !clSeas) flash('เลือกฤดูด้วยปุ่มฤดูก่อน แล้วหิมะกับความแห้งแล้งจะขึ้น'); requestDraw(); }; }
  const sc = setClSeas; setClSeas = function (id) { sc(id); surfKey = ''; if (surfOn && id) { surfSheet(); const S = surfStat; if (S && (S.snow > 0.005 || S.dry > 0.005)) setTimeout(() => flash((S.snow > 0.005 ? 'หิมะคลุม ' + Math.round(S.snow * 100) + '% ของแผ่นดิน' : '') + (S.snow > 0.005 && S.dry > 0.005 ? ' · ' : '') + (S.dry > 0.005 ? 'แห้งแล้ง ' + Math.round(S.dry * 100) + '%' : '')), 900); } };
}
