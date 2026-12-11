/* Hack the Heck — Track 3 Findings · renderer (vanilla, no deps) */
(function () {
  "use strict";
  var D = window.FINDINGS;
  var boxes = D.boxes;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var el = function (t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (m) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[m]; }); };
  var statusClass = { "captured": "captured", "in-progress": "inprogress", "blocked": "blocked", "down": "down" };
  var statusLabel = { "captured": "captured", "in-progress": "lead", "blocked": "blocked", "down": "down" };

  var counts = { captured: 0, "in-progress": 0, blocked: 0, down: 0 };
  boxes.forEach(function (b) { counts[b.status]++; });
  var sev = { critical: 0, high: 0, medium: 0, low: 0 };
  boxes.forEach(function (b) { if (sev[b.severity] != null) sev[b.severity]++; });
  var captured = boxes.filter(function (b) { return b.status === "captured"; });

  /* ---------- hero: stat + spark ---------- */
  $("#heroNum").textContent = boxes.length;
  (function spark() {
    var pts = [3, 4, 4, 6, 5, 7, 8, 7, 9, 10];
    var w = 170, h = 54, max = 10, min = 2;
    var step = w / (pts.length - 1);
    var d = pts.map(function (p, i) {
      var x = i * step, y = h - ((p - min) / (max - min)) * (h - 8) - 4;
      return (i ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1);
    }).join(" ");
    var last = pts[pts.length - 1];
    var lx = w, ly = h - ((last - min) / (max - min)) * (h - 8) - 4;
    $("#spark").innerHTML =
      '<svg viewBox="0 0 ' + w + ' ' + h + '" width="100%" height="54" fill="none">' +
      '<path d="' + d + '" stroke="rgba(233,240,236,.5)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<circle cx="' + lx + '" cy="' + ly + '" r="3.5" fill="#f2591f"/></svg>';
  })();

  /* ---------- hero: radar gauge ---------- */
  (function radar() {
    var W = 560, H = 300, cx = 280, cy = 286, R = 250;
    var pos = [
      [168, .60], [150, .90], [128, .54], [108, .82], [88, .95],
      [72, .50], [56, .80], [36, .60], [20, .88], [8, .64]
    ];
    var statusColor = { captured: "#2fb37f", "in-progress": "#f2591f", blocked: "#d79a2b", down: "#e4533c" };
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Box status radar">';
    // guide arcs
    [0.42, 0.68, 0.96].forEach(function (f) {
      var r = R * f;
      s += '<path d="M' + (cx - r) + ' ' + cy + ' A' + r + ' ' + r + ' 0 0 1 ' + (cx + r) + ' ' + cy + '" fill="none" stroke="rgba(255,255,255,.07)" stroke-width="1"/>';
    });
    // ticks
    for (var a = 0; a <= 180; a += 7.5) {
      var ar = a * Math.PI / 180, r0 = R * 1.0, r1 = R * (a % 30 === 0 ? .95 : .975);
      s += '<line x1="' + (cx + r0 * Math.cos(ar)).toFixed(1) + '" y1="' + (cy - r0 * Math.sin(ar)).toFixed(1) +
        '" x2="' + (cx + r1 * Math.cos(ar)).toFixed(1) + '" y2="' + (cy - r1 * Math.sin(ar)).toFixed(1) +
        '" stroke="rgba(255,255,255,' + (a % 30 === 0 ? .22 : .1) + ')" stroke-width="1"/>';
    }
    // nodes
    boxes.forEach(function (b, i) {
      var p = pos[i] || [90, .6];
      var ar = p[0] * Math.PI / 180, r = R * p[1];
      var x = cx + r * Math.cos(ar), y = cy - r * Math.sin(ar);
      var col = statusColor[b.status];
      var isCap = b.status === "captured";
      s += '<g class="node" data-id="' + b.id + '" tabindex="0" role="button" aria-label="' + b.id + ' ' + b.status + '">' +
        '<circle class="ring" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (isCap ? 13 : 10) + '" fill="none" stroke="' + col + '" stroke-opacity="' + (isCap ? .9 : .5) + '" stroke-width="1.5"/>' +
        '<circle class="hit" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (isCap ? 6 : 4.5) + '" fill="' + col + '"/>' +
        (isCap ? '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="19" fill="none" stroke="' + col + '" stroke-opacity=".25" stroke-width="1"/>' : '') +
        '<text x="' + x.toFixed(1) + '" y="' + (y - (isCap ? 20 : 15)).toFixed(1) + '" text-anchor="middle">' + b.id + '</text>' +
        '</g>';
    });
    // center dial
    var pct = Math.round((captured.length / boxes.length) * 100);
    var dialR = 58, circ = Math.PI * dialR; // semicircle-ish full ring
    var full = 2 * Math.PI * dialR;
    var dash = (pct / 100) * full;
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + dialR + '" fill="#0a100d"/>';
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + dialR + '" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="6"/>';
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + dialR + '" fill="none" stroke="#2fb37f" stroke-width="6" stroke-linecap="round" ' +
      'stroke-dasharray="' + dash.toFixed(1) + ' ' + full.toFixed(1) + '" transform="rotate(-90 ' + cx + ' ' + cy + ')"/>';
    s += '<text x="' + cx + '" y="' + (cy - 4) + '" text-anchor="middle" font-family="var(--mono)" font-size="26" font-weight="800" fill="#eef4f0">' + pct + '%</text>';
    s += '<text x="' + cx + '" y="' + (cy + 15) + '" text-anchor="middle" font-family="var(--mono)" font-size="9" letter-spacing="1" fill="rgba(233,240,236,.6)">FLAGS CAPTURED</text>';
    s += '</svg>';
    $("#radar").innerHTML = s;
    $("#radar").querySelectorAll(".node").forEach(function (n) {
      n.addEventListener("click", function () { openDrawer(n.getAttribute("data-id")); });
      n.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openDrawer(n.getAttribute("data-id")); } });
    });
  })();

  /* ---------- hero: live feed ---------- */
  (function feed() {
    var items = [
      { id: "c05", title: "NoSQL bypass → admin token", tag: "c05 · injection", hot: true, icon: "NQL" },
      { id: "c02", title: "Flag captured — admin JWT", tag: "c02 · access", icon: "MA" },
      { id: "c08", title: "SSRF candidate /api/proxy", tag: "c08 · lead", icon: "SSRF" },
      { id: "c01", title: "JWT hardened — 253 secrets rejected", tag: "c01 · blocked", icon: "JWT" },
      { id: "c09", title: "TLS down — infra reported", tag: "c09/c10 · down", icon: "TLS" }
    ];
    var wrap = $("#feed");
    items.forEach(function (it) {
      var c = el("button", "fcard" + (it.hot ? " hot" : ""));
      c.innerHTML = '<span class="ficon">' + it.icon + '</span>' +
        '<span class="ftxt"><span class="ftitle">' + esc(it.title) + '</span><br><span class="ftag">' + esc(it.tag) + '</span></span>';
      c.addEventListener("click", function () { openDrawer(it.id); });
      wrap.appendChild(c);
    });
  })();

  /* ---------- card: flags ---------- */
  (function flagsCard() {
    var wrap = $("#flagsCard");
    if (!captured.length) { wrap.innerHTML = '<p class="subtle">No flags captured yet.</p>'; return; }
    captured.forEach(function (b) {
      var p = el("button", "flagpill");
      p.innerHTML = '<span class="fp-box">' + b.id + ' · ' + esc(b.vulnClass) + '</span><span class="fp-flag">' + esc(b.flag) + '</span>';
      p.addEventListener("click", function () { openDrawer(b.id); });
      wrap.appendChild(p);
    });
  })();

  /* ---------- card: severity bars ---------- */
  (function sevCard() {
    var order = [["critical", "Critical", "#e4533c"], ["high", "High", "#d79a2b"], ["medium", "Medium", "#f2591f"], ["low", "Low", "#9aa1ab"]];
    var maxv = Math.max.apply(null, order.map(function (o) { return sev[o[0]]; })) || 1;
    var wrap = $("#sevCard");
    order.forEach(function (o) {
      var v = sev[o[0]], w = Math.round((v / maxv) * 100);
      var row = el("div", "sevrow");
      row.innerHTML = '<span class="k">' + o[1] + '</span>' +
        '<span class="bar"><svg viewBox="0 0 100 8" width="100%" height="8" preserveAspectRatio="none">' +
        '<rect x="0" y="2" width="100" height="4" rx="2" fill="rgba(20,24,29,.07)"/>' +
        '<rect x="0" y="2" width="' + Math.max(v ? 4 : 0, w) + '" height="4" rx="2" fill="' + o[2] + '"/></svg></span>' +
        '<span class="v">' + v + '</span>';
      wrap.appendChild(row);
    });
  })();

  /* ---------- card: exploit chains ---------- */
  (function chainCard() {
    var chains = [
      { t: "Mass-assignment → admin JWT (c02)", st: "ok" },
      { t: "NoSQL auth bypass → assets (c05)", st: "ok" },
      { t: "SSRF via /api/proxy (c08)", st: "pend" },
      { t: "NoSQL operand on login (c03/c07)", st: "pend" },
      { t: "JWT forge / secret crack (c01/c04)", st: "block" }
    ];
    var wrap = $("#chainCard");
    chains.forEach(function (c) {
      var row = el("div", "chain");
      var mark = c.st === "ok" ? "✓" : c.st === "pend" ? "…" : "✕";
      row.innerHTML = '<span class="st ' + c.st + '">' + mark + '</span><span>' + esc(c.t) + '</span>';
      wrap.appendChild(row);
    });
  })();

  /* ---------- card: targets ---------- */
  (function targetsCard() {
    var wrap = $("#targetCard");
    boxes.forEach(function (b) {
      var row = el("div", "target");
      row.setAttribute("tabindex", "0");
      row.innerHTML = '<span class="sdot ' + statusClass[b.status] + '"></span>' +
        '<span class="tname">' + b.id + '</span><span class="trole">' + esc(b.role) + '</span>';
      row.addEventListener("click", function () { openDrawer(b.id); });
      row.addEventListener("keydown", function (e) { if (e.key === "Enter") openDrawer(b.id); });
      wrap.appendChild(row);
    });
  })();

  /* ---------- counts summary in title ---------- */
  $("#capCount").textContent = captured.length;

  /* ---------- board (full grid) ---------- */
  (function board() {
    var wrap = $("#boardGrid");
    boxes.forEach(function (b) {
      var t = el("div", "btile");
      t.setAttribute("tabindex", "0");
      t.setAttribute("data-id", b.id);
      t.innerHTML =
        '<div class="bt-top"><span class="bt-id">' + b.id + '</span>' +
        '<span class="st-chip ' + statusClass[b.status] + '">' + statusLabel[b.status] + '</span></div>' +
        '<div class="bt-role">' + esc(b.role) + '</div>' +
        '<div class="bt-sum">' + esc(b.summary) + '</div>' +
        '<div class="bt-foot"><span class="bt-class">' + esc(b.vulnClass) + '</span></div>';
      t.addEventListener("click", function () { openDrawer(b.id); });
      t.addEventListener("keydown", function (e) { if (e.key === "Enter") openDrawer(b.id); });
      wrap.appendChild(t);
    });
  })();

  /* ---------- timeline ---------- */
  (function timeline() {
    var wrap = $("#timeline");
    D.timeline.forEach(function (t) {
      var n = el("div", "tnode " + (t.tone === "good" ? "good" : t.tone === "bad" ? "bad" : t.tone === "accent" ? "accent" : ""));
      n.innerHTML = '<span class="tbead"></span><div class="tlabel">' + esc(t.label) + '</div><div class="tdetail">' + esc(t.detail) + '</div>';
      wrap.appendChild(n);
    });
  })();

  /* ---------- drawer ---------- */
  var scrim = $("#scrim"), drawer = $("#drawer"), lastFocus = null;
  function openDrawer(id) {
    var b = boxes.filter(function (x) { return x.id === id; })[0];
    if (!b) return;
    lastFocus = document.activeElement;
    var h = '';
    h += '<div class="did">' + b.id + '</div>';
    h += '<div class="dtitle">' + esc(b.role) + '</div>';
    h += '<div class="dmeta">' +
      '<span class="badge sev-' + b.severity + '">' + b.severity + '</span>' +
      '<span class="badge cls">' + esc(b.vulnClass) + '</span>' +
      '<span class="badge cls">' + statusLabel[b.status] + '</span></div>';
    $("#dhead").innerHTML = h;
    var body = '';
    if (b.flag) body += '<div class="dflag"><span class="k">FLAG</span>' + esc(b.flag) + '</div>';
    body += '<p class="dsum">' + esc(b.summary) + '</p>';
    body += '<h4>Reproduction</h4><ol>' + b.steps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join("") + '</ol>';
    if (b.endpoints && b.endpoints.length) {
      body += '<h4>Endpoints</h4><div class="eps">' + b.endpoints.map(function (e) { return '<span class="ep">' + esc(e) + '</span>'; }).join("") + '</div>';
    }
    $("#dbody").innerHTML = body;
    scrim.classList.add("open"); drawer.classList.add("open");
    drawer.setAttribute("aria-hidden", "false");
    $("#dclose").focus();
    document.body.style.overflow = "hidden";
  }
  function closeDrawer() {
    scrim.classList.remove("open"); drawer.classList.remove("open");
    drawer.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  }
  $("#dclose").addEventListener("click", closeDrawer);
  scrim.addEventListener("click", closeDrawer);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeDrawer(); });

  /* ---------- nav scroll-spy ---------- */
  var nav = document.querySelectorAll(".nav button");
  nav.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var tgt = $("#" + btn.getAttribute("data-sec"));
      if (tgt) tgt.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
})();
