import fs from "node:fs";
import path from "node:path";
import ExcelJS from "exceljs";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { fakeReviewRequirements } from "../../src/review/fake";
import type { RequirementResult } from "../../src/review/job";
import type { RequirementReview } from "../../src/review/response";
import { claudeReviewRequirements } from "../../src/review/review-requirements";
import type { ReviewItem } from "../../src/review/reviewer";
import { recallVerdicts } from "../../src/review/verdict-memory";
import { createReviewHandlers, reviewSetup, type ReviewHandlers, type ReviewSetup } from "../../src/server/reviews";
import { validateUpload } from "../../src/template/validate";

vi.mock("../../src/template/validate", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../src/template/validate")>();
  return { ...actual, validateUpload: vi.fn(actual.validateUpload) };
});

const ORIGIN = "http://localhost:3000";
const INVALID_FILE = { result: "invalid", errors: [{ code: "V01" }], errorCount: 1 };
const TOO_LARGE = { result: "invalid", errors: [{ code: "V02" }], errorCount: 1 };
const PASS = { result: "PASS", finding: null } as const;
const REVIEW: RequirementReview = {
  A1: PASS, A2: PASS, A3: PASS, A4: PASS, A5: PASS, A6: PASS, A7: PASS, A8: PASS,
  S1: { result: "PASS", corrections: [] },
  suggestedRequirements: [],
  suggestedVerificationMethods: [],
  methodRationale: null,
};
const CHECKS = { C1: "PASS", C2: "PASS", C3: "PASS" } as const;
const ITEMS_TWO: ReviewItem[] = [
  {
    id: "REQ-1", text: "The system shall start within 5 s of power-on.",
    verificationMethods: ["T"], codeChecks: { ...CHECKS },
  },
  {
    id: "REQ-2", text: "The system shall log every error.",
    verificationMethods: ["I"], codeChecks: { ...CHECKS },
  },
];

function standardFile() {
  const workbook = new ExcelJS.Workbook();
  const requirements = workbook.addWorksheet("Requirements");
  requirements.addRow(["ID", "Requirement", "Verification Method", "Traceability"]);
  workbook.addWorksheet("_meta").addRow(["template_version", 1]);
  return { workbook, requirements };
}

async function file(rows: string[][]): Promise<ArrayBuffer> {
  const { workbook, requirements } = standardFile();
  for (const row of rows) requirements.addRow(row);
  return workbook.xlsx.writeBuffer();
}

function post(handlers: ReviewHandlers, body: BodyInit, headers: Record<string, string> = { Origin: ORIGIN }) {
  return handlers.POST(new Request("http://127.0.0.1:3000/reviews", {
    method: "POST", body, headers, duplex: "half",
  } as RequestInit));
}

async function state(handlers: ReviewHandlers) {
  return handlers.GET().json();
}

async function expectResponse(response: Response, status: number, body: unknown) {
  expect(response.status).toEqual(status);
  expect(await response.json()).toEqual(body);
}

async function waitUntilDone(handlers: ReviewHandlers) {
  await vi.waitFor(async () => expect((await state(handlers)).state).toEqual("done"));
  return await state(handlers) as { processed: number; total: number; results: RequirementResult[] };
}

function recorder() {
  const calls: ReviewItem[][] = [];
  const setup: ReviewSetup = {
    requestedModel: "fake-model",
    reviewRequirements: async (items) => {
      calls.push([...items]);
      return { model: "fake-model", outcomes: items.map(() => ({ ok: true, review: REVIEW })) };
    },
  };
  return { calls, setup };
}

function gated() {
  const { calls, setup } = recorder();
  const { promise, resolve: open } = Promise.withResolvers<void>();
  return {
    calls,
    open,
    setup: {
      ...setup,
      reviewRequirements: async (items: ReviewItem[]) => {
        const batch = await setup.reviewRequirements(items);
        await promise;
        return batch;
      },
    },
  };
}

