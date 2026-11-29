/* Find your Caravan (desktop), v2: the caravan is GATED. The questions show no caravan pictures. After the last question the visitor sees
   "We've found your match" and a details form; only then is the matched model revealed, with suggested layouts.
   Data comes from build-data.js (the live configurator, read 2026-10-12): which beds and layouts exist for a type and size, and each layout's starting price per model.
   The model is not asked for: it is matched from the answers, among models that actually offer a fitting layout. */
(function () {
  if (window.innerWidth < 901) return;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var money = function (n) { return "$" + Math.round(n).toLocaleString("en-AU"); };
  var PLANS = window.WL_PLANS, INFO = window.WL_BED_INFO, ORDER = window.WL_BED_ORDER;

  /* ------------------------------------------------------------------ line art (no caravan photos before the reveal) */
  var P = '<circle cx="0" cy="-35" r="6"/><path d="M-11-2v-12a11 11 0 0 1 22 0v12a2 2 0 0 1-2 2h-18a2 2 0 0 1-2-2z"/>';
  var A = {
    couples: '<svg viewBox="0 0 72 64"><path d="M36 15c-5.4-3.9-8.6-6.5-8.6-10a4.5 4.5 0 0 1 8.6-1.9 4.5 4.5 0 0 1 8.6 1.9c0 3.5-3.2 6.1-8.6 10z"/><g transform="translate(20 62)">' + P + '</g><g transform="translate(52 62)">' + P + '</g></svg>',
    family: '<svg viewBox="0 0 72 64"><g transform="translate(14 62)">' + P + '</g><g transform="translate(58 62)">' + P + '</g><g transform="translate(36 62) scale(.66)">' + P + '</g></svg>',
    easy: '<svg viewBox="0 0 80 64"><path d="M10 58L31 8h18l21 50z"/><path d="M40 12v6M40 26v8M40 42v12"/><path d="M4 58h72"/></svg>',
    mixed: '<svg viewBox="0 0 80 64"><path d="M10 58C22 44 34 38 33 28 32 18 38 12 40 8h9c-2 6-6 12 0 20 5 8 16 14 24 30z"/><circle cx="26" cy="52" r="1.6"/><circle cx="48" cy="50" r="1.6"/><circle cx="56" cy="54" r="1.6"/><circle cx="38" cy="44" r="1.6"/><path d="M4 58h72"/></svg>',
    rugged: '<svg viewBox="0 0 80 64"><path d="M4 56L26 20l10 16 12-24 28 44z"/><path d="M26 20l5 9 5-5M48 12l6 11-6-3-5 5"/><path d="M4 58h72"/></svg>',
    arrow: '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>',
    check: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    lock: '<svg viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/></svg>'
  };
  function van(w) {   /* a plain outline caravan, longer for a longer size: an icon, not the product */
    return '<svg style="width:' + Math.round(w * .75 + 14) + '%" viewBox="0 0 ' + (w + 70) + ' 56"><path d="M8 40V20a8 8 0 0 1 8-8h' + (w + 6) + 'a22 22 0 0 1 20 12l6 16"/><path d="M8 40h' + (w + 46) + 'M' + (w + 46) + ' 40l14 0"/><rect x="20" y="22" width="14" height="10" rx="2"/><rect x="42" y="22" width="14" height="10" rx="2"/><circle cx="' + (w * .6 + 14) + '" cy="42" r="7"/><circle cx="' + (w * .6 + 32) + '" cy="42" r="7"/></svg>';
  }
  function bedSVG(k) {   /* a top-down bed pictogram; orange = bedside tables and storage chests */
    var king = k.indexOf("king") === 0, ew = k === "queen-ew", w = king ? 62 : 54, x = 60 - w / 2, o = "";
    if (ew) {
      o = '<rect x="12" y="24" width="96" height="44" rx="4" class="bd"/><rect x="92" y="30" width="10" height="14" rx="3" class="pl"/><rect x="92" y="48" width="10" height="14" rx="3" class="pl"/><rect x="108" y="20" width="9" height="52" rx="2" class="ac"/>';
    } else {
      o = '<rect x="' + x + '" y="12" width="' + w + '" height="72" rx="4" class="bd"/><rect x="' + (x + 6) + '" y="18" width="' + (w / 2 - 9) + '" height="12" rx="3" class="pl"/><rect x="' + (x + w / 2 + 3) + '" y="18" width="' + (w / 2 - 9) + '" height="12" rx="3" class="pl"/>';
      var t = function (px) { return '<rect x="' + px + '" y="14" width="12" height="12" rx="2" class="ac"/>'; }, c = function (px) { return '<rect x="' + px + '" y="14" width="12" height="28" rx="2" class="ac"/>'; };
      if (k === "king-table") o += t(x + w + 6); else if (k === "king-chest") o += c(x + w + 6);
      else if (k === "queen-dual-table") o += t(x - 18) + t(x + w + 6); else if (k === "queen-dual-chest") o += c(x - 18) + c(x + w + 6);
      else if (k === "queen-chest-table") o += c(x - 18) + t(x + w + 6);
      else if (k === "king-lift") o += '<path d="M60 56V42M54 48l6-6 6 6" class="up"/>';
    }
    return '<svg viewBox="0 0 120 90">' + o + '</svg>';
  }

  /* ------------------------------------------------------------------ content */
  var WHO = { couples: { h: "Couples", d: "Two of us, our own pace." }, family: { h: "Family", d: "The whole crew, bunks and all." } };
  var KIDS = { "1": { h: "One child", d: "One bunk." }, "2": { h: "Two children", d: "Two bunks." }, "3": { h: "Three children", d: "Three bunks." }, "4": { h: "Four or more", d: "Four to six bunks." } };
  var TERR = {
    easy:   { h: "Easy going", d: "Sealed roads, caravan parks and the odd gravel stretch.", score: { amaroo: 3, solara: 2, hornet: 1, xtr: 0 }, why: "Comfortable on sealed roads and well-made dirt, with off-road strength in reserve." },
    mixed:  { h: "Dirt roads and parks", d: "Gravel, corrugations, national parks and bush camps.", score: { hornet: 3, solara: 2, amaroo: 2, xtr: 1 }, why: "Rugged enough for gravel, corrugations and bush camps, week after week." },
    rugged: { h: "Remote and rugged", d: "Outback tracks, river crossings and weeks off grid.", score: { xtr: 3, hornet: 2, solara: 1, amaroo: 0 }, why: "Built for remote tracks and long stretches away from anything." }
  };
  var SIZES = { compact: { h: "Compact", r: "17′09″ – 20′", w: 44 }, mid: { h: "Mid-size", r: "20′06″ – 22′", w: 70 }, spacious: { h: "Spacious", r: "22′06″ – 24′", w: 96 } };
  var MODELS = {
    amaroo: { nm: "Amaroo", tag: "Classic off-road",   fe: { solar: "600W",  batt: "300Ah", inv: "2000W",  water: "200L" } },
    hornet: { nm: "Hornet", tag: "Rugged off-road",    fe: { solar: "800W",  batt: "400Ah", inv: "2600W",  water: "200L" } },
    solara: { nm: "Solara", tag: "Composite off-road", fe: { solar: "1000W", batt: "400Ah", inv: "3000VA", water: "200L" } },
    xtr:    { nm: "XTR",    tag: "Extreme off-road",   fe: { solar: "1000W", batt: "900Ah", inv: "5000VA", water: "200L" } }
  };
  var PREF = ["amaroo", "hornet", "solara", "xtr"];
  var ICON = {
    solar: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/></svg>',
    batt: '<svg viewBox="0 0 24 24"><rect x="3" y="7" width="16" height="10" rx="2.2"/><path d="M21.5 10.5v3M7 10.5v3M10.5 10.5v3M14 10.5v3"/></svg>',
    inv: '<svg viewBox="0 0 24 24"><path d="M13 2.5L5 13.5h6l-1 8 8-11h-6z"/></svg>',
    water: '<svg viewBox="0 0 24 24"><path d="M12 3c3 4 6 7 6 11a6 6 0 0 1-12 0c0-4 3-7 6-11z"/></svg>'
  };
  var STATES = ["VIC", "NSW", "QLD", "SA", "WA", "TAS", "NT", "ACT", "Outside Australia"];
  var HEARD = ["Google", "Social media", "YouTube", "Radio", "Friend or referral", "TV", "Billboard", "Magazine", "Ambassador", "Wonderland event or show", "Other"];
  var LABEL = { who: "Who", kids: "Kids", travel: "Travel", size: "Size", bed: "Bed", details: "Your details", match: "Your match" };

  /* ------------------------------------------------------------------ data helpers */
  var plansFor = function (type, size) { return PLANS[type + "|" + size] || {}; };
  function lenOf(code) { var m = String(code).match(/^(\d\d)(\d\d)/); return m ? (m[2] === "00" ? m[1] + "′" : m[1] + "′" + m[2] + "″") : ""; }
  function bedsFor(type, size) {
    var pl = plansFor(type, size), n = {};
    Object.keys(pl).forEach(function (c) { n[pl[c].bed] = (n[pl[c].bed] || 0) + 1; });
    return ORDER.filter(function (k) { return n[k]; }).map(function (k) { return { key: k, info: INFO[k] }; });
  }
  function fromPrice(type, size) {
    var pl = plansFor(type, size), lo = Infinity;
    Object.keys(pl).forEach(function (c) { for (var m in pl[c].p) lo = Math.min(lo, pl[c].p[m]); });
    return lo === Infinity ? null : lo;
  }
  function modelRank() {
    var sc = TERR[S.terr].score;
    return PREF.map(function (k) { return { k: k, s: (sc[k] || 0) + (S.who === "couples" && k === "solara" ? 1 : 0) }; }).sort(function (a, b) { return b.s - a.s || PREF.indexOf(a.k) - PREF.indexOf(b.k); });
  }
  /* the match: the best-ranked model that offers a layout fitting the answers; if nothing fits exactly, the closest (same bed, then any bed) */
  function match() {
    var pl = plansFor(S.who, S.size), want = S.who === "family" ? parseInt(S.kids || "2", 10) : 0, r = modelRank();
    var ok = function (p, lvl) { return (lvl > 1 || p.bed === S.bed) && (lvl > 0 || !want || (want >= 4 ? p.bunks >= 4 : p.bunks === want)); };
    for (var lvl = 0; lvl < 3; lvl++) {
      for (var i = 0; i < r.length; i++) {
        var list = Object.keys(pl).filter(function (c) { return pl[c].p[r[i].k] && ok(pl[c], lvl); }).map(function (c) { var o = { code: c }; for (var k in pl[c]) o[k] = pl[c][k]; return o; });
        if (list.length) {
          list.sort(function (a, b) { return (a.bunks === want ? 0 : 1) - (b.bunks === want ? 0 : 1) || a.p[r[i].k] - b.p[r[i].k] || a.code.localeCompare(b.code, undefined, { numeric: true }); });
          return { k: r[i].k, best: i === 0, level: lvl, layouts: list.slice(0, 3), n: list.length, others: r.filter(function (x, j) { return j !== i; }).map(function (x) { return x.k; }) };
        }
      }
    }
    return null;
  }

  /* ------------------------------------------------------------------ state */
  var KEY = "wl-find2", S = {};
  try { S = JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch (e) { S = {}; }
  var save = function () { try { sessionStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  var steps = function () { return S.who === "family" ? ["who", "kids", "travel", "size", "bed", "details", "match"] : ["who", "travel", "size", "bed", "details", "match"]; };
  var answered = function (id) { return id === "who" ? !!S.who : id === "kids" ? !!S.kids : id === "travel" ? !!S.terr : id === "size" ? !!S.size : id === "bed" ? !!S.bed : id === "details" ? !!S.lead : id === "match" ? !!(S.lead && S.seen) : false; };
  function reach() { var s = steps(); for (var i = 0; i < s.length; i++) if (!answered(s[i]) && s[i] !== "match") return i; return s.length - 1; }
  var cur = 0, busy = null;

  /* ------------------------------------------------------------------ views */
  function iconCard(k, svg, h, p, on, cls, extra) {
    return '<button class="opt ico' + (cls ? " " + cls : "") + (on ? " on" : "") + '" type="button" data-k="' + k + '"><span class="art">' + svg + '</span><span class="cap"><span><h3>' + h + '</h3><p>' + p + '</p>' + (extra || "") + '</span><span class="go">' + A.arrow + '</span></span></button>';
  }
  function head(id, title, sub) {
    var s = steps(), n = s.indexOf(id), chips = [];
    s.slice(0, n).forEach(function (sid) {
      var v = { who: S.who && WHO[S.who].h, kids: S.kids && KIDS[S.kids].h, travel: S.terr && TERR[S.terr].h, size: S.size && SIZES[S.size].h, bed: S.bed && (INFO[S.bed].name + " " + INFO[S.bed].len) }[sid];
      if (v) chips.push([sid, { who: "Travelling as", kids: "Kids", travel: "Roads", size: "Size", bed: "Bed" }[sid], v]);
    });
    return '<p class="eyebrow">Step ' + (n + 1) + ' of ' + s.length + '</p><h1>' + title + '</h1>' + (sub ? '<p class="sub">' + sub + '</p>' : "") +
      '<div class="chips">' + chips.map(function (c) { return '<button class="chip" type="button" data-go="' + c[0] + '">' + c[1] + ': <b>' + esc(c[2]) + '</b></button>'; }).join("") + '</div>';
  }
  var V = {
    who: function () {
      return head("who", "Who’s coming along?", "Tell us who you’ll be travelling with and we’ll narrow the range to what suits you.") +
        '<div class="grid g2 tall" id="opts">' + Object.keys(WHO).map(function (k) { return iconCard(k, A[k], WHO[k].h, WHO[k].d, S.who === k, "big"); }).join("") + "</div>";
    },
    kids: function () {
      return head("kids", "How many children?", "We’ll look for layouts with the right number of bunks.") +
        '<div class="grid g4 tall" id="opts">' + Object.keys(KIDS).map(function (k) {
          var dots = ""; for (var i = 0; i < Math.min(+k, 3); i++) dots += "<i></i>";
          return iconCard(k, '<span class="dots">' + dots + (k === "4" ? "<b>+</b>" : "") + "</span>", KIDS[k].h, KIDS[k].d, S.kids === k);
        }).join("") + "</div>";
    },
    travel: function () {
      return head("travel", "Where will you take it?", "Pick the one that sounds most like your trips. It tells us how tough your caravan needs to be.") +
        '<div class="grid g3 tall" id="opts">' + Object.keys(TERR).map(function (k) { return iconCard(k, A[k], TERR[k].h, TERR[k].d, S.terr === k); }).join("") + "</div>";
    },
    size: function () {
      return head("size", "Choose your size", "Pick the length that feels right. You can come back and change it.") +
        '<div class="grid g3 tall" id="opts">' + Object.keys(SIZES).map(function (k) {
          var z = SIZES[k], p = fromPrice(S.who, k);
          return iconCard(k, van(z.w), z.h, z.r, S.size === k, "", p ? '<p class="from">From <b>' + money(p) + "</b></p>" : "");
        }).join("") + "</div>";
    },
    bed: function () {
      var beds = bedsFor(S.who, S.size), out = "", grp = "";
      beds.forEach(function (b) {
        if (b.info.group !== grp) { grp = b.info.group; out += '<div class="grp" style="grid-column:1/-1">' + grp + "</div>"; }
        out += '<button class="opt bed' + (S.bed === b.key ? " on" : "") + '" type="button" data-k="' + b.key + '"><span class="art">' + bedSVG(b.key) + "</span>" +
          '<span class="cap"><h3>' + esc(b.info.name) + '</h3><span class="len">' + b.info.len + "</span><p>" + esc(b.info.detail) + "</p></span></button>";
      });
      return head("bed", "Choose your bed setup", "Orange marks the bedside tables and storage chests.") + '<div class="grid g3" id="opts" style="margin-top:0">' + out + "</div>";
    },
    details: function () {
      var m = match(), F = function (id, l, type, extra) {
        return '<div class="fld' + (extra || "") + '" data-k="' + id + '"><label for="f_' + id + '">' + l + ' *</label>' +
          (type === "state" ? '<select id="f_' + id + '"><option value="">Select state</option>' + STATES.map(function (s) { return "<option>" + s + "</option>"; }).join("") + "</select>"
            : type === "heard" ? '<select id="f_' + id + '"><option value="">Select an option</option>' + HEARD.map(function (s) { return "<option>" + s + "</option>"; }).join("") + "</select>"
            : '<input id="f_' + id + '" type="' + type + '" autocomplete="off">') + '<span class="er"></span></div>'; };
      var ans = [["Travelling as", WHO[S.who].h]].concat(S.kids ? [["Children", KIDS[S.kids].h]] : [], [["Roads", TERR[S.terr].h], ["Size", SIZES[S.size].h + " · " + SIZES[S.size].r], ["Bed", INFO[S.bed].name + " " + INFO[S.bed].len]]);
      return '<p class="eyebrow">Your match is ready</p><h1>We’ve found your caravan</h1><p class="sub">Enter your details and we’ll reveal the Wonderland that fits how you travel, with layouts to suit.</p>' +
        '<div class="gate"><aside class="locked"><div class="lk">' + A.lock + "</div><h3>Locked until you’re in</h3>" +
        '<div class="ghosts"><span></span><span></span><span></span></div>' +
        '<ul class="found"><li><b>1</b> model matched to how you travel</li><li><b>' + m.layouts.length + (m.n > m.layouts.length ? "+" : "") + "</b> " + (m.layouts.length === 1 ? "layout" : "layouts") + " that fit your answers</li><li><b>+</b> starting prices and full specs</li></ul>" +
        "<dl>" + ans.map(function (r) { return '<div class="r"><dt>' + r[0] + "</dt><dd>" + esc(r[1]) + "</dd></div>"; }).join("") + "</dl></aside>" +
        '<form class="form" id="qf" novalidate><h3 class="fh">Where should we send your match?</h3>' +
        F("name", "Full name", "text", " w2") + F("email", "Email address", "email") + F("phone", "Phone number", "tel") + F("state", "State", "state") + F("post", "Postcode", "text") + F("heard", "How you heard about us", "heard", " w2") +
        '<label class="chk w2"><input type="checkbox" id="f_mkt"><span>I’d like to receive marketing emails from Wonderland RV.</span></label>' +
        '<label class="chk w2"><input type="checkbox" id="f_terms"><span>I accept the <a href="#" onclick="return false">terms and conditions</a> and the <a href="#" onclick="return false">privacy policy</a>.</span></label><span class="er w2" id="er_terms"></span>' +
        '<button class="btn" type="submit">Reveal my match' + A.arrow + '</button><p class="fine">By submitting you agree to be contacted by Wonderland RV about your enquiry. Nothing is sent from this preview yet.</p></form></div>';
    },
    match: function () {
      var m = match(), k = S.model && MODELS[S.model] ? S.model : m.k, M, fe, lays, sc;
      lays = m.layouts.filter(function (c) { return c.p[k]; });
      if (!lays.length) { k = m.k; lays = m.layouts; }
      M = MODELS[k]; fe = M.fe; sc = function (c) { return c.p[k]; };
      var why = [
        "<b>" + TERR[S.terr].h + ".</b> " + TERR[S.terr].why,
        "<b>" + M.tag + ".</b> " + (k === m.k && m.best ? "The best fit for how you travel." : "A close second for how you travel, and it offers your layouts."),
        "<b>" + SIZES[S.size].h + " " + (S.who === "family" ? "family" : "couples") + ".</b> " + (m.level === 0 ? lays.length + (m.n > lays.length ? "+" : "") + " layout" + (lays.length === 1 ? "" : "s") + " with your bed setup" + (S.kids ? " and bunk count" : "") + "." : "Closest layouts in your size" + (m.level === 1 ? " with your bed setup." : "."))
      ];
      var spec = function (ic, v, l) { return '<div class="spec">' + ICON[ic] + "<b>" + v + "</b><span>" + l + "</span></div>"; };
      var pl = plansFor(S.who, S.size), alts = m.others.filter(function (o) { return Object.keys(pl).some(function (c) { return pl[c].p[o]; }); });
      var lo = Math.min.apply(null, lays.map(sc));
      return '<p class="eyebrow">Your match</p><h1>Your ideal caravan</h1><div class="reveal"><div><div class="stagecard"><span class="badge">' + (k === m.k && m.best ? "Your best match" : "Also a great fit") + '</span><img class="van" src="assets/img/build/model-' + k + '.webp" alt="' + M.nm + '"><div class="floor"></div></div></div>' +
        '<div><div class="mname">' + M.nm + '</div><div class="mtag">' + M.tag + '</div><ul class="why">' + why.map(function (w) { return "<li>" + w + "</li>"; }).join("") + "</ul>" +
        '<div class="specs">' + spec("solar", fe.solar, "Solar") + spec("batt", fe.batt, "Lithium") + spec("inv", fe.inv, "Inverter") + spec("water", fe.water, "Fresh water") + "</div>" +
        '<div class="price"><small>Starting from</small><b>' + money(lo) + "</b><em>incl. GST, for your suggested layouts</em></div>" +
        '<div class="cta"><a class="btn" href="wonderland-experience.html#dealers">Find a dealer' + A.arrow + '</a><a class="btn ghost" href="contact.html">Talk to us</a><button class="lnk" type="button" data-act="again">Start again</button></div></div></div>' +
        '<h2 class="h2">Suggested layouts</h2><div class="grid g3 lays">' + lays.map(function (p, i) {
          return '<div class="opt plan show" style="animation-delay:' + (0.15 + i * 0.12) + 's"><span class="pic"><img src="assets/img/build/plans/' + p.code + '.webp" alt="Floorplan ' + esc(p.code) + '"></span>' +
            '<span class="cap"><h3>' + lenOf(p.code) + '</h3><span class="code">' + esc(p.code) + " · " + esc(INFO[p.bed].name) + "</span><p>" + esc(p.desc || INFO[p.bed].detail) + '</p><p class="from">From <b>' + money(sc(p)) + "</b></p></span></div>";
        }).join("") + "</div>" +
        (alts.length ? '<h2 class="h2 sm">Also worth a look</h2><div class="altrow">' + alts.map(function (a) { return '<button class="alt" type="button" data-m="' + a + '"><img src="assets/img/build/model-' + a + '.webp" alt=""><span><b>' + MODELS[a].nm + "</b><span>" + MODELS[a].tag + "</span></span></button>"; }).join("") + "</div>" : "");
    }
  };
  var HINT = { who: "Tap an option to continue.", kids: "Tap an option to continue.", travel: "Tap an option to continue.", size: "Tap a size to continue.", bed: "Tap a bed setup to continue.", details: "Your details are only used to reveal your match and follow up.", match: "Not quite right? Start again, it takes a minute." };

  /* ------------------------------------------------------------------ chrome */
  function drawSteps() {
    var s = steps(), rch = reach();
    $("#steps").innerHTML = s.map(function (id, i) {
      var st = i < cur ? "is-done" : i === cur ? "is-on" : "";
      return (i ? '<li class="stl' + (i <= cur ? " is-done" : "") + '"><i></i></li>' : "") +
        '<li class="stp ' + st + '"' + (i < cur && i <= rch && id !== "match" && id !== "details" ? ' data-go="' + id + '" role="button" tabindex="0"' : "") + '><span class="n">' + (i < cur ? A.check : i + 1) + '</span><span class="t">' + LABEL[id] + "</span></li>";
    }).join("");
  }
  function chrome() {
    var s = steps(), id = s[cur], last = id === "match" || id === "details";
    $("#back").classList.toggle("hide", cur === 0 || id === "match");
    $("#hint").textContent = HINT[id] || "";
    var nx = $("#next"); nx.classList.toggle("hide", last); nx.disabled = !answered(id); nx.innerHTML = "Continue" + A.arrow;
    document.body.classList.toggle("revealed", id === "match");
    drawSteps();
  }

  /* ------------------------------------------------------------------ navigation */
  function go(id, push) {
    var s = steps(), i = s.indexOf(id); if (i < 0) i = 0; if (i > reach()) i = reach();
    clearTimeout(busy); cur = i;
    if (push !== false && location.hash !== "#" + s[i]) history.pushState(null, "", "#" + s[i]);
    render();
  }
  function render() {
    var s = steps(), id = s[cur], view = $("#view"); window.scrollTo(0, 0);
    if (id === "match" && !S.seen) {
      view.innerHTML = '<div class="finding stepin"><div class="ring"></div><h2>Revealing your caravan</h2><p>Matching your answers to the Wonderland range…</p></div>'; chrome();
      busy = setTimeout(function () { S.seen = true; save(); if (steps()[cur] === "match") render(); }, 2000); return;
    }
    view.innerHTML = '<div class="stepin' + (id === "match" || id === "details" ? " tight" : "") + '">' + V[id]() + "</div>"; chrome();
  }
  function choose(k) {
    var id = steps()[cur], clear = function () { delete S.lead; delete S.seen; delete S.model; };
    if (id === "who") { if (S.who !== k) { S.who = k; delete S.bed; delete S.kids; clear(); } }
    else if (id === "kids") { S.kids = k; clear(); }
    else if (id === "travel") { S.terr = k; clear(); }
    else if (id === "size") { if (S.size !== k) { S.size = k; delete S.bed; clear(); } }
    else if (id === "bed") { S.bed = k; clear(); }
    save();
    $$("#opts .opt").forEach(function (b) { b.classList.toggle("on", b.dataset.k === k); });
    chrome(); clearTimeout(busy); busy = setTimeout(next, 420);
  }
  function next() { var s = steps(); if (answered(s[cur])) go(s[cur + 1]); }

  /* ------------------------------------------------------------------ events */
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-k],[data-go],[data-m],[data-act]"); if (!t) return;
    if (t.dataset.go) { go(t.dataset.go); return; }
    if (t.dataset.m) { S.model = t.dataset.m; save(); $("#view").innerHTML = '<div class="stepin tight">' + V.match() + "</div>"; window.scrollTo(0, 0); return; }
    if (t.dataset.act === "again") { S = {}; save(); go("who"); return; }
    if (t.dataset.k && $("#opts") && $("#opts").contains(t)) choose(t.dataset.k);
  });
  document.addEventListener("keydown", function (e) { if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches(".stp[data-go]")) { e.preventDefault(); go(e.target.dataset.go); } });
  $("#next").addEventListener("click", function () { clearTimeout(busy); next(); });
  $("#back").addEventListener("click", function () { clearTimeout(busy); if (cur > 0) go(steps()[cur - 1]); });
  window.addEventListener("popstate", function () { go((location.hash || "").slice(1) || "who", false); });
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

  window.WLFind = { set: function (o) { S = o; save(); }, go: function (id) { go(id, false); } };   /* handy for previews */
  go((location.hash || "").slice(1) || "who", false);
})();
