/* De minimis safe harbor checker UI - Lumen & Ledger - MIT License */
(function () {
  'use strict';
  function $(id) { return document.getElementById(id); }
  function money(x) { return '$' + x.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  var NI = 8, NE = 3;
  var EX = {
    items: [['A', 'Cutting machine', 399, 1, false], ['A', 'Laptop', 1299, 1, false], ['B', 'Heat press', 2600, 1, false],
      ['C', 'Blank tumblers to sell', 4.5, 40, true], ['D', 'Display shelves', 900, 3, false]],
    extras: [['A', 40]]
  };
  function buildRows() {
    var h = '';
    for (var i = 0; i < NI; i++) {
      h += '<tr><td><input id="inv' + i + '" aria-label="Invoice ' + (i + 1) + '" maxlength="12"></td>' +
        '<td><input id="desc' + i + '" aria-label="Item ' + (i + 1) + '" maxlength="120"></td>' +
        '<td><input id="price' + i + '" type="number" min="0" step="0.01" aria-label="Price per item ' + (i + 1) + '"></td>' +
        '<td><input id="qty' + i + '" type="number" min="1" step="1" aria-label="Quantity ' + (i + 1) + '"></td>' +
        '<td style="text-align:center"><input id="invt' + i + '" type="checkbox" aria-label="For resale ' + (i + 1) + '" style="width:auto"></td>' +
        '<td id="st' + i + '"></td></tr>';
    }
    $('items').innerHTML = h;
    h = '';
    for (var j = 0; j < NE; j++) {
      h += '<tr><td><input id="xinv' + j + '" aria-label="Invoice for extra charge ' + (j + 1) + '" maxlength="12"></td>' +
        '<td><input id="xamt' + j + '" type="number" min="0" step="0.01" aria-label="Delivery or installation ' + (j + 1) + '"></td></tr>';
    }
    $('extras').innerHTML = h;
  }
  function fill(d) {
    for (var i = 0; i < NI; i++) {
      var r = d.items[i] || ['', '', '', '', false];
      $('inv' + i).value = r[0]; $('desc' + i).value = r[1]; $('price' + i).value = r[2]; $('qty' + i).value = r[3]; $('invt' + i).checked = r[4];
    }
    for (var j = 0; j < NE; j++) {
      var e = d.extras[j] || ['', ''];
      $('xinv' + j).value = e[0]; $('xamt' + j).value = e[1];
    }
  }
  function run() {
    var p = { afs: $('afs').value === '1', items: [], extras: [] }, rows = [];
    for (var i = 0; i < NI; i++) {
      var it = { inv: $('inv' + i).value, desc: $('desc' + i).value, price: $('price' + i).value, qty: $('qty' + i).value, inventory: $('invt' + i).checked };
      rows.push(+it.price > 0);
      p.items.push(it);
    }
    for (var j = 0; j < NE; j++) p.extras.push({ inv: $('xinv' + j).value, amount: $('xamt' + j).value });
    var r = DeMinimis.calc(p), k = 0;
    var LBL = { ok: '<b>Deduct now</b>', over: '<span class="err">Over the limit: depreciate</span>', inventory: 'Inventory: cost of goods sold' };
    for (var m = 0; m < NI; m++) {
      if (!rows[m]) { $('st' + m).innerHTML = ''; continue; }
      var x = r.items[k++];
      $('st' + m).innerHTML = LBL[x.status] + '<br><small>' + money(x.unit) + ' per item' + (x.share ? ' incl. ' + money(x.share) + ' of extras' : '') + '</small>';
    }
    var h = '<p class="big">Deducted under the safe harbor: ' + money(r.expensed) + '</p>';
    h += '<table class="res"><tr><th colspan="2">Limit: ' + money(r.limit) + ' per item or per invoice (' + (p.afs ? 'with' : 'without') + ' an applicable financial statement)</th></tr>' +
      '<tr><td>Deducted in the year you paid, as an ordinary business expense</td><td class="n">' + money(r.expensed) + '</td></tr>' +
      '<tr><td>Over the limit: depreciate, or look at section 179 or bonus depreciation (Form 4562)</td><td class="n">' + money(r.capitalize) + '</td></tr>' +
      '<tr><td>Bought to resell (inventory): never covered, goes through cost of goods sold</td><td class="n">' + money(r.inventory) + '</td></tr></table>';
    if (r.unmatched) h += '<p class="err">' + money(r.unmatched) + ' of delivery or installation is on an invoice label with no items above. Charges billed on a separate invoice do not have to be added to the item cost; check the labels if they are on the same invoice.</p>';
    if (r.capitalize) h += '<p>Items over the limit are not covered at all: the safe harbor does not let you deduct the first ' + money(r.limit) + ' of a bigger purchase.</p>';
    if (r.expensed || r.capitalize) h += '<p class="note" style="margin-top:10px"><b>Next step:</b> keep each invoice with its category as you buy. The <a href="https://lumenledger.gumroad.com/l/online-seller-profit-tracker">Etsy &amp; eBay Profit Tracker 2027</a> ($7) has an Other expenses tab with a category and a note on every line, plus a Schedule C Part III tab for inventory, so equipment, supplies and stock stay apart.</p>';
    $('res').innerHTML = h;
  }
  function stmt() {
    $('stmt').value = DeMinimis.statement({ name: $('sname').value, address: $('saddr').value, tin: $('stin').value, year: $('syear').value });
  }
  buildRows();
  fill(EX);
  ['afs'].forEach(function (id) { $(id).addEventListener('change', run); });
  $('calcbox').addEventListener('input', run);
  $('calcbox').addEventListener('change', run);
  $('clear').addEventListener('click', function () { fill({ items: [], extras: [] }); run(); });
  $('example').addEventListener('click', function () { fill(EX); run(); });
  ['sname', 'saddr', 'stin', 'syear'].forEach(function (id) { $(id).addEventListener('input', stmt); });
  $('copy').addEventListener('click', function () {
    var t = $('stmt'); t.select();
    if (navigator.clipboard) navigator.clipboard.writeText(t.value); else document.execCommand('copy');
  });
  run(); stmt();
})();
