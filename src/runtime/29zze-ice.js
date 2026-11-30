// ---------- frozen waters (v0.28.1) ----------
// The owner asked (30 Nov 2026) whether the rivers freeze in the hard cold; they did not, neither to the eye nor to the trade. He
// chose both. A water freezes where the season's mean along it is below ICE_T (rivers and lakes); the sea only within ICE_COAST
// hexes of the shore and below ICE_SEA_T, for salt water and the open swell hold off the ice. Water has no climate of its own here:
// it takes the heat of the nearest land. Claude's numbers, from the rivers of the north: the Dvina and the Ob shut for five or
// six months below a winter of -10 to -20°C; the Baltic's gulfs ice over in a hard winter, its open sea seldom.
//  - to the eye, in the season's surface (29zzd): rivers and lakes white-blue below ICE_T, a rim of ice up to 0°C; coastal ice
//  - to the trade, over the year: the share of the year frozen (fz) makes a boat's step dearer, 1 + ICE_COST × fz, for the year's
//    loads must go in the open months or overland; a frozen river is a road across for the caravans, its crossing's price falling
//    by fz; and the fishing of a town falls by ICE_FISH × the frozen share of its waters
// A map whose year is not divided into seasons takes the year as a swing between its winter and summer means.
const ICE_T = -5, ICE_SEA_T = -10, ICE_COAST = 2;
Object.assign(ETUNE, {
  iceCost: [2, 0, 6, 0.1, 'ค่าเรือในน้ำที่แข็ง: ทุกส่วนของปีที่แข็งเพิ่มค่าขนส่งทางน้ำเท่านี้ (2 คือแข็งครึ่งปีแพงขึ้นเท่าตัว 0 คือน้ำแข็งไม่มีผลต่อเรือ)', 'น้ำแข็ง'],
  iceFish: [0.7, 0, 1, 0.05, 'การจับปลาที่หายไปเมื่อน้ำแข็ง ต่อส่วนของปีที่แข็ง (0.7 คือแข็งทั้งปีจับได้เหลือสามในสิบ)', 'น้ำแข็ง'],
});
let ICE_NEAR = null, ICE_NKEY = '';
function iceNear() {                                  // for every water hex, the nearest land hex and how far it is
  const key = String(typeof ecoStamp !== 'undefined' ? ecoStamp : 0) + '|' + painted.size; if (ICE_NEAR && ICE_NKEY === key) return ICE_NEAR; ICE_NKEY = key;
  const src = new Int32Array(N).fill(-1), d = new Int16Array(N).fill(999); let q = [];
  for (let i = 0; i < N; i++) if (!isW(eff(i))) { src[i] = i; d[i] = 0; q.push(i); }
  for (let r = 1; r <= 12 && q.length; r++) { const nx = []; for (const u of q) for (let j = 0; j < 6; j++) { const v = NB[u * 6 + j]; if (v < 0 || d[v] <= r) continue; d[v] = r; src[v] = src[u]; nx.push(v); } q = nx; }
  return (ICE_NEAR = { src, d });
}
// the heat a hex takes in season k (land its own, water its nearest shore's); NaN where open water lies too far out
function iceT(A, k, i, near) { const b = eff(i); if (!isW(b)) return A.S ? A.S[k].t[i] : NaN; const s = near.src[i]; return s >= 0 ? A.S[k].t[s] : NaN; }
const iceThr = (b, dist) => isSea(b) ? (dist <= ICE_COAST ? ICE_SEA_T : -Infinity) : ICE_T;
// the share of the year a hex lies frozen
let ICE_KEY = '';
function iceYear() {
  const A = climEnsure(), near = iceNear(), key = A.stamp + '|' + ICE_NKEY + '|' + TU('iceCost'); if (key === ICE_KEY) return; ICE_KEY = key;
  ICEF.fill(0); ICEX.fill(1);
  const SE = A.seas && A.S ? A.seas : null, tot = SE ? SE.reduce((a, s) => a + (s.len || 0), 0) || 1 : 1;
  for (let i = 0; i < N; i++) {
    const b = eff(i), w = isW(b); if (!w && !NAVR[i] && !(EXR && EXR[i])) continue;   // the water, the navigable rivers, the hexes a river crosses
    const thr = iceThr(b, w ? near.d[i] : 0); if (thr === -Infinity) continue;
    let fz = 0;
    if (SE) { SE.forEach((s, k) => { const T = iceT(A, k, i, near); if (T < thr) fz += (s.len || 0); }); fz /= tot; }
    else { const s = w ? near.src[i] : i; if (s < 0 || isNaN(A.ts[s])) continue; const m = (A.ts[s] + A.tw[s]) / 2, a = Math.max(0.01, (A.ts[s] - A.tw[s]) / 2), x = clamp((thr - m) / a, -1, 1); fz = 1 - Math.acos(x) / Math.PI; }
    fz = clamp(fz, 0, 0.9); ICEF[i] = fz; ICEX[i] = 1 + TU('iceCost') * fz;
  }
}
// the hexes a river crosses (for the caravans' crossing), from the crossing marks the roads keep
let EXR = null;
{ const ew = eWaterways; eWaterways = function () { const r = ew.apply(this, arguments); EXR = new Uint8Array(N); for (let u = 0; u < N; u++) for (let k = 0; k < 6; k++) if (EX[u * 6 + k] & 3) { EXR[u] = 1; const v = NB[u * 6 + k]; if (v >= 0) EXR[v] = 1; } ICE_KEY = ''; return r; }; }
// v0.31.3 (the owner, 30 Nov 2026: why do the boats still sail on a frozen river?): the year's trade is reckoned over the
// whole year, and boats sail in the months the water is open; but the picture of one season should show no ship on ice.
// The waters frozen in the season shown, for the ships and boats in motion (26):
let ICE_NOW = null, ICE_NOWK = '';
function iceNowSet() {
  if (!clSeas) return null; const A = climEnsure(), SE = A.seas; if (!SE || !A.S) return null; const k = SE.findIndex(s => s.id === clSeas); if (k < 0) return null;
  const near = iceNear(), key = clSeas + '|' + A.stamp + '|' + ICE_NKEY; if (key === ICE_NOWK) return ICE_NOW; ICE_NOWK = key;
  const f = new Uint8Array(N); let any = 0;
  for (let i = 0; i < N; i++) { const b = eff(i), w = isW(b); if (!w && !NAVR[i] && !(EXR && EXR[i])) continue; const thr = iceThr(b, w ? near.d[i] : 0); if (thr === -Infinity) continue; if (iceT(A, k, i, near) < thr) { f[i] = 1; any++; } }
  return (ICE_NOW = any ? f : null);
}
// a town's waters: how much of the year its fishing lies under ice
function iceTown(cities, own) { for (const c of cities) c.ice = 0; const s = new Float64Array(cities.length), n = new Float64Array(cities.length);
  for (let i = 0; i < N; i++) { const k = own[i]; if (k < 0 || !(isW(eff(i)) || NAVR[i])) continue; s[k] += ICEF[i]; n[k]++; }
  cities.forEach((c, k) => { c.ice = n[k] ? s[k] / n[k] : 0; }); }
