/* statutory due dates, FY 2026-27, before extensions. Check: pending */
(function (root) {
  var MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var pad = function (n) { return (n < 10 ? '0' : '') + n; }, D = [];
  for (var i = 0; i < 12; i++) {
    var m = (3 + i) % 12, y = i < 9 ? 2026 : 2027, prev = MON[(m + 11) % 12], at = y + '-' + pad(m + 1) + '-';
    D.push(i === 0 ? { date: '2026-04-30', label: 'TDS deposit (March)' } : { date: at + '07', label: 'TDS deposit (' + prev + ')' });
    D.push({ date: at + '11', label: 'GSTR-1 (' + prev + ')' }, { date: at + '20', label: 'GSTR-3B (' + prev + ')' });
  }
  [['2026-05-31', 'TDS return (January to March)'], ['2026-07-31', 'TDS return (April to June)'], ['2026-10-31', 'TDS return (July to September)'], ['2027-01-31', 'TDS return (October to December)'],
   ['2026-06-15', 'Advance tax, first instalment'], ['2026-09-15', 'Advance tax, second instalment'], ['2026-12-15', 'Advance tax, third instalment'], ['2027-03-15', 'Advance tax, last instalment'],
   ['2026-08-31', 'Income-tax return (business, no audit)'], ['2026-09-30', 'Tax audit report'], ['2026-10-31', 'Income-tax return (audit cases)'], ['2026-12-31', 'GSTR-9 annual return']
  ].forEach(function (p) { D.push({ date: p[0], label: p[1] }); });
  D.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
  root.DUE_DATES = D;
  root.dayIndex = function (day) { return Math.round((Date.parse(day + 'T00:00:00Z') - Date.parse('2026-04-01T00:00:00Z')) / 864e5); };
  root.weekLoad = function (dates) { var w = []; for (var k = 0; k < 53; k++) w.push(0); dates.forEach(function (d) { w[Math.floor(root.dayIndex(d.date) / 7)]++; }); return w; };
  root.dueOn = function (dates, day) { return dates.filter(function (d) { return d.date === day; }).map(function (d) { return d.label; }); };
})(typeof window !== 'undefined' ? window : this);
