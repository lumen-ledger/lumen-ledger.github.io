/* UI for the 2026 mortgage insurance deduction calculator. Lumen & Ledger, CC BY 4.0. No tracking. */
(function(){
  var M=window.MIP2026;function el(id){return document.getElementById(id)}
  function usd(x){return '$'+x.toLocaleString('en-US',{minimumFractionDigits:0,maximumFractionDigits:2})}
  function run(){
    var kind=el('kind').value,va=kind==='va'||kind==='rhs';
    el('spreadRow').hidden=va;el('vaRow').hidden=!va;
    el('upLabel').firstChild.nodeValue=va?(kind==='va'?'VA funding fee paid or financed ($)':'USDA guarantee fee paid or financed ($)'):'Upfront or prepaid premium paid in 2026 ($)';
    var r=M.calc({status:el('status').value,agi:el('agi').value,kind:kind,reg:el('reg').value,up:el('up').value,month:el('month').value,term:el('term').value,issued2026:el('i26').checked,other:el('other').value,qualified:el('q').checked});
    if(!r.qualified){el('out').innerHTML='<p class="bad">Only mortgage insurance on a contract issued after 2006, on a loan to buy, build or substantially improve your first or second home and secured by it, goes on line 8d.</p>';return}
    var u=r.upfront;
    if(!String(el('agi').value).replace(/[$,\s]/g,'')){el('out').textContent='Enter your 2026 AGI (Form 1040 line 11b): the income limit depends on it.';return}
    if(!r.premiums&&u.rule!=='notissued'){el('out').textContent='Enter the mortgage insurance you paid in 2026 (box 5 of Form 1098).';return}
    var h='<table><tbody>';
    if(u.rule==='spread')h+='<tr><td>Upfront premium for 2026 ('+u.months+' of '+u.period+' months)</td><td class="num">'+usd(u.amount)+'</td></tr>';
    if(u.rule==='full')h+='<tr><td>'+(kind==='va'?'VA funding fee':'USDA guarantee fee')+' (contract issued in 2026: in full)</td><td class="num">'+usd(u.amount)+'</td></tr>';
    if(u.rule==='notissued')h+='<tr><td>Fee from a contract issued before 2026</td><td class="num">$0</td></tr>';
    h+='<tr><td>Premiums for 2026</td><td class="num">'+usd(r.premiums)+'</td></tr>';
    h+='<tr><td>Removed by the AGI limit</td><td class="num">'+Math.round(r.reduced*100)+'%</td></tr>';
    h+='<tr><td><b>Schedule A line 8d</b></td><td class="num"><b>'+usd(r.deduction)+'</b></td></tr></tbody></table>';
    if(u.rule==='spread'&&u.next2027)h+='<p>Left for 2027 under the same rule: '+usd(u.next2027)+' (deductible only if the AGI limit allows it then; nothing is left if you pay off the loan early).</p>';
    if(u.rule==='notissued')h+='<p>The 84-month spreading rule does not apply to VA or USDA fees, so a fee on a contract issued before 2026 gives no 2026 deduction.</p>';
    if(r.factor===0)h+='<p class="bad">Your AGI is over the limit: no deduction for 2026.</p>';
    else if(r.itemizes)h+='<p class="good">Itemized deductions of '+usd(r.itemizedWith)+' beat the '+usd(r.standard)+' standard deduction: the premiums add <b>'+usd(r.extra)+'</b> of deductions.</p>';
    else h+='<p>Itemized deductions would be '+usd(r.itemizedWith)+', below the '+usd(r.standard)+' standard deduction: take the standard deduction, and the premiums add nothing.</p>';
    h+='<p class="note" style="margin-top:10px"><b>Next step:</b> the <a href="https://lumenledger.gumroad.com/l/tax-document-organizer-2026">Tax Document Organizer 2026</a> ($5, Excel / Google Sheets + printable checklist) lists which W-2s, 1099s and 1098s to collect and shows which ones are late.</p>';
    el('out').innerHTML=h;
  }
  document.querySelectorAll('input,select').forEach(function(i){i.addEventListener('input',run);i.addEventListener('change',run)});
  run();
})();
