/* Lumen & Ledger - January 15, 2027 estimated tax check (4th 2026 installment).
   Rules: IRS Pub 505 (2026) ch. 2 and Topic 306, read 2026-12-26. */
(function(g){
  function num(v){if(v===null||v===undefined)return null;var x=parseFloat(String(v).replace(/[$,\s]/g,''));return isFinite(x)?x:null}
  function q4(o){
    var t26=num(o.tax2026),t25=num(o.tax2025),wh=Math.max(0,num(o.wh)||0),paid=Math.max(0,num(o.paid)||0);
    if(t26===null||t26<0)return null;
    var r={tax2026:t26,wh:wh,paid:paid,farm:!!o.farm,skipBy:o.farm?'March 1, 2027':'February 1, 2027'};
    if(o.noLiab2025){r.status='none';return r}
    if(t26-wh<1000){r.status='under1000';r.owe=t26-wh;return r}
    var pc=o.farm?2/3:0.9,pp=(o.high&&!o.farm)?1.1:1;
    var a=pc*t26,b=(t25===null||t25<0)?null:pp*t25;
    r.optCur=a;r.optPrior=b;r.pctCur=pc;r.pctPrior=pp;
    if(b!==null&&b<a){r.req=b;r.basis='prior'}else{r.req=a;r.basis='current'}
    r.need=r.req-wh;
    if(r.need<=0){r.status='covered';r.jan=0;r.balance=Math.max(0,t26-wh-paid);return r}
    r.bySep=0.75*r.need;r.quarter=r.need/4;
    r.jan=Math.max(0,Math.ceil(r.need-paid-1e-9));
    r.earlyShort=paid+1e-9<r.bySep;
    r.balance=Math.max(0,t26-wh-paid-r.jan);
    r.status=r.jan>0?'pay':'paid';
    return r;
  }
  g.Q4Estimate={q4:q4};
  if(typeof module!=='undefined')module.exports=g.Q4Estimate;
})(typeof window!=='undefined'?window:globalThis);
