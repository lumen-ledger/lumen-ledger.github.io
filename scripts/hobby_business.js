/* Hobby vs business tax comparison - Lumen & Ledger - MIT License */
(function (root) {
  'use strict';
  function num(v) { v = +v; return isFinite(v) && v > 0 ? Math.min(v, 1e9) : 0; }
  function pct(v) { v = +v; return isFinite(v) && v > 0 ? Math.min(v, 60) / 100 : 0; }
  function r2(x) { return Math.round(x * 100 + (x >= 0 ? 1e-6 : -1e-6)) / 100; }
  var SE_BASE = 0.9235, SE_RATE = 0.153, SE_MIN = 400;
  // Business (Schedule C): profit = receipts - COGS - expenses. SE tax on 92.35% of profit
  // if that is >= $400 (Schedule SE instructions); half of SE tax is an adjustment to income.
  // A loss reduces other taxable income at the marginal rate (simplified: no loss limits).
  function business(receipts, cogs, exp, rate) {
    var profit = receipts - cogs - exp;
    var nese = profit > 0 ? profit * SE_BASE : 0;
    var se = nese >= SE_MIN ? nese * SE_RATE : 0;
    var taxable = profit - se / 2;
    var inc = taxable * rate;
    return { profit: profit, se: se, halfSe: se / 2, incomeTax: inc, total: se + inc };
  }
  // Hobby (Schedule 1 line 8j): gross income = receipts minus COGS if the seller consistently
  // does so (Reg. 1.183-1(e)); hobby expenses are miscellaneous itemized deductions (Pub 529):
  // generally not deductible, so 0 here. No SE tax.
  function hobby(receipts, cogs, useCogs, rate) {
    var income = Math.max(0, receipts - (useCogs ? cogs : 0));
    return { income: income, incomeTax: income * rate, total: income * rate };
  }
  function calc(p) {
    var receipts = num(p.receipts), cogs = num(p.cogs), exp = num(p.expenses);
    var rate = pct(p.fedRate) + pct(p.stateRate);
    var useCogs = p.useCogs !== false;
    var b = business(receipts, cogs, exp, rate), h = hobby(receipts, cogs, useCogs, rate);
    var o = { receipts: r2(receipts), cogs: r2(cogs), expenses: r2(exp), rate: Math.round(rate * 10000) / 100 };
    o.hobby = { income: r2(h.income), incomeTax: r2(h.incomeTax), total: r2(h.total) };
    o.business = { profit: r2(b.profit), se: r2(b.se), halfSe: r2(b.halfSe), incomeTax: r2(b.incomeTax), total: r2(r2(b.se) + r2(b.incomeTax)) };
    o.diff = r2(o.business.total - o.hobby.total); // > 0: business costs more
    // Break-even: other expenses at which both treatments cost the same (bisection, business
    // total decreases as expenses grow). null if business is cheaper even with 0 expenses.
    var net = receipts - cogs;
    o.breakEven = null;
    if (net > 0 && rate > 0) {
      var f = function (e) { return business(receipts, cogs, e, rate).total - hobby(receipts, cogs, useCogs, rate).total; };
      if (f(0) > 0) {
        var lo = 0, hi = net;
        for (var i = 0; i < 80; i++) { var m = (lo + hi) / 2; if (f(m) > 0) lo = m; else hi = m; }
        o.breakEven = r2(hi);
        o.breakEvenPct = Math.round(hi / receipts * 1000) / 10;
      }
    }
    o.warnings = [];
    if (receipts > 0 && cogs > receipts) o.warnings.push('cogs');
    if (b.profit > 150000) o.warnings.push('wagebase');
    if (rate === 0) o.warnings.push('rate');
    return o;
  }
  var api = { calc: calc, SE_BASE: SE_BASE, SE_RATE: SE_RATE };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.HobbyBusiness = api;
})(this);
