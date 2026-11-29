// Facts used by task T-018: code checks of the fixtures, two scores, and mkdirSync over a file on Windows.
const ts = require("typescript"), fs = require("fs"), path = require("path");
const out = path.join(__dirname, "build");
fs.mkdirSync(out, { recursive: true });
for (const f of ["checks/code-checks", "checks/score"]) {
  const src = fs.readFileSync(path.join(__dirname, "../../../src", f + ".ts"), "utf8");
  const js = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  fs.writeFileSync(path.join(out, path.basename(f) + ".cjs"), js.split('require("./code-checks")').join('require("./code-checks.cjs")'));
}
const { runCodeChecks } = require("./build/code-checks.cjs");
const { scoreRequirement } = require("./build/score.cjs");
console.log(JSON.stringify(runCodeChecks({ text: "The system will provide relevant data.", verificationMethods: [] })));
console.log(JSON.stringify(runCodeChecks({ text: "The system shall do task 1.", verificationMethods: ["T"] })));
console.log(JSON.stringify(runCodeChecks({ text: "The system shall do task 23.", verificationMethods: ["T"] })));
console.log(JSON.stringify(runCodeChecks({ text: "The system shall start within 5 s of power-on.", verificationMethods: ["T"] })));
const P = "PASS";
console.log(JSON.stringify(scoreRequirement({ C1: P, C2: P, C3: P }, { A1: "FAIL", A2: P, A3: P, A4: P, A5: P, A6: P, A7: P, A8: P, S1: P })));
console.log(JSON.stringify(scoreRequirement({ C1: P, C2: P, C3: P }, { A1: P, A2: P, A3: P, A4: P, A5: P, A6: P, A7: P, A8: P, S1: P })));
const dir = fs.mkdtempSync(path.join(__dirname, "blk-"));
fs.writeFileSync(path.join(dir, "blocker"), "x");
try { fs.mkdirSync(path.join(dir, "blocker"), { recursive: true }); console.log("mkdir no throw"); } catch (e) { console.log("mkdir throws", e.code); }
try { fs.readFileSync(path.join(dir, "blocker", "verdict-memory.json"), "utf8"); } catch (e) { console.log("read throws", e.code); }
fs.rmSync(dir, { recursive: true, force: true });
