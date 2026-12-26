/* Lumen & Ledger - PTO accrual check (MIT). Accrual is credited on each payday:
   hours per payday = days per year x hours per day / paydays per year. A break is paid from
   the balance after the last payday BEFORE its first day. Optional cap: the balance never
   goes above it, accrual over the cap is lost. Dates are UTC milliseconds. */
(function(root){
  var DAY=86400000, PER={weekly:52,biweekly:26,semimonthly:24,monthly:12};
  function r4(x){return Math.round(x*10000)/10000}
  function utc(y,m,d){return Date.UTC(y,m-1,d)}
  function lastDay(y,m){return new Date(Date.UTC(y,m,0)).getUTCDate()}
  function paydays(freq,first,year,end){
    var out=[],t,y,m;
    if(freq==='weekly'||freq==='biweekly'){
      var step=(freq==='weekly'?7:14)*DAY;
      for(t=first;t<=end;t+=step)out.push(t);
    }else{
      for(y=year;;y++)for(m=1;m<=12;m++){
        if(freq==='semimonthly'){t=utc(y,m,15);if(t>end)return out;out.push(t)}
        t=utc(y,m,lastDay(y,m));if(t>end)return out;out.push(t);
      }
    }
    return out;
  }
  function run(o){
    var hpd=o.hpd>0?o.hpd:8, per=r4(o.daysPerYear*hpd/PER[o.freq]), cap=o.cap>0?o.cap:0;
    var breaks=(o.breaks||[]).slice().sort(function(a,b){return a.s-b.s});
    var yEnd=utc(o.year,12,31), end=Math.max(yEnd,breaks.length?breaks[breaks.length-1].s:0)+800*DAY;
    var pd=paydays(o.freq,o.first,o.year,end), bal=r4(o.start||0), lost=0, i=0, res=[], yearEndBal=null;
    function credit(){var nb=r4(bal+per);if(cap&&nb>cap){lost=r4(lost+nb-Math.max(cap,bal));nb=Math.max(cap,bal)}bal=nb}
    function upto(t){while(i<pd.length&&pd[i]<t){if(yearEndBal===null&&pd[i]>yEnd)yearEndBal=bal;credit();i++}}
    breaks.forEach(function(b){
      upto(b.s);
      var need=r4(b.pto*hpd), before=bal, row={s:b.s,pto:b.pto,need:need,before:before,ok:before>=need-1e-9,short:r4(Math.max(0,need-before)),by:null};
      if(!row.ok){ // earliest payday that covers it, if nothing else is taken first
        var x=bal,j=i;
        while(j<pd.length&&x<need-1e-9){var nx=r4(x+per);x=cap?Math.min(cap,nx):nx;if(x>=need-1e-9){row.by=pd[j];break}j++}
      }
      if(yearEndBal===null&&b.s>yEnd)yearEndBal=bal;
      bal=r4(bal-need);row.after=bal;res.push(row);
    });
    upto(yEnd+DAY);
    if(yearEndBal===null)yearEndBal=bal;
    // paydays in the year and accrual of the year
    var n=0;pd.forEach(function(t){if(t>=utc(o.year,1,1)&&t<=yEnd)n++});
    return {perPayday:per,paydays:n,yearAccrual:r4(n*per),breaks:res,yearEnd:yearEndBal,lost:lost,
      allOk:res.every(function(r){return r.ok})};
  }
  var api={run:run,paydays:paydays,utc:utc,PER:PER};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.PtoAccrual=api;
})(this);
