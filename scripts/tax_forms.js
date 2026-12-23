/* Tax forms arrival dates, tax year 2026 (filed in 2027). Lumen & Ledger, CC BY 4.0. No tracking. */
(function (g) {
  // [form, what it reports, who sends it, due date to recipient (ISO), group]
  var FORMS = [
    ['W-2', 'Wages, tips and tax withheld', 'Each employer', '2027-02-01', 'work'],
    ['1099-NEC', 'Freelance / contractor pay', 'Each client that paid you as a contractor', '2027-02-01', 'work'],
    ['1099-K', 'Payments through card processors, payment apps, marketplaces', 'Payment platform', '2027-02-01', 'work'],
    ['1099-MISC', 'Rents, royalties, prizes, other income', 'Payer', '2027-02-01', 'work'],
    ['1099-G', 'Unemployment pay; state or local tax refund', 'State agency', '2027-02-01', 'work'],
    ['1099-INT', 'Bank and bond interest', 'Each bank or broker', '2027-02-01', 'invest'],
    ['1099-DIV', 'Dividends and capital gain distributions', 'Broker or fund company', '2027-02-01', 'invest'],
    ['1099-B', 'Proceeds from selling stocks, bonds, funds', 'Broker', '2027-02-16', 'invest'],
    ['1099-DA', 'Proceeds from selling digital assets through a broker', 'Crypto broker or exchange', '2027-02-16', 'invest'],
    ['1099-S', 'Proceeds from a real estate sale', 'Closing agent or title company', '2027-02-16', 'invest'],
    ['1099-R', 'Pension, annuity, IRA or 401(k) distributions', 'Plan administrator or IRA custodian', '2027-02-01', 'retire'],
    ['1099-SA', 'HSA distributions', 'HSA custodian', '2027-02-01', 'retire'],
    ['1099-Q', '529 plan or Coverdell distributions', 'Plan manager', '2027-02-01', 'family'],
    ['1098', 'Mortgage interest paid', 'Mortgage servicer', '2027-02-01', 'family'],
    ['1098-E', 'Student loan interest paid', 'Loan servicer', '2027-02-01', 'family'],
    ['1098-VLI', 'Car loan interest paid (new for 2026)', 'Auto lender', '2027-02-01', 'family'],
    ['1098-T', 'Tuition paid', 'College or university', '2027-02-01', 'family'],
    ['1095-A', 'Health Insurance Marketplace coverage', 'HealthCare.gov or state Marketplace', '2027-02-01', 'family'],
    ['SSA-1099', 'Social Security benefits paid', 'Social Security Administration', '2027-02-01', 'retire'],
    ['1095-B', 'Health coverage from an insurer or government program', 'Insurer, Medicaid/Medicare or small employer', '2027-03-02', 'family'],
    ['1095-C', 'Health coverage offered by a large employer', 'Employer with 50+ full-time staff', '2027-03-02', 'work'],
    ['5498', 'IRA contributions and year-end value', 'IRA custodian', '2027-06-01', 'retire']
  ];
  function day(s) { var p = String(s).split('-'); return Date.UTC(+p[0], +p[1] - 1, +p[2]); }
  // status of one form given today's date (ISO) and a mail allowance in days
  function status(due, today, mailDays) {
    var d = (day(today) - day(due)) / 864e5, m = Math.max(0, Math.floor(+mailDays || 0));
    if (isNaN(d)) return null;
    if (d <= 0) return { code: 'wait', days: -d };
    if (d <= m) return { code: 'mail', days: d };
    return { code: 'late', days: d };
  }
  function check(selected, today, mailDays) {
    var out = [];
    FORMS.forEach(function (f) {
      if (selected.indexOf(f[0]) < 0) return;
      var s = status(f[3], today, mailDays);
      out.push({ form: f[0], what: f[1], from: f[2], due: f[3], status: s && s.code, days: s && s.days });
    });
    out.sort(function (a, b) { return a.due < b.due ? -1 : a.due > b.due ? 1 : 0; });
    return out;
  }
  g.TaxForms = { FORMS: FORMS, status: status, check: check };
})(typeof window !== 'undefined' ? window : globalThis);
