/* Schedule C cost of goods sold calculator UI - Lumen & Ledger - MIT License */
(function () {
  'use strict';
  function $(id) { return document.getElementById(id); }
  function money(x) {
    var s = '$' + Math.abs(x).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return x < 0 ? '−' + s : s;
  }
  var IDS = ['begin', 'purchases', 'purchaseReturns', 'personal', 'labor', 'materials', 'other', 'end', 'gross', 'salesReturns', 'soldCost'];
  function run() {
    var p = {};
    IDS.forEach(function (k) { p[k] = $(k).value; });
    var r = SchedCCogs.calc(p);
    var rows = [
      ['35', 'Inventory at beginning of year', r.l35],
      ['36', 'Purchases less cost of items withdrawn for personal use', r.l36],
      ['37', 'Cost of labor (not what you paid yourself)', r.l37],
      ['38', 'Materials and supplies', r.l38],
      ['39', 'Other costs (freight-in, containers…)', r.l39],
      ['40', 'Add lines 35 through 39', r.l40],
      ['41', 'Inventory at end of year', r.l41],
      ['42', 'Cost of goods sold (line 40 − line 41), also goes on line 4', r.l42]
    ];
    var h = '<p class="big">Cost of goods sold: ' + money(r.l42) + '</p>';
    h += '<table class="res"><tr><th>Line</th><th>Schedule C, Part III</th><th>Amount</th></tr>';
    rows.forEach(function (x) {
      var b = (x[0] === '42' || x[0] === '40') ? ' style="font-weight:700"' : '';
      h += '<tr' + b + '><td>' + x[0] + '</td><td>' + x[1] + '</td><td class="n">' + money(x[2]) + '</td></tr>';
    });
    h += '</table>';
    if (r.warnings.indexOf('purchases') >= 0) h += '<p class="err">Line 36 is below zero: returns and personal withdrawals are larger than purchases. Check the amounts.</p>';
    if (r.warnings.indexOf('negative') >= 0) h += '<p class="err">Ending inventory is larger than everything available for sale. Usually a count or a cost is missing (beginning inventory, purchases): check before you file.</p>';
    if (r.gross) {
      h += '<table class="res"><tr><th colspan="2">Gross profit</th></tr>' +
        '<tr><td>Gross receipts (line 1)</td><td class="n">' + money(r.gross) + '</td></tr>' +
        '<tr><td>Returns and allowances (line 2)</td><td class="n">' + money(r.salesReturns) + '</td></tr>' +
        '<tr><td>Net receipts</td><td class="n">' + money(r.netReceipts) + '</td></tr>' +
        '<tr><td>Cost of goods sold (line 4)</td><td class="n">' + money(r.l42) + '</td></tr>' +
        '<tr style="font-weight:700"><td>Gross profit</td><td class="n">' + money(r.grossProfit) + '</td></tr>' +
        '<tr><td>Gross profit as % of net receipts</td><td class="n">' + (r.marginPct === null ? '-' : r.marginPct.toFixed(2) + '%') + '</td></tr></table>';
    }
    if (r.soldCost !== null) {
      var g = r.gap;
      h += '<p><b>Check against your order log:</b> the items you sold cost you ' + money(r.soldCost) + '; line 42 is ' + money(r.l42) + '. ';
      if (Math.abs(g) < 0.005) h += 'They match.</p>';
      else if (g > 0) h += 'Line 42 is ' + money(g) + ' higher: items lost, damaged, given away or not counted at year end, or freight-in and other costs that are not in the order log. Worth a look before filing.</p>';
      else h += 'Line 42 is ' + money(-g) + ' lower: some sold items may not be in purchases or beginning inventory, or the year-end count includes items already sold.</p>';
    }
    if (r.l42) h += '<p class="note" style="margin-top:10px"><b>Next step:</b> this year, skip the January reconstruction. The <a href="https://lumenledger.gumroad.com/l/online-seller-profit-tracker">Etsy &amp; eBay Profit Tracker 2027</a> ($7) logs every order with its fees and item cost and has a Schedule C Part III tab, so beginning inventory, purchases and line 42 are already totalled. Filing 2026 now? The <a href="https://lumenledger.gumroad.com/l/seller-tax-season-kit-2027">Seller Tax Season Kit</a> ($12) adds the 1099-NEC Tracker and the Tax Document Organizer.</p>';
    $('res').innerHTML = h;
  }
  IDS.forEach(function (k) { $(k).addEventListener('input', run); });
  $('pub334').addEventListener('click', function () {
    var v = { begin: 37845, purchases: 285900, purchaseReturns: 0, personal: 2650, labor: 0, materials: 0, other: 0, end: 32955, gross: 400000, salesReturns: 14940, soldCost: '' };
    IDS.forEach(function (k) { $(k).value = v[k]; });
    run();
  });
  run();
})();
