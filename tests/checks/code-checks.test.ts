import { describe, expect, it } from "vitest";
import { runCodeChecks } from "../../src/checks/code-checks";
import type { VerificationMethod } from "../../src/template/validate";

describe("runCodeChecks", () => {
  it("returns every check of a compliant requirement", () => {
    expect(runCodeChecks({
      text: "The system shall start within 5 s.",
      verificationMethods: ["T"],
    })).toEqual({ C1: "PASS", C2: "PASS", C3: "PASS", forbiddenTerms: [] });
  });

  it.each([
    { name: "C1 passes on shall", text: "The system shall start.", expected: "PASS" },
    { name: "C1 ignores letter case", text: "The system SHALL start.", expected: "PASS" },
    { name: "C1 passes on shall followed by punctuation", text: "The system shall.", expected: "PASS" },
    { name: "C1 fails without shall", text: "The system will start.", expected: "FAIL" },
    { name: "C1 fails on shall inside a word", text: "The marshalling system starts.", expected: "FAIL" },
    { name: "C1 fails on a word starting with shall", text: "The shallow tank holds water.", expected: "FAIL" },
    { name: "C1 fails on shall joined by an underscore", text: "The shall_flag is set.", expected: "FAIL" },
  ])("$name", ({ text, expected }) => {
    expect(runCodeChecks({ text, verificationMethods: ["T"] }).C1).toEqual(expected);
  });

  it.each([
    { name: "C2 finds a term", text: "The system shall be easy to use.", c2: "FAIL", terms: ["easy"] },
    { name: "C2 ignores letter case", text: "The system shall be EASY to use.", c2: "FAIL", terms: ["easy"] },
    { name: "C2 ignores another form of a term", text: "The tank shall be adequately sized.", c2: "PASS", terms: [] },
    { name: "C2 ignores a term inside a word", text: "The goalkeeper shall stand.", c2: "PASS", terms: [] },
    { name: "C2 finds a term followed by punctuation", text: "The system shall reach the goal.", c2: "FAIL", terms: ["goal"] },
    { name: "C2 finds a term at the start", text: "Typical loads shall be supported.", c2: "FAIL", terms: ["typical"] },
    { name: "C2 finds a term of several words", text: "The system shall be silent as far as possible.", c2: "FAIL", terms: ["as far as possible"] },
    { name: "C2 accepts repeated spaces and a line break between words", text: "The system shall be silent as  far\nas possible.", c2: "FAIL", terms: ["as far as possible"] },
    { name: "C2 accepts a non-breaking space between words", text: "The system shall be silent as far as\u00a0possible.", c2: "FAIL", terms: ["as far as possible"] },
    { name: "C2 finds etc. with its full stop", text: "The system shall log errors, warnings etc.", c2: "FAIL", terms: ["etc."] },
    { name: "C2 ignores etc without its full stop", text: "The system shall log errors, warnings etc", c2: "PASS", terms: [] },
    { name: "C2 finds and/or with its slash", text: "The system shall start and/or stop.", c2: "FAIL", terms: ["and/or"] },
    { name: "C2 ignores and without or", text: "The system shall start and stop.", c2: "PASS", terms: [] },
    { name: "C2 ignores a hyphenated variant", text: "The design shall be state-of-the-art.", c2: "PASS", terms: [] },
    { name: "C2 ignores user friendly without the hyphen", text: "The design shall be user friendly.", c2: "PASS", terms: [] },
    { name: "C2 ignores a term joined by an underscore", text: "The system shall set easy_mode.", c2: "PASS", terms: [] },
    { name: "C2 lists terms in text order", text: "The system shall be quick, small and user-friendly.", c2: "FAIL", terms: ["quick", "small", "user-friendly"] },
    { name: "C2 lists a repeated term once, at its first occurrence", text: "The small system shall be large and small.", c2: "FAIL", terms: ["small", "large"] },
  ])("$name", ({ text, c2, terms }) => {
    const result = runCodeChecks({ text, verificationMethods: ["T"] });
    expect({ C2: result.C2, forbiddenTerms: result.forbiddenTerms }).toEqual({
      C2: c2, forbiddenTerms: terms,
    });
  });

  const terms = [
    "and/or", "etc.", "goal", "shall be included but not limited to", "relevant",
    "necessary", "appropriate", "as far as possible", "optimize", "minimize",
    "maximize", "typical", "rapid", "user-friendly", "easy", "sufficient",
    "enough", "suitable", "satisfactory", "adequate", "quick", "first rate",
    "best possible", "great", "small", "large", "state of the art",
  ];

  it.each(terms.map((term) => ({ name: "C2 finds " + term, term })))("$name", ({ term }) => {
    const result = runCodeChecks({ text: "The value is " + term + " here.", verificationMethods: ["T"] });
    expect(result.forbiddenTerms).toEqual([term]);
  });

  it.each<{ name: string; methods: VerificationMethod[]; expected: string }>([
    { name: "C3 fails without a method", methods: [], expected: "FAIL" },
    { name: "C3 passes with one method", methods: ["R"], expected: "PASS" },
    { name: "C3 passes with several methods", methods: ["T", "A"], expected: "PASS" },
  ])("$name", ({ methods, expected }) => {
    const result = runCodeChecks({ text: "The system shall start.", verificationMethods: methods });
    expect(result.C3).toEqual(expected);
  });

  it("returns every check of a non-compliant requirement", () => {
    expect(runCodeChecks({
      text: "The system is easy and quick.",
      verificationMethods: [],
    })).toEqual({ C1: "FAIL", C2: "FAIL", C3: "FAIL", forbiddenTerms: ["easy", "quick"] });
  });
});
