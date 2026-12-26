/* 2026 mortgage insurance premium (PMI, FHA MIP, VA funding fee, USDA/RHS guarantee fee) deduction calculator. Lumen & Ledger, CC BY 4.0. No tracking.
   Rules: IRS Publication 936 (2026) draft of Sep 30, 2026, "Mortgage Insurance Premiums"; draft 2026 Instructions for Schedule A
   (Dec 8, 2026), line 8d and the Mortgage Insurance Premiums Deduction Worksheet.
   - Contract issued after Dec 31, 2006, in connection with home acquisition debt secured by a first or second home.
   - Prepaid premiums allocable after 2026: spread over the shorter of the stated term or 84 months, from the month the insurance
     was obtained (not for VA or RHS). VA funding fee / RHS guarantee fee: deductible in full in 2026 if the contract was issued in 2026.
   - AGI (Form 1040 line 11b) over $100,000 ($50,000 MFS): reduce by 10% for each $1,000 ($500 MFS) or part of it; nothing over $109,000 ($54,500 MFS). */
(function (g) {
  function num(v) { var n = parseFloat(String(v == null ? '' : v).replace(/[$,\s]/g, '')); return isFinite(n) && n > 0 ? n : 0; }
  function r2(x) { return Math.round(x * 100) / 100; }
  // Worksheet lines 3-7. Returns the fraction removed and the deduction.
  function phaseout(premiums, agi, status) {
    var mfs = status === 'mfs', floor = mfs ? 50000 : 100000, step = mfs ? 500 : 1000, span = mfs ? 5000 : 10000;
    var p = num(premiums), a = num(agi);
    if (a <= floor) return { limited: false, line4: 0, fraction: 0, deduction: r2(p), floor: floor };
    var line4 = Math.ceil((a - floor) / step) * step;
    var f = Math.min(1, line4 / span);
    f = Math.round(f * 1000) / 1000;
    return { limited: true, line4: line4, fraction: f, deduction: r2(p - p * f), floor: floor };
  }
  // i: {status, agi, kind:'pmi'|'fha'|'va'|'rhs', qualifies:boolean (post-2006 contract, acquisition debt, 1st/2nd home),
  //     regular: premiums paid in 2026 for 2026 periods, upfront: one-time/prepaid amount paid in 2026,
  //     month: month the insurance was obtained in 2026 (1-12), termMonths: stated mortgage term in months, issued2026: boolean}
  function calc(i) {
    var kind = i.kind || 'pmi', regular = num(i.regular), upfront = num(i.upfront);
    var month = Math.min(12, Math.max(1, Math.round(num(i.month) || 1)));
    var term = Math.round(num(i.termMonths)) || 360;
    var res = { kind: kind, qualifies: !!i.qualifies, regular: r2(regular), upfront: r2(upfront), upfront2026: 0, carryForward: 0,
                next2027: 0, allocationMonths: 0, monthsIn2026: 0, upfrontNote: '' };
    if (upfront > 0) {
      if (kind === 'va' || kind === 'rhs') {
        if (i.issued2026) { res.upfront2026 = r2(upfront); res.upfrontNote = 'full'; }
        else { res.upfrontNote = 'older'; }
      } else {
        var period = Math.min(term, 84), m26 = Math.min(13 - month, period);
        var per = upfront / period;
        res.allocationMonths = period; res.monthsIn2026 = m26;
        res.upfront2026 = r2(per * m26);
        res.next2027 = r2(per * Math.min(12, period - m26));
        res.carryForward = r2(upfront - res.upfront2026);
        res.upfrontNote = 'spread';
      }
    }
    var line1 = res.qualifies ? r2(regular + res.upfront2026) : 0;
    var p = phaseout(line1, i.agi, i.status);
    res.line1 = line1; res.limited = p.limited; res.line4 = p.line4; res.fraction = p.fraction; res.floor = p.floor;
    res.deduction = p.deduction;
    return res;
  }
  // 2026 standard deduction, IRS IR-2025-103: single/MFS 16,100; MFJ/surviving spouse 32,200; HOH 24,150
  var STD = { single: 16100, mfs: 16100, mfj: 32200, qss: 32200, hoh: 24150 };
  function itemize(status, otherItemized, mip) {
    var std = STD[status] || STD.single, o = num(otherItemized), a = num(mip);
    var withA = o + a, gain = Math.max(withA, std) - Math.max(o, std);
    return { standard: std, itemizedWith: r2(withA), itemizes: withA > std, extraDeduction: r2(gain) };
  }
  g.MIP2026 = { calc: calc, phaseout: phaseout, itemize: itemize, STD: STD, num: num };
})(typeof window !== 'undefined' ? window : globalThis);
