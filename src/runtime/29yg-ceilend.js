// ---------- the ceiling of health, held to the end (v0.48.0) ----------
// The ceiling of health (29zu: 60 with no healer, more with schools of medicine and the like) is reckoned at its place among
// the parts, and the parts added after it went past it: the quality of the table (29zzn, up to +4) and the healer's herbs (+3).
// On Gresland four communities with no healer stood at 60.2 to 61.0 (the old test t92 caught it). The labour's parts (29zzk)
// already kept under it. Here, last of all, what is over the ceiling is taken off the ceiling's own row.
{ const ho = healthOf; healthOf = function (r, k) {
  const H = ho(r, k);
  try {
    const c = r && r.c; if (!c || !HOOK.on('ceilLast') || lockOf('health', c.id)) return H;
    const cap = ceilOf('health', c.id); if (!cap || !(H.score > cap.v + 1e-9)) return H;
    const over = H.score - cap.v, i = H.parts.findIndex(p => p[2] === 'ceil');
    if (i >= 0) H.parts[i][1] = Math.round((H.parts[i][1] - over) * 10) / 10; else H.parts.push([ceilPart('health', cap), -Math.round(over * 10) / 10, 'ceil']);
    H.score = cap.v; return hRedo(H, c.id);
  } catch (err) { console.error('ceiling', err); }
  return H;
}; }
