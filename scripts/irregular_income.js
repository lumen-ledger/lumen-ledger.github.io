/* Irregular income paycheck calculator. Lumen & Ledger, CC BY 4.0. No tracking.
   SE tax rules (IRS Topic 554, SE tax page, Topic 751): 92.35% of net earnings; 12.4% Social Security
   up to the wage base (minus W-2 wages), 2.9% Medicare on all; no SE tax under $400 net. */
(function (g) {
  var WAGE_BASE_2027 = 192000, FACTOR = 0.9235, SS = 0.124, MED = 0.029;

  function num(v) { var n = parseFloat(String(v).replace(/[$,\s]/g, '')); return isFinite(n) ? n : null; }
  function r2(x) { return Math.round(x * 100) / 100; }

  // Annual SE tax on yearly net profit `net`, with `w2` wages already counted toward the wage base.
  function seTax(net, w2, base) {
    base = base || WAGE_BASE_2027; w2 = Math.max(0, w2 || 0);
    var e = FACTOR * net;
    if (net <= 0 || e < 400) return 0;
    return r2(e * MED + SS * Math.min(e, Math.max(0, base - w2)));
  }

  // months: array of monthly net profit (blank = null, skipped). rate: income tax %, w2: wages, step: rounding.
  function plan(months, rate, w2, buffer, step, base) {
    var m = months.map(num).filter(function (x) { return x !== null; });
    if (m.length < 3) return null;
    rate = Math.min(60, Math.max(0, num(rate) || 0)) / 100;
    step = Math.max(1, num(step) || 1); buffer = Math.max(0, num(buffer) || 0);
    var total = m.reduce(function (a, b) { return a + b; }, 0);
    var annual = total * 12 / m.length;
    var se = seTax(annual, num(w2) || 0, base);
    var seRate = annual > 0 ? se / annual : 0;
    var setRate = Math.min(1, seRate + rate);
    var s = m.slice().sort(function (a, b) { return a - b; });
    var bases = { lowest: s[0], low3: (s[0] + s[1] + s[2]) / 3, average: total / m.length };
    var out = { n: m.length, annual: r2(annual), se: se, seRate: seRate, setRate: setRate, methods: {} };
    Object.keys(bases).forEach(function (k) {
      var pay = Math.floor(Math.max(0, bases[k] * (1 - setRate)) / step) * step;
      // replay your own months: buffer += profit - tax set-aside - paycheck (a loss month releases set-aside)
      var b = buffer, low = buffer, lowAt = 0, cum = 0, worst = 0;
      m.forEach(function (x, i) {
        var d = x - x * setRate - pay; b += d; cum += d;
        if (b < low) { low = b; lowAt = i + 1; }
        if (cum < worst) worst = cum;
      });
      out.methods[k] = { base: r2(bases[k]), pay: pay, end: r2(b), low: r2(low), lowAt: lowAt, need: r2(-worst) };
    });
    return out;
  }

  g.IrregularIncome = { plan: plan, seTax: seTax, WAGE_BASE_2027: WAGE_BASE_2027 };
})(typeof window !== 'undefined' ? window : globalThis);
