import fs from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { runReview, type ReviewJobOptions, type ReviewProgress } from "../../src/review/job";
import type { BatchReview, ReviewItem, ReviewRequirements } from "../../src/review/reviewer";
import type { RequirementReview } from "../../src/review/response";
import { recallVerdicts, rememberVerdicts } from "../../src/review/verdict-memory";
import type { UploadedRequirement } from "../../src/template/validate";

const MODEL = "claude-opus-5-5";
const PASS = { result: "PASS", finding: null } as const;
const REVIEW: RequirementReview = {
  A1: PASS, A2: PASS, A3: PASS, A4: PASS, A5: PASS, A6: PASS, A7: PASS, A8: PASS,
  S1: { result: "PASS", corrections: [] },
  suggestedRequirements: [],
  suggestedVerificationMethods: [],
  methodRationale: null,
};
const FAIL_REVIEW: RequirementReview = {
  ...REVIEW,
  A1: { result: "FAIL", finding: "The response time is not quantified." },
  suggestedRequirements: ["The system shall respond within [TBD: maximum response time]."],
};
const PASS_CHECKS = { C1: "PASS", C2: "PASS", C3: "PASS" } as const;
const EVALUATED = {
  review: REVIEW, source: "ai", model: MODEL, notEvaluatedReason: null, score: 100, status: "GREEN",
} as const;

function req(n: number): UploadedRequirement {
  return {
    row: n + 1,
    id: "REQ-" + n,
    text: "The system shall do task " + n + ".",
    verificationMethods: ["T"],
  };
}

function item(n: number): ReviewItem {
  const { id, text, verificationMethods } = req(n);
  return { id, text, verificationMethods, codeChecks: { ...PASS_CHECKS } };
}

const reqs = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, index) => req(a + index));
const items = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, index) => item(a + index));
const ok = (review: RequirementReview) => ({ ok: true, review } as const);

type Answer = (items: ReviewItem[], callIndex: number) => BatchReview;

function recorder(answer: Answer) {
  const calls: ReviewItem[][] = [];
  const review: ReviewRequirements = async (items) => {
    const callIndex = calls.length;
    calls.push([...items]);
    return answer(items, callIndex);
  };
  return { calls, review };
}

function allOk(model: string): Answer {
  return (items) => ({ model, outcomes: items.map(() => ok(REVIEW)) });
}

const tempRoot = path.resolve("tests", "tmp");
let dir: string;
let memoryPath: string;
let progress: ReviewProgress[];

function options(reviewRequirements: ReviewRequirements): ReviewJobOptions {
  return {
    reviewRequirements,
    requestedModel: MODEL,
    memoryPath,
    onProgress: (update) => { progress.push({ ...update }); },
  };
}

beforeEach(() => {
  fs.mkdirSync("tests/tmp", { recursive: true });
  dir = fs.mkdtempSync(path.join("tests", "tmp", "job-"));
  memoryPath = path.join(dir, "verdict-memory.json");
  progress = [];
});

afterEach(() => {
  const target = path.resolve(dir);
  if (path.dirname(target) !== tempRoot) throw new Error("Unexpected review job fixture path");
  fs.rmSync(target, { recursive: true, force: true });
});

