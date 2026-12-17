/* Lumen & Ledger - wedding cost per guest calculator. No tracking. */
(function(g){
  function n(x){x=Number(x);return isFinite(x)&&x>0?x:0}
  function c(x){return Math.round(x*100)/100}
  function sum(a){var s=0;for(var i=0;i<a.length;i++)s+=n(a[i]);return s}
  // fixed: array of fixed costs ($); perHead: array of per-guest costs ($ per guest); pct: contingency %
  function plan(fixed,perHead,guests,pct){
    var F=sum(fixed),P=sum(perHead),G=Math.round(n(guests)),k=1+n(pct)/100;
    var sub=F+P*G,total=c(sub*k);
    return {fixed:c(F),perHead:c(P),guests:G,subtotal:c(sub),contingency:c(total-sub),total:total,
      perGuest:G?c(total/G):null,fixedShare:sub?c(F/sub*100):0,
      save10:c(P*Math.min(10,G)*k)};
  }
  // largest head count that fits the budget (contingency included); null if fixed costs alone exceed it
  function maxGuests(budget,fixed,perHead,pct){
    var B=n(budget)/(1+n(pct)/100),F=sum(fixed),P=sum(perHead);
    if(B<F)return null;
    if(!P)return Infinity;
    return Math.floor((B-F)/P+1e-9);
  }
  // monthly saving: months from the current month up to the month BEFORE the wedding month (min 1), rounded up to $1
  function monthly(total,saved,family,today,wedding){
    var need=Math.max(0,n(total)-n(saved)-n(family));
    var t=new Date(today),w=new Date(wedding);
    if(isNaN(t)||isNaN(w))return null;
    var m=(w.getFullYear()-t.getFullYear())*12+(w.getMonth()-t.getMonth());
    if(m<1)m=1;
    return {need:c(need),months:m,perMonth:Math.ceil(need/m-1e-9)};
  }
  function table(fixed,perHead,pct,list){
    var r=[];for(var i=0;i<list.length;i++){var p=plan(fixed,perHead,list[i],pct);r.push({guests:list[i],total:p.total,perGuest:p.perGuest})}return r;
  }
  g.WeddingCost={plan:plan,maxGuests:maxGuests,monthly:monthly,table:table,KNOT:{year:2025,cost:34000,guests:117,perGuest:292}};
})(typeof window!=='undefined'?window:globalThis);
