// ---------- every brush shows its reach (v0.27.6) ----------
// The owner (30 Nov 2026): the brush of every card should show how far it reaches. The peoples' brush and the brush of the
// special features did not (the features showed the terrain brush, tinted as terrain). Both join the reach the others show,
// and [ and ] change the size of whichever brush is in hand, starting from its own size.
{
  const rn = reachNow; reachNow = function () {
    const r = rn(); if (r) return r;
    if (!cursor || pinch || !editable || spaceDown || (act && act.k === 'pan')) return null;
    const h = hexAt(cursor[0], cursor[1]); if (h < 0) return null;
    // the peoples: land only, unless taking a people away; the tint of the people, grey when it takes away
    if (mode === 'econ' && ecoTab === 'kin' && (KIN.pick || KIN.erase)) {
      const o = KIN.pick ? kinById(KIN.pick) : null, all = brushShow(h, KIN.n), out = KIN.erase || KIN.pm === 'sub';
      const cells = KIN.erase ? all : all.filter(i => !isW(eff(i))), c = !out && o && /^#[0-9a-f]{6}$/i.test(o.col) ? o.col : null;
      return { h, n: KIN.n, tint: c ? [1, 3, 5].map(k => parseInt(c.slice(k, k + 2), 16)).join(',') : '236,236,236', cells, all: all.length };
    }
    // the special features: only the hexes where the feature may lie are filled; the rest of the brush is drawn dashed
    if (mode === 'terrain' && typeof featPick !== 'undefined' && featPick != null) {
      const all = brushShow(h, bsize), erase = featPick === 'x', k = erase ? null : FK[featPick]; if (!erase && !k) return null;
      const cells = erase ? all : all.filter(i => featOk(k, i));
      return { h, n: bsize, tint: erase ? '236,236,236' : rgbOf(k.col), cells, all: all.length };
    }
    return null;
  };
}
// the brush in hand and its size
function brushNow() {
  if (mode === 'econ' && ecoTab === 'kin') return ['kin', KIN.n];
  if (mode === 'econ' && (ecoTab === 'cul' || ecoTab === 'rel')) return ['bel', BEL.n];
  if (mode === 'econ' && ecoTab === 'states') return ['eco', ecoBrushN];
  if (mode === 'econ' && ecoTab === 'adm') return ['adm', ADM.bn];
  if (mode === 'climate') return ['cl', clBrushN];
  return ['b', bsize];
}
function brushStep(d) {
  const [, cur] = brushNow(), n = clamp(cur + d, 1, 4);
  setBsize(n); BEL.n = n; ecoBrushN = n; ADM.bn = n; KIN.n = n; clBrushN = n;
  flash('แปรง ' + ['', '1 ช่อง', '7 ช่อง', '19 ช่อง', '37 ช่อง'][n]);
  if (mode === 'econ' && ['states', 'adm', 'cul', 'rel', 'kin'].includes(ecoTab)) ecoRender(); else if (mode === 'info') renderInfoCard(); else if (mode === 'climate' && typeof clToolUI === 'function') clToolUI();
  requestDraw();
}
// [ and ] reach the brush in hand before the old handler, which knew only some of them
__on(window, 'keydown', e => {
  if (e.code !== 'BracketLeft' && e.code !== 'BracketRight') return; if (e.ctrlKey || e.metaKey || e.altKey) return;
  const t = e.target; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
  brushStep(e.code === 'BracketRight' ? 1 : -1); e.preventDefault(); e.stopImmediatePropagation();
}, true);

// ---------- income after food (v0.28.0) ----------
// The owner (30 Nov 2026), choice ก: a town's income per head shows beside it what is left once its staple food is paid for. Dear
// grain lifts the farmers' money while the town goes hungry; the second figure shows the hunger the first one hides.
const FOODK = ['grain', 'protein'];
// what the people eat (not what the workshops brew or bake from), at the town's own price
function foodCostOf(E, k) { const c = E.cities[k]; if (!c) return 0; let v = 0; const per = ECO.central.per; for (const cat of FOODK) { if (!ECAT[cat] || !ENEED[cat]) continue; const q = ENEED[cat][c.ki] * c.pop * socNeed(c, cat); v += Math.max(0, q) * ((E.P1[k] && E.P1[k][cat]) || 1) * ECAT[cat].v; } return v * per; }
{ const sa = socApply; socApply = function (rows) { const out = sa(rows), E = ECON; if (E && Array.isArray(out)) out.forEach((r, k) => { if (!r || !(r.people > 0)) return; r.foodC = foodCostOf(E, k); r.incF = r.inc - r.foodC; }); return out; }; }
