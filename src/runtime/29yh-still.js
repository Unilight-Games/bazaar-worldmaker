// ---------- the year worked again with nothing changed gives the same numbers (v0.48.0) ----------
// The owner, 7 Dec 2026, took the recommendation: working the year again with nothing changed must give the same numbers. A
// working reads what the one before it left: the last prices (the heating's wood or coal, 29zzi; the ships a port has, 29zzj),
// the loads each line carried (29zzj), the garrisons' needs (29w). So each working moved them on, and where a load rides a line
// all or nothing they never came to rest: on Gresland, with nothing changed, a community's income went up and down by a
// quarter from one working to the next. Holding the lines and splits that swing (29zzj, 29zzi) made it rarer; on a map of 397
// lines that push on each other it still went on.
// So a working moves the kept state on only when the map has changed since the last one that did: the documents of the map,
// the economy and the climate, the modifiers switched off, the timeline's year. With nothing changed, it starts from the very
// state that one started from: the same last results, the same loads and splits, the same needs of the garrisons, and so it
// gives the same numbers. Any edit, the owner's or a friend's in the room, moves the kept state on once. The first working of a
// map runs once unseen before the one shown, so what is kept is filled from the start.
// The timeline's years in between move it on at every working as before: they are a history. The year on show is held like
// any other (its number is part of what counts as a change).
var STILL = { sig: null, snap: null, step: true, held: false, hit: 0, miss: 0, warm: false };
function stillSig() {
  let s = ''; for (const k of Object.keys(DOCS)) { try { s += k + JSON.stringify(serial(k)); } catch (err) { s += k + '?'; } }
  for (const k of ['eco', 'clim']) if (SIDE[k]) { try { s += k + SIDE[k].ser(); } catch (err) { s += k + '?'; } }
  s += '|' + [...HOOK.off].sort().join(',') + '|' + TL.on + ':' + TL.cur + '|' + (WHATIF ? JSON.stringify(WHATIF) : '');
  let h1 = 0x811c9dc5, h2 = 0x1b873593; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 0x01000193); h2 = Math.imul(h2 ^ c, 0x5bd1e995); }
  return s.length + ':' + (h1 >>> 0).toString(36) + (h2 >>> 0).toString(36);
}
// the start of a working under a number not used before: what is kept by the number of the working (fuel prices, the towns of
// a government, the lands of a city) is then worked out for this working, never taken from one before an edit
const stillFresh = E => E ? Object.assign(Object.create(Object.getPrototypeOf(E)), E, { ver: (ECON ? ECON.ver : 0) + 1 }) : E;
const stillCopy = M => { const o = new Map(); for (const [k, v] of M) o.set(k, { ...v }); return o; };
const stillPut = (M, S) => { M.clear(); for (const [k, v] of S) M.set(k, { ...v }); };
// the public works a state paid for last year make its roads cheaper this year (29m); each working writes them into the
// same record it read them from, so the record is copied, and the working that moved on cannot change where the next starts
// three more that a working leaves for the next, found on Gresland (the test maps never showed them): the price of a person
// carried as a good (29g socYear sets it at the end of the year, and the next year's trade reads it), each community's classes
// by people (29zzg, read when hunger and plague are shared out between the peoples of a mixed community), and what each town
// could keep of fresh food (29zzo: a trader weighs the spoilage by the seller's keeping of last year). The last made two
// recalculations after every edit on Gresland differ by up to 5% before they held.
const stillFisc = F => F && F.pub instanceof Map ? Object.assign({}, F, { pub: new Map(F.pub) }) : F;
{
  const ec = econCompute;
  // held: the working goes through the rule above (the garrisons' wrapper, 29w, asks no rounds after a held working)
  econCompute = function () {
    const h0 = STILL.held;
    if (tlQuiet || simLag || !HOOK.on('stillYear')) { STILL.step = true; STILL.sig = null; STILL.snap = null; STILL.held = false; try { return ec.apply(this, arguments); } finally { STILL.held = h0; } }
    STILL.held = true;
    try { return still.apply(this, arguments); } finally { STILL.held = h0; }
  };
  const still = function () {
    const sig = stillSig();
    if (sig !== STILL.sig || !STILL.snap) {        // something changed: move on, from here
      // the first working of a map starts with nothing kept (no loads, no splits, no last prices): it is shown, and the working
      // after it, asked for at once, moves on once more from what it left, so that what the map then shows, and every working
      // that starts again from it, has them. Two workings with the page drawn between them, not one freeze of both (on Gresland
      // 3.7 seconds in one piece when they ran back to back).
      const fill = !STILL.warm && !LOADS.size; if (fill) STILL.warm = true;
      STILL.sig = fill ? null : sig; STILL.step = true; STILL.miss++;
      STILL.snap = { E: ECON, loads: stillCopy(LOADS), fuel: stillCopy(FUELMEM), fuelPx, army: ARMY, buy: BUYBOOK, soc: SOC, fisc: stillFisc(FISC), prosy: PROSY, raid: RAID, health: HEALTH, hstate: HSTATE, dyn: DYN, dynmove: DYNMOVE, labor: ECAT.labor ? ECAT.labor.v : null, kcls: new Map(KCLS), fresh: FRESH.town };
      ECON = stillFresh(ECON);
      const r = ec.apply(this, arguments);
      if (fill) scheduleEcon(120);
      return r;
    }
    // nothing changed: from the same start as the last working that moved on
    const S = STILL.snap; STILL.step = false; STILL.hit++;
    ECON = stillFresh(S.E); stillPut(LOADS, S.loads); stillPut(FUELMEM, S.fuel); fuelPx = S.fuelPx; ARMY = S.army; BUYBOOK = S.buy;
    SOC = S.soc; FISC = stillFisc(S.fisc); PROSY = S.prosy; RAID = S.raid; HEALTH = S.health; HSTATE = S.hstate; DYN = S.dyn; DYNMOVE = S.dynmove;
    if (S.labor != null && ECAT.labor) ECAT.labor.v = S.labor; KCLS.clear(); for (const [k, v] of S.kcls) KCLS.set(k, v); FRESH.town = S.fresh;
    try { return ec.apply(this, arguments); } finally { STILL.step = true; }
  };
}
