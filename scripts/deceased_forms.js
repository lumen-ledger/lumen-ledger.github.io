/* Deceased taxpayer forms checker - Lumen & Ledger - MIT. Pure functions, no network, no storage. */
(function (root) {
  'use strict';
  // Form 706 filing threshold by year of death (IRS Estate tax page, read 25 Dec 2026).
  var T706 = { 2025: 13990000, 2026: 15000000, 2027: 15480000 };
  var MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

  function lastDay(y, m) { return new Date(Date.UTC(y, m + 1, 0)).getUTCDate(); }
  // Same day number n months later; if that month is shorter, its last day.
  function addMonths(d, n) {
    var y = d.getUTCFullYear(), m = d.getUTCMonth() + n, day = d.getUTCDate();
    y += Math.floor(m / 12); m = ((m % 12) + 12) % 12;
    return new Date(Date.UTC(y, m, Math.min(day, lastDay(y, m))));
  }
  function ymd(y, m, d) { return new Date(Date.UTC(y, m, d)); }
  function fmt(d) { return MONTHS[d.getUTCMonth()] + ' ' + d.getUTCDate() + ', ' + d.getUTCFullYear(); }
  function weekend(d) { var w = d.getUTCDay(); return w === 0 || w === 6; }

  /* in: {death:'YYYY-MM-DD', priorFiled:bool, married:bool, refund:bool, jointBySpouse:bool,
          courtRep:bool, executor:bool, estateIncome:number, yearEndMonth:0-11, grossEstate:number} */
  function check(i) {
    var out = { forms: [], errors: [] };
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(i.death || '');
    if (!m) { out.errors.push('Enter the date of death.'); return out; }
    var death = ymd(+m[1], +m[2] - 1, +m[3]);
    var Y = death.getUTCFullYear();
    if (!(Y in T706)) { out.errors.push('This checker covers deaths in 2025, 2026 and 2027.'); return out; }
    var inc = Number(i.estateIncome), gross = Number(i.grossEstate);
    if (!(inc >= 0)) { out.errors.push('Estate income must be a number, 0 or more.'); return out; }
    if (!(gross >= 0)) { out.errors.push('Estate value must be a number, 0 or more.'); return out; }

    function add(form, what, due, note) {
      out.forms.push({ form: form, what: what, due: due ? fmt(due) : '', weekend: due ? weekend(due) : false, note: note || '' });
    }
    // Prior-year return not yet filed (death between 1 Jan and 15 Apr).
    if (!i.priorFiled && death < ymd(Y, 3, 16)) {
      add('Form 1040 for ' + (Y - 1), 'Last full-year return, not filed before death', ymd(Y, 3, 15),
        'Due on the normal date; file it like any other year.');
    }
    var joint = !!(i.married && i.jointBySpouse);
    add('Form 1040 for ' + Y + ' (final return)', joint ? "Joint return: the decedent's income up to the date of death plus the spouse's income for the whole year"
      : 'Decedent\'s income from 1 January to the date of death', ymd(Y + 1, 3, 15),
      'Due when it would have been due had death not occurred.');
    if (i.refund) {
      if (joint) add('Form 1310', 'Not needed: surviving spouse filing a joint return', null, 'Pub 559 exception.');
      else if (i.courtRep) add('Form 1310', 'Not needed on the original return if the court certificate is attached', null,
        'Still needed with Form 1040-X or 843.');
      else add('Form 1310', 'Statement of person claiming refund due a deceased taxpayer', ymd(Y + 1, 3, 15), 'File with the final return.');
    }
    if (i.executor) add('Form 56', 'Notice concerning fiduciary relationship', null, 'As soon as all necessary information is available.');
    if (inc >= 600) {
      var ye = Number(i.yearEndMonth); if (!(ye >= 0 && ye <= 11)) ye = 11;
      // first estate tax year: ends last day of a month, no longer than 12 months from death
      var endY = ye >= death.getUTCMonth() ? Y : Y + 1;
      var close = ymd(endY, ye, lastDay(endY, ye));
      var due = addMonths(ymd(endY, ye, 1), 4); due = ymd(due.getUTCFullYear(), due.getUTCMonth(), 15);
      var ext = addMonths(ymd(endY, ye, 1), 9); ext = ymd(ext.getUTCFullYear(), ext.getUTCMonth(), lastDay(ext.getUTCFullYear(), ext.getUTCMonth()));
      add('Form SS-4 (EIN for the estate)', 'Every estate that must file Form 1041 needs its own EIN', null, 'As soon as possible.');
      add('Form 1041', 'Estate income tax return, first tax year ending ' + fmt(close), due,
        'Gross income of $600 or more. Form 7004 gives 5½ more months: ' + fmt(ext) + '.');
    } else {
      add('Form 1041', 'Not required for the first year at this income', null, 'Required if estate gross income reaches $600, or a beneficiary is a nonresident alien.');
    }
    var thr = T706[Y], d9 = addMonths(death, 9), d15 = addMonths(death, 15), d5y = addMonths(death, 60);
    if (gross > thr) {
      add('Form 706', 'Estate tax return: gross estate plus adjusted taxable gifts over $' + thr.toLocaleString('en-US'), d9,
        'Form 4768 gives 6 more months: ' + fmt(d15) + '.');
    } else if (i.married) {
      add('Form 706 (portability only)', 'Optional: passes the unused exclusion (DSUE) to the surviving spouse', d9,
        'Timely: ' + fmt(d9) + ' (' + fmt(d15) + ' with Form 4768). Late election under Rev. Proc. 2022-32 up to ' + fmt(d5y) + '.');
    } else {
      add('Form 706', 'Not required: below the $' + thr.toLocaleString('en-US') + ' filing threshold for ' + Y, null, 'Include adjusted taxable gifts in the comparison.');
    }
    return out;
  }
  var api = { check: check, addMonths: addMonths, fmt: fmt, T706: T706 };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.DeceasedForms = api;
})(this);
