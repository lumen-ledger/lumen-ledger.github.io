/* W-2 vs final pay stub reconciler (boxes 1, 3, 5, 7), tax year 2026 - Lumen & Ledger - MIT License */
(function (root) {
  'use strict';
  // IRS, General Instructions for Forms W-2 and W-3 (2026): "The total of boxes 3 and 7 cannot exceed $184,500 (2026 maximum social security wage base)."
  var SS_BASE = { 2026: 184500 };
  var SS_RATE = 0.062, MED_RATE = 0.0145;
  function n(x) { x = Number(x); return isFinite(x) && x > 0 ? x : 0; }
  function r2(x) { return Math.round(x * 100) / 100; }
  // i: gross (YTD gross pay before deductions, without reported tips), tips (tips reported to employer),
  //    trad (traditional 401k/403b/457b/SIMPLE deferrals: codes D, E, F, G, S), roth (codes AA, BB, EE: no adjustment, shown only),
  //    s125 (pre-tax benefits excluded from wages for income tax, social security and Medicare (IRS Pub 15-B 2026, Table 2-1):
//          health/dental/vision premiums, HSA via payroll (code W), health FSA, dependent care FSA up to $7,500, commuter transit/parking up to $340/month),
  //    gtl (taxable cost of group-term life over $50,000, code C), dcExcess (dependent care over the plan exclusion),
  //    fringe (other taxable fringe benefits added to wages), noSS (job not covered by social security), year
  function compute(i) {
    var year = i.year || 2026, base = SS_BASE[year];
    var gross = n(i.gross), tips = n(i.tips), trad = n(i.trad), s125 = n(i.s125);
    var adds = n(i.gtl) + n(i.dcExcess) + n(i.fringe);
    var ficaWages = Math.max(0, gross - s125 + adds);          // wages before deferrals: deferrals stay in boxes 3 and 5
    var box1 = Math.max(0, gross + tips - trad - s125 + adds);
    var box3 = 0, box7 = 0, overBase = 0;
    if (!i.noSS) {
      box3 = Math.min(ficaWages, base);
      box7 = Math.min(tips, base - box3);
      overBase = ficaWages + tips - box3 - box7;
    }
    var box5 = ficaWages + tips;
    var steps1 = [
      { label: 'Gross pay (year to date)', amt: gross },
      { label: 'Reported tips', amt: tips },
      { label: 'Traditional 401(k)/403(b)/457(b) deferrals', amt: -trad },
      { label: 'Pre-tax benefits (premiums, HSA, FSAs, commuter)', amt: -s125 },
      { label: 'Taxable add-ons (life insurance over $50k, dependent care excess, fringe)', amt: adds }
    ];
    return {
      year: year, base: base,
      box1: r2(box1), box3: r2(box3), box5: r2(box5), box7: r2(box7),
      box4: r2(box3 * SS_RATE + box7 * SS_RATE), box6: r2(box5 * MED_RATE),
      overBase: r2(overBase), roth: n(i.roth), steps1: steps1.filter(function (s) { return s.amt !== 0; })
    };
  }
  // Compare with the boxes printed on the W-2: positive gap = W-2 shows more than expected.
  function compare(i, w2) {
    var c = compute(i), out = {};
    ['box1', 'box3', 'box5', 'box7'].forEach(function (k) {
      if (w2 && w2[k] !== undefined && w2[k] !== '' && w2[k] !== null) {
        var g = r2(Number(w2[k]) - c[k]);
        out[k] = { expected: c[k], w2: Number(w2[k]), gap: g, match: Math.abs(g) < 1 };
      }
    });
    return { calc: c, boxes: out, hints: hints(i, c, out) };
  }
  function hints(i, c, out) {
    var h = [];
    var b1 = out.box1, b3 = out.box3, b5 = out.box5;
    if (b1 && !b1.match && b3 && b3.match && b5 && b5.match) {
      h.push(b1.gap < 0 ? 'Only box 1 is lower: look for pre-tax retirement deferrals missing from your inputs (Box 12 codes D, E, F, G, S).' :
                         'Only box 1 is higher: check whether a deferral you entered was Roth (Box 12 AA, BB, EE), which stays taxable.');
    }
    if (b1 && b3 && b5 && !b1.match && !b5.match && Math.abs(b1.gap - b5.gap) < 1) {
      h.push(b1.gap < 0 ? 'Boxes 1 and 5 are lower by the same amount: probably a pre-tax benefit (health premium, HSA, FSA, commuter) not entered.' :
                         'Boxes 1 and 5 are higher by the same amount: probably a taxable add-on (Box 12 code C, Box 10 excess, Box 14 fringe) not entered.');
    }
    if (b3 && !b3.match && b5 && b5.match && c.overBase > 0) h.push('Box 3 stops at the 2026 wage base of $184,500; the rest appears only in box 5.');
    if (b3 && b3.w2 === 0 && c.box3 > 0) h.push('Box 3 is zero: some state and local government jobs are not covered by social security. Tick that option.');
    return h;
  }
  function usd(x) { return (x < 0 ? '-$' : '$') + Math.abs(x).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  var api = { compute: compute, compare: compare, SS_BASE: SS_BASE, usd: usd };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.W2Reconcile = api;
})(this);
