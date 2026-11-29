# T-015: Store and recall AI verdicts in the verdict memory file

- **Spec:** `docs/specs/2026-11-18-v1-requirements-reviewer-design.md` § 8.8.3, § 8.8.4 (Forma della risposta)
- **Requirements:** FUN-026 (key and lookup), FUN-027 (what is stored), FUN-029, FUN-058, CFG-001
- **Depends on:** T-014

## Goal

`src/review/verdict-memory.ts` stores the valid AI results of a group of requirements in a JSON file and returns them for requirements with the same key, also after the module is loaded again.

## Context

- **What exists.** `src/review/reviewer.ts` has the types `ReviewItem`, `ItemOutcome` and `BatchReview`. `src/review/response.ts` has `reviewResponseSchema` (zod) and the type `RequirementReview`. `src/review/prompt.ts` has `SYSTEM_PROMPT_VERSION` (`1`). The review job that will call this module is a later task: this task builds the module and its tests only.
- **Add to `src/review/prompt.ts`** the line `export const CHECKLIST_VERSION = 1;` directly after the line `export const SYSTEM_PROMPT_VERSION = 1;`. Nothing else in that file changes; the `SYSTEM_PROMPT` text stays identical (its hash is tested by `tests/review/prompt.test.ts`).
- **Add to `.gitignore`** two lines, `/data/` and `/tests/tmp/`, after the existing lines. Nothing else in that file changes.
- **Module `src/review/verdict-memory.ts`.** It keeps no state between calls: every call reads the file again. All file operations use the synchronous `node:fs` functions. It exports:

  | Export | Definition |
  |--------|-----------|
  | `VERDICT_MEMORY_PATH` | `path.join(process.cwd(), "data", "verdict-memory.json")` |
  | `StoredVerdict` | type: `{ model: string; review: RequirementReview }` |
  | `verdictKey(parts: { text: string; verificationMethods: VerificationMethod[]; checklistVersion: number; model: string; systemPromptVersion: number }): string` | The SHA-256 of `JSON.stringify([parts.text, sortedMethods, parts.checklistVersion, parts.model, parts.systemPromptVersion])`, as 64 lowercase hexadecimal characters (`node:crypto`, `createHash("sha256")`, input as UTF-8, `digest("hex")`). `sortedMethods` is `[...parts.verificationMethods].sort()`: a sorted copy; the array passed in is not changed |
  | `recallVerdicts(filePath: string, model: string, items: ReviewItem[]): (StoredVerdict \| null)[]` | Reads the memory once (Reading, below). Returns one element per item, in the order of `items`: the entry stored under `verdictKey({ text: item.text, verificationMethods: item.verificationMethods, checklistVersion: CHECKLIST_VERSION, model, systemPromptVersion: SYSTEM_PROMPT_VERSION })`, or `null` when there is none. Never writes, never creates a file or folder |
  | `rememberVerdicts(filePath: string, model: string, items: ReviewItem[], batch: BatchReview): void` | `items[i]` and `batch.outcomes[i]` belong together. If `batch.model` is `null`, or no outcome has `ok: true`, it returns without touching the disk. Otherwise it reads the memory (Reading, below); for each `i` whose outcome has `ok: true`, it sets the entry under the key of `items[i]` (computed as in `recallVerdicts`, with the `model` argument) to `{ model: batch.model, review: batch.outcomes[i].review }`, replacing an entry with the same key. Then it creates the folder of `filePath` with `mkdirSync(..., { recursive: true })`, writes `JSON.stringify(memory)` to `filePath + ".tmp"`, and renames `filePath + ".tmp"` to `filePath` with `renameSync`. Errors from these three steps are not caught |

- **Two models** (decided by the human partner). The `model` argument is the model the application requests; it is part of the key. `batch.model` is the model that answered, possibly a fallback model; it is stored in the entry and is never part of the key.
- **Reading** (FUN-058, decided by the human partner). `readFileSync(filePath, "utf8")` then `JSON.parse`. If either throws, for any reason including a missing file, the memory is empty. The parsed value is the memory only if all of these hold; otherwise the memory is empty:
  1. it is an object, not `null` and not an array;
  2. every key matches `/^[0-9a-f]{64}$/`;
  3. every value is an object, not `null` and not an array, whose keys are exactly `model` and `review`;
  4. `model` is a string;
  5. `review` is an object, not `null` and not an array, with no key `index`, and `reviewResponseSchema.safeParse({ reviews: [{ index: 1, ...review }] }).success` is `true`.

  One entry that breaks a rule makes the whole memory empty. Validation rules 1–5 of `validateReviewResponse` are not applied again.
