import fs from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from "vitest";
import * as prompt from "../../src/review/prompt";
import type { RequirementReview } from "../../src/review/response";
import type { ReviewItem } from "../../src/review/reviewer";
import * as memory from "../../src/review/verdict-memory";

const rename = vi.hoisted(() => ({ failures: [] as string[], calls: 0 }));
vi.mock("node:fs", async (importOriginal) => {
  const actual = await importOriginal<typeof import("node:fs")>();
  const renameSync: typeof actual.renameSync = (from, to) => {
    rename.calls += 1;
    const code = rename.failures.shift();
    if (code !== undefined) throw Object.assign(new Error(code + ": simulated"), { code });
    return actual.renameSync(from, to);
  };
  return { ...actual, renameSync, default: { ...actual, renameSync } };
});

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
const KEY_PARTS: Parameters<typeof memory.verdictKey>[0] = {
  text: "The system shall start within 5 s of power-on.",
  verificationMethods: ["T"],
  checklistVersion: 1,
  model: MODEL,
  systemPromptVersion: 1,
};

function item(n: number): ReviewItem {
  return {
    id: "REQ-" + n,
    text: "The system shall do task " + n + ".",
    verificationMethods: ["T"],
    codeChecks: { C1: "PASS", C2: "PASS", C3: "PASS" },
  };
}

function key(n: number): string {
  return memory.verdictKey({
    ...KEY_PARTS,
    text: item(n).text,
    checklistVersion: prompt.CHECKLIST_VERSION,
    systemPromptVersion: prompt.SYSTEM_PROMPT_VERSION,
  });
}

const ok = (review: RequirementReview) => ({ ok: true, review } as const);

const tempRoot = path.resolve("tests", "tmp");
let dir: string;
let file: string;
let wait: MockInstance<typeof Atomics.wait>;

beforeEach(() => {
  fs.mkdirSync("tests/tmp", { recursive: true });
  dir = fs.mkdtempSync(path.join("tests", "tmp", "verdict-memory-rename-"));
  file = path.join(dir, "verdict-memory.json");
});

afterEach(() => {
  vi.restoreAllMocks();
  rename.failures = [];
  rename.calls = 0;
  const target = path.resolve(dir);
  if (path.dirname(target) !== tempRoot) throw new Error("Unexpected verdict memory fixture path");
  fs.rmSync(target, { recursive: true, force: true });
});

function store(n: number, review: RequirementReview) {
  memory.rememberVerdicts(file, MODEL, [item(n)], { model: MODEL, outcomes: [ok(review)] });
}

function stored() {
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

function waits() {
  return wait.mock.calls.map((call) => [call[0] instanceof Int32Array, call[1], call[2], call[3]]);
}

describe("rememberVerdicts rename", () => {
  it("stores the verdicts after the file is released", () => {
    wait = vi.spyOn(Atomics, "wait").mockReturnValue("timed-out");
    rename.failures = ["EPERM", "EPERM"];

    expect(() => store(1, REVIEW)).not.toThrow();
    expect(rename.calls).toBe(3);
    expect(waits()).toEqual([[true, 0, 0, 50], [true, 0, 0, 50]]);
    expect(stored()).toEqual({ [key(1)]: { model: MODEL, review: REVIEW } });
    expect(fs.readdirSync(dir)).toEqual(["verdict-memory.json"]);
  });

  it("retries on EACCES and EBUSY too", () => {
    wait = vi.spyOn(Atomics, "wait").mockReturnValue("timed-out");
    rename.failures = ["EACCES", "EBUSY"];

    expect(() => store(1, REVIEW)).not.toThrow();
    expect(rename.calls).toBe(3);
    expect(waits()).toHaveLength(2);
    expect(stored()).toEqual({ [key(1)]: { model: MODEL, review: REVIEW } });
  });

  it("gives up after 11 attempts", () => {
    wait = vi.spyOn(Atomics, "wait").mockReturnValue("timed-out");
    store(1, REVIEW);
    rename.calls = 0;
    wait.mockClear();
    rename.failures = Array<string>(11).fill("EPERM");

    expect(() => store(2, FAIL_REVIEW)).toThrow(expect.objectContaining({
      code: "EPERM",
      message: "EPERM: simulated",
    }));
    expect(rename.calls).toBe(11);
    const delays = waits();
    expect(delays).toHaveLength(10);
    for (const delay of delays) expect(delay).toEqual([true, 0, 0, 50]);
    expect(stored()).toEqual({ [key(1)]: { model: MODEL, review: REVIEW } });
    expect(fs.readdirSync(dir).sort()).toEqual(["verdict-memory.json", "verdict-memory.json.tmp"]);
  });

  it("throws any other error at once", () => {
    wait = vi.spyOn(Atomics, "wait").mockReturnValue("timed-out");
    rename.failures = ["ENOENT"];

    expect(() => store(1, REVIEW)).toThrow(expect.objectContaining({ code: "ENOENT" }));
    expect(rename.calls).toBe(1);
    expect(waits()).toEqual([]);
  });
});
