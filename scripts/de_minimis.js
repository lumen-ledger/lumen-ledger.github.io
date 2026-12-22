/* De minimis safe harbor checker (Treas. Reg. 1.263(a)-1(f)) - Lumen & Ledger - MIT License */
(function (root) {
  'use strict';
  function num(v) { v = +v; return isFinite(v) && v > 0 ? Math.min(v, 1e10) : 0; }
  function r2(x) { return Math.round(x * 100 + (x >= 0 ? 1e-6 : -1e-6)) / 100; }
  function key(s) { return String(s == null ? '' : s).trim().toUpperCase(); }
  // p: {afs: bool, items: [{inv, desc, price, qty, inventory}], extras: [{inv, amount}]}
  // Limit per invoice or per item as substantiated by the invoice: $2,500 without an AFS (Notice 2015-82), $5,000 with an AFS (1.263(a)-1(f)(1)(i)(D)).
  // Same-invoice additional costs (delivery, installation) are allocated to the items on that invoice in proportion to their price ((f)(3)(i), "reasonable method").
  function calc(p) {
    var limit = p.afs ? 5000 : 2500;
    var items = (p.items || []).map(function (it) {
      var q = Math.floor(num(it.qty)); if (q < 1) q = 1;
      return { inv: key(it.inv), desc: String(it.desc || '').slice(0, 120), price: r2(num(it.price)), qty: Math.min(q, 100000), inventory: !!it.inventory };
    }).filter(function (it) { return it.price > 0; });
    var base = {}, extra = {}, unmatched = 0;
    items.forEach(function (it) { base[it.inv] = (base[it.inv] || 0) + it.price * it.qty; });
    (p.extras || []).forEach(function (e) {
      var k = key(e.inv), a = num(e.amount);
      if (!a) return;
      if (base[k]) extra[k] = (extra[k] || 0) + a; else unmatched = r2(unmatched + a);
    });
    var o = { limit: limit, items: [], expensed: 0, capitalize: 0, inventory: 0, unmatched: unmatched, invoices: {} };
    items.forEach(function (it) {
      var line = it.price * it.qty;
      var share = extra[it.inv] ? extra[it.inv] * line / base[it.inv] : 0;
      var unit = r2(it.price + share / it.qty);
      var total = r2(line + share);
      var status = it.inventory ? 'inventory' : (unit <= limit ? 'ok' : 'over');
      o.items.push({ inv: it.inv, desc: it.desc, price: it.price, qty: it.qty, share: r2(share), unit: unit, total: total, status: status });
      if (status === 'ok') o.expensed += total; else if (status === 'over') o.capitalize += total; else o.inventory += total;
      o.invoices[it.inv] = r2((o.invoices[it.inv] || 0) + total);
    });
    o.expensed = r2(o.expensed); o.capitalize = r2(o.capitalize); o.inventory = r2(o.inventory);
    return o;
  }
  function statement(f) {
    function v(x, d) { x = String(x == null ? '' : x).trim(); return x || d; }
    return 'Section 1.263(a)-1(f) de minimis safe harbor election\n\n' +
      'Taxpayer name: ' + v(f.name, '(name as shown on the return)') + '\n' +
      'Address: ' + v(f.address, '(address as shown on the return)') + '\n' +
      'Taxpayer identification number: ' + v(f.tin, '(SSN or EIN)') + '\n\n' +
      'The taxpayer is making the de minimis safe harbor election under Section 1.263(a)-1(f) for the taxable year ' + v(f.year, '(year)') + '.';
  }
  var api = { calc: calc, statement: statement };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.DeMinimis = api;
})(this);
