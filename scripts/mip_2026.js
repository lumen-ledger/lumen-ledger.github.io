/* 2026 mortgage insurance premium deduction (Schedule A line 8d). Lumen & Ledger, CC BY 4.0. No tracking.
   Rules: IRS Pub. 936 (2026 draft) and 2026 Schedule A instructions, read 26/12/2026. */
(function(root){
  var STD={single:16100,mfs:16100,mfj:32200,qss:32200,hoh:24150};
  function num(v){var x=parseFloat(String(v==null?'':v).replace(/[$,\s]/g,''));return isFinite(x)&&x>0?x:0}
  function r2(x){return Math.round(x*100)/100}
  /* share of premiums kept after the AGI limit (worksheet) */
  function phase(status,agi){
    var mfs=status==='mfs',th=mfs?50000:100000,cut=mfs?54500:109000,step=mfs?500:1000;
    agi=num(agi);
    if(agi<=th)return {factor:1,reduced:0};
    if(agi>cut)return {factor:0,reduced:1};
    var rounded=Math.ceil((agi-th)/step)*step,frac=rounded/(step*10);
    return {factor:r2(1-frac),reduced:r2(frac)};
  }
  /* upfront part that belongs to 2026 */
  function upfront2026(kind,up,month,termYears,issued2026){
    up=num(up);if(!up)return {amount:0,rule:'none'};
    if(kind==='va'||kind==='rhs')return issued2026?{amount:up,rule:'full'}:{amount:0,rule:'notissued'};
    var m=Math.min(12,Math.max(1,parseInt(month,10)||1)),months=13-m;
    var t=num(termYears),period=t?Math.min(Math.round(t*12),84):84;
    var a=up/period*Math.min(months,period);
    var next=up/period*Math.min(12,Math.max(0,period-months));
    return {amount:r2(a),rule:'spread',period:period,months:months,next2027:r2(next)};
  }
  function calc(o){
    if(!o.qualified)return {qualified:false,deduction:0};
    var u=upfront2026(o.kind,o.up,o.month,o.term,o.issued2026);
    var premiums=r2(num(o.reg)+u.amount),p=phase(o.status,o.agi);
    var ded=r2(premiums*p.factor);
    var std=STD[o.status]||STD.single,other=num(o.other),it=r2(other+ded);
    return {qualified:true,upfront:u,premiums:premiums,factor:p.factor,reduced:p.reduced,deduction:ded,
      standard:std,itemizedWith:it,itemizes:it>std,extra:it>std?r2(Math.min(ded,it-Math.max(std,other))):0};
  }
  var api={calc:calc,phase:phase,upfront2026:upfront2026,STD:STD};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.MIP2026=api;
})(this);
