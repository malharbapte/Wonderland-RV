/* Find your Caravan (desktop), sample 2: a static one-screen interface.
   Titanium's ten questions, adapted. Nights away is a slider. There is no budget question: the price shows on the reveal, with a lower-cost option. The details gate is a chat. The caravan is revealed after the chat, with layouts.
   Data comes from build-data.js (the live configurator, read 2026-10-12). The model is matched from the answers, among models that offer layouts in the chosen type and size. */
(function () {
  if (window.innerWidth < 901) return;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var bind = function (s) { return s.replace(/(\w+-\w+)/g, '<span class="nw">$1</span>').replace(/ (\S+)$/, "&nbsp;$1"); };   /* the last two words wrap together: no single word on a line */
  var money = function (n) { return "$" + Math.round(n).toLocaleString("en-AU"); };
  var PLANS = window.WL_PLANS, INFO = window.WL_BED_INFO;
  var ARROW = '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>', CHECK = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  var LOCK = '<svg viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/></svg>';

  /* ------------------------------------------------------------------ the ten questions */
  /* nights away a year: a stop scale. The last stop also moves the size up a band (long stays want room). */
  var NIGHTS = [["n0", "Under 14 nights a year", "Under 14"], ["n1", "14–42 nights a year", "14–42"], ["n2", "43–90 nights a year", "43–90"], ["n3", "90+ nights a year", "90+"]];
  /* how the style answer leans the model. Luxury leans Solara then XTR: to be confirmed with the product team. */
  var STYLE = { luxury: { solara: 2.5, xtr: 1 }, offroad: { xtr: 2, hornet: 1.5 }, essentials: { amaroo: 2 } };
  var Q = [
    { id: "type", kind: "choice", q: "What sort of caravan are you looking for?", opts: [["couples", "Couples layout"], ["family", "Family layout"]] },
    { id: "people", kind: "choice", q: "How many people are travelling?", opts: [["3", "3 people"], ["4", "4 people"], ["5", "5 or more"]] },   /* family layouts only: a couples layout skips this step */
    { id: "size", kind: "choice", right: true, q: "How big would you like your caravan?", opts: [["compact", "Compact", 0, "17′09″ – 20′"], ["mid", "Roomy", 0, "20′06″ – 22′"], ["spacious", "Spacious", 0, "22′06″ – 23′11″"]] },
    { id: "nights", kind: "nights", q: "How many nights a year will you be away?", sub: "Add up all your trips.", stops: NIGHTS },
    { id: "off", kind: "choice", flip: true, q: "Will you mostly camp off grid?", opts: [["yes", "Yes", 0, "Free camps and national parks"], ["maybe", "Maybe", 0, "A bit of both"], ["no", "No", 0, "Caravan parks with power"]] },
    { id: "terr", kind: "choice", q: "How far from towns do you like to go?", opts: [["easy", "Never far from a town"], ["mixed", "A few hours from services", 1], ["rugged", "Remote, days from anything"]] },
    { id: "style", kind: "choice", q: "What do you prefer in a caravan?", opts: [["luxury", "Luxury & Comfort"], ["offroad", "Full Offroading"], ["essentials", "Essentials"]] },
    { id: "build", kind: "choice", flip: true, q: "How would you like your caravan built?", sub: "Not sure? That’s fine, we’ll pick for you.", opts: [["comp", "Better insulated, with no timber to rot", 1, "Composite build"], ["alu", "A traditional, proven build", 0, "Aluminium frame"], ["any", "I’m not sure, you choose for me"]] },
    { id: "tow", kind: "text", q: "What is your tow vehicle?", ph: "e.g. Toyota LandCruiser 300" },
    { id: "have", kind: "choice", q: "Do you have a caravan already?", opts: [["none", "No, this is my first"], ["yes", "Yes"], ["trade", "Yes, with one to trade"]] },
    { id: "when", kind: "choice", big: true, q: "When would you like to build your caravan?", opts: [["asap", "As soon as possible"], ["m6", "Within the next 6 months"], ["m12", "6–12 months"], ["m18", "12–18 months"], ["m18p", "18+ months"]] },
    { id: "next", kind: "choice", q: "What’s the next step you’d like?", right: true, opts: [["see", "See one in the flesh", 1, "Factory tour"], ["price", "Get firm pricing and information", 0, "Enquiry + brochure download"], ["info", "Just send me info", 0, "Details & info by email"]], last: true }
  ];
  var QID = Q.map(function (q) { return q.id; });
  var SHORT = { type: "Type", build: "Construction", people: "Travelling", size: "Size", terr: "From towns", nights: "Nights away", off: "Off grid", style: "Style", when: "Timing", tow: "Tow vehicle", have: "Current caravan", next: "Next step" };
  var STATES = ["VIC", "NSW", "QLD", "SA", "WA", "TAS", "NT", "ACT", "Outside Australia"];
  var HEARD = ["Google", "Social media", "YouTube", "Radio", "Friend or referral", "TV", "Billboard", "Magazine", "Ambassador", "Wonderland event or show", "Other"];
  var MODELS = {
    amaroo: { nm: "Amaroo", tag: "Classic Offroad",   bd: [], fe: { solar: "600W",  batt: "300Ah", inv: "2000W",  water: "200L" } },
    hornet: { nm: "Hornet", tag: "Rugged Offroad",    bd: [], fe: { solar: "800W",  batt: "400Ah", inv: "2600W",  water: "200L + 90L drinking" } },
    solara: { nm: "Solara", tag: "Composite Offroad", bd: ["Full composite"], fe: { solar: "1000W", batt: "400Ah", inv: "3000VA", water: "200L + 90L drinking" } },
    xtr:    { nm: "XTR",    tag: "Extreme Offroad",   bd: ["Flagship"], fe: { solar: "1000W", batt: "900Ah", inv: "5000VA", water: "200L + 90L drinking" } }
  };
  var BDTXT = { "Full composite": "Full composite build", "Flagship": "Flagship specification" };   /* what a badge means when two models are compared */
  var PREF = ["amaroo", "hornet", "solara", "xtr"];
  var TERR = {
    easy:   { score: { amaroo: 3, solara: 2, hornet: 1, xtr: 0 }, why: "Comfortable on sealed roads and well-made dirt, with off-road strength in reserve." },
    mixed:  { score: { hornet: 3, solara: 2, amaroo: 2, xtr: 1 }, why: "Rugged enough for gravel, corrugations and bush camps, week after week." },
    rugged: { score: { xtr: 3, hornet: 2, solara: 1, amaroo: 0 }, why: "Built for remote tracks and long stretches away from anything." }
  };
  var SUM = { amaroo: TERR.easy.why, hornet: TERR.mixed.why, solara: "Our full composite build. Better insulated, with no timber to rot.", xtr: TERR.rugged.why };
  var LBL = {}; Q.forEach(function (q) { (q.opts || []).forEach(function (o) { LBL[q.id + ":" + o[0]] = o[1]; }); });

  /* ------------------------------------------------------------------ size slider: 17′09″ to 24′, three bands */
  /* Our layouts run from 17′09″ (smallest) to 23′11″ (longest), checked against the configurator data. The slider snaps every 6″ between those two ends. */
  var B1 = 20, B2 = 22, STOPS = [17 + 9 / 12], NSTOP;
  for (var sf = 18; sf <= 23.5; sf += .5) STOPS.push(sf);
  STOPS.push(23 + 11 / 12); NSTOP = STOPS.length;
  function ftOf(i) { return STOPS[i]; }
  function ftLabel(ft) { var f = Math.floor(ft), i = Math.round((ft - f) * 12); if (i === 12) { f++; i = 0; } return i ? f + "′" + (i < 10 ? "0" : "") + i + "″" : f + "′"; }
  function bandOf(ft) { return ft <= B1 ? "compact" : ft <= B2 ? "mid" : "spacious"; }
  var BANDN = { compact: "Compact", mid: "Mid-size", spacious: "Spacious" };

  /* ------------------------------------------------------------------ data helpers */
  var plansFor = function (type, size) { return PLANS[(type || "couples") + "|" + (size || "mid")] || {}; };
  function lenOf(code) { var m = String(code).match(/^(\d\d)(\d\d)/); return m ? (m[2] === "00" ? m[1] + "′" : m[1] + "′" + m[2] + "″") : ""; }
  /* the size the customer chose; if there is no answer (an old saved session), it comes from the people count, and the longest nights stop moves it up one band */
  function sz() {
    if (["compact", "mid", "spacious"].indexOf(S.size) > -1) return S.size;
    var b = { "2": 0, "3": 1, "4": 2, "5": 2 }[S.type === "couples" ? "2" : S.people]; if (b === undefined) b = 1;
    if (S.nights === NIGHTS[NIGHTS.length - 1][0] && b < 2) b++;
    return ["compact", "mid", "spacious"][b];
  }
  /* what the nights and off-grid answers ask of the van, on the 0 to 3 scale the weights below use */
  function need() { return { power: { yes: 3, maybe: 1.5, no: 0 }[S.off] || 0, water: Math.max(0, NIGHTS.map(function (n) { return n[0]; }).indexOf(S.nights)) }; }
  function minPrice(k, size) { var pl = plansFor(S.type, size || sz()), lo = Infinity; Object.keys(pl).forEach(function (c) { if (pl[c].p[k]) lo = Math.min(lo, pl[c].p[k]); }); return lo; }
  function fromAll(size) { var lo = Infinity; PREF.forEach(function (k) { lo = Math.min(lo, minPrice(k, size)); }); return lo; }
  function score() {
    var sc = {}, t = TERR[S.terr || "mixed"].score, w = need();
    PREF.forEach(function (k) {
      var s = t[k] || 0;
      if (S.type === "couples" && k === "solara") s += 1;
      if (S.build === "comp") s += k === "solara" ? 2 : 0; else if (S.build === "alu") s += k === "solara" ? 0 : 1;
      s += (w.power || 0) * { xtr: .7, hornet: .4, solara: .4, amaroo: 0 }[k];
      if (k !== "amaroo") s += (w.water || 0) * .35;
      s += (STYLE[S.style] || {})[k] || 0;
      sc[k] = s;
    });
    return sc;
  }
  function match() {
    var pl = plansFor(S.type, sz()), sc = score();
    var r = PREF.map(function (k) { return { k: k, s: sc[k] }; }).sort(function (a, b) { return b.s - a.s || PREF.indexOf(a.k) - PREF.indexOf(b.k); });
    for (var i = 0; i < r.length; i++) {
      var list = Object.keys(pl).filter(function (c) { return pl[c].p[r[i].k]; }).map(function (c) { var o = { code: c }; for (var k in pl[c]) o[k] = pl[c][k]; return o; });
      if (!list.length) continue;
      list.sort(function (a, b) { return a.p[r[i].k] - b.p[r[i].k] || a.code.localeCompare(b.code, undefined, { numeric: true }); });
      var seen = {}, pick = [];
      list.forEach(function (p) { var key = S.type === "family" ? p.bunks : p.bed; if (!seen[key] && pick.length < 3) { seen[key] = 1; pick.push(p); } });
      return { k: r[i].k, best: i === 0, layouts: pick, n: list.length, others: r.filter(function (x, j) { return j !== i; }).map(function (x) { return x.k; }) };
    }
    return null;
  }

  /* ------------------------------------------------------------------ state */
  var KEY = "wl-find5", S = {};
  try { S = JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch (e) { S = {}; }
  var save = function () { try { sessionStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  var STEPS = QID.concat(["details", "match"]);
  function answered(id) {
    if (id === "people" && S.type === "couples") return true;
    if (id === "tow") return S.tow !== undefined;
    if (id === "details") return !!S.lead; if (id === "match") return !!(S.lead && S.seen);
    return S[id] !== undefined;
  }
  function reach() { for (var i = 0; i < STEPS.length; i++) if (!answered(STEPS[i]) && STEPS[i] !== "match") return i; return STEPS.length - 1; }
  var cur = 0, busy = null, chatTimer = null;
  var clearLater = function () { delete S.lead; delete S.seen; delete S.model; delete S.lays; S.chat = null; };

  /* ------------------------------------------------------------------ the journey pane */
  function ansText(id) {
    if (!answered(id)) return "";
    if (id === "nights") return NIGHTS.filter(function (n) { return n[0] === S.nights; })[0][2] + " nights";
    if (id === "tow") return S.tow || "Skipped";
    return PANE[id + ":" + S[id]] || LBL[id + ":" + S[id]];
  }
  var PANE = { "build:comp": "Composite", "build:alu": "Aluminium frame", "build:any": "You choose", "terr:easy": "Near towns", "terr:mixed": "Away from towns", "terr:rugged": "Remote", "off:yes": "Free camps", "off:maybe": "A bit of both", "off:no": "Caravan parks", "when:m6": "Within 6 months", "when:m12": "6–12 months", "when:m18": "12–18 months", "have:none": "First caravan", "have:yes": "Has one", "have:trade": "Trade-in", "next:see": "See one", "next:price": "Firm pricing", "next:info": "Send info" };
  function pane(activeId) {
    /* a spec sheet: grey labels, ink answers, dotted leaders. Orange is only progress and the question you are on. */
    var gate = activeId === "details" || activeId === "match", ids = QID.filter(function (id) { return !(id === "people" && S.type === "couples"); }), n = ids.indexOf(activeId);
    return '<div class="pcol"><aside class="pane"><div class="phead"><h2>Your choices</h2></div><ol class="rows">' + ids.map(function (id, i) {
      var ok = answered(id) && (gate || i < n), a = ok ? ansText(id) : "";
      return '<li class="row' + (i === n && !gate ? " n" : ok ? " d" : "") + '"' + (ok && !gate ? ' data-go="' + id + '" tabindex="0" role="button" title="Change this answer"' : "") + '><span class="lb">' + SHORT[id] + '</span><b class="an">' + (a ? esc(a) : "") + "</b></li>";
    }).join("") + "</ol>" + (gate ? '<div class="lockline">' + LOCK + (activeId === "details" ? "Unlocks when the chat is finished" : "Unlocked") + "</div>" : "") + "</aside>" + (gate ? "" : '<p class="pnote">Changed your mind? Click any of your choices to update it.</p>') + "</div>";
  }

  /* ------------------------------------------------------------------ question views */
  var VAN = '<svg viewBox="0 0 66 36"><path d="M3 27V13a6 6 0 0 1 6-6h31c8 0 13 5 15 12l5 8z"/><rect class="a" x="12" y="12" width="11" height="8" rx="1.6"/><rect class="a" x="28" y="12" width="11" height="8" rx="1.6"/><circle class="w" cx="31" cy="29" r="5.2"/></svg>';
  function body(q) {
    if (q.kind === "choice") {
      var cnt = q.opts.length;
      return '<div class="tabs' + (q.cols ? " c" + q.cols : cnt === 3 && !q.big ? " stack" : "") + '" id="opts" role="radiogroup">' + q.opts.map(function (o, i) {
        var on = S[q.id] === o[0], wide = !q.big && cnt % 2 === 1 && i === cnt - 1 && cnt > 3;
        return '<button class="tab' + (on ? " on" : "") + (wide ? " wide" : "") + (q.flip || q.right ? " flip" : "") + (q.big ? (i === 0 ? " big" : " sm") : "") + (o[2] ? " rec" : "") + '" type="button" data-k="' + o[0] + '" aria-pressed="' + on + '">' + (q.right && o[3] ? "<span>" + o[1] + "</span><small class=\"side\">" + o[3] + "</small>" : q.flip && o[3] ? "<span>" + o[3] + "</span><small class=\"side\">" + o[1] + "</small>" : "<span>" + o[1] + (o[3] ? "<small>" + o[3] + "</small>" : "") + "</span>") + "</button>";
      }).join("") + "</div>" + (q.opts.some(function (o) { return o[2]; }) ? '<p class="legend"><i></i>Our suggestion</p>' : "");
    }
    if (q.kind === "text") return '<input class="txt" id="tow" type="text" maxlength="120" placeholder="' + q.ph + '" value="' + esc(S.tow || "") + '" autocomplete="off"><br><button class="lnk skip" type="button" data-act="skip">Skip this question</button>';
    if (q.kind === "size") {
      var i0 = S.sizeI !== undefined ? S.sizeI : 7, v = i0 / (NSTOP - 1) * 100, ft = ftOf(i0), band = bandOf(ft), touched = S.size !== undefined && S.sizeI !== undefined;
      var ticks = ""; for (var t = 0; t < NSTOP; t++) ticks += '<i class="tk' + (STOPS[t] % 1 && t > 0 && t < NSTOP - 1 ? "" : " ft") + '" style="left:' + t / (NSTOP - 1) * 100 + '%"></i>';
      var z = function (a, b, name, r) { return '<span style="left:' + (a + b) / 2 / (NSTOP - 1) * 100 + '%"><b>' + name + "</b>" + r + "</span>"; };
      return '<div class="read"><b id="rd">' + (touched ? ftLabel(ft) : "—") + '</b><span id="rd2">' + (touched ? BANDN[band] : "Drag the slider") + '</span></div>' +
        '<div class="sp ca' + (touched ? "" : " untouched") + '" id="road" style="--v:' + v / 100 + ';--s:' + (.78 + v / 100 * .5) + '" aria-label="Caravan length" aria-valuetext="' + ftLabel(ft) + '"><div class="road"><i class="trav"></i><span class="van">' + VAN + '</span></div>' + ticks + '</div>' +
        '<div class="lbls">' + z(0, 5, "Compact", "17′09″ – 20′") + z(6, 9, "Mid-size", "20′06″ – 22′") + z(10, NSTOP - 1, "Spacious", "22′06″ – 23′11″") + "</div>";
    }
    if (q.kind === "nights") {   /* a stop scale: stops are [key, long label, short label] */
      var st = q.stops, bi = st.map(function (b) { return b[0]; }).indexOf(S[q.id]), top = st.length - 1;
      return '<div class="read"><b id="rd">' + (bi > -1 ? st[bi][1] : "—") + '</b><span id="rd2">' + (bi > -1 ? "" : "Pick a range") + '</span></div>' +
        '<div class="bsc" id="bsc" role="radiogroup" aria-label="' + esc(q.q) + '" style="--f:' + (bi > -1 ? bi / top : 0) + '"><div class="bt"><i class="bf"></i></div>' + st.map(function (s2, k) {
          return '<label class="bs' + (k < bi ? " past" : "") + '" style="--p:' + k / top + '"><input type="radio" name="' + q.id + '" value="' + s2[0] + '"' + (k === bi ? " checked" : "") + '><span>' + s2[2] + "</span></label>";
        }).join("") + '</div>';
    }
    return "";
  }
  function question(q) {
    return '<div class="cols q"><section class="qcol"><h1 class="q">' + bind(q.q) + "</h1>" + (q.sub ? '<p class="qsub">' + q.sub + "</p>" : "") + '<div class="body">' + body(q) + "</div></section>" + pane(q.id) + "</div>";
  }

  /* ------------------------------------------------------------------ the details chat */
  var FIRST = function () { return ((S.chat && S.chat.v.name) || "").trim().split(/\s+/)[0] || "there"; };
  var CH = [
    { k: "name", q: function () { return "Your match is ready. Before I show you, what’s your name?"; }, type: "text", ph: "Full name", ok: function (v) { return v.trim().length > 1 ? "" : "Could you give me your name?"; } },
    { k: "email", q: function () { return "Nice to meet you, " + FIRST() + ". What’s the best email to send your match to?"; }, type: "email", ph: "you@example.com", ok: function (v) { return /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(v.trim()) ? "" : "That email doesn’t look right. Try again?"; } },
    { k: "phone", q: function () { return "And a mobile number, in case we need to reach you?"; }, type: "tel", ph: "Mobile number", ok: function (v) { return v.replace(/[^\d]/g, "").length >= 8 ? "" : "I need at least 8 digits."; } },
    { k: "state", q: function () { return "Which state are you in?"; }, chips: STATES },
    { k: "post", q: function () { return "What’s your postcode?"; }, type: "text", ph: "Postcode", ok: function (v) { return /^\d{4}$/.test(v.trim()) || (S.chat.v.state === "Outside Australia" && v.trim()) ? "" : "Postcodes are four digits."; } },
    { k: "heard", q: function () { return "How did you hear about Wonderland?"; }, chips: HEARD }
  ];
  function details() {
    return '<div class="cols"><section class="chatcol"><div class="chathead"><h1>We’ve found your caravan</h1><p>Chat to unlock it. It takes under a minute.</p></div><div class="thread" id="thread"></div><div class="reply" id="reply"></div><label class="mk"><input type="checkbox" id="mkt"' + (S.mkt === false ? "" : " checked") + '> Email me updates and offers</label></section>' + pane("details") + "</div>";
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
    c.v[step.k] = val; addMsg("me", val); c.i++;
    c.v.mkt = S.mkt === false ? "No thanks" : "Yes please"; save();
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
    var sc = function (c) { return c.p[k]; }, lo = Math.min.apply(null, lays.map(sc)), w = need();
    var why = [SUM[k], k === m.k && m.best ? "The best fit for your answers." : "A close second for your answers, and it offers layouts in your size."];
    if ((w.power || 0) >= 2) why.push(fe.solar + " of solar, " + fe.batt + " of lithium and a " + fe.inv + " inverter for time off grid.");
    else if ((w.water || 0) >= 2) why.push(fe.water + " of fresh water as standard, for long stays.");
    else why.push(lays.length + (m.n > lays.length ? " of " + m.n : "") + " layouts suggested for your size.");
    var KEYS = [["solar", "Solar"], ["batt", "Lithium"], ["inv", "Inverter"], ["water", "Fresh water"]];
    var num = function (s) { return String(s).match(/\d+/g).reduce(function (x, y) { return x + +y; }, 0); };
    var tag = '<img src="assets/img/price-tag.png" alt="">', chip = function (b) { return ' <span class="mb">' + b + "</span>"; };
    var exp = '<button class="btn ghost" type="button" data-act="' + (S.lays ? "models" : "lays") + '">' + (S.lays ? "See the other models" : "Explore layouts") + "</button>";
    var cta = (S.next === "info" ? '<p class="sent"><b>Check your inbox.</b> We’ll email your match and the full specifications.</p>'
      : S.next === "price" ? '<a class="btn" href="compact.html">Get firm pricing</a>'
      : '<a class="btn" href="compact.html">See one in the flesh</a>') + exp;
    var pl = plansFor(S.type, sz()), others = PREF.filter(function (o) { return o !== k && Object.keys(pl).some(function (c) { return pl[c].p[o]; }); });
    var more;
    if (S.lays) {
      more = '<div class="mh2"><h2>Layouts for your ' + M.nm + '</h2><button class="lnk" type="button" data-act="models">See the other models</button></div><div class="mgrid">' + lays.map(function (p) {
        return '<div class="lc"><span class="lp"><img src="assets/img/build/plans/' + p.code + '.webp" alt="Floorplan ' + esc(p.code) + '"></span><span class="lr"><span class="lt"><b class="mn">' + lenOf(p.code) + '</b><span class="mt">' + esc(p.code) + '</span><span class="mt">' + esc(INFO[p.bed].name) + '</span><span class="ms">' + bind(esc(p.desc || INFO[p.bed].detail)) + '</span></span><span class="mp">' + tag + "<b>" + money(sc(p)) + "</b></span></span></div>";
      }).join("") + "</div>";
    } else {
      more = '<div class="mh2"><h2>Check-out our other models as well.</h2></div><div class="mgrid">' + others.map(function (o) {
        var O = MODELS[o], d = minPrice(o) - lo, gain = [], lose = [];
        KEYS.forEach(function (x) { var p = num(O.fe[x[0]]), q = num(fe[x[0]]), line = "<li><b>" + x[1] + "</b> " + esc(fe[x[0]]) + " → " + esc(O.fe[x[0]]) + "</li>"; if (p > q) gain.push(line); else if (p < q) lose.push(line); });
        O.bd.forEach(function (b) { if (M.bd.indexOf(b) < 0) gain.push("<li>" + BDTXT[b] + "</li>"); });
        M.bd.forEach(function (b) { if (O.bd.indexOf(b) < 0) lose.push("<li>" + BDTXT[b] + "</li>"); });
        var isGain = d > 0, main = isGain ? gain : lose, rest = isGain ? lose : gain;
        if (!main.length && rest.length) { main = rest; rest = []; isGain = !isGain; }
        var head = (d > 0 ? "+ " : "− ") + money(Math.abs(d)) + ", but you <em>" + (isGain ? "Gain" : "Lose") + "</em> :";
        return '<button class="mc" type="button" data-m="' + o + '"><span class="mh"><b class="mn">' + O.nm + "</b>" + O.bd.map(function (b) { return '<span class="bd">' + b + "</span>"; }).join("") + '</span><span class="mt">' + O.tag + '</span><span class="md">' + head + '</span><ul class="mg">' + main.join("") + "</ul>" +
          (rest.length ? '<span class="ma">You would also ' + (isGain ? "lose" : "gain") + ": " + rest.map(function (x) { return x.replace(/<[^>]+>/g, ""); }).join("; ").replace(/ (\S+)$/, "&nbsp;$1") + "</span>" : "") + '<span class="mp">' + tag + "<b>" + money(minPrice(o)) + "</b></span></button>";
      }).join("") + "</div>";
    }
    var spec = function (v, l) { return "<div><b>" + v + "</b><span>" + l + "</span></div>"; };
    return '<div class="rv"><div class="hero"><div class="vl"><div class="pic"><img class="van" src="assets/img/home/range/' + k + '-side.webp?v=11" alt="' + M.nm + '"></div>' +
      '<div class="dg">' + spec(fe.solar, "Solar") + spec(fe.batt, "Lithium") + spec(fe.inv, "Inverter") + spec(fe.water.split(" ")[0], "Fresh Water") + "</div></div>" +    '<div class="info"><p class="pre">' + (k === m.k && m.best ? "Your caravan is" : "Also a great fit") + '</p><h1 class="nm">' + M.nm + '</h1><p class="tg">' + M.tag + M.bd.map(chip).join("") + '</p><ul class="why">' + why.map(function (x) { return "<li>" + bind(x) + "</li>"; }).join("") + "</ul>" +
      '<div class="price"><small>Starting from</small><div class="pr">' + tag + "<b>" + money(lo) + "</b></div><em>incl. GST, for your suggested layouts</em></div><div class=\"cta\">" + cta + "</div></div></div>" +
      '<div class="more">' + more + "</div></div>";
  }

  /* ------------------------------------------------------------------ chrome and navigation */
  function chrome() {
    var id = STEPS[cur], q = Q[QID.indexOf(id)], gate = id === "details" || id === "match";
    $("#back").classList.toggle("hide", cur === 0 || id === "match");
    var pn = QID.indexOf(id); $("#progbar").style.width = (gate ? 100 : pn / Q.length * 100) + "%";
    var kind = q && q.kind;
    $("#hint").textContent = id === "details" ? "We only use your details to reveal your match and follow up." : kind === "size" ? "Drag the slider, then press Next." : kind === "nights" ? "Pick a range, then press Next." : kind === "text" ? "Type it in, or skip." : "";
    var nx = $("#next"); nx.classList.toggle("hide", gate);
    nx.disabled = kind === "choice" || kind === "size" || kind === "nights" ? !answered(id) : false;
    nx.innerHTML = (q && q.last ? "See my match" : "Next") + ARROW;
    document.body.classList.toggle("revealed", id === "match");
  }
  function go(id, push) {
    var i = STEPS.indexOf(id); if (i < 0) i = 0; if (i > reach()) i = reach();
    if (STEPS[i] === "people" && S.type === "couples") i += i > cur ? 1 : -1;   /* couples skip the people step, in both directions */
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
      var road = $("#road"); if (!road) return;
      road._v = S.sizeI !== undefined ? S.sizeI : 6;
      drag(road, NSTOP, false, function (i) {
        var x = i / (NSTOP - 1); road._v = i; var ft = ftOf(i), band = bandOf(ft); S.sizeI = i; S.ft = ft; if (S.size !== band) { S.size = band; clearLater(); } else if (S.size === undefined) S.size = band;
        road.classList.remove("untouched"); road.style.setProperty("--v", x); road.style.setProperty("--s", .78 + x * .5); road.setAttribute("aria-valuetext", ftLabel(ft));
        $("#rd").textContent = ftLabel(ft); $("#rd2").textContent = BANDN[band]; save(); chrome();
      });
    } else if (q.kind === "nights") {
      var bsc = $("#bsc"); if (!bsc) return;
      $$("#bsc input").forEach(function (inp) {
        inp.addEventListener("change", function () {
          var v = inp.value, k = q.stops.map(function (b) { return b[0]; }).indexOf(v);
          S[q.id] = v; clearLater(); save();
          bsc.style.setProperty("--f", k / (q.stops.length - 1));
          $$("#bsc .bs").forEach(function (l, j) { l.classList.toggle("past", j < k); });
          $("#rd").textContent = q.stops[k][1]; $("#rd2").textContent = ""; chrome();
        });
      });
    }
  }
  /* pointer and keyboard for a div slider. n = number of stops (0 = continuous); pick = choose the block under the pointer */
  function drag(el, n, pick, apply) {
    el.tabIndex = 0; el.setAttribute("role", "slider");
    var at = function (e) { var r = el.getBoundingClientRect(), x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)); return n ? (pick ? Math.min(n - 1, Math.floor(x * n)) : Math.round(x * (n - 1))) : x; }, on = false;
    el.addEventListener("pointerdown", function (e) { on = true; el.setPointerCapture(e.pointerId); apply(at(e)); });
    el.addEventListener("pointermove", function (e) { if (on) apply(at(e)); });
    el.addEventListener("pointerup", function () { on = false; });
    el.addEventListener("keydown", function (e) {
      var d = e.key === "ArrowRight" || e.key === "ArrowUp" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -1 : 0; if (!d) return; e.preventDefault();
      var c = el._v === undefined ? (n ? -1 : .5) : el._v;
      apply(n ? Math.min(n - 1, Math.max(0, c + d)) : Math.min(1, Math.max(0, c + d * .02)));
    });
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
    if (id === "tow") { S.tow = ($("#tow") ? $("#tow").value : "").trim(); clearLater(); }
    if (id === "size" && S.size === undefined) return;
    save();
    if (answered(id)) go(STEPS[cur + 1]);
  }

  /* ------------------------------------------------------------------ events */
  var still = function () { var v = $(".pic .van"); if (v) v.style.animation = "none"; };   /* swapping the cards below must not make the van drive in again */
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-k],[data-go],[data-m],[data-act],[data-chip]"); if (!t) return;
    if (t.dataset.go) { go(t.dataset.go); return; }
    if (t.dataset.chip !== undefined) { if (S.chat && CH[S.chat.i]) chatAnswer(t.dataset.chip); return; }
    if (t.dataset.m) { S.model = t.dataset.m; save(); $("#view").innerHTML = reveal(); return; }
    if (t.dataset.act === "models") { S.lays = false; save(); $("#view").innerHTML = reveal(); still(); return; }
    if (t.dataset.act === "lays") { S.lays = true; save(); $("#view").innerHTML = reveal(); still(); return; }
    if (t.dataset.act === "again") { S = {}; save(); go("type"); return; }
    if (t.dataset.act === "skip") { S.tow = ""; clearLater(); save(); go(STEPS[cur + 1]); return; }
    if (t.dataset.k && $("#opts") && $("#opts").contains(t)) choose(t.dataset.k);
  });
  document.addEventListener("change", function (e) { if (e.target.id === "mkt") { S.mkt = e.target.checked; save(); } });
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
  window.WLFind = { set: function (o) { S = o; save(); }, go: function (id) { go(id, false); }, match: match };   /* handy for previews and tests/match.test.js */
  /* ?preview jumps straight to the reveal with a sample set of answers, so it can be looked at without the quiz. Optional: &type=family and &model=amaroo|hornet|solara|xtr */
  if (/[?&]preview\b/.test(location.search)) {
    var qp = function (k) { var m = location.search.match(new RegExp("[?&]" + k + "=([a-z]+)")); return m ? m[1] : ""; };
    S = { type: qp("type") === "family" ? "family" : "couples", people: "4", size: "mid", nights: "n1", off: "maybe", terr: "mixed", style: "offroad", build: "any", tow: "Toyota LandCruiser 300", have: "none", when: "m6", next: "price", lead: true, seen: true };
    if (MODELS[qp("model")]) S.model = qp("model");
    save(); if (!location.hash) history.replaceState(null, "", location.search + "#match");
  }
  go((location.hash || "").slice(1) || "type", false);
})();
