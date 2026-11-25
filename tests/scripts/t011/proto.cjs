// Throwaway prototype of the fake reviewer (T-011), used to check the task's recordings and expected outcomes
// before hand-off. Validation is the T-010 prototype; code checks come from the real runCodeChecks (transpiled).
const fs = require("fs");
const path = require("path");
const ts = require("typescript");
const { validate } = require("../t010/proto.cjs");

const repo = path.resolve(__dirname, "../../..");
const build = path.join(__dirname, "build");
fs.mkdirSync(build, { recursive: true });
const js = ts.transpileModule(fs.readFileSync(path.join(repo, "src/checks/code-checks.ts"), "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText;
fs.writeFileSync(path.join(build, "code-checks.cjs"), js);
const { runCodeChecks } = require(path.join(build, "code-checks.cjs"));

const pass = { result: "PASS", finding: null };
const allPassReview = () => ({ A1: pass, A2: pass, A3: pass, A4: pass, A5: pass, A6: pass, A7: pass, A8: pass,
  S1: { result: "PASS", corrections: [] }, suggestedRequirements: [], suggestedVerificationMethods: [], methodRationale: null });
const review = (o) => ({ kind: "review", review: { ...allPassReview(), ...o } });

const T = {
  green: "The system shall start within 5 s of power-on.",
  vague: "The system shall provide a rapid response to user commands.",
  split: "The system shall log every error and shall send an alert to the operator.",
  spelling: "The system shall recieve telemetry at 10 Hz ± 0.5 Hz.",
  noMethod: "The system shall store 30 days of telemetry data.",
  error: "Fake AI: the request fails.",
  refusal: "Fake AI: the model refuses.",
  malformed: "Fake AI: the response is malformed.",
  missing: "Fake AI: a finding is missing.",
};
const REC = {
  [T.green]: review({}),
  [T.vague]: review({
    A1: { result: "FAIL", finding: "The response time is not quantified." },
    A2: { result: "FAIL", finding: "\"Rapid\" can be read in more than one way." },
    A5: { result: "FAIL", finding: "Without a time limit the requirement cannot be verified." },
    suggestedRequirements: ["The system shall respond to each user command within [TBD: maximum response time]."],
  }),
  [T.split]: review({
    A3: { result: "FAIL", finding: "It combines two requirements: logging errors and alerting the operator." },
    suggestedRequirements: ["The system shall log every error.", "The system shall send an alert to the operator for every error."],
  }),
  [T.spelling]: review({
    S1: { result: "FAIL", corrections: [{ wrong: "recieve", correct: "receive" }] },
    suggestedRequirements: ["The system shall receive telemetry at 10 Hz ± 0.5 Hz."],
  }),
  [T.noMethod]: review({
    A8: { result: "N/A", finding: null },
    suggestedRequirements: ["The system shall store 30 days of telemetry data."],
    suggestedVerificationMethods: ["A", "T"],
    methodRationale: "Storage capacity is shown by analysis and confirmed by test.",
  }),
  [T.error]: { kind: "error" },
  [T.refusal]: { kind: "refusal" },
  [T.malformed]: { kind: "malformed" },
  [T.missing]: review({ A2: { result: "FAIL", finding: null }, suggestedRequirements: ["S"] }),
};

function fake(items) {
  const recs = items.map((i) => (Object.hasOwn(REC, i.text) ? REC[i.text] : undefined));
  if (recs.some((r) => r === undefined || r.kind === "error")) return { model: null, outcomes: items.map(() => ({ ok: false, reason: "error" })) };
  if (recs.some((r) => r.kind === "refusal")) return { model: "fake-model", outcomes: items.map(() => ({ ok: false, reason: "refusal" })) };
  const response = recs.some((r) => r.kind === "malformed") ? { reviews: "malformed" }
    : { reviews: recs.map((r, k) => ({ index: k + 1, ...r.review })) };
  return { model: "fake-model", outcomes: validate(response, items.map((i) => i.codeChecks)) };
}

module.exports = { fake, T };
if (require.main === module) {
const DECLARED = { C1: "PASS", C2: "PASS", C3: "PASS" };
const NO_METHOD = { C1: "PASS", C2: "PASS", C3: "FAIL" };
const VAGUE = { C1: "PASS", C2: "FAIL", C3: "PASS" };
const item = (text, codeChecks) => ({ id: "REQ", text, verificationMethods: codeChecks.C3 === "PASS" ? ["T"] : [], codeChecks });

// The checks each text really gets from runCodeChecks, with methods ["T"] (or [] for the no-method text)
for (const [k, text] of Object.entries(T)) {
  const c = runCodeChecks({ text, verificationMethods: k === "noMethod" ? [] : ["T"] });
  console.log(k.padEnd(9), JSON.stringify({ C1: c.C1, C2: c.C2, C3: c.C3, terms: c.forbiddenTerms }));
}
const show = (name, out) => console.log(name.padEnd(28), JSON.stringify(out).replace(/"review":\{[^]*?"methodRationale":(null|"[^"]*")\}/g, '"review":…'));
show("green", fake([item(T.green, DECLARED)]));
show("four valid", fake([item(T.green, DECLARED), item(T.vague, VAGUE), item(T.split, DECLARED), item(T.spelling, DECLARED)]));
show("noMethod, NO_METHOD", fake([item(T.noMethod, NO_METHOD)]));
show("noMethod, DECLARED", fake([item(T.noMethod, DECLARED)]));
show("green + missing", fake([item(T.green, DECLARED), item(T.missing, DECLARED)]));
show("green + error", fake([item(T.green, DECLARED), item(T.error, DECLARED)]));
show("green + refusal", fake([item(T.green, DECLARED), item(T.refusal, DECLARED)]));
show("green + malformed", fake([item(T.green, DECLARED), item(T.malformed, DECLARED)]));
show("green + unknown", fake([item(T.green, DECLARED), item("The system shall stop.", DECLARED)]));
show("malformed + refusal", fake([item(T.malformed, DECLARED), item(T.refusal, DECLARED)]));
show("refusal + error", fake([item(T.refusal, DECLARED), item(T.error, DECLARED)]));
}
