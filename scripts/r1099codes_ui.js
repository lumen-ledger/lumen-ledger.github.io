/* Form 1099-R box 7 code lookup UI - Lumen & Ledger - MIT License */
(function () {
  'use strict';
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var R = R1099Codes, EXAMPLE = '7';
  var MSG = {
    unknown: 'One of the characters is not a 1099-R box 7 code in the 2026 IRS list.',
    toomany: 'Box 7 holds at most two codes. If you typed more, check you are reading box 7 only (box 7b is the IRA/SEP/SIMPLE checkbox, not a code).',
    same: 'The same code twice is not a valid entry.',
    notallowed: 'The IRS table does not allow these two codes together on one form. Ask the payer: when two codes do not combine, the IRS tells payers to file more than one Form 1099-R.',
    yorder: 'Valid pair, but the IRS asks payers to put code Y first (for example Y7). The meaning is the same.',
    yalone: 'Code Y should come with code 4, 7 or K. Y alone is not a valid entry: ask the payer for a corrected form.'
  };
  function run() {
    var codes = R.parse($('codes').value), ira = $('ira').checked, h = '';
    if (!codes.length) { $('res').innerHTML = '<p>Type the code from box 7 of your Form 1099-R, for example <b>7</b>, <b>G</b>, <b>1</b> or <b>4D</b>.</p>'; return; }
    var c = R.check(codes);
    h += '<table class="res"><tr><th>Code</th><th>IRS name</th><th>What it usually means for you</th></tr>';
    c.items.forEach(function (it) {
      if (!it.known) {
        h += '<tr class="unk"><td><b>' + esc(it.code) + '</b></td><td colspan="2">Not a box 7 code.' + (it.hint ? ' Check the character: it may be <b>' + esc(it.hint) + '</b>.' : '') + '</td></tr>';
        return;
      }
      h += '<tr><td><b>' + esc(it.code) + '</b></td><td>' + esc(it.info.caption) + '</td><td>' + esc(it.info.meaning) + '</td></tr>';
    });
    h += '</table>';
    var notes = [];
    if (codes.length === 2 && c.valid) notes.push('<b>' + esc(codes.join('')) + ' is a valid combination</b> in the IRS table.');
    c.problems.forEach(function (p) { notes.push('<span class="' + (p === 'yorder' ? '' : 'err') + '">' + esc(MSG[p]) + '</span>'); });
    if (c.items.every(function (i) { return i.known; })) {
      var f = R.flags(codes);
      notes.push('Box 7b ' + (ira ? 'checked (traditional IRA, SEP or SIMPLE)' : 'not checked') + ': on Form 1040 this usually goes on lines <b>' + esc(R.lines(ira)) + '</b>. The taxable amount is in box 2a; if box 2a is blank, you may have to work it out yourself.');
      if (ira && f.roth && codes.indexOf('B') < 0) notes.push('Check box 7b: payers do not check it for a Roth IRA distribution (codes J, Q, T), except a Roth SIMPLE IRA.');
      if (f.additionalTax) notes.push('Possible ' + (f.simple25 ? '25%' : '10%') + ' additional tax on the taxable part: see the Form 5329 instructions for the exceptions you can claim yourself.');
      if (f.rollover) notes.push('A direct rollover is reported but usually not taxed: the 1040 instructions say to enter the total, the taxable part (often 0) and the word "Rollover".');
      if (f.qcd) notes.push('If you also give from your IRA in 2027, the <a href="https://lumenledger.gumroad.com/l/rmd-qcd-tracker-2027">RMD &amp; QCD Tracker 2027</a> (Excel / Google Sheets) logs each QCD next to your required minimum distribution.');
      if (f.priorYear) notes.push('This code points to an earlier tax year: the earlier return may need a change (Form 1040-X).');
    }
    h += '<ul>' + notes.map(function (n) { return '<li>' + n + '</li>'; }).join('') + '</ul>';
    $('res').innerHTML = h;
  }
  $('codes').addEventListener('input', run);
  $('ira').addEventListener('change', run);
  $('example').addEventListener('click', function () { $('codes').value = EXAMPLE; $('ira').checked = true; run(); });
  $('clear').addEventListener('click', function () { $('codes').value = ''; $('ira').checked = false; run(); });
  $('codes').value = EXAMPLE; $('ira').checked = true; run();
})();