- **Test fixtures**, defined in the test file:
  - `item(n)`: `{ id: "REQ-" + n, text: "The system shall do task " + n + ".", verificationMethods: ["T"], codeChecks: { C1: "PASS", C2: "PASS", C3: "PASS" } }`;
  - `REVIEW`: A1–A8 each `{ result: "PASS", finding: null }`, `S1: { result: "PASS", corrections: [] }`, `suggestedRequirements: []`, `suggestedVerificationMethods: []`, `methodRationale: null`;
  - `FAIL_REVIEW`: `REVIEW` with `A1: { result: "FAIL", finding: "The response time is not quantified." }` and `suggestedRequirements: ["The system shall respond within [TBD: maximum response time]."]`;
  - `key(n)`: `verdictKey({ text: item(n).text, verificationMethods: ["T"], checklistVersion: CHECKLIST_VERSION, model: "claude-opus-5-5", systemPromptVersion: SYSTEM_PROMPT_VERSION })`;
  - `MODEL`: `"claude-opus-5-5"`;
  - a temporary folder per test: `beforeEach` runs `fs.mkdirSync("tests/tmp", { recursive: true })` and `dir = fs.mkdtempSync(path.join("tests", "tmp", "verdict-memory-"))`; `afterEach` runs `fs.rmSync(dir, { recursive: true, force: true })`. `file` is `path.join(dir, "verdict-memory.json")`. No test reads or writes `VERDICT_MEMORY_PATH` or anything under `data/`.
- **Drive C:** temporary files go only in `tests/tmp/`, never in `os.tmpdir()` (on this PC it is on drive C:).

## Preconditions

| # | Fact | Check | Expected |
|---|------|-------|----------|
| P1 | T-014 is approved | `node -e "const l=require('fs').readFileSync('docs/tasks/INDEX.md','utf8').split('\n').find(x=>x.includes('(T-014-'));console.log(l.includes('APPROVED'))"` | exit 0; prints `true` |
| P2 | The suite passes | `npm.cmd test` | exit 0; the Vitest summary reports `239 passed` and no failed test |
| P3 | The new files and folders do not exist | `node -e "const f=require('fs');console.log(['src/review/verdict-memory.ts','tests/review/verdict-memory.test.ts','data','tests/tmp'].map(p=>f.existsSync(p)).join(' '))"` | exit 0; prints `false false false false` |
| P4 | Neither path is ignored by git | `git check-ignore data/verdict-memory.json tests/tmp/x` | exit 1; no output |
| P5 | The modules this task imports export what it uses, and `CHECKLIST_VERSION` does not exist | `node -e "const r=p=>require('fs').readFileSync(p,'utf8');console.log(r('src/review/prompt.ts').includes('export const SYSTEM_PROMPT_VERSION = 1;'), r('src/review/prompt.ts').includes('CHECKLIST_VERSION'), ['export const reviewResponseSchema','export type RequirementReview'].every(x=>r('src/review/response.ts').includes(x)), ['export type ReviewItem','export type BatchReview'].every(x=>r('src/review/reviewer.ts').includes(x)))"` | exit 0; prints `true false true true` |
| P6 | Port 3000 is free on 127.0.0.1 (the suite starts the app) | `node -e "require('net').connect(3000,'127.0.0.1').on('connect',()=>{console.log('busy');process.exit(1)}).on('error',()=>console.log('free'))"` | exit 0; prints `free` |

## Acceptance Criteria

Test ids are `file > describe > it`, in `tests/review/verdict-memory.test.ts`. "Entry" means a `StoredVerdict`. Every result is compared with `toEqual`. `ok(r)` is `{ ok: true, review: r }`.

