/* Form 1099-K reconciliation UI - Lumen & Ledger - MIT License */
(function () {
  'use strict';
  function $(id) { return document.getElementById(id); }
  function money(x) {
    var s = '$' + Math.abs(x).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return x < 0 ? '−' + s : s;
  }
  var IDS = ['k1099', 'nonBusiness', 'offPlatform', 'refunds', 'cogs', 'fees', 'postage', 'otherExp', 'records'];
  function run() {
    var p = {};
    IDS.forEach(function (k) { p[k] = $(k).value; });
    var r = K1099Recon.calc(p);
    var h = '<p class="big">Estimated net profit: ' + money(r.net) + '</p>';
    if (r.k1099 > 0) h += '<p>Your Forms 1099-K show ' + money(r.k1099) + '. The estimated profit is ' + money(r.gapToNet) + ' lower' + (r.netPctOf1099 === null ? '' : ' (' + r.netPctOf1099.toFixed(2) + '% of the 1099-K total)') + '. The table shows where the difference goes.</p>';
    h += '<table class="res"><tr><th>Step</th><th>Where it goes</th><th>Amount</th></tr>' +
      '<tr><td>Gross on your Forms 1099-K (box 1a)</td><td>starting point</td><td class="n">' + money(r.k1099) + '</td></tr>' +
      '<tr><td>− not business sales (personal items, duplicates, errors)</td><td>outside Schedule C (see FAQ)</td><td class="n">' + money(-r.nonBusiness) + '</td></tr>' +
      '<tr><td>+ business sales with no 1099-K</td><td>still income</td><td class="n">' + money(r.offPlatform) + '</td></tr>' +
      '<tr style="font-weight:700"><td>Gross receipts</td><td>line 1</td><td class="n">' + money(r.line1) + '</td></tr>' +
      '<tr><td>− refunds and allowances to buyers</td><td>line 2</td><td class="n">' + money(-r.line2) + '</td></tr>' +
      '<tr><td>= line 1 − line 2</td><td>line 3</td><td class="n">' + money(r.line3) + '</td></tr>' +
      '<tr><td>− cost of goods sold</td><td>line 4 (Part III)</td><td class="n">' + money(-r.line4) + '</td></tr>' +
      '<tr style="font-weight:700"><td>Gross profit</td><td>line 5</td><td class="n">' + money(r.line5) + '</td></tr>' +
      '<tr><td>− platform fees</td><td>expense (Part II)</td><td class="n">' + money(-r.fees) + '</td></tr>' +
      '<tr><td>− postage and labels you paid</td><td>expense (Part II)</td><td class="n">' + money(-r.postage) + '</td></tr>' +
      '<tr><td>− other business expenses</td><td>expense (Part II)</td><td class="n">' + money(-r.otherExp) + '</td></tr>' +
      '<tr style="font-weight:700"><td>Estimated net profit</td><td>before other Schedule C items</td><td class="n">' + money(r.net) + '</td></tr></table>';
    if (r.warnings.indexOf('nonBusiness') >= 0) h += '<p class="err">The non-business amount is larger than your 1099-K total. Check the figures.</p>';
    else if (r.warnings.indexOf('line1') >= 0) h += '<p class="err">Gross receipts are below zero. Check the figures.</p>';
    if (r.warnings.indexOf('refunds') >= 0) h += '<p class="err">Refunds are larger than gross receipts. Check the figures.</p>';
    if (r.records !== null) {
      var g = r.recordsGap;
      h += '<p><b>1099-K vs your own sales records:</b> ';
      if (Math.abs(g) < 0.005) h += 'they match.</p>';
      else if (g > 0) h += 'the 1099-K is ' + money(g) + ' higher (' + r.recordsGapPct.toFixed(2) + '%). Common reasons: your records are net of refunds or fees, or leave out shipping charged to buyers, or you have more than one shop under the same taxpayer ID. If the 1099-K itself is wrong, ask the issuer for a corrected form.</p>';
      else h += 'the 1099-K is ' + money(-g) + ' lower (' + Math.abs(r.recordsGapPct).toFixed(2) + '%). Common reasons: sales paid outside the platform\'s payment system, or a different date range. Income is reportable even when it is not on a 1099-K.</p>';
    }
    if (r.line1 > 0) h += '<p class="note" style="margin-top:10px"><b>Next step:</b> next January, skip the rebuild from scattered reports. The <a href="https://lumenledger.gumroad.com/l/online-seller-profit-tracker">Etsy &amp; eBay Profit Tracker 2027</a> ($7) logs every order with fees and item cost as you go and has a Schedule C Part III tab. Filing your 2026 return now? The <a href="https://lumenledger.gumroad.com/l/seller-tax-season-kit-2027">Seller Tax Season Kit</a> ($12 instead of $17) adds the 1099-NEC tracker and the Tax Document Organizer.</p>';
    $('res').innerHTML = h;
  }
  IDS.forEach(function (k) { $(k).addEventListener('input', run); });
  run();
})();
