/* Startup costs deduction calculator UI - Lumen & Ledger - MIT License */
(function () {
  'use strict';
  function $(id) { return document.getElementById(id); }
  function money(x) {
    var s = '$' + Math.abs(x).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return x < 0 ? '−' + s : s;
  }
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var IDS = ['spent', 'property', 'month', 'year'];
  function run() {
    var p = {};
    IDS.forEach(function (k) { p[k] = $(k).value; });
    var r = StartupCosts.calc(p);
    var s0 = r.schedule[0];
    var h = '<p class="big">Deduction for ' + r.year + ': ' + money(r.firstYear) + '</p>';
    h += '<table class="res"><tr><th colspan="2">First tax year (' + r.year + ', business began in ' + MONTHS[r.month - 1] + ')</th></tr>' +
      '<tr><td>Startup costs (what you spent minus equipment and other property)</td><td class="n">' + money(r.costs) + '</td></tr>' +
      '<tr><td>Deducted right away (up to $5,000)</td><td class="n">' + money(r.immediate) + '</td></tr>' +
      '<tr><td>Left to amortize over 180 months</td><td class="n">' + money(r.remainder) + '</td></tr>' +
      '<tr><td>Amortization for ' + s0.months + ' month' + (s0.months === 1 ? '' : 's') + ' of ' + r.year + ' (' + money(r.monthly) + ' a month)</td><td class="n">' + money(s0.amort) + '</td></tr>' +
      '<tr style="font-weight:700"><td>Total startup cost deduction for ' + r.year + '</td><td class="n">' + money(r.firstYear) + '</td></tr></table>';
    if (r.phase === 'reduced') h += '<p class="err">Your startup costs are above $50,000, so the $5,000 is reduced dollar for dollar by the excess (' + money(r.reduction) + ').</p>';
    if (r.phase === 'none') h += '<p class="err">Above $55,000 there is no immediate deduction: everything is amortized over 180 months.</p>';
    if (r.property > 0) h += '<p>' + money(r.property) + ' of equipment and other property is left out: it is not a startup cost and is depreciated (or expensed under section 179) instead.</p>';
    if (r.remainder > 0) {
      h += '<details><summary>Year-by-year schedule to ' + r.lastYear + '</summary><table class="res"><tr><th>Tax year</th><th>Months</th><th>Amortization</th><th>Total deduction</th></tr>';
      r.schedule.forEach(function (x) {
        h += '<tr><td>' + x.year + '</td><td class="n">' + x.months + '</td><td class="n">' + money(x.amort) + '</td><td class="n">' + money(x.total) + '</td></tr>';
      });
      h += '</table></details>';
    }
    h += '<p class="note" style="margin-top:10px"><b>Next step:</b> the line between startup costs, equipment and supplies is easier to draw while you spend. The <a href="https://lumenledger.gumroad.com/l/online-seller-profit-tracker">Etsy &amp; eBay Profit Tracker 2027</a> ($7) has an Other expenses tab with a category and a note on every line, so each purchase is labelled before tax time.</p>';
    $('res').innerHTML = h;
  }
  IDS.forEach(function (k) { $(k).addEventListener('input', run); $(k).addEventListener('change', run); });
  $('regex').addEventListener('click', function () {
    var v = { spent: 41000, property: 0, month: 7, year: 2011 };
    IDS.forEach(function (k) { $(k).value = v[k]; });
    run();
  });
  run();
})();
