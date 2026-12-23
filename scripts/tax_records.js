/* How long to keep tax records: keep-until date checker. Lumen & Ledger, CC BY 4.0. No tracking.
   Rules: IRS "How long should I keep records?" (page reviewed 30-Jun-2026), IRC 6501(a), 6501(b)(1), 6511(a).
   Conservative by design: the start date is the LATER of the date you filed and the regular due date
   (next business day, plus the 2020/2021 postponed dates), so the checker never says "shred" earlier
   than the law allows. Date arithmetic only; it does not know your state rules or your situation. */
(function (g) {
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(d) { return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()); }
  function mk(y, m, d) { return new Date(Date.UTC(y, m - 1, d)); }
  function parse(s) {
    var m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(String(s || '').trim()); if (!m) return null;
    var y = +m[1], mo = +m[2], d = +m[3], x = mk(y, mo, d);
    return (x.getUTCMonth() === mo - 1 && x.getUTCDate() === d && y >= 1980 && y <= 2100) ? x : null;
  }
  // Add whole years; Feb 29 -> Mar 1 (later date, conservative).
  function addYears(d, n) {
    var y = d.getUTCFullYear() + n, m = d.getUTCMonth(), day = d.getUTCDate(), x = new Date(Date.UTC(y, m, day));
    return x.getUTCMonth() !== m ? new Date(Date.UTC(y, m + 1, 1)) : x;
  }
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function label(d) { return MON[d.getUTCMonth()] + ' ' + d.getUTCDate() + ', ' + d.getUTCFullYear(); }
  // DC Emancipation Day (April 16; Saturday -> Friday 15, Sunday -> Monday 17) moves the federal deadline.
  function emancipation(y) { var d = mk(y, 4, 16), w = d.getUTCDay(); return w === 6 ? mk(y, 4, 15) : (w === 0 ? mk(y, 4, 17) : d); }
  // Later deadlines used for the start date (IR-2018-100: one extra day to April 18, 2018; Notice 2020-23: July 15, 2020; IR-2021-59: May 17, 2021).
  var POSTPONED = { 2017: mk(2018, 4, 18), 2019: mk(2020, 7, 15), 2020: mk(2021, 5, 17) };
  // Regular due date of an individual return (Form 1040) for tax year ty.
  function dueDate(ty) {
    if (POSTPONED[ty]) return POSTPONED[ty];
    var y = ty + 1, d = mk(y, 4, 15), e = emancipation(y);
    while (d.getUTCDay() === 0 || d.getUTCDay() === 6 || d.getTime() === e.getTime()) d = new Date(d.getTime() + 864e5);
    return d;
  }
  var YEARS = { normal: 3, under25: 6, worthless: 7 };
  // rec: {label, kind: 'return'|'property'|'employment', taxYear, filed:'YYYY-MM-DD', paid:'YYYY-MM-DD',
  //       situation: 'normal'|'under25'|'worthless'|'notfiled'|'fraud', sold: true|false}
  // property: taxYear = year you sold it (sold=false -> keep while you own it), filed = date you filed that year's return.
  // employment: filed = later of the date the tax was due or paid.
  function check(rec, today) {
    var r = { label: rec.label || 'Records', kind: rec.kind || 'return' }, t = mk(today.getFullYear(), today.getMonth() + 1, today.getDate());
    var sit = rec.situation || 'normal';
    if (r.kind === 'property' && !rec.sold) { r.status = 'own'; return r; }
    if (r.kind !== 'employment' && (sit === 'notfiled' || sit === 'fraud')) { r.status = 'forever'; return r; }
    var filed = parse(rec.filed), paid = parse(rec.paid), keep, basis;
    if (r.kind === 'employment') {
      if (!filed) { r.status = 'nodate'; return r; }
      keep = addYears(filed, 4); basis = '4 years after the tax was due or paid (later date)';
    } else {
      var ty = parseInt(rec.taxYear, 10);
      if (!(ty >= 1980 && ty <= 2100)) { r.status = 'noyear'; return r; }
      var due = dueDate(ty); r.due = iso(due);
      var start = filed && filed > due ? filed : due;
      r.start = iso(start); r.startIsDue = !(filed && filed > due); r.noFiled = !filed;
      if (filed && filed.getUTCFullYear() <= ty) { r.status = 'badfiled'; return r; }
      var n = YEARS[sit] || 3; keep = addYears(start, n);
      basis = n + ' years from ' + (r.startIsDue ? 'the due date (' + label(due) + ')' : 'the date you filed');
      if (sit === 'normal' && paid) {
        var p2 = addYears(paid, 2);
        if (p2 > keep) { keep = p2; basis = '2 years from the date you paid (later than 3 years from filing)'; }
      }
    }
    r.keep = iso(keep); r.keepLabel = label(keep); r.basis = basis;
    var days = Math.round((keep - t) / 864e5); r.daysLeft = days;
    r.status = days <= 0 ? 'shred' : (days <= 365 ? 'soon' : 'keep');
    return r;
  }
  function checkAll(list, today) {
    var rows = list.map(function (x) { return check(x, today); }), s = { shred: 0, keep: 0, forever: 0, own: 0, unknown: 0, next: null };
    rows.forEach(function (r) {
      if (r.status === 'shred') s.shred++;
      else if (r.status === 'keep' || r.status === 'soon') { s.keep++; if (!s.next || r.keep < s.next.keep) s.next = r; }
      else if (r.status === 'forever') s.forever++;
      else if (r.status === 'own') s.own++;
      else s.unknown++;
    });
    return { rows: rows, summary: s };
  }
  function esc(x) { return String(x).replace(/([,;\\])/g, '\\$1').replace(/\n/g, ' '); }
  function ics(rows, stamp) {
    var L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Lumen & Ledger//Tax records//EN', 'CALSCALE:GREGORIAN'];
    rows.forEach(function (r, i) {
      if (!r.keep || r.status === 'shred') return;
      var d = r.keep.replace(/-/g, ''), nx = iso(new Date(Date.UTC(+d.slice(0, 4), +d.slice(4, 6) - 1, +d.slice(6, 8) + 1))).replace(/-/g, '');
      L.push('BEGIN:VEVENT', 'UID:taxrec-' + i + '-' + d + '@lumen-ledger.github.io', 'DTSTAMP:' + stamp + 'T000000Z',
        'DTSTART;VALUE=DATE:' + d, 'DTEND;VALUE=DATE:' + nx,
        'SUMMARY:' + esc('Tax records: ' + r.label + ' - IRS keep period ends'),
        'DESCRIPTION:' + esc('Federal period from ' + r.basis + '. Before you shred: check state rules, insurers, lenders and property basis records.'),
        'END:VEVENT');
    });
    L.push('END:VCALENDAR'); return L.join('\r\n') + '\r\n';
  }
  g.TaxRecords = { check: check, checkAll: checkAll, dueDate: function (ty) { return iso(dueDate(ty)); }, addYears: function (s, n) { return iso(addYears(parse(s), n)); }, ics: ics, label: function (s) { return label(parse(s)); } };
})(typeof window !== 'undefined' ? window : globalThis);
