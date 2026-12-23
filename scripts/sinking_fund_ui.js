/* Lumen & Ledger - sinking fund calculator UI (MIT). Nothing is stored or sent. */
(function () {
  "use strict";
  var S = window.SinkingFund, ROWS = 6;
  var $ = function (id) { return document.getElementById(id); };
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function usd(x) { return "$" + x.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function nice(isoD) { var p = isoD.split("-"); return MONTHS[+p[1] - 1] + " " + (+p[2]) + ", " + p[0]; }
  function build() {
    var tb = $("funds"), h = "";
    for (var i = 0; i < ROWS; i++) {
      h += '<tr><td><input type="text" id="n' + i + '" aria-label="Fund ' + (i + 1) + ' name" autocomplete="off"></td>' +
        '<td><input type="text" inputmode="decimal" id="t' + i + '" aria-label="Fund ' + (i + 1) + ' amount needed" autocomplete="off"></td>' +
        '<td><input type="text" inputmode="decimal" id="s' + i + '" aria-label="Fund ' + (i + 1) + ' already saved" autocomplete="off"></td>' +
        '<td><input type="date" id="d' + i + '" aria-label="Fund ' + (i + 1) + ' needed by" min="2026-12-01" max="2036-12-31"></td></tr>';
    }
    tb.innerHTML = h;
  }
  function read() {
    var f = [];
    for (var i = 0; i < ROWS; i++) f.push({ name: $("n" + i).value, target: $("t" + i).value, saved: $("s" + i).value, due: $("d" + i).value });
    return f;
  }
  function fill(list, freq, first) {
    for (var i = 0; i < ROWS; i++) {
      var r = list[i] || ["", "", "", ""];
      $("n" + i).value = r[0]; $("t" + i).value = r[1]; $("s" + i).value = r[2]; $("d" + i).value = r[3];
    }
    $("freq").value = freq; $("first").value = first;
  }
  function run() {
    var freq = $("freq").value, p = S.plan(read(), freq, $("first").value), out = $("res");
    if (p.error) { out.innerHTML = '<p class="err">' + esc(p.error) + "</p>"; return; }
    var h = "";
    if (p.errors.length) h += '<p class="err">' + p.errors.map(esc).join("<br>") + "</p>";
    if (!p.rows.length) { out.innerHTML = h || '<p class="err">Fill in at least one fund: amount and date.</p>'; return; }
    h += '<p>Put aside <span class="big">' + usd(p.totalPerCheck) + '</span> from every paycheck.</p>';
    h += '<table class="res"><tr><th>Fund</th><th>Still needed</th><th>Needed by</th><th>Paychecks left</th><th>Per paycheck</th></tr>';
    p.rows.forEach(function (r) {
      var per = r.status === "funded" ? '<span class="ok">Funded</span>' :
        r.status === "short" ? '<span class="err">No payday before this date: ' + usd(r.left) + ' needed now</span>' : usd(r.perCheck);
      h += "<tr><td>" + esc(r.name) + '</td><td class="n">' + usd(r.left) + "</td><td>" + nice(r.due) + '</td><td class="n">' + r.paydays + '</td><td class="n">' + per + "</td></tr>";
    });
    h += "</table>";
    if (p.months.length) {
      h += "<h3>What leaves your account each month</h3><p class=\"amt\">Months with an extra paycheck carry a bigger transfer; the bar shows it at a glance.</p><table class=\"res\"><tr><th>Month</th><th>Into sinking funds</th><th></th></tr>";
      p.months.slice(0, 24).forEach(function (m) {
        var w = p.maxMonth ? Math.round(m.amount / p.maxMonth * 100) : 0, k = m.month.split("-");
        h += "<tr><td>" + MONTHS[+k[1] - 1] + " " + k[0] + '</td><td class="n">' + usd(m.amount) + '</td><td style="width:45%"><span class="bar" style="width:' + w + '%"></span></td></tr>';
      });
      h += "</table>";
      if (p.months.length > 24) h += '<p class="amt">Showing the first 24 months.</p>';
    }
    h += '<p class="box">Want this as a sheet you update every month? The free <a href="https://lumenledger.gumroad.com/l/sinking-funds-tracker">Sinking Funds Tracker</a> (Excel / Google Sheets, pay what you want) tracks up to 25 funds with balances and due dates. The <a href="https://lumenledger.gumroad.com/l/money-reset-bundle">2027 Money Reset Bundle</a> ($7) adds the Bill Calendar 2027 with a Dashboard, the Debt Payoff Planner and more.</p>';
    out.innerHTML = h;
  }
  build();
  $("go").addEventListener("click", run);
  $("ex1").addEventListener("click", function () {
    fill([["Car insurance (6 months)", "1,200", "200", "2027-06-30"], ["Holiday gifts", "900", "0", "2027-12-01"], ["Car registration", "180", "0", "2027-04-15"], ["Summer trip", "1,500", "300", "2027-07-01"]], "biweekly", "2027-01-08");
    run();
  });
  $("ex2").addEventListener("click", function () {
    fill([["Property tax (2nd half)", "2,400", "600", "2027-10-31"], ["Vet check-up + vaccines", "350", "0", "2027-05-01"], ["Yearly app subscription", "120", "0", "2027-03-01"]], "semimonthly", "2027-01-15");
    run();
  });
  $("clear").addEventListener("click", function () { fill([], "biweekly", ""); $("res").innerHTML = ""; });
})();