describe("runReview", () => {
  it("sends the requirements to the AI in groups of 10, in file order", async () => {
    const { calls, review } = recorder(allOk(MODEL));
    await runReview(reqs(1, 23), options(review));
    expect(calls).toEqual([items(1, 10), items(11, 20), items(21, 23)]);
  });

  it("reports the progress after reading the memory and after each group", async () => {
    const { review } = recorder(allOk(MODEL));
    await runReview(reqs(1, 23), options(review));
    expect(progress).toEqual([
      { processed: 0, total: 23 },
      { processed: 10, total: 23 },
      { processed: 20, total: 23 },
      { processed: 23, total: 23 },
    ]);
  });

  it("does not send the requirements found in the verdict memory", async () => {
    rememberVerdicts(memoryPath, MODEL, [item(2), item(5)], {
      model: MODEL, outcomes: [ok(REVIEW), ok(REVIEW)],
    });
    const { calls, review } = recorder(allOk(MODEL));
    const results = await runReview(reqs(1, 12), options(review));
    expect(calls).toEqual([[
      item(1), item(3), item(4), item(6), item(7), item(8), item(9), item(10), item(11), item(12),
    ]]);
    expect(progress).toEqual([{ processed: 2, total: 12 }, { processed: 12, total: 12 }]);
    expect(results.map(({ source }) => source)).toEqual([
      "ai", "memory", "ai", "ai", "memory", "ai", "ai", "ai", "ai", "ai", "ai", "ai",
    ]);
  });

  it("stores every valid result it receives", async () => {
    const { review } = recorder((_, callIndex) => ({
      model: MODEL,
      outcomes: callIndex === 0
        ? [...Array.from({ length: 9 }, () => ok(REVIEW)), { ok: false, reason: "schema" }]
        : [ok(FAIL_REVIEW), ok(FAIL_REVIEW)],
    }));
    await runReview(reqs(1, 12), options(review));
    expect(recallVerdicts(memoryPath, MODEL, items(1, 12))).toEqual([
      ...Array.from({ length: 9 }, () => ({ model: MODEL, review: REVIEW })),
      null,
      { model: MODEL, review: FAIL_REVIEW },
      { model: MODEL, review: FAIL_REVIEW },
    ]);
  });

  it("continues with the next groups when a request fails", async () => {
    const { calls, review } = recorder((items, callIndex) => callIndex === 1
      ? { model: null, outcomes: items.map(() => ({ ok: false, reason: "error" })) }
      : allOk(MODEL)(items, callIndex));
    const results = await runReview(reqs(1, 25), options(review));
    expect(calls.length).toEqual(3);
    expect(results.slice(0, 10).map(({ status }) => status)).toEqual(Array.from({ length: 10 }, () => "GREEN"));
    expect(results.slice(10, 20).map(({ status, notEvaluatedReason }) => ({ status, notEvaluatedReason }))).toEqual(
      Array.from({ length: 10 }, () => ({ status: "NOT EVALUATED", notEvaluatedReason: "error" })),
    );
    expect(results.slice(20).map(({ status }) => status)).toEqual(Array.from({ length: 5 }, () => "GREEN"));
    expect(progress.at(-1)).toEqual({ processed: 25, total: 25 });
  });

  it("returns the fields of a requirement reviewed by the AI", async () => {
    const requirement: UploadedRequirement = {
      row: 2, id: "REQ-1", text: "The system shall start within 5 s of power-on.", verificationMethods: ["T"],
    };
    const { review } = recorder(allOk(MODEL));
    expect(await runReview([requirement], options(review))).toEqual([{
      ...requirement,
      codeChecks: { ...PASS_CHECKS, forbiddenTerms: [] },
      ...EVALUATED,
    }]);
  });

  it("returns the fields of a requirement found in the verdict memory", async () => {
    rememberVerdicts(memoryPath, MODEL, [item(1)], {
      model: "claude-fallback-model", outcomes: [ok(FAIL_REVIEW)],
    });
    const { calls, review } = recorder(allOk(MODEL));
    expect(await runReview([req(1)], options(review))).toEqual([{
      ...req(1),
      codeChecks: { ...PASS_CHECKS, forbiddenTerms: [] },
      review: FAIL_REVIEW,
      source: "memory",
      model: "claude-fallback-model",
      notEvaluatedReason: null,
      score: 92,
      status: "GREEN",
    }]);
    expect(calls).toEqual([]);
  });

  it("marks a requirement without a valid AI result NOT EVALUATED, with its reason and its code checks", async () => {
    const failedChecksRequirement: UploadedRequirement = {
      row: 5, id: "REQ-4", text: "The system will provide relevant data.", verificationMethods: [],
    };
    const { calls, review } = recorder(() => ({
      model: MODEL,
      outcomes: [
        { ok: false, reason: "schema" },
        { ok: false, reason: "rule", rule: 3 },
        { ok: false, reason: "error" },
        { ok: false, reason: "refusal" },
      ],
    }));
    const requirements = [req(1), req(2), req(3), failedChecksRequirement];
    const results = await runReview(requirements, options(review));
    expect(calls[0][3]).toEqual({
      id: "REQ-4",
      text: "The system will provide relevant data.",
      verificationMethods: [],
      codeChecks: { C1: "FAIL", C2: "FAIL", C3: "FAIL" },
    });
    const reasons = ["schema", "rule", "error", "refusal"];
    expect(results).toEqual(requirements.map((requirement, index) => ({
      ...requirement,
      codeChecks: index === 3
        ? { C1: "FAIL", C2: "FAIL", C3: "FAIL", forbiddenTerms: ["relevant"] }
        : { ...PASS_CHECKS, forbiddenTerms: [] },
      review: null,
      source: null,
      model: null,
      notEvaluatedReason: reasons[index],
      score: null,
      status: "NOT EVALUATED",
    })));
  });

  it("continues and returns every result when the verdict memory cannot be written", async () => {
    const blocker = path.join(dir, "blocker");
    fs.writeFileSync(blocker, "x");
    const { calls, review } = recorder(allOk(MODEL));
    const results = await runReview(reqs(1, 12), {
      ...options(review), memoryPath: path.join(blocker, "verdict-memory.json"),
    });
    expect(calls.length).toEqual(2);
    expect(results.map(({ review, source, model, notEvaluatedReason, score, status }) => ({
      review, source, model, notEvaluatedReason, score, status,
    }))).toEqual(Array.from({ length: 12 }, () => EVALUATED));
    expect(progress.at(-1)).toEqual({ processed: 12, total: 12 });
  });

  it("stores the results under the requested model", async () => {
    const { review } = recorder(allOk("fake-model-answer"));
    await runReview([req(1)], { ...options(review), requestedModel: "fake-model" });
    expect(recallVerdicts(memoryPath, "fake-model", [item(1)])).toEqual([
      { model: "fake-model-answer", review: REVIEW },
    ]);
    expect(recallVerdicts(memoryPath, MODEL, [item(1)])).toEqual([null]);
  });

  it("returns no result for an empty list", async () => {
    const { calls, review } = recorder(allOk(MODEL));
    expect(await runReview([], options(review))).toEqual([]);
    expect(calls).toEqual([]);
    expect(progress).toEqual([{ processed: 0, total: 0 }]);
    expect(fs.existsSync(memoryPath)).toEqual(false);
  });
});
