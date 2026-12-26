/* Standard mileage rate vs actual car expenses (IRS Publication 463, chapter 4). Lumen & Ledger, CC BY 4.0. No tracking. */
(function (g) {
  function num(v) { var x = parseFloat(String(v == null ? '' : v).replace(/[$,\s]/g, '')); return isFinite(x) && x > 0 ? x : 0; }
  function r2(x) { return Math.round(x * 100) / 100; }
  // status: first | std_before | actual_before | lease_new | lease_std | lease_actual
  function allowed(status, fivePlus) {
    if (fivePlus) return { std: false, act: true, why: 'five' };
    if (status === 'actual_before' || status === 'lease_actual') return { std: false, act: true, why: status };
    if (status === 'lease_std') return { std: true, act: false, why: status };
    return { std: true, act: true, why: status };
  }
  function compare(o) {
    var biz = num(o.businessMiles), tot = num(o.totalMiles);
    var pct = tot > 0 ? Math.min(1, biz / tot) : 0;
    var oper = num(o.gas) + num(o.maint) + num(o.insurance) + num(o.regLic) + num(o.garage) + num(o.lease);
    var actualCar = r2(oper * pct + num(o.depreciation));
    var pt = num(o.parkingTolls);
    var std = r2(num(o.standardMiles) + pt);
    var act = r2(actualCar + pt);
    var a = allowed(o.status, !!o.fivePlus);
    var best = null;
    if (a.std && a.act) best = act > std ? 'actual' : (std > act ? 'standard' : 'tie');
    else best = a.std ? 'standard' : 'actual';
    return { pct: pct, operating: r2(oper), actualCar: actualCar, standard: std, actual: act, diff: r2(Math.abs(act - std)),
      allowed: a, best: best, overMiles: tot > 0 && biz > tot };
  }
  g.MileageActual = { compare: compare, allowed: allowed };
})(typeof window !== 'undefined' ? window : module.exports);
