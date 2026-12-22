/* Schedule C Part III cost of goods sold calculator - Lumen & Ledger - MIT License */
(function (root) {
  'use strict';
  function num(v) { v = +v; return isFinite(v) && v > 0 ? Math.min(v, 1e10) : 0; }
  function r2(x) { return Math.round(x * 100 + (x >= 0 ? 1e-6 : -1e-6)) / 100; }
  // p: {begin, purchases, purchaseReturns, personal, labor, materials, other, end, gross, salesReturns, soldCost}
  // Lines follow Schedule C Part III as described in IRS Pub 334 ch. 6 (lines 35-42).
  function calc(p) {
    var o = {};
    o.l35 = r2(num(p.begin));
    o.purchasesNet = r2(num(p.purchases) - num(p.purchaseReturns));
    o.l36 = r2(o.purchasesNet - num(p.personal));
    o.l37 = r2(num(p.labor));
    o.l38 = r2(num(p.materials));
    o.l39 = r2(num(p.other));
    o.l40 = r2(o.l35 + o.l36 + o.l37 + o.l38 + o.l39);
    o.l41 = r2(num(p.end));
    o.l42 = r2(o.l40 - o.l41);
    o.warnings = [];
    if (o.l36 < 0) o.warnings.push('purchases');
    if (o.l42 < 0) o.warnings.push('negative');
    o.gross = r2(num(p.gross));
    o.salesReturns = r2(num(p.salesReturns));
    o.netReceipts = r2(o.gross - o.salesReturns);
    o.grossProfit = r2(o.netReceipts - o.l42);
    o.marginPct = o.netReceipts > 0 ? Math.round(o.grossProfit / o.netReceipts * 10000) / 100 : null;
    var sc = num(p.soldCost);
    o.soldCost = sc ? r2(sc) : null;
    o.gap = sc ? r2(o.l42 - sc) : null;
    return o;
  }
  var api = { calc: calc };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.SchedCCogs = api;
})(this);
