/* W-2 box 14b lookup UI - Lumen & Ledger - MIT License */
(function () {
  'use strict';
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var T = TTOC;
  var MSG = {
    one: 'One occupation code: your employer reports that the cash tips in box 12 (code TP) were received in this occupation, which is on the IRS list of occupations that customarily and regularly received tips on or before December 31, 2024.',
    two: 'Two occupation codes: you received tips in both occupations (or in three or more, in which case the IRS lets the employer show any two). Both are on the IRS list.',
    mixed: '"000" next to a listed code means some of your tips were received in an occupation that is not on the IRS list (a nonqualifying occupation). Box 14b does not say how much of the box 12 TP amount comes from each occupation: check your pay stubs or tip records, or ask your employer.',
    only_nonq: 'The only code is "000": your employer reports that the tips were received in an occupation that is not on the IRS list (a nonqualifying occupation). If you think your job is on the list, search it below and ask your employer; only they can correct a W-2 (Form W-2c).',
    bad: 'At least one number is not on the IRS list of 71 codes (101 to 810, plus 000). Check the digits on your W-2; if they are right, ask your employer or payroll provider.',
    too_many: 'Box 14b holds at most two codes. If you see more, check you are not reading box 14a or another box.'
  };
  function run() {
    var r = T.explain(T.parse($('codes').value)), h = '';
    if (!r.items.length) { $('res').innerHTML = '<p>Type the 3-digit code(s) from box 14b, for example <b>102</b> or <b>102 000</b>.</p>'; return; }
    h += '<table class="res"><tr><th>Code</th><th>Occupation</th><th>Category</th><th>SOC 2018</th></tr>';
    r.items.forEach(function (it) {
      if (it.kind === 'ok') h += '<tr><td><b>' + esc(it.code) + '</b></td><td>' + esc(it.info.title) + '</td><td>' + esc(it.info.cat) + '</td><td>' + esc(it.info.soc) + '</td></tr>';
      else if (it.kind === 'nonq') h += '<tr class="unk"><td><b>000</b></td><td colspan="3">Tips received in a nonqualifying occupation (not on the IRS list)</td></tr>';
      else h += '<tr class="unk"><td><b>' + esc(it.code) + '</b></td><td colspan="3">Not on the IRS list.' + (it.hint ? ' Did you mean <b>' + esc(it.hint) + '</b>? Codes always have 3 digits.' : (it.len !== 3 ? ' Codes always have 3 digits.' : '')) + '</td></tr>';
    });
    h += '</table><ul>' + r.msg.map(function (m) { return '<li>' + esc(MSG[m]) + '</li>'; }).join('') +
      '<li>The code shows the occupation. Whether your tips count as qualified tips for the deduction on Schedule 1-A also depends on other conditions: see the FAQ below.</li></ul>';
    h += '<p class="note" style="margin-top:10px"><b>Next step:</b> the <a href="https://lumenledger.gumroad.com/l/tax-document-organizer-2026">Tax Document Organizer</a> ($5, Excel / Google Sheets + printable checklist) lists every form you expect (a W-2 for each employer), fills in its due date and flags what is late.</p>';
    $('res').innerHTML = h;
  }
  function find() {
    var q = $('q').value, l = T.search(q);
    if (!q.trim()) { $('sres').innerHTML = ''; return; }
    if (!l.length) { $('sres').innerHTML = '<p>No occupation on the list matches "' + esc(q) + '". Try a shorter word (for example "hair", "driver", "tour") or browse the full table below.</p>'; return; }
    $('sres').innerHTML = '<ul>' + l.map(function (o) { return '<li><b>' + esc(o.code) + '</b> ' + esc(o.title) + ' <span class="amt">(' + esc(o.cat) + ', SOC ' + esc(o.soc) + ')</span></li>'; }).join('') + '</ul>';
  }
  $('codes').addEventListener('input', run);
  $('q').addEventListener('input', find);
  $('example').addEventListener('click', function () { $('codes').value = '102 000'; run(); });
  $('clear').addEventListener('click', function () { $('codes').value = ''; $('q').value = ''; run(); find(); });
  run();
})();
