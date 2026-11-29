# T-018: Run a review over the validated requirements, with the verdict memory and groups of 10

- **Spec:** `docs/specs/2026-11-18-v1-requirements-reviewer-design.md` § 8.8 (Gruppi di 10, Errori), § 8.8.1, § 8.8.3, § 8.5
- **Requirements:** IF-004, OPS-003, FUN-026 (no AI call for a stored result), FUN-027 (every valid result stored), FUN-059, FUN-017 (C1–C3 still reported); the progress count of FUN-018
- **Depends on:** T-015

## Goal

`runReview` in `src/review/job.ts` returns one result per validated requirement. It sends to the AI only the requirements not found in the verdict memory, at most 10 per request, and reports the progress after each step.

## Context

- **What exists.**
  - `src/template/validate.ts`: the type `UploadedRequirement` (`row`, `id`, `text`, `verificationMethods`) and `VerificationMethod`.
  - `src/checks/code-checks.ts`: `runCodeChecks({ text, verificationMethods })` returns `{ C1, C2, C3, forbiddenTerms }`, type `CodeCheckResults`.
  - `src/checks/score.ts`: `scoreRequirement(codeChecks, aiChecks)` and the type `AiCheckResults` (`A1`–`A8`, `S1`, each a result).
  - `src/review/reviewer.ts`: the types `ReviewItem`, `BatchReview`, `ReviewRequirements`. A `ReviewRequirements` never throws, and returns one outcome per item, in item order.
  - `src/review/response.ts`: the type `RequirementReview`.
  - `src/review/verdict-memory.ts`: `recallVerdicts(filePath, model, items)` and `rememberVerdicts(filePath, model, items, batch)`.

  This task adds only the job function. The routes that start it, the job registry and the page are later tasks; nothing in `src/app/` changes.
- **Module `src/review/job.ts`.** It exports:

  | Export | Definition |
  |--------|-----------|
  | `REVIEW_GROUP_SIZE` | `10` |
  | `RequirementResult` | type, below |
  | `ReviewProgress` | type `{ processed: number; total: number }` |
  | `ReviewJobOptions` | type `{ reviewRequirements: ReviewRequirements; requestedModel: string; memoryPath: string; onProgress: (progress: ReviewProgress) => void }` |
  | `runReview(requirements: UploadedRequirement[], options: ReviewJobOptions): Promise<RequirementResult[]>` | the algorithm below |

  ```ts
  type RequirementResult = {
    row: number;
    id: string;
    text: string;
    verificationMethods: VerificationMethod[];
    codeChecks: CodeCheckResults;              // C1, C2, C3 and forbiddenTerms, from runCodeChecks
    review: RequirementReview | null;          // null when not evaluated
    source: "memory" | "ai" | null;            // null when not evaluated
    model: string | null;                      // the model that produced `review`; null when not evaluated
    notEvaluatedReason: "schema" | "rule" | "error" | "refusal" | null;  // the outcome's reason; null when evaluated
    score: number | null;                      // from scoreRequirement
    status: "GREEN" | "YELLOW" | "RED" | "NOT EVALUATED";  // from scoreRequirement
  };
  ```

- **Algorithm of `runReview`.**
  1. `total` is `requirements.length`. For each requirement, `codeChecks = runCodeChecks(requirement)`, and its review item is `{ id, text, verificationMethods, codeChecks: { C1, C2, C3 } }`: exactly these four keys, and `codeChecks` without `forbiddenTerms`.
  2. Call `recallVerdicts(options.memoryPath, options.requestedModel, items)` once, with every item.
  3. Every requirement with a stored entry gets its result now: `review` and `model` from the entry, `source: "memory"`.
  4. Call `options.onProgress({ processed: <number of stored entries found>, total })`. This call happens once, also when no entry was found and when `requirements` is empty.
  5. The requirements without a stored entry, in the order of `requirements`, are split into consecutive groups of `REVIEW_GROUP_SIZE`; the last group may be smaller. For each group, one after the other (never in parallel):
     1. `batch = await options.reviewRequirements(groupItems)`.
     2. For position `i` of the group: if `batch.outcomes[i].ok` is `true`, the result has `review` from the outcome, `model: batch.model`, `source: "ai"`. Otherwise `review: null`, `model: null`, `source: null`, `notEvaluatedReason` the outcome's `reason`.
     3. Call `rememberVerdicts(options.memoryPath, options.requestedModel, groupItems, batch)` inside `try { … } catch { }`. Any error it throws is ignored and the review goes on (FUN-059, decided by the human partner).
     4. Add the group's size to `processed` and call `options.onProgress({ processed, total })`.
  6. `score` and `status` of every result come from `scoreRequirement({ C1, C2, C3 }, aiChecks)`. `aiChecks` is `{ A1: review.A1.result, …, A8: review.A8.result, S1: review.S1.result }` when `review` is not `null`, and `null` otherwise.
  7. Return the results in the order of `requirements`.

  `reviewRequirements` is not wrapped in `try`: its contract says it never throws. No other error handling is added.
