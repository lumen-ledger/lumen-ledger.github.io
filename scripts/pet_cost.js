/* First-year pet cost calculator. Lumen & Ledger, CC BY 4.0. No tracking.
   Pure arithmetic on the user's own numbers: no cost is assumed by the script. */
(function (g) {
  function num(v) { var n = parseFloat(String(v == null ? '' : v).replace(/[$,\s]/g, '')); return isFinite(n) && n > 0 ? n : 0; }
  function sum(o) { var t = 0; for (var k in o) t += num(o[k]); return t; }
  function r2(x) { return Math.round(x * 100) / 100; }
  // once/monthly/yearly: {label: amount}. fund: target $, have $ already saved, months to build it.
  function plan(once, monthly, yearly, fund, have, months) {
    var O = sum(once), M = sum(monthly), Y = sum(yearly);
    var target = num(fund), saved = Math.min(num(have), target), n = Math.max(1, Math.round(num(months)) || 12);
    var fundMonthly = target > saved ? (target - saved) / n : 0;
    var fundFirstYear = fundMonthly * Math.min(n, 12);
    var running = M + Y / 12;                       // ongoing cost per month, yearly items spread
    var first = O + 12 * M + Y;                     // spending in the first 12 months
    return {
      once: r2(O), monthly: r2(M), yearly: r2(Y),
      first: r2(first), firstPerMonth: r2(first / 12),
      ongoing: r2(12 * M + Y), ongoingPerMonth: r2(running), perDay: r2((12 * M + Y) / 365),
      sinking: r2(Y / 12), fundMonthly: r2(fundMonthly), fundMonths: target > saved ? n : 0,
      budgetMonthly: r2(running + fundMonthly),     // what to move each month: ongoing + vet fund saving
      firstWithFund: r2(first + fundFirstYear)
    };
  }
  g.PetCost = { plan: plan, num: num };
})(typeof window !== 'undefined' ? window : globalThis);
