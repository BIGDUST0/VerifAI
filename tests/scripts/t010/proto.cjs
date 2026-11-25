// Throwaway prototype of validateReviewResponse (T-010), used only to check the task's tables before hand-off.
// The schema step is a hand-written approximation of the zod schema the task prescribes.
const CHECKS = ["A1", "A2", "A3", "A4", "A5", "A6", "A7", "A8"];
const NA_OK = new Set(["A1", "A6", "A8"]);
const METHODS = new Set(["T", "A", "R", "I"]);
const isObj = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
const exactKeys = (o, keys) => isObj(o) && Object.keys(o).length === keys.length && keys.every((k) => k in o && o[k] !== undefined);
const strOrNull = (v) => v === null || typeof v === "string";

function entryShape(e) {
  const keys = ["index", ...CHECKS, "S1", "suggestedRequirements", "suggestedVerificationMethods", "methodRationale"];
  if (!exactKeys(e, keys)) return false;
  if (!Number.isInteger(e.index)) return false;
  for (const c of CHECKS) {
    const j = e[c];
    if (!exactKeys(j, ["result", "finding"])) return false;
    const ok = j.result === "PASS" || j.result === "FAIL" || (NA_OK.has(c) && j.result === "N/A");
    if (!ok || !strOrNull(j.finding)) return false;
  }
  if (!exactKeys(e.S1, ["result", "corrections"]) || !["PASS", "FAIL"].includes(e.S1.result)) return false;
  if (!Array.isArray(e.S1.corrections) || !e.S1.corrections.every((p) => exactKeys(p, ["wrong", "correct"]) && typeof p.wrong === "string" && typeof p.correct === "string")) return false;
  if (!Array.isArray(e.suggestedRequirements) || !e.suggestedRequirements.every((s) => typeof s === "string")) return false;
  if (!Array.isArray(e.suggestedVerificationMethods) || !e.suggestedVerificationMethods.every((m) => METHODS.has(m))) return false;
  return strOrNull(e.methodRationale);
}

const blank = (s) => typeof s !== "string" || s.trim() === "";
function rule(e, cc) {
  for (const c of CHECKS) {
    const { result, finding } = e[c];
    if (result === "FAIL" ? blank(finding) : finding !== null) return 1;
  }
  const corr = e.S1.corrections;
  if (e.S1.result === "FAIL" ? corr.length === 0 : corr.length !== 0) return 2;
  if (corr.some((p) => blank(p.wrong) || blank(p.correct) || p.wrong === p.correct)) return 2;
  if ((e.A8.result === "N/A") !== (cc.C3 === "FAIL")) return 3;
  const anyFail = [cc.C1, cc.C2, cc.C3, ...CHECKS.map((c) => e[c].result), e.S1.result].includes("FAIL");
  const s = e.suggestedRequirements;
  if (!anyFail ? s.length !== 0 : e.A3.result === "PASS" ? s.length !== 1 : s.length < 2) return 4;
  if (s.some(blank)) return 4;
  const m = e.suggestedVerificationMethods;
  if (e.A8.result === "FAIL" || cc.C3 === "FAIL") {
    if (m.length === 0 || new Set(m).size !== m.length || blank(e.methodRationale)) return 5;
  } else if (m.length !== 0 || e.methodRationale !== null) return 5;
  return 0;
}

function validate(response, codeChecks) {
  const schema = codeChecks.map(() => ({ ok: false, reason: "schema" }));
  if (!exactKeys(response, ["reviews"]) || !Array.isArray(response.reviews)) return schema;
  if (!response.reviews.every(entryShape)) return schema;
  const idx = response.reviews.map((e) => e.index).sort((a, b) => a - b);
  if (idx.length !== codeChecks.length || idx.some((v, i) => v !== i + 1)) return schema;
  return codeChecks.map((cc, k) => {
    const e = response.reviews.find((r) => r.index === k + 1);
    const r = rule(e, cc);
    if (r) return { ok: false, reason: "rule", rule: r };
    const { index, ...review } = e;
    return { ok: true, review };
  });
}

