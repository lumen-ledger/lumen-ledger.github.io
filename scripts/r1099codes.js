/* Form 1099-R box 7 distribution code lookup engine - Lumen & Ledger - MIT License
   Codes, captions and "used with" combinations: IRS Instructions for Forms 1099-R and 5498 (2026),
   Box 7a, Table 1 Guide to Distribution Codes, read 22 Dec 2026. Plain-language notes are ours. */
(function (root) {
  'use strict';
  // [code, IRS caption (verbatim), used with (IRS Table 1), group, what it usually means for you (plain language, not a rule)]
  var C = [
    ['1', 'Early distribution, no known exception', '8 B D K L M P', 'early', 'You were under 59½ and the payer did not know of an exception. The taxable part may also owe the 10% additional tax, unless you qualify for an exception (for example medical expenses, higher education, first home, birth or adoption): you claim the exception yourself on Form 5329.'],
    ['2', 'Early distribution, exception applies', '8 B D K L M P', 'early', 'You were under 59½, but the payer knew an exception to the 10% additional tax applies (for example a Roth IRA conversion, leaving the employer in or after the year you turned 55, an IRS levy, or substantially equal periodic payments). The taxable part is still income.'],
    ['3', 'Disability', 'D', 'early', 'Paid because of disability, an exception to the 10% additional tax. The taxable part is still income.'],
    ['4', 'Death', '8 A B D G H K L M P Y', 'normal', 'Paid to you as a beneficiary (or to an estate or trust) after the owner died, whatever their age. No 10% additional tax for that reason; the taxable part is still income.'],
    ['5', 'Prohibited transaction', '', 'special', 'There was a prohibited transaction in the IRA: the account is no longer an IRA. Usually worth asking a tax professional.'],
    ['6', 'Section 1035 exchange', 'W', 'special', 'A tax-free exchange of one life insurance, annuity, long-term care or endowment contract for another.'],
    ['7', 'Normal distribution', 'A B D K L M Y', 'normal', 'A normal distribution: from a plan or traditional IRA at 59½ or older, a Roth conversion at 59½ or older, or from a life insurance, annuity or endowment contract. Required minimum distributions are normally code 7. No 10% additional tax; the taxable part is still income.'],
    ['8', 'Excess contributions plus earnings/excess deferrals (and/or earnings) taxable in 2026', '1 2 4 B J K', 'corrective', 'A corrective payment of an excess IRA contribution or excess 401(k)-type deferral; the amount the IRS marks with code 8 is taxable for 2026.'],
    ['9', 'Cost of current life insurance protection', '', 'special', 'Premiums the plan paid for life insurance protection, taxable to you (often a small amount).'],
    ['A', 'May be eligible for 10-year tax option', '4 7', 'special', 'Only for people born before January 2, 1936, or their beneficiaries: a lump sum that may qualify for the 10-year tax option on Form 4972.'],
    ['B', 'Designated Roth account distribution', '1 2 4 7 8 G L M P U', 'roth', 'From a Roth 401(k), Roth 403(b) or Roth 457(b) account. Whether any of it is taxable depends on the 5-year rule and the amount in box 2a.'],
    ['C', 'Reportable death benefits under section 6050Y', 'D', 'special', 'Reportable death benefits from a life insurance contract.'],
    ['D', 'Annuity payments from nonqualified annuities and distributions from life insurance contracts that may be subject to tax under section 1411', '1 2 3 4 7 C', 'special', 'From an annuity or life insurance contract outside a retirement plan. The taxable part may count for the net investment income tax (Form 8960).'],
    ['E', 'Distributions under Employee Plans Compliance Resolution System (EPCRS)', '', 'corrective', 'The plan is correcting an error (for example contributions above the plan limits) and returning money to you.'],
    ['F', 'Charitable gift annuity', '', 'special', 'Payments from a charitable gift annuity.'],
    ['G', 'Direct rollover and direct payment', '4 B K', 'rollover', 'Money moved directly from your plan to another plan or an IRA. A direct rollover is usually not taxable, but it is still reported on your return (with 0 taxable if nothing went to a Roth account).'],
    ['H', 'Direct rollover of a designated Roth account distribution to a Roth IRA', '4', 'rollover', 'Roth 401(k)/403(b)/457(b) money moved directly into a Roth IRA. Usually not taxable, still reported on your return.'],
    ['J', 'Early distribution from a Roth IRA, no known exception', '8 P S', 'roth', 'From a Roth IRA and the payer could not confirm a qualified distribution. Your own contributions come out first and are not taxable; you work out any taxable part on Form 8606, Part III.'],
    ['K', 'Distribution of traditional IRA assets not having a readily available FMV', '1 2 4 7 8 G Y', 'special', 'The IRA paid out assets without a market price (for example real estate or private company shares). The code itself does not change the tax.'],
    ['L', 'Loans treated as deemed distributions under section 72(p)', '1 2 4 7 B', 'loan', 'A plan loan that broke the rules (for example missed payments) is treated as a distribution: taxable, and possibly the 10% additional tax if combined with code 1.'],
    ['M', 'Qualified plan loan offset', '1 2 4 7 B', 'loan', 'Your plan loan balance was taken from your account, usually after you left the job or the plan ended. You may have extra time to roll that amount over: see Pub. 575.'],
    ['N', 'Recharacterized IRA contribution made for 2026', '', 'corrective', 'An IRA contribution for 2026 moved to the other type of IRA in 2026. Not a taxable distribution in itself.'],
    ['P', 'Excess contributions plus earnings/excess deferrals taxable in 2025 or a previous year', '1 2 4 B J', 'corrective', 'Like code 8, but taxable for 2025 or an earlier year, not 2026: the earlier return may need an amendment.'],
    ['Q', 'Qualified distribution from a Roth IRA', '', 'roth', 'A qualified Roth IRA distribution: the payer knows the 5-year period is met and you are 59½ or older, disabled, or the owner died. Not taxable.'],
    ['R', 'Recharacterized IRA contribution made for 2025 or a previous year', '', 'corrective', 'An IRA contribution for 2025 (or earlier) moved to the other type of IRA in 2026: it belongs on the earlier year’s return.'],
    ['S', 'Early distribution from a SIMPLE IRA in the first 2 years, no known exception', 'J', 'early', 'From a SIMPLE IRA in its first 2 years, under 59½: the additional tax can be 25% instead of 10% (Form 5329), unless an exception applies.'],
    ['T', 'Roth IRA distribution, exception applies', '', 'roth', 'From a Roth IRA, you are 59½ or older, disabled, or the owner died, but the payer does not know if the 5-year period is met. Check the 5-year rule on Form 8606 / Pub. 590-B.'],
    ['U', 'Dividends distributed from an ESOP under section 404(k)', 'B', 'special', 'Dividends from an employee stock ownership plan. Taxable, not eligible for rollover, not subject to the 10% additional tax.'],
    ['W', 'Charges or payments for purchasing qualified long-term care insurance contracts under combined arrangements', '6', 'special', 'Long-term care insurance charges paid from an annuity or life insurance contract, which can be excluded from income.'],
    ['Y', 'Qualified charitable distribution (QCD) claimed under section 408(d)(8)', '4 7 K', 'normal', 'Paid from your IRA straight to a charity as a qualified charitable distribution. A QCD is not taxable: on Form 1040 you report the full amount on line 4a, the taxable part (often 0) on line 4b, and write "QCD" next to it. For 2026 the code is optional for payers, so a QCD may show only code 7.']
  ];
  var BY = {};
  C.forEach(function (r) { BY[r[0]] = { code: r[0], caption: r[1], usedWith: r[2] ? r[2].split(' ') : [], group: r[3], meaning: r[4] }; });
  var NUMERIC_PAIRS = ['18', '28', '48'];
  var HINT = { 'I': '1 or J', 'O': 'Q or D', '0': 'Q or D', 'V': 'W or U', 'X': 'K', 'Z': '2' };

  // Parse what the user typed in box 7 ("7", "4G", "G4", "Y7", "7, D", "code 7D") -> list of up to N chars
  function parse(text) {
    // drop "box 7" / "box 7a" labels, then keep only tokens of 1-2 characters (words like "code" are ignored)
    var s = String(text || '').toUpperCase().replace(/BOX\s*7[AB]?/g, ' ').replace(/\(S\)/g, ' ');
    var out = [];
    s.split(/[^0-9A-Z]+/).forEach(function (tok) { if (tok.length >= 1 && tok.length <= 2) tok.split('').forEach(function (c) { out.push(c); }); });
    return out;
  }

  function info(code) { return BY[code] || null; }

  // Check a pair of codes against IRS Table 1
  function check(codes) {
    var res = { codes: codes.slice(), items: [], valid: true, problems: [] };
    codes.forEach(function (c) { res.items.push(BY[c] ? { code: c, known: true, info: BY[c] } : { code: c, known: false, hint: HINT[c] || '' }); });
    if (!codes.length) { res.valid = false; return res; }
    var unknown = res.items.filter(function (i) { return !i.known; });
    if (unknown.length) { res.valid = false; res.problems.push('unknown'); }
    if (codes.length > 2) { res.valid = false; res.problems.push('toomany'); }
    if (codes.length === 2 && !unknown.length) {
      var a = codes[0], b = codes[1];
      if (a === b) { res.valid = false; res.problems.push('same'); }
      else {
        var ok = BY[a].usedWith.indexOf(b) >= 0 && BY[b].usedWith.indexOf(a) >= 0;
        if (!ok) { res.valid = false; res.problems.push('notallowed'); }
        if (/[0-9]/.test(a) && /[0-9]/.test(b) && NUMERIC_PAIRS.indexOf([a, b].sort().join('')) < 0) { res.valid = false; if (res.problems.indexOf('notallowed') < 0) res.problems.push('notallowed'); }
        if (ok && b === 'Y') res.problems.push('yorder');
      }
    }
    if (codes.length === 1 && !unknown.length && codes[0] === 'Y') { res.valid = false; res.problems.push('yalone'); }
    return res;
  }

  // Which Form 1040 lines (2025 instructions): IRA box checked -> 4a/4b, otherwise 5a/5b
  function lines(ira) { return ira ? '4a and 4b (IRA distributions)' : '5a and 5b (pensions and annuities)'; }

  function flags(codes) {
    var f = { additionalTax: false, simple25: false, rollover: false, roth: false, qcd: false, priorYear: false, notTaxable: false };
    codes.forEach(function (c) {
      if (c === '1') f.additionalTax = true;
      if (c === 'S') { f.additionalTax = true; f.simple25 = true; }
      if (c === 'G' || c === 'H') f.rollover = true;
      if ('BJQT'.indexOf(c) >= 0) f.roth = true;
      if (c === 'Y') f.qcd = true;
      if (c === 'P' || c === 'R') f.priorYear = true;
      if (c === 'Q') f.notTaxable = true;
    });
    return f;
  }

  var api = { CODES: C, BY: BY, parse: parse, info: info, check: check, lines: lines, flags: flags, NUMERIC_PAIRS: NUMERIC_PAIRS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.R1099Codes = api;
})(this);