- **Decisions of the human partner** (spec § 8.8.1):
  - the total is the number of requirements; those found in memory count as processed as soon as the review starts;
  - a verdict memory that cannot be written never stops the review, and no message is produced here. The notice shown before a review (FUN-060) is part of the page task.
- **Test fixtures**, defined in `tests/review/job.test.ts`:
  - `req(n)`: `{ row: n + 1, id: "REQ-" + n, text: "The system shall do task " + n + ".", verificationMethods: ["T"] }`. Its code checks are `{ C1: "PASS", C2: "PASS", C3: "PASS", forbiddenTerms: [] }`.
  - `item(n)`: `{ id: "REQ-" + n, text: "The system shall do task " + n + ".", verificationMethods: ["T"], codeChecks: { C1: "PASS", C2: "PASS", C3: "PASS" } }`.
  - `reqs(a, b)`: `[req(a), …, req(b)]`; `items(a, b)`: `[item(a), …, item(b)]`.
  - `REVIEW`: A1–A8 each `{ result: "PASS", finding: null }`, `S1: { result: "PASS", corrections: [] }`, `suggestedRequirements: []`, `suggestedVerificationMethods: []`, `methodRationale: null`. Its score is 100, status `GREEN`.
  - `FAIL_REVIEW`: `REVIEW` with `A1: { result: "FAIL", finding: "The response time is not quantified." }` and `suggestedRequirements: ["The system shall respond within [TBD: maximum response time]."]`. Its score is 92, status `GREEN`.
  - `ok(r)`: `{ ok: true, review: r }`. `MODEL`: `"claude-opus-5-5"`.
  - `recorder(answer)`: returns `{ calls, review }`. `review` is a `ReviewRequirements` that pushes a copy of each `items` argument into `calls` and returns `answer(items, callIndex)`, where `callIndex` counts from 0. `allOk(model)` is the answer `(items) => ({ model, outcomes: items.map(() => ok(REVIEW)) })`.
  - `progress`: an array; `onProgress` pushes a copy of each argument into it.
  - a temporary folder per test, as in `tests/review/verdict-memory.test.ts`: `beforeEach` runs `fs.mkdirSync("tests/tmp", { recursive: true })` and `dir = fs.mkdtempSync(path.join("tests", "tmp", "job-"))`; `afterEach` removes `dir`. `memoryPath` is `path.join(dir, "verdict-memory.json")`, unless a criterion says otherwise. No test touches `data/`.
  - Unless a criterion says otherwise, `requestedModel` is `MODEL` and the answer is `allOk(MODEL)`.
- **Drive C:** temporary files go only in `tests/tmp/`.

## Preconditions

| # | Fact | Check | Expected |
|---|------|-------|----------|
| P1 | T-017, the last task, is approved | `node -e "console.log(require('fs').readFileSync('docs/tasks/INDEX.md','utf8').split('\n').find(x=>x.includes('(T-017-')).includes('APPROVED'))"` | exit 0; prints `true` |
| P2 | The suite passes | `npm.cmd test` | exit 0; the Vitest summary reports `254 passed` and no failed test |
| P3 | The new files do not exist | `node -e "const f=require('fs');console.log(['src/review/job.ts','tests/review/job.test.ts'].map(p=>f.existsSync(p)).join(' '))"` | exit 0; prints `false false` |
| P4 | The modules this task imports export what it uses | `node -e "const r=p=>require('fs').readFileSync(p,'utf8');console.log(['export function recallVerdicts(','export function rememberVerdicts('].every(x=>r('src/review/verdict-memory.ts').includes(x)), r('src/checks/code-checks.ts').includes('export function runCodeChecks('), ['export function scoreRequirement(','export type AiCheckResults'].every(x=>r('src/checks/score.ts').includes(x)), r('src/template/validate.ts').includes('export type UploadedRequirement'), ['export type ReviewItem','export type BatchReview','export type ReviewRequirements'].every(x=>r('src/review/reviewer.ts').includes(x)))"` | exit 0; prints `true true true true true` |
| P5 | Port 3000 is free on 127.0.0.1 (the suite starts the app) | `node -e "require('net').connect(3000,'127.0.0.1').on('connect',()=>{console.log('busy');process.exit(1)}).on('error',()=>console.log('free'))"` | exit 0; prints `free` |

