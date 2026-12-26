/* Minister's housing allowance: excludable amount, excess allowance, tax-free percentage and SE tax base. Lumen & Ledger, CC BY 4.0. No tracking.
   Rules: IRS Publication 517 (2025), read 2026-12-26 (https://www.irs.gov/publications/p517):
   - Own home: exclude the smallest of (1) amount actually used to provide a home, (2) amount officially designated, (3) fair rental value
     of the home including furnishings, utilities, garage. Rented home: designated allowance used to rent, capped at fair rental value
     including furnishings plus utilities. Same "smallest of" math (Worksheet 1, lines 4a-4i). Never more than reasonable pay.
   - Parsonage furnished rent-free: exclude its fair rental value incl. utilities furnished; a utility allowance is excludable up to actual cost.
   - Excess allowance: Form 1040 line 1h, "Excess allowance" on the dotted line.
   - Worksheet 1 line 6: tax-free income / all ministerial income = share of ministerial expenses that isn't deductible (income tax only;
     mortgage interest and real estate taxes are not reduced).
   - SE tax: the exclusion "applies only for income tax purposes". W-2 salary, fees, the housing allowance (incl. utilities) or parsonage
     fair rental value (incl. furnished utilities) all count; allowable business and unreimbursed employee expenses reduce SE income
     (Worksheet 3). Net x 92.35%; 12.4% up to the wage base, 2.9% Medicare on all (0.9% Additional Medicare Tax not included).
   Wage base: SSA Contribution and Benefit Base, 2026 $184,500; 2027 $192,300 (ssa.gov/OACT/cola/cbb.html, read 2026-12-26). */
(function (g) {
  var BASE = { 2025: 176100, 2026: 184500, 2027: 192300 };
  function num(v) { var n = parseFloat(String(v == null ? '' : v).replace(/[$,\s]/g, '')); return isFinite(n) && n > 0 ? n : 0; }
  function r2(x) { return Math.round(x * 100) / 100; }
  /* p: { year, home:'own'|'rent'|'parsonage', salary (W-2 box 1 as minister, allowance NOT included), fees (weddings, honoraria...),
          designated, actual (housing costs actually paid incl. utilities), frv (fair rental value incl. furnishings + utilities),
          parsonageFrv, utilityAllowance, actualUtilities, expenses (ministerial expenses allowed against SE income),
          reasonablePay (optional cap, default = salary + allowance + fees) } */
  function calc(p) {
    p = p || {};
    var year = BASE[p.year] ? p.year : 2026, salary = num(p.salary), fees = num(p.fees), home = p.home;
    var taxFree = 0, excess = 0, housingForSE = 0, limitedBy = '', designated = 0;
    if (home === 'parsonage') {
      var pf = num(p.parsonageFrv), ua = num(p.utilityAllowance), au = num(p.actualUtilities);
      var uaFree = Math.min(ua, au);                       // Worksheet 1 line 3d: smaller of 3b and 3c
      excess = ua - uaFree;                                 // line 3e
      taxFree = pf + uaFree;
      housingForSE = pf + ua;
      designated = ua;
      limitedBy = ua > au ? 'actual' : '';
    } else {
      designated = num(p.designated);
      var actual = num(p.actual), frv = num(p.frv);
      var c = [['designated', designated], ['actual', actual], ['frv', frv]];
      var m = c.reduce(function (a, b) { return b[1] < a[1] ? b : a; });   // first smallest wins ties: designated, actual, frv
      taxFree = m[1]; limitedBy = m[0];
      excess = designated - taxFree;
      housingForSE = designated;
    }
    var rp = p.reasonablePay != null && p.reasonablePay !== '' ? num(p.reasonablePay) : null;
    if (rp != null && taxFree > rp) { excess += taxFree - rp; taxFree = rp; limitedBy = 'reasonable'; }
    var taxable = salary + fees + excess;                   // Worksheet 1 line 5(a)
    var total = taxable + taxFree;                          // line 5(c)
    var pct = total > 0 ? taxFree / total : 0;              // line 6
    var exp = num(p.expenses);
    var nondeductible = exp * pct;
    var seIncome = Math.max(0, salary + fees + housingForSE - exp);
    var net = seIncome * 0.9235;
    var seTax = net < 400 ? 0 : Math.min(net, BASE[year]) * 0.124 + net * 0.029;
    var seWithoutHousing = Math.max(0, salary + fees - exp) * 0.9235;
    var seTaxNoHousing = seWithoutHousing < 400 ? 0 : Math.min(seWithoutHousing, BASE[year]) * 0.124 + seWithoutHousing * 0.029;
    return { year: year, home: home, designated: r2(designated), taxFree: r2(taxFree), excess: r2(excess), line1h: r2(excess), limitedBy: limitedBy,
             taxableMinistry: r2(taxable), totalMinistry: r2(total), taxFreePct: Math.round(pct * 10000) / 100,
             nondeductibleExpenses: r2(nondeductible), deductibleExpenses: r2(exp - nondeductible),
             seIncome: r2(seIncome), netSE: r2(net), seTax: r2(seTax), seTaxFromHousing: r2(seTax - seTaxNoHousing),
             halfSeDeduction: r2(seTax / 2), wageBase: BASE[year] };
  }
  var api = { calc: calc, BASE: BASE };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else g.ClergyHousing = api;
})(this);
