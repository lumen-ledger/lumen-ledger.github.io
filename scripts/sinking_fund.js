/* Lumen & Ledger - sinking fund per-paycheck calculator (MIT). Pure functions, no I/O. */
(function (root) {
  "use strict";
  var DAY = 86400000;
  function parse(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || "").trim());
    if (!m) return null;
    var t = Date.UTC(+m[1], +m[2] - 1, +m[3]);
    if (new Date(t).getUTCMonth() !== +m[2] - 1) return null;
    return t;
  }
  function iso(t) { return new Date(t).toISOString().slice(0, 10); }
  function lastDay(y, m) { return Date.UTC(y, m + 1, 0); }
  function money(s) {
    if (typeof s === "number") return isFinite(s) ? s : NaN;
    var v = String(s == null ? "" : s).replace(/[$,\s]/g, "");
    if (v === "") return 0;
    return /^-?\d*\.?\d+$/.test(v) ? parseFloat(v) : NaN;
  }
  function r2(x) { return Math.round(x * 100) / 100; }
  // Paydays from the first payday (inclusive) up to `until` (inclusive). Max 10 years.
  function paydays(freq, firstISO, untilISO) {
    var a = parse(firstISO), u = parse(untilISO), out = [];
    if (a === null || u === null) return null;
    if (u - a > 3660 * DAY) u = a + 3660 * DAY;
    if (freq === "weekly" || freq === "biweekly") {
      var st = (freq === "weekly" ? 7 : 14) * DAY;
      for (var t = a; t <= u; t += st) out.push(t);
    } else if (freq === "semimonthly" || freq === "monthly") {
      var d = new Date(a), y = d.getUTCFullYear(), m = d.getUTCMonth();
      for (var i = 0; i < 130; i++) {
        var ld = lastDay(y, m), c = freq === "semimonthly" ? [Math.min(Date.UTC(y, m, 15), ld), ld] : [ld];
        c.forEach(function (x) { if (x >= a && x <= u) out.push(x); });
        if (ld > u) break;
        m++; if (m === 12) { m = 0; y++; }
      }
    } else return null;
    return out;
  }
  // fund: {name, target, saved, due}. A payday on the due date counts (money arrives that day).
  function plan(funds, freq, firstISO) {
    if (parse(firstISO) === null) return { error: "Enter your next payday." };
    var rows = [], total = 0, byMonth = {}, errors = [];
    (funds || []).forEach(function (f, i) {
      var name = String(f.name || "").trim() || "Fund " + (i + 1);
      var target = money(f.target), saved = money(f.saved), due = parse(f.due);
      if (String(f.target || "").trim() === "" && !f.due) return; // empty row
      if (isNaN(target) || target <= 0) { errors.push(name + ": enter the amount you need."); return; }
      if (isNaN(saved) || saved < 0) { errors.push(name + ": 'already saved' must be 0 or more."); return; }
      if (due === null) { errors.push(name + ": enter the date you need the money."); return; }
      var left = Math.max(0, r2(target - saved));
      var pd = paydays(freq, firstISO, f.due) || [];
      var row = { name: name, target: r2(target), saved: r2(saved), left: left, due: iso(due), paydays: pd.length, perCheck: 0, status: "ok" };
      if (left === 0) row.status = "funded";
      else if (pd.length === 0) row.status = "short";
      else {
        // per-check amount rounded UP to the cent so the fund is never short
        row.perCheck = Math.ceil(left / pd.length * 100 - 1e-9) / 100;
        total = r2(total + row.perCheck);
        pd.forEach(function (t) {
          var k = iso(t).slice(0, 7);
          byMonth[k] = r2((byMonth[k] || 0) + row.perCheck);
        });
      }
      rows.push(row);
    });
    var months = Object.keys(byMonth).sort().map(function (k) { return { month: k, amount: byMonth[k] }; });
    var max = months.reduce(function (a, b) { return Math.max(a, b.amount); }, 0);
    return { rows: rows, totalPerCheck: total, months: months, maxMonth: max, errors: errors };
  }
  var api = { parse: parse, paydays: paydays, plan: plan, money: money };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.SinkingFund = api;
})(this);
