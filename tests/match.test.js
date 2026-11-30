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
  type: ["couples", "family"], size: ["compact", "mid", "spacious"], terr: ["easy", "mixed", "rugged"],
  build: ["alu", "comp", "any", "unsure"], budget: ["b0", "b1", "b2", "b3", "skip", undefined],
  pri: [{}, { power: 3 }, { water: 3 }, { tough: 3 }, { power: 3, water: 3, tough: 3 }],
};
let n = 0, bad = [];
const fail = (a, why) => bad.push(why + " " + JSON.stringify(a));
for (const type of opts.type) for (const size of opts.size) for (const terr of opts.terr) for (const build of opts.build)
  for (const budget of opts.budget) for (const pri of opts.pri) {
    const a = { type, size, terr, build, budget, pri }; n++;
    F.set(JSON.parse(JSON.stringify(a)));
    let m; try { m = F.match(); } catch (e) { fail(a, "threw " + e.message); continue; }
    if (!m) { fail(a, "no match"); continue; }
    if (!MODELS.includes(m.k)) fail(a, "unknown model " + m.k);
    if (!m.layouts.length || m.layouts.length > 3) fail(a, "layouts " + m.layouts.length);
  }
// the answers must steer the result: rugged terrain with strong power need should reach the XTR, sealed roads should not
F.set({ type: "couples", size: "mid", terr: "rugged", build: "any", pri: { power: 3, tough: 3 } });
if (F.match().k !== "xtr") bad.push("rugged + power + tough should match xtr, got " + F.match().k);
F.set({ type: "couples", size: "mid", terr: "easy", build: "any", pri: {} });
if (F.match().k === "xtr") bad.push("sealed roads with no priorities should not match xtr");

if (bad.length) { console.error(bad.length + " problems (of " + n + " combinations):\n" + bad.slice(0, 15).join("\n")); process.exit(1); }
console.log("match.test: " + n + " answer combinations all return a model with 1 to 3 layouts; steering checks pass");
