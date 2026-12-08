// ---------- the economy at work, and a pause (v0.48.0) ----------
// The owner, 7 Dec 2026, took the first proposal of the audit for ease of use (the economy freezes the page for two seconds on
// a map of 180 communities, and nothing said so):
//   - a word in the save status while the year waits to be worked out or is being worked out, and the figures of the economy
//     and trade panels faded until it is done, for until then they are the figures of before the edit;
//   - a switch on the map that pauses the working: edit many things one after another without a freeze after each, then go on and the
//     year is worked out once for all of them. The pause is this page's alone (a friend in the room works the year on their own
//     page) and ends with the map.
// The timeline's years in between are worked out as before, paused or not: a year asked for is a year the owner wants to see.
{
  // v0.48.0, the same day: the first try put a word and a button of their own after the save status, and at 1,440 pixels wide
  // they pushed the top bar to a second row and took 31 pixels off the map. Now the word is the save status's own (its width is
  // already kept for it, so nothing moves), and the pause is a switch in the row of buttons on the map, beside the sound.
  // A word of the economy stands over a routine word of saving ("รอบันทึก", "กำลังบันทึก", "บันทึกแล้ว"), never over an error,
  // the loading of the map, or a page that only looks.
  const busyText = () => econPaused ? (econDirty ? 'พักการคิดไว้ มีงานแก้รอคิด' : 'พักการคิดเศรษฐกิจไว้') : econDirty && editable && !readOnly ? 'กำลังคิดเศรษฐกิจ' : '';
  const st0 = status;
  status = function () {
    st0(); const el = $('status'), t = busyText(); if (!el || !t || readOnly || !editable || /\bbad\b/.test(el.className)) return;
    el.textContent = t; el.className = 'status busy econ' + (econPaused ? ' paused' : '');
  };
  const busyUpd = () => { status(); document.body.classList.toggle('ecostale', econDirty && editable && !readOnly); if (typeof hudRender === 'function') hudRender(); };
  const econPause = on => { on = !!on; if (on === econPaused) return; econPaused = on; if (!on && econDirty) scheduleEcon(0); busyUpd(); };
  { const se = scheduleEcon; scheduleEcon = function () { const r = se.apply(this, arguments); busyUpd(); return r; }; }
  { const ec = econCompute; econCompute = function () { try { return ec.apply(this, arguments); } finally { busyUpd(); } }; }
  __offs.push(() => { document.body.classList.remove('ecostale'); });
  var ECOBUSY = { upd: busyUpd, pause: econPause, text: busyText, shown: () => !!document.querySelector('#mapbox [data-hud="econ"]') };
  busyUpd();
}
