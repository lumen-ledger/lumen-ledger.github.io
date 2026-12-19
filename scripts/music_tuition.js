/* Music lesson monthly tuition calculator - Lumen & Ledger - MIT License */
(function (root) {
  'use strict';
  function num(v, lo, hi, d) { v = +v; if (!isFinite(v)) v = d; return Math.max(lo, Math.min(hi, v)); }
  function r2(x) { return Math.round(x * 100 + 1e-9) / 100; }
  // p: {rate30, weeksOff, flexWeeks, months, surchargePct, feesPerYear, roundUp, students:{m30,m45,m60}}
  function calc(p) {
    var rate30 = num(p.rate30, 0, 1000, 0);
    var off = Math.floor(num(p.weeksOff, 0, 51, 0));
    var flex = Math.floor(num(p.flexWeeks, 0, 51, 0));
    var lessons = Math.max(0, 52 - off - flex);
    var months = Math.floor(num(p.months, 1, 12, 12));
    var sur = num(p.surchargePct, 0, 50, 0);
    var fees = num(p.feesPerYear, 0, 10000, 0);
    var st = p.students || {};
    var mult = { m30: 1, m45: 1.5, m60: 2 };
    var rows = {};
    var gross = 0, nStudents = 0;
    Object.keys(mult).forEach(function (k) {
      var annualTuition = lessons * rate30 * mult[k];
      var annual = annualTuition * (1 + sur / 100) + fees;
      var monthly = annual / months;
      if (p.roundUp) monthly = Math.ceil(monthly - 1e-9);
      var billed = monthly * months;
      var n = Math.floor(num(st[k], 0, 500, 0));
      rows[k] = {
        rate: r2(rate30 * mult[k]), annualTuition: r2(annualTuition), monthly: r2(monthly),
        billedPerYear: r2(billed), perLesson: lessons ? r2(billed / lessons) : 0, students: n
      };
      gross += billed * n; nStudents += n;
    });
    var byMonths = [9, 10, 11, 12].map(function (m) {
      var a = lessons * rate30 * (1 + sur / 100) + fees;
      var mo = a / m; if (p.roundUp) mo = Math.ceil(mo - 1e-9);
      return { months: m, monthly30: r2(mo) };
    });
    return { lessons: lessons, months: months, rows: rows, byMonths: byMonths,
      studentsTotal: nStudents, grossPerYear: r2(gross), grossPerBillingMonth: r2(gross / months) };
  }
  var api = { calc: calc };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.MusicTuition = api;
})(this);
