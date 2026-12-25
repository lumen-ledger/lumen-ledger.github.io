/* Music lesson tuition calculator UI - Lumen & Ledger - MIT License */
(function () {
  'use strict';
  function $(id) { return document.getElementById(id); }
  function money(x) { return '$' + x.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function run() {
    var r = MusicTuition.calc({
      rate30: $('rate').value, weeksOff: $('off').value, flexWeeks: $('flex').value, months: $('months').value,
      surchargePct: $('sur').value, feesPerYear: $('fees').value, roundUp: $('round').checked,
      students: { m30: $('s30').value, m45: $('s45').value, m60: $('s60').value }
    });
    var names = { m30: '30 min', m45: '45 min', m60: '60 min' };
    var h = '<p><b>' + r.lessons + ' lessons a year</b>, billed in ' + r.months + ' monthly payments.</p>';
    if (!r.lessons) h += '<p class="err">No lessons left: weeks closed plus flex weeks cover the whole year.</p>';
    h += '<table class="res"><tr><th>Lesson</th><th>Rate per lesson</th><th>Monthly tuition</th><th>Per lesson, really</th><th>Students</th></tr>';
    Object.keys(names).forEach(function (k) {
      var x = r.rows[k];
      h += '<tr><td>' + names[k] + '</td><td class="n">' + money(x.rate) + '</td><td class="n"><b>' + money(x.monthly) + '</b></td><td class="n">' + money(x.perLesson) + '</td><td class="n">' + x.students + '</td></tr>';
    });
    h += '</table><p>Studio with ' + r.studentsTotal + ' students: <span class="big">' + money(r.grossPerYear) + '</span> a year, ' + money(r.grossPerBillingMonth) + ' in each billing month (before cancellations, card fees and taxes).</p>';
    $('res').innerHTML = h;
    var t = '<table class="res"><tr><th>Months billed</th><th>Monthly tuition, 30 min</th></tr>';
    r.byMonths.forEach(function (m) { t += '<tr><td>' + m.months + '</td><td class="n">' + money(m.monthly30) + '</td></tr>'; });
    $('bym').innerHTML = t + '</table>';
    var len = $('mlen').value;
    var q = MusicTuition.midYear({
      rate30: $('rate').value, length: len, lessonsLeft: $('mleft').value, monthsLeft: $('mmonths').value,
      surchargePct: $('sur').value, roundUp: $('round').checked, monthly: r.rows[len].monthly,
      firstMonthScheduled: $('fsched').value, firstMonthLeft: $('fleft').value
    });
    var m = '<p><b>Spread the rest of the season:</b> ' + q.lessonsLeft + ' lessons × ' + money(q.rate) +
      ' = <span class="big">' + money(q.perMonth) + '</span> a month for ' + q.monthsLeft + ' payments (' + money(q.billedTotal) + ' in total).</p>';
    m += q.firstMonthScheduled ? '<p><b>Or prorate only the joining month:</b> ' + q.firstMonthLeft + ' of ' + q.firstMonthScheduled +
      ' lessons of the normal ' + money(r.rows[len].monthly) + ' = <b>' + money(q.firstMonth) + '</b>, then the normal tuition.</p>'
      : '<p class="err">Enter the lessons scheduled in the joining month to see the prorated first payment.</p>';
    $('mres').innerHTML = m;
  }
  ['rate', 'off', 'flex', 'months', 'sur', 'fees', 'round', 's30', 's45', 's60', 'mlen', 'mleft', 'mmonths', 'fsched', 'fleft'].forEach(function (id) {
    $(id).addEventListener('input', run); $(id).addEventListener('change', run);
  });
  run();
})();
