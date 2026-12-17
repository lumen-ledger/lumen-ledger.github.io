/* 2026 standard mileage deduction calculator (two business rates). Lumen & Ledger, CC BY 4.0. No tracking.
   Rates in cents per mile, IRS Notice 2026-10 (Jan 1 - Jun 30, 2026) and Announcement 2026-11 (Jul 1 - Dec 31, 2026). */
(function (g) {
  var R = {
    business: { h1: 72.5, h2: 76 },
    medical:  { h1: 20.5, h2: 23.5 },   // also moving, Armed Forces members only
    charity:  { h1: 14,   h2: 14 }      // fixed by law, IRC 170(i)
  };
  function num(v) { var n = parseFloat(String(v == null ? '' : v).replace(/[,\s]/g, '')); return isFinite(n) && n > 0 ? n : 0; }
  function r2(x) { return Math.round(x * 100) / 100; }
  // miles: {business:{h1,h2}, medical:{h1,h2}, charity:{h1,h2}}; extras: parking + tolls (business only, added on top)
  function calc(miles, parkingTolls) {
    var out = { rows: {}, total: 0, totalMiles: 0 };
    for (var k in R) {
      var m = miles[k] || {}, a = num(m.h1), b = num(m.h2);
      var d1 = a * R[k].h1 / 100, d2 = b * R[k].h2 / 100;
      var flat = (a + b) * R[k].h1 / 100;           // what you'd get using the January rate for the whole year
      out.rows[k] = { h1: a, h2: b, miles: a + b, d1: r2(d1), d2: r2(d2), amount: r2(d1 + d2), atJanRate: r2(flat), gain: r2(d1 + d2 - flat) };
      out.total += d1 + d2; out.totalMiles += a + b;
    }
    out.parkingTolls = r2(num(parkingTolls));
    out.businessTotal = r2(out.rows.business.amount + out.parkingTolls);
    out.total = r2(out.total + out.parkingTolls);
    return out;
  }
  // split a yearly total by share of miles driven in Jan-Jun (percent) or by even months
  function split(total, pctH1) { var t = num(total), p = Math.min(100, num(pctH1)); var a = Math.round(t * p / 100); return { h1: a, h2: t - a }; }
  g.Mileage2026 = { calc: calc, split: split, rates: R, num: num };
})(typeof window !== 'undefined' ? window : globalThis);
