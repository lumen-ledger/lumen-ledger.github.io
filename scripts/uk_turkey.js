/* Lumen & Ledger - UK turkey timing (FSA Christmas food hygiene, updated 18 Nov 2026). MIT. */
(function(g){
var H=3600000,M=60000;
function cookMin(kg){ // FSA, oven preheated 180C (160C fan, Gas 4), no packaging instructions
  if(!(kg>0))return NaN;
  var m=kg<4.5?45*kg+20:(kg<=6.5?40*kg:35*kg);
  return Math.ceil(m-1e-9);
}
function plan(kg,serveMs,restMin){
  var c=cookMin(kg); if(isNaN(c))return null;
  var r=Math.max(0,restMin||0), out=serveMs-r*M, inn=out-c*M;
  return {cook:c,rest:r,serve:serveMs,out:out,inOven:inn,
    fridgeLatest:inn-12*kg*H,          // slowest FSA rate: 12 h per kg
    fridgeEarliest:inn-10*kg*H-24*H,   // fastest rate 10 h/kg, then cook within 24 h of defrosting
    defrostMinH:10*kg,defrostMaxH:12*kg};
}
var api={cookMin:cookMin,plan:plan};
if(typeof module!=='undefined')module.exports=api; else g.UKT=api;
})(this);
