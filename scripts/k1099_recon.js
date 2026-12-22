/* Form 1099-K to Schedule C reconciliation - Lumen & Ledger - MIT License */
(function (root) {
  'use strict';
  function num(v) { v = +v; return isFinite(v) && v > 0 ? Math.min(v, 1e10) : 0; }
  function r2(x) { return Math.round(x * 100 + (x >= 0 ? 1e-6 : -1e-6)) / 100; }
  // p: {k1099, nonBusiness, offPlatform, refunds, cogs, fees, postage, otherExp, records}
  // k1099 = sum of box 1a on all Forms 1099-K; nonBusiness = amounts on those forms that are not
  // business sales (personal items, duplicates, errors: handled outside Schedule C);
  // offPlatform = business sales with no 1099-K (cash, own site, platforms that sent none).
  function calc(p) {
    var o = {};
    o.k1099 = r2(num(p.k1099));
    o.nonBusiness = r2(num(p.nonBusiness));
    o.offPlatform = r2(num(p.offPlatform));
    o.line1 = r2(o.k1099 - o.nonBusiness + o.offPlatform);
    o.line2 = r2(num(p.refunds));
    o.line3 = r2(o.line1 - o.line2);
    o.line4 = r2(num(p.cogs));
    o.line5 = r2(o.line3 - o.line4);
    o.fees = r2(num(p.fees));
    o.postage = r2(num(p.postage));
    o.otherExp = r2(num(p.otherExp));
    o.expenses = r2(o.fees + o.postage + o.otherExp);
    o.net = r2(o.line5 - o.expenses);
    o.gapToNet = r2(o.k1099 - o.net);
    o.netPctOf1099 = o.k1099 > 0 ? Math.round(o.net / o.k1099 * 10000) / 100 : null;
    o.warnings = [];
    if (o.line1 < 0) o.warnings.push('line1');
    if (o.nonBusiness > o.k1099) o.warnings.push('nonBusiness');
    if (o.line2 > o.line1 && o.line1 > 0) o.warnings.push('refunds');
    var rec = num(p.records);
    o.records = rec ? r2(rec) : null;
    o.recordsGap = rec ? r2(o.k1099 - rec) : null;
    o.recordsGapPct = rec ? Math.round((o.k1099 - rec) / rec * 10000) / 100 : null;
    return o;
  }
  var api = { calc: calc };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.K1099Recon = api;
})(this);
