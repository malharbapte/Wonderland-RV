/* Find your Caravan (desktop). Who is coming, where they will travel, size, bed, layout, then the ideal model is revealed, then the quote form.
   Data comes from build-data.js (the live configurator, read 2026-10-12): which beds and layouts exist for a type and size, and each layout's starting price per model.
   The model is NOT asked for: it is matched at the end from the travel answer (and couples/family), among the models that actually offer the chosen layout. */
(function () {
  if (window.innerWidth < 901) return;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var money = function (n) { return "$" + Math.round(n).toLocaleString("en-AU"); };
  var PLANS = window.WL_PLANS, INFO = window.WL_BED_INFO, ORDER = window.WL_BED_ORDER;

  /* ------------------------------------------------------------------ content */
  var WHO = {
    couples: { h: "Couples", d: "Two of us, our own pace.", img: "assets/img/home/dream-couples-desk.jpg", pos: "50% 60%" },
    family:  { h: "Family",  d: "The whole crew, bunks and all.", img: "assets/img/home/dream-family-svt-desk.jpg", pos: "55% 50%" }
  };
  var TERR = {
    easy:   { h: "Easy going",       d: "Sealed roads, caravan parks and the odd gravel stretch.", img: "assets/img/home/dream-awning.jpg", pos: "50% 55%",
              score: { amaroo: 3, solara: 2, hornet: 1, xtr: 0 }, why: "Comfortable on sealed roads and well-made dirt, with off-road strength in reserve." },
    mixed:  { h: "Dirt roads and parks", d: "Gravel, corrugations, national parks and bush camps.", img: "assets/img/home/cta-band-amaroo15-desk.jpg", pos: "38% 62%",
              score: { hornet: 3, solara: 2, amaroo: 2, xtr: 1 }, why: "Rugged enough for gravel, corrugations and bush camps, week after week." },
    rugged: { h: "Remote and rugged", d: "Outback tracks, river crossings and weeks off grid.", img: "assets/img/home/dream-family-xtr-desk.jpg", pos: "50% 60%",
              score: { xtr: 3, hornet: 2, solara: 1, amaroo: 0 }, why: "Built for remote tracks and long stretches away from anything." }
  };
  var SIZES = { compact: { h: "Compact", r: "17′09″ – 20′", len: "62%" }, mid: { h: "Mid-size", r: "20′06″ – 22′", len: "80%" }, spacious: { h: "Spacious", r: "22′06″ – 24′", len: "98%" } };
  var MODELS = {
    amaroo: { nm: "Amaroo", tag: "Classic off-road",     fe: { solar: "600W",  batt: "300Ah", inv: "2000W", water: "200L" } },
    hornet: { nm: "Hornet", tag: "Rugged off-road",      fe: { solar: "800W",  batt: "400Ah", inv: "2600W", water: "200L" } },
    solara: { nm: "Solara", tag: "Composite off-road",   fe: { solar: "1000W", batt: "400Ah", inv: "3000VA", water: "200L" } },
    xtr:    { nm: "XTR",    tag: "Extreme off-road",     fe: { solar: "1000W", batt: "900Ah", inv: "5000VA", water: "200L" } }
  };
  var PREF = ["amaroo", "hornet", "solara", "xtr"];
  var ICON = {
    solar: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/></svg>',
    batt: '<svg viewBox="0 0 24 24"><rect x="3" y="7" width="16" height="10" rx="2.2"/><path d="M21.5 10.5v3M7 10.5v3M10.5 10.5v3M14 10.5v3"/></svg>',
    inv: '<svg viewBox="0 0 24 24"><path d="M13 2.5L5 13.5h6l-1 8 8-11h-6z"/></svg>',
    water: '<svg viewBox="0 0 24 24"><path d="M12 3c3 4 6 7 6 11a6 6 0 0 1-12 0c0-4 3-7 6-11z"/></svg>'
  };
  var ARROW = '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>', CHECK = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  var STATES = ["New South Wales / ACT", "Northern Territory", "Queensland", "South Australia", "Victoria", "Western Australia", "Tasmania", "New Zealand"];
  var STEPS = [
    { id: "who", label: "Who" }, { id: "travel", label: "Travel" }, { id: "size", label: "Size" }, { id: "bed", label: "Bed" },
    { id: "layout", label: "Layout" }, { id: "match", label: "Your match" }, { id: "quote", label: "Quote" }
  ];

  /* ------------------------------------------------------------------ data helpers */
  var plansFor = function (type, size) { return PLANS[type + "|" + size] || {}; };
  function lenOf(code) { var m = String(code).match(/^(\d\d)(\d\d)/); return m ? (m[2] === "00" ? m[1] + "′" : m[1] + "′" + m[2] + "″") : ""; }
  function bedsFor(type, size) {
    var pl = plansFor(type, size), n = {};
    Object.keys(pl).forEach(function (c) { n[pl[c].bed] = (n[pl[c].bed] || 0) + 1; });
    return ORDER.filter(function (k) { return n[k]; }).map(function (k) { return { key: k, info: INFO[k], n: n[k] }; });
  }
  function planList(type, size, bed) {
    var pl = plansFor(type, size);
    return Object.keys(pl).filter(function (c) { return pl[c].bed === bed; }).map(function (c) { var o = { code: c }; for (var k in pl[c]) o[k] = pl[c][k]; return o; })
      .sort(function (a, b) { return a.code.localeCompare(b.code, undefined, { numeric: true }); });
  }
  function fromPrice(type, size) {
    var pl = plansFor(type, size), lo = Infinity;
    Object.keys(pl).forEach(function (c) { for (var m in pl[c].p) lo = Math.min(lo, pl[c].p[m]); });
    return lo === Infinity ? null : lo;
  }
  var planOf = function () { return S.plan ? plansFor(S.who, S.size)[S.plan] : null; };

  /* the ideal model: the models that offer this layout, ranked by the travel answer (couples lean to Solara on a tie) */
  function ranked() {
    var plan = planOf(); if (!plan) return [];
    var sc = TERR[S.terr].score;
    return Object.keys(plan.p).map(function (k) { return { k: k, s: (sc[k] || 0) + (S.who === "couples" && k === "solara" ? 1 : 0) }; })
      .sort(function (a, b) { return b.s - a.s || PREF.indexOf(a.k) - PREF.indexOf(b.k); });
  }

  /* ------------------------------------------------------------------ state */
  var KEY = "wl-find", S = {};
  try { S = JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch (e) { S = {}; }
  var save = function () { try { sessionStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  var ids = STEPS.map(function (s) { return s.id; });
  function reach() {   /* the furthest step the answers so far allow */
    if (!S.who) return 0; if (!S.terr) return 1; if (!S.size) return 2; if (!S.bed) return 3; if (!S.plan) return 4; return 6;
  }
  var cur = 0, busy = null;

  /* ------------------------------------------------------------------ views */
  function photoCard(k, o, on) {
    return '<button class="opt' + (on ? " on" : "") + '" type="button" data-k="' + k + '"><span class="ph"><img src="' + o.img + '" alt="" style="object-position:' + o.pos + '"></span>' +
      '<span class="cap"><span><h3>' + o.h + '</h3><p>' + o.d + '</p></span><span class="go">' + ARROW + '</span></span></button>';
  }
  function head(n, title, sub) {
    var chips = [];
    if (n >= 1 && S.who) chips.push(["who", "Travelling as", WHO[S.who].h]);
    if (n >= 2 && S.terr) chips.push(["travel", "Roads", TERR[S.terr].h]);
    if (n >= 3 && S.size) chips.push(["size", "Size", SIZES[S.size].h]);
    if (n >= 4 && S.bed) chips.push(["bed", "Bed", INFO[S.bed].name + " " + INFO[S.bed].len.replace("′", "′")]);
    if (n >= 5 && S.plan) chips.push(["layout", "Layout", lenOf(S.plan)]);
    return '<p class="eyebrow">Step ' + (n + 1) + ' of ' + STEPS.length + '</p><h1>' + title + '</h1>' + (sub ? '<p class="sub">' + sub + '</p>' : "") +
      '<div class="chips">' + chips.map(function (c) { return '<button class="chip" type="button" data-go="' + c[0] + '">' + c[1] + ': <b>' + esc(c[2]) + '</b></button>'; }).join("") + '</div>';
  }
  var V = {
    who: function () {
      return head(0, "Who’s coming along?", "Tell us who you’ll be travelling with and we’ll narrow the range to what suits you.") +
        '<div class="grid g2 tall" id="opts">' + Object.keys(WHO).map(function (k) { return photoCard(k, WHO[k], S.who === k); }).join("") + "</div>";
    },
    travel: function () {
      return head(1, "Where will you take it?", "Pick the one that sounds most like your trips. It tells us how tough your caravan needs to be.") +
        '<div class="grid g3 tall" id="opts">' + Object.keys(TERR).map(function (k) { return photoCard(k, TERR[k], S.terr === k); }).join("") + "</div>";
    },
    size: function () {
      return head(2, "Choose your size", "Pick the length that feels right. You can come back and change it.") +
        '<div class="grid g3 tall" id="opts">' + Object.keys(SIZES).map(function (k) {
          var z = SIZES[k], p = fromPrice(S.who, k);
          return '<button class="opt size' + (S.size === k ? " on" : "") + '" type="button" data-k="' + k + '"><span class="stage" style="--len:' + z.len + '"><img src="assets/img/build/model-amaroo.webp" alt=""></span>' +
            '<span class="cap"><span><h3>' + z.h + '</h3><p>' + z.r + '</p>' + (p ? '<p class="from">From <b>' + money(p) + '</b></p>' : "") + '</span><span class="go">' + ARROW + '</span></span></button>';
        }).join("") + "</div>";
    },
    bed: function () {
      var beds = bedsFor(S.who, S.size), out = "", grp = "";
      beds.forEach(function (b) {
        if (b.info.group !== grp) { grp = b.info.group; out += '<div class="grp" style="grid-column:1/-1">' + grp + '</div>'; }
        out += '<button class="opt bed' + (S.bed === b.key ? " on" : "") + '" type="button" data-k="' + b.key + '"><span class="ph"><img src="assets/img/build/bed-' + b.key + '.webp" alt=""></span>' +
          '<span class="cap"><h3>' + esc(b.info.name) + '</h3><span class="len">' + b.info.len + '</span><p>' + esc(b.info.detail) + '</p></span></button>';
      });
      return head(3, "Choose your bed setup", "Every bed here is offered in your size. Layouts come next.") + '<div class="grid g3" id="opts" style="margin-top:0">' + out + "</div>";
    },
    layout: function () {
      var list = planList(S.who, S.size, S.bed), bunks = {};
      list.forEach(function (p) { if (p.bunks) bunks[p.bunks] = 1; });
      var keys = Object.keys(bunks).sort(), f = S.bunks && bunks[S.bunks] ? S.bunks : "all";
      var filt = keys.length > 1 ? '<div class="filt"><span>Bunks:</span><button class="pill' + (f === "all" ? " on" : "") + '" type="button" data-f="all">All</button>' +
        keys.map(function (b) { return '<button class="pill' + (String(f) === b ? " on" : "") + '" type="button" data-f="' + b + '">' + b + '</button>'; }).join("") + '</div>' : "";
      var shown = list.filter(function (p) { return f === "all" || String(p.bunks) === String(f); });
      return head(4, "Choose your layout", "Tap the floorplan you like best. Your ideal model is revealed next.") + filt +
        '<div class="grid g3" id="opts">' + shown.map(function (p) {
          return '<button class="opt plan' + (S.plan === p.code ? " on" : "") + '" type="button" data-k="' + esc(p.code) + '"><span class="tick">' + CHECK + '</span>' +
            '<span class="pic"><img src="assets/img/build/plans/' + p.code + '.webp" alt="Floorplan ' + esc(p.code) + '"></span>' +
            '<span class="cap"><h3>' + lenOf(p.code) + '</h3><span class="code">' + esc(p.code) + '</span><p>' + esc(p.desc || INFO[p.bed].detail) + '</p></span></button>';
        }).join("") + "</div>";
    },
    match: function () {
      var r = ranked(), plan = planOf(), best = r[0].k, k = S.model && plan.p[S.model] ? S.model : best, m = MODELS[k], fe = m.fe, pl = plan;
      var why = [
        "<b>" + TERR[S.terr].h + ".</b> " + TERR[S.terr].why,
        "<b>" + m.tag + ".</b> " + (k === best ? "The best fit of the " + r.length + (r.length === 1 ? " model" : " models") + " offered in your layout." : "Offered in your layout, a step away from your best match."),
        "<b>" + lenOf(S.plan) + " " + SIZES[S.size].h.toLowerCase() + " " + (S.who === "family" ? "family" : "couples") + " layout.</b> " + (pl.desc ? pl.desc.charAt(0).toUpperCase() + pl.desc.slice(1) + "." : INFO[S.bed].detail + ".")
      ];
      var spec = function (ic, v, l) { return '<div class="spec">' + ICON[ic] + '<b>' + v + '</b><span>' + l + '</span></div>'; };
      var alts = r.filter(function (x) { return x.k !== k; });
      return head(5, "Your ideal caravan", "") +
        '<div class="reveal"><div><div class="stagecard"><span class="badge">' + (k === best ? "Your best match" : "Also in your layout") + '</span><img class="van" src="assets/img/build/model-' + k + '.webp" alt="' + m.nm + '"><div class="floor"></div>' +
        '<div class="lay"><img src="assets/img/build/plans/' + S.plan + '.webp" alt=""><div><b>' + lenOf(S.plan) + '</b><span>' + esc(S.plan) + ' · ' + esc(INFO[S.bed].name + ", " + INFO[S.bed].detail.toLowerCase()) + '</span></div></div></div></div>' +
        '<div><div class="mname">' + m.nm + '</div><div class="mtag">' + m.tag + '</div><ul class="why">' + why.map(function (w) { return "<li>" + w + "</li>"; }).join("") + "</ul>" +
        '<div class="specs">' + spec("solar", fe.solar, "Solar") + spec("batt", fe.batt, "Lithium") + spec("inv", fe.inv, "Inverter") + spec("water", fe.water, "Fresh water") + "</div>" +
        '<div class="price"><small>Starting from</small><b>' + money(pl.p[k]) + '</b><em>incl. GST</em></div>' +
        '<div class="cta"><button class="btn" type="button" data-act="quote">Get my quote' + ARROW + '</button><button class="lnk" type="button" data-act="again">Start again</button></div>' +
        (alts.length ? '<div class="alts"><h4>Also available in this layout</h4>' + alts.map(function (a) {
          return '<button class="alt" type="button" data-m="' + a.k + '"><img src="assets/img/build/model-' + a.k + '.webp" alt=""><span><b>' + MODELS[a.k].nm + '</b><span>' + MODELS[a.k].tag + '</span></span><em>' + money(pl.p[a.k]) + '</em></button>';
        }).join("") + "</div>" : "") + "</div></div>";
    },
    quote: function () {
      var plan = planOf(), r = ranked(), k = S.model && plan.p[S.model] ? S.model : r[0].k, m = MODELS[k];
      var row = function (a, b) { return '<div class="r"><dt>' + a + '</dt><dd>' + esc(b) + '</dd></div>'; };
      var F = function (id, l, type, req, extra) { return '<div class="fld' + (extra || "") + '" data-k="' + id + '"><label for="f_' + id + '">' + l + (req ? "" : " <i>optional</i>") + '</label>' +
        (type === "state" ? '<select id="f_' + id + '"><option value="">Choose a state</option>' + STATES.map(function (s) { return "<option>" + s + "</option>"; }).join("") + "</select>" : '<input id="f_' + id + '" type="' + type + '" autocomplete="off">') + '<span class="er"></span></div>'; };
      return head(6, "Get your quote", "Tell us where to send it. A Wonderland specialist will follow up with your build and a quote.") +
        '<div class="quote"><aside class="sumcard"><div class="hd"><img src="assets/img/build/model-' + k + '.webp" alt=""></div><div class="bd"><h3>' + m.nm + '<small>' + m.tag + '</small></h3><dl>' +
        row("Travelling as", WHO[S.who].h) + row("Roads", TERR[S.terr].h) + row("Size", SIZES[S.size].h) + row("Bed", INFO[S.bed].name + " " + INFO[S.bed].len) + row("Layout", lenOf(S.plan) + " · " + S.plan) + row("Starting from", money(plan.p[k]) + " incl. GST") + '</dl></div></aside>' +
        '<form class="form" id="qf" novalidate>' + F("first", "First name", "text", 1) + F("last", "Last name", "text", 1) + F("phone", "Mobile", "tel", 1) + F("email", "Email", "email", 1) +
        F("tow", "What will you tow it with?", "text", 0) + F("state", "Which state are you in?", "state", 1) + F("date", "When would you like it delivered?", "date", 1, " w2") +
        '<button class="btn" type="submit">Send me my quote' + ARROW + '</button><p class="fine">We use your details to arrange your quote. Nothing is sent from this preview yet.</p></form></div>';
    }
  };
  var HINT = { who: "Tap an option to continue.", travel: "Tap an option to continue.", size: "Tap a size to continue.", bed: "Tap a bed setup to continue.", layout: "Tap a layout to see your ideal caravan.", match: "Not quite right? Go back and change an answer.", quote: "" };

  /* ------------------------------------------------------------------ chrome */
  function drawSteps() {
    var rch = reach();
    $("#steps").innerHTML = STEPS.map(function (s, i) {
      var st = i < cur ? "is-done" : i === cur ? "is-on" : "";
      return (i ? '<li class="stl' + (i <= cur ? " is-done" : "") + '"><i></i></li>' : "") +
        '<li class="stp ' + st + '"' + (i < cur && i <= rch ? ' data-go="' + s.id + '" role="button" tabindex="0"' : "") + '><span class="n">' + (i < cur ? CHECK : i + 1) + '</span><span class="t">' + s.label + '</span></li>';
    }).join("");
  }
  function chrome() {
    var id = ids[cur], ok = answered(id);
    $("#back").classList.toggle("hide", cur === 0);
    $("#hint").textContent = HINT[id] || "";
    var nx = $("#next"); nx.classList.toggle("hide", id === "quote" || id === "match" && !S.seen);
    nx.disabled = !ok; nx.innerHTML = (id === "match" ? "Get my quote" : "Continue") + ARROW;
    drawSteps();
  }
  function answered(id) { return id === "who" ? !!S.who : id === "travel" ? !!S.terr : id === "size" ? !!S.size : id === "bed" ? !!S.bed : id === "layout" ? !!S.plan : id === "match" ? !!S.seen : false; }

  /* ------------------------------------------------------------------ navigation */
  function go(id, push) {
    var i = ids.indexOf(id); if (i < 0) i = 0; if (i > reach()) i = reach();
    clearTimeout(busy); cur = i;
    if (push !== false && location.hash !== "#" + ids[i]) history.pushState(null, "", "#" + ids[i]);
    render();
  }
  function render() {
    var id = ids[cur], view = $("#view"); window.scrollTo(0, 0);
    if (id === "match" && !S.seen) {
      view.innerHTML = '<div class="finding stepin"><div class="ring"></div><h2>Finding your ideal caravan</h2><p>Matching your answers to the Wonderland range…</p></div>';
      chrome();
      busy = setTimeout(function () { S.seen = true; save(); if (ids[cur] === "match") render(); }, 1700);
      return;
    }
    view.innerHTML = '<div class="stepin' + (id === "match" || id === "quote" ? " tight" : "") + '">' + V[id]() + "</div>"; chrome();
  }
  function choose(k) {
    var id = ids[cur];
    if (id === "who" && S.who !== k) { S.who = k; delete S.bed; delete S.plan; delete S.model; delete S.seen; delete S.bunks; }
    else if (id === "travel") { S.terr = k; delete S.model; delete S.seen; }
    else if (id === "size" && S.size !== k) { S.size = k; delete S.bed; delete S.plan; delete S.model; delete S.seen; delete S.bunks; }
    else if (id === "bed" && S.bed !== k) { S.bed = k; delete S.plan; delete S.model; delete S.seen; delete S.bunks; }
    else if (id === "layout" && S.plan !== k) { S.plan = k; delete S.model; delete S.seen; }
    save();
    $$("#opts .opt").forEach(function (b) { b.classList.toggle("on", b.dataset.k === k); });
    chrome();
    clearTimeout(busy); busy = setTimeout(next, 420);
  }
  function next() { if (answered(ids[cur])) go(ids[cur + 1]); }

  /* ------------------------------------------------------------------ events */
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-k],[data-go],[data-f],[data-m],[data-act]"); if (!t) return;
    if (t.dataset.go) { go(t.dataset.go); return; }
    if (t.dataset.f) { S.bunks = t.dataset.f; save(); render(); return; }
    if (t.dataset.m) { S.model = t.dataset.m; save(); $("#view").innerHTML = '<div class="stepin tight">' + V.match() + "</div>"; return; }
    if (t.dataset.act === "quote") { go("quote"); return; }
    if (t.dataset.act === "again") { S = {}; save(); go("who"); return; }
    if (t.dataset.k && $("#opts") && $("#opts").contains(t)) choose(t.dataset.k);
  });
  document.addEventListener("keydown", function (e) { if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches(".stp[data-go]")) { e.preventDefault(); go(e.target.dataset.go); } });
  $("#next").addEventListener("click", function () { clearTimeout(busy); next(); });
  $("#back").addEventListener("click", function () { clearTimeout(busy); if (cur > 0) go(ids[cur - 1]); });
  window.addEventListener("popstate", function () { go((location.hash || "").slice(1) || "who", false); });
  document.addEventListener("submit", function (e) {
    var f = e.target.closest("#qf"); if (!f) return; e.preventDefault();
    var rules = {
      first: function (v) { return v.trim() ? "" : "Please enter your first name"; }, last: function (v) { return v.trim() ? "" : "Please enter your last name"; },
      phone: function (v) { return v.replace(/[^\d]/g, "").length >= 8 ? "" : "Please enter a phone number we can call"; },
      email: function (v) { return /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(v.trim()) ? "" : "Please enter a valid email address"; },
      tow: function () { return ""; }, state: function (v) { return v ? "" : "Please choose your state"; }, date: function (v) { return v ? "" : "Please choose a date"; }
    }, ok = true, vals = {};
    Object.keys(rules).forEach(function (k) {
      var inp = $("#f_" + k, f), msg = rules[k](inp.value), box = inp.closest(".fld"); vals[k] = inp.value;
      box.classList.toggle("bad", !!msg); $(".er", box).textContent = msg; if (msg) ok = false;
    });
    if (!ok) { var bad = $(".fld.bad input, .fld.bad select", f); if (bad) bad.focus(); return; }
    var plan = planOf(), r = ranked(), k = S.model && plan.p[S.model] ? S.model : r[0].k;
    try { sessionStorage.setItem("wl-lead", JSON.stringify({ details: vals, choices: S, model: k, plan: S.plan, at: new Date().toISOString() })); sessionStorage.setItem("wlThanks", JSON.stringify({ route: "build" })); } catch (er) {}
    location.href = "thank-you.html?route=build";
  });

  window.WLFind = { set: function (o) { S = o; save(); }, go: function (id) { go(id, false); } };   /* handy for previews */
  go((location.hash || "").slice(1) || "who", false);
})();