const ICE_FISHG = new Set(['lakefish', 'seafish', 'shellfish']);
const iceFish = (c, g) => ICE_FISHG.has(g) && c.ice > 0 ? 1 - TU('iceFish') * c.ice : 1;

// ---- to the eye: frozen waters in the season's surface ----
function iceDraw(c, A, k, near) {
  const lake = [], rim = [], sea = [], seaRim = [];
  for (let i = 0; i < N; i++) { const b = eff(i); if (!isW(b)) continue; const T = iceT(A, k, i, near); if (isNaN(T)) continue;
    if (isSea(b)) { if (near.d[i] > ICE_COAST) continue; if (T < ICE_SEA_T) sea.push(i); else if (T < ICE_T) seaRim.push(i); }
    else if (T < ICE_T) lake.push(i); else if (T < 0) rim.push(i); }
  const fill = (L, a, col) => { if (!L.length) return; c.globalAlpha = a; c.fillStyle = col; c.beginPath(); for (const i of L) hexPath(c, i, 1.03); c.fill(); };
  fill(rim, 0.35, 'rgb(214,232,242)'); fill(seaRim, 0.3, 'rgb(214,232,242)'); fill(lake, 0.85, 'rgb(222,236,245)'); fill(sea, 0.75, 'rgb(222,236,245)');
  c.globalAlpha = 1; return lake.length + sea.length;
}

