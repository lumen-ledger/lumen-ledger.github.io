/* Lumen & Ledger - balance transfer vs staying put. Monthly rule as debt_payoff.js:
   interest = balance x APR / 12, rounded to the cent, then the payment. No new purchases. */
(function(root){
  function r2(x){return Math.round(x*100)/100}
  function sim(bal,pay,rateFor){
    var b=r2(bal),interest=0,m=0,paid=0;
    while(b>0.004){
      m++;if(m>600)return {ok:false};
      var i=Math.round(b*rateFor(m)/12)/100;
      if(pay<=i&&rateFor(m+1)>=rateFor(m)&&m>1)return {ok:false};
      b=r2(b+i);interest=r2(interest+i);
      var p=Math.min(pay,b);b=r2(b-p);paid=r2(paid+p);
    }
    return {ok:true,months:m,interest:interest,paid:paid};
  }
  function run(o){
    var stay=sim(o.bal,o.pay,function(){return o.apr});
    var fee=r2(Math.max(o.bal*o.feePct/100,o.feeMin||0));
    var tr=sim(o.bal+fee,o.pay,function(m){return m<=o.months?o.promoApr:o.postApr});
    if(tr.ok){tr.fee=fee;tr.cost=r2(fee+tr.interest)}
    var clear=o.promoApr===0&&o.months>0?Math.ceil((r2(o.bal+fee))/o.months*100)/100:null;
    return {stay:stay,transfer:tr,fee:fee,clearPay:clear,
      saving:(stay.ok&&tr.ok)?r2(stay.interest-tr.cost):null};
  }
  var api={run:run};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.BalanceTransfer=api;
})(this);
