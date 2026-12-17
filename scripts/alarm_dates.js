/* Smoke and CO alarm replacement date checker. Lumen & Ledger, CC BY 4.0. No tracking.
   Date arithmetic only: replace-by = manufacture month + service life in years (USFA: smoke alarms
   10 years from the manufacture date). No life is assumed for CO or combination alarms. */
(function (g) {
  function ym(s) { var m = /^(\d{4})-(\d{1,2})$/.exec(String(s || '').trim()); if (!m) return null; var y = +m[1], mo = +m[2]; return (mo >= 1 && mo <= 12 && y >= 1970 && y <= 2100) ? { y: y, m: mo } : null; }
  function idx(d) { return d.y * 12 + (d.m - 1); }
  function fromIdx(i) { return { y: Math.floor(i / 12), m: (i % 12) + 1 }; }
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function label(d) { return MON[d.m - 1] + ' ' + d.y; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  // alarm: {where, type: 'smoke'|'co'|'combo', made: 'YYYY-MM', life: years, battery: 'sealed'|'9v'|'backup'|'none', lastBattery: 'YYYY-MM'}
  // today: Date
  function check(alarm, today) {
    var t = { y: today.getFullYear(), m: today.getMonth() + 1 }, ti = idx(t);
    var r = { where: alarm.where || 'Alarm', type: alarm.type || 'smoke' };
    var life = parseFloat(alarm.life);
    if (!(life > 0 && life <= 30)) life = r.type === 'smoke' ? 10 : 0;
    r.life = life;
    var made = ym(alarm.made);
    if (!made) r.status = 'nodate';
    else if (idx(made) > ti) r.status = 'future';
    else if (!life) r.status = 'nolife';
    else {
      var rb = fromIdx(idx(made) + Math.round(life * 12));
      r.replaceBy = rb; r.replaceLabel = label(rb); r.replaceISO = rb.y + '-' + pad(rb.m) + '-01';
      r.monthsLeft = idx(rb) - ti;
      r.ageYears = Math.floor((ti - idx(made)) / 12);
      r.status = r.monthsLeft <= 0 ? 'replace' : (r.monthsLeft <= 12 ? 'soon' : 'ok');
    }
    var b = alarm.battery || 'none';
    if (b === '9v' || b === 'backup') {
      var lb = ym(alarm.lastBattery);
      if (lb) {
        var nb = fromIdx(idx(lb) + 12);
        r.batteryLabel = label(nb); r.batteryISO = nb.y + '-' + pad(nb.m) + '-01';
        r.batteryDue = idx(nb) <= ti;
      } else r.batteryUnknown = true;
    }
    return r;
  }
  function checkAll(list, today) {
    var rows = [], s = { replace: 0, soon: 0, ok: 0, unknown: 0, battery: 0, next: null };
    list.forEach(function (a) {
      var r = check(a, today); rows.push(r);
      if (r.status === 'replace') s.replace++;
      else if (r.status === 'soon') s.soon++;
      else if (r.status === 'ok') s.ok++;
      else s.unknown++;
      if (r.batteryDue || r.batteryUnknown) s.battery++;
      if (r.replaceBy && r.monthsLeft > 0 && (!s.next || idx(r.replaceBy) < idx(s.next.replaceBy))) s.next = r;
    });
    return { rows: rows, summary: s };
  }
  function esc(s) { return String(s).replace(/[\\;,]/g, function (c) { return '\\' + c; }).replace(/[\r\n]+/g, ' '); }
  // iCalendar text: one all-day event per future replace-by date and per battery date, plus a monthly test reminder.
  function ics(rows, today, stamp) {
    var L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Lumen & Ledger//Alarm dates//EN', 'CALSCALE:GREGORIAN'];
    var n = 0;
    function ev(iso, summary, extra) {
      var d = iso.replace(/-/g, '');
      L.push('BEGIN:VEVENT', 'UID:alarm-' + (++n) + '-' + stamp + '@lumen-ledger.github.io', 'DTSTAMP:' + stamp + 'T000000Z',
        'DTSTART;VALUE=DATE:' + d, 'SUMMARY:' + esc(summary));
      if (extra) L.push(extra);
      L.push('END:VEVENT');
    }
    rows.forEach(function (r) {
      if (r.replaceISO && r.monthsLeft > 0) ev(r.replaceISO, 'Replace ' + (r.type === 'co' ? 'CO' : r.type === 'combo' ? 'smoke/CO' : 'smoke') + ' alarm: ' + r.where);
      if (r.batteryISO && !r.batteryDue) ev(r.batteryISO, 'Change alarm battery: ' + r.where, 'RRULE:FREQ=YEARLY');
    });
    var first = new Date(today.getFullYear(), today.getMonth() + 1, 1);
    var t = first.getFullYear() + pad(first.getMonth() + 1) + '01';
    L.push('BEGIN:VEVENT', 'UID:alarm-test-' + stamp + '@lumen-ledger.github.io', 'DTSTAMP:' + stamp + 'T000000Z',
      'DTSTART;VALUE=DATE:' + t, 'SUMMARY:Test smoke and CO alarms (press the test button)', 'RRULE:FREQ=MONTHLY', 'END:VEVENT');
    L.push('END:VCALENDAR');
    return L.join('\r\n') + '\r\n';
  }
  g.AlarmDates = { check: check, checkAll: checkAll, ics: ics, ym: ym };
})(typeof window !== 'undefined' ? window : globalThis);
