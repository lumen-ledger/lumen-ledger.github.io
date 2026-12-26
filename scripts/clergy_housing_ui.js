/* UI for the minister's housing allowance calculator. Lumen & Ledger, CC BY 4.0. No tracking. */
(function(){
  var C=window.ClergyHousing;function el(id){return document.getElementById(id)}
  function usd(x){return '$'+x.toLocaleString('en-US',{minimumFractionDigits:0,maximumFractionDigits:2})}
  var LIM={designated:'the amount your church designated',actual:'what you actually spent on the home',frv:'the fair rental value',reasonable:'reasonable pay for your services'};
  function v(id){return el(id).value}
  function run(){
    var home=v('home'),par=home==='parsonage';
    el('ownrent').hidden=par;el('pars').hidden=!par;
    var p={year:+v('year'),home:home,salary:v('salary'),fees:v('fees'),expenses:v('expenses')};
    if(par){p.parsonageFrv=v('pfrv');p.utilityAllowance=v('ua');p.actualUtilities=v('au')}
    else{p.designated=v('designated');p.actual=v('actual');p.frv=v('frv')}
    var r=C.calc(p),h='';
    if(r.totalMinistry===0){el('out').textContent='Enter your church salary and your housing figures.';return}
    h+='<table><tbody>';
    h+='<tr><td>Housing excluded from income tax</td><td class="num"><b>'+usd(r.taxFree)+'</b></td></tr>';
    h+='<tr><td>Excess allowance: Form 1040 line 1h, write "Excess allowance"</td><td class="num'+(r.excess>0?' bad':'')+'"><b>'+usd(r.excess)+'</b></td></tr>';
    h+='<tr><td>Taxable ministry income (Worksheet 1 line 5a)</td><td class="num">'+usd(r.taxableMinistry)+'</td></tr>';
    h+='<tr><td>Tax-free share of ministry income (line 6)</td><td class="num">'+r.taxFreePct.toFixed(2)+'%</td></tr>';
    if(+String(v('expenses')).replace(/[$,\s]/g,'')>0)h+='<tr><td>Ministerial expenses not deductible for income tax</td><td class="num">'+usd(r.nondeductibleExpenses)+' of '+usd(r.nondeductibleExpenses+r.deductibleExpenses)+'</td></tr>';
    h+='<tr><td>Income subject to SE tax (housing included)</td><td class="num">'+usd(r.seIncome)+'</td></tr>';
    h+='<tr><td>Self-employment tax ('+r.year+', wage base '+usd(r.wageBase)+')</td><td class="num"><b>'+usd(r.seTax)+'</b></td></tr>';
    h+='<tr><td>Of which caused by the housing</td><td class="num">'+usd(r.seTaxFromHousing)+'</td></tr>';
    h+='<tr><td>Deduction for half of SE tax (Schedule 1)</td><td class="num">'+usd(r.halfSeDeduction)+'</td></tr>';
    h+='</tbody></table>';
    if(par){
      h+=r.excess>0?'<p class="bad">Your utility allowance is larger than the utilities you paid: the difference, '+usd(r.excess)+', is taxable and goes on line 1h.</p>'
        :'<p class="good">The parsonage value and the utility allowance are fully excluded from income tax.</p>';
    }else if(r.excess>0){
      h+='<p class="bad">Limited by '+LIM[r.limitedBy]+': '+usd(r.excess)+' of the '+usd(r.designated)+' allowance is taxable income. Report it on line 1h with "Excess allowance" on the dotted line.</p>';
    }else{
      h+='<p class="good">The whole '+usd(r.designated)+' allowance is excluded from income tax (it is the smallest of the three amounts).</p>';
    }
    h+='<p>The exclusion is for income tax only: the housing still adds '+usd(r.seTaxFromHousing)+' of SE tax. Your church does not withhold Social Security or Medicare from your pay, so plan estimated payments (Form 1040-ES) or ask for extra income tax withholding to cover it.</p>';
    h+='<p class="note" style="margin-top:10px"><b>Next step:</b> the <a href="https://lumenledger.gumroad.com/l/tax-document-organizer-2026">Tax Document Organizer 2026</a> ($5, Excel / Google Sheets + printable checklist) lists which W-2s, 1099s and receipts to collect, including your church W-2 and the housing designation, and shows which ones are late.</p>';
    el('out').innerHTML=h;
  }
  document.querySelectorAll('input,select').forEach(function(i){i.addEventListener('input',run);i.addEventListener('change',run)});
  run();
})();
