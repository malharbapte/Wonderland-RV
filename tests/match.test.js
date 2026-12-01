/* Runs the real find5.js (with a fake page) and checks match() for every combination of answers.
   Run: node tests/match.test.js */
const fs = require("fs"), vm = require("vm"), path = require("path");
const root = path.join(__dirname, "..");

function fake() {                                   // any element: accepts any property, returns itself for any call
  const store = {};
  const el = new Proxy(function () {}, {
    get: (_, k) => k === Symbol.toPrimitive ? () => "" : k === "classList" ? { add() {}, remove() {}, toggle() {}, contains: () => false }
      : k === "style" || k === "dataset" ? (store[k] = store[k] || {}) : k in store ? store[k]
      : ["querySelector", "closest"].includes(k) ? () => el : k === "querySelectorAll" ? () => [] : () => el,
    set: (_, k, v) => { store[k] = v; return true; }, apply: () => el,
  });
  return el;
}
const mem = {};
const win = { innerWidth: 1440, addEventListener() {}, scrollTo() {}, matchMedia: () => ({ matches: false, addEventListener() {} }) };
const doc = { querySelector: fake, querySelectorAll: () => [], createElement: fake, addEventListener() {}, body: fake(), documentElement: fake(), title: "" };
const ctx = { window: win, document: doc, location: { hash: "", search: "", href: "" }, history: { pushState() {}, replaceState() {} },
  sessionStorage: { getItem: k => mem[k] || null, setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => { delete mem[k]; } },
  setTimeout: () => 0, clearTimeout() {}, requestAnimationFrame: () => 0, console };
win.window = win; Object.assign(win, ctx); vm.createContext(win);
for (const f of ["assets/js/build-data.js", "assets/js/find5.js"]) vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), win, { filename: f });

const F = win.WLFind, MODELS = ["amaroo", "hornet", "solara", "xtr"];
const opts = {
  type: ["couples", "family"], people: ["3", "4", "5"], size: ["compact", "mid", "spacious"], terr: ["easy", "mixed", "rugged"], build: ["alu", "comp", "any"],
  nights: ["n0", "n1", "n2", "n3"], off: ["yes", "maybe", "no"], style: ["luxury", "offroad", "essentials"],
};
let n = 0, bad = [];
const fail = (a, why) => bad.push(why + " " + JSON.stringify(a));
const keys = Object.keys(opts);
(function walk(i, a) {
  if (i === keys.length) {
    n++; F.set(JSON.parse(JSON.stringify(a)));
    let m; try { m = F.match(); } catch (e) { return fail(a, "threw " + e.message); }
    if (!m) return fail(a, "no match");
    if (!MODELS.includes(m.k)) fail(a, "unknown model " + m.k);
    if (!m.layouts.length || m.layouts.length > 3) fail(a, "layouts " + m.layouts.length);
    return;
  }
  for (const v of opts[keys[i]]) walk(i + 1, Object.assign({}, a, { [keys[i]]: v }));
})(0, {});
// the answers must steer the result
const base = { type: "couples", people: "2", build: "any", nights: "n1" };
// the size the customer picks decides which layouts come back
F.set({ type: "couples", size: "compact", terr: "mixed", off: "maybe", style: "luxury", build: "any", nights: "n1" }); const lc = F.match().layouts.map(l => l.code).join();
F.set({ type: "couples", size: "spacious", terr: "mixed", off: "maybe", style: "luxury", build: "any", nights: "n1" }); const ls = F.match().layouts.map(l => l.code).join();
if (lc === ls) bad.push("compact and spacious should return different layouts");
// a couples layout skips the people step, so a stale people answer must not change the result
F.set({ ...base, terr: "mixed", off: "maybe", style: "luxury" }); const c0 = JSON.stringify(F.match());
F.set({ ...base, terr: "mixed", off: "maybe", style: "luxury", people: "5" });
if (JSON.stringify(F.match()) !== c0) bad.push("couples result changed with a stale people answer");
F.set({ ...base, terr: "rugged", off: "yes", style: "offroad" });
if (F.match().k !== "xtr") bad.push("rugged + off grid + full offroading should match xtr, got " + F.match().k);
F.set({ ...base, terr: "easy", off: "no", style: "essentials" });
if (F.match().k !== "amaroo") bad.push("near towns + caravan parks + essentials should match amaroo, got " + F.match().k);
F.set({ ...base, terr: "easy", off: "no", style: "luxury" });
if (F.match().k !== "solara") bad.push("luxury near towns should match solara, got " + F.match().k);

if (bad.length) { console.error(bad.length + " problems (of " + n + " combinations):\n" + bad.slice(0, 15).join("\n")); process.exit(1); }
console.log("match.test: " + n + " answer combinations all return a model with 1 to 3 layouts; steering checks pass");