module.exports = { validate };
if (require.main === module) {
// ---- the task's helpers and tables, copied from docs/tasks/T-010-validate-ai-response.md ----
const pass = { result: "PASS", finding: null };
const allPass = (index) => ({
  index, A1: pass, A2: pass, A3: pass, A4: pass, A5: pass, A6: pass, A7: pass, A8: pass,
  S1: { result: "PASS", corrections: [] },
  suggestedRequirements: [], suggestedVerificationMethods: [], methodRationale: null,
});
const fail = { result: "FAIL", finding: "F" };
const DECLARED = { C1: "PASS", C2: "PASS", C3: "PASS" };
const NO_METHOD = { C1: "PASS", C2: "PASS", C3: "FAIL" };
const NO_SHALL = { C1: "FAIL", C2: "PASS", C3: "PASS" };
const na = { result: "N/A", finding: null };

const tableA = [
  ["every check passes", DECLARED, {}],
  ["failed check + finding + suggestion", DECLARED, { A2: fail, suggestedRequirements: ["S"] }],
  ["spelling error", DECLARED, { S1: { result: "FAIL", corrections: [{ wrong: "recieve", correct: "receive" }] }, suggestedRequirements: ["S"] }],
  ["split", DECLARED, { A3: fail, suggestedRequirements: ["S1", "S2"] }],
  ["missing method", NO_METHOD, { A8: na, suggestedRequirements: ["S"], suggestedVerificationMethods: ["T", "A"], methodRationale: "R" }],
  ["unsuited method", DECLARED, { A8: fail, suggestedRequirements: ["S"], suggestedVerificationMethods: ["I"], methodRationale: "R" }],
  ["failed code check", NO_SHALL, { suggestedRequirements: ["S"] }],
  ["A1 A6 N/A", DECLARED, { A1: na, A6: na }],
];
const tableB = [
  ["fail no finding", DECLARED, { A2: { result: "FAIL", finding: null }, suggestedRequirements: ["S"] }, 1],
  ["fail blank finding", DECLARED, { A2: { result: "FAIL", finding: "  " }, suggestedRequirements: ["S"] }, 1],
  ["pass with finding", DECLARED, { A2: { result: "PASS", finding: "F" } }, 1],
  ["N/A with finding", DECLARED, { A1: { result: "N/A", finding: "F" } }, 1],
  ["S1 fail no corrections", DECLARED, { S1: { result: "FAIL", corrections: [] }, suggestedRequirements: ["S"] }, 2],
  ["corrections no error", DECLARED, { S1: { result: "PASS", corrections: [{ wrong: "recieve", correct: "receive" }] } }, 2],
  ["blank word", DECLARED, { S1: { result: "FAIL", corrections: [{ wrong: " ", correct: "receive" }] }, suggestedRequirements: ["S"] }, 2],
  ["changes nothing", DECLARED, { S1: { result: "FAIL", corrections: [{ wrong: "receive", correct: "receive" }] }, suggestedRequirements: ["S"] }, 2],
  ["A8 N/A declared", DECLARED, { A8: na }, 3],
  ["A8 judged no method", NO_METHOD, { suggestedRequirements: ["S"], suggestedVerificationMethods: ["T"], methodRationale: "R" }, 3],
  ["suggestion no fail", DECLARED, { suggestedRequirements: ["S"] }, 4],
  ["fail no suggestion", DECLARED, { A2: fail }, 4],
  ["code fail no suggestion", NO_SHALL, {}, 4],
  ["one suggestion split", DECLARED, { A3: fail, suggestedRequirements: ["S"] }, 4],
  ["two suggestions single", DECLARED, { A2: fail, suggestedRequirements: ["S1", "S2"] }, 4],
  ["blank suggestion", DECLARED, { A2: fail, suggestedRequirements: [" "] }, 4],
  ["unsuited no method", DECLARED, { A8: fail, suggestedRequirements: ["S"] }, 5],
  ["missing no method", NO_METHOD, { A8: na, suggestedRequirements: ["S"] }, 5],
  ["repeated method", DECLARED, { A8: fail, suggestedRequirements: ["S"], suggestedVerificationMethods: ["T", "T"], methodRationale: "R" }, 5],
  ["method no rationale", DECLARED, { A8: fail, suggestedRequirements: ["S"], suggestedVerificationMethods: ["A"] }, 5],
  ["blank rationale", DECLARED, { A8: fail, suggestedRequirements: ["S"], suggestedVerificationMethods: ["A"], methodRationale: " " }, 5],
  ["method not needed", DECLARED, { suggestedVerificationMethods: ["T"] }, 5],
  ["rationale not needed", DECLARED, { methodRationale: "R" }, 5],
];
const tableC = [
  ["not object", "reviews"],
  ["no reviews", {}],
  ["unknown key response", { reviews: [allPass(1), allPass(2)], note: "x" }],
  ["unknown key entry", { reviews: [{ ...allPass(1), note: "x" }, allPass(2)] }],
  ["missing field", { reviews: [allPass(1), { ...allPass(2), methodRationale: undefined }] }],
  ["A2 N/A", { reviews: [{ ...allPass(1), A2: na }, allPass(2)] }],
  ["S1 N/A", { reviews: [{ ...allPass(1), S1: { result: "N/A", corrections: [] } }, allPass(2)] }],
  ["unknown result", { reviews: [{ ...allPass(1), A1: { result: "MAYBE", finding: null } }, allPass(2)] }],
  ["finding not text", { reviews: [{ ...allPass(1), A2: { result: "FAIL", finding: 1 } }, allPass(2)] }],
  ["unknown method", { reviews: [{ ...allPass(1), suggestedVerificationMethods: ["X"] }, allPass(2)] }],
  ["fractional index", { reviews: [{ ...allPass(1), index: 1.5 }, allPass(2)] }],
  ["index out of range", { reviews: [allPass(1), allPass(3)] }],
  ["repeated index", { reviews: [allPass(1), allPass(1)] }],
  ["missing entry", { reviews: [allPass(1)] }],
  ["extra entry", { reviews: [allPass(1), allPass(2), allPass(3)] }],
];

const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
let bad = 0;
for (const [name, checks, entry] of tableA) {
  const { index, ...review } = { ...allPass(1), ...entry };
  const got = validate({ reviews: [{ ...allPass(1), ...entry }] }, [checks]);
  if (!eq(got, [{ ok: true, review }])) { bad++; console.log("A MISMATCH", name, JSON.stringify(got)); }
}
for (const [name, checks, entry, r] of tableB) {
  const got = validate({ reviews: [{ ...allPass(1), ...entry }] }, [checks]);
  if (!eq(got, [{ ok: false, reason: "rule", rule: r }])) { bad++; console.log("B MISMATCH", name, JSON.stringify(got)); }
}
for (const [name, response] of tableC) {
  const got = validate(response, [DECLARED, DECLARED]);
  if (!eq(got, [{ ok: false, reason: "schema" }, { ok: false, reason: "schema" }])) { bad++; console.log("C MISMATCH", name, JSON.stringify(got)); }
}
const { index: _i, ...R } = allPass(1);
const ac4 = validate({ reviews: [allPass(3), { ...allPass(2), A2: { result: "FAIL", finding: null }, suggestedRequirements: ["S"] }, allPass(1)] }, [DECLARED, DECLARED, DECLARED]);
if (!eq(ac4, [{ ok: true, review: R }, { ok: false, reason: "rule", rule: 1 }, { ok: true, review: R }])) { bad++; console.log("AC4 MISMATCH", JSON.stringify(ac4)); }
const ac5 = validate({ reviews: [{ ...allPass(1), A2: { result: "FAIL", finding: null } }] }, [DECLARED]);
if (!eq(ac5, [{ ok: false, reason: "rule", rule: 1 }])) { bad++; console.log("AC5 MISMATCH", JSON.stringify(ac5)); }
// Each Table B row must break its rule and no lower rule: check that it breaks the stated rule on its own too.
console.log(`rows: A ${tableA.length}, B ${tableB.length}, C ${tableC.length}, + AC4, AC5 = ${tableA.length + tableB.length + tableC.length + 2} | mismatches: ${bad}`);
}
