/* No-spend challenge calculator engine. Lumen & Ledger, CC BY 4.0. Pure arithmetic, no network. */
(function(root){
  var DAYS_PER_YEAR=365;
  function num(x){var n=Number(x);return isFinite(n)&&n>0?n:0}
  function pct(x){var n=Number(x);if(!isFinite(n)||n<0)return 0;return n>100?100:n}
  function daysInMonth(y,m){return new Date(Date.UTC(y,m,0)).getUTCDate()} /* m = 1..12 */
  /* list of days {date:'YYYY-MM-DD', dow:0..6 (0=Sun), weekend:bool} */
  function range(startIso,count){
    var p=String(startIso).split('-'),y=+p[0],mo=+p[1],d=+p[2];
    if(!y||!mo||!d)return null;
    count=Math.floor(num(count));if(count<1||count>366)return null;
    var out=[],t=Date.UTC(y,mo-1,d);
    for(var i=0;i<count;i++){
      var dt=new Date(t+i*86400000),dow=dt.getUTCDay();
      out.push({date:dt.toISOString().slice(0,10),day:dt.getUTCDate(),month:dt.getUTCMonth()+1,year:dt.getUTCFullYear(),dow:dow,weekend:dow===0||dow===6});
    }
    return out;
  }
  function month(y,m){return range(y+'-'+(m<10?'0':'')+m+'-01',daysInMonth(y,m))}
  /* rule: 'all' = every day is a no-spend day; 'weekdays' = Mon-Fri only; 'weekends' = Sat-Sun only */
  function countDays(days,rule){
    var n=0;days.forEach(function(d){if(rule==='weekdays'?!d.weekend:rule==='weekends'?d.weekend:true)n++});return n;
  }
  /* cats: [{name, monthly, cut}] monthly in $, cut in % (share of that spending you expect to skip on challenge days)
     savings per category = monthly x 12 / 365 x challengeDays x cut/100 */
  function savings(cats,challengeDays){
    var rows=[],total=0,base=0;
    (cats||[]).forEach(function(c){
      var mth=num(c.monthly),cut=pct(c.cut);if(!mth)return;
      var daily=mth*12/DAYS_PER_YEAR,s=daily*challengeDays*cut/100;
      s=Math.round(s*100)/100;rows.push({name:c.name,monthly:mth,cut:cut,daily:daily,saved:s});total+=s;base+=mth;
    });
    total=Math.round(total*100)/100;
    return {rows:rows,total:total,monthlyBase:base,perDay:challengeDays?Math.round(total/challengeDays*100)/100:0,
      yearlyIfMonthly:Math.round(total*12*100)/100};
  }
  /* weeks to a goal if the same amount is kept every challenge period (e.g. one no-spend month per quarter) */
  function periodsToGoal(goal,saved){goal=num(goal);saved=num(saved);if(!goal)return 0;if(!saved)return null;return Math.ceil(goal/saved-1e-9)}
  var api={daysInMonth:daysInMonth,range:range,month:month,countDays:countDays,savings:savings,periodsToGoal:periodsToGoal};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.NoSpend=api;
})(this);