function stream6MiB() {
  let bytes = 0;
  const body = new ReadableStream<Uint8Array>({
    pull(controller) {
      if (bytes >= 6291456) {
        controller.close();
        return;
      }
      const chunk = new Uint8Array(65536);
      bytes += chunk.byteLength;
      controller.enqueue(chunk);
    },
  });
  return { body, pulled: () => bytes };
}

let TWO: ArrayBuffer;
let ONE: ArrayBuffer;
let dir: string;
let memoryPath: string;
const tempRoot = path.resolve("tests", "tmp");

beforeAll(async () => {
  TWO = await file([
    ["REQ-1", "The system shall start within 5 s of power-on.", "T"],
    ["REQ-2", "The system shall log every error.", "I"],
  ]);
  ONE = await file([["REQ-3", "The system shall stop within 2 s.", "T"]]);
});

beforeEach(() => {
  fs.mkdirSync("tests/tmp", { recursive: true });
  dir = fs.mkdtempSync(path.join("tests", "tmp", "reviews-"));
  memoryPath = path.join(dir, "verdict-memory.json");
});

afterEach(() => {
  const target = path.resolve(dir);
  if (path.dirname(target) !== tempRoot) throw new Error("Unexpected review fixture path");
  fs.rmSync(target, { recursive: true, force: true });
});

function handlersWith(setup: ReviewSetup | null) {
  return createReviewHandlers({ getSetup: () => setup, memoryPath });
}

describe("reviewSetup", () => {
  it("selects the simulated AI when REVIEWER_FAKE_AI is 1", () => {
    const environments: Partial<NodeJS.ProcessEnv>[] = [
      { REVIEWER_FAKE_AI: "1" },
      { REVIEWER_FAKE_AI: "1", ANTHROPIC_API_KEY: "sk-test" },
    ];
    for (const env of environments) {
      expect(reviewSetup(env as NodeJS.ProcessEnv)).toEqual({
        reviewRequirements: fakeReviewRequirements, requestedModel: "fake-model",
      });
    }
  });

  it("selects Claude when the key is set and REVIEWER_FAKE_AI is not 1", () => {
    const environments: Partial<NodeJS.ProcessEnv>[] = [
      { ANTHROPIC_API_KEY: "sk-test" },
      { REVIEWER_FAKE_AI: "true", ANTHROPIC_API_KEY: "sk-test" },
    ];
    for (const env of environments) {
      expect(reviewSetup(env as NodeJS.ProcessEnv)).toEqual({
        reviewRequirements: claudeReviewRequirements, requestedModel: "claude-opus-5-5",
      });
    }
  });

  it("returns null without a key and without the simulated AI", () => {
    const environments: Partial<NodeJS.ProcessEnv>[] = [
      {}, { ANTHROPIC_API_KEY: "   " }, { REVIEWER_FAKE_AI: "0" },
    ];
    for (const env of environments) {
      expect(reviewSetup(env as NodeJS.ProcessEnv)).toEqual(null);
    }
  });
});