| # | When | Then | Proven by | Before |
|---|------|------|-----------|--------|
| AC1 | the constants are read | `CHECKLIST_VERSION` is `1`; `VERDICT_MEMORY_PATH` is `path.join(process.cwd(), "data", "verdict-memory.json")` | `constants > set the checklist version and the memory file path` | fails |
| AC2 | `verdictKey({ text: "The system shall start within 5 s of power-on.", verificationMethods: ["T"], checklistVersion: 1, model: "claude-opus-5-5", systemPromptVersion: 1 })` | returns `"2d9ccdef7150014917fec33ffcf4ace813dad9f80352bbab6687cc4c8ec0575b"` | `verdictKey > hashes text, methods, checklist version, model and prompt version` | fails |
| AC3 | the AC2 input with `verificationMethods` set to an array `m = ["T", "A"]`, and again with `["A", "T"]` | both return `"46dc9bfa5e4354bbb8da615ca114b53661c806c0cef22452fcb18c2605151ab7"`; after the call `m` still equals `["T", "A"]` | `verdictKey > ignores the order of the verification methods` | fails |
| AC4 | five calls, each with the AC2 input and exactly one part changed: `text` `"The system shall start within 6 s of power-on."`; `verificationMethods` `["A"]`; `checklistVersion` `2`; `model` `"fake-model"`; `systemPromptVersion` `2` | the AC2 key and the five keys are six different strings | `verdictKey > changes when any part changes` | fails |
| AC5 | `file` does not exist; `recallVerdicts(file, MODEL, [item(1), item(2)])` | returns `[null, null]`; afterwards `fs.existsSync(file)` is `false` | `recallVerdicts > returns null for every item when the file does not exist` | fails |
| AC6 | `rememberVerdicts(file, MODEL, [item(1)], { model: "claude-fallback-model", outcomes: [ok(REVIEW)] })` | `recallVerdicts(file, MODEL, [item(1)])` returns `[{ model: "claude-fallback-model", review: REVIEW }]`; `recallVerdicts(file, "claude-fallback-model", [item(1)])` returns `[null]` | `rememberVerdicts > stores a valid result under the requested model, with the model that answered` | fails |
| AC7 | `rememberVerdicts(file, MODEL, [item(1)], { model: MODEL, outcomes: [ok(REVIEW)] })`, then `recallVerdicts(file, MODEL, [item(2), { ...item(1), id: "REQ-99" }])` | returns `[null, { model: MODEL, review: REVIEW }]` | `recallVerdicts > ignores the requirement ID and keeps the order of the items` | fails |
| AC8 | the test writes to `file` the JSON of an object with three entries, each `{ model: MODEL, review: REVIEW }`: for `item(1)` under `verdictKey` with `checklistVersion: CHECKLIST_VERSION + 1` (other parts as in `key(1)`); for `item(2)` under `verdictKey` with `systemPromptVersion: SYSTEM_PROMPT_VERSION + 1` (other parts as in `key(2)`); for `item(3)` under `key(3)`. Then `recallVerdicts(file, MODEL, [item(1), item(2), item(3)])` | returns `[null, null, { model: MODEL, review: REVIEW }]` | `recallVerdicts > ignores entries stored with another checklist or system prompt version` | fails |
| AC9 | `rememberVerdicts(file, MODEL, [item(1), item(2), item(3), item(4), item(5)], { model: MODEL, outcomes: [ok(REVIEW), { ok: false, reason: "schema" }, { ok: false, reason: "rule", rule: 1 }, { ok: false, reason: "error" }, { ok: false, reason: "refusal" }] })` | `JSON.parse(fs.readFileSync(file, "utf8"))` equals `{ [key(1)]: { model: MODEL, review: REVIEW } }`; `recallVerdicts(file, MODEL, [item(1), item(2), item(3), item(4), item(5)])` returns `[{ model: MODEL, review: REVIEW }, null, null, null, null]` | `rememberVerdicts > stores only valid results` | fails |
| AC10 | `rememberVerdicts(file, MODEL, [item(1), item(2)], { model: null, outcomes: [{ ok: false, reason: "error" }, { ok: false, reason: "error" }] })`, then `rememberVerdicts(file, MODEL, [item(1)], { model: MODEL, outcomes: [{ ok: false, reason: "schema" }] })`, then `rememberVerdicts(file, MODEL, [item(1)], { model: null, outcomes: [ok(REVIEW)] })` | after the three calls, `fs.readdirSync(dir)` returns `[]` | `rememberVerdicts > writes nothing when no result is valid or no model answered` | fails |
| AC11 | three calls in order: `rememberVerdicts(file, MODEL, [item(1)], { model: MODEL, outcomes: [ok(REVIEW)] })`; the same with `[item(2)]` and `ok(FAIL_REVIEW)`; the same with `[item(1)]` and `ok(FAIL_REVIEW)` | `JSON.parse(fs.readFileSync(file, "utf8"))` equals `{ [key(1)]: { model: MODEL, review: FAIL_REVIEW }, [key(2)]: { model: MODEL, review: FAIL_REVIEW } }` | `rememberVerdicts > keeps the stored entries and replaces the entry with the same key` | fails |
| AC12 | `rememberVerdicts(file, MODEL, [item(1)], { model: MODEL, outcomes: [ok(REVIEW)] })`; then `vi.resetModules()` and `const fresh = await import("../../src/review/verdict-memory")`; then `fresh.recallVerdicts(file, MODEL, [item(1)])` | returns `[{ model: MODEL, review: REVIEW }]` | `recallVerdicts > reads the entries stored before the module was loaded again` | fails |
| AC13 | `file` holds the text `{"broken": `; `recallVerdicts(file, MODEL, [item(1)])`; then `rememberVerdicts(file, MODEL, [item(2)], { model: MODEL, outcomes: [ok(REVIEW)] })` | the recall returns `[null]` and does not throw; afterwards `JSON.parse(fs.readFileSync(file, "utf8"))` equals `{ [key(2)]: { model: MODEL, review: REVIEW } }` | `recallVerdicts > reads an unreadable file as an empty memory, replaced by the next store` | fails |
| AC14 | five cases, each written to `file` as JSON, then `recallVerdicts(file, MODEL, [item(1)])`. `V` is `{ model: MODEL, review: REVIEW }`. (a) `[]`; (b) `{ [key(1)]: V, [key(2)]: { model: MODEL, review: { ...REVIEW, A1: { result: "MAYBE", finding: null } } } }`; (c) `{ [key(1)]: V, abc: V }`; (d) `{ [key(1)]: V, [key(2)]: { ...V, extra: 1 } }`; (e) `{ [key(1)]: { model: MODEL, review: { index: 1, ...REVIEW } } }` | every case returns `[null]` | `recallVerdicts > reads a file with any entry of another form as an empty memory` | fails |
| AC15 | `rememberVerdicts(path.join(dir, "nested", "data", "verdict-memory.json"), MODEL, [item(1)], { model: MODEL, outcomes: [ok(REVIEW)] })`, where `nested` does not exist | `fs.readdirSync(path.join(dir, "nested", "data"))` returns `["verdict-memory.json"]` | `rememberVerdicts > creates the missing folders and leaves no temporary file` | fails |
| AC16 | `.gitignore` is read by git | `data/verdict-memory.json` and `tests/tmp/x` are ignored | V3 | fails |

