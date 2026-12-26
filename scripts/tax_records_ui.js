/* UI for /how-long-to-keep-tax-records/. Lumen & Ledger, CC BY 4.0. No tracking. */
(function () {
  var T = window.TaxRecords; function el(id) { return document.getElementById(id); }
  function escH(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function rows() {
    return [].slice.call(document.querySelectorAll('tr.rr')).map(function (tr) {
      function v(c) { return tr.querySelector('.' + c).value; }
      var k = v('kind');
      return { label: v('lab'), kind: (k === 'sold' || k === 'owned') ? 'property' : k, sold: k === 'sold', taxYear: v('ty'), filed: v('filed'), paid: v('paid'), situation: v('sit'), _k: k };
    }).filter(function (r) { return r.label || r.taxYear || r.filed || r._k === 'owned'; });
  }
  function today() { return window.TAXREC_TODAY || new Date(); }
  var last = null;
  function run() {
    var list = rows(); if (!list.length) { el('out').textContent = 'Enter at least one set of records.'; last = null; return; }
    var res = T.checkAll(list, today()), s = res.summary; last = res;
    var h = '<table><thead><tr><th>Records</th><th>Keep until</th><th>Status</th><th>Counted as</th></tr></thead><tbody>';
    res.rows.forEach(function (r) {
      var st, until = r.keepLabel || '-', how = r.basis || '';
      if (r.status === 'shred') st = '<b>Federal period over</b>: see the checks below before you shred';
      else if (r.status === 'soon') st = 'Keep: ' + r.daysLeft + ' days left';
      else if (r.status === 'keep') st = 'Keep: about ' + Math.floor(r.daysLeft / 30.44) + ' months left';
      else if (r.status === 'forever') { st = '<b>Keep indefinitely</b>'; until = 'No limit'; how = 'No return or fraudulent return: no period of limitations'; }
      else if (r.status === 'own') { st = '<b>Keep while you own it</b>'; until = 'Sale year + 3 years'; how = 'Needed for basis, depreciation and gain or loss'; }
      else if (r.status === 'noyear') st = 'Enter the tax year (for property: the year you sold it)';
      else if (r.status === 'badfiled') st = 'Check the dates: a return is filed after the end of its tax year';
      else st = 'Enter the date the tax was due or paid';
      if (r.noFiled && r.keep) how += ' (no filing date entered)';
      h += '<tr><td>' + escH(r.label) + '</td><td>' + until + '</td><td>' + st + '</td><td>' + how + '</td></tr>';
    });
    h += '</tbody></table><p>';
    h += s.shred ? '<b>' + s.shred + ' set' + (s.shred > 1 ? 's' : '') + ' of records past the federal period.</b> ' : 'Nothing is past the federal period yet. ';
    if (s.next) h += 'Next one free: ' + escH(s.next.label) + ', ' + s.next.keepLabel + '. ';
    if (s.forever) h += s.forever + ' to keep indefinitely. ';
    if (s.own) h += s.own + ' property file' + (s.own > 1 ? 's' : '') + ' to keep until you sell. ';
    if (s.unknown) h += s.unknown + ' row' + (s.unknown > 1 ? 's' : '') + ' with missing or wrong dates.';
    h += '</p>';
    if (s.shred) h += '<p class="note">Before you shred: keep anything that shows the basis of a house or investment you still own, check your state\'s period, and ask whether a lender or insurer needs the papers.</p>';
    h += '<p class="note" style="margin-top:10px"><b>Next step:</b> the <a href="https://lumenledger.gumroad.com/l/tax-document-organizer-2026">Tax Document Organizer 2026</a> ($5, Excel / Google Sheets / LibreOffice) lists the W-2s, 1099s and 1098s you expect from each employer, bank and broker, flags the late ones, and gives you one place to note when you filed.</p>';
    el('out').innerHTML = h;
  }
  el('ics').addEventListener('click', function () {
    run(); if (!last) return; var d = today();
    var stamp = d.getFullYear() + ('0' + (d.getMonth() + 1)).slice(-2) + ('0' + d.getDate()).slice(-2);
    var blob = new Blob([T.ics(last.rows, stamp)], { type: 'text/calendar' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'tax-records-shred-dates.ics'; document.body.appendChild(a); a.click(); a.remove();
  });
  [].slice.call(document.querySelectorAll('.box input,.box select')).forEach(function (i) { i.addEventListener('input', run); i.addEventListener('change', run); });
  run();
})();
