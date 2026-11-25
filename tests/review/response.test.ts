import { describe, expect, it } from "vitest";
import { validateReviewResponse } from "../../src/review/response";

const pass = { result: "PASS", finding: null } as const;
const allPass = (index: number) => ({
  index, A1: pass, A2: pass, A3: pass, A4: pass, A5: pass, A6: pass, A7: pass, A8: pass,
  S1: { result: "PASS", corrections: [] },
  suggestedRequirements: [], suggestedVerificationMethods: [], methodRationale: null,
});
const fail = { result: "FAIL", finding: "F" } as const;
const DECLARED = { C1: "PASS", C2: "PASS", C3: "PASS" } as const;
const NO_METHOD = { C1: "PASS", C2: "PASS", C3: "FAIL" } as const;
const NO_SHALL = { C1: "FAIL", C2: "PASS", C3: "PASS" } as const;

describe("validateReviewResponse", () => {
  it.each([
    {
      name: "accepts a requirement that passes every check",
      checks: DECLARED,
      entry: {},
    },
    {
      name: "accepts a failed check with a finding and a suggestion",
      checks: DECLARED,
      entry: { A2: fail, suggestedRequirements: ["S"] },
    },
    {
      name: "accepts a spelling error with its correction",
      checks: DECLARED,
      entry: { S1: { result: "FAIL", corrections: [{ wrong: "recieve", correct: "receive" }] }, suggestedRequirements: ["S"] },
    },
    {
      name: "accepts a split requirement",
      checks: DECLARED,
      entry: { A3: fail, suggestedRequirements: ["S1", "S2"] },
    },
    {
      name: "accepts a missing method with a suggested method",
      checks: NO_METHOD,
      entry: { A8: { result: "N/A", finding: null }, suggestedRequirements: ["S"], suggestedVerificationMethods: ["T", "A"], methodRationale: "R" },
    },
    {
      name: "accepts an unsuited method with a suggested method",
      checks: DECLARED,
      entry: { A8: fail, suggestedRequirements: ["S"], suggestedVerificationMethods: ["I"], methodRationale: "R" },
    },
    {
      name: "accepts a failed code check with a suggestion",
      checks: NO_SHALL,
      entry: { suggestedRequirements: ["S"] },
    },
    {
      name: "accepts A1 and A6 not applicable",
      checks: DECLARED,
      entry: { A1: { result: "N/A", finding: null }, A6: { result: "N/A", finding: null } },
    },
  ])("$name", ({ checks, entry }) => {
    const reviewEntry = { ...allPass(1), ...entry };
    const { index, ...review } = reviewEntry;
    expect(validateReviewResponse({ reviews: [reviewEntry] }, [checks])).toEqual([
      { ok: true, review },
    ]);
  });

  it.each([
    {
      name: "rejects a failed check without a finding",
      checks: DECLARED,
      entry: { A2: { result: "FAIL", finding: null }, suggestedRequirements: ["S"] },
      rule: 1,
    },
    {
      name: "rejects a failed check with a blank finding",
      checks: DECLARED,
      entry: { A2: { result: "FAIL", finding: "  " }, suggestedRequirements: ["S"] },
      rule: 1,
    },
    {
      name: "rejects a passed check with a finding",
      checks: DECLARED,
      entry: { A2: { result: "PASS", finding: "F" } },
      rule: 1,
    },
    {
      name: "rejects a not applicable check with a finding",
      checks: DECLARED,
      entry: { A1: { result: "N/A", finding: "F" } },
      rule: 1,
    },
    {
      name: "rejects a spelling error without corrections",
      checks: DECLARED,
      entry: { S1: { result: "FAIL", corrections: [] }, suggestedRequirements: ["S"] },
      rule: 2,
    },
    {
      name: "rejects corrections without a spelling error",
      checks: DECLARED,
      entry: { S1: { result: "PASS", corrections: [{ wrong: "recieve", correct: "receive" }] } },
      rule: 2,
    },
    {
      name: "rejects a correction with a blank word",
      checks: DECLARED,
      entry: { S1: { result: "FAIL", corrections: [{ wrong: " ", correct: "receive" }] }, suggestedRequirements: ["S"] },
      rule: 2,
    },
    {
      name: "rejects a correction that changes nothing",
      checks: DECLARED,
      entry: { S1: { result: "FAIL", corrections: [{ wrong: "receive", correct: "receive" }] }, suggestedRequirements: ["S"] },
      rule: 2,
    },
    {
      name: "rejects A8 not applicable with a declared method",
      checks: DECLARED,
      entry: { A8: { result: "N/A", finding: null } },
      rule: 3,
    },
    {
      name: "rejects A8 judged without a declared method",
      checks: NO_METHOD,
      entry: { suggestedRequirements: ["S"], suggestedVerificationMethods: ["T"], methodRationale: "R" },
      rule: 3,
    },
    {
      name: "rejects a suggestion with no failed check",
      checks: DECLARED,
      entry: { suggestedRequirements: ["S"] },
      rule: 4,
    },
    {
      name: "rejects a failed check without a suggestion",
      checks: DECLARED,
      entry: { A2: fail },
      rule: 4,
    },
    {
      name: "rejects a failed code check without a suggestion",
      checks: NO_SHALL,
      entry: {},
      rule: 4,
    },
    {
      name: "rejects one suggestion for a split requirement",
      checks: DECLARED,
      entry: { A3: fail, suggestedRequirements: ["S"] },
      rule: 4,
    },
    {
      name: "rejects two suggestions for a single requirement",
      checks: DECLARED,
      entry: { A2: fail, suggestedRequirements: ["S1", "S2"] },
      rule: 4,
    },
    {
      name: "rejects a blank suggestion",
      checks: DECLARED,
      entry: { A2: fail, suggestedRequirements: [" "] },
      rule: 4,
    },
    {
      name: "rejects an unsuited method without a suggested method",
      checks: DECLARED,
      entry: { A8: fail, suggestedRequirements: ["S"] },
      rule: 5,
    },
    {
      name: "rejects a missing method without a suggested method",
      checks: NO_METHOD,
      entry: { A8: { result: "N/A", finding: null }, suggestedRequirements: ["S"] },
      rule: 5,
    },
    {
      name: "rejects a repeated suggested method",
      checks: DECLARED,
      entry: { A8: fail, suggestedRequirements: ["S"], suggestedVerificationMethods: ["T", "T"], methodRationale: "R" },
      rule: 5,
    },
    {
      name: "rejects a suggested method without a rationale",
      checks: DECLARED,
      entry: { A8: fail, suggestedRequirements: ["S"], suggestedVerificationMethods: ["A"] },
      rule: 5,
    },
    {
      name: "rejects a blank rationale",
      checks: DECLARED,
      entry: { A8: fail, suggestedRequirements: ["S"], suggestedVerificationMethods: ["A"], methodRationale: " " },
      rule: 5,
    },
    {
      name: "rejects a suggested method that is not needed",
      checks: DECLARED,
      entry: { suggestedVerificationMethods: ["T"] },
      rule: 5,
    },
    {
      name: "rejects a rationale that is not needed",
      checks: DECLARED,
      entry: { methodRationale: "R" },
      rule: 5,
    },
  ])("$name", ({ checks, entry, rule }) => {
    expect(validateReviewResponse({ reviews: [{ ...allPass(1), ...entry }] }, [checks])).toEqual([
      { ok: false, reason: "rule", rule },
    ]);
  });

  it.each([
    {
      name: "rejects a response that is not an object",
      response: "reviews",
    },
    {
      name: "rejects a response without reviews",
      response: {},
    },
    {
      name: "rejects an unknown key in the response",
      response: { reviews: [allPass(1), allPass(2)], note: "x" },
    },
    {
      name: "rejects an unknown key in an entry",
      response: { reviews: [{ ...allPass(1), note: "x" }, allPass(2)] },
    },
    {
      name: "rejects a missing field",
      response: { reviews: [allPass(1), { ...allPass(2), methodRationale: undefined }] },
    },
    {
      name: "rejects A2 not applicable",
      response: { reviews: [{ ...allPass(1), A2: { result: "N/A", finding: null } }, allPass(2)] },
    },
    {
      name: "rejects S1 not applicable",
      response: { reviews: [{ ...allPass(1), S1: { result: "N/A", corrections: [] } }, allPass(2)] },
    },
    {
      name: "rejects an unknown result",
      response: { reviews: [{ ...allPass(1), A1: { result: "MAYBE", finding: null } }, allPass(2)] },
    },
    {
      name: "rejects a finding that is not text",
      response: { reviews: [{ ...allPass(1), A2: { result: "FAIL", finding: 1 } }, allPass(2)] },
    },
    {
      name: "rejects an unknown method",
      response: { reviews: [{ ...allPass(1), suggestedVerificationMethods: ["X"] }, allPass(2)] },
    },
    {
      name: "rejects a fractional index",
      response: { reviews: [{ ...allPass(1), index: 1.5 }, allPass(2)] },
    },
    {
      name: "rejects an index out of range",
      response: { reviews: [allPass(1), allPass(3)] },
    },
    {
      name: "rejects a repeated index",
      response: { reviews: [allPass(1), allPass(1)] },
    },
    {
      name: "rejects a missing entry",
      response: { reviews: [allPass(1)] },
    },
    {
      name: "rejects an extra entry",
      response: { reviews: [allPass(1), allPass(2), allPass(3)] },
    },
  ])("$name", ({ response }) => {
    expect(validateReviewResponse(response, [DECLARED, DECLARED])).toEqual([
      { ok: false, reason: "schema" },
      { ok: false, reason: "schema" },
    ]);
  });

  it("judges each requirement of a group separately", () => {
    const { index, ...review } = allPass(1);
    const response = {
      reviews: [
        allPass(3),
        { ...allPass(2), A2: { result: "FAIL", finding: null }, suggestedRequirements: ["S"] },
        allPass(1),
      ],
    };
    expect(validateReviewResponse(response, [DECLARED, DECLARED, DECLARED])).toEqual([
      { ok: true, review },
      { ok: false, reason: "rule", rule: 1 },
      { ok: true, review },
    ]);
  });

  it("reports the lowest rule broken", () => {
    const response = { reviews: [{ ...allPass(1), A2: { result: "FAIL", finding: null } }] };
    expect(validateReviewResponse(response, [DECLARED])).toEqual([
      { ok: false, reason: "rule", rule: 1 },
    ]);
  });
});
