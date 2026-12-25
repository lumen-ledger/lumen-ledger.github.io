/* UI for deceased_forms.js - Lumen & Ledger - MIT */
(function () {
  'use strict';
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function run() {
    var r = DeceasedForms.check({
      death: $('death').value, priorFiled: $('priorFiled').checked, married: $('married').checked,
      jointBySpouse: $('joint').checked, refund: $('refund').checked, courtRep: $('courtRep').checked,
      executor: $('executor').checked, estateIncome: $('inc').value === '' ? 0 : Number($('inc').value),
      yearEndMonth: Number($('ye').value), grossEstate: $('gross').value === '' ? 0 : Number($('gross').value)
    });
    var o = $('out');
    if (r.errors.length) { o.innerHTML = '<p class="err">' + esc(r.errors.join(' ')) + '</p>'; return; }
    var h = '<div class="scroll"><table class="res"><tr><th>Form</th><th>What</th><th>Due</th></tr>';
    r.forms.forEach(function (f) {
      h += '<tr><td><b>' + esc(f.form) + '</b></td><td>' + esc(f.what) + (f.note ? '<br><small>' + esc(f.note) + '</small>' : '') +
        '</td><td>' + (f.due ? esc(f.due) + (f.weekend ? '<br><small>weekend: next business day</small>' : '') : '—') + '</td></tr>';
    });
    o.innerHTML = h + '</table></div>';
  }
  $('go').addEventListener('click', run);
})();
