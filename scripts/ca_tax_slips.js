/* Canadian tax slip dates, tax year 2026 (filed in 2027). Lumen & Ledger, CC BY 4.0. No tracking. */
(function (g) {
  // [slip, what it reports, who sends it, issuer deadline (ISO, weekend shift applied), group]
  var SLIPS = [
    ['T4', 'Employment income and deductions', 'Each employer', '2027-03-01', 'work'],
    ['T4A', 'Pension, retiring allowance, fees for services, scholarships and other income', 'Payer (former employer, pension plan, school, client)', '2027-03-01', 'work'],
    ['T5', 'Interest, dividends and other investment income', 'Each bank, broker or corporation', '2027-03-01', 'invest'],
    ['T5008', 'Proceeds from selling securities', 'Broker or investment dealer', '2027-03-01', 'invest'],
    ['T3', 'Trust income: many mutual funds and ETFs', 'Trust or fund company', '2027-03-31', 'invest'],
    ['T5007', "Social assistance or workers' compensation benefits", 'Provincial or territorial agency, compensation board', '2027-03-01', 'benefit'],
    ['T2202', 'Eligible tuition fees and months of enrolment', 'College or university', '2027-03-01', 'family']
  ];
  function day(s) { var p = String(s).split('-'); return Date.UTC(+p[0], +p[1] - 1, +p[2]); }
  function status(due, today, mailDays) {
    var d = (day(today) - day(due)) / 864e5, m = Math.max(0, Math.floor(+mailDays || 0));
    if (isNaN(d)) return null;
    if (d <= 0) return { code: 'wait', days: -d };
    if (d <= m) return { code: 'mail', days: d };
    return { code: 'late', days: d };
  }
  function check(selected, today, mailDays) {
    var out = [];
    SLIPS.forEach(function (f) {
      if (selected.indexOf(f[0]) < 0) return;
      var s = status(f[3], today, mailDays);
      out.push({ slip: f[0], what: f[1], from: f[2], due: f[3], status: s && s.code, days: s && s.days });
    });
    out.sort(function (a, b) { return a.due < b.due ? -1 : a.due > b.due ? 1 : 0; });
    return out;
  }
  var api = { SLIPS: SLIPS, status: status, check: check };
  g.CaSlips = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
