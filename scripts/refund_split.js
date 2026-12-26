/* Lumen & Ledger - tax refund split planner (Form 8888 order). General information, not advice. */
(function(root){
  function c(x){return Math.round(x*100)/100}
  function pos(x){x=+x;return isFinite(x)&&x>0?x:0}
  // refund, emergency fund now, emergency target, high-interest debt balance, APR %, fun %, long-term amount wanted (IRA/HSA/savings)
  function plan(o){
    var R=c(pos(o.refund)), pct=Math.min(100,pos(o.funPct));
    var fun=c(R*pct/100), left=c(R-fun);
    var ef=c(Math.min(left,Math.max(0,pos(o.efTarget)-pos(o.efNow)))); left=c(left-ef);
    var debt=c(Math.min(left,pos(o.debt))); left=c(left-debt);
    var rest=left;
    var interest=c(debt*Math.min(100,pos(o.apr))/100);
    // Form 8888 lines: 1 = emergency savings, 2 = long-term (IRA/HSA/savings), 3 = checking (debt payment + fun).
    // Line 3 is reduced first if the refund is smaller and receives everything if processing is delayed (i8888 11/2026).
    var lines=[{key:'ef',label:'Savings account (emergency fund)',amt:ef},
               {key:'long',label:o.longLabel||'Savings, IRA or HSA (long-term)',amt:rest},
               {key:'chk',label:'Checking (pay the card from here + fun money)',amt:c(debt+fun)}];
    var used=lines.filter(function(l){return l.amt>0});
    // each deposit must be at least $1: fold smaller ones into the last listed account
    var small=used.filter(function(l){return l.amt<1});
    used=used.filter(function(l){return l.amt>=1});
    if(small.length){var s=c(small.reduce(function(a,l){return a+l.amt},0));
      if(used.length)used[used.length-1].amt=c(used[used.length-1].amt+s);}
    return {refund:R,fun:fun,ef:ef,debt:debt,rest:rest,interest:interest,lines:used,
            needs8888:used.length>=2, total:c(fun+ef+debt+rest)};
  }
  var api={plan:plan};
  if(typeof module!=='undefined'&&module.exports)module.exports=api; else root.RefundSplit=api;
})(this);
