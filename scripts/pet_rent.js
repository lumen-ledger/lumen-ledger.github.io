/* Lumen & Ledger - renting with a pet: what deposit, fees and pet rent add up to. Plain arithmetic on user inputs. */
(function(root){
  function n(v){var x=parseFloat(String(v==null?'':v).replace(/[$,\s]/g,''));return isFinite(x)&&x>0?x:0}
  function rent(o){
    var dep=n(o.deposit),fee=n(o.fee),mo=n(o.monthly),months=Math.round(n(o.months)),keep=Math.min(n(o.keep),dep);
    var moveIn=dep+fee+(months>0?mo:0);
    var cost=fee+mo*months+keep;          /* money you do not get back */
    var back=dep-keep;                    /* deposit returned at move-out */
    return {deposit:dep,fee:fee,monthly:mo,months:months,keep:keep,moveIn:moveIn,cost:cost,back:back,
      perMonth:months>0?cost/months:0,
      /* months of pet rent that equal a one-time fee: break-even between a fee-only and a rent-only offer */
      feeEqualsMonths:mo>0&&fee>0?fee/mo:0};
  }
  root.PetRent={rent:rent};
  if(typeof module!=='undefined')module.exports=root.PetRent;
})(typeof window!=='undefined'?window:this);
