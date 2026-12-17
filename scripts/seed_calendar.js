/* Seed starting calendar engine (Lumen & Ledger, CC BY 4.0).
   Timings: UNH Extension "Growing Vegetables: When to Plant Your Vegetable Garden" (read 2026-12-12).
   Weeks are relative to the average last spring frost date: negative = before, positive = after. */
(function(root){
  // [crop, flags, seed->transplant min wk, max wk, set-out earliest wk, latest wk, direct sow earliest wk, latest wk, condition]
  var CROPS=[
    ["Basil","T,S",6,8,2,2,null,null,""],
    ["Bean","S",null,null,null,null,0,0,"sow after last frost"],
    ["Beet","",null,null,null,null,null,null,"sow when soil warms to 45°F"],
    ["Broccoli","S",4,6,-4,-2,null,null,""],
    ["Brussels sprout","T",4,6,-4,-2,null,null,""],
    ["Cabbage","T",4,6,-4,-4,null,null,""],
    ["Carrot","",null,null,null,null,null,null,"sow when soil warms to 60°F"],
    ["Cauliflower","T",4,6,-2,-2,null,null,""],
    ["Celery","T",10,12,0,0,null,null,"set out after last frost"],
    ["Corn","S",null,null,null,null,null,null,"sow when soil warms to 60°F"],
    ["Cucumber","",3,4,1,2,null,null,"or sow outdoors when soil warms to 70°F"],
    ["Eggplant","T",8,10,2,3,null,null,""],
    ["Kale","",4,6,-4,-4,null,null,""],
    ["Kohlrabi","",4,6,-4,-4,null,null,""],
    ["Leek","T",8,10,-4,-4,null,null,""],
    ["Lettuce","S",4,5,-4,-3,null,null,""],
    ["Melon","T",3,4,2,2,null,null,""],
    ["Onion","T",8,10,-4,-4,null,null,""],
    ["Parsley","T",9,10,-3,-2,null,null,""],
    ["Parsnip","",null,null,null,null,0,0,"sow after last frost"],
    ["Pea","",null,null,null,null,null,null,"sow as soon as soil thaws"],
    ["Pepper","T",8,10,2,2,null,null,""],
    ["Potato (seed potatoes)","",null,null,null,null,-2,-1,"plant seed potatoes"],
    ["Pumpkin","",3,4,2,2,null,null,"or sow outdoors when soil warms to 70°F"],
    ["Radish","",null,null,null,null,-4,-2,""],
    ["Rutabaga","",null,null,null,null,null,null,"sow mid-June to mid-July"],
    ["Spinach","",4,6,-6,-3,null,null,""],
    ["Summer squash","",3,4,2,2,null,null,"or sow outdoors when soil warms to 70°F"],
    ["Sweetpotato (slips)","",null,null,null,null,1,2,"plant slips (plants), not seed"],
    ["Swiss chard","",4,6,-2,-2,-4,-4,""],
    ["Tomato","T",6,8,1,2,null,null,""],
    ["Turnip","",null,null,null,null,-4,-2,""],
    ["Winter squash","",3,4,2,2,null,null,"or sow outdoors when soil warms to 70°F"],
    ["Zucchini","",3,4,2,2,null,null,"or sow outdoors when soil warms to 70°F"]
  ];
  var DAY=86400000;
  function parse(iso){var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso||''));if(!m)return null;var d=new Date(Date.UTC(+m[1],+m[2]-1,+m[3]));return isNaN(d)?null:d}
  function add(d,days){return new Date(d.getTime()+days*DAY)}
  function iso(d){return d.toISOString().slice(0,10)}
  // frostIso: average last frost (YYYY-MM-DD); shiftWeeks: extra weeks later (>=0); hardenDays: hardening-off days before set-out
  function plan(frostIso,shiftWeeks,hardenDays){
    var f=parse(frostIso);if(!f)return null;
    var sh=Math.max(0,Math.min(6,Math.round(Number(shiftWeeks)||0)));
    var hd=Math.max(0,Math.min(21,Math.round(Number(hardenDays)||0)));
    var F=add(f,sh*7),rows=[];
    CROPS.forEach(function(c){
      var r={crop:c[0],flags:c[1],cond:c[8],start:null,harden:null,setOut:null,direct:null};
      if(c[4]!==null){
        var so1=add(F,c[4]*7),so2=add(F,c[5]*7);
        r.setOut=[iso(so1),iso(so2)];
        if(c[2]!==null){r.start=[iso(add(so1,-c[3]*7)),iso(add(so2,-c[2]*7))];if(hd)r.harden=iso(add(so1,-hd))}
      }
      if(c[6]!==null)r.direct=[iso(add(F,c[6]*7)),iso(add(F,c[7]*7))];
      rows.push(r);
    });
    return {frost:iso(F),rows:rows};
  }
  // What is due in the 7 days starting at todayIso
  function dueThisWeek(p,todayIso){
    var t=parse(todayIso);if(!p||!t)return [];
    var e=iso(add(t,6)),s=iso(t),out=[];
    function hit(w){return w&&w[0]<=e&&w[1]>=s}
    p.rows.forEach(function(r){
      if(hit(r.start))out.push({crop:r.crop,what:'start seeds indoors'});
      if(r.harden&&r.harden<=e&&r.setOut&&r.setOut[0]>=s)out.push({crop:r.crop,what:'harden off'});
      if(hit(r.setOut))out.push({crop:r.crop,what:'set out transplants'});
      if(hit(r.direct))out.push({crop:r.crop,what:'sow outdoors'});
    });
    return out;
  }
  var api={CROPS:CROPS,plan:plan,dueThisWeek:dueThisWeek};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.SeedCalendar=api;
})(this);
