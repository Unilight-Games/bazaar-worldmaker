// ---------- the bucket (v0.48.0) ----------
// The owner, 7 Dec 2026: a paint bucket in every brush; pour it and the hexes of one kind that touch the one poured on become
// the kind in hand. The bucket is a ninth size of brush (FILL, 15-tools) beside 1, 7, 19 and 37 hexes: the brush's own
// painting does the rest, so what a bucket changes is undone, saved and sent to the room as a stroke is. A press pours once;
// dragging after it pours nothing more.
// What "of one kind" means is the brush's own: the ground under the ground brush, the feature under the features brush, the
// state under the states brush, a culture, a faith, the peoples of a hex, a people's wild land, a special zone, an animal's
// range, a good's area, and under the climate brush the band of the layer in view (as wide as one step of the brush). The
// brushes that paint land alone stop at the water; the ground, the features, the states and the zones flow over it.
// The government's brush starts from a community, as it always did: poured, it fills the land around the community that no
// unit of that tier holds yet, within the community's state; poured to erase, the unit's land that touches the hex pressed.
const FILL_SHOW = 4000;                            // the most hexes the pointer's preview outlines (the nearest first)
function fillSpec(h) {
  const land = f => i => isW(eff(i)) ? '~' : f(i);
  if (mode === 'terrain') {
    if (typeof edgePick !== 'undefined' && edgePick != null) return null;
    if (featPick != null) return { key: i => ECO.feat[i] || '.' };
    return { key: i => eff(i) };
  }
  if (mode === 'climate') {
    if (!clTool || !CLSTEP[clLayer] || !CLL[clLayer]) return null; const A = climEnsure(), step = CLSTEP[clLayer][0], L = CLL[clLayer];
    return { key: land(i => String(Math.round(L.v(A, i) / step))) };
  }
  if (mode === 'econ') {
    if (ecoTab === 'states') return { key: i => ECO.cells[i] || '.' };
    if (ecoTab === 'cul' || ecoTab === 'rel') { const a = belCells(ecoTab); return { key: land(i => a[i] || '') }; }
    if (ecoTab === 'kin') {
      if (KINW.pick) { const S = new Set(ECO.kinw[KINW.pick] || []); return { key: land(i => S.has(i) ? 'w' : '') }; }
      return { key: land(i => ECO.kinc[i] || '') };
    }
    if (ecoTab === 'adm') {
      const d = ADM.drag, tier = d ? d.tier : ADM.pt, at = i => { const u = admLevelAt(i, tier); return u ? (u.st ? 'S:' + u.st.id : u.id) : ''; };
      if (d && d.tgt && d.tgt !== '.') return { key: land(i => (at(i) ? 'held' : 'free') + '|' + ECO.cells[i]), ref: 'free|' + ECO.cells[h] };
      return { key: land(at) };
    }
    if (ecoTab === 'goods' && typeof whereTarget === 'function') {
      const T = whereTarget(), w = T && whGet(T), c = w && whereClean(w); if (!c) return { key: () => 'in' };
      const S = whereSuit(whereEff(c)).s; return { key: i => S[i] > 0 ? 'in' : 'out' };
    }
    return null;
  }
  if (mode === 'info') {
    if (iptool === 'zone') return { key: i => ECO.szc[i] || '' };
    if (iptool === 'animal' && wPick) { const A = ECO.wadd[wPick], D = ECO.wdeny[wPick]; return { key: i => A && A.has(i) ? 'a' : D && D.has(i) ? 'd' : '' }; }
    return null;
  }
  return null;
}
// the hexes the bucket fills from h, nearest first; h itself always
function fillRegion(h) {
  if (!(h >= 0 && h < N)) return [];
  const S = fillSpec(h); if (!S) return [h];
  const ref = S.ref != null ? S.ref : S.key(h), seen = new Uint8Array(N), out = [h]; seen[h] = 1;
  for (let q = 0; q < out.length; q++) { const u = out[q]; for (let j = 0; j < 6; j++) { const v = NB[u * 6 + j]; if (v < 0 || seen[v]) continue; seen[v] = 1; if (S.key(v) === ref) out.push(v); } }
  return out;
}
// what the pointer shows before a press: the same region, kept a moment while the pointer stays in it, and outlined only near
// the pointer when it is very large
const FILLC = { at: 0, tool: '', set: null, list: null };
__on(window, 'pointerup', () => { FILLC.set = null; }, true);
__on(window, 'keydown', () => { FILLC.set = null; }, true);
function brushShow(h, n) {
  if (n !== FILL) return brush(h, n);
  const tool = mode + '|' + ecoTab + '|' + (typeof iptool !== 'undefined' ? iptool : '') + '|' + clLayer + '|' + (featPick || '') + '|' + (KINW.pick || '');
  if (!(FILLC.set && FILLC.tool === tool && FILLC.set.has(h) && performance.now() - FILLC.at < 1500)) { const L = fillRegion(h); FILLC.set = new Set(L); FILLC.list = L; FILLC.tool = tool; FILLC.at = performance.now(); }
  return FILLC.list.length > FILL_SHOW ? FILLC.list.slice(0, FILL_SHOW) : FILLC.list;
}
const fillCount = (h, n) => n === FILL ? (brushShow(h, n), FILLC.list.length) : brush(h, n).length;
