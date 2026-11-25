import { describe, expect, it } from "vitest";
import { FAKE_RECORDINGS, fakeReviewRequirements } from "../../src/review/fake";

const pass = { result: "PASS", finding: null } as const;
const allPassReview = () => ({
  A1: pass, A2: pass, A3: pass, A4: pass, A5: pass, A6: pass, A7: pass, A8: pass,
  S1: { result: "PASS", corrections: [] },
  suggestedRequirements: [], suggestedVerificationMethods: [], methodRationale: null,
});
const recorded = (changes: object) => ({ kind: "review", review: { ...allPassReview(), ...changes } });
const DECLARED = { C1: "PASS", C2: "PASS", C3: "PASS" } as const;
const NO_METHOD = { C1: "PASS", C2: "PASS", C3: "FAIL" } as const;
const VAGUE = { C1: "PASS", C2: "FAIL", C3: "PASS" } as const;
const item = (text: string, codeChecks: { C1: "PASS" | "FAIL"; C2: "PASS" | "FAIL"; C3: "PASS" | "FAIL" }) =>
  ({ id: "REQ", text, verificationMethods: codeChecks.C3 === "PASS" ? ["T" as const] : [], codeChecks });

const R1 = "The system shall start within 5 s of power-on.";
const R2 = "The system shall provide a rapid response to user commands.";
const R3 = "The system shall log every error and shall send an alert to the operator.";
const R4 = "The system shall recieve telemetry at 10 Hz ± 0.5 Hz.";
const R5 = "The system shall store 30 days of telemetry data.";
const R6 = "Fake AI: the request fails.";
const R7 = "Fake AI: the model refuses.";
const R8 = "Fake AI: the response is malformed.";
const R9 = "Fake AI: a finding is missing.";

const recordings = {
  [R1]: recorded({}),
  [R2]: recorded({
    A1: { result: "FAIL", finding: "The response time is not quantified." },
    A2: { result: "FAIL", finding: "\"Rapid\" can be read in more than one way." },
    A5: { result: "FAIL", finding: "Without a time limit the requirement cannot be verified." },
    suggestedRequirements: ["The system shall respond to each user command within [TBD: maximum response time]."],
  }),
  [R3]: recorded({
    A3: { result: "FAIL", finding: "It combines two requirements: logging errors and alerting the operator." },
    suggestedRequirements: [
      "The system shall log every error.",
      "The system shall send an alert to the operator for every error.",
    ],
  }),
  [R4]: recorded({
    S1: { result: "FAIL", corrections: [{ wrong: "recieve", correct: "receive" }] },
    suggestedRequirements: ["The system shall receive telemetry at 10 Hz ± 0.5 Hz."],
  }),
  [R5]: recorded({
    A8: { result: "N/A", finding: null },
    suggestedRequirements: ["The system shall store 30 days of telemetry data."],
    suggestedVerificationMethods: ["A", "T"],
    methodRationale: "Storage capacity is shown by analysis and confirmed by test.",
  }),
  [R6]: { kind: "error" },
  [R7]: { kind: "refusal" },
  [R8]: { kind: "malformed" },
  [R9]: recorded({
    A2: { result: "FAIL", finding: null },
    suggestedRequirements: ["S"],
  }),
};

describe("fakeReviewRequirements", () => {
  it("holds the recorded responses", () => {
    expect(FAKE_RECORDINGS).toEqual(recordings);
  });

  it("returns a recorded review", async () => {
    expect(await fakeReviewRequirements([item(R1, DECLARED)])).toEqual({
      model: "fake-model", outcomes: [{ ok: true, review: recordings[R1].review }],
    });
  });

  it("returns the recorded reviews of a group in its order", async () => {
    expect(await fakeReviewRequirements([
      item(R1, DECLARED), item(R2, VAGUE), item(R3, DECLARED), item(R4, DECLARED),
    ])).toEqual({
      model: "fake-model",
      outcomes: [
        { ok: true, review: recordings[R1].review },
        { ok: true, review: recordings[R2].review },
        { ok: true, review: recordings[R3].review },
        { ok: true, review: recordings[R4].review },
      ],
    });
  });

  it("returns a suggested method when none is declared", async () => {
    expect(await fakeReviewRequirements([item(R5, NO_METHOD)])).toEqual({
      model: "fake-model", outcomes: [{ ok: true, review: recordings[R5].review }],
    });
  });

  it("validates a recorded review against the code checks", async () => {
    expect(await fakeReviewRequirements([item(R5, DECLARED)])).toEqual({
      model: "fake-model", outcomes: [{ ok: false, reason: "rule", rule: 3 }],
    });
  });

  it("rejects only the requirement whose review breaks a rule", async () => {
    expect(await fakeReviewRequirements([item(R1, DECLARED), item(R9, DECLARED)])).toEqual({
      model: "fake-model",
      outcomes: [
        { ok: true, review: recordings[R1].review },
        { ok: false, reason: "rule", rule: 1 },
      ],
    });
  });

  it("fails the whole group when the request fails", async () => {
    expect(await fakeReviewRequirements([item(R1, DECLARED), item(R6, DECLARED)])).toEqual({
      model: null, outcomes: [{ ok: false, reason: "error" }, { ok: false, reason: "error" }],
    });
  });

  it("fails the whole group when the model refuses", async () => {
    expect(await fakeReviewRequirements([item(R1, DECLARED), item(R7, DECLARED)])).toEqual({
      model: "fake-model", outcomes: [{ ok: false, reason: "refusal" }, { ok: false, reason: "refusal" }],
    });
  });

  it("fails the whole group when the response is malformed", async () => {
    expect(await fakeReviewRequirements([item(R1, DECLARED), item(R8, DECLARED)])).toEqual({
      model: "fake-model", outcomes: [{ ok: false, reason: "schema" }, { ok: false, reason: "schema" }],
    });
  });

  it("fails the whole group when a text has no recording", async () => {
    expect(await fakeReviewRequirements([item(R1, DECLARED), item("The system shall stop.", DECLARED)])).toEqual({
      model: null, outcomes: [{ ok: false, reason: "error" }, { ok: false, reason: "error" }],
    });
  });

  it("reports a refusal before a malformed response", async () => {
    expect(await fakeReviewRequirements([item(R8, DECLARED), item(R7, DECLARED)])).toEqual({
      model: "fake-model", outcomes: [{ ok: false, reason: "refusal" }, { ok: false, reason: "refusal" }],
    });
  });

  it("reports a failed request before a refusal", async () => {
    expect(await fakeReviewRequirements([item(R7, DECLARED), item(R6, DECLARED)])).toEqual({
      model: null, outcomes: [{ ok: false, reason: "error" }, { ok: false, reason: "error" }],
    });
  });
});
