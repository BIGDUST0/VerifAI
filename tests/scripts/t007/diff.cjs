// Differential check (T-007 review): transpiled src/checks/score.ts vs an independent reference, over every outcome combination.
const fs = require("fs");
const path = require("path");
const ts = require("typescript");
const src = fs.readFileSync(path.join(__dirname, "../../../src/checks/score.ts"), "utf8");
const js = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
const mod = { exports: {} };
new Function("module", "exports", "require", js)(mod, mod.exports, require);
const { scoreRequirement, statusFor } = mod.exports;

function refScore(code, ai) {
  if (ai === null) return { status: "NOT EVALUATED", score: null };
  const all = [code.C1, code.C2, code.C3, ...["A1","A2","A3","A4","A5","A6","A7","A8","S1"].map((k) => ai[k])];
  const total = all.filter((o) => o !== "N/A").length, pass = all.filter((o) => o === "PASS").length;
  // exact rational half-up rounding: compare 2*100*pass against (2k+1)*total
  let score = 0; while (2 * 100 * pass >= (2 * score + 1) * total) score++;
  const status = ai.S1 === "FAIL" || score < 60 ? "RED" : score < 85 ? "YELLOW" : "GREEN";
  return { status, score };
}
const CODE = ["PASS", "FAIL"], AI = ["PASS", "FAIL", "N/A"], KEYS = ["A1","A2","A3","A4","A5","A6","A7","A8","S1"];
let n = 0, bad = 0;
for (let c = 0; c < 8; c++) {
  const code = { C1: CODE[c & 1], C2: CODE[(c >> 1) & 1], C3: CODE[(c >> 2) & 1], forbiddenTerms: [] };
  if (JSON.stringify(scoreRequirement(code, null)) !== JSON.stringify(refScore(code, null))) bad++;
  for (let a = 0; a < 3 ** 9; a++) {
    const ai = {}; let x = a;
    for (const k of KEYS) { ai[k] = AI[x % 3]; x = Math.floor(x / 3); }
    n++;
    const got = JSON.stringify(scoreRequirement(code, ai)), exp = JSON.stringify(refScore(code, ai));
    if (got !== exp) { bad++; if (bad < 5) console.log("MISMATCH", code, ai, got, exp); }
  }
}
let sbad = 0;
for (let s = 0; s <= 100; s++) for (const f of [false, true]) {
  const exp = f || s < 60 ? "RED" : s < 85 ? "YELLOW" : "GREEN";
  if (statusFor(s, f) !== exp) sbad++;
}
console.log("combinations:", n, "| scoreRequirement mismatches:", bad, "| statusFor mismatches (0..100 x 2):", sbad);
