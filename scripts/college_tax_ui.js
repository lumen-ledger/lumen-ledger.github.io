/* 1098-T / 1099-Q calculator UI - Lumen & Ledger - MIT License */
(function () {
  'use strict';
  function $(id) { return document.getElementById(id); }
  function v(id) { return $(id).value; }
  var C = CollegeTax, u = C.usd;
  function row(l, t, a, cls) { return '<tr' + (cls ? ' class="' + cls + '"' : '') + '><td>' + l + '</td><td>' + t + '</td><td class="n">' + u(a) + '</td></tr>'; }
  function runS() {
    var deg = $('s-deg').value === 'yes';
    var s = C.scholarship({ total: v('s-total'), degreeCandidate: deg, services: v('s-serv'), nonQualified: v('s-nq'), qee: v('s-qee') });
    var h = '';
    if (!s.degree) {
      h = '<p class="big">' + u(s.taxable) + ' taxable</p><p>You are not a degree candidate at an eligible school: the IRS worksheet stops at line 1 and the whole grant is taxable.</p>';
    } else {
      h = '<p class="big">' + u(s.taxable) + ' taxable · ' + u(s.taxFree) + ' tax-free</p>';
      h += '<table class="res"><tr><th>Line</th><th>Worksheet 1-1</th><th>Amount</th></tr>' +
        row(1, 'Total scholarships and grants', s.l1) + row(2, 'Part paid for teaching, research or other required services', s.l2) +
        row(3, 'Line 1 minus line 2', s.l3) + row(4, 'Part you had to use for other than qualified expenses (e.g. room and board)', s.l4) +
        row(5, 'Line 3 minus line 4', s.l5) + row(6, 'Qualified education expenses', s.l6) +
        row(7, 'Smaller of line 5 or 6: tax-free part', s.l7) + row(8, 'Line 5 minus line 7', s.l8) +
        row(9, '<b>Taxable part: lines 2 + 4 + 8</b>', s.l9, 'tot') + '</table>';
      if (s.taxable > 0) h += '<p>Report: any part already in box 1 of a W-2 (usually line 2) is in Form 1040 line 1a with your wages; the rest goes on Schedule 1 (Form 1040), line 8r. If the student files a return, the taxable part is the student\'s income, not the parent\'s.</p>';
      else h += '<p>Nothing to report as income from this worksheet.</p>';
    }
    h += '<p class="note" style="margin-top:10px"><b>Next step:</b> the <a href="https://lumenledger.gumroad.com/l/tax-document-organizer-2026">Tax Document Organizer</a> ($5, Excel / Google Sheets) tracks when your 1098-T and 1099-Q should arrive alongside your W-2s and 1099s, and flags what is late.</p>';
    $('s-res').innerHTML = h;
  }
  function runQ() {
    var q = C.qtp({ box1: v('q-b1'), box2: v('q-b2'), qee: v('q-qee'), aid: v('q-aid'), credit: v('q-cr') });
    var h = '<p class="big">' + u(q.taxable) + ' of earnings taxable</p>';
    h += '<table class="res"><tr><th></th><th>Step</th><th>Amount</th></tr>' +
      row('A', 'Gross distribution (box 1)', q.box1) + row('B', 'Earnings (box 2)', q.box2) +
      row('C', 'Adjusted qualified education expenses (AQEE) = expenses − tax-free aid − expenses used for a credit', q.aqee) +
      row('D', q.covered ? 'AQEE covers the whole distribution: all earnings tax-free' : 'Tax-free earnings = B × C ÷ A', q.taxFreeEarnings) +
      row('E', '<b>Taxable earnings = B − D</b>', q.taxable, 'tot') + '</table>';
    if (q.taxable > 0) {
      h += '<p>Report the taxable earnings on Schedule 1 (Form 1040), line 8z, on the return of the recipient named on the 1099-Q. The basis part (box 3, ' + u(q.basis) + ') is never taxed.</p>';
      var parts = [];
      if (q.dueToCredit > 0) parts.push(u(q.dueToCredit) + ' is taxable only because expenses were used for the American opportunity or lifetime learning credit (exception 5)');
      if (q.dueToAid > 0) parts.push(u(q.dueToAid) + ' comes from reducing expenses by tax-free scholarships or other tax-free aid (exception 3, up to the amount of that aid)');
      h += '<p><b>10% additional tax, rough estimate:</b> ' + (q.penaltyBase > 0 ? 'may apply to ' + u(q.penaltyBase) + ' (about ' + u(q.penaltyEstimate) + ')' : 'likely none') +
        (parts.length ? '. Of the taxable earnings, ' + parts.join('; ') : '') + '. Death, disability and military academy are also exceptions. Form 5329 Part II decides the real figure.</p>';
    }
    h += '<p class="note" style="margin-top:10px"><b>Next step:</b> the <a href="https://lumenledger.gumroad.com/l/tax-document-organizer-2026">Tax Document Organizer</a> ($5, Excel / Google Sheets) tracks when your 1098-T and 1099-Q should arrive alongside your W-2s and 1099s, and flags what is late.</p>';
    $('q-res').innerHTML = h;
  }
  ['s-total', 's-serv', 's-nq', 's-qee', 's-deg'].forEach(function (id) { $(id).addEventListener('input', runS); });
  ['q-b1', 'q-b2', 'q-qee', 'q-aid', 'q-cr'].forEach(function (id) { $(id).addEventListener('input', runQ); });
  $('t-copy').addEventListener('click', function () {
    var b1 = Number($('t-b1').value) || 0, b5 = Number($('t-b5').value) || 0;
    $('s-total').value = b5 || ''; $('s-qee').value = b1 || ''; $('s-serv').value = 0; $('s-nq').value = 0; runS();
    $('t-msg').textContent = b5 > b1 ? 'Box 5 is ' + u(b5 - b1) + ' more than box 1: part of the grant may be taxable. Now correct the worksheet below with what was really paid in 2026 (add required books and supplies, remove payments for other years).' : 'Box 5 is not more than box 1: often nothing is taxable, but check the worksheet with your own figures.';
  });
  $('q-ex').addEventListener('click', function () {
    $('q-b1').value = 5300; $('q-b2').value = 950; $('q-qee').value = 8300; $('q-aid').value = 3100; $('q-cr').value = 4000; runQ();
  });
  runS(); runQ();
})();
