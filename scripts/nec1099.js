/* 1099-NEC / 1099-MISC threshold checker, payments made in 2026 - Lumen & Ledger - MIT License */
(function (root) {
  'use strict';
  function num(v) { v = +v; return isFinite(v) && v > 0 ? Math.min(v, 1e10) : 0; }
  function r2(x) { return Math.round(x * 100 + 1e-6) / 100; }
  // Instructions for Forms 1099-MISC and 1099-NEC (Rev. 12/2026): thresholds for payments made in 2026.
  var TYPES = {
    services: { form: 'NEC', box: '1', min: 2000, label: 'Services (contractor, freelancer; parts and materials included)', corp: false },
    legal: { form: 'NEC', box: '1', min: 2000, label: 'Fees for legal services (attorney)', corp: true },
    attyproceeds: { form: 'MISC', box: '10', min: 600, label: 'Gross proceeds paid to an attorney (e.g. a settlement)', corp: true },
    rent: { form: 'MISC', box: '1', min: 2000, label: 'Rent (office, storage, equipment)', corp: false },
    royalties: { form: 'MISC', box: '2', min: 10, label: 'Royalties', corp: false },
    other: { form: 'MISC', box: '3', min: 2000, label: 'Prizes, awards, other income', corp: false },
    medical: { form: 'MISC', box: '6', min: 2000, label: 'Medical and health care payments', corp: true },
    resale: { form: 'MISC', box: '7', min: 5000, label: 'Sales of consumer products to the payee for resale', corp: false }
  };
  var ENT = { individual: 1, partnership: 1, corp: 1 };
  var METH = { bank: 1, zelle: 1, card: 1 };
  function usd(x) { return '$' + x.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  // rows: [{payee, entity, type, method, amount}]
  function check(rows) {
    var by = {}, order = [];
    (rows || []).forEach(function (r) {
      var name = String(r.payee || '').trim(); var amt = r2(num(r.amount));
      if (!name || amt <= 0) return;
      var key = name.toLowerCase();
      var t = TYPES[r.type] ? r.type : 'services';
      var e = ENT[r.entity] ? r.entity : 'individual';
      var m = METH[r.method] ? r.method : 'bank';
      if (!by[key]) { by[key] = { payee: name, entity: e, cats: {}, card: 0, zelle: 0, total: 0 }; order.push(key); }
      var p = by[key]; p.entity = e; p.total = r2(p.total + amt);
      if (m === 'card') { p.card = r2(p.card + amt); return; }
      if (m === 'zelle') p.zelle = r2(p.zelle + amt);
      p.cats[t] = r2((p.cats[t] || 0) + amt);
    });
    var out = { payees: [], nec: 0, misc: 0 };
    order.forEach(function (k) {
      var p = by[k], forms = [], notes = [], misc = [], nec = null;
      Object.keys(TYPES).forEach(function (t) {
        var a = p.cats[t]; if (!a) return; var T = TYPES[t];
        if (p.entity === 'corp' && !T.corp) { notes.push(T.label + ': ' + usd(a) + ', not reportable because the payee is a corporation'); return; }
        if (a < T.min) { notes.push(T.label + ': ' + usd(a) + ', below the $' + T.min.toLocaleString('en-US') + ' threshold'); return; }
        if (T.form === 'NEC') nec = r2((nec || 0) + a); else misc.push({ box: T.box, amount: a });
      });
      if (nec !== null) forms.push({ form: '1099-NEC', box: '1', amount: nec });
      misc.forEach(function (x) { forms.push({ form: '1099-MISC', box: x.box, amount: x.amount }); });
      out.payees.push({ payee: p.payee, entity: p.entity, total: p.total, card: p.card, zelle: p.zelle, forms: forms, notes: notes,
        nec: nec !== null, misc: misc.length > 0 });
      if (nec !== null) out.nec++;
      if (misc.length) out.misc++;
    });
    out.forms = out.nec + out.misc;
    out.efile = out.forms >= 10;
    return out;
  }
  // Filing dates for payments made in 2026 (weekend -> next business day): Jan 31 2027 and Feb 28 2027 are Sundays.
  var DEADLINES = { nec: '2027-02-01', miscPaper: '2027-03-01', miscEfile: '2027-03-31' };
  var api = { check: check, TYPES: TYPES, DEADLINES: DEADLINES, usd: usd };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Nec1099 = api;
})(this);
