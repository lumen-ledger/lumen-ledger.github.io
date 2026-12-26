/* W-2 box 12 code lookup UI - Lumen & Ledger - MIT License */
(function () {
  'use strict';
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var W = W2Box12, EXAMPLE = '12a D 6,500\n12b DD 8,240.16\n12c W 1,000\n12d TT 1,850';
  function run() {
    var items = W.parse($('codes').value), h = '';
    if (!items.length) { $('res').innerHTML = '<p>Type the letters you see in box 12 (12a to 12d), with or without the amounts, for example <b>D 6500, DD 8240</b>.</p>'; return; }
    h += '<table class="res"><tr><th>Code</th><th>What the IRS says it is</th><th>Box 1 (wages)</th><th>What it can mean for you</th></tr>';
    items.forEach(function (it) {
      var amt = it.amount === null ? '' : '<br><span class="amt">' + esc(W.usd(it.amount)) + '</span>';
      if (!it.known) {
        h += '<tr class="unk"><td><b>' + esc(it.code) + '</b>' + amt + '</td><td colspan="3">Not a box 12 code in the 2026 IRS list.' +
          (it.hint ? ' Check the letter: it may be <b>' + esc(it.hint) + '</b>.' : '') + ' If the letter is right, ask your employer what it is.</td></tr>';
        return;
      }
      var f = it.info;
      h += '<tr' + (f.group === 'new' ? ' class="new"' : '') + '><td><b>' + esc(f.code) + '</b>' + (f.group === 'new' ? ' <span class="tag">new</span>' : '') + amt + '</td><td>' + esc(f.desc) + '</td><td>' +
        esc(f.box1 || 'Not stated in the code instructions.') + '</td><td>' + esc(f.meaning) + '</td></tr>';
    });
    h += '</table>';
    var s = W.summary(items), notes = [];
    if (s.deferrals > 0) notes.push('Your 401(k)/403(b) deferrals on this W-2 (codes D, E, AA, BB): <b>' + esc(W.usd(s.deferrals)) + '</b> (' + esc(W.usd(s.pretax)) + ' pre-tax, ' + esc(W.usd(s.roth)) + ' Roth). If you had more than one employer, add up every W-2 against the one yearly limit.');
    if (s.isNew) notes.push('Codes TA, TP and TT appear for the first time on W-2s for 2026: see the section on the new codes below.');
    if (items.length > 4) notes.push('The IRS lets employers enter at most four items in box 12 of Copy A: if you count more than four, ask your employer where the rest are reported.');
    if (notes.length) h += '<ul>' + notes.map(function (n) { return '<li>' + n + '</li>'; }).join('') + '</ul>';
    h += '<p class="note" style="margin-top:10px"><b>Next step:</b> waiting for other forms? The <a href="https://lumenledger.gumroad.com/l/tax-document-organizer-2026">Tax Document Organizer</a> ($5) lists every W-2, 1099 and 1098 you expect, fills in its due date and flags what is late.' + (s.deferrals > 0 ? ' Setting your 2027 401(k) amount? The <a href="https://lumenledger.gumroad.com/l/paycheck-contribution-planner-2027">Paycheck Contribution Planner 2027</a> ($7) works out the amount per paycheck and turns red over the IRS limit.' : '') + '</p>';
    $('res').innerHTML = h;
  }
  $('codes').addEventListener('input', run);
  $('example').addEventListener('click', function () { $('codes').value = EXAMPLE; run(); });
  $('clear').addEventListener('click', function () { $('codes').value = ''; run(); });
  $('codes').value = EXAMPLE; run();
})();
