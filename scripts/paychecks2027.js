/* Lumen & Ledger - 2027 paycheck counter (MIT). Pure functions, no I/O. */
(function (root) {
  "use strict";
  var DAY = 86400000;
  // Federal Reserve bank holidays that can move a 2026-12 .. 2028-01 payday (see page sources).
  var HOLIDAYS = {};
  function setHolidays(list) { HOLIDAYS = {}; list.forEach(function (h) { HOLIDAYS[h[0]] = h[1]; }); }
  function parse(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || "").trim());
    if (!m) return null;
    var t = Date.UTC(+m[1], +m[2] - 1, +m[3]);
    var d = new Date(t);
    if (d.getUTCMonth() !== +m[2] - 1) return null;
    return t;
  }
  function iso(t) { return new Date(t).toISOString().slice(0, 10); }
  function dow(t) { return new Date(t).getUTCDay(); }
  function isBusiness(t) { var w = dow(t); return w !== 0 && w !== 6 && !HOLIDAYS[iso(t)]; }
  function adjust(t, rule) {
    if (rule === "none") return t;
    var step = rule === "next" ? DAY : -DAY;
    var g = 0;
    while (!isBusiness(t) && g++ < 10) t += step;
    return t;
  }
  function lastDay(y, m) { return Date.UTC(y, m + 1, 0); }
  function schedule(freq, anchorISO, opts) {
    opts = opts || {};
    var lo = Date.UTC(2026, 10, 15), hi = Date.UTC(2028, 1, 15), out = [];
    if (freq === "weekly" || freq === "biweekly") {
      var a = parse(anchorISO);
      if (a === null) return null;
      var st = (freq === "weekly" ? 7 : 14) * DAY;
      var t = a;
      while (t > lo) t -= st;
      for (; t < hi; t += st) out.push(t);
    } else if (freq === "semimonthly") {
      var d1 = opts.day1 || 15;
      for (var y = 2026; y <= 2028; y++) for (var m = 0; m < 12; m++) {
        var ld = lastDay(y, m);
        out.push(Math.min(Date.UTC(y, m, d1), ld));
        out.push(ld);
      }
    } else if (freq === "monthly") {
      var dd = opts.day1 || 31;
      for (var y2 = 2026; y2 <= 2028; y2++) for (var m2 = 0; m2 < 12; m2++) out.push(Math.min(Date.UTC(y2, m2, dd), lastDay(y2, m2)));
    } else return null;
    return out.filter(function (t) { return t >= lo && t < hi; }).sort(function (x, y) { return x - y; });
  }
  // Returns {count, dates:[{scheduled, paid, moved, holiday}], byMonth[12], extraMonths:[m], spill:[...]}
  function count2027(freq, anchorISO, rule, opts) {
    var s = schedule(freq, anchorISO, opts);
    if (!s) return null;
    var y0 = Date.UTC(2027, 0, 1), y1 = Date.UTC(2028, 0, 1);
    var dates = [], spill = [], byMonth = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    s.forEach(function (t) {
      var p = adjust(t, rule || "prev");
      var rec = { scheduled: iso(t), paid: iso(p), moved: p !== t, holiday: HOLIDAYS[iso(t)] || "" };
      var inS = t >= y0 && t < y1, inP = p >= y0 && p < y1;
      if (inP) { dates.push(rec); byMonth[new Date(p).getUTCMonth()]++; }
      if (inS !== inP) spill.push(rec);
    });
    var normal = { weekly: 4, biweekly: 2, semimonthly: 2, monthly: 1 }[freq];
    var extra = [];
    byMonth.forEach(function (n, i) { if (n > normal) extra.push(i); });
    return { count: dates.length, dates: dates, byMonth: byMonth, extraMonths: extra, spill: spill, normal: normal };
  }
  function perCheck(annual, n) { return n > 0 ? Math.round(annual / n * 100) / 100 : 0; }
  var api = { setHolidays: setHolidays, parse: parse, iso: iso, adjust: adjust, schedule: schedule, count2027: count2027, perCheck: perCheck, isBusiness: isBusiness };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Paychecks2027 = api;
})(this);
