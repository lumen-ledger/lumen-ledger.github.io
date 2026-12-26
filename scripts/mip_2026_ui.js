/* UI for the 2026 mortgage insurance premium deduction calculator. Lumen & Ledger, CC BY 4.0. No tracking. */
(function(){
  var M=window.MIP2026;function el(id){return document.getElementById(id)}
  function usd(x){return '$'+x.toLocaleString('en-US',{minimumFractionDigits:0,maximumFractionDigits:2})}
  var NAME={pmi:'private mortgage insurance',fha:'FHA mortgage insurance',va:'VA funding fee',rhs:'USDA / RHS guarantee fee'};
  function run(){
    var kind=el('kind').value,st=el('status').value,va=kind==='va'||kind==='rhs';
    el('vaRow').hidden=!va;el('spreadRow').hidden=va;
    el('upLabel').firstChild.nodeValue=va?'Upfront funding / guarantee fee paid in 2026 ($)':'Upfront or prepaid premium paid in 2026 ($)';
    var r=M.calc({status:st,agi:el('agi').value,kind:kind,qualifies:el('q').checked,regular:el('reg').value,upfront:el('up').value,
      month:el('month').value,termMonths:(M.num(el('term').value)||30)*12,issued2026:el('i26').checked});
    if(!r.regular&&!r.upfront){el('out').textContent='Enter the mortgage insurance you paid in 2026 (box 5 of Form 1098, or your closing disclosure for an upfront premium).';return}
    if(!M.num(el('agi').value)){el('out').textContent='Enter your 2026 AGI (Form 1040 line 11b): the deduction depends on it.';return}
    if(!r.qualifies){el('out').innerHTML='<p class="bad">Not deductible as entered: the insurance has to be on a contract issued after 2006, for a loan used to buy, build or substantially improve a first or second home that secures it.</p>';return}
    var h='<table><tbody>';
    if(r.regular)h+='<tr><td>Premiums for 2026 periods</td><td class="num">'+usd(r.regular)+'</td></tr>';
    if(r.upfront){
      if(r.upfrontNote==='spread')h+='<tr><td>Upfront premium '+usd(r.upfront)+' spread over '+r.allocationMonths+' months: '+r.monthsIn2026+' month'+(r.monthsIn2026>1?'s':'')+' in 2026</td><td class="num">'+usd(r.upfront2026)+'</td></tr>';
      else if(r.upfrontNote==='full')h+='<tr><td>'+NAME[kind]+', contract issued in 2026: deductible in full</td><td class="num">'+usd(r.upfront2026)+'</td></tr>';
      else h+='<tr><td>'+NAME[kind]+' on a contract issued before 2026: not counted (ask the issuer what, if anything, is deductible for 2026)</td><td class="num">$0</td></tr>';
    }
    h+='<tr><td>Worksheet line 1</td><td class="num">'+usd(r.line1)+'</td></tr>';
    if(r.limited)h+='<tr><td>AGI over '+usd(r.floor)+': reduction '+Math.round(r.fraction*100)+'% (worksheet line 4 = '+usd(r.line4)+')</td><td class="num">-'+usd(r.line1-r.deduction)+'</td></tr>';
    h+='<tr><th>Schedule A line 8d</th><th class="num">'+usd(r.deduction)+'</th></tr></tbody></table>';
    if(r.limited&&r.deduction===0)h+='<p class="bad">With AGI over '+usd(st==='mfs'?54500:109000)+' the deduction is zero for 2026.</p>';
    if(r.deduction>0){var it=M.itemize(st,el('other').value,r.deduction);
      h+=it.itemizes?'<p class="good">With '+usd(it.itemizedWith)+' of itemized deductions you are above the '+usd(it.standard)+' standard deduction: the mortgage insurance adds <b>'+usd(it.extraDeduction)+'</b> of deductions.</p>'
        :'<p>Your itemized deductions would be '+usd(it.itemizedWith)+', below the '+usd(it.standard)+' standard deduction: the standard deduction is larger, so the '+usd(r.deduction)+' adds nothing this year.</p>'}
    if(r.carryForward>0)h+='<p>Still to deduct in later years: '+usd(r.carryForward)+' ('+usd(r.next2027)+' in 2027 before the AGI limit). Nothing is left if the loan is paid off or refinanced early.</p>';
    h+='<p class="note" style="margin-top:10px"><b>Next step:</b> the <a href="https://lumenledger.gumroad.com/l/tax-document-organizer-2026">Tax Document Organizer 2026</a> ($5, Excel / Google Sheets + printable checklist) lists which W-2s, 1099s, 1098s and receipts to collect and shows which ones are late.</p>';
    el('out').innerHTML=h;
  }
  document.querySelectorAll('input,select').forEach(function(i){i.addEventListener('input',run);i.addEventListener('change',run)});
  run();
})();
