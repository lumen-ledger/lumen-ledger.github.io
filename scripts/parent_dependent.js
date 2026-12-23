/* Can I claim my parent as a dependent? Engine. Lumen & Ledger, CC BY 4.0. No tracking.
   Support test = IRS Publication 501 (2025), Worksheet 2 "Worksheet for Determining Support", lines 1-26, read 23-Dec-2026.
   Gross income limit 2026 = Rev. Proc. 2025-32 sec. 4.23 ($5,300, must be LESS than), read 23-Dec-2026 (2025: $5,200, Pub 501/502 2025).
   Multiple support (more than 10% each, Form 2120) and head of household parent rule: Pub 501 (2025).
   General information, not tax advice. */
(function (g) {
  var LIMIT = { 2025: 5200, 2026: 5300 };
  function num(v) { var n = parseFloat(String(v == null ? '' : v).replace(/[^0-9.\-]/g, '')); return isFinite(n) ? n : 0; }
  function r2(x) { return Math.round(x * 100) / 100; }

  // i = {year, grossIncome (taxable income only: pension taxable part, interest, wages, rent receipts, TAXABLE part of Social Security),
  //      ownFunds (line 2: parent's money actually spent on own support, incl. nontaxable SS), ownsHome (bool), fairRent (6b if owned),
  //      household: {rent, fairRent, food, utilities, repairs, other, persons},
  //      personal: {clothing, education, medical, travel, other},
  //      others (line 23: siblings, state/agencies), siblingsShares: [amount,...] optional,
  //      jointReturn (bool), citizen (bool), qualifyingChildOfOther (bool), paysOver50HomeCost (bool)}
  function calc(i) {
    var year = LIMIT[i.year] ? i.year : 2026, limit = LIMIT[year];
    var h = i.household || {}, p = i.personal || {};
    var lodging = i.ownsHome ? num(h.fairRent) : (num(h.rent) || num(h.fairRent)); // line 6a or 6b
    var l11 = lodging + num(h.food) + num(h.utilities) + num(h.repairs) + num(h.other);
    var persons = Math.max(1, Math.floor(num(h.persons)) || 1);
    var l13 = l11 / persons;
    var l19 = l13 + num(p.clothing) + num(p.education) + num(p.medical) + num(p.travel) + num(p.other);
    var l20 = l19 * 0.5;
    var l21 = num(i.ownFunds) + (i.ownsHome ? num(h.fairRent) : 0);
    var l23 = num(i.others);
    var l24 = l21 + l23;
    var l25 = Math.max(0, l19 - l24);
    var gi = num(i.grossIncome);
    var tests = {
      grossIncome: gi < limit,
      selfSupport: !(l21 > l20),          // line 22: parent must NOT provide more than half
      youOverHalf: l25 > l20,             // line 26
      jointReturn: !i.jointReturn,
      citizen: i.citizen !== false,
      notQualifyingChild: !i.qualifyingChildOfOther
    };
    var basicOk = tests.jointReturn && tests.citizen && tests.notQualifyingChild && tests.grossIncome;
    // multiple support: together over half, you over 10%, parent not over half of own support
    var shares = (i.siblingsShares || []).map(num);
    var group = l25 + shares.reduce(function (a, b) { return a + b; }, 0);
    var multiple = !tests.youOverHalf && tests.selfSupport && l19 > 0 && group > l20 && l25 > l19 * 0.10;
    var verdict;
    if (!basicOk) verdict = 'no';
    else if (!tests.selfSupport) verdict = 'no';
    else if (tests.youOverHalf) verdict = 'yes';
    else if (multiple) verdict = 'multiple';
    else verdict = 'no';
    var medicalOnly = verdict === 'no' && !tests.grossIncome && tests.selfSupport && (tests.youOverHalf || multiple)
                      && tests.citizen && tests.notQualifyingChild;
    return {
      year: year, limit: limit,
      lines: { l6: r2(lodging), l11: r2(l11), l12: persons, l13: r2(l13), l19: r2(l19), l20: r2(l20), l21: r2(l21), l23: r2(l23), l24: r2(l24), l25: r2(l25) },
      sharePct: l19 > 0 ? r2(l25 / l19 * 100) : 0,
      gap: r2(Math.max(0, l20 - l25 + 0.01)), // extra support needed to be over half (if not)
      tests: tests, verdict: verdict, multipleSupport: multiple, medicalOnly: medicalOnly,
      hoh: verdict === 'yes' && !!i.paysOver50HomeCost
    };
  }
  var api = { calc: calc, LIMIT: LIMIT, num: num };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else g.ParentDependent = api;
})(this);
