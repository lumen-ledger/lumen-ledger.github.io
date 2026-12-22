/* Startup costs deduction calculator (IRC 195) - Lumen & Ledger - MIT License */
(function (root) {
  'use strict';
  function num(v) { v = +v; return isFinite(v) && v > 0 ? Math.min(v, 1e10) : 0; }
  function r2(x) { return Math.round(x * 100 + (x >= 0 ? 1e-6 : -1e-6)) / 100; }
  // p: {spent, property, month (1-12), year}
  // IRC 195(b)(1): immediate deduction = lesser of startup costs or $5,000 reduced by the excess over $50,000;
  // remainder ratably over 180 months beginning with the month the active business begins (calendar tax year assumed).
  function calc(p) {
    var o = {};
    o.spent = r2(num(p.spent));
    o.property = r2(Math.min(num(p.property), o.spent));
    o.costs = r2(o.spent - o.property);
    var m = Math.floor(+p.month); if (!(m >= 1 && m <= 12)) m = 1;
    var y = Math.floor(+p.year); if (!(y >= 1900 && y <= 2200)) y = 2026;
    o.month = m; o.year = y;
    o.reduction = r2(Math.max(0, o.costs - 50000));
    o.cap = r2(Math.max(0, 5000 - o.reduction));
    o.immediate = r2(Math.min(o.costs, o.cap));
    o.remainder = r2(o.costs - o.immediate);
    o.monthly = r2(o.remainder / 180);
    o.phase = o.costs > 55000 ? 'none' : (o.costs > 50000 ? 'reduced' : 'full');
    o.schedule = [];
    var left = 180, first = 13 - m, done = 0, yr = y;
    while (left > 0) {
      var months = yr === y ? Math.min(first, left) : Math.min(12, left);
      left -= months;
      var amt = left === 0 ? r2(o.remainder - done) : r2(o.remainder * (180 - left) / 180 - done);
      done = r2(done + amt);
      o.schedule.push({ year: yr, months: months, amort: amt, total: r2(amt + (yr === y ? o.immediate : 0)) });
      yr++;
    }
    o.firstYear = o.schedule[0].total;
    o.lastYear = o.schedule[o.schedule.length - 1].year;
    return o;
  }
  var api = { calc: calc };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.StartupCosts = api;
})(this);
