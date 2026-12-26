/* 1099-NEC threshold checker UI - Lumen & Ledger - MIT License */
(function () {
  'use strict';
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var usd = Nec1099.usd;
  var ENT = [['individual', 'Individual / sole prop / single-member LLC'], ['partnership', 'Partnership or LLC taxed as one'], ['corp', 'Corporation or LLC taxed as C or S corp']];
  var METH = [['bank', 'Check, cash, bank transfer'], ['zelle', 'Zelle or bank-app transfer'], ['card', 'Credit card, PayPal / Venmo goods & services, other app that issues 1099-K']];
  var EXAMPLE = [
    ['Logo designer', 'individual', 'services', 'bank', 1950],
    ['Virtual assistant', 'individual', 'services', 'zelle', 2400],
    ['Product photographer', 'individual', 'services', 'card', 2600],
    ['Storage unit owner', 'individual', 'rent', 'bank', 2160],
    ['Accounting firm', 'corp', 'services', 'bank', 3000],
    ['Law firm', 'corp', 'legal', 'bank', 2500]
  ];
  function opts(list, v) { return list.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === v ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join(''); }
  function typeOpts(v) { var T = Nec1099.TYPES; return Object.keys(T).map(function (k) { return [k, T[k].label]; }); }
  var rows = [];
  function draw() {
    var h = '<tr><th>Payee</th><th>Payee is</th><th>Payment for</th><th>Paid by</th><th>Amount paid in 2026 ($)</th><th></th></tr>';
    rows.forEach(function (r, i) {
      h += '<tr><td><input data-i="' + i + '" data-k="payee" value="' + esc(r[0]) + '"></td>' +
        '<td><select data-i="' + i + '" data-k="entity">' + opts(ENT, r[1]) + '</select></td>' +
        '<td><select data-i="' + i + '" data-k="type">' + opts(typeOpts(), r[2]) + '</select></td>' +
        '<td><select data-i="' + i + '" data-k="method">' + opts(METH, r[3]) + '</select></td>' +
        '<td><input type="number" min="0" step="0.01" data-i="' + i + '" data-k="amount" value="' + esc(r[4]) + '"></td>' +
        '<td><button type="button" class="s light" data-del="' + i + '" aria-label="Remove row">×</button></td></tr>';
    });
    $('rows').innerHTML = h;
    run();
  }
  var KEYS = { payee: 0, entity: 1, type: 2, method: 3, amount: 4 };
  function onEdit(e) {
    var t = e.target; if (!t || !t.getAttribute) return;
    var i = t.getAttribute('data-i'), k = t.getAttribute('data-k');
    if (i === null || !k) return;
    rows[+i][KEYS[k]] = t.value; run();
  }
  function onClick(e) {
    var t = e.target; if (!t || !t.getAttribute) return;
    var d = t.getAttribute('data-del'); if (d === null) return;
    rows.splice(+d, 1); draw();
  }
  function run() {
    var r = Nec1099.check(rows.map(function (x) { return { payee: x[0], entity: x[1], type: x[2], method: x[3], amount: x[4] }; }));
    if (!r.payees.length) { $('res').innerHTML = '<p>Add at least one payee with a name and an amount.</p>'; return; }
    var h = '<p class="big">' + r.nec + (r.nec === 1 ? ' Form' : ' Forms') + ' 1099-NEC and ' + r.misc + (r.misc === 1 ? ' Form' : ' Forms') + ' 1099-MISC to send</p>';
    h += '<table class="res"><tr><th>Payee</th><th>Paid in 2026</th><th>Form and box</th><th>Why</th></tr>';
    r.payees.forEach(function (p) {
      var f = p.forms.length ? p.forms.map(function (x) { return '<b>' + x.form + '</b> box ' + x.box + ': ' + usd(x.amount); }).join('<br>') : 'None';
      var why = p.notes.slice();
      if (p.card > 0) why.push(usd(p.card) + ' paid by card or payment app: reported by the processor on Form 1099-K, not by you');
      if (p.zelle > 0) why.push(usd(p.zelle) + ' sent by Zelle or bank-app transfer is counted here, the cautious reading (see the FAQ on Zelle)');
      if (p.forms.length) why.unshift('At or above the threshold: get a Form W-9 for the taxpayer ID before you file');
      h += '<tr><td>' + esc(p.payee) + '</td><td class="n">' + usd(p.total) + '</td><td>' + f + '</td><td>' + why.map(esc).join('<br>') + '</td></tr>';
    });
    h += '</table>';
    if (r.nec) h += '<p><b>1099-NEC:</b> file with the IRS by Monday, February 1, 2027 (January 31 is a Sunday), on paper or electronically.</p>';
    if (r.misc) h += '<p><b>1099-MISC:</b> file with the IRS by Monday, March 1, 2027 on paper, or Wednesday, March 31, 2027 if you e-file.</p>';
    if (r.efile) h += '<p class="err">' + r.forms + ' forms: with 10 or more information returns in total (W-2s included) you must e-file, for example through the free IRS IRIS portal.</p>';
    else if (r.forms) h += '<p>' + r.forms + ' form' + (r.forms === 1 ? '' : 's') + ' here. You must e-file only if all your information returns together, W-2s included, reach 10.</p>';
    if (r.forms) h += '<p class="note" style="margin-top:10px"><b>Next step:</b> for a longer list of payees, the <a href="https://lumenledger.gumroad.com/l/contractor-1099-tracker">Contractor Payments &amp; 1099 Tracker 2027</a> ($5) applies the same rules to every payment: per-payee totals, card and PayPal payments left out, missing W-9s flagged and a status per payee. Set the tax year cell to 2026 to finish this year&#39;s forms by February 1, 2027.</p>';
    $('res').innerHTML = h;
  }
  $('rows').addEventListener('input', onEdit);
  $('rows').addEventListener('change', onEdit);
  $('rows').addEventListener('click', onClick);
  $('add').addEventListener('click', function () { rows.push(['', 'individual', 'services', 'bank', '']); draw(); });
  $('example').addEventListener('click', function () { rows = EXAMPLE.map(function (x) { return x.slice(); }); draw(); });
  $('clear').addEventListener('click', function () { rows = [['', 'individual', 'services', 'bank', '']]; draw(); });
  rows = EXAMPLE.map(function (x) { return x.slice(); });
  draw();
})();
