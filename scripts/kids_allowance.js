/* Lumen & Ledger - kids allowance by age calculator. No tracking. */
(function(g){
  // Greenlight, "Average allowance by age for kids and teens" (last updated 2026-05-12), 2025 table, families who use Greenlight, weekly USD.
  var GL2025={5:6.18,6:6.44,7:6.79,8:7.22,9:7.86,10:8.53,11:9.35,12:10.37,13:11.59,14:13.13,15:15.26,16:17.89,17:21.47,18:25.01,19:30.12};
  function n(x){x=Number(x);return isFinite(x)&&x>0?x:0}
  function c(x){return Math.round(x*100)/100}
  function weekly(rule,age,custom){
    age=Math.round(n(age));
    if(rule==='dollar')return c(age*1);
    if(rule==='half')return c(age*0.5);
    if(rule==='greenlight')return GL2025.hasOwnProperty(age)?GL2025[age]:null;
    if(rule==='custom')return c(n(custom));
    return null;
  }
  function periods(w){return {weekly:c(w),monthly:c(w*52/12),yearly:c(w*52)}}
  function split(w,spend,save,give){
    var s=n(spend),v=n(save),d=n(give),t=s+v+d;
    if(t===0)return null;
    return {spend:c(w*s/t),save:c(w*v/t),give:c(w*d/t),sharesOk:Math.abs(t-100)<1e-9};
  }
  // Weeks until savings reach goal; match = parent match in % of each weekly saving deposit.
  function goal(target,start,weeklySave,matchPct){
    target=n(target);start=n(start);var dep=n(weeklySave)*(1+n(matchPct)/100);
    if(start>=target)return {weeks:0,total:c(start),fromKid:0,fromMatch:0};
    if(dep<=0)return null;
    var weeks=Math.ceil(c((target-start)/dep)-1e-9);
    return {weeks:weeks,total:c(start+weeks*dep),fromKid:c(weeks*n(weeklySave)),fromMatch:c(weeks*n(weeklySave)*n(matchPct)/100)};
  }
  // Lump sum (gift or birthday money): split it with the jar percentages, add the save share to the jar, compare weeks to goal.
  function gift(amount,spend,save,give,target,start,weeklySave,matchPct){
    var s=split(n(amount),spend,save,give);if(!s)return null;
    var before=goal(target,start,weeklySave,matchPct),after=goal(target,n(start)+s.save,weeklySave,matchPct);
    return {split:s,before:before,after:after,weeksSaved:(before&&after)?before.weeks-after.weeks:null};
  }
  function family(rule,ages,custom){
    var rows=[],tot=0,missing=0;
    for(var i=0;i<ages.length;i++){var a=Math.round(n(ages[i]));if(!a)continue;var w=weekly(rule,a,custom);
      if(w===null){missing++;rows.push({age:a,weekly:null});continue;}tot+=w;rows.push({age:a,weekly:w});}
    var p=periods(tot);p.rows=rows;p.missing=missing;return p;
  }
  g.KidsAllowance={GL2025:GL2025,weekly:weekly,periods:periods,split:split,goal:goal,gift:gift,family:family};
})(typeof window!=='undefined'?window:globalThis);
