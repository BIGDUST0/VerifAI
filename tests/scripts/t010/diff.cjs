// T-010 review: compare the transpiled src/review/response.ts with the independent prototype (proto.cjs)
// on random responses: valid shapes with random field values, plus random shape mutations.
// Usage: node tests/scripts/t010/diff.cjs [count] [seed]
const fs = require("fs");
const path = require("path");
const ts = require("typescript");

const repo = path.resolve(__dirname, "../../..");
const build = path.join(__dirname, "build");
fs.mkdirSync(build, { recursive: true });
const src = fs.readFileSync(path.join(repo, "src/review/response.ts"), "utf8");
const js = ts.transpileModule(src, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true },
}).outputText;
fs.writeFileSync(path.join(build, "response.cjs"), js);
module.paths.unshift(path.join(repo, "node_modules"));
const Module = require("module");
const origResolve = Module._resolveFilename;
Module._resolveFilename = function (request, ...rest) {
  if (request === "zod") return origResolve.call(this, path.join(repo, "node_modules/zod"), ...rest);
  return origResolve.call(this, request, ...rest);
};
const impl = require(path.join(build, "response.cjs")).validateReviewResponse;
const proto = require("./proto.cjs").validate;

let seed = Number(process.argv[3] || 12345);
const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
const pick = (a) => a[Math.floor(rnd() * a.length)];
const CHECKS = ["A1", "A2", "A3", "A4", "A5", "A6", "A7", "A8"];
const texts = [null, "", " ", "F", "  x  "];
const strs = ["", " ", "S", "S2", "receive", "recieve"];
const results = ["PASS", "FAIL", "N/A"];

// Mostly well-formed entries: each field is consistent with the rules most of the time, and random otherwise,
// so that every rule and the valid outcome are reached.
function randomEntry(index, cc) {
  const often = () => rnd() < 0.93;
  const e = { index };
  for (const c of CHECKS) {
    const canNA = c === "A1" || c === "A6" || c === "A8";
    let result = rnd() < 0.8 ? "PASS" : canNA && rnd() < 0.3 ? "N/A" : "FAIL";
    if (c === "A8" && often()) result = cc.C3 === "FAIL" ? "N/A" : pick(["PASS", "PASS", "FAIL"]);
    const finding = often() ? (result === "FAIL" ? "F" : null) : pick(texts);
    e[c] = { result, finding };
  }
  const s1 = rnd() < 0.8 ? "PASS" : "FAIL";
  const corrections = often()
    ? (s1 === "FAIL" ? [{ wrong: "recieve", correct: "receive" }] : [])
    : Array.from({ length: pick([0, 1, 2]) }, () => ({ wrong: pick(strs), correct: pick(strs) }));
  e.S1 = { result: s1, corrections };
  const anyFail = [cc.C1, cc.C2, cc.C3, s1, ...CHECKS.map((c) => e[c].result)].includes("FAIL");
  e.suggestedRequirements = often()
    ? (!anyFail ? [] : e.A3.result === "FAIL" ? ["S1", "S2"] : ["S"])
    : Array.from({ length: pick([0, 1, 2, 3]) }, () => pick(strs));
  const needMethod = cc.C3 === "FAIL" || e.A8.result === "FAIL";
  e.suggestedVerificationMethods = often() ? (needMethod ? ["T"] : []) : Array.from({ length: pick([0, 1, 2]) }, () => pick(["T", "A", "R", "I"]));
  e.methodRationale = often() ? (needMethod ? "R" : null) : pick([null, "", " ", "R"]);
  return e;
}
function mutate(resp) {
  const r = JSON.parse(JSON.stringify(resp));
  const e = pick(r.reviews);
  switch (Math.floor(rnd() * 9)) {
    case 0: e.note = "x"; break;
    case 1: delete e.methodRationale; break;
    case 2: e.A2.result = "N/A"; break;
    case 3: e.S1.result = "N/A"; break;
    case 4: e.index = e.index + 0.5; break;
    case 5: e.index = r.reviews.length + 1; break;
    case 6: r.reviews.pop(); break;
    case 7: r.reviews.push(JSON.parse(JSON.stringify(e))); break;
    case 8: e.suggestedVerificationMethods = ["X"]; break;
  }
  return r;
}

const count = Number(process.argv[2] || 20000);
let bad = 0;
const tally = {};
for (let i = 0; i < count; i++) {
  const n = 1 + Math.floor(rnd() * 4);
  const codeChecks = Array.from({ length: n }, () => ({ C1: pick(["PASS", "FAIL"]), C2: pick(["PASS", "FAIL"]), C3: pick(["PASS", "FAIL"]) }));
  let resp = { reviews: Array.from({ length: n }, (_, k) => randomEntry(k + 1, codeChecks[k])) };
  for (let j = resp.reviews.length - 1; j > 0; j--) { const k = Math.floor(rnd() * (j + 1)); [resp.reviews[j], resp.reviews[k]] = [resp.reviews[k], resp.reviews[j]]; }
  if (rnd() < 0.2) resp = mutate(resp);
  const a = JSON.stringify(impl(resp, codeChecks));
  const b = JSON.stringify(proto(resp, codeChecks));
  for (const o of JSON.parse(b)) { const key = o.ok ? "ok" : o.reason === "schema" ? "schema" : "rule" + o.rule; tally[key] = (tally[key] || 0) + 1; }
  if (a !== b) { bad++; if (bad <= 3) console.log("MISMATCH", JSON.stringify(resp), JSON.stringify(codeChecks), "\n impl", a, "\n proto", b); }
}
console.log(`responses ${count} | mismatches ${bad} | outcomes ${JSON.stringify(tally)}`);
process.exit(bad ? 1 : 0);
