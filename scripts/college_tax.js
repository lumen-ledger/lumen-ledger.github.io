/* 1098-T scholarship + 1099-Q taxable part engine - Lumen & Ledger - MIT License
   Rules: IRS Pub 970 (2025) Worksheet 1-1 and chapter 7 "Figuring the Taxable Portion of a Distribution". */
(function (root) {
  'use strict';
  function n(v) { v = Number(v); return isFinite(v) && v > 0 ? v : 0; }
  function r0(v) { return Math.round(v); }
  // Worksheet 1-1, lines 1-9
  function scholarship(o) {
    var l1 = n(o.total);
    if (!o.degreeCandidate) return { degree: false, l1: l1, taxable: l1, taxFree: 0 };
    var l2 = Math.min(n(o.services), l1), l3 = l1 - l2;
    var l4 = Math.min(n(o.nonQualified), l3), l5 = l3 - l4;
    var l6 = n(o.qee), l7 = Math.min(l5, l6), l8 = l5 - l7, l9 = l2 + l4 + l8;
    return { degree: true, l1: l1, l2: l2, l3: l3, l4: l4, l5: l5, l6: l6, l7: l7, l8: l8, l9: l9, taxable: l9, taxFree: l7 };
  }
  // 1099-Q: AQEE = QEE - tax-free assistance - expenses used for AOTC/LLC; tax-free earnings = box2 x AQEE / box1
  function qtpCore(box1, box2, qee, aid, credit) {
    var aqee = Math.max(0, qee - aid - credit);
    if (box1 <= 0 || box2 <= 0) return { aqee: aqee, taxFreeEarnings: box2 > 0 ? box2 : 0, taxable: 0, covered: true };
    if (aqee >= box1) return { aqee: aqee, taxFreeEarnings: box2, taxable: 0, covered: true };
    var tf = r0(box2 * aqee / box1);
    return { aqee: aqee, taxFreeEarnings: tf, taxable: box2 - tf, covered: false };
  }
  function qtp(o) {
    var box1 = n(o.box1), box2 = Math.min(n(o.box2), box1), qee = n(o.qee), aid = n(o.aid), credit = n(o.credit);
    var r = qtpCore(box1, box2, qee, aid, credit);
    // rough split for the 10% additional tax: part explained by the credit or by tax-free aid is in exceptions 5 and 3
    var noCredit = qtpCore(box1, box2, qee, aid, 0).taxable;
    var neither = qtpCore(box1, box2, qee, 0, 0).taxable;
    r.box1 = box1; r.box2 = box2; r.basis = box1 - box2;
    r.dueToCredit = r.taxable - noCredit;
    r.dueToAid = noCredit - neither;
    r.penaltyBase = neither;
    r.penaltyEstimate = r0(neither * 0.10);
    return r;
  }
  function usd(v) { return (v < 0 ? '-$' : '$') + Math.abs(Math.round(v)).toLocaleString('en-US'); }
  var api = { scholarship: scholarship, qtp: qtp, usd: usd };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.CollegeTax = api;
})(this);
