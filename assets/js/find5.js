/* Find your Caravan (desktop), sample 2: a static one-screen interface.
   Titanium's ten questions, adapted. Size, budget and "what matters" are sliders. The details gate is a chat. The caravan is revealed after the chat, with layouts.
   Data comes from build-data.js (the live configurator, read 2026-10-12). The model is matched from the answers, among models that offer layouts in the chosen type and size. */
(function () {
  if (window.innerWidth < 901) return;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var money = function (n) { return "$" + Math.round(n).toLocaleString("en-AU"); };
  var PLANS = window.WL_PLANS, INFO = window.WL_BED_INFO;
  var ARROW = '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>', CHECK = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  var LOCK = '<svg viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/></svg>';

  /* ------------------------------------------------------------------ the ten questions */
  var BUDGETS = [["b0", "$100,000 – $120,000", 120000], ["b1", "$120,000 – $140,000", 140000], ["b2", "$140,000 – $180,000", 180000], ["b3", "$180,000 +", Infinity]];
  var PRI = [["power", "Large battery and solar for time off grid"], ["water", "Ample water storage"], ["aussie", "Australian built quality"], ["service", "First class aftersales service"], ["custom", "A layout made around my family or trips"], ["tough", "Strength and toughness on rough roads"]];
  var LEVELS = ["Not important", "Nice to have", "Important", "Essential"];
  var Q = [
    { id: "type", kind: "choice", q: "What sort of caravan are you looking for?", opts: [["couples", "Couples layout"], ["family", "Family layout"]] },
    { id: "build", kind: "choice", q: "What construction method are you wanting?", opts: [["alu", "Aluminium frame"], ["comp", "Composite build"], ["any", "I don’t mind"], ["unsure", "Not sure yet"]] },
    { id: "size", kind: "size", q: "What size caravan are you wanting?", sub: "Drag the slider to the length that feels right." },
    { id: "terr", kind: "choice", q: "What terrain are you tackling?", opts: [["easy", "Sealed roads and highways"], ["mixed", "Unsealed and corrugated roads"], ["rugged", "Remote, tough tracks"]] },
    { id: "budget", kind: "budget", q: "What is your budget?", sub: "A guide only. Every build is priced to spec." },
    { id: "wants", kind: "pri", q: "What is important to you?", sub: "Slide each one to show how much it matters." },
    { id: "when", kind: "choice", q: "When would you like to build your caravan?", opts: [["asap", "As soon as possible"], ["m6", "Within the next 6 months"], ["m12", "6–12 months"], ["m18", "12–18 months"], ["m18p", "18+ months"]] },
    { id: "tow", kind: "text", q: "What is your tow vehicle?", ph: "e.g. Toyota LandCruiser 300" },
    { id: "have", kind: "choice", q: "Do you have a caravan already?", opts: [["none", "No, this is my first"], ["yes", "Yes"], ["trade", "Yes, with one to trade"]] },
    { id: "next", kind: "choice", q: "What’s the next step you’d like?", opts: [["see", "See one in the flesh"], ["price", "Get firm pricing and information"], ["info", "Just send me info"]], last: true }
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
  var LBL = {}; Q.forEach(function (q) { (q.opts || []).forEach(function (o) { LBL[q.id + ":" + o[0]] = o[1]; }); });

  /* ------------------------------------------------------------------ size slider: 17′09″ to 24′, three bands */
  var FT0 = 17.75, FT1 = 24, B1 = 20, B2 = 22;
  function ftOf(v) { return FT0 + v / 100 * (FT1 - FT0); }
  function ftLabel(ft) { var f = Math.floor(ft), i = Math.round((ft - f) * 12); if (i === 12) { f++; i = 0; } return i ? f + "′" + (i < 10 ? "0" : "") + i + "″" : f + "′"; }
  function bandOf(ft) { return ft <= B1 ? "compact" : ft <= B2 ? "mid" : "spacious"; }
  var BANDN = { compact: "Compact", mid: "Mid-size", spacious: "Spacious" };

  /* ------------------------------------------------------------------ data helpers */
  var plansFor = function (type, size) { return PLANS[(type || "couples") + "|" + (size || "mid")] || {}; };
  function lenOf(code) { var m = String(code).match(/^(\d\d)(\d\d)/); return m ? (m[2] === "00" ? m[1] + "′" : m[1] + "′" + m[2] + "″") : ""; }
  function minPrice(k, size) { var pl = plansFor(S.type, size || S.size), lo = Infinity; Object.keys(pl).forEach(function (c) { if (pl[c].p[k]) lo = Math.min(lo, pl[c].p[k]); }); return lo; }
  function fromAll(size) { var lo = Infinity; PREF.forEach(function (k) { lo = Math.min(lo, minPrice(k, size)); }); return lo; }
  function budgetCap() { var b = BUDGETS.filter(function (x) { return x[0] === S.budget; })[0]; return b ? b[2] : null; }
  function score() {
    var sc = {}, t = TERR[S.terr || "mixed"].score, w = S.pri || {}, cap = budgetCap();
    PREF.forEach(function (k) {
      var s = t[k] || 0;
      if (S.type === "couples" && k === "solara") s += 1;
      if (S.build === "comp") s += k === "solara" ? 2 : 0; else if (S.build === "alu") s += k === "solara" ? 0 : 1;
      s += (w.power || 0) * { xtr: .7, hornet: .4, solara: .4, amaroo: 0 }[k];
      if (k !== "amaroo") s += (w.water || 0) * .35;
      s += (w.tough || 0) * { xtr: .7, hornet: .4, solara: 0, amaroo: 0 }[k];
      if (cap && cap !== Infinity && minPrice(k) > cap) s -= 4;
      sc[k] = s;
    });
    return sc;
  }
  function match() {
    var pl = plansFor(S.type, S.size), sc = score();
    var r = PREF.map(function (k) { return { k: k, s: sc[k] }; }).sort(function (a, b) { return b.s - a.s || PREF.indexOf(a.k) - PREF.indexOf(b.k); });
    for (var i = 0; i < r.length; i++) {
      var list = Object.keys(pl).filter(function (c) { return pl[c].p[r[i].k]; }).map(function (c) { var o = { code: c }; for (var k in pl[c]) o[k] = pl[c][k]; return o; });
      if (!list.length) continue;
      list.sort(function (a, b) { return a.p[r[i].k] - b.p[r[i].k] || a.code.localeCompare(b.code, undefined, { numeric: true }); });
      var seen = {}, pick = [];
      list.forEach(function (p) { var key = S.type === "family" ? p.bunks : p.bed; if (!seen[key] && pick.length < 3) { seen[key] = 1; pick.push(p); } });
      var cap = budgetCap(), inBudget = !cap || cap === Infinity || list[0].p[r[i].k] <= cap;
      return { k: r[i].k, best: i === 0, layouts: pick, n: list.length, inBudget: inBudget, others: r.filter(function (x, j) { return j !== i; }).map(function (x) { return x.k; }) };
    }
    return null;
  }

  /* ------------------------------------------------------------------ state */
  var KEY = "wl-find5", S = {};
  try { S = JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch (e) { S = {}; }
  var save = function () { try { sessionStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  var STEPS = QID.concat(["details", "match"]);
  function answered(id) {
    if (id === "wants") return !!S.wantsDone; if (id === "tow") return S.tow !== undefined;
    if (id === "details") return !!S.lead; if (id === "match") return !!(S.lead && S.seen);
    return S[id] !== undefined;
  }
  function reach() { for (var i = 0; i < STEPS.length; i++) if (!answered(STEPS[i]) && STEPS[i] !== "match") return i; return STEPS.length - 1; }
  var cur = 0, busy = null, chatTimer = null;
  var clearLater = function () { delete S.lead; delete S.seen; delete S.model; S.chat = null; };

  /* ------------------------------------------------------------------ the journey pane */
  function ansText(id) {
    if (!answered(id)) return "";
    if (id === "size") return BANDN[S.size] + " · " + ftLabel(S.ft || ftOf(50));
    if (id === "budget") return S.budget === "skip" ? "Not sure yet" : BUDGETS.filter(function (b) { return b[0] === S.budget; })[0][1];
    if (id === "wants") { var w = S.pri || {}, on = PRI.filter(function (p) { return (w[p[0]] || 0) >= 2; }).map(function (p) { return p[1].split(" for ")[0].replace("Large battery and solar", "Battery and solar").replace("A layout made around my family or trips", "Custom layout").replace("Strength and toughness on rough roads", "Toughness"); }); return on.length ? on.join(", ") : "No strong priorities"; }
    if (id === "tow") return S.tow || "Skipped";
    return LBL[id + ":" + S[id]];
  }
  function pane(activeId) {
    var gate = activeId === "details" || activeId === "match", n = QID.indexOf(activeId);
    return '<aside class="pane"><h2>Your search</h2><div class="segs">' + QID.map(function (id, i) { return '<i class="' + (gate || i < n ? "d" : i === n ? "n" : "") + '"></i>'; }).join("") + "</div>" +
      '<p class="paneq">' + (gate ? "All ten answered" : "Question " + (n + 1) + " of " + Q.length) + '</p><ol class="rows">' + QID.map(function (id, i) {
        var done = answered(id) && (gate || i < n), a = done ? ansText(id) : "";
        return '<li class="row' + (i === n && !gate ? " n" : done ? " d" : "") + '"' + (done && !gate ? ' data-go="' + id + '" tabindex="0" role="button"' : "") + '><span class="no">' + (i < 9 ? "0" : "") + (i + 1) + '</span><span class="lb">' + SHORT[id] + "</span>" + (a ? '<b class="an">' + esc(a) + "</b>" : "") + "</li>";
      }).join("") + "</ol>" + (gate ? '<div class="lockline">' + LOCK + (activeId === "details" ? "Your caravan is locked until you finish the chat" : "Unlocked") + "</div>" : "") + "</aside>";
  }

  /* ------------------------------------------------------------------ question views */
  function body(q) {
    if (q.kind === "choice") {
      var cnt = q.opts.length;
      return '<div class="tabs" id="opts" role="radiogroup">' + q.opts.map(function (o, i) {
        var on = S[q.id] === o[0], wide = cnt % 2 === 1 && i === cnt - 1 && cnt > 3;
        return '<button class="tab' + (on ? " on" : "") + (wide ? " wide" : "") + '" type="button" data-k="' + o[0] + '" aria-pressed="' + on + '"><span>' + o[1] + '</span><i class="ind">' + CHECK + "</i></button>";
      }).join("") + "</div>";
    }
    if (q.kind === "text") return '<input class="txt" id="tow" type="text" maxlength="120" placeholder="' + q.ph + '" value="' + esc(S.tow || "") + '" autocomplete="off"><br><button class="lnk skip" type="button" data-act="skip">Skip this question</button>';
    if (q.kind === "size") {
      var v = S.sizeV !== undefined ? S.sizeV : 50, ft = ftOf(v), band = bandOf(ft), p = fromAll(band), touched = S.size !== undefined;
      var z = function (a, b, name, r) { return '<div class="z" style="left:' + ((a + b) / 2 - FT0) / (FT1 - FT0) * 100 + '%"><b>' + name + "</b>" + r + "</div>"; };
      return '<div class="read"><b id="rd">' + (touched ? ftLabel(ft) : "—") + '</b><span id="rd2">' + (touched ? BANDN[band] + " · from " + money(p) : "Drag the slider") + '</span></div>' +
        '<div class="sl' + (touched ? "" : " untouched") + '"><input id="slider" type="range" min="0" max="100" step="1" value="' + v + '" aria-label="Caravan length" style="--p:' + v + '%"><div class="zones"><div class="ticks"><i style="left:' + (B1 - FT0) / (FT1 - FT0) * 100 + '%"></i><i style="left:' + (B2 - FT0) / (FT1 - FT0) * 100 + '%"></i></div>' +
        z(FT0, B1, "Compact", "17′09″ – 20′") + z(B1, B2, "Mid-size", "20′06″ – 22′") + z(B2, FT1, "Spacious", "22′06″ – 24′") + "</div></div>";
    }
    if (q.kind === "budget") {
      var i = BUDGETS.map(function (b) { return b[0]; }).indexOf(S.budget), touched2 = i > -1, vv = touched2 ? i : 1;
      return '<div class="read"><b id="rd">' + (touched2 ? BUDGETS[vv][1] : "—") + '</b><span id="rd2">' + (touched2 ? "" : "Drag the slider") + '</span></div><p class="hintline">Our caravans start from ' + money(Math.min(fromAll("compact"), fromAll("mid"), fromAll("spacious"))) + ".</p>" +
        '<div class="sl' + (touched2 ? "" : " untouched") + '"><input id="slider" type="range" min="0" max="3" step="1" value="' + vv + '" aria-label="Budget" style="--p:' + vv / 3 * 100 + '%"><div class="zones">' +
        BUDGETS.map(function (b, k) { return '<div class="z" style="left:' + k / 3 * 100 + '%;transform:translateX(' + (k === 0 ? "0" : k === 3 ? "-100%" : "-50%") + ')"><b>' + b[1].replace(" – ", "–") + "</b></div>"; }).join("") + '</div></div><button class="skipbtn" type="button" data-act="notsure">Not sure yet</button>';
    }
    if (q.kind === "pri") {
      var w = S.pri || {};
      return '<div class="pri">' + PRI.map(function (p) {
        var lv = w[p[0]] || 0;
        return '<div class="prow' + (lv >= 2 ? " hot" : "") + '" data-p="' + p[0] + '"><label for="p_' + p[0] + '">' + p[1] + '</label><div class="sl"><input id="p_' + p[0] + '" type="range" min="0" max="3" step="1" value="' + lv + '" style="--p:' + lv / 3 * 100 + '%"></div><span class="v">' + LEVELS[lv] + "</span></div>";
      }).join("") + "</div>";
    }
    return "";
  }
  function question(q) {
    return '<div class="cols q"><section class="qcol"><h1 class="q">' + q.q + "</h1>" + (q.sub ? '<p class="qsub">' + q.sub + "</p>" : "") + '<div class="body">' + body(q) + "</div></section>" + pane(q.id) + "</div>";
  }

  /* ------------------------------------------------------------------ the details chat */
  var FIRST = function () { return ((S.chat && S.chat.v.name) || "").trim().split(/\s+/)[0] || "there"; };
  var CH = [
    { k: "name", q: function () { return "Your match is ready. Before I show you, what’s your name?"; }, type: "text", ph: "Full name", ok: function (v) { return v.trim().length > 1 ? "" : "Could you give me your name?"; } },
    { k: "email", q: function () { return "Nice to meet you, " + FIRST() + ". What’s the best email to send your match to?"; }, type: "email", ph: "you@example.com", ok: function (v) { return /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(v.trim()) ? "" : "That email doesn’t look right. Try again?"; } },
    { k: "phone", q: function () { return "And a mobile number, in case we need to reach you?"; }, type: "tel", ph: "Mobile number", ok: function (v) { return v.replace(/[^\d]/g, "").length >= 8 ? "" : "I need at least 8 digits."; } },
    { k: "state", q: function () { return "Which state are you in?"; }, chips: STATES },
    { k: "post", q: function () { return "What’s your postcode?"; }, type: "text", ph: "Postcode", ok: function (v) { return /^\d{4}$/.test(v.trim()) || (S.chat.v.state === "Outside Australia" && v.trim()) ? "" : "Postcodes are four digits."; } },
    { k: "heard", q: function () { return "How did you hear about Wonderland?"; }, chips: HEARD },
    { k: "mkt", q: function () { return "Happy for us to email you updates and offers?"; }, chips: ["Yes please", "No thanks"] },
    { k: "terms", q: function () { return "Last one. Do you accept the terms and conditions and the privacy policy?"; }, chips: ["I accept"] }
  ];
  function details() {
    return '<div class="cols"><section class="chatcol"><div class="chathead"><h1>We’ve found your caravan</h1><p>Chat to unlock it. It takes under a minute.</p></div><div class="thread" id="thread"></div><div class="reply" id="reply"></div></section>' + pane("details") + "</div>";
  }
  function addMsg(who, text, typing) {
    var t = $("#thread"); if (!t) return null;
    var m = document.createElement("div"); m.className = "msg " + (who === "me" ? "me" : "bot") + (typing ? " typing" : "");
    m.innerHTML = (who === "me" ? "" : '<span class="av"><img src="assets/img/wonderland-icon-white.png" alt=""></span>') + '<div class="bb">' + (typing ? "<i></i><i></i><i></i>" : esc(text)) + "</div>";
    t.appendChild(m); return m;
  }
  function askNext() {
    var c = S.chat, step = CH[c.i], r = $("#reply"); if (!r) return;
    r.innerHTML = "";
    var m = addMsg("bot", "", true);
    chatTimer = setTimeout(function () {
      if (!$("#thread")) return;
      m.remove(); addMsg("bot", step.q());
      if (step.chips) r.innerHTML = step.chips.map(function (x) { return '<button class="chip" type="button" data-chip="' + esc(x) + '">' + esc(x) + "</button>"; }).join("");
      else { r.innerHTML = '<form class="send" id="sendf"><input id="cin" type="' + step.type + '" placeholder="' + step.ph + '" autocomplete="off"><button type="submit" aria-label="Send">' + ARROW + '</button></form><div class="cerr" id="cerr"></div>'; var i = $("#cin"); if (i) i.focus(); }
    }, 650);
  }
  function chatStart() {
    if (!S.chat) S.chat = { i: 0, v: {} }; save();
    var c = S.chat; for (var k = 0; k < c.i; k++) { addMsg("bot", CH[k].q()); addMsg("me", String(c.v[CH[k].k])); }
    askNext();
  }
  function chatAnswer(val) {
    var c = S.chat, step = CH[c.i];
    c.v[step.k] = val; addMsg("me", val); c.i++; save();
    if (c.i >= CH.length) {
      $("#reply").innerHTML = ""; var m = addMsg("bot", "", true);
      chatTimer = setTimeout(function () {
        if (!$("#thread")) return; m.remove(); addMsg("bot", "Thanks, " + FIRST() + ". Revealing your caravan now.");
        S.lead = true; S.seen = false; var mt = match(); save();
        try { sessionStorage.setItem("wl-lead", JSON.stringify({ details: c.v, answers: S, model: mt.k, layouts: mt.layouts.map(function (x) { return x.code; }), at: new Date().toISOString() })); } catch (er) {}
        chatTimer = setTimeout(function () { go("match"); }, 1100);
      }, 650);
      return;
    }
    askNext();
  }

  /* ------------------------------------------------------------------ the reveal (one screen) */
  function reveal() {
    var m = match(), k = S.model && MODELS[S.model] ? S.model : m.k, M = MODELS[k], fe = M.fe, lays = m.layouts.filter(function (c) { return c.p[k]; });
    if (!lays.length) { k = m.k; M = MODELS[k]; fe = M.fe; lays = m.layouts; }
    var sc = function (c) { return c.p[k]; }, lo = Math.min.apply(null, lays.map(sc)), w = S.pri || {};
    var why = ["<b>" + LBL["terr:" + S.terr] + ".</b> " + TERR[S.terr || "mixed"].why, "<b>" + M.tag + ".</b> " + (k === m.k && m.best ? "The best fit for your answers." : "A close second for your answers, and it offers layouts in your size.")];
    if ((w.power || 0) >= 2) why.push("<b>Time off grid.</b> " + fe.solar + " of solar, " + fe.batt + " of lithium and a " + fe.inv + " inverter.");
    else if ((w.water || 0) >= 2) why.push("<b>Water for long stays.</b> " + fe.water + " as standard.");
    else why.push("<b>" + BANDN[S.size] + " " + (S.type === "family" ? "family" : "couples") + ".</b> " + lays.length + (m.n > lays.length ? " of " + m.n : "") + " layouts suggested for your size.");
    if (S.budget && S.budget !== "skip") { var bl = BUDGETS.filter(function (b) { return b[0] === S.budget; })[0][1]; why.push(m.inBudget ? "<b>Within your budget.</b> Prices start at " + money(lo) + ", inside your " + bl + " range." : "<b>Above your budget.</b> Prices start at " + money(lo) + ", over your " + bl + " range. Ask us about the best-value layouts."); }
    var spec = function (v, l) { return '<div class="spec"><b>' + v + "</b><span>" + l + "</span></div>"; };
    var cta = S.next === "info" ? '<p class="sent"><b>Check your inbox.</b> We’ll email your match and the full specifications.</p><a class="btn ghost" href="wonderland-experience.html#dealers">Find a dealer</a>'
      : S.next === "price" ? '<a class="btn" href="contact.html">Get firm pricing' + ARROW + '</a><a class="btn ghost" href="wonderland-experience.html#dealers">Find a dealer</a>'
      : '<a class="btn" href="wonderland-experience.html#dealers">See one in the flesh' + ARROW + '</a><a class="btn ghost" href="contact.html">Talk to us</a>';
    var pl = plansFor(S.type, S.size), alts = m.others.filter(function (o) { return Object.keys(pl).some(function (c) { return pl[c].p[o]; }); });
    return '<div class="rv"><div class="stage"><div class="top2"><div><h1 class="nm">' + M.nm + '</h1><p class="tg">' + M.tag + '</p></div><span class="badge">' + (k === m.k && m.best ? "Your best match" : "Also a great fit") + '</span></div>' +
      '<img class="van" src="assets/img/build/model-' + k + '.webp" alt="' + M.nm + '"><div class="specs">' + spec(fe.solar, "Solar") + spec(fe.batt, "Lithium") + spec(fe.inv, "Inverter") + spec(fe.water.split(" ")[0], "Fresh water") + "</div></div>" +
      '<div class="side"><ul class="why">' + why.map(function (x) { return "<li>" + x + "</li>"; }).join("") + '</ul><div class="price"><small>Starting from</small><b>' + money(lo) + '</b><em>incl. GST, for your suggested layouts</em></div>' +
      '<div class="cta">' + cta + '</div>' + (alts.length ? '<div class="alts">Also consider ' + alts.map(function (a) { return '<button type="button" data-m="' + a + '">' + MODELS[a].nm + "</button>"; }).join("") + ' <button type="button" data-act="again">Start again</button></div>' : '<div class="alts"><button type="button" data-act="again">Start again</button></div>') + "</div>" +
      '<div class="lays">' + lays.map(function (p) {
        return '<div class="cell"><div class="lay"><span class="pic"><img src="assets/img/build/plans/' + p.code + '.webp" alt="Floorplan ' + esc(p.code) + '"></span><div><h3>' + lenOf(p.code) + '</h3><span class="code">' + esc(p.code) + " · " + esc(INFO[p.bed].name) + "</span><p>" + esc(p.desc || INFO[p.bed].detail) + '</p><p class="from">From <b>' + money(sc(p)) + "</b></p></div></div></div>";
      }).join("") + "</div></div>";
  }

  /* ------------------------------------------------------------------ chrome and navigation */
  function chrome() {
    var id = STEPS[cur], q = Q[QID.indexOf(id)], gate = id === "details" || id === "match";
    $("#back").classList.toggle("hide", cur === 0 || id === "match");
    var kind = q && q.kind;
    $("#hint").textContent = id === "details" ? "We only use your details to reveal your match and follow up." : kind === "size" || kind === "budget" ? "Drag the slider, then press Next." : kind === "pri" ? "Slide each one, then press Next." : kind === "text" ? "Type it in, or skip." : "";
    var nx = $("#next"); nx.classList.toggle("hide", gate);
    nx.disabled = kind === "choice" || kind === "size" || kind === "budget" ? !answered(id) : false;
    nx.innerHTML = (q && q.last ? "See my match" : "Next") + ARROW;
    document.body.classList.toggle("revealed", id === "match");
  }
  function go(id, push) {
    var i = STEPS.indexOf(id); if (i < 0) i = 0; if (i > reach()) i = reach();
    clearTimeout(busy); clearTimeout(chatTimer); cur = i;
    if (push !== false && location.hash !== "#" + STEPS[i]) history.pushState(null, "", "#" + STEPS[i]);
    render();
  }
  function render() {
    var id = STEPS[cur], view = $("#view");
    if (id === "match" && !S.seen) {
      view.innerHTML = '<div class="finding"><div class="ring"></div><h2>Revealing your caravan</h2><p>Matching your answers to the Wonderland range…</p></div>'; chrome();
      busy = setTimeout(function () { S.seen = true; save(); if (STEPS[cur] === "match") render(); }, 1800); return;
    }
    view.innerHTML = id === "details" ? details() : id === "match" ? reveal() : question(Q[cur]); chrome();
    if (id === "details") chatStart();
    if (id === "tow") { var t = $("#tow"); if (t) t.focus(); }
    wireSliders();
  }
  function wireSliders() {
    var q = Q[cur]; if (!q) return;
    if (q.kind === "size") {
      var s = $("#slider"); if (!s) return;
      s.addEventListener("input", function () {
        var v = +s.value, ft = ftOf(v), band = bandOf(ft); S.sizeV = v; S.ft = ft; if (S.size !== band) { S.size = band; clearLater(); } else if (S.size === undefined) S.size = band;
        s.style.setProperty("--p", v + "%"); s.parentNode.classList.remove("untouched");
        $("#rd").textContent = ftLabel(ft); $("#rd2").textContent = BANDN[band] + " · from " + money(fromAll(band)); save(); chrome();
      });
    } else if (q.kind === "budget") {
      var b = $("#slider"); if (!b) return;
      b.addEventListener("input", function () { var i = +b.value; S.budget = BUDGETS[i][0]; clearLater(); b.style.setProperty("--p", i / 3 * 100 + "%"); b.parentNode.classList.remove("untouched"); $("#rd").textContent = BUDGETS[i][1]; $("#rd2").textContent = ""; save(); chrome(); });
    } else if (q.kind === "pri") {
      $$(".prow input").forEach(function (inp) {
        inp.addEventListener("input", function () {
          var id = inp.id.slice(2), lv = +inp.value, row = inp.closest(".prow"); S.pri = S.pri || {}; S.pri[id] = lv; clearLater();
          inp.style.setProperty("--p", lv / 3 * 100 + "%"); $(".v", row).textContent = LEVELS[lv]; row.classList.toggle("hot", lv >= 2); save();
        });
      });
    }
  }
  function choose(k) {
    var id = STEPS[cur];
    if (id === "type" && S.type !== k) { clearLater(); }
    S[id] = k; clearLater(); save();
    $$("#opts .tab").forEach(function (b) { var on = b.dataset.k === k; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
    chrome(); clearTimeout(busy); busy = setTimeout(next, 460);
  }
  function next() {
    var id = STEPS[cur];
    if (id === "wants") { S.wantsDone = true; clearLater(); }
    if (id === "tow") { S.tow = ($("#tow") ? $("#tow").value : "").trim(); clearLater(); }
    if (id === "size" && S.size === undefined) return;
    save();
    if (answered(id)) go(STEPS[cur + 1]);
  }

  /* ------------------------------------------------------------------ events */
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-k],[data-go],[data-m],[data-act],[data-chip]"); if (!t) return;
    if (t.dataset.go) { go(t.dataset.go); return; }
    if (t.dataset.chip !== undefined) { if (S.chat && CH[S.chat.i]) chatAnswer(t.dataset.chip); return; }
    if (t.dataset.m) { S.model = t.dataset.m; save(); $("#view").innerHTML = reveal(); return; }
    if (t.dataset.act === "again") { S = {}; save(); go("type"); return; }
    if (t.dataset.act === "skip") { S.tow = ""; clearLater(); save(); go(STEPS[cur + 1]); return; }
    if (t.dataset.act === "notsure") { S.budget = "skip"; clearLater(); save(); go(STEPS[cur + 1]); return; }
    if (t.dataset.k && $("#opts") && $("#opts").contains(t)) choose(t.dataset.k);
  });
  document.addEventListener("submit", function (e) {
    var f = e.target.closest("#sendf"); if (!f) return; e.preventDefault();
    var step = CH[S.chat.i], v = $("#cin").value, msg = step.ok ? step.ok(v) : "";
    if (msg) { $("#cerr").textContent = msg; return; }
    chatAnswer(v.trim());
  });
  document.addEventListener("keydown", function (e) {
    if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches(".row[data-go]")) { e.preventDefault(); go(e.target.dataset.go); }
    else if (e.key === "Enter" && e.target.id === "tow") { e.preventDefault(); next(); }
  });
  $("#next").addEventListener("click", function () { clearTimeout(busy); next(); });
  $("#back").addEventListener("click", function () { clearTimeout(busy); clearTimeout(chatTimer); if (cur > 0) go(STEPS[cur - 1]); });
  window.addEventListener("popstate", function () { go((location.hash || "").slice(1) || "type", false); });
  if (/[?&]grid\b/.test(location.search)) {
    var g = document.createElement("div"); g.className = "guides";
    [0, 1 / 3, 2 / 3, 1].forEach(function (f) { var i = document.createElement("i"); i.style.left = "calc(50% - 8.12rem + " + f * 16.24 + "rem)"; i.className = f === 0 || f === 1 ? "edge" : ""; g.appendChild(i); });
    document.body.appendChild(g);
  }
  window.WLFind = { set: function (o) { S = o; save(); }, go: function (id) { go(id, false); } };   /* handy for previews */
  go((location.hash || "").slice(1) || "type", false);
})();
