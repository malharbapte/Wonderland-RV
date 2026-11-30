/* The desktop gate (HANDOFF.md section 2): phone work must not change desktop.
   Compares everything before the first @media in each stylesheet against a git ref (default HEAD).
   Run before every push: node tests/desktop-gate.js [ref]
   A change you meant to make is fine: say so in the commit and the reply. An unexpected one is a leak. */
const { execFileSync } = require("child_process"), fs = require("fs"), path = require("path");
const root = path.join(__dirname, ".."), ref = process.argv[2] || "HEAD";
const desktop = t => { const i = t.indexOf("@media"); return i < 0 ? t : t.slice(0, i); };
const git = (...a) => execFileSync("git", a, { cwd: root, encoding: "utf8", maxBuffer: 1 << 26, stdio: ["ignore", "pipe", "ignore"] });
const files = git("ls-tree", "-r", "--name-only", ref).split("\n").filter(f => /\.css$/.test(f) && !f.startsWith("brochure-image-library/"));
const changed = [];
for (const f of files) {
  const now = path.join(root, f);
  if (!fs.existsSync(now)) continue;
  if (desktop(git("show", ref + ":" + f)) !== desktop(fs.readFileSync(now, "utf8"))) changed.push(f);
}
if (changed.length) { console.log("Desktop layer changed in " + changed.length + " file(s) since " + ref + ":\n  " + changed.join("\n  ") + "\nIntended? Say so in the commit. If not, this is a leak."); process.exit(1); }
console.log("desktop-gate: desktop layer unchanged in " + files.length + " stylesheets since " + ref);
