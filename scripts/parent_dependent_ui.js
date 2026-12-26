/* UI for "Can I claim my parent as a dependent?" Lumen & Ledger, CC BY 4.0. No tracking. */
(function(){
  var P=window.ParentDependent;function el(id){return document.getElementById(id)}
  function usd(x){return '$'+Math.round(x).toLocaleString('en-US')}
  function v(id){return el(id).value}
  function read(){
    var own=v('where')==='own';
    return {year:+v('year'),grossIncome:v('gi'),ownFunds:v('ownfunds'),ownsHome:own,
      household:{rent:own?'':v('rent'),fairRent:own?v('frv'):(v('rent')?'':v('frv')),food:v('food'),utilities:v('util'),repairs:v('rep'),other:v('hoth'),persons:v('persons')},
      personal:{clothing:v('cloth'),education:v('edu'),medical:v('med'),travel:v('trav'),other:v('poth')},
      others:v('others'),siblingsShares:[v('sibs')],
      jointReturn:el('joint').checked,citizen:!el('noncit').checked,qualifyingChildOfOther:el('qc').checked,paysOver50HomeCost:el('hoh').checked};
  }
  function row(ok,txt){return '<li class="'+(ok?'good':'bad')+'">'+(ok?'Pass: ':'Fails: ')+txt+'</li>'}
  function run(){
    var own=v('where')==='own';el('rentrow').hidden=own;
    var r=P.calc(read()),L=r.lines,t=r.tests;
    if(!(L.l19>0)){el('out').textContent='Enter the yearly costs of your parent\'s support (lodging, food, medical...) to see the result.';return}
    var h='<table><tbody>'+
      '<tr><td>Total support for your parent (line 19)</td><td class="num"><b>'+usd(L.l19)+'</b></td></tr>'+
      '<tr><td>Half of it (line 20)</td><td class="num">'+usd(L.l20)+'</td></tr>'+
      '<tr><td>Provided by your parent (line 21)</td><td class="num">'+usd(L.l21)+'</td></tr>'+
      '<tr><td>Provided by others (line 23)</td><td class="num">'+usd(L.l23)+'</td></tr>'+
      '<tr><td>Provided by you (line 25)</td><td class="num"><b>'+usd(L.l25)+'</b> ('+r.sharePct.toFixed(1)+'%)</td></tr></tbody></table>';
    h+='<ul class="tests">'+
      row(t.grossIncome,'parent\'s gross income must be less than '+usd(r.limit)+' for '+r.year)+
      row(t.selfSupport,'your parent must not provide more than half of their own support')+
      row(t.youOverHalf||r.multipleSupport,'you must provide more than half of the support'+(r.multipleSupport?' (met through a multiple support agreement)':''))+
      row(t.jointReturn,'your parent can\'t file a joint return (except only to claim a refund)')+
      row(t.citizen,'U.S. citizen, U.S. national, U.S. resident alien, or resident of Canada or Mexico')+
      row(t.notQualifyingChild,'not the qualifying child of another taxpayer')+'</ul>';
    if(r.verdict==='yes'){
      h+='<p class="verdict good">Likely yes: on these numbers your parent passes the qualifying relative tests for '+r.year+'.</p>';
      h+=r.hoh?'<p>You also said you paid more than half the cost of keeping up your parent\'s main home for the whole year: you may be able to file as <b>head of household</b> if you are unmarried (Publication 501: a dependent parent doesn\'t have to live with you).</p>'
              :'<p>Head of household: possible only if you are unmarried and paid more than half the cost of keeping up the home that was your parent\'s main home for the whole year.</p>';
    }else if(r.verdict==='multiple'){
      h+='<p class="verdict good">Possible through a multiple support agreement.</p><p>No one provides more than half, but you (over 10%) and the people you listed together provide more than half. Only one of you can claim your parent each year; every other person who provided over 10% signs a statement and the one who claims files <a href="https://www.irs.gov/forms-pubs/about-form-2120">Form 2120</a>. For head of household in this case, check Publication 501.</p>';
    }else{
      h+='<p class="verdict bad">Likely no for '+r.year+', on these numbers.</p>';
      if(t.grossIncome&&t.selfSupport&&!t.youOverHalf&&t.jointReturn&&t.citizen&&t.notQualifyingChild&&r.gap>0)
        h+='<p>To provide more than half you would need to take over more than '+usd(r.gap-0.01)+' of the costs now paid by your parent or others (new spending also raises total support, so it would take more than '+usd(2*(r.gap-0.01))+'). Support you pay directly (for example rent, medical bills or Medicare premiums you pay) counts as yours; money your parent receives and saves doesn\'t count as their support.</p>';
      if(r.medicalOnly)h+='<p>Only the gross income test fails. Publication 502 still lets you include the <b>medical expenses you paid</b> for a person who would have been your dependent except that their gross income was too high (itemized deduction, Schedule A, over 7.5% of your AGI).</p>';
    }
    h+='<p class="note" style="margin-top:10px"><b>Next step:</b> the <a href="https://lumenledger.gumroad.com/l/tax-document-organizer-2026">Tax Document Organizer 2026</a> ($5, Excel / Google Sheets + printable checklist) lists which W-2s, 1099s and receipts to collect and shows which ones are late.</p>';
    el('out').innerHTML=h;
  }
  document.querySelectorAll('input,select').forEach(function(i){i.addEventListener('input',run);i.addEventListener('change',run)});
  run();
})();