describe("review handlers", () => {
  it("reports no review before the first upload", async () => {
    await expectResponse(handlersWith(recorder().setup).GET(), 200, { state: "none" });
  });

  const rejectedOrigins: { label: string; headers: Record<string, string> }[] = [
    { label: "missing", headers: {} },
    { label: "http://evil.example", headers: { Origin: "http://evil.example" } },
    { label: "http://localhost:3001", headers: { Origin: "http://localhost:3001" } },
    { label: "https://localhost:3000", headers: { Origin: "https://localhost:3000" } },
    { label: "null", headers: { Origin: "null" } },
  ];
  it.each(rejectedOrigins)(
    "rejects a request whose Origin is $label",
    async ({ headers }) => {
      const { calls, setup } = recorder();
      const handlers = handlersWith(setup);
      await expectResponse(await post(handlers, TWO, headers), 403, { result: "forbidden_origin" });
      expect(calls).toEqual([]);
      expect(await state(handlers)).toEqual({ state: "none" });
    },
  );

  it("does not read the body of a request with a foreign Origin", async () => {
    const { body, pulled } = stream6MiB();
    const response = await post(handlersWith(recorder().setup), body, { Origin: "http://evil.example" });
    expect(response.status).toEqual(403);
    expect(pulled() <= 131072).toEqual(true);
  });

  it.each(["http://localhost:3000", "http://127.0.0.1:3000"])("accepts the Origin %s", async (Origin) => {
    const handlers = handlersWith(recorder().setup);
    await expectResponse(await post(handlers, TWO, { Origin }), 202, { result: "started", total: 2 });
    await waitUntilDone(handlers);
  });

  it("validates a body of exactly 5242880 bytes", async () => {
    await expectResponse(await post(handlersWith(recorder().setup), new Uint8Array(5242880)), 422, INVALID_FILE);
  });

  it("rejects a body of 5242881 bytes with V02", async () => {
    await expectResponse(await post(handlersWith(recorder().setup), new Uint8Array(5242881)), 422, TOO_LARGE);
  });

  it("stops reading a body without Content-Length once it exceeds 5242880 bytes", async () => {
    const { body, pulled } = stream6MiB();
    await expectResponse(await post(handlersWith(recorder().setup), body), 422, TOO_LARGE);
    expect(pulled() <= 5373952).toEqual(true);
  });

  it("does not read a body whose Content-Length exceeds 5242880 bytes", async () => {
    const { body, pulled } = stream6MiB();
    await expectResponse(await post(handlersWith(recorder().setup), body, {
      Origin: ORIGIN, "Content-Length": "5242881",
    }), 422, TOO_LARGE);
    expect(pulled() <= 131072).toEqual(true);
  });

  it("answers a validation exception with a generic error", async () => {
    vi.mocked(validateUpload).mockRejectedValueOnce(new Error("failure at C:\\secret\\path"));
    const { calls, setup } = recorder();
    const response = await post(handlersWith(setup), TWO);
    expect(response.status).toEqual(500);
    expect(await response.text()).toEqual('{"result":"internal_error"}');
    expect(calls).toEqual([]);
  });

  it("returns the first 500 errors and the total number of errors", async () => {
    const bytes = await file(Array.from({ length: 502 }, (_, index) => ["REQ-" + (index + 1)]));
    await expectResponse(await post(handlersWith(recorder().setup), bytes), 422, {
      result: "invalid",
      errorCount: 503,
      errors: Array.from({ length: 500 }, (_, index) => ({
        code: "V08", row: index + 2, column: "Requirement",
      })),
    });
  });

  it("cuts IDs longer than 100 characters in the errors", async () => {
    const bytes = await file([
      ["A".repeat(150), "The system shall start."],
      ["a".repeat(150), "The system shall stop."],
      ["B".repeat(100), "The system shall log."],
      ["b".repeat(100), "The system shall wait."],
      ["😀".repeat(150), "The system shall run."],
      ["😀".repeat(150) + "-", "The system shall halt."],
    ]);
    await expectResponse(await post(handlersWith(recorder().setup), bytes), 422, {
      result: "invalid",
      errorCount: 3,
      errors: [
        {
          code: "V07", row: 3, column: "ID", id: "a".repeat(100) + "…",
          duplicateOfRow: 2, duplicateOfId: "A".repeat(100) + "…",
        },
        {
          code: "V07", row: 5, column: "ID", id: "b".repeat(100),
          duplicateOfRow: 4, duplicateOfId: "B".repeat(100),
        },
        {
          code: "V07", row: 7, column: "ID", id: "😀".repeat(100) + "…",
          duplicateOfRow: 6, duplicateOfId: "😀".repeat(100) + "…",
        },
      ],
    });
  });

  it("validates a file without a key and does not start a review", async () => {
    const handlers = handlersWith(null);
    await expectResponse(await post(handlers, new Uint8Array([1, 2, 3])), 422, INVALID_FILE);
    await expectResponse(await post(handlers, TWO), 503, { result: "missing_api_key", total: 2 });
    expect(await state(handlers)).toEqual({ state: "none" });
  });

  it("reads the setup at every upload", async () => {
    let setup: ReviewSetup | null = null;
    const handlers = createReviewHandlers({ getSetup: () => setup, memoryPath });
    expect((await post(handlers, TWO)).status).toEqual(503);
    setup = recorder().setup;
    await expectResponse(await post(handlers, TWO), 202, { result: "started", total: 2 });
    await waitUntilDone(handlers);
  });

  it("starts a review and reports its results", async () => {
    const { calls, setup } = recorder();
    const handlers = handlersWith(setup);
    await expectResponse(await post(handlers, TWO), 202, { result: "started", total: 2 });
    const results = ITEMS_TWO.map(({ id, text, verificationMethods }, index) => ({
      row: index + 2, id, text, verificationMethods,
      codeChecks: { ...CHECKS, forbiddenTerms: [] },
      review: REVIEW, source: "ai", model: "fake-model", notEvaluatedReason: null, score: 100, status: "GREEN",
    }));
    await vi.waitFor(async () => expect(await state(handlers)).toEqual({
      state: "done", processed: 2, total: 2, results,
    }));
    expect(calls).toEqual([ITEMS_TWO]);
    expect(recallVerdicts(memoryPath, "fake-model", ITEMS_TWO)).toEqual([
      { model: "fake-model", review: REVIEW }, { model: "fake-model", review: REVIEW },
    ]);
  });

  it("reports the progress of a running review", async () => {
    const { setup, open } = gated();
    const handlers = handlersWith(setup);
    try {
      expect((await post(handlers, TWO)).status).toEqual(202);
      expect(await state(handlers)).toEqual({ state: "running", processed: 0, total: 2 });
    } finally {
      open();
    }
    const done = await waitUntilDone(handlers);
    expect(done.processed).toEqual(2);
    expect(done.total).toEqual(2);
  });

  it("refuses to start a review while one is running", async () => {
    const { calls, setup, open } = gated();
    const handlers = handlersWith(setup);
    try {
      await post(handlers, TWO);
      await expectResponse(await post(handlers, TWO), 409, { result: "review_running" });
      await expectResponse(await post(handlers, new Uint8Array([1, 2, 3])), 422, INVALID_FILE);
      expect(calls.length).toEqual(1);
    } finally {
      open();
    }
    await waitUntilDone(handlers);
    await expectResponse(await post(handlers, ONE), 202, { result: "started", total: 1 });
    const done = await waitUntilDone(handlers);
    expect(done.processed).toEqual(1);
    expect(done.total).toEqual(1);
    expect(done.results.map((result) => result.id)).toEqual(["REQ-3"]);
  });

  it("starts only one review for two simultaneous uploads", async () => {
    const { calls, setup, open } = gated();
    const handlers = handlersWith(setup);
    try {
      const [a, b] = await Promise.all([post(handlers, TWO), post(handlers, TWO)]);
      expect([a.status, b.status].sort()).toEqual([202, 409]);
      expect(calls.length).toEqual(1);
    } finally {
      open();
    }
    await waitUntilDone(handlers);
  });

  it("marks a review failed when it throws, and starts the next one", async () => {
    const { setup } = recorder();
    const reviewRequirements = vi.fn(setup.reviewRequirements).mockRejectedValueOnce(new Error("broken"));
    const handlers = handlersWith({ ...setup, reviewRequirements });
    expect((await post(handlers, TWO)).status).toEqual(202);
    await vi.waitFor(async () => expect(await state(handlers)).toEqual({
      state: "failed", processed: 0, total: 2,
    }));
    expect((await post(handlers, TWO)).status).toEqual(202);
    const done = await waitUntilDone(handlers);
    expect(done.processed).toEqual(2);
    expect(done.total).toEqual(2);
  });
});
