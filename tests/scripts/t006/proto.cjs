// Throwaway prototype of runCodeChecks (T-006), used only to verify the task's expected values.
const TERMS = ["and/or", "etc.", "goal", "shall be included but not limited to", "relevant", "necessary",
  "appropriate", "as far as possible", "optimize", "minimize", "maximize", "typical", "rapid",
  "user-friendly", "easy", "sufficient", "enough", "suitable", "satisfactory", "adequate", "quick",
  "first rate", "best possible", "great", "small", "large", "state of the art"];
const W = "[\\p{L}\\p{N}_]";
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\\/]/g, "\\$&");
function pattern(term) {
  const body = term.split(" ").map(esc).join("\\s+");
  const startWord = new RegExp("^" + W, "u").test(term);
  const endWord = new RegExp(W + "$", "u").test(term);
  return new RegExp((startWord ? "(?<!" + W + ")" : "") + body + (endWord ? "(?!" + W + ")" : ""), "iu");
}
const PATTERNS = TERMS.map((t) => [t, pattern(t)]);
const SHALL = pattern("shall");
function runCodeChecks({ text, verificationMethods }) {
  const found = [];
  for (const [term, re] of PATTERNS) { const m = re.exec(text); if (m) found.push([m.index, term]); }
  found.sort((a, b) => a[0] - b[0]);
  const forbiddenTerms = found.map((f) => f[1]);
  return { C1: SHALL.test(text) ? "PASS" : "FAIL", C2: forbiddenTerms.length ? "FAIL" : "PASS", C3: verificationMethods.length ? "PASS" : "FAIL", forbiddenTerms };
}
module.exports = { runCodeChecks, TERMS };

if (require.main === module) {
  const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  let bad = 0; const check = (name, got, exp) => { if (!eq(got, exp)) { bad++; console.log("MISMATCH", name, JSON.stringify(got), "expected", JSON.stringify(exp)); } };
  check("AC1", runCodeChecks({ text: "The system shall start within 5 s.", verificationMethods: ["T"] }), { C1: "PASS", C2: "PASS", C3: "PASS", forbiddenTerms: [] });
  const c1 = [["The system shall start.", "PASS"], ["The system SHALL start.", "PASS"], ["The system shall.", "PASS"], ["The system will start.", "FAIL"],
    ["The marshalling system starts.", "FAIL"], ["The shallow tank holds water.", "FAIL"], ["The shall_flag is set.", "FAIL"]];
  for (const [t, e] of c1) check("C1 " + t, runCodeChecks({ text: t, verificationMethods: ["T"] }).C1, e);
  const c2 = [["The system shall be easy to use.", ["easy"]], ["The system shall be EASY to use.", ["easy"]], ["The tank shall be adequately sized.", []],
    ["The goalkeeper shall stand.", []], ["The system shall reach the goal.", ["goal"]], ["Typical loads shall be supported.", ["typical"]],
    ["The system shall be silent as far as possible.", ["as far as possible"]], ["The system shall be silent as  far\nas possible.", ["as far as possible"]],
    ["The system shall be silent as far as possible.", ["as far as possible"]], ["The system shall log errors, warnings etc.", ["etc."]],
    ["The system shall log errors, warnings etc", []], ["The system shall start and/or stop.", ["and/or"]], ["The system shall start and stop.", []],
    ["The design shall be state-of-the-art.", []], ["The design shall be user friendly.", []], ["The system shall set easy_mode.", []],
    ["The system shall be quick, small and user-friendly.", ["quick", "small", "user-friendly"]], ["The small system shall be large and small.", ["small", "large"]]];
  for (const [t, e] of c2) { const r = runCodeChecks({ text: t, verificationMethods: ["T"] }); check("C2 " + JSON.stringify(t), { C2: r.C2, forbiddenTerms: r.forbiddenTerms }, { C2: e.length ? "FAIL" : "PASS", forbiddenTerms: e }); }
  for (const term of TERMS) check("term " + term, runCodeChecks({ text: `The value is ${term} here.`, verificationMethods: ["T"] }).forbiddenTerms, [term]);
  for (const [m, e] of [[[], "FAIL"], [["R"], "PASS"], [["T", "A"], "PASS"]]) check("C3 " + m, runCodeChecks({ text: "The system shall start.", verificationMethods: m }).C3, e);
  check("last", runCodeChecks({ text: "The system is easy and quick.", verificationMethods: [] }), { C1: "FAIL", C2: "FAIL", C3: "FAIL", forbiddenTerms: ["easy", "quick"] });
  console.log("terms:", TERMS.length, "| cases:", 1 + c1.length + c2.length + TERMS.length + 3 + 1, "| mismatches:", bad);
}