## Verification

Run from the repository root.

| # | Command | Expected |
|---|---------|----------|
| V1 | `npx.cmd tsc --noEmit` | exit 0; no output |
| V2 | `npx.cmd vitest run tests/review/verdict-memory.test.ts tests/review/prompt.test.ts` | exit 0; the Vitest summary reports `20 passed` and no failed test |
| V3 | `git check-ignore data/verdict-memory.json tests/tmp/x` | exit 0; prints `data/verdict-memory.json` and `tests/tmp/x`, one per line |
| V4 | `npm.cmd test` | exit 0; the Vitest summary reports `254 passed` and no failed test |
| V5 | `node -e "const f=require('fs');console.log(f.existsSync('data'), f.existsSync('tests/tmp') ? f.readdirSync('tests/tmp').length : 0)"`, after V4 | exit 0; prints `false 0` |
| V6 | the P6 command | exit 0; prints `free` |

Test count: AC1–AC15 are 15 tests; `tests/review/prompt.test.ts` keeps its 5. The suite grows from 239 to 254.

Run V4 when the PC runs no other heavy work: the validation tests have time limits (spec § 8.10).

The task is done when every command gives its expected result.

## Files

- **May change:** `.gitignore`, `src/review/prompt.ts` (only the lines given in Context)
- **May create:** `src/review/verdict-memory.ts`, `tests/review/verdict-memory.test.ts`, `docs/reports/T-015-report.md`

## Out of Scope

- Skipping the AI service for recalled requirements, splitting into groups of 10, the review job, progress: the next task.
- The "Svuota memoria" control (FUN-028), the "from memory" indicator in the page and in sheet `Checks`, sheet `_meta`: later tasks.
- Catching write errors, retries, file locking between processes, a cache in RAM, asynchronous file access, pretty-printed JSON, timestamps or other fields in an entry, a version field in the file, migrating or backing up an unreadable file.
- Any change to `reviewer.ts`, `response.ts`, `fake.ts`, `review-requirements.ts`, their tests, or to the `SYSTEM_PROMPT` text.
