/* UI for the 2026 educator expense calculator. Lumen & Ledger, CC BY 4.0. No tracking. */
(function(){
  var E=window.EducatorExpense;function el(id){return document.getElementById(id)}
  function usd(x){return '$'+x.toLocaleString('en-US',{minimumFractionDigits:0,maximumFractionDigits:2})}
  var WHY={role:'the job is not one of the listed roles',level:'college, homeschool and other settings are not covered',hours:'fewer than 900 hours in the school year'};
  var ps=[].slice.call(document.querySelectorAll('fieldset.p'));
  function read(f){var q=function(c){return f.querySelector('.'+c)};
    return {role:q('role').checked,level:q('level').value,hours:q('hours').value,expenses:q('exp').value,peNonathletic:q('pe').value,reimbursed:q('reimb').value,savingsUsed:q('sav').value}}
  function run(){
    var st=el('status').value,mfj=st==='mfj';el('both').hidden=!mfj;
    var two=mfj&&el('two').checked;el('sp2').hidden=!two;
    var r=E.calc(ps.map(read),two),names=['You','Your spouse'];
    if(r.people.every(function(p){return p.gross===0})){el('out').textContent='Enter what you paid for classroom supplies in 2026.';return}
    var h='<table><thead><tr><th></th><th class="num">Net expenses</th><th class="num">Schedule 1</th><th class="num">Schedule A</th></tr></thead><tbody>';
    r.people.forEach(function(p,i){
      if(!p.eligible){h+='<tr><td>'+names[i]+'</td><td colspan="3" class="bad">Not an eligible educator: '+p.why.map(function(w){return WHY[w]}).join('; ')+'.</td></tr>';return}
      h+='<tr><td>'+names[i]+'</td><td class="num">'+usd(p.net)+'</td><td class="num"><b>'+usd(p.schedule1)+'</b></td><td class="num">'+usd(p.scheduleA)+'</td></tr>'});
    h+='</tbody></table>';
    if(r.maxSchedule1){
      h+='<p>Schedule 1 educator expenses: <b>'+usd(r.schedule1)+'</b>'+(r.people.length>1?' (each spouse is capped at '+usd(E.LIMIT)+' of their own expenses)':'')+'. This lowers your income whether or not you itemize.</p>';
      if(r.scheduleA>0){var it=E.itemize(st,el('other').value,r.scheduleA);
        h+=it.itemizes?'<p class="good">With '+usd(it.itemizedWith)+' of itemized deductions you are above the '+usd(it.standard)+' standard deduction: the Schedule A part adds <b>'+usd(it.extraDeduction)+'</b> of deductions.</p>'
          :'<p>Your itemized deductions would be '+usd(it.itemizedWith)+', below the '+usd(it.standard)+' standard deduction: take the standard deduction, and the '+usd(r.scheduleA)+' on Schedule A adds nothing.</p>'}
    }
    h+='<p class="note" style="margin-top:10px"><b>Next step:</b> the <a href="https://lumenledger.gumroad.com/l/tax-document-organizer-2026">Tax Document Organizer 2026</a> ($5, Excel / Google Sheets + printable checklist) lists which W-2s, 1099s and receipts to collect and shows which ones are late.</p>';
    el('out').innerHTML=h;
  }
  document.querySelectorAll('input,select').forEach(function(i){i.addEventListener('input',run);i.addEventListener('change',run)});
  run();
})();
