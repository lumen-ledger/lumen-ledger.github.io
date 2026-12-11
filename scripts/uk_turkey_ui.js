/* Lumen & Ledger - UK turkey calculator UI. MIT. */
(function(){
var $=function(i){return document.getElementById(i)};
function f(ms){return new Date(ms).toLocaleString('en-GB',{weekday:'short',day:'numeric',month:'short',hour:'numeric',minute:'2-digit',hour12:true})}
function hm(m){var h=Math.floor(m/60),r=m%60;return h+' h'+(r?' '+(r<10?'0':'')+r+' min':'')}
function run(){
  var kg=parseFloat($('kg').value),v=$('serve').value,rest=parseInt($('rest').value||'0',10),o=$('out');
  if(!(kg>=1&&kg<=15)){o.innerHTML='<p class="err">Enter a weight between 1 and 15 kg.</p>';return}
  var t=v?new Date(v).getTime():NaN;
  if(isNaN(t)){o.innerHTML='<p class="err">Pick the date and time you eat.</p>';return}
  if(!(rest>=0&&rest<=120))rest=0;
  var p=UKT.plan(kg,t,rest),h='<p class="big">Oven time: '+hm(p.cook)+'</p><table class="tl"><tr><th>When</th><th>What to do</th></tr>';
  if($('frozen').value==='1'){
    h+='<tr><td>'+f(p.fridgeEarliest)+' to '+f(p.fridgeLatest)+'</td><td>Move the frozen turkey to the bottom shelf of the fridge (10-12 h per kg = '+Math.round(p.defrostMinH)+'-'+Math.round(p.defrostMaxH)+' h). Later than the second time and it may still be frozen in the middle.</td></tr>';
  }
  h+='<tr><td>Before '+f(p.inOven)+'</td><td>Preheat the oven to 180&deg;C (160&deg;C fan, Gas Mark 4); stuffing goes in a separate tin.</td></tr>';
  h+='<tr><td>'+f(p.inOven)+'</td><td>Turkey in the oven: '+hm(p.cook)+' for '+kg+' kg (FSA fallback time).</td></tr>';
  h+='<tr><td>'+f(p.out)+'</td><td>Check the thickest part: no pink meat, juices clear, or a probe combination such as 70&deg;C for 2 minutes. Not there yet? Keep cooking and push the meal back.</td></tr>';
  h+='<tr><td>'+f(p.serve)+'</td><td>Carve and eat'+(p.rest?' ('+p.rest+' min after it came out)':'')+'.</td></tr></table>';
  h+='<button id="pr" class="light">Print</button>';
  o.innerHTML=h;$('pr').onclick=function(){window.print()};
}
$('go').onclick=run;run();
})();
