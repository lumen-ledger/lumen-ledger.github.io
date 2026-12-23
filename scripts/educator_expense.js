/* 2026 educator expense deduction splitter (Schedule 1 adjustment + Schedule A itemized). Lumen & Ledger, CC BY 4.0. No tracking.
   Rules: IRS Publication 529 (Revised December 2026), "Educator Expenses" and What's New for 2026.
   - Schedule 1: up to LIMIT per eligible educator (two educators married filing jointly: up to LIMIT each, not more than LIMIT for either spouse).
   - Schedule A (only if you itemize): the qualified expenses above LIMIT, plus nonathletic supplies for health or physical education courses.
   - The same expense can't be deducted on both schedules. */
(function (g) {
  var LIMIT = 350; // 2026 amount, IRS Pub 529 (12/2026) example; see page sources
  function num(v) { var n = parseFloat(String(v == null ? '' : v).replace(/[$,\s]/g, '')); return isFinite(n) && n > 0 ? n : 0; }
  function r2(x) { return Math.round(x * 100) / 100; }
  // p: {role:true/false (listed job), level:'k12'|'early'|'other', hours:number, expenses, peNonathletic, reimbursed, savingsUsed}
  function eligible(p) {
    var why = [];
    if (!p.role) why.push('role');
    if (p.level !== 'k12' && p.level !== 'early') why.push('level');
    if (num(p.hours) < 900) why.push('hours');
    return { ok: why.length === 0, why: why };
  }
  function one(p) {
    var e = eligible(p);
    var gross = num(p.expenses), pe = Math.min(num(p.peNonathletic), gross);
    var base = gross - pe;                                  // expenses that qualify on Schedule 1
    var red = num(p.reimbursed) + num(p.savingsUsed);       // reimbursements not in W-2 box 1, tax-free 529/Coverdell/EE-I bond interest used
    var redBase = Math.min(red, base), redPe = Math.min(red - redBase, pe); // reduce Schedule 1 base first, then PE supplies
    var netBase = base - redBase, netPe = pe - redPe;
    var s1 = e.ok ? Math.min(LIMIT, netBase) : 0;
    var sa = e.ok ? (netBase - s1) + netPe : 0;
    return { eligible: e.ok, why: e.why, gross: r2(gross), reduction: r2(redBase + redPe), net: r2(netBase + netPe),
             schedule1: r2(s1), scheduleA: r2(sa), unusedLimit: e.ok ? r2(LIMIT - s1) : 0 };
  }
  // people: array of 1 or 2 educators (2 only when married filing jointly)
  function calc(people, mfj) {
    var list = (people || []).slice(0, mfj ? 2 : 1).map(one);
    var t = { schedule1: 0, scheduleA: 0, net: 0 };
    list.forEach(function (x) { t.schedule1 += x.schedule1; t.scheduleA += x.scheduleA; t.net += x.net; });
    return { people: list, schedule1: r2(t.schedule1), scheduleA: r2(t.scheduleA), net: r2(t.net),
             maxSchedule1: LIMIT * list.filter(function (x) { return x.eligible; }).length };
  }
  // 2026 standard deduction, IRS IR-2025-103 (Oct. 9, 2025): single/MFS 16,100; MFJ/surviving spouse 32,200; HOH 24,150
  var STD = { single: 16100, mfs: 16100, mfj: 32200, qss: 32200, hoh: 24150 };
  // extra deduction from the Schedule A part: only counts if itemizing beats the standard deduction
  function itemize(status, otherItemized, scheduleA) {
    var std = STD[status] || STD.single, o = num(otherItemized), a = num(scheduleA);
    var withA = o + a, gain = Math.max(withA, std) - Math.max(o, std);
    return { standard: std, itemizedWith: r2(withA), itemizes: withA > std, extraDeduction: r2(gain) };
  }
  g.EducatorExpense = { calc: calc, one: one, eligible: eligible, itemize: itemize, LIMIT: LIMIT, STD: STD, num: num };
})(typeof window !== 'undefined' ? window : globalThis);
