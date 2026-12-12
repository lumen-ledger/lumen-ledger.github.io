/* Lumen & Ledger - UK Self Assessment payments on account calculator. No tracking.
   Rules: gov.uk/understand-self-assessment-statement/payments-on-account (read 2026-12-11).
   Interest: HMRC late payment interest 8.00% from 24 November 2026 (gov.uk HMRC interest rates page, read 2026-12-11). */
(function(g){
  var RATE=0.08;
  function n(x){x=Number(x);return isFinite(x)&&x>0?x:0}
  function c(x){return Math.round(x*100)/100}
  // total = 2025/26 Income Tax + Class 4 NI (before tax deducted at source); deducted = tax already paid outside SA (PAYE, tax taken from interest)
  function test(total,deducted){
    total=n(total);deducted=Math.min(n(deducted),total);
    var sa=c(total-deducted),share=total>0?deducted/total:0;
    var reason=null;
    if(sa<1000)reason='under1000';else if(share>0.8)reason='over80';
    return {sa:sa,share:share,required:reason===null,reason:reason};
  }
  function plan(o){
    var t=test(o.total,o.deducted),paid=n(o.poaPaid),extra=c(n(o.cgt)+n(o.studentLoan));
    var balancing=c(t.sa-paid+extra);
    var poa=t.required?c(t.sa/2):0;
    var jan=c(Math.max(balancing,0)+poa);
    var credit=balancing<0?c(-balancing):0;
    if(credit>0)jan=c(Math.max(poa-credit,0));
    return {test:t,balancing:balancing,credit:credit,poa:poa,jan:jan,jul:poa,monthlyForJuly:c(poa/6)};
  }
  function days(a,b){return Math.round((Date.UTC(b[0],b[1]-1,b[2])-Date.UTC(a[0],a[1]-1,a[2]))/864e5)}
  // Reduction scenario: original POA (half of 2025/26 SA tax), reduced POA = half of estimate, actual = 2026/27 SA tax once known.
  // Interest charged on the shortfall of each instalment vs the lower of the original POA and half the actual tax,
  // from its due date until paid (assumed with the balancing payment on 31 Jan 2028), at a constant 8.00%.
  function reduction(orig,estimate,actual,payDate){
    orig=n(orig);var red=Math.min(c(n(estimate)/2),orig),half=c(n(actual)/2),due=Math.min(orig,half);
    var sh=Math.max(c(due-red),0),pd=payDate||[2028,1,31];
    var d1=days([2027,1,31],pd),d2=days([2027,7,31],pd);
    var i1=c(sh*RATE*d1/365),i2=c(sh*RATE*d2/365);
    return {reduced:red,saved:c(orig-red),shortfall:sh,days1:d1,days2:d2,interest:c(i1+i2)};
  }
  g.UkPoa={test:test,plan:plan,reduction:reduction,days:days,RATE:RATE};
})(typeof window!=='undefined'?window:globalThis);