// the rivers carry the boats' lanes drawn over them, so their ice is laid in a sheet of its own, over the lanes
let iceRivCv = null, iceRivKey = '', iceRivAny = false;
function iceRivSheet() {
  if (!surfOn || !clSeas) return null; const A = climEnsure(), SE = A.seas; if (!SE || !A.S) return null; const k = SE.findIndex(s => s.id === clSeas); if (k < 0) return null;
  const key = clSeas + '|' + A.stamp + '|' + RIVSIG + '|' + ED.rivers.length + '|' + ED.rivers.reduce((a, r) => a + r.pts.length, 0) + '|' + painted.size;
  if (key === iceRivKey) return iceRivAny ? iceRivCv : null; iceRivKey = key; iceRivAny = false;
  if (!iceRivCv) { iceRivCv = document.createElement('canvas'); iceRivCv.width = layer.width; iceRivCv.height = layer.height; }
  const c = iceRivCv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, iceRivCv.width, iceRivCv.height); c.setTransform(iceRivCv.width / G.w, 0, 0, iceRivCv.height / G.h, 0, 0);
  // the rivers: a white-blue stroke over each stretch that lies frozen, a thin rim where the cold only begins
  c.lineCap = 'round'; c.lineJoin = 'round'; let n = 0;
  const lines = []; for (const r of BRIV) for (const u of riverRuns(r)) lines.push({ q: u.q, w: r.w }); for (const r of ED.rivers) { const d = RDER.get(r.id); if (d) lines.push({ q: d.q, w: d.w }); }
  for (const L of lines) for (let j = 0; j + 1 < L.q.length; j++) {
    const a = L.q[j], b = L.q[j + 1], h = hexAt((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); if (h < 0 || isW(eff(h))) continue; const T = A.S[k].t[h]; if (!(T < 0)) continue;
    if (T < ICE_T) { c.globalAlpha = 0.8; c.strokeStyle = 'rgb(140,172,198)'; c.lineWidth = L.w + 2; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }   // the banks
    c.globalAlpha = T < ICE_T ? 1 : 0.55; c.strokeStyle = 'rgb(214,231,244)'; c.lineWidth = T < ICE_T ? L.w + 0.9 : Math.max(0.8, L.w * 0.5); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); n++;
  }
  c.globalAlpha = 1; iceRivAny = n > 0; return iceRivAny ? iceRivCv : null;
}
// laid on the ground with the season's snow, so the roads and their bridges run over the ice (v0.31.4, the owner, 30 Nov
// 2026: the roads above the water and the ice); since v0.31.3 no boat is drawn on a frozen stretch in any case
{ const og = drawOverGround; drawOverGround = function (c, w, h, live) { if (og) og(c, w, h, live); if (mode !== 'river' && mode !== 'terrain') { const s = iceRivSheet(); if (s) { c.globalAlpha = 1; c.drawImage(s, 0, 0, w, h); } } }; }
{ const sc = setClSeas; setClSeas = function (id) { iceRivKey = ''; sc(id); }; }
