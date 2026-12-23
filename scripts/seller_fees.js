/* Etsy US vs eBay US fee and profit per order. Rates read on official help pages 2026-12-12 (Offsite Ads re-read 2026-12-17, help.etsy.com 360000338367):
   Etsy help.etsy.com 115014483627 / 115015628847; eBay ebay.com/help id=4822 (most categories).
   Mercari US: mercari.com/us/help_center/article/169 (updated 10/23/2026, read 2026-12-18): 10% of item price + buyer-paid shipping, no processing fee, not on sales tax.
   Poshmark US: blog.poshmark.com seller FAQ (read 2026-12-18): flat $2.95 on sales under $15, 20% on sales of $15 or more, no listing fee.
   Etsy Share & Save: help.etsy.com 16981332744087 (read 2026-12-23): 4% of the order total, calculated like the transaction fee (item + shipping + gift wrap, before tax), refunded when the order came from the seller's own link; not if the last click was an Offsite Ad.
   Poshmark modelled on the item price only; the buyer pays the prepaid label, so the seller's shipping charge and postage are not used. */
(function (root) {
  var R = {
    etsy: { listing: 0.20, transaction: 0.065, procPct: 0.03, procFixed: 0.25, offsiteCap: 100, shareSave: 0.04 },
    ebay: { fvf: 0.136, cap: 7500, above: 0.0235, perOrderLow: 0.30, perOrderHigh: 0.40, threshold: 10 },
    mercari: { selling: 0.10 },
    poshmark: { flat: 2.95, threshold: 15, pct: 0.20 }
  };
  function num(v) { var x = parseFloat(String(v == null ? '' : v).replace(/[$,\s]/g, '')); return isFinite(x) && x > 0 ? x : 0; }
  function r2(x) { return Math.round(x * 100) / 100; }
  function etsy(p, s, t, ads, oar, ss) {
    var base = p + s, tax = base * t;
    var f = {
      listing: R.etsy.listing,
      transaction: R.etsy.transaction * base,
      processing: R.etsy.procPct * (base + tax) + R.etsy.procFixed,
      offsite: ads ? Math.min(oar * base, R.etsy.offsiteCap) : 0,
      // Share & Save refund: only when the order did not come from an Offsite Ad
      shareSave: ss && !ads ? R.etsy.shareSave * base : 0
    };
    f.total = f.listing + f.transaction + f.processing + f.offsite - f.shareSave;
    return f;
  }
  function ebay(p, s, t) {
    var total = (p + s) * (1 + t);
    var f = {
      finalValue: R.ebay.fvf * Math.min(total, R.ebay.cap) + R.ebay.above * Math.max(0, total - R.ebay.cap),
      perOrder: total <= R.ebay.threshold ? R.ebay.perOrderLow : R.ebay.perOrderHigh
    };
    f.total = f.finalValue + f.perOrder;
    return f;
  }
  function mercari(p, s) {
    var f = { selling: R.mercari.selling * (p + s) };
    f.total = f.selling;
    return f;
  }
  function poshmark(p) {
    var f = { commission: p <= 0 ? 0 : p < R.poshmark.threshold ? R.poshmark.flat : R.poshmark.pct * p };
    f.total = f.commission;
    return f;
  }
  function one(which, p, s, t, costs, ads, oar, ss) {
    if (which === 'poshmark') s = 0;
    var f = which === 'etsy' ? etsy(p, s, t, ads, oar, ss) : which === 'mercari' ? mercari(p, s) : which === 'poshmark' ? poshmark(p) : ebay(p, s, t);
    var payout = p + s - f.total;
    var profit = payout - costs;
    return { fees: f, payout: payout, profit: profit, margin: p + s > 0 ? profit / (p + s) : 0 };
  }
  function minPrice(which, s, t, costs, ads, oar, target, ss) {
    if (which === 'poshmark') {
      // payout is not monotonic at $15 ($14.99 -> $12.04, $15.00 -> $12.00): solve each band
      var need = target + costs, P = R.poshmark;
      if (need <= 0) return 0;
      var a = Math.ceil((need + P.flat) * 100 - 1e-6) / 100;
      if (a < P.threshold) return a;
      return Math.max(P.threshold, Math.ceil(need / (1 - P.pct) * 100 - 1e-6) / 100);
    }
    // profit is increasing in p: bisection to the cent, then round up
    var lo = 0, hi = 100000;
    if (one(which, hi, s, t, costs, ads, oar, ss).profit < target) return null;
    if (one(which, 0, s, t, costs, ads, oar, ss).profit >= target) return 0;
    for (var i = 0; i < 60; i++) {
      var mid = (lo + hi) / 2;
      if (one(which, mid, s, t, costs, ads, oar, ss).profit >= target) hi = mid; else lo = mid;
    }
    var c = Math.ceil(hi * 100 - 1e-6) / 100;
    while (one(which, c, s, t, costs, ads, oar, ss).profit < target - 1e-9) c = r2(c + 0.01);
    return c;
  }
  function calc(inp) {
    var p = num(inp.price), s = num(inp.shipping), t = num(inp.taxPct) / 100;
    var costs = num(inp.cogs) + num(inp.postage) + num(inp.packaging);
    var ads = !!inp.offsite, ss = !!inp.shareSave, oar = inp.offsiteRate === '12' ? 0.12 : 0.15;
    var target = num(inp.target);
    var out = { costs: costs, tax: (p + s) * t };
    var poshCosts = num(inp.cogs) + num(inp.packaging);
    out.poshCosts = poshCosts;
    ['etsy', 'ebay', 'mercari', 'poshmark'].forEach(function (w) {
      var c = w === 'poshmark' ? poshCosts : costs;
      var o = one(w, p, s, t, c, ads && w === 'etsy', oar, ss && w === 'etsy');
      o.minPrice = minPrice(w, s, t, c, ads && w === 'etsy', oar, target, ss && w === 'etsy');
      // sourcing: most you can pay for the item at this sale price and still keep the target profit
      o.maxBuy = Math.floor((o.profit + num(inp.cogs) - target) * 100 + 1e-6) / 100;
      out[w] = o;
    });
    return out;
  }
  var api = { calc: calc, rates: R, minPrice: minPrice, one: one };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.SellerFees = api;
})(this);
