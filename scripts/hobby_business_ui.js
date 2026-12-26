/* Hobby vs business tax comparison UI - Lumen & Ledger - MIT License */
(function () {
  'use strict';
  function $(id) { return document.getElementById(id); }
  function money(x) {
    var s = '$' + Math.abs(x).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return x < 0 ? '−' + s : s;
  }
  var IDS = ['receipts', 'cogs', 'expenses', 'fedRate', 'stateRate'];
  function run() {
    var p = {};
    IDS.forEach(function (k) { p[k] = $(k).value; });
    p.useCogs = $('useCogs').checked;
    var r = HobbyBusiness.calc(p), h = r.hobby, b = r.business;
    var out;
    if (Math.abs(r.diff) < 0.005) out = 'Both treatments come to about the same tax.';
    else if (r.diff > 0) out = 'As a hobby: ' + money(r.diff) + ' less tax this year.';
    else out = 'As a business: ' + money(-r.diff) + ' less tax this year.';
    var t = '<p class="big">' + out + '</p>';
    t += '<table class="res"><tr><th></th><th>Hobby</th><th>Business</th></tr>' +
      '<tr><td>Where it goes</td><td>Schedule 1, line 8j</td><td>Schedule C + SE</td></tr>' +
      '<tr><td>Taxable from this activity</td><td class="n">' + money(h.income) + '</td><td class="n">' + money(b.profit - b.halfSe) + '</td></tr>' +
      '<tr><td>Self-employment tax</td><td class="n">' + money(0) + '</td><td class="n">' + money(b.se) + '</td></tr>' +
      '<tr><td>Income tax at ' + r.rate + '%</td><td class="n">' + money(h.incomeTax) + '</td><td class="n">' + money(b.incomeTax) + '</td></tr>' +
      '<tr style="font-weight:700"><td>Total tax from this activity</td><td class="n">' + money(h.total) + '</td><td class="n">' + money(b.total) + '</td></tr></table>';
    t += '<p style="font-size:.93rem">Business profit ' + money(b.profit) + ' (receipts − cost of goods − other expenses). Hobby: other expenses count for $0.' +
      (b.profit < 0 ? ' The business loss lowers tax on your other income; that is why the total is negative.' : '') + '</p>';
    if (r.breakEven !== null) t += '<p><b>Break-even:</b> with other expenses above ' + money(r.breakEven) + ' (about ' + r.breakEvenPct + '% of receipts), business treatment costs less tax than hobby treatment at this rate.</p>';
    else if (r.receipts > 0 && r.rate > 0) t += '<p><b>Break-even:</b> with these numbers business treatment is not more expensive even with $0 of other expenses.</p>';
    if (r.warnings.indexOf('cogs') >= 0) t += '<p class="err">Cost of goods sold is larger than receipts: check the numbers.</p>';
    if (r.warnings.indexOf('wagebase') >= 0) t += '<p class="err">Above roughly $150,000 of profit the Social Security part of SE tax stops at the yearly wage base: this simple comparison overstates SE tax. Use Schedule SE.</p>';
    if (r.warnings.indexOf('rate') >= 0) t += '<p class="err">Enter your marginal tax rate: with 0% only self-employment tax is compared.</p>';
    if (r.receipts > 0) t += '<p class="note" style="margin-top:10px"><b>Next step:</b> whichever way your facts point, the first factor the IRS lists is complete books and records. The <a href="https://lumenledger.gumroad.com/l/online-seller-profit-tracker">Etsy &amp; eBay Profit Tracker 2027</a> ($7) logs every order with its fees and item cost and keeps inventory at cost, so receipts and cost of goods are already totalled at tax time.</p>';
    $('res').innerHTML = t;
  }
  IDS.forEach(function (k) { $(k).addEventListener('input', run); });
  $('useCogs').addEventListener('change', run);
  run();
})();
