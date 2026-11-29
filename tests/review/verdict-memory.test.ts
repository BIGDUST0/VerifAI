import fs from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as prompt from "../../src/review/prompt";
import type { RequirementReview } from "../../src/review/response";
import type { ReviewItem } from "../../src/review/reviewer";
import * as memory from "../../src/review/verdict-memory";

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

beforeEach(() => {
  fs.mkdirSync("tests/tmp", { recursive: true });
  dir = fs.mkdtempSync(path.join("tests", "tmp", "verdict-memory-"));
  file = path.join(dir, "verdict-memory.json");
});

afterEach(() => {
  const target = path.resolve(dir);
  if (path.dirname(target) !== tempRoot) throw new Error("Unexpected verdict memory fixture path");
  fs.rmSync(target, { recursive: true, force: true });
});

describe("constants", () => {
  it("set the checklist version and the memory file path", () => {
    expect(prompt.CHECKLIST_VERSION).toEqual(1);
    expect(memory.VERDICT_MEMORY_PATH).toEqual(path.join(process.cwd(), "data", "verdict-memory.json"));
  });
});

describe("verdictKey", () => {
  it("hashes text, methods, checklist version, model and prompt version", () => {
    expect(memory.verdictKey(KEY_PARTS)).toEqual("2d9ccdef7150014917fec33ffcf4ace813dad9f80352bbab6687cc4c8ec0575b");
  });

  it("ignores the order of the verification methods", () => {
    const m: typeof KEY_PARTS.verificationMethods = ["T", "A"];
    const expected = "46dc9bfa5e4354bbb8da615ca114b53661c806c0cef22452fcb18c2605151ab7";
    expect(memory.verdictKey({ ...KEY_PARTS, verificationMethods: m })).toEqual(expected);
    expect(memory.verdictKey({ ...KEY_PARTS, verificationMethods: ["A", "T"] })).toEqual(expected);
    expect(m).toEqual(["T", "A"]);
  });

  it("changes when any part changes", () => {
    const keys = [
      memory.verdictKey(KEY_PARTS),
      memory.verdictKey({ ...KEY_PARTS, text: "The system shall start within 6 s of power-on." }),
      memory.verdictKey({ ...KEY_PARTS, verificationMethods: ["A"] }),
      memory.verdictKey({ ...KEY_PARTS, checklistVersion: 2 }),
      memory.verdictKey({ ...KEY_PARTS, model: "fake-model" }),
      memory.verdictKey({ ...KEY_PARTS, systemPromptVersion: 2 }),
    ];
    expect(keys.every((key) => typeof key === "string")).toEqual(true);
    expect(new Set(keys).size).toEqual(6);
  });
});

describe("recallVerdicts", () => {
  it("returns null for every item when the file does not exist", () => {
    expect(memory.recallVerdicts(file, MODEL, [item(1), item(2)])).toEqual([null, null]);
    expect(fs.existsSync(file)).toEqual(false);
  });

  it("ignores the requirement ID and keeps the order of the items", () => {
    memory.rememberVerdicts(file, MODEL, [item(1)], { model: MODEL, outcomes: [ok(REVIEW)] });
    expect(memory.recallVerdicts(file, MODEL, [item(2), { ...item(1), id: "REQ-99" }])).toEqual([
      null, { model: MODEL, review: REVIEW },
    ]);
  });

  it("ignores entries stored with another checklist or system prompt version", () => {
    const parts = {
      ...KEY_PARTS,
      checklistVersion: prompt.CHECKLIST_VERSION,
      systemPromptVersion: prompt.SYSTEM_PROMPT_VERSION,
    };
    const otherChecklistKey = memory.verdictKey({
      ...parts, text: item(1).text, checklistVersion: prompt.CHECKLIST_VERSION + 1,
    });
    const otherPromptKey = memory.verdictKey({
      ...parts, text: item(2).text, systemPromptVersion: prompt.SYSTEM_PROMPT_VERSION + 1,
    });
    const entry = { model: MODEL, review: REVIEW };
    fs.writeFileSync(file, JSON.stringify({ [otherChecklistKey]: entry, [otherPromptKey]: entry, [key(3)]: entry }));
    expect(memory.recallVerdicts(file, MODEL, [item(1), item(2), item(3)])).toEqual([null, null, entry]);
  });

  it("reads the entries stored before the module was loaded again", async () => {
    memory.rememberVerdicts(file, MODEL, [item(1)], { model: MODEL, outcomes: [ok(REVIEW)] });
    vi.resetModules();
    const fresh = await import("../../src/review/verdict-memory");
    expect(fresh.recallVerdicts(file, MODEL, [item(1)])).toEqual([{ model: MODEL, review: REVIEW }]);
  });

  it("reads an unreadable file as an empty memory, replaced by the next store", () => {
    fs.writeFileSync(file, '{"broken": ');
    expect(memory.recallVerdicts(file, MODEL, [item(1)])).toEqual([null]);
    memory.rememberVerdicts(file, MODEL, [item(2)], { model: MODEL, outcomes: [ok(REVIEW)] });
    expect(JSON.parse(fs.readFileSync(file, "utf8"))).toEqual({ [key(2)]: { model: MODEL, review: REVIEW } });
  });

  it("reads a file with any entry of another form as an empty memory", () => {
    const entry = { model: MODEL, review: REVIEW };
    const cases = [
      [],
      { [key(1)]: entry, [key(2)]: { model: MODEL, review: { ...REVIEW, A1: { result: "MAYBE", finding: null } } } },
      { [key(1)]: entry, abc: entry },
      { [key(1)]: entry, [key(2)]: { ...entry, extra: 1 } },
      { [key(1)]: { model: MODEL, review: { index: 1, ...REVIEW } } },
    ];
    for (const content of cases) {
      fs.writeFileSync(file, JSON.stringify(content));
      expect(memory.recallVerdicts(file, MODEL, [item(1)])).toEqual([null]);
    }
  });
});

