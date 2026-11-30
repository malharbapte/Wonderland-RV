/* Find your Caravan (desktop), v3: Titanium's ten questions, adapted, then the caravan is GATED behind a details form, then revealed with layouts.
   No icons and no caravan pictures in the questions. Plain option tabs, like Titanium.
   Data comes from build-data.js (the live configurator, read 2026-10-12): which layouts exist for a type and size, and each layout's starting price per model.
   The model is not asked for: it is matched from the answers, among the models that offer layouts in the chosen type and size. */
(function () {
  if (window.innerWidth < 901) return;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var money = function (n) { return "$" + Math.round(n).toLocaleString("en-AU"); };
  var PLANS = window.WL_PLANS, INFO = window.WL_BED_INFO;
  var ARROW = '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>', CHECK = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  var LOCK = '<svg viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/></svg>';
  var ICON = {
    solar: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/></svg>',
    batt: '<svg viewBox="0 0 24 24"><rect x="3" y="7" width="16" height="10" rx="2.2"/><path d="M21.5 10.5v3M7 10.5v3M10.5 10.5v3M14 10.5v3"/></svg>',
    inv: '<svg viewBox="0 0 24 24"><path d="M13 2.5L5 13.5h6l-1 8 8-11h-6z"/></svg>',
    water: '<svg viewBox="0 0 24 24"><path d="M12 3c3 4 6 7 6 11a6 6 0 0 1-12 0c0-4 3-7 6-11z"/></svg>'
  };

  /* ------------------------------------------------------------------ the questions (Titanium's ten, adapted to Wonderland) */
  var Q = [
    { id: "type", q: "What sort of caravan are you looking for?", opts: [["couples", "Couples layout"], ["family", "Family layout"]] },
    { id: "build", q: "What construction method are you wanting?", opts: [["alu", "Aluminium frame"], ["comp", "Composite build"], ["any", "I don’t mind"], ["unsure", "Not sure yet"]] },
    { id: "size", q: "What size caravan are you wanting?", opts: [["compact", "Compact", "17′09″ – 20′"], ["mid", "Mid-size", "20′06″ – 22′"], ["spacious", "Spacious", "22′06″ – 24′"]] },
    { id: "terr", q: "What terrain are you tackling?", opts: [["easy", "Sealed roads and highways"], ["mixed", "Unsealed and corrugated roads"], ["rugged", "Remote, tough tracks"]] },
    { id: "budget", q: "What is your budget?", sub: "A guide only. Every build is priced to spec. Same ranges as our contact form.", opts: [["b1", "$120,000 – $140,000"], ["b2", "$140,000 – $180,000"], ["b3", "$180,000 +"], ["skip", "Not sure yet"]] },
    { id: "wants", q: "Choose what is important to you.", sub: "Choose any that apply.", multi: true, opts: [["power", "Large battery and solar for time off grid"], ["water", "Ample water storage"], ["aussie", "Australian built quality"], ["service", "First class aftersales service"], ["custom", "A layout made around my family or trips"], ["tough", "Strength and toughness on rough roads"]] },
    { id: "when", q: "When would you like to build your caravan?", opts: [["asap", "As soon as possible"], ["m6", "Within the next 6 months"], ["m12", "6–12 months"], ["m18", "12–18 months"], ["m18p", "18+ months"]] },
    { id: "tow", q: "What is your tow vehicle?", text: true, ph: "e.g. Toyota LandCruiser 300" },
    { id: "have", q: "Do you have a caravan already?", opts: [["none", "No, this is my first"], ["yes", "Yes"], ["trade", "Yes, with one to trade"]] },
    { id: "next", q: "What’s the next step you’d like?", opts: [["see", "See one in the flesh"], ["price", "Get firm pricing and information"], ["info", "Just send me info"]], last: true }
  ];
  var QID = Q.map(function (q) { return q.id; });
  var SHORT = { type: "Type", build: "Construction", size: "Size", terr: "Terrain", budget: "Budget", wants: "Important to you", when: "Timing", tow: "Tow vehicle", have: "Current caravan", next: "Next step" };
  var STATES = ["VIC", "NSW", "QLD", "SA", "WA", "TAS", "NT", "ACT", "Outside Australia"];
  var HEARD = ["Google", "Social media", "YouTube", "Radio", "Friend or referral", "TV", "Billboard", "Magazine", "Ambassador", "Wonderland event or show", "Other"];
  var MODELS = {
    amaroo: { nm: "Amaroo", tag: "Classic off-road",   fe: { solar: "600W",  batt: "300Ah", inv: "2000W",  water: "200L" } },
    hornet: { nm: "Hornet", tag: "Rugged off-road",    fe: { solar: "800W",  batt: "400Ah", inv: "2600W",  water: "200L + 90L drinking" } },
    solara: { nm: "Solara", tag: "Composite off-road", fe: { solar: "1000W", batt: "400Ah", inv: "3000VA", water: "200L + 90L drinking" } },
    xtr:    { nm: "XTR",    tag: "Extreme off-road",   fe: { solar: "1000W", batt: "900Ah", inv: "5000VA", water: "200L + 90L drinking" } }
  };
  var PREF = ["amaroo", "hornet", "solara", "xtr"];
  var TERR = {
    easy:   { score: { amaroo: 3, solara: 2, hornet: 1, xtr: 0 }, why: "Comfortable on sealed roads and well-made dirt, with off-road strength in reserve." },
    mixed:  { score: { hornet: 3, solara: 2, amaroo: 2, xtr: 1 }, why: "Rugged enough for gravel, corrugations and bush camps, week after week." },
    rugged: { score: { xtr: 3, hornet: 2, solara: 1, amaroo: 0 }, why: "Built for remote tracks and long stretches away from anything." }
  };
  var BUDGET = { b1: 140000, b2: 180000, b3: Infinity };   /* the contact form's budget ranges */
  var LBL = {};   /* answer id -> label, for the summary */
  Q.forEach(function (q) { (q.opts || []).forEach(function (o) { LBL[q.id + ":" + o[0]] = o[1]; }); });

  /* ------------------------------------------------------------------ data helpers */
  var plansFor = function (type, size) { return PLANS[(type || "couples") + "|" + (size || "mid")] || {}; };
  function lenOf(code) { var m = String(code).match(/^(\d\d)(\d\d)/); return m ? (m[2] === "00" ? m[1] + "′" : m[1] + "′" + m[2] + "″") : ""; }
  function minPrice(k) {   /* the lowest starting price of a model in the chosen type and size */
    var pl = plansFor(S.type, S.size), lo = Infinity;
    Object.keys(pl).forEach(function (c) { if (pl[c].p[k]) lo = Math.min(lo, pl[c].p[k]); });
    return lo;
  }
  function score() {
    var sc = {}, t = TERR[S.terr || "mixed"].score, w = S.wants || [], cap = BUDGET[S.budget];
    PREF.forEach(function (k) {
      var s = t[k] || 0;
      if (S.type === "couples" && k === "solara") s += 1;
      if (S.build === "comp") s += k === "solara" ? 2 : 0; else if (S.build === "alu") s += k === "solara" ? 0 : 1;
      if (w.indexOf("power") > -1) s += { xtr: 2, hornet: 1, solara: 1, amaroo: 0 }[k];
      if (w.indexOf("water") > -1 && k !== "amaroo") s += 1;
      if (w.indexOf("tough") > -1) s += { xtr: 2, hornet: 1, solara: 0, amaroo: 0 }[k];
      if (cap && cap !== Infinity && minPrice(k) > cap) s -= 4;
      sc[k] = s;
    });
    return sc;
  }
  /* the match: the best-scoring model that offers layouts in the chosen type and size, plus up to three suggested layouts (one per bunk count for families, one per bed for couples) */
  function match() {
    var pl = plansFor(S.type, S.size), sc = score();
    var r = PREF.map(function (k) { return { k: k, s: sc[k] }; }).sort(function (a, b) { return b.s - a.s || PREF.indexOf(a.k) - PREF.indexOf(b.k); });
    for (var i = 0; i < r.length; i++) {
      var list = Object.keys(pl).filter(function (c) { return pl[c].p[r[i].k]; }).map(function (c) { var o = { code: c }; for (var k in pl[c]) o[k] = pl[c][k]; return o; });
      if (!list.length) continue;
      list.sort(function (a, b) { return a.p[r[i].k] - b.p[r[i].k] || a.code.localeCompare(b.code, undefined, { numeric: true }); });
      var seen = {}, pick = [];
      list.forEach(function (p) { var key = S.type === "family" ? p.bunks : p.bed; if (!seen[key] && pick.length < 3) { seen[key] = 1; pick.push(p); } });
      var inBudget = !BUDGET[S.budget] || BUDGET[S.budget] === Infinity || list[0].p[r[i].k] <= BUDGET[S.budget];
      return { k: r[i].k, best: i === 0, layouts: pick, n: list.length, inBudget: inBudget, others: r.filter(function (x, j) { return j !== i; }).map(function (x) { return x.k; }) };
    }
    return null;
  }

  /* ------------------------------------------------------------------ state */
  var KEY = "wl-find3", S = {};
  try { S = JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch (e) { S = {}; }
  var save = function () { try { sessionStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  var STEPS = QID.concat(["details", "match"]);
  function answered(id) {
    if (id === "wants") return !!S.wantsDone; if (id === "tow") return S.tow !== undefined;
    if (id === "details") return !!S.lead; if (id === "match") return !!(S.lead && S.seen);
    return S[id] !== undefined;
  }
  function reach() { for (var i = 0; i < STEPS.length; i++) if (!answered(STEPS[i]) && STEPS[i] !== "match") return i; return STEPS.length - 1; }
  var cur = 0, busy = null;

  /* ------------------------------------------------------------------ views */
  function summary() {
    return QID.filter(function (id) { return answered(id) && STEPS.indexOf(id) < cur; }).map(function (id) {
      var v = id === "wants" ? (S.wants || []).map(function (w) { return LBL["wants:" + w]; }).join(", ") || "None selected" : id === "tow" ? (S.tow || "Skipped") : LBL[id + ":" + S[id]];
      return '<li data-go="' + id + '" tabindex="0" role="button"><span>' + SHORT[id] + '</span><b>' + esc(v) + "</b></li>";
    }).join("");
  }
  function question(q, n) {
    var body;
    if (q.text) {
      body = '<input class="txt" id="tow" type="text" maxlength="120" placeholder="' + q.ph + '" value="' + esc(S.tow || "") + '" autocomplete="off"><button class="lnk skip" type="button" data-act="skip">Skip this question</button>';
    } else {
      body = '<div class="tabs" id="opts" role="' + (q.multi ? "group" : "radiogroup") + '">' + q.opts.map(function (o) {
        var on = q.multi ? (S.wants || []).indexOf(o[0]) > -1 : S[q.id] === o[0];
        return '<button class="tab' + (q.multi ? " multi" : "") + (on ? " on" : "") + '" type="button" data-k="' + o[0] + '" aria-pressed="' + on + '"><span>' + o[1] + (o[2] ? "<small>" + o[2] + "</small>" : "") + '</span><i class="ind">' + CHECK + "</i></button>";
      }).join("") + "</div>";
    }
    return '<div class="qgrid"><aside class="intro"><p class="eyebrow">Find your caravan</p><h1>Find the Wonderland that suits you</h1><p>Answer a few quick questions and we’ll match you to the model and layouts that fit how you travel.</p>' +
      (summary() ? '<ul class="ans">' + summary() + "</ul>" : "") + '</aside>' +
      '<section class="qcard"><div class="pbar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + Math.round((n + 1) / (Q.length + 1) * 100) + '"><i style="width:' + Math.round((n + 1) / (Q.length + 1) * 100) + '%"></i></div>' +
      '<div class="qi"><p class="eyebrow">Question ' + (n + 1) + " of " + Q.length + "</p><h2 class=\"q\">" + q.q + "</h2>" + (q.sub ? '<p class="qsub">' + q.sub + "</p>" : "") + body + "</div></section></div>";
  }
  function details() {
    var m = match(), F = function (id, l, type, extra) {
      return '<div class="fld' + (extra || "") + '" data-k="' + id + '"><label for="f_' + id + '">' + l + ' *</label>' +
        (type === "state" ? '<select id="f_' + id + '"><option value="">Select state</option>' + STATES.map(function (s) { return "<option>" + s + "</option>"; }).join("") + "</select>"
          : type === "heard" ? '<select id="f_' + id + '"><option value="">Select an option</option>' + HEARD.map(function (s) { return "<option>" + s + "</option>"; }).join("") + "</select>"
          : '<input id="f_' + id + '" type="' + type + '" autocomplete="off">') + '<span class="er"></span></div>'; };
    return '<p class="eyebrow">Your match is ready</p><h1 class="big">We’ve found your caravan</h1><p class="sub">Enter your details and we’ll reveal the Wonderland that fits how you travel, with layouts to suit.</p>' +
      '<div class="gate"><aside class="locked"><div class="lk">' + LOCK + "</div><h3>Locked until you’re in</h3>" +
      '<div class="ghosts"><span></span><span></span><span></span></div>' +
      '<ul class="found"><li><b>1</b> model matched to how you travel</li><li><b>' + m.layouts.length + (m.n > m.layouts.length ? "+" : "") + "</b> suggested " + (m.layouts.length === 1 ? "layout" : "layouts") + " for your size</li><li><b>+</b> starting prices and full specs</li></ul></aside>" +
      '<form class="form" id="qf" novalidate><h3 class="fh">Where should we send your match?</h3>' +
      F("name", "Full name", "text", " w2") + F("email", "Email address", "email") + F("phone", "Phone number", "tel") + F("state", "State", "state") + F("post", "Postcode", "text") + F("heard", "How you heard about us", "heard", " w2") +
      '<label class="chk w2"><input type="checkbox" id="f_mkt"><span>I’d like to receive marketing emails from Wonderland RV.</span></label>' +
      '<label class="chk w2"><input type="checkbox" id="f_terms"><span>I accept the <a href="#" onclick="return false">terms and conditions</a> and the <a href="#" onclick="return false">privacy policy</a>.</span></label><span class="er w2" id="er_terms"></span>' +
      '<button class="btn" type="submit">Reveal my match' + ARROW + '</button><p class="fine">By submitting you agree to be contacted by Wonderland RV about your enquiry. Nothing is sent from this preview yet.</p></form></div>';
  }
  function reveal() {
    var m = match(), k = S.model && MODELS[S.model] ? S.model : m.k, M = MODELS[k], fe = M.fe, lays = m.layouts.filter(function (c) { return c.p[k]; });
    if (!lays.length) { k = m.k; M = MODELS[k]; fe = M.fe; lays = m.layouts; }
    var sc = function (c) { return c.p[k]; }, lo = Math.min.apply(null, lays.map(function (c) { return c.p[k]; })), size = { compact: "Compact", mid: "Mid-size", spacious: "Spacious" }[S.size] || "Mid-size";
    var why = ["<b>" + LBL["terr:" + S.terr] + ".</b> " + TERR[S.terr || "mixed"].why,
      "<b>" + M.tag + ".</b> " + (k === m.k && m.best ? "The best fit for your answers." : "A close second for your answers, and it offers layouts in your size.")];
    if ((S.wants || []).indexOf("power") > -1) why.push("<b>Time off grid.</b> " + fe.solar + " of solar, " + fe.batt + " of lithium and a " + fe.inv + " inverter as standard.");
    else why.push("<b>" + size + " " + (S.type === "family" ? "family" : "couples") + ".</b> " + lays.length + (m.n > lays.length ? " of " + m.n : "") + " layout" + (lays.length === 1 ? "" : "s") + " suggested for your size.");
    if (S.budget && S.budget !== "skip") why.push(m.inBudget ? "<b>Within your budget.</b> Prices start at " + money(lo) + ", inside your " + LBL["budget:" + S.budget] + " range." : "<b>A little over budget.</b> Prices start at " + money(lo) + ", above your " + LBL["budget:" + S.budget] + " range, so ask us about the best-value layouts.");
    var spec = function (ic, v, l) { return '<div class="spec">' + ICON[ic] + "<b>" + v + "</b><span>" + l + "</span></div>"; };
    var pl = plansFor(S.type, S.size), alts = m.others.filter(function (o) { return Object.keys(pl).some(function (c) { return pl[c].p[o]; }); });
    var cta = S.next === "info" ? '<p class="done"><b>Check your inbox.</b> We’ll email you your match and the full specifications.</p><a class="btn ghost" href="wonderland-experience.html#dealers">Find a dealer</a>'
      : S.next === "price" ? '<a class="btn" href="contact.html">Get firm pricing' + ARROW + '</a><a class="btn ghost" href="wonderland-experience.html#dealers">Find a dealer</a>'
      : '<a class="btn" href="wonderland-experience.html#dealers">See one in the flesh' + ARROW + '</a><a class="btn ghost" href="contact.html">Talk to us</a>';
    return '<p class="eyebrow">Your match</p><h1 class="big">Your ideal caravan</h1><div class="reveal"><div><div class="stagecard"><span class="badge">' + (k === m.k && m.best ? "Your best match" : "Also a great fit") + '</span><img class="van" src="assets/img/build/model-' + k + '.webp" alt="' + M.nm + '"><div class="floor"></div></div></div>' +
      '<div><div class="mname">' + M.nm + '</div><div class="mtag">' + M.tag + '</div><ul class="why">' + why.map(function (w) { return "<li>" + w + "</li>"; }).join("") + "</ul>" +
      '<div class="specs">' + spec("solar", fe.solar, "Solar") + spec("batt", fe.batt, "Lithium") + spec("inv", fe.inv, "Inverter") + spec("water", fe.water.split(" ")[0], "Fresh water") + "</div>" +
      '<div class="price"><small>Starting from</small><b>' + money(lo) + '</b><em>incl. GST, for your suggested layouts</em></div>' +
      '<div class="cta">' + cta + '<button class="lnk" type="button" data-act="again">Start again</button></div></div></div>' +
      '<h2 class="h2">Suggested layouts</h2><div class="grid g3 lays">' + lays.map(function (p, i) {
        return '<div class="opt plan show" style="animation-delay:' + (0.15 + i * 0.12) + 's"><span class="pic"><img src="assets/img/build/plans/' + p.code + '.webp" alt="Floorplan ' + esc(p.code) + '"></span>' +
          '<span class="cap"><h3>' + lenOf(p.code) + '</h3><span class="code">' + esc(p.code) + " · " + esc(INFO[p.bed].name) + "</span><p>" + esc(p.desc || INFO[p.bed].detail) + '</p><p class="from">From <b>' + money(sc(p)) + "</b></p></span></div>";
      }).join("") + "</div>" +
      (alts.length ? '<h2 class="h2 sm">Also worth a look</h2><div class="altrow">' + alts.map(function (a) { return '<button class="alt" type="button" data-m="' + a + '"><img src="assets/img/build/model-' + a + '.webp" alt=""><span><b>' + MODELS[a].nm + "</b><span>" + MODELS[a].tag + "</span></span></button>"; }).join("") + "</div>" : "");
  }

  /* ------------------------------------------------------------------ chrome and navigation */
  function chrome() {
    var id = STEPS[cur], q = Q[QID.indexOf(id)], gate = id === "details" || id === "match";
    $("#back").classList.toggle("hide", cur === 0 || id === "match");
    $("#hint").textContent = gate ? (id === "details" ? "Your details are only used to reveal your match and follow up." : "Not quite right? Start again, it takes a minute.") : q.multi ? "Choose any that apply, then press Next." : q.text ? "Type it in, or skip." : "";
    var nx = $("#next"); nx.classList.toggle("hide", gate);
    nx.disabled = q && !q.multi && !q.text ? !answered(id) : false;
    nx.innerHTML = (q && q.last ? "See my match" : "Next") + ARROW;
    document.body.classList.toggle("revealed", id === "match");
  }
  function go(id, push) {
    var i = STEPS.indexOf(id); if (i < 0) i = 0; if (i > reach()) i = reach();
    clearTimeout(busy); cur = i;
    if (push !== false && location.hash !== "#" + STEPS[i]) history.pushState(null, "", "#" + STEPS[i]);
    render();
  }
  function render() {
    var id = STEPS[cur], view = $("#view"); window.scrollTo(0, 0);
    if (id === "match" && !S.seen) {
      view.innerHTML = '<div class="finding stepin"><div class="ring"></div><h2>Revealing your caravan</h2><p>Matching your answers to the Wonderland range…</p></div>'; chrome();
      busy = setTimeout(function () { S.seen = true; save(); if (STEPS[cur] === "match") render(); }, 2000); return;
    }
    var html = id === "details" ? details() : id === "match" ? reveal() : question(Q[cur], cur);
    view.innerHTML = '<div class="stepin' + (id === "details" || id === "match" ? " tight" : "") + '">' + html + "</div>"; chrome();
    if (id === "tow") { var t = $("#tow"); if (t) t.focus(); }
  }
  function clearLater() { delete S.lead; delete S.seen; delete S.model; }
  function choose(k) {
    var id = STEPS[cur], q = Q[cur];
    if (q.multi) {
      var w = S.wants || [], i = w.indexOf(k); if (i > -1) w.splice(i, 1); else w.push(k); S.wants = w; clearLater(); save();
      $$("#opts .tab").forEach(function (b) { var on = (S.wants || []).indexOf(b.dataset.k) > -1; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
      return;
    }
    if (id === "type" && S.type !== k) { delete S.size; }
    S[id] = k; clearLater(); save();
    $$("#opts .tab").forEach(function (b) { var on = b.dataset.k === k; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
    chrome(); clearTimeout(busy); busy = setTimeout(next, 460);
  }
  function next() {
    var id = STEPS[cur];
    if (id === "wants") { S.wantsDone = true; clearLater(); }
    if (id === "tow") { S.tow = ($("#tow") ? $("#tow").value : "").trim(); clearLater(); }
    save();
    if (answered(id)) go(STEPS[cur + 1]);
  }

  /* ------------------------------------------------------------------ events */
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-k],[data-go],[data-m],[data-act]"); if (!t) return;
    if (t.dataset.go) { go(t.dataset.go); return; }
    if (t.dataset.m) { S.model = t.dataset.m; save(); $("#view").innerHTML = '<div class="stepin tight">' + reveal() + "</div>"; window.scrollTo(0, 0); return; }
    if (t.dataset.act === "again") { S = {}; save(); go("type"); return; }
    if (t.dataset.act === "skip") { S.tow = ""; clearLater(); save(); go(STEPS[cur + 1]); return; }
    if (t.dataset.k && $("#opts") && $("#opts").contains(t)) choose(t.dataset.k);
  });
  document.addEventListener("keydown", function (e) {
    if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches(".ans li[data-go]")) { e.preventDefault(); go(e.target.dataset.go); }
    else if (e.key === "Enter" && e.target.id === "tow") { e.preventDefault(); next(); }
  });
  $("#next").addEventListener("click", function () { clearTimeout(busy); next(); });
  $("#back").addEventListener("click", function () { clearTimeout(busy); if (cur > 0) go(STEPS[cur - 1]); });
  window.addEventListener("popstate", function () { go((location.hash || "").slice(1) || "type", false); });
  document.addEventListener("submit", function (e) {
    var f = e.target.closest("#qf"); if (!f) return; e.preventDefault();
    var rules = {
      name: function (v) { return v.trim().length > 1 ? "" : "Please enter your name"; },
      email: function (v) { return /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(v.trim()) ? "" : "Please enter a valid email address"; },
      phone: function (v) { return v.replace(/[^\d]/g, "").length >= 8 ? "" : "Please enter a phone number we can call"; },
      state: function (v) { return v ? "" : "Please choose your state"; },
      post: function (v) { return /^\d{4}$/.test(v.trim()) || ($("#f_state", f).value === "Outside Australia" && v.trim()) ? "" : "Please enter your 4-digit postcode"; },
      heard: function (v) { return v ? "" : "Please choose an option"; }
    }, ok = true, vals = {};
    Object.keys(rules).forEach(function (k) {
      var inp = $("#f_" + k, f), msg = rules[k](inp.value), box = inp.closest(".fld"); vals[k] = inp.value;
      box.classList.toggle("bad", !!msg); $(".er", box).textContent = msg; if (msg) ok = false;
    });
    var terms = $("#f_terms", f).checked; $("#er_terms").textContent = terms ? "" : "Please accept the terms to continue"; if (!terms) ok = false;
    if (!ok) { var bad = $(".fld.bad input, .fld.bad select", f); if (bad) bad.focus(); return; }
    vals.marketing = $("#f_mkt", f).checked; var m = match();
    S.lead = true; S.seen = false; save();
    try { sessionStorage.setItem("wl-lead", JSON.stringify({ details: vals, answers: S, model: m.k, layouts: m.layouts.map(function (c) { return c.code; }), at: new Date().toISOString() })); } catch (er) {}
    go("match");
  });

  if (/[?&]grid\b/.test(location.search)) {   /* design review: the column edges and its thirds */
    var g = document.createElement("div"); g.className = "guides";
    [0, 1 / 3, 2 / 3, 1].forEach(function (f) { var i = document.createElement("i"); i.style.left = "calc(10vw + " + f + " * 80vw)"; i.className = f === 0 || f === 1 ? "edge" : ""; g.appendChild(i); });
    document.body.appendChild(g);
  }
  window.WLFind = { set: function (o) { S = o; save(); }, go: function (id) { go(id, false); } };   /* handy for previews */
  go((location.hash || "").slice(1) || "type", false);
})();
