// Lumen & Ledger - debt snowball vs avalanche simulator. MIT. No data leaves the browser.
// Model: each month interest = balance * APR/12 (rounded to cents), minimums paid first,
// then the whole remaining budget goes to the target debt in the chosen order.
// Freed-up minimums roll over automatically because the monthly budget stays the same.
(function (root) {
  // tiny nudge so binary-float halves (e.g. 12.345 stored as 12.34499..) round up like Excel ROUND
  function r2(x) { return Math.round((x + (x >= 0 ? 1e-9 : -1e-9)) * 100) / 100; }
  function order(debts, method) {
    var idx = debts.map(function (d, i) { return i; });
    idx.sort(function (a, b) {
      var A = debts[a], B = debts[b];
      if (method === 'avalanche') { if (B.apr !== A.apr) return B.apr - A.apr; return A.bal - B.bal; }
      if (A.bal !== B.bal) return A.bal - B.bal; return B.apr - A.apr;
    });
    return idx;
  }
  // debts: [{name, bal, apr (percent), min}], extra: monthly amount on top of all minimums
  // method 'minimums': each debt pays only its own minimum, no extra and no roll-over (baseline)
  function run(debts, extra, method, maxMonths) {
    maxMonths = maxMonths || 600;
    var roll = method !== 'minimums'; if (!roll) extra = 0;
    var ord = order(debts, method);
    var bal = debts.map(function (d) { return d.bal; });
    var budget = debts.reduce(function (s, d) { return s + d.min; }, 0) + extra;
    var interest = 0, m = 0, closed = debts.map(function () { return 0; });
    var left = function () { return bal.reduce(function (s, b) { return s + b; }, 0); };
    while (left() > 0.005) {
      if (m >= maxMonths) return { ok: false, months: m, interest: r2(interest), closed: closed, order: ord, budget: budget };
      m++;
      var due = bal.map(function (b, i) { return r2(b * (1 + debts[i].apr / 1200)); });
      due.forEach(function (d, i) { interest += d - bal[i]; });
      var mins = due.map(function (d, i) { return Math.min(debts[i].min, d); });
      var pool = roll ? budget - mins.reduce(function (s, x) { return s + x; }, 0) : 0;
      ord.forEach(function (i) {
        var x = Math.max(0, Math.min(due[i] - mins[i], pool)); pool -= x;
        bal[i] = r2(due[i] - mins[i] - x);
        if (bal[i] < 0.005 && !closed[i]) closed[i] = m;
      });
    }
    return { ok: true, months: m, interest: r2(interest), closed: closed, order: ord, budget: budget, paid: r2(debts.reduce(function (s, d) { return s + d.bal; }, 0) + interest) };
  }
  // smallest whole-dollar extra (on top of all minimums) that clears every debt within `months` months
  // with the given method; null if months < 1. Debt-free month is non-increasing in extra, so bisection works.
  function extraFor(debts, method, months) {
    if (!(months >= 1)) return null;
    var fits = function (x) { var r = run(debts, x, method, months); return r.ok && r.months <= months; };
    if (fits(0)) return 0;
    var hi = Math.ceil(debts.reduce(function (s, d) { return s + d.bal * (1 + d.apr / 1200); }, 0)) + 1;
    var lo = 0; // fits(lo) false, fits(hi) true
    while (hi - lo > 1) { var mid = Math.floor((lo + hi) / 2); if (fits(mid)) hi = mid; else lo = mid; }
    return hi;
  }
  var api = { run: run, order: order, extraFor: extraFor };
  if (typeof module !== 'undefined') module.exports = api; else root.DebtPayoff = api;
})(this);
