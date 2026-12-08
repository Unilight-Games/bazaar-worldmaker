// ---------- the reach of a brush that paints numbers or borders ----------
// The terrain brush has always shown its reach under the pointer. The climate brush and the border brush did not, so a stroke
// was a guess at how far it would go (the owner's note, 23 Nov 2026). Both show it now: the hexes a press here would change,
// tinted by what it would do to them, and the card says the same in words.
let REACH = null;
// v0.23.1: one row of brush sizes for every card that paints (the wild animals, the special zones, the government)
const BRN = ['', '1 ช่อง', '7 ช่อง', '19 ช่อง', '37 ช่อง', '', '', '', '', 'ถังสี'];   // 9: the bucket (v0.48.0, 29zzr)
const brushSeg = (id, n) => `<div class="seg" id="${id}">${[1, 2, 3, 4, FILL].map(k => `<button type="button" data-bn="${k}" aria-pressed="${k === n}"${k === FILL ? ' class="bkt" title="' + FILL_TIP + '"' : ''}>${BRN[k]}</button>`).join('')}</div>`;
// a colour as the reach wants it, "r,g,b", from any colour the page knows (#hex, hsl())
const rgbOf = (() => { let c = null; return col => { if (!c) c = document.createElement('canvas').getContext('2d'); c.fillStyle = '#ececec'; c.fillStyle = col || '#ececec'; const v = c.fillStyle; return /^#[0-9a-f]{6}$/i.test(v) ? [1, 3, 5].map(k => parseInt(v.slice(k, k + 2), 16)).join(',') : '236,236,236'; }; })();
function reachNow() {
  if (!cursor || pinch || !editable || spaceDown || (act && act.k === 'pan')) return null;
  let n = 0, tint = '', land = false;
  if (mode === 'climate' && clTool && CLSTEP[clLayer]) { n = clBrushN; land = true; tint = clTool === 'up' ? '255,138,76' : clTool === 'down' ? '96,176,255' : '236,236,236'; }
  else if (mode === 'econ' && ecoTab === 'states' && ecoPaint != null) { n = ecoBrushN; const s = ECOX.byKey && ECOX.byKey.get(ecoPaint), c = s && /^#[0-9a-f]{6}$/i.test(s.color || '') ? s.color : null; tint = c ? [1, 3, 5].map(k => parseInt(c.slice(k, k + 2), 16)).join(',') : '236,236,236'; }
  else if (mode === 'info' && iptool === 'animal' && wPick && WK[wPick] && wTool !== 'pin') { n = bsize; tint = wTool === 'deny' ? '200,90,80' : rgbOf(WK[wPick].col); }
  else if (mode === 'info' && iptool === 'zone' && szPick) { const z = szById(szPick); n = bsize; tint = szErase ? '236,236,236' : rgbOf(z && z.col); }
  else if (admPainting()) {                          // the government brush shows where a press would start: over a community only
    n = ADM.bn; land = true;
    if (ADM.drag && ADM.drag.k === 'brush') tint = ADM.drag.erase ? '236,236,236' : admTint(ADM.drag.tgt);
    else if (ADM.pm === 'erase') tint = '236,236,236';
    else { const [mx, my] = cursor, c = admCityAt(mx, my); if (!c) return null; tint = admTint(admUnitFrom(c, ADM.pt, false)); }
  }
  if (!n) return null;
  const h = hexAt(cursor[0], cursor[1]); if (h < 0) return null;
  const cells = []; for (const i of brushShow(h, n)) if (!land || !isW(eff(i))) cells.push(i);
  // v0.23.1: a state's brush takes every county it touches, whole
  if ((mode === 'econ' && ecoTab === 'states' && ecoPaint != null) || (admPainting() && ADM.pt === 3)) { admReachState(cells); return { h, n, tint, cells, all: cells.length }; }
  // v0.23.1: a duchy or a kingdom takes whole units: the reach shows all of each unit the brush would carry over
  if (admPainting() && ADM.pm !== 'erase' && (ADM.pt === 1 || ADM.pt === 2)) {
    const X = admIndex(), seen = new Set(cells), more = new Set();
    for (const i of cells) { const ch = admChain(i); let x = null; for (let t = ADM.pt - 1; t >= 0 && !x; t--) x = ch[t]; if (x && !more.has(x.id)) { more.add(x.id); for (const j of X.hexes.get(x.id) || []) if (!seen.has(j)) { seen.add(j); cells.push(j); } } }
    return { h, n, tint, cells, all: cells.length };
  }
  return { h, n, tint, cells, all: fillCount(h, n) };
}
const __drawReach = draw;
draw = function () {
  __drawReach();
  REACH = reachNow(); if (!REACH) return;
  const px = 1 / view.s;
  ctx.save(); ctx.setTransform(dpr * view.s, 0, 0, dpr * view.s, dpr * view.x, dpr * view.y);
  if (REACH.cells.length) {
    ctx.beginPath(); for (const i of REACH.cells) hexPath(ctx, i, 1);
    ctx.fillStyle = `rgba(${REACH.tint},.3)`; ctx.fill();
    ctx.lineWidth = 1.5 * px; ctx.strokeStyle = 'rgba(255,244,214,.95)'; ctx.stroke();
  }
  if (REACH.cells.length < REACH.all) {              // the part of the brush that lies on water, where the climate brush changes nothing
    ctx.beginPath(); { const inR = new Set(REACH.cells); for (const i of brushShow(REACH.h, REACH.n)) if (!inR.has(i)) hexPath(ctx, i, 1); }
    ctx.setLineDash([3 * px, 3 * px]); ctx.lineWidth = 1 * px; ctx.strokeStyle = 'rgba(255,244,214,.45)'; ctx.stroke(); ctx.setLineDash([]);
  }
  ctx.restore();
};
// one more line on the climate card while a brush is in hand: what a press here would do, and to how many hexes
function clReachNote() {
  if (mode !== 'climate' || !clTool || !editable) return '';
  const st = CLSTEP[clLayer]; if (!st) return '<div class="m">ชั้นนี้คิดจากชั้นอื่น แปรงแก้ตรง ๆ ไม่ได้</div>';
  const r = reachNow(), k = r ? r.cells.length : 0;
  return `<div class="s">แปรงตรงนี้${clTool === 'clear' ? 'คืนค่าที่ระบบคิดให้' : (clTool === 'up' ? 'เพิ่ม ' : 'ลด ') + st[0] + ' ' + st[1] + ' ต่อช่อง'} ${k ? 'ใน ' + k + ' ช่อง' : 'แต่ใต้แปรงเป็นน้ำทั้งหมด จึงไม่มีช่องให้แก้'}</div>`;
}
// the card keeps its place when the map's box changes size
const __refitTip = refit; refit = function () { __refitTip(); tipPlace(); };
// the room's owner asks to be taken to where a friend is working
function lookAt(x, y) {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return;
  const r = cv.getBoundingClientRect();
  view.s = Math.max(view.s, Math.min(fitS * 6, fitS * 2.2));
  view.x = padL() + (r.width - padL() - padR()) / 2 - x * view.s; view.y = r.height / 2 - y * view.s; clampView(); requestDraw();
}
