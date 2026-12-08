// ---------- the economy at work, and a pause (v0.48.0) ----------
// The owner, 7 Dec 2026, took the first proposal of the audit for ease of use (the economy freezes the page for two seconds on
// a map of 180 communities, and nothing said so). Beside the save status:
//   - a word while the year waits to be worked out or is being worked out, and the figures of the economy and trade panels
//     faded until it is done, for until then they are the figures of before the edit;
//   - a button that pauses the working: edit many things one after another without a freeze after each, then go on and the
//     year is worked out once for all of them. The pause is this page's alone (a friend in the room works the year on their own
//     page) and ends with the map.
// The timeline's years in between are worked out as before, paused or not: a year asked for is a year the owner wants to see.
{
  const box = document.createElement('span'); box.className = 'ebusy'; box.id = 'ecoBusy';
  box.innerHTML = '<span class="ebtxt" role="status" aria-live="polite"></span><button type="button" class="ebp" id="ecoPause" aria-pressed="false"></button>';
  const txt = box.firstChild, btn = box.lastChild; let said = null;
  const busyUpd = () => {
    const st = $('status'); if (st && box.previousElementSibling !== st) st.after(box);
    box.hidden = readOnly || !editable;
    const t = econPaused ? (econDirty ? 'พักการคิดไว้ มีงานแก้รอคิด' : 'พักการคิดเศรษฐกิจไว้') : econDirty && editable ? 'กำลังคิดเศรษฐกิจ' : '';
    if (t !== said) { txt.textContent = t; said = t; }
    box.classList.toggle('on', !!t); box.classList.toggle('paused', econPaused);
    btn.textContent = econPaused ? 'คิดต่อ' : 'พักการคิด'; btn.setAttribute('aria-pressed', econPaused ? 'true' : 'false');
    btn.title = econPaused ? 'คิดเศรษฐกิจครั้งเดียวจากงานแก้ทั้งหมดที่รอไว้' : 'พักการคิดเศรษฐกิจไว้ระหว่างแก้หลายอย่างต่อกัน ตัวเลขที่เห็นระหว่างพักเป็นของก่อนแก้ กดคิดต่อแล้วจะคิดครั้งเดียว';
    document.body.classList.toggle('ecostale', econDirty && editable && !readOnly);
  };
  const econPause = on => { on = !!on; if (on === econPaused) return; econPaused = on; if (!on && econDirty) scheduleEcon(0); busyUpd(); };
  btn.addEventListener('click', () => econPause(!econPaused));
  { const se = scheduleEcon; scheduleEcon = function () { const r = se.apply(this, arguments); busyUpd(); return r; }; }
  { const ec = econCompute; econCompute = function () { try { return ec.apply(this, arguments); } finally { busyUpd(); } }; }
  { const st = status; status = function () { st(); busyUpd(); }; }
  __offs.push(() => { box.remove(); document.body.classList.remove('ecostale'); });
  var ECOBUSY = { upd: busyUpd, pause: econPause, text: () => txt.textContent, shown: () => !box.hidden };
  busyUpd();
}
