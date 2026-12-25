/* The strip with a year of due dates. It stays hidden on the page until a CA has checked every date in due-dates.js. */
(() => {
  const strip = document.getElementById('yr-strip'), say = document.getElementById('yr-say'); if (!strip) return;
  const load = weekLoad(DUE_DATES), days = [...new Set(DUE_DATES.map(d => d.date))], cells = {};
  const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const nice = day => new Date(day + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
  const today = iso(new Date());
  for (let k = 0; k < 12; k++) {
    const y = k < 9 ? 2026 : 2027, m = (3 + k) % 12, n = new Date(y, m + 1, 0).getDate();
    const box = document.createElement('div'); box.className = 'yr-m'; box.style.setProperty('--n', n);
    const row = document.createElement('div'); row.className = 'yr-d';
    for (let d = 1; d <= n; d++) {
      const day = y + '-' + String(m + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0'), c = document.createElement('i');
      c.dataset.day = day; c.style.setProperty('--w', Math.min(3, load[Math.floor(dayIndex(day) / 7)]));
      if (days.includes(day)) c.className = 'due';
      if (day === today) c.classList.add('now');
      cells[day] = c; row.append(c);
    }
    const l = document.createElement('span'); l.textContent = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')[m];
    box.append(row, l); strip.append(box);
  }
  strip.setAttribute('aria-valuemax', days.length);
  let at = null, pos = Math.max(0, days.findIndex(d => d >= today));
  const line = (b, t) => { const e = document.createElement('b'); e.textContent = b; say.replaceChildren(e, t); };
  const rest = () => { if (at) at.classList.remove('at'); at = null; line(DUE_DATES.length + ' dates in one year.', ' Point at a day to see what is due.'); };
  function show(day) {
    const c = cells[day]; if (!c || c === at) return;
    if (at) at.classList.remove('at'); at = c; c.classList.add('at');
    const due = dueOn(DUE_DATES, day);
    line(nice(day) + '.', ' ' + (due.length ? due.join(', ') + '.' : 'Nothing due.'));
    if (due.length) { pos = days.indexOf(day); strip.setAttribute('aria-valuenow', pos + 1); strip.setAttribute('aria-valuetext', nice(day) + ': ' + due.join(', ')); }
  }
  /* a day is a few pixels wide, so the pointer snaps to a due date within a day either side */
  const near = e => {
    const el = document.elementFromPoint(e.clientX, e.clientY), box = el && el.closest('.yr-m'); if (!box) return null;
    const list = [...box.querySelectorAll('i')], r = box.getBoundingClientRect();
    const k = Math.max(0, Math.min(list.length - 1, Math.floor((e.clientX - r.left) / r.width * list.length)));
    const hit = [k, k - 1, k + 1].map(j => list[j]).find(c => c && c.classList.contains('due'));
    return (hit || list[k]).dataset.day;
  };
  ['pointermove', 'pointerdown'].forEach(t => strip.addEventListener(t, e => { const d = near(e); if (d) show(d); }));
  strip.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && document.activeElement !== strip) rest(); });
  strip.addEventListener('focus', () => { if (!at) show(days[pos]); });
  strip.addEventListener('blur', rest);
  strip.addEventListener('keydown', e => {
    const to = { ArrowRight: pos + 1, ArrowUp: pos + 1, ArrowLeft: pos - 1, ArrowDown: pos - 1, Home: 0, End: days.length - 1 }[e.key];
    if (to === undefined) return; e.preventDefault(); show(days[Math.max(0, Math.min(days.length - 1, to))]);
  });
  rest(); strip.setAttribute('aria-valuenow', pos + 1); strip.setAttribute('aria-valuetext', nice(days[pos]) + ': ' + dueOn(DUE_DATES, days[pos]).join(', '));
})();
