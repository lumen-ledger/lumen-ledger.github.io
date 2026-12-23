/* Business miles or commuting? Rule checker. Lumen & Ledger, CC BY 4.0. No tracking.
   Rules from IRS Publication 463 (2025), chapter 4 "Transportation" and Figure B, page updated 30-Apr-2026, read 23-Dec-2026.
   General information, not tax advice. */
(function (g) {
  // a = {trip:'home'|'between'|'dayoff', ppob:'yes'|'no'|'unsure', regular:'yes'|'no', temp:'yes'|'no', outside:'yes'|'no'|'unsure'}
  // returns {verdict:'deductible'|'not'|'depends', rule:string, cite:string}
  function check(a) {
    if (a.trip === 'between') {
      return { verdict: 'deductible', rule: 'Driving from one work location to another on the same day is deductible. If you stop somewhere for a personal reason on the way, deduct only what the direct route would have cost.', cite: 'Pub 463, ch. 4, "Two places of work" and Figure B' };
    }
    if (a.trip === 'dayoff') {
      if (a.ppob === 'yes') return { verdict: 'depends', rule: 'On a day off from your main job, home to a part-time job is commuting. A home office that is your principal place of business changes this only for trips to another location in the same trade or business as that office.', cite: 'Pub 463, ch. 4, "Two places of work" and "Office in the home"' };
      return { verdict: 'not', rule: 'Home to a part-time or second job on a day off from your main job is commuting, never deductible.', cite: 'Pub 463, ch. 4, "Two places of work" and Figure B' };
    }
    // trip === 'home': from home to a work location
    if (a.ppob === 'yes') {
      return { verdict: 'deductible', rule: 'Your home office is your principal place of business, so home to another work location in the same trade or business is deductible, temporary or permanent, at any distance.', cite: 'Pub 463, ch. 4, "Office in the home" (qualification test: Pub 587)' };
    }
    var head = a.ppob === 'unsure' ? 'First check whether your home office qualifies as a principal place of business (Pub 587): if it does, this trip is deductible. If it does not: ' : '';
    if (a.temp === 'no') {
      return { verdict: a.ppob === 'unsure' ? 'depends' : 'not', rule: head + 'home to a regular or main place of work is commuting, no matter how far it is and even if you work during the drive.', cite: 'Pub 463, ch. 4, "Commuting expenses" and Figure B' };
    }
    if (a.regular === 'yes') {
      return { verdict: 'deductible', rule: 'You have a regular work location away from home, so home to a temporary work location in the same trade or business is deductible regardless of distance.', cite: 'Pub 463, ch. 4, "Temporary work location" and Figure B' };
    }
    if (a.outside === 'yes') {
      return { verdict: 'deductible', rule: 'With no regular place of work, home to a temporary work site outside the metropolitan area where you live and normally work is deductible.', cite: 'Pub 463, ch. 4, "No regular place of work"' };
    }
    if (a.outside === 'no') {
      return { verdict: a.ppob === 'unsure' ? 'depends' : 'not', rule: head + 'with no regular place of work, home to a temporary site inside your metropolitan area is commuting. The first and last stop of the day are commuting; the drives between stops are deductible.', cite: 'Pub 463, ch. 4, "No regular place of work" and Example 3' };
    }
    return { verdict: 'depends', rule: head + 'it depends on whether the site is outside your metropolitan area (the city limits and its suburbs, per Pub 463). Outside: deductible. Inside: commuting.', cite: 'Pub 463, ch. 4, "No regular place of work"' };
  }
  var api = { check: check };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else g.CommuteCheck = api;
})(this);
