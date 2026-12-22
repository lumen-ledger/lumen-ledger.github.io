/* School days counter (Lumen & Ledger). Counts instructional days between a first and last day,
   skipping weekends and the days off you list. Pure date arithmetic in UTC; no data leaves the browser. */
(function (g) {
  var DAY = 86400000;
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(t) { var d = new Date(t); return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()); }
  function mk(y, m, d) {
    var t = Date.UTC(y, m - 1, d), x = new Date(t);
    if (x.getUTCFullYear() !== y || x.getUTCMonth() !== m - 1 || x.getUTCDate() !== d) return null;
    return t;
  }
  // Accepts 2027-01-18, 1/18/2027, 01/18/27
  function parseDate(s) {
    s = (s || '').trim(); var m;
    if ((m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/))) return mk(+m[1], +m[2], +m[3]);
    if ((m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4})$/))) { var y = +m[3]; if (y < 100) y += 2000; return mk(y, +m[1], +m[2]); }
    return null;
  }
  // date: 2027-01-18 or 1/18/2027; regex literal (escapes in a string were lost before R839)
  var RE = /^\s*(\d{4}-\d{1,2}-\d{1,2}|\d{1,2}\/\d{1,2}\/\d{2,4})(?:\s*(?:to|through|thru|-|–|—)\s*(\d{4}-\d{1,2}-\d{1,2}|\d{1,2}\/\d{1,2}\/\d{2,4}))?\s*(.*)$/i;
  // One day off or range per line: "2026-12-21 to 2027-01-01 Winter break"
  function parseOff(text) {
    var out = [], errors = [];
    (text || '').split(/\r?\n/).forEach(function (line, i) {
      if (!line.trim() || /^\s*#/.test(line)) return;
      var m = line.match(RE);
      var a = m && parseDate(m[1]), b = m && (m[2] ? parseDate(m[2]) : a);
      if (!m || a === null || b === null || b < a) { errors.push(i + 1); return; }
      out.push({ start: a, end: b, label: (m[3] || '').replace(/^[\s,:;-]+/, '').trim() });
    });
    return { ranges: out, errors: errors };
  }
  function isOff(t, ranges) {
    for (var i = 0; i < ranges.length; i++) if (t >= ranges[i].start && t <= ranges[i].end) return ranges[i];
    return null;
  }
  // weekdays: array of getUTCDay() numbers that are school days (default Mon-Fri)
  function schoolDays(first, last, ranges, weekdays) {
    weekdays = weekdays || [1, 2, 3, 4, 5];
    var out = [];
    if (first === null || last === null || last < first || (last - first) / DAY > 800) return out;
    for (var t = first; t <= last; t += DAY) {
      if (weekdays.indexOf(new Date(t).getUTCDay()) < 0) continue;
      if (isOff(t, ranges)) continue;
      out.push(t);
    }
    return out;
  }
  function plan(o) {
    var first = parseDate(o.first), last = parseDate(o.last), off = parseOff(o.off);
    var r = { errors: off.errors, ranges: off.ranges };
    if (first === null) { r.error = 'first'; return r; }
    if (last === null) { r.error = 'last'; return r; }
    if (last < first) { r.error = 'order'; return r; }
    if ((last - first) / DAY > 800) { r.error = 'long'; return r; }
    var days = schoolDays(first, last, off.ranges, o.weekdays);
    r.total = days.length;
    var n = Math.floor(+o.n || 0);
    r.n = n; r.first = iso(first); r.last = iso(last);
    r.dayN = n >= 1 && n <= days.length ? iso(days[n - 1]) : null;
    if (o.today) {
      var today = parseDate(o.today);
      var done = 0; for (var i = 0; i < days.length; i++) if (days[i] <= today) done++;
      r.today = iso(today); r.done = done; r.left = days.length - done;
      r.isSchoolDay = days.indexOf(today) >= 0;
      r.todayNumber = r.isSchoolDay ? done : null;
    }
    var months = [], idx = {};
    days.forEach(function (t, k) {
      var key = iso(t).slice(0, 7);
      if (!(key in idx)) { idx[key] = months.length; months.push({ month: key, days: 0, from: k + 1, to: k + 1 }); }
      var mo = months[idx[key]]; mo.days++; mo.to = k + 1;
    });
    r.months = months;
    // weekdays lost to the days off (inside the year)
    var weekdays = o.weekdays || [1, 2, 3, 4, 5], lost = 0;
    for (var t = first; t <= last; t += DAY) if (weekdays.indexOf(new Date(t).getUTCDay()) >= 0 && isOff(t, off.ranges)) lost++;
    r.offDays = lost;
    r.days = days.map(iso);
    return r;
  }
  var api = { parseDate: parseDate, parseOff: parseOff, schoolDays: schoolDays, plan: plan, iso: iso };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  g.SchoolDays = api;
})(typeof window !== 'undefined' ? window : this);
