// T-011 review: compare the transpiled src/review/fake.ts with the independent prototype (proto.cjs)
// on random groups of 1-10 requirements drawn from the recorded texts, unknown texts and prototype keys,
// with random code checks. Usage: node tests/scripts/t011/diff.cjs [count] [seed]
const fs = require("fs");
const path = require("path");
const ts = require("typescript");
const Module = require("module");

const repo = path.resolve(__dirname, "../../..");
const build = path.join(__dirname, "build");
fs.mkdirSync(build, { recursive: true });
for (const name of ["response", "fake"]) {
  let js = ts.transpileModule(fs.readFileSync(path.join(repo, "src/review", name + ".ts"), "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
  }).outputText;
  js = js.replace(/require\("\.\/response"\)/g, 'require("./response.cjs")');
  fs.writeFileSync(path.join(build, name + ".cjs"), js);
}
const origResolve = Module._resolveFilename;
Module._resolveFilename = function (request, ...rest) {
  if (request === "zod") return origResolve.call(this, path.join(repo, "node_modules/zod"), ...rest);
  return origResolve.call(this, request, ...rest);
};
const { fakeReviewRequirements } = require(path.join(build, "fake.cjs"));
const { fake, T } = require("./proto.cjs");

let seed = Number(process.argv[3] || 4242);
const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
const pick = (a) => a[Math.floor(rnd() * a.length)];
const texts = [...Object.values(T), ...Object.values(T), "The system shall stop.", "__proto__", "constructor", "toString"];

(async () => {
  const count = Number(process.argv[2] || 20000);
  let bad = 0;
  const tally = {};
  for (let i = 0; i < count; i++) {
    const n = 1 + Math.floor(rnd() * (rnd() < 0.5 ? 2 : 10));
    const items = Array.from({ length: n }, (_, k) => {
      const codeChecks = { C1: pick(["PASS", "FAIL"]), C2: pick(["PASS", "FAIL"]), C3: pick(["PASS", "FAIL"]) };
      return { id: `REQ-${k}`, text: pick(texts), verificationMethods: codeChecks.C3 === "PASS" ? ["T"] : [], codeChecks };
    });
    let a;
    try { a = JSON.stringify(await fakeReviewRequirements(items)); } catch (e) { a = "THREW " + e.message; }
    const b = JSON.stringify(fake(items));
    for (const o of JSON.parse(b).outcomes) { const key = o.ok ? "ok" : o.reason === "rule" ? "rule" + o.rule : o.reason; tally[key] = (tally[key] || 0) + 1; }
    if (a !== b) { bad++; if (bad <= 3) console.log("MISMATCH", JSON.stringify(items), "\n impl ", a, "\n proto", b); }
  }
  console.log(`groups ${count} | mismatches ${bad} | outcomes ${JSON.stringify(tally)}`);
  process.exit(bad ? 1 : 0);
})();
