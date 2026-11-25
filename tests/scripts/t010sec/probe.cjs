// T-010 security probe: transpile src/review/response.ts and feed adversarial JSON.parse outputs.
const fs = require("fs"); const path = require("path"); const ts = require("typescript");
const repo = path.resolve(__dirname, "../../.."); const build = path.join(__dirname, "build");
fs.mkdirSync(build, { recursive: true });
const js = ts.transpileModule(fs.readFileSync(path.join(repo, "src/review/response.ts"), "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true } }).outputText;
fs.writeFileSync(path.join(build, "response.cjs"), js);
const Module = require("module"); const orig = Module._resolveFilename;
Module._resolveFilename = function (r, ...rest) { if (r === "zod") return orig.call(this, path.join(repo, "node_modules/zod"), ...rest); return orig.call(this, r, ...rest); };
const { validateReviewResponse: v } = require(path.join(build, "response.cjs"));
const D = { C1: "PASS", C2: "PASS", C3: "PASS" };
const pass = { result: "PASS", finding: null };
const allPass = (index) => ({ index, A1: pass, A2: pass, A3: pass, A4: pass, A5: pass, A6: pass, A7: pass, A8: pass,
  S1: { result: "PASS", corrections: [] }, suggestedRequirements: [], suggestedVerificationMethods: [], methodRationale: null });
const run = (name, fn) => { try { const t = Date.now(); const r = fn(); console.log(name, "->", JSON.stringify(r).slice(0, 200), (Date.now() - t) + "ms"); return r; } catch (e) { console.log(name, "THREW", e && e.constructor && e.constructor.name, String(e && e.message).slice(0, 150)); } };
const e1 = JSON.stringify(allPass(1));
// 1. __proto__ keys at every level
run("proto top", () => v(JSON.parse(`{"reviews":[${e1}],"__proto__":{"polluted":1}}`), [D]));
run("proto entry", () => v(JSON.parse(`{"reviews":[${e1.slice(0, -1)},"__proto__":{"polluted":1}}]}`), [D]));
run("proto judged", () => v(JSON.parse(e1.replace('"A1":{"result":"PASS","finding":null}', '"A1":{"result":"PASS","finding":null,"__proto__":{"x":1}}').replace(/^/, '{"reviews":[') + "]}"), [D]));
run("constructor key", () => v(JSON.parse(`{"reviews":[${e1.slice(0, -1)},"constructor":{"prototype":{"p":1}}}]}`), [D]));
console.log("Object.prototype polluted?", ({}).polluted, ({}).x, ({}).p);
// 2. returned review: own keys, prototype
const ok = v(JSON.parse(`{"reviews":[${e1}]}`), [D]);
console.log("review keys", Object.keys(ok[0].review), "proto is Object.prototype", Object.getPrototypeOf(ok[0].review) === Object.prototype);
// 3. index edge cases
for (const idx of ["1e0", "-0", "1.0", "9007199254740993", "1e400", "-1"]) run("index " + idx, () => v(JSON.parse(`{"reviews":[${e1.replace('"index":1', '"index":' + idx)}]}`), [D]));
// 4. deeply nested unknown value / in a typed field
const deep = "[".repeat(5000) + "]".repeat(5000);
run("deep in finding", () => v(JSON.parse(`{"reviews":[${e1.replace('"methodRationale":null', '"methodRationale":' + deep)}]}`), [D]));
run("deep in unknown key", () => v(JSON.parse(`{"reviews":[${e1}],"x":${deep}}`), [D]));
let dObj = "{}"; for (let i = 0; i < 5000; i++) dObj = `{"a":${dObj}}`;
run("deep obj in reviews elem", () => v(JSON.parse(`{"reviews":[${dObj}]}`), [D]));
// 5. huge arrays / long strings (~ 512 KB scale and larger)
const N = 200000;
run("huge reviews array of ints", () => v({ reviews: Array(N).fill(0) }, [D]).length);
run("huge reviews array valid entries", () => v({ reviews: Array.from({ length: 50000 }, (_, i) => allPass(i + 1)) }, [D]).length);
run("huge codeChecks+entries", () => v({ reviews: Array.from({ length: 50000 }, (_, i) => allPass(50000 - i)) }, Array(50000).fill(D)).length);
run("huge suggestedVerificationMethods", () => v({ reviews: [{ ...allPass(1), A8: { result: "FAIL", finding: "F" }, suggestedRequirements: ["S"], suggestedVerificationMethods: Array(N).fill("T"), methodRationale: "R" }] }, [D]));
run("huge corrections", () => v({ reviews: [{ ...allPass(1), S1: { result: "FAIL", corrections: Array.from({ length: N }, () => ({ wrong: "a", correct: "b" })) }, suggestedRequirements: ["S"] }] }, [D]).map(o => o.ok));
run("long string 50MB", () => v({ reviews: [{ ...allPass(1), A2: { result: "FAIL", finding: "x".repeat(5e7) }, suggestedRequirements: ["S"] }] }, [D]).map(o => o.ok));
run("long whitespace string 50MB", () => v({ reviews: [{ ...allPass(1), A2: { result: "FAIL", finding: " ".repeat(5e7) }, suggestedRequirements: ["S"] }] }, [D]).map(o => o.ok ? 1 : o.rule));
// many unknown keys -> issue creation cost
const many = {}; for (let i = 0; i < N; i++) many["k" + i] = i;
run("many unknown keys", () => v({ reviews: [allPass(1)], ...many }, [D]));
run("many invalid entries (issue count)", () => v({ reviews: Array.from({ length: N }, () => ({ x: 1 })) }, [D]).length);
// 6. Non-JSON inputs: null, undefined, Object.create(null)
run("null", () => v(null, [D])); run("undefined", () => v(undefined, [D]));
const nullProto = Object.assign(Object.create(null), { reviews: [allPass(1)] });
run("null-proto object", () => v(nullProto, [D]));
// 7. dangerous text survives unchanged
const inj = { ...allPass(1), A2: { result: "FAIL", finding: "=HYPERLINK(\"http://x\",\"y\")‮<script>alert(1)</script>\u0000" }, suggestedRequirements: ["+cmd|' /C calc'!A0"] };
const r = v({ reviews: [inj] }, [D]); console.log("dangerous text kept:", JSON.stringify(r[0].review.A2.finding), r[0].review.suggestedRequirements);
// 8. Is returned review shared with input objects (aliasing)?
const input = { reviews: [allPass(1)] }; const out = v(input, [D]);
console.log("A1 aliased to input:", out[0].review.A1 === input.reviews[0].A1, "array aliased:", out[0].review.suggestedRequirements === input.reviews[0].suggestedRequirements);
// 9. codeChecks empty with empty reviews
run("empty", () => v({ reviews: [] }, []));
