import { describe, expect, it } from "vitest";
import type { CodeCheckOutcome, CodeCheckResults } from "../../src/checks/code-checks";
import { scoreRequirement, statusFor, STATUS_THRESHOLDS, type AiCheckResults } from "../../src/checks/score";

type CodeOutcomes = [CodeCheckOutcome, CodeCheckOutcome, CodeCheckOutcome];

const allPass: AiCheckResults = {
  A1: "PASS", A2: "PASS", A3: "PASS", A4: "PASS", A5: "PASS",
  A6: "PASS", A7: "PASS", A8: "PASS", S1: "PASS",
};

function codeChecks([C1, C2, C3]: CodeOutcomes): CodeCheckResults {
  return { C1, C2, C3, forbiddenTerms: [] };
}

describe("scoreRequirement", () => {
  it("scores a requirement that passes every check", () => {
    expect(scoreRequirement(codeChecks(["PASS", "PASS", "PASS"]), allPass)).toEqual({
      status: "GREEN", score: 100,
    });
  });

  it.each<{
    name: string;
    code: CodeOutcomes;
    ai: Partial<AiCheckResults>;
    expected: { status: string; score: number };
  }>([
    {
      name: "one code check fails", code: ["FAIL", "PASS", "PASS"],
      ai: {}, expected: { status: "GREEN", score: 92 },
    },
    {
      name: "two checks fail", code: ["PASS", "FAIL", "PASS"],
      ai: { A2: "FAIL" }, expected: { status: "YELLOW", score: 83 },
    },
    {
      name: "N/A checks are left out", code: ["PASS", "PASS", "PASS"],
      ai: { A1: "N/A", A6: "N/A", A8: "N/A", A3: "FAIL" },
      expected: { status: "GREEN", score: 89 },
    },
    {
      name: "a score of 60 is yellow", code: ["PASS", "PASS", "FAIL"],
      ai: { A1: "N/A", A6: "N/A", A2: "FAIL", A3: "FAIL", A4: "FAIL" },
      expected: { status: "YELLOW", score: 60 },
    },
    {
      name: "a score of 58 is red", code: ["FAIL", "FAIL", "PASS"],
      ai: { A2: "FAIL", A3: "FAIL", A4: "FAIL" }, expected: { status: "RED", score: 58 },
    },
    {
      name: "S1 FAIL is red whatever the score", code: ["PASS", "PASS", "PASS"],
      ai: { S1: "FAIL" }, expected: { status: "RED", score: 92 },
    },
    {
      name: "S1 N/A is not a failure", code: ["PASS", "PASS", "PASS"],
      ai: { S1: "N/A" }, expected: { status: "GREEN", score: 100 },
    },
    {
      name: "87.5 rounds up to 88", code: ["PASS", "PASS", "PASS"],
      ai: { A1: "N/A", A2: "N/A", A6: "N/A", A8: "N/A", A3: "FAIL" },
      expected: { status: "GREEN", score: 88 },
    },
    {
      name: "62.5 rounds up to 63", code: ["PASS", "PASS", "PASS"],
      ai: { A1: "N/A", A2: "N/A", A6: "N/A", A8: "N/A", A3: "FAIL", A4: "FAIL", A5: "FAIL" },
      expected: { status: "YELLOW", score: 63 },
    },
  ])("$name", ({ code, ai, expected }) => {
    expect(scoreRequirement(codeChecks(code), { ...allPass, ...ai })).toEqual(expected);
  });

  it("scores a requirement that fails every check", () => {
    const allFail: AiCheckResults = {
      A1: "FAIL", A2: "FAIL", A3: "FAIL", A4: "FAIL", A5: "FAIL",
      A6: "FAIL", A7: "FAIL", A8: "FAIL", S1: "FAIL",
    };
    expect(scoreRequirement(codeChecks(["FAIL", "FAIL", "FAIL"]), allFail)).toEqual({
      status: "RED", score: 0,
    });
  });

  it("reports NOT EVALUATED without a score when there is no AI result", () => {
    expect(scoreRequirement(codeChecks(["FAIL", "PASS", "FAIL"]), null)).toEqual({
      status: "NOT EVALUATED", score: null,
    });
  });

  it.each([
    { name: "59 is red", score: 59, s1Failed: false, expected: "RED" },
    { name: "60 is yellow", score: 60, s1Failed: false, expected: "YELLOW" },
    { name: "84 is yellow", score: 84, s1Failed: false, expected: "YELLOW" },
    { name: "85 is green", score: 85, s1Failed: false, expected: "GREEN" },
    { name: "0 is red", score: 0, s1Failed: false, expected: "RED" },
    { name: "100 is green", score: 100, s1Failed: false, expected: "GREEN" },
    { name: "100 with S1 failed is red", score: 100, s1Failed: true, expected: "RED" },
  ])("$name", ({ score, s1Failed, expected }) => {
    expect(statusFor(score, s1Failed)).toEqual(expected);
  });

  it("defines the status thresholds", () => {
    expect(STATUS_THRESHOLDS).toEqual({ yellowFrom: 60, greenFrom: 85 });
  });
});
