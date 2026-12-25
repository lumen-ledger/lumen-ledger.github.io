/* Therapy no-show & late-cancel fee calculator UI - Lumen & Ledger - MIT License */
(function () {
  'use strict';
  function $(id) { return document.getElementById(id); }
  function money(x) { return '$' + x.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 }); }
  function one(x) { return x.toLocaleString('en-US', { maximumFractionDigits: 1 }); }
  function run() {
    var pol = $('policy').value;
    $('amtrow').style.display = pol === 'none' ? 'none' : '';
    $('amtlab').textContent = pol === 'pct' ? 'Fee as % of the session rate' : 'Flat fee per missed session ($)';
    var r = NoShowFee.calc({
      rate: $('rate').value, perWeek: $('pw').value, weeks: $('wk').value, missPct: $('miss').value, refillPct: $('rf').value,
      noChargePct: $('nc').value, waivePct: $('wv').value, collectPct: $('col').value, policy: pol, amount: $('amt').value
    });
    var h = '';
    if (r.issues.length) h += '<p class="err"><b>Check your inputs:</b> ' + r.issues.join('; ') + '.</p>';
    h += '<p>' + one(r.booked) + ' sessions booked a year, about <b>' + one(r.missed) + ' missed</b> (' + one(r.missedPerMonth) + ' a month)' +
      (r.refilled ? ', of which ' + one(r.refilled) + ' refilled from a waitlist and ' + one(r.empty) + ' left empty' : '') + '.</p>';
    h += '<p>Income those empty slots would have earned: <span class="big">' + money(r.lost) + '</span> a year (' + money(r.lostPerWeek) + ' per working week).</p>';
    if (pol !== 'none') {
      h += '<p>With your policy (' + money(r.mine.fee) + ' per chargeable miss, ' + one(r.billable) + ' chargeable misses) you bill ' + money(r.mine.billed) + ' and collect about <b>' + money(r.mine.collected) + '</b>: ' + one(r.mine.recoveredPct) + '% of the lost income. Still lost: <b>' + money(r.mine.netLost) + '</b>.</p>';
    } else {
      h += '<p>With no fee, all of it stays lost unless the slot is refilled.</p>';
    }
    h += '<p>Each 1-point drop in your missed rate is worth ' + money(r.onePointWorth) + ' a year in kept sessions.</p>';
    $('res').innerHTML = h;
    var t = '<table class="res"><tr><th>Policy</th><th>Fee per miss</th><th>Collected / year</th><th>Still lost / year</th></tr>';
    r.compare.forEach(function (c) {
      t += '<tr><td>' + c.label + '</td><td class="n">' + money(c.s.fee) + '</td><td class="n">' + money(c.s.collected) + '</td><td class="n">' + money(c.s.netLost) + '</td></tr>';
    });
    $('cmp').innerHTML = t + '</table>';
  }
  ['rate', 'pw', 'wk', 'miss', 'rf', 'nc', 'wv', 'col', 'policy', 'amt'].forEach(function (id) {
    $(id).addEventListener('input', run); $(id).addEventListener('change', run);
  });
  run();
})();
