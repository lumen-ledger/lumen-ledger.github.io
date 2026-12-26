/* Late 1099 penalty estimator UI - Lumen & Ledger - MIT License */
(function () {
  'use strict';
  function $(id) { return document.getElementById(id); }
  var L = Late1099, usd = L.usd;
  function fmt(s) { var t = L.day(s); return t === null ? s : new Date(t).toLocaleDateString('en-US', { timeZone: 'UTC', month: 'long', day: 'numeric', year: 'numeric' }); }
  function today() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  var EX = { form: 'nec', count: '4', paper: false, irsNot: false, irs: '2027-02-20', payNot: false, pay: '2027-03-15', small: 'yes' };
  function load(o) {
    $('form').value = o.form; $('count').value = o.count; $('paper').checked = o.paper;
    $('irsnot').checked = o.irsNot; $('irs').value = o.irs; $('paynot').checked = o.payNot; $('pay').value = o.pay; $('small').value = o.small;
    run();
  }
  function line(name, due, p, n) {
    var s = p.status, pen = p.penalty, h = '<tr><td>' + name + '</td><td>' + fmt(due) + '</td><td>';
    if (s.idx < 0) h += s.filed ? 'On time' : 'Not due yet';
    else if (s.notYet) h += 'Not filed' + (s.late !== null ? ' (' + s.late + ' days past due)' : '');
    else h += s.late + ' days late';
    h += '</td><td>' + (pen.rate ? '$' + pen.rate + ' x ' + n : '-') + '</td><td><b>' + usd(pen.amount) + '</b>' + (pen.capped ? ' (annual maximum ' + usd(pen.cap) + ')' : '') + '</td></tr>';
    return h;
  }
  function run() {
    var misc = $('form').value === 'misc';
    $('paperrow').style.display = misc ? '' : 'none';
    $('irs').disabled = $('irsnot').checked; $('pay').disabled = $('paynot').checked;
    var r = L.estimate({ form: $('form').value, count: $('count').value, paper: misc && $('paper').checked,
      irsFiled: $('irsnot').checked ? '' : $('irs').value, payeeFiled: $('paynot').checked ? '' : $('pay').value,
      asOf: $('asof').value || today(), small: $('small').value === 'yes' });
    if (!r.count) { $('res').innerHTML = '<p>Enter how many forms are late.</p>'; return; }
    if ((!$('irsnot').checked && !$('irs').value) || (!$('paynot').checked && !$('pay').value)) { $('res').innerHTML = '<p>Enter both dates, or tick "not sent yet".</p>'; return; }
    var h = '<table class="res"><tr><th>Copy</th><th>Due</th><th>Status</th><th>Rate</th><th>Estimated penalty</th></tr>' +
      line('IRS copy (section 6721)', r.irsDue, r.irs, r.count) + line('Recipient copy (section 6722)', r.payeeDue, r.payee, r.count) +
      '<tr><td colspan="4"><b>Total estimate</b></td><td><b>' + usd(r.total) + '</b></td></tr></table>';
    var tips = [];
    [['IRS copy', r.irs], ['recipient copy', r.payee]].forEach(function (x) {
      var f = x[1].ifFiledNow;
      if (f) tips.push('Send the ' + x[0] + ' by <b>' + fmt(f.by) + '</b> and its penalty drops from ' + usd(x[1].penalty.amount) + ' to ' + usd(f.amount) + ' ($' + f.rate + ' per form).');
      else if (x[1].status.notYet) tips.push('The ' + x[0] + ' is already in the top tier ($340 per form): sending it now does not lower the rate. A deliberate failure to file is a different case: intentional disregard, at least $690 per form with no maximum.');
    });
    if (tips.length) h += '<p>' + tips.join('<br>') + (r.irs.ifFiledNow || r.payee.ifFiledNow ? '<br>If you send what is missing in time: <b>' + usd(r.totalIfFiledNow) + '</b> in total.' : '') + '</p>';
    if (r.irs.status.notYet || r.payee.status.notYet) h += '<p style="font-size:.9rem">"Not filed" rows are priced at the not-filed rate ($340), as if nothing is ever sent.</p>';
    h += '<p style="font-size:.9rem">Estimate only, not a bill: the IRS decides the amount. No penalty applies to a failure you can show was due to reasonable cause and not to willful neglect.</p>';
    h += '<p class="note" style="margin-top:10px"><b>Next step:</b> the cheapest penalty is the one you never get. The <a href="https://lumenledger.gumroad.com/l/contractor-1099-tracker">Contractor Payments &amp; 1099-NEC Tracker 2027</a> ($5) adds up what you paid each payee against the $2,000 threshold, leaves card and PayPal payments out, flags missing W-9s and shows the deadlines (February 1, 2027 for 2026 1099-NECs).</p>';
    $('res').innerHTML = h;
  }
  ['form', 'count', 'paper', 'irsnot', 'irs', 'paynot', 'pay', 'small', 'asof'].forEach(function (id) { $(id).addEventListener('input', run); $(id).addEventListener('change', run); });
  $('example').addEventListener('click', function () { load(EX); });
  $('asof').value = today();
  load(EX);
})();
