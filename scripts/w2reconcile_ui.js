/* W-2 vs final pay stub reconciler UI - Lumen & Ledger - MIT License */
(function () {
  'use strict';
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var W = W2Reconcile, IN = ['gross', 'tips', 'trad', 'roth', 's125', 'gtl', 'dcExcess', 'fringe'], BX = ['box1', 'box3', 'box5', 'box7'];
  var EX = {
    basic: { gross: 60000, trad: 3000, w2: { box1: 54600, box3: 57600, box5: 57600 } },
    base: { gross: 200000, trad: 23500, s125: 6000, w2: { box1: 170500, box3: 184500, box5: 194000 } },
    tips: { gross: 30000, tips: 8000, s125: 1200, w2: { box1: 36800, box3: 28800, box5: 36800, box7: 8000 } }
  };
  function val(id) { var v = String($(id).value).replace(/[$,\s]/g, ''); return v === '' ? '' : Number(v); }
  function row(label, a, b, cls) { return '<tr' + (cls ? ' class="' + cls + '"' : '') + '><td>' + label + '</td><td class="n">' + a + '</td><td class="n">' + b + '</td></tr>'; }
  var NAMES = { box1: 'Box 1, wages, tips, other compensation', box3: 'Box 3, social security wages', box5: 'Box 5, Medicare wages and tips', box7: 'Box 7, social security tips' };
  function run() {
    var i = {}, w2 = {}, any = false;
    IN.forEach(function (k) { i[k] = val(k); });
    i.noSS = $('noSS').checked;
    BX.forEach(function (k) { var v = val('w' + k); if (v !== '') { w2[k] = v; any = true; } });
    if (!(i.gross > 0)) { $('res').innerHTML = '<p>Enter at least your year-to-date gross pay from the last pay stub of 2026.</p>'; return; }
    var r = W.compare(i, w2), c = r.calc, h = '<table class="res"><tr><th>W-2 box</th><th>Expected</th><th>Your W-2</th></tr>';
    BX.forEach(function (k) {
      if (k === 'box7' && !(c.box7 > 0) && w2.box7 === undefined) return;
      var b = r.boxes[k];
      h += row(NAMES[k], '<b>' + W.usd(c[k]) + '</b>', b ? W.usd(b.w2) + (b.match ? ' <span class="ok">matches</span>' : ' <span class="lock">' + (b.gap > 0 ? '+' : '') + W.usd(b.gap) + '</span>') : '-', b && !b.match ? 'off' : '');
    });
    h += '</table><p class="amt">Expected withholding at 6.2% and 1.45%: box 4 ' + W.usd(c.box4) + ', box 6 ' + W.usd(c.box6) +
      ' (before any Additional Medicare Tax on Medicare wages over $200,000, which goes in box 6 too).</p>';
    h += '<h3>How box 1 is built from your pay stub</h3><table class="res">';
    c.steps1.forEach(function (s) { h += '<tr><td>' + esc(s.label) + '</td><td class="n">' + W.usd(s.amt) + '</td></tr>'; });
    h += '<tr><th>Box 1</th><th class="n">' + W.usd(c.box1) + '</th></tr></table>';
    var notes = r.hints.slice();
    if (c.overBase > 0) notes.push('You earned ' + W.usd(c.overBase) + ' above the 2026 social security wage base ($184,500): that part is in box 5 but not in box 3 or 7.');
    if (c.roth > 0) notes.push('Roth deferrals (' + W.usd(c.roth) + ') do not lower any box: they stay in boxes 1, 3 and 5.');
    if (any && !notes.length && BX.some(function (k) { return r.boxes[k] && !r.boxes[k].match; })) notes.push('The gap does not match a single common item. Compare the deduction lines of your last pay stub one by one (pre-tax or after-tax?), and check whether the stub is really the last 2026 pay date: a bonus or correction paid in late December may not be on it.');
    if (notes.length) h += '<ul>' + notes.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul>';
    h += '<p class="note" style="margin-top:10px"><b>Next step:</b> the <a href="https://lumenledger.gumroad.com/l/tax-document-organizer-2026">Tax Document Organizer</a> ($5, Excel / Google Sheets, with a printable checklist) lists every form you expect, one row per employer or payer, fills in its due date and flags what is late.</p>';
    $('res').innerHTML = h;
  }
  function load(k) {
    var e = EX[k];
    IN.forEach(function (f) { $(f).value = e[f] || ''; }); $('noSS').checked = false;
    BX.forEach(function (b) { $('w' + b).value = e.w2[b] === undefined ? '' : e.w2[b]; });
    run();
  }
  IN.concat(BX.map(function (b) { return 'w' + b; })).forEach(function (id) { $(id).addEventListener('input', run); });
  $('noSS').addEventListener('change', run);
  $('ex1').addEventListener('click', function () { load('basic'); });
  $('ex2').addEventListener('click', function () { load('base'); });
  $('ex3').addEventListener('click', function () { load('tips'); });
  $('clear').addEventListener('click', function () { IN.concat(BX.map(function (b) { return 'w' + b; })).forEach(function (id) { $(id).value = ''; }); $('noSS').checked = false; run(); });
  load('basic');
})();
