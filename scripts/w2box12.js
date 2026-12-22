/* W-2 box 12 code lookup engine - Lumen & Ledger - MIT License
   Descriptions: IRS General Instructions for Forms W-2 and W-3 (2026), Form W-2 Reference Guide for Box 12 Codes, read 22 Dec 2026. */
(function (root) {
  'use strict';
  // [code, official description (verbatim IRS table), group, box 1 note (only where the IRS code paragraph says it), what it can mean for you]
  var C = [
    ['A', 'Uncollected social security or RRTA tax on tips', 'tips', 'Tax your employer could not collect, not income.', 'Social security tax still owed on tips, paid with your return: see the Form 1040 instructions.'],
    ['B', 'Uncollected Medicare tax on tips (but not Additional Medicare Tax)', 'tips', 'Tax your employer could not collect, not income.', 'Medicare tax still owed on tips, paid with your return: see the Form 1040 instructions.'],
    ['C', 'Taxable cost of group-term life insurance over $50,000', 'insurance', 'Already included in box 1 (and boxes 3 and 5).', 'Nothing extra to add: it is already part of your wages.'],
    ['D', 'Elective deferrals under a section 401(k) cash or deferred arrangement plan (including a SIMPLE 401(k) arrangement)', 'retirement', 'Not in box 1: elective deferrals are left out of box 1.', 'Pre-tax 401(k) money. Counts toward the yearly elective deferral limit.'],
    ['E', 'Elective deferrals under a section 403(b) salary reduction agreement', 'retirement', 'Not in box 1: elective deferrals are left out of box 1.', 'Pre-tax 403(b) money. Counts toward the yearly elective deferral limit.'],
    ['F', 'Elective deferrals under a section 408(k)(6) salary reduction SEP (this includes elective deferrals made to a Roth SEP IRA)', 'retirement', '', 'Salary reduction SEP contributions. Counts toward the yearly elective deferral limit.'],
    ['G', 'Elective deferrals and employer contributions (including nonelective deferrals) to a section 457(b) deferred compensation plan', 'retirement', '', '457(b) plan contributions; this amount can include your employer\'s part.'],
    ['H', 'Elective deferrals to a section 501(c)(18)(D) tax-exempt organization plan', 'retirement', 'Included in box 1 as wages.', 'Rare plan type: see the Form 1040 instructions for how it is deducted.'],
    ['J', 'Nontaxable sick pay', 'other', 'Not in box 1 (not shown in boxes 1, 3 and 5).', 'Information only.'],
    ['K', '20% excise tax on excess golden parachute payments', 'other', 'This is tax withheld, shown in box 2.', 'Excise tax already withheld; ask a tax professional how to report it.'],
    ['L', 'Substantiated employee business expense reimbursements', 'other', 'Only the part above the federal rate is in box 1.', 'Reimbursements you accounted for to your employer.'],
    ['M', 'Uncollected social security or RRTA tax on taxable cost of group-term life insurance over $50,000 (former employees only)', 'insurance', 'Tax your employer could not collect, not income.', 'Tax still owed, paid with your return: see the Form 1040 instructions.'],
    ['N', 'Uncollected Medicare tax on taxable cost of group-term life insurance over $50,000 (but not Additional Medicare Tax) (former employees only)', 'insurance', 'Tax your employer could not collect, not income.', 'Tax still owed, paid with your return: see the Form 1040 instructions.'],
    ['P', 'Excludable moving expense reimbursements paid directly to a member of the U.S. Armed Forces or intelligence community', 'other', 'Not in box 1 (reported only in box 12).', 'Information only.'],
    ['Q', 'Nontaxable combat pay', 'other', '', 'Can matter for the earned income credit: see the Form 1040 instructions.'],
    ['R', 'Employer contributions to an Archer MSA', 'health', 'Also reported in boxes 1, 3 and 5.', 'Archer MSA money: see Form 8853.'],
    ['S', 'Employee salary reduction contributions under a section 408(p) SIMPLE plan (this includes salary reduction contributions made to a Roth SIMPLE IRA)', 'retirement', 'Not in box 1 (but included in boxes 3 and 5).', 'SIMPLE IRA contributions. Counts toward the SIMPLE contribution limit.'],
    ['T', 'Adoption benefits', 'other', 'Not in box 1.', 'The Form 1040 instructions say employer adoption benefits show here; the taxable part, if any, is worked out on Form 8839.'],
    ['V', 'Income from exercise of nonstatutory stock option(s)', 'other', 'Already included in box 1 (and boxes 3 and 5).', 'Already part of your wages: keep it for the cost basis of the shares when you sell.'],
    ['W', 'Employer contributions (including employee contributions through a cafeteria plan) to an employee\'s health savings account (HSA)', 'health', 'In box 1 only if includible in your income.', 'HSA money that went in through work: it goes on Form 8889 and counts toward the yearly HSA limit.'],
    ['Y', 'Deferrals under a section 409A nonqualified deferred compensation plan', 'retirement', '', 'Deferred compensation under a nonqualified plan.'],
    ['Z', 'Income under a nonqualified deferred compensation plan that fails to satisfy section 409A', 'retirement', 'Also reported in box 1.', 'Extra tax can apply: ask a tax professional.'],
    ['AA', 'Designated Roth contributions under a section 401(k) plan', 'retirement', 'Included in box 1: Roth money is after tax.', 'Roth 401(k) money. Shares the yearly elective deferral limit with code D.'],
    ['BB', 'Designated Roth contributions under a section 403(b) plan', 'retirement', 'Included in box 1: Roth money is after tax.', 'Roth 403(b) money. Shares the yearly elective deferral limit with code E.'],
    ['DD', 'Cost of employer-sponsored health coverage', 'health', 'Not taxable.', 'Information only: the IRS says the amount reported with code DD is not taxable.'],
    ['EE', 'Designated Roth contributions under a governmental section 457(b) plan', 'retirement', 'Included in box 1: Roth money is after tax.', 'Roth 457(b) money.'],
    ['FF', 'Permitted benefits under a qualified small employer health reimbursement arrangement', 'health', '', 'A small employer HRA (QSEHRA): it can matter if you claim the premium tax credit.'],
    ['GG', 'Income from qualified equity grants under section 83(i)', 'other', '', 'Stock income from an 83(i) election: ask a tax professional.'],
    ['HH', 'Aggregate deferrals under section 83(i) elections as of the close of the calendar year', 'other', '', 'Running total of deferred 83(i) stock income.'],
    ['II', 'Medicaid waiver payments excluded from gross income under Notice 2014-7', 'other', 'Not in box 1.', 'The Form 1040 instructions point to code II for nontaxable Medicaid waiver payments.'],
    ['TA', 'Employer contributions under a section 128 Trump account contribution program paid to a Trump account of an employee or a dependent of an employee', 'new', '', 'New on 2026 W-2s. From July 4, 2026 employers may contribute up to $2,500 a year.'],
    ['TP', 'Total amount of cash tips reported to the employer', 'new', 'Tips you reported to your employer are part of box 1.', 'New on 2026 W-2s. Relevant to the deduction for qualified tips (up to $25,000, Schedule 1-A); box 14b shows the Treasury Tipped Occupation Code.'],
    ['TT', 'Total amount of qualified overtime compensation', 'new', '', 'New on 2026 W-2s. Only the "half" of time-and-a-half is reported here. Relevant to the deduction for qualified overtime (up to $12,500, $25,000 married filing jointly, Schedule 1-A).']
  ];
  var BY = {};
  C.forEach(function (r) { BY[r[0]] = { code: r[0], desc: r[1], group: r[2], box1: r[3], meaning: r[4] }; });
  // letters often misread; I, O, U, X are not used as box 12 codes
  var HINT = { I: 'J or L', O: 'Q or D', U: 'V or W', X: 'K', CC: 'DD or GG', OO: 'DD' };
  function num(s) { if (s == null || s === '') return null; var v = parseFloat(String(s).replace(/,/g, '')); return isFinite(v) ? v : null; }
  function parse(text) {
    var s = ' ' + String(text || '').toUpperCase() + ' ';
    s = s.replace(/\bW-?2\b/g, ' ').replace(/\b(BOX|BOXES|CODES?|AND)\b/g, ' ').replace(/\b12\s*[A-D]\b/g, ' ');
    var re = /(^|[^A-Z0-9])([A-Z]{1,2})(?![A-Z0-9])\s*[:=\-]?\s*\$?\s*([0-9][0-9,]*(?:\.[0-9]{1,2})?)?/g, m, out = [], seen = {};
    while ((m = re.exec(s)) !== null) {
      var code = m[2], amt = num(m[3]);
      if (amt === null) re.lastIndex = m.index + m[1].length + m[2].length;
      var key = code + '|' + (amt === null ? '' : amt);
      if (seen[key]) continue; seen[key] = 1;
      if (BY[code]) out.push({ code: code, amount: amt, known: true, info: BY[code] });
      else out.push({ code: code, amount: amt, known: false, hint: HINT[code] || '' });
    }
    return out;
  }
  function round2(v) { return Math.round(v * 100) / 100; }
  function summary(items) {
    var r = { known: 0, unknown: 0, isNew: 0, pretax: 0, roth: 0 };
    items.forEach(function (it) {
      if (!it.known) { r.unknown++; return; }
      r.known++;
      if (it.info.group === 'new') r.isNew++;
      if (it.amount !== null && /^(D|E)$/.test(it.code)) r.pretax += it.amount;
      if (it.amount !== null && /^(AA|BB)$/.test(it.code)) r.roth += it.amount;
    });
    r.pretax = round2(r.pretax); r.roth = round2(r.roth); r.deferrals = round2(r.pretax + r.roth);
    return r;
  }
  function usd(v) { return '$' + Number(v).toLocaleString('en-US', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 }); }
  var api = { CODES: C, BY: BY, parse: parse, summary: summary, usd: usd };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.W2Box12 = api;
})(this);
