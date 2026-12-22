/* Late 1099 penalty estimator (IRC 6721 / 6722), returns due in 2027 - Lumen & Ledger - MIT License */
(function (root) {
  'use strict';
  // IRS, Information return penalties (page updated 03-Dec-2026), column "Year due 2027".
  var TIERS = {
    2027: [
      { key: 't1', label: 'Filed within 30 days of the due date', rate: 60, capSmall: 244500, capLarge: 698500 },
      { key: 't2', label: 'Filed 31 days late up to August 1', rate: 130, capSmall: 698500, capLarge: 2095500 },
      { key: 't3', label: 'Filed after August 1 or not filed', rate: 340, capSmall: 1397000, capLarge: 4191500 }
    ]
  };
  // Due dates for 2026 payments (Instructions for Forms 1099-MISC and 1099-NEC, Rev. 12/2026), weekend rule applied.
  var FORMS = {
    nec: { label: 'Form 1099-NEC', irs: '2027-02-01', irsPaper: '2027-02-01', payee: '2027-02-01' },
    misc: { label: 'Form 1099-MISC', irs: '2027-03-31', irsPaper: '2027-03-01', payee: '2027-02-01' }
  };
  var AUG1 = '2027-08-01';
  function day(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || '')); if (!m) return null; var t = Date.UTC(+m[1], +m[2] - 1, +m[3]); var d = new Date(t); return d.getUTCMonth() === +m[2] - 1 ? t : null; }
  var DAY = 86400000;
  function iso(t) { return new Date(t).toISOString().slice(0, 10); }
  // Tier for a filing date (ISO) against a due date; null filed = not filed yet as of 'asOf'.
  function tier(due, filed, asOf) {
    var d = day(due), f = filed ? day(filed) : null, a = day(asOf), aug = day(AUG1);
    if (f === null) {
      // not filed: if still before the due date nothing is late yet
      if (a !== null && a <= d) return { idx: -1, late: 0, filed: false };
      return { idx: 2, late: a !== null ? Math.round((a - d) / DAY) : null, filed: false, notYet: true, asOfIdx: a === null ? 2 : (a - d <= 30 * DAY ? 0 : (a <= aug ? 1 : 2)) };
    }
    if (f <= d) return { idx: -1, late: 0, filed: true };
    var late = Math.round((f - d) / DAY);
    if (late <= 30) return { idx: 0, late: late, filed: true };
    if (f <= aug) return { idx: 1, late: late, filed: true };
    return { idx: 2, late: late, filed: true };
  }
  function cnt(v) { v = Math.floor(+v); return isFinite(v) && v > 0 ? Math.min(v, 1e7) : 0; }
  function part(n, t, small, tiers) {
    if (t.idx < 0 || n === 0) return { amount: 0, rate: 0, capped: false, tier: null };
    var T = tiers[t.idx], raw = n * T.rate, cap = small ? T.capSmall : T.capLarge;
    return { amount: Math.min(raw, cap), rate: T.rate, capped: raw > cap, cap: cap, tier: T };
  }
  // opts: {form:'nec'|'misc', count, paper:bool, irsFiled:'YYYY-MM-DD'|'' , payeeFiled:'YYYY-MM-DD'|'', asOf, small:bool}
  function estimate(o) {
    o = o || {};
    var F = FORMS[o.form] || FORMS.nec, tiers = TIERS[2027], n = cnt(o.count), small = o.small !== false;
    var irsDue = o.paper ? F.irsPaper : F.irs, asOf = o.asOf;
    var ti = tier(irsDue, o.irsFiled || '', asOf), tp = tier(F.payee, o.payeeFiled || '', asOf);
    var pi = part(n, ti, small, tiers), pp = part(n, tp, small, tiers);
    // Saving if the not-yet-filed copies go out before the next threshold
    function best(t, due) {
      if (!t.notYet) return null;
      var d = day(due), a = day(asOf), aug = day(AUG1);
      if (t.asOfIdx === 0) return { by: iso(d + 30 * DAY), idx: 0 };
      if (t.asOfIdx === 1) return { by: AUG1, idx: 1 };
      return null;
    }
    var bi = best(ti, irsDue), bp = best(tp, F.payee);
    var res = { form: F.label, count: n, small: small, irsDue: irsDue, payeeDue: F.payee,
      irs: { status: ti, penalty: pi }, payee: { status: tp, penalty: pp }, total: pi.amount + pp.amount };
    // if not filed yet, show what it costs if filed today (asOf tier) vs ignored (tier 3)
    function ifNow(t, b) {
      if (!t.notYet || !b) return null;
      var T = tiers[b.idx], cap = small ? T.capSmall : T.capLarge;
      return { by: b.by, rate: T.rate, amount: Math.min(n * T.rate, cap) };
    }
    res.irs.ifFiledNow = ifNow(ti, bi);
    res.payee.ifFiledNow = ifNow(tp, bp);
    var nowTotal = (res.irs.ifFiledNow ? res.irs.ifFiledNow.amount : pi.amount) + (res.payee.ifFiledNow ? res.payee.ifFiledNow.amount : pp.amount);
    res.totalIfFiledNow = nowTotal;
    res.disregard = n * 690 * 2; // intentional disregard floor ($690 per return and per statement), no cap
    return res;
  }
  function usd(x) { return '$' + Math.round(x).toLocaleString('en-US'); }
  var api = { estimate: estimate, tier: tier, TIERS: TIERS, FORMS: FORMS, AUG1: AUG1, usd: usd, day: day };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Late1099 = api;
})(this);