## Acceptance Criteria

Test ids are `tests/review/job.test.ts > runReview > <name>`. Every comparison uses `toEqual`. "Evaluated by REVIEW" means `review: REVIEW, source: "ai", model: MODEL, notEvaluatedReason: null, score: 100, status: "GREEN"`.

| # | When | Then | Proven by | Before |
|---|------|------|-----------|--------|
| AC1 | `runReview(reqs(1, 23), …)`, empty memory | `calls` equals `[items(1, 10), items(11, 20), items(21, 23)]` | `sends the requirements to the AI in groups of 10, in file order` | fails |
| AC2 | the AC1 run | `progress` equals `[{ processed: 0, total: 23 }, { processed: 10, total: 23 }, { processed: 20, total: 23 }, { processed: 23, total: 23 }]` | `reports the progress after reading the memory and after each group` | fails |
| AC3 | before the run, `rememberVerdicts(memoryPath, MODEL, [item(2), item(5)], { model: MODEL, outcomes: [ok(REVIEW), ok(REVIEW)] })`; then `runReview(reqs(1, 12), …)` | `calls` equals `[[item(1), item(3), item(4), item(6), item(7), item(8), item(9), item(10), item(11), item(12)]]`; `progress` equals `[{ processed: 2, total: 12 }, { processed: 12, total: 12 }]`; the `source` of the 12 results, in order, is `ai, memory, ai, ai, memory, ai, ai, ai, ai, ai, ai, ai` | `does not send the requirements found in the verdict memory` | fails |
| AC4 | `runReview(reqs(1, 12), …)` with the answer: call 0 returns `{ model: MODEL, outcomes: [ok(REVIEW) × 9, { ok: false, reason: "schema" }] }`, call 1 returns `{ model: MODEL, outcomes: [ok(FAIL_REVIEW), ok(FAIL_REVIEW)] }` | afterwards `recallVerdicts(memoryPath, MODEL, items(1, 12))` equals 9 × `{ model: MODEL, review: REVIEW }`, then `null`, then 2 × `{ model: MODEL, review: FAIL_REVIEW }` | `stores every valid result it receives` | fails |
| AC5 | `runReview(reqs(1, 25), …)` with the answer: call 1 returns `{ model: null, outcomes: <one { ok: false, reason: "error" } per item> }`, calls 0 and 2 `allOk(MODEL)` | `calls.length` is 3; results 1–10 and 21–25 have status `GREEN`; results 11–20 have status `NOT EVALUATED` and `notEvaluatedReason: "error"`; the last element of `progress` is `{ processed: 25, total: 25 }` | `continues with the next groups when a request fails` | fails |
| AC6 | `runReview([{ row: 2, id: "REQ-1", text: "The system shall start within 5 s of power-on.", verificationMethods: ["T"] }], …)` | returns `[{ row: 2, id: "REQ-1", text: "The system shall start within 5 s of power-on.", verificationMethods: ["T"], codeChecks: { C1: "PASS", C2: "PASS", C3: "PASS", forbiddenTerms: [] }, review: REVIEW, source: "ai", model: "claude-opus-5-5", notEvaluatedReason: null, score: 100, status: "GREEN" }]` | `returns the fields of a requirement reviewed by the AI` | fails |
| AC7 | before the run, `rememberVerdicts(memoryPath, MODEL, [item(1)], { model: "claude-fallback-model", outcomes: [ok(FAIL_REVIEW)] })`; then `runReview([req(1)], …)` | `calls` equals `[]`; returns `[{ row: 2, id: "REQ-1", text: "The system shall do task 1.", verificationMethods: ["T"], codeChecks: { C1: "PASS", C2: "PASS", C3: "PASS", forbiddenTerms: [] }, review: FAIL_REVIEW, source: "memory", model: "claude-fallback-model", notEvaluatedReason: null, score: 92, status: "GREEN" }]` | `returns the fields of a requirement found in the verdict memory` | fails |
| AC8 | `runReview([req(1), req(2), req(3), { row: 5, id: "REQ-4", text: "The system will provide relevant data.", verificationMethods: [] }], …)` with the answer `{ model: MODEL, outcomes: [{ ok: false, reason: "schema" }, { ok: false, reason: "rule", rule: 3 }, { ok: false, reason: "error" }, { ok: false, reason: "refusal" }] }` | `calls[0][3]` equals `{ id: "REQ-4", text: "The system will provide relevant data.", verificationMethods: [], codeChecks: { C1: "FAIL", C2: "FAIL", C3: "FAIL" } }`. Result `k` (k = 0…3) equals the requirement's four fields plus `codeChecks` (for REQ-4 `{ C1: "FAIL", C2: "FAIL", C3: "FAIL", forbiddenTerms: ["relevant"] }`, for the others all `PASS` with `[]`), `review: null`, `source: null`, `model: null`, `score: null`, `status: "NOT EVALUATED"`, and `notEvaluatedReason` `"schema"`, `"rule"`, `"error"`, `"refusal"` in that order | `marks a requirement without a valid AI result NOT EVALUATED, with its reason and its code checks` | fails |
| AC9 | `fs.writeFileSync(path.join(dir, "blocker"), "x")`; `runReview(reqs(1, 12), …)` with `memoryPath` `path.join(dir, "blocker", "verdict-memory.json")` (its folder is a file, so `rememberVerdicts` throws `EEXIST`) | the promise resolves; `calls.length` is 2; every result is evaluated by REVIEW; the last element of `progress` is `{ processed: 12, total: 12 }` | `continues and returns every result when the verdict memory cannot be written` | fails |
| AC10 | `runReview([req(1)], …)` with `requestedModel` `"fake-model"` and the answer `allOk("fake-model-answer")` | afterwards `recallVerdicts(memoryPath, "fake-model", [item(1)])` equals `[{ model: "fake-model-answer", review: REVIEW }]`, and `recallVerdicts(memoryPath, MODEL, [item(1)])` equals `[null]` | `stores the results under the requested model` | fails |
| AC11 | `runReview([], …)` | returns `[]`; `calls` equals `[]`; `progress` equals `[{ processed: 0, total: 0 }]`; `fs.existsSync(memoryPath)` is `false` | `returns no result for an empty list` | fails |

