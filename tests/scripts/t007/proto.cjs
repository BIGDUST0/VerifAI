// Throwaway prototype of scoreRequirement / statusFor (T-007), used only to verify the task's expected values.
const STATUS_THRESHOLDS = { yellowFrom: 60, greenFrom: 85 };
const AI = ["A1", "A2", "A3", "A4", "A5", "A6", "A7", "A8", "S1"];
function statusFor(score, s1Failed) {
  if (s1Failed || score < STATUS_THRESHOLDS.yellowFrom) return "RED";
  return score < STATUS_THRESHOLDS.greenFrom ? "YELLOW" : "GREEN";
}
function scoreRequirement(code, ai) {
  if (ai === null) return { status: "NOT EVALUATED", score: null };
  const outcomes = [code.C1, code.C2, code.C3, ...AI.map((k) => ai[k])];
  const pass = outcomes.filter((o) => o === "PASS").length, total = outcomes.filter((o) => o !== "N/A").length;
  const score = Math.floor((200 * pass + total) / (2 * total));
  return { status: statusFor(score, ai.S1 === "FAIL"), score };
}
const allPass = Object.fromEntries(AI.map((k) => [k, "PASS"]));
const allFail = Object.fromEntries(AI.map((k) => [k, "FAIL"]));
const code = (C1, C2, C3) => ({ C1, C2, C3, forbiddenTerms: [] });
const rows = [
  ["all checks pass", code("PASS", "PASS", "PASS"), {}, { status: "GREEN", score: 100 }],
  ["one code check fails", code("FAIL", "PASS", "PASS"), {}, { status: "GREEN", score: 92 }],
  ["two checks fail", code("PASS", "FAIL", "PASS"), { A2: "FAIL" }, { status: "YELLOW", score: 83 }],
  ["N/A checks are left out", code("PASS", "PASS", "PASS"), { A1: "N/A", A6: "N/A", A8: "N/A", A3: "FAIL" }, { status: "GREEN", score: 89 }],
  ["a score of 60 is yellow", code("PASS", "PASS", "FAIL"), { A1: "N/A", A6: "N/A", A2: "FAIL", A3: "FAIL", A4: "FAIL" }, { status: "YELLOW", score: 60 }],
  ["a score of 58 is red", code("FAIL", "FAIL", "PASS"), { A2: "FAIL", A3: "FAIL", A4: "FAIL" }, { status: "RED", score: 58 }],
  ["S1 FAIL is red whatever the score", code("PASS", "PASS", "PASS"), { S1: "FAIL" }, { status: "RED", score: 92 }],
  ["87.5 rounds up to 88", code("PASS", "PASS", "PASS"), { A1: "N/A", A2: "N/A", A6: "N/A", A8: "N/A", A3: "FAIL" }, { status: "GREEN", score: 88 }],
  ["62.5 rounds up to 63", code("PASS", "PASS", "PASS"), { A1: "N/A", A2: "N/A", A6: "N/A", A8: "N/A", A3: "FAIL", A4: "FAIL", A5: "FAIL" }, { status: "YELLOW", score: 63 }],
];
let bad = 0; const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
for (const [name, c, over, exp] of rows) { const got = scoreRequirement(c, { ...allPass, ...over }); if (!eq(got, exp)) { bad++; console.log("MISMATCH", name, got, exp); } }
const allFailGot = scoreRequirement(code("FAIL", "FAIL", "FAIL"), allFail); if (!eq(allFailGot, { status: "RED", score: 0 })) { bad++; console.log("MISMATCH all fail", allFailGot); }
for (const [s, f, e] of [[59, false, "RED"], [60, false, "YELLOW"], [84, false, "YELLOW"], [85, false, "GREEN"], [100, false, "GREEN"], [0, false, "RED"], [100, true, "RED"]]) if (statusFor(s, f) !== e) { bad++; console.log("MISMATCH statusFor", s, f); }
const ne = scoreRequirement(code("FAIL", "PASS", "FAIL"), null); if (!eq(ne, { status: "NOT EVALUATED", score: null })) { bad++; console.log("MISMATCH NE", ne); }
// float check: Math.round(100*p/t) vs integer formula for every valid (p,t)
let floatDiff = 0; for (let t = 1; t <= 12; t++) for (let p = 0; p <= t; p++) if (Math.floor((200 * p + t) / (2 * t)) !== Math.floor(100 * p / t + 0.5)) floatDiff++;
console.log("rows:", rows.length + 1, "| mismatches:", bad, "| integer vs float differences for t<=12:", floatDiff);