describe("rememberVerdicts", () => {
  it("stores a valid result under the requested model, with the model that answered", () => {
    memory.rememberVerdicts(file, MODEL, [item(1)], { model: "claude-fallback-model", outcomes: [ok(REVIEW)] });
    expect(memory.recallVerdicts(file, MODEL, [item(1)])).toEqual([
      { model: "claude-fallback-model", review: REVIEW },
    ]);
    expect(memory.recallVerdicts(file, "claude-fallback-model", [item(1)])).toEqual([null]);
  });

  it("stores only valid results", () => {
    const items = [item(1), item(2), item(3), item(4), item(5)];
    memory.rememberVerdicts(file, MODEL, items, {
      model: MODEL,
      outcomes: [
        ok(REVIEW),
        { ok: false, reason: "schema" },
        { ok: false, reason: "rule", rule: 1 },
        { ok: false, reason: "error" },
        { ok: false, reason: "refusal" },
      ],
    });
    const entry = { model: MODEL, review: REVIEW };
    expect(JSON.parse(fs.readFileSync(file, "utf8"))).toEqual({ [key(1)]: entry });
    expect(memory.recallVerdicts(file, MODEL, items)).toEqual([entry, null, null, null, null]);
  });

  it("writes nothing when no result is valid or no model answered", () => {
    memory.rememberVerdicts(file, MODEL, [item(1), item(2)], {
      model: null, outcomes: [{ ok: false, reason: "error" }, { ok: false, reason: "error" }],
    });
    memory.rememberVerdicts(file, MODEL, [item(1)], { model: MODEL, outcomes: [{ ok: false, reason: "schema" }] });
    memory.rememberVerdicts(file, MODEL, [item(1)], { model: null, outcomes: [ok(REVIEW)] });
    expect(fs.readdirSync(dir)).toEqual([]);
  });

  it("keeps the stored entries and replaces the entry with the same key", () => {
    memory.rememberVerdicts(file, MODEL, [item(1)], { model: MODEL, outcomes: [ok(REVIEW)] });
    memory.rememberVerdicts(file, MODEL, [item(2)], { model: MODEL, outcomes: [ok(FAIL_REVIEW)] });
    memory.rememberVerdicts(file, MODEL, [item(1)], { model: MODEL, outcomes: [ok(FAIL_REVIEW)] });
    expect(JSON.parse(fs.readFileSync(file, "utf8"))).toEqual({
      [key(1)]: { model: MODEL, review: FAIL_REVIEW },
      [key(2)]: { model: MODEL, review: FAIL_REVIEW },
    });
  });

  it("creates the missing folders and leaves no temporary file", () => {
    const nested = path.join(dir, "nested", "data");
    memory.rememberVerdicts(path.join(nested, "verdict-memory.json"), MODEL, [item(1)], {
      model: MODEL, outcomes: [ok(REVIEW)],
    });
    expect(fs.readdirSync(nested)).toEqual(["verdict-memory.json"]);
  });
});
