/* Therapy no-show & late-cancel fee calculator - Lumen & Ledger - MIT License */
(function (root) {
  'use strict';
  var issues = [];
  function num(v, lo, hi, d, name) {
    if (v === '' || v === null || v === undefined || !isFinite(+v)) {
      if (name) issues.push(name + ': empty or not a number, used ' + d);
      return d;
    }
    v = +v;
    var c = Math.max(lo, Math.min(hi, v));
    if (name && c !== v) issues.push(name + ': ' + v + ' is outside ' + lo + '-' + hi + ', used ' + c);
    return c;
  }
  function r2(x) { return Math.round(x * 100 + 1e-9) / 100; }
  // fee for one missed session under a policy
  function feeFor(policy, amount, rate) {
    if (policy === 'flat') return Math.min(amount, rate);
    if (policy === 'pct') return rate * Math.min(amount, 100) / 100;
    return 0;
  }
  // p: {rate, perWeek, weeks, missPct, noChargePct, waivePct, collectPct, policy:'none'|'flat'|'pct', amount}
  function calc(p) {
    issues = [];
    var rate = num(p.rate, 0, 2000, 0, 'Session rate');
    var perWeek = num(p.perWeek, 0, 80, 0, 'Sessions per week');
    var weeksIn = num(p.weeks, 0, 52, 0, 'Weeks');
    var weeks = Math.floor(weeksIn);
    if (weeks !== weeksIn) issues.push('Weeks: ' + weeksIn + ' rounded down to ' + weeks);
    var missPct = num(p.missPct, 0, 100, 0, 'Missed rate');
    var refill = p.refillPct === undefined ? 0 : num(p.refillPct, 0, 100, 0, 'Refilled share');
    var noCharge = num(p.noChargePct, 0, 100, 0, 'Cannot charge');
    var waive = num(p.waivePct, 0, 100, 0, 'Waived');
    var collect = num(p.collectPct, 0, 100, 100, 'Collected');
    var booked = perWeek * weeks;
    var missed = booked * missPct / 100;
    // a refilled slot (waitlist) earns the session rate again and, as most policies say, is not charged a fee
    var refilled = missed * refill / 100;
    var empty = missed - refilled;
    var lost = empty * rate;
    var billable = empty * (1 - noCharge / 100) * (1 - waive / 100);
    function scenario(policy, amount, name) {
      var fee = feeFor(policy, num(amount, 0, policy === 'pct' ? 100 : 2000, 0, name), rate);
      var billed = billable * fee;
      var collected = billed * collect / 100;
      return { fee: r2(fee), billed: r2(billed), collected: r2(collected), netLost: r2(lost - collected),
        recoveredPct: lost ? r2(collected / lost * 100) : 0 };
    }
    var policy = p.policy === 'flat' || p.policy === 'pct' ? p.policy : 'none';
    var mine = scenario(policy, p.amount, policy === 'none' ? null : 'Fee');
    var compare = [
      { label: 'No fee', s: scenario('none', 0) },
      { label: '$50 flat', s: scenario('flat', 50) },
      { label: '50% of session', s: scenario('pct', 50) },
      { label: 'Full session fee', s: scenario('pct', 100) }
    ];
    return { booked: r2(booked), missed: r2(missed), refilled: r2(refilled), empty: r2(empty),
      missedPerMonth: r2(missed / 12), lost: r2(lost), issues: issues.slice(),
      lostPerWeek: weeks ? r2(lost / weeks) : 0, billable: r2(billable), mine: mine, compare: compare,
      onePointWorth: r2(booked * 0.01 * (1 - refill / 100) * rate) };
  }
  var api = { calc: calc };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.NoShowFee = api;
})(this);