## Verification

Run from the repository root.

| # | Command | Expected |
|---|---------|----------|
| V1 | `npx.cmd tsc --noEmit` | exit 0; no output |
| V2 | `npx.cmd vitest run tests/review/job.test.ts` | exit 0; the Vitest summary reports `11 passed` and no failed test |
| V3 | `npm.cmd test` | exit 0; the Vitest summary reports `265 passed` and no failed test |
| V4 | `node -e "const f=require('fs');console.log(f.existsSync('data'), f.existsSync('tests/tmp') ? f.readdirSync('tests/tmp').length : 0)"`, after V3 | exit 0; prints `false 0` |
| V5 | the P5 command | exit 0; prints `free` |

Test count: AC1–AC11 are 11 tests. The suite grows from 254 to 265.

Run P2 and V3 when the computer runs no other heavy work (spec § 8.10). If the only failure of either is `tests/server/startup.test.ts` with `JavaScript heap out of memory` during `next build` (`docs/ecss/TR.md` § 5.2, PB-9), close other programs and run it once more, recording both runs in the report.

The task is done when every command gives its expected result.

## Files

- **May create:** `src/review/job.ts`, `tests/review/job.test.ts`, `docs/reports/T-018-report.md`

## Out of Scope

- Any change to an existing file under `src/` or `tests/`.
- Routes, the job registry, polling, the upload, the page, the notice of FUN-060, the export: later tasks.
- Choosing the reviewer or the requested model from the environment: the caller passes them.
- Running groups in parallel, retries, timeouts, cancelling a review, sending a repeated text only once, logging.
- Catching errors of `reviewRequirements`, `recallVerdicts` or `onProgress`.
