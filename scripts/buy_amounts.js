/* How much meat to buy per person. Data (read 2026-12-11):
   - SDSU Extension, "Tips for Purchasing and Preparing Turkey, Ham and Prime Rib" (updated 2024-06-25):
     turkey ~1 lb/person (USDA); boneless ham 1/4-1/3 lb; bone-in ham 1/3-1/2 lb;
     bone-in prime rib 1 rib per 2 people; boneless prime rib 1/2-3/4 lb.
   - Illinois Extension, "Choosing Your Turkey": whole turkey 1 lb/person, 1.5 lb for hearty eaters or leftovers;
     bone-in turkey breast 1/2 lb/person.
   Quantities are raw purchase weights. */
(function (root) {
  var ITEMS = [
    // id, label, low lb/person, high lb/person, source, roast-calculator cut id (or '')
    ['turkey', 'Whole turkey', 1, 1.5, 'Illinois Extension (1 lb; 1.5 lb for hearty eaters or leftovers)', ''],
    ['turkey-breast', 'Turkey breast, bone-in', 0.5, 0.5, 'Illinois Extension', ''],
    ['ham-boneless', 'Ham, boneless', 0.25, 1 / 3, 'SDSU Extension', 'ham-fc-boneless'],
    ['ham-bone', 'Ham, bone-in', 1 / 3, 0.5, 'SDSU Extension', ''],
    ['rib-boneless', 'Prime rib, boneless', 0.5, 0.75, 'SDSU Extension', 'rib-boneless']
  ];
  function up(x, step) { return Math.ceil(x / step - 1e-9) * step; }
  function amounts(n) {
    n = Math.floor(n);
    if (!(n >= 1 && n <= 200)) return null;
    var rows = ITEMS.map(function (it) {
      var lo = up(n * it[2], 0.25), hi = up(n * it[3], 0.25);
      return { id: it[0], label: it[1], lo: lo, hi: hi, loKg: up(lo * 0.45359237, 0.05), hiKg: up(hi * 0.45359237, 0.05), src: it[4], cut: it[5] };
    });
    return { n: n, ribs: Math.ceil(n / 2), rows: rows };
  }
  root.BuyAmounts = { ITEMS: ITEMS, amounts: amounts };
  if (typeof document === 'undefined') return;
  function $(id) { return document.getElementById(id); }
  function f(x) { return String(Math.round(x * 100) / 100); }
  function rng(a, b, d, u) { return a === b ? f(a, d) + ' ' + u : f(a, d) + '&ndash;' + f(b, d) + ' ' + u; }
  function render() {
    var out = $('ba-out'), r = amounts(+$('ba-n').value);
    if (!r) { out.innerHTML = '<p>Enter a number of guests between 1 and 200.</p>'; return; }
    var h = '<table><tr><th>Main</th><th>Buy (raw)</th><th>Metric</th><th>Source</th></tr>';
    h += '<tr><td>Prime rib, bone-in</td><td>' + r.ribs + ' rib' + (r.ribs > 1 ? 's' : '') + '</td><td>&ndash;</td><td>SDSU Extension (1 rib per 2 people)</td></tr>';
    r.rows.forEach(function (x) {
      h += '<tr><td>' + x.label + '</td><td>' + rng(x.lo, x.hi, 2, 'lb') +
        (x.cut ? ' <button type="button" data-cut="' + x.cut + '" data-w="' + x.hi + '">Time it</button>' : '') +
        '</td><td>' + rng(x.loKg, x.hiKg, 2, 'kg') + '</td><td>' + x.src + '</td></tr>';
    });
    h += '</table><p>For ' + r.n + ' guest' + (r.n > 1 ? 's' : '') + ', one main. Serving two mains? Split the guests between them. Weights are rounded up to the next quarter pound.</p>';
    out.innerHTML = h;
  }
  document.addEventListener('DOMContentLoaded', function () {
    if (!$('ba-n')) return;
    $('ba-go').addEventListener('click', render);
    $('ba-n').addEventListener('change', render);
    $('ba-out').addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('button[data-cut]') : null;
      if (!b || !$('rt-cut')) return;
      $('rt-cut').value = b.getAttribute('data-cut');
      $('rt-w').value = b.getAttribute('data-w');
      if ($('rt-u')) $('rt-u').value = 'lb';
      $('rt-go').click();
      var t = $('roast'); if (t && t.scrollIntoView) t.scrollIntoView();
    });
    render();
  });
})(typeof window !== 'undefined' ? window : this);
