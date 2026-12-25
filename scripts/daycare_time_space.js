/* Home daycare time-space percentage + standard meal and snack deduction. Lumen & Ledger, CC BY 4.0. No tracking.
   Rules: IRS Publication 587 (2025), "Daycare Facility" and "Meals" (page updated 30-Apr-2026, read 18-Dec-2026).
   2025 rates = Pub 587 Table 3 (CACFP rates in effect Dec 31, 2024).
   2026 rates = CACFP day care home Tier I rates in effect Dec 31, 2025 (CDSS rate page, NJDA memo FDC 2601), applying
   the Pub 587 (2025) rule. Alaska/Hawaii 2026 = Federal Register 2025-13892 (24-Jul-2025, govinfo HTML, read 25-Dec-2026). */
(function (g) {
  var RATES = {
    '2025': {
      us:     { breakfast: 1.66, lunch: 3.15, dinner: 3.15, snack: 0.93 },
      alaska: { breakfast: 2.66, lunch: 5.10, dinner: 5.10, snack: 1.52 },
      hawaii: { breakfast: 2.14, lunch: 4.09, dinner: 4.09, snack: 1.22 }  // Guam, Hawaii, Puerto Rico, USVI
    },
    '2026': {
      us:     { breakfast: 1.70, lunch: 3.22, dinner: 3.22, snack: 0.96 },
      alaska: { breakfast: 2.72, lunch: 5.22, dinner: 5.22, snack: 1.55 },
      hawaii: { breakfast: 2.19, lunch: 4.18, dinner: 4.18, snack: 1.24 }  // Guam, Hawaii, Puerto Rico, USVI
    }
  };
  function num(v) { var n = parseFloat(String(v == null ? '' : v).replace(/[,\s$]/g, '')); return isFinite(n) && n > 0 ? n : 0; }
  function r2(x) { return Math.round(x * 100) / 100; }
  function daysInYear(y) { y = +y; return (y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0)) ? 366 : 365; }

  // o: {year, hoursPerDay, daysPerWeek, weeks, totalHours (overrides schedule if >0), daysAvailable (blank = whole year),
  //     homeSqft, sharedSqft (regular, not exclusive daycare use), exclusiveSqft (used only for daycare)}
  function timeSpace(o) {
    var yearDays = daysInYear(o.year || 2026);
    var avail = num(o.daysAvailable); if (!avail || avail > yearDays) avail = yearDays;
    var hoursAvail = avail * 24;
    var hours = num(o.totalHours) || num(o.hoursPerDay) * num(o.daysPerWeek) * num(o.weeks);
    var home = num(o.homeSqft), shared = num(o.sharedSqft), excl = num(o.exclusiveSqft);
    var err = [];
    if (hours > hoursAvail) err.push('More daycare hours than hours available (' + hoursAvail.toLocaleString('en-US') + ').');
    if (home && shared + excl > home) err.push('Daycare area is larger than the home.');
    var timePct = hoursAvail ? Math.min(1, hours / hoursAvail) : 0;
    var spaceShared = home ? shared / home : 0, spaceExcl = home ? excl / home : 0;
    var business = spaceShared * timePct + spaceExcl;   // exclusive area: all allocable expenses (no time %)
    return { hours: hours, hoursAvailable: hoursAvail, timePct: timePct, spaceSharedPct: spaceShared,
             spaceExclPct: spaceExcl, businessPct: business, errors: err };
  }

  // m: {year, region, breakfast, lunch, dinner, snack (yearly counts for eligible children), childDays (optional cap check),
  //     reimbursed (food program reimbursement for these meals, $)}
  function meals(m) {
    var y = RATES[String(m.year || 2026)], r = y && y[m.region || 'us'];
    if (!r) return { error: 'Rates for this location and year are not published yet: see Publication 587 for that year.' };
    var c = { breakfast: num(m.breakfast), lunch: num(m.lunch), dinner: num(m.dinner), snack: num(m.snack) };
    var rows = {}, gross = 0, warn = [];
    for (var k in c) { var a = c[k] * r[k]; rows[k] = { count: c[k], rate: r[k], amount: r2(a) }; gross += a; }
    var cd = num(m.childDays);
    if (cd) {
      ['breakfast', 'lunch', 'dinner'].forEach(function (k) { if (c[k] > cd) warn.push(k + ': more than 1 per child per day (' + cd + ' child-days)'); });
      if (c.snack > 3 * cd) warn.push('snack: more than 3 per child per day (' + (3 * cd) + ' max)');
    }
    var reimb = num(m.reimbursed);
    return { rows: rows, gross: r2(gross), reimbursed: r2(reimb), deduction: r2(Math.max(0, gross - reimb)),
             excessIncome: r2(Math.max(0, reimb - gross)), warnings: warn, rates: r };
  }
  g.DaycareTimeSpace = { timeSpace: timeSpace, meals: meals, rates: RATES, num: num, daysInYear: daysInYear };
})(typeof window !== 'undefined' ? window : globalThis);
