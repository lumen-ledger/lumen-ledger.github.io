/* Lumen & Ledger - vacation home 14-day rule (IRS Pub 527 ch. 5, Worksheet 5-1). No tracking. */
(function(g){
  function n(x){x=Number(x);return isFinite(x)&&x>0?x:0}
  function c(x){return Math.round(x*100)/100}
  function evaluate(o){
    var rented=Math.round(n(o.rented)),mixed=Math.min(Math.round(n(o.mixed)),rented),personal=Math.round(n(o.personal));
    var pTest=personal+mixed,rTest=rented-mixed,tenPct=rTest*0.1,thr=Math.max(14,tenPct);
    var home=pTest>thr,tot=rented+personal,F=tot>0?rented/tot:null,status;
    if(rented===0)status='no-rental';else if(!home)status=(pTest===0?'pure-rental':'not-home');else if(rented<15)status='under15';else status='home15';
    return {rented:rented,mixed:mixed,personal:personal,personalTest:pTest,rentalTest:rTest,tenPct:tenPct,threshold:thr,home:home,F:F,status:status};
  }
  function limits(i,F){
    var L={};L.l1=c(n(i.rents));L.l2a=c(n(i.mortgage)*F);L.l2b=c(n(i.taxes)*F);L.l2d=c(n(i.direct));
    L.l2e=c(L.l2a+L.l2b+L.l2d);L.l3=c(Math.max(0,L.l1-L.l2e));
    L.l4a=c(n(i.operating)*F);L.l4d=c(n(i.carryOp));L.l4e=c(L.l4a+L.l4d);L.l4f=Math.min(L.l3,L.l4e);
    L.l5=c(Math.max(0,L.l3-L.l4f));L.l6b=c(n(i.depreciation)*F);L.l6c=c(n(i.carryDep));L.l6d=c(L.l6b+L.l6c);L.l6e=Math.min(L.l5,L.l6d);
    L.l7a=c(L.l4e-L.l4f);L.l7b=c(L.l6d-L.l6e);L.allowed=c(L.l2e+L.l4f+L.l6e);
    L.applies=(L.l2e+L.l4e+L.l6d)>L.l1;return L;
  }
  g.VacationHome={evaluate:evaluate,limits:limits};
})(typeof window!=='undefined'?window:globalThis);
