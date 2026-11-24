// Compares the T-006 implementation (transpiled) with the throwaway prototype on extra edge inputs.
const ts = require("typescript"); const fs = require("fs"); const path = require("path");
const root = path.resolve(__dirname, "../../..");
const src = fs.readFileSync(path.join(root, "src/checks/code-checks.ts"), "utf8");
const js = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
fs.mkdirSync(path.join(__dirname, "build"), { recursive: true });
fs.writeFileSync(path.join(__dirname, "build", "code-checks.cjs"), js);
const impl = require("./build/code-checks.cjs"); const proto = require("./proto.cjs");
const texts = ["goal1 is set", "1goal", "(easy)", "\"quick\"", "etc.x", "x.etc.", "fetc.", "ETC.", "AND/OR", "and/ore", "sand/or",
  "as\tfar\tas\tpossible", "as far as possibles", "first  rate", "first-rate", "best possible", "état small", "smallé", "éeasy",
  "SHALL", "Shall-not", "shall be included but not limited to", "user-friendly-ish", "user-friendlyx", "-user-friendly",
  "large, small, large, great", "great great", "the GREAT goal etc. and/or", "relevant\nnecessary", "optimise", "minimise",
  "ſhall", "the Kelvin", "éasy", "easý"];
let diffs = 0;
for (const t of texts) {
  for (const m of [[], ["T"]]) {
    const a = impl.runCodeChecks({ text: t, verificationMethods: m }), b = proto.runCodeChecks({ text: t, verificationMethods: m });
    if (JSON.stringify(a) !== JSON.stringify(b)) { diffs++; console.log("DIFF", JSON.stringify(t), JSON.stringify(a), JSON.stringify(b)); }
  }
  console.log(JSON.stringify(t).padEnd(48), JSON.stringify(impl.runCodeChecks({ text: t, verificationMethods: ["T"] })));
}
console.log("inputs:", texts.length, "diffs:", diffs);
