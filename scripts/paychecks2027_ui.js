/* Lumen & Ledger - 2027 paycheck counter UI (MIT). Nothing is stored or sent. */
(function () {
  "use strict";
  var P = window.Paychecks2027;
  P.setHolidays([["2026-11-26", "Thanksgiving Day"], ["2026-12-25", "Christmas Day"], ["2027-01-01", "New Year's Day"], ["2027-01-18", "Martin Luther King Jr. Day"], ["2027-02-15", "Washington's Birthday"], ["2027-05-31", "Memorial Day"], ["2027-07-05", "Independence Day (observed)"], ["2027-09-06", "Labor Day"], ["2027-10-11", "Columbus Day"], ["2027-11-11", "Veterans Day"], ["2027-11-25", "Thanksgiving Day"], ["2028-01-17", "Martin Luther King Jr. Day"]]);
  var MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  var WD = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  var LIMIT401K = 25500;
  function $(id) { return document.getElementById(id); }
  function money(x) { return "$" + x.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function num(v) { var x = parseFloat(String(v || "").replace(/[$,\s]/g, "")); return isFinite(x) && x > 0 ? x : 0; }
  function nice(isoD) { var t = P.parse(isoD), d = new Date(t); return WD[d.getUTCDay()] + " " + MON[d.getUTCMonth()].slice(0, 3) + " " + d.getUTCDate() + ", " + d.getUTCFullYear(); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function sync() { var f = $("freq").value; $("anchorRow").style.display = (f === "weekly" || f === "biweekly") ? "" : "none"; }
  function run() {
    var f = $("freq").value, a = $("anchor").value, rule = $("rule").value, out = $("res");
    if ((f === "weekly" || f === "biweekly") && P.parse(a) === null) { out.innerHTML = '<p class="err">Enter one of your regular paydays (any date in late 2026 or 2027).</p>'; return; }
    var r = P.count2027(f, a, rule);
    if (!r) { out.innerHTML = '<p class="err">Check the inputs.</p>'; return; }
    var h = '<p><span class="big">' + r.count + ' paychecks in 2027</span></p>';
    var word = f === "weekly" ? "5-paycheck" : "3-paycheck";
    if (f === "weekly" || f === "biweekly") {
      h += r.extraMonths.length ? '<p><b>' + word + ' months:</b> ' + r.extraMonths.map(function (m) { return MON[m]; }).join(", ") + '.</p>' : '<p>No ' + word + ' months.</p>';
    }
    r.spill.forEach(function (s) {
      var into2027 = s.paid.slice(0, 4) === "2027";
      h += '<p class="note">The payday scheduled for ' + nice(s.scheduled) + (s.holiday ? ' (' + esc(s.holiday) + ')' : ' (weekend)') + ' is paid on ' + nice(s.paid) + ', so it counts in ' + (into2027 ? '2027' : s.paid.slice(0, 4)) + '. ' + (s.scheduled === "2027-01-01" ? 'If your employer pays it on January 1 or the next business day instead, choose that option above: 2027 then has ' + P.count2027(f, a, "next").count + '.' : '') + '</p>';
    });
    var sal = num($("salary").value);
    if (sal) {
      var std = { weekly: 52, biweekly: 26, semimonthly: 24, monthly: 12 }[f];
      h += '<p><b>Per check on ' + money(sal) + ' a year:</b> ' + money(P.perCheck(sal, r.count)) + ' if the salary is spread over ' + r.count + ' checks';
      if (r.count !== std) h += ', or ' + money(P.perCheck(sal, std)) + ' if it is divided by ' + std + ' (then the extra check is extra pay)';
      h += '. Ask payroll which method they use.</p>';
    }
    if ($("k401").checked) {
      h += '<p><b>401(k):</b> to reach the 2027 limit of $25,500 evenly, defer ' + money(Math.ceil(LIMIT401K / r.count * 100) / 100) + ' per check over ' + r.count + ' checks' + (r.count !== 26 && (f === "biweekly") ? ' (not ' + money(Math.ceil(LIMIT401K / 26 * 100) / 100) + ', which is the figure for 26).' : '.') + ' A percentage deferral adjusts on its own; a fixed dollar amount does not.</p>';
    }
    h += '<details open><summary>All 2027 pay dates</summary><div class="scroll"><table class="res"><tr><th>Month</th><th>Checks</th><th>Pay dates</th></tr>';
    for (var m = 0; m < 12; m++) {
      var ds = r.dates.filter(function (d) { return +d.paid.slice(5, 7) === m + 1; });
      h += '<tr' + (r.extraMonths.indexOf(m) >= 0 ? ' class="new"' : '') + '><td>' + MON[m] + '</td><td class="n">' + ds.length + '</td><td>' + ds.map(function (d) { return nice(d.paid) + (d.moved ? ' <span class="amt">(moved from ' + d.scheduled.slice(5) + ')</span>' : ''); }).join("<br>") + '</td></tr>';
    }
    h += '</table></div></details>';
    h += '<p class="note" style="margin-top:10px"><b>Next step:</b> the free <a href="https://lumenledger.gumroad.com/l/bill-calendar-2027">Bill Calendar 2027</a> (pay what you want; Excel / Google Sheets) has a Paychecks tab: type your pay dates and it shows which check covers which bill.' + ($("k401").checked ? ' The <a href="https://lumenledger.gumroad.com/l/paycheck-contribution-planner-2027">2027 Paycheck Contribution Planner</a> ($7) spreads the 2027 401(k), IRA and HSA limits over 26 or 27 checks.' : '') + '</p>';
    out.innerHTML = h;
  }
  function ex(f, a, rule) { $("freq").value = f; $("anchor").value = a; $("rule").value = rule; sync(); run(); }
  $("freq").addEventListener("change", function () { sync(); run(); });
  ["anchor", "rule", "salary", "k401"].forEach(function (id) { $(id).addEventListener("change", run); $(id).addEventListener("input", run); });
  $("go").addEventListener("click", run);
  $("ex1").addEventListener("click", function () { ex("biweekly", "2027-01-01", "next"); });
  $("ex2").addEventListener("click", function () { ex("biweekly", "2027-01-01", "prev"); });
  $("ex3").addEventListener("click", function () { ex("biweekly", "2027-01-08", "prev"); });
  sync();
})();
