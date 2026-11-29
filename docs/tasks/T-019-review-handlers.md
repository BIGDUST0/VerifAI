# T-019: Upload a requirements file, start one review at a time, and report its state, in request handlers

- **Spec:** `docs/specs/2026-11-18-v1-requirements-reviewer-design.md` § 8.8.1 (decisions and choices of 2026-11-29, "task delle route"), § 8.8 (API key), § 8.11 (Caricamento, Elenco degli errori)
- **Requirements:** FUN-002 (no AI call for a rejected file), FUN-003, FUN-061, FUN-062 (the state the page reads), OPS-002 (validation without a key, no review), the state served for FUN-018
- **Depends on:** T-018

## Goal

`createReviewHandlers` in `src/server/reviews.ts` returns a `POST` handler that validates an uploaded file and starts at most one review at a time, and a `GET` handler that reports the state of the last review.

## Context

- **What exists.**
  - `src/template/validate.ts`: `validateUpload(bytes: ArrayBuffer)` returns `{ ok: true, requirements }` or `{ ok: false, errors }`. The types are `ValidationError` (`code`, and optionally `row`, `column`, `id`, `duplicateOfRow`, `duplicateOfId`) and `UploadedRequirement`.
  - `src/review/job.ts`: `runReview(requirements, { reviewRequirements, requestedModel, memoryPath, onProgress })` and the type `RequirementResult`. Before its first `await`, `runReview` calls `onProgress` once.
  - `src/review/review-requirements.ts`: `anthropicClientOptions(env)` returns `null` when `ANTHROPIC_API_KEY` is missing or blank. It also exports `claudeReviewRequirements` and `REVIEW_MODEL` (`"claude-opus-5-5"`).
  - `src/review/fake.ts`: `fakeReviewRequirements` and `FAKE_MODEL` (`"fake-model"`).
  - `src/review/reviewer.ts`: the type `ReviewRequirements`.

  This task adds only a module and its tests. The route file that serves the handlers (`src/app/reviews/route.ts`) is the next task, and nothing in `src/app/` changes here. A Next.js route file may export only HTTP methods, so the handlers are built by a factory that the tests call with a temporary memory file and a controlled review function.
- **Module `src/server/reviews.ts`.** It exports:

  | Export | Definition |
  |--------|-----------|
  | `MAX_UPLOAD_BYTES` | `5242880` |
  | `MAX_REPORTED_ERRORS` | `500` |
  | `MAX_REPORTED_ID_LENGTH` | `100` |
  | `ALLOWED_ORIGINS` | `["http://localhost:3000", "http://127.0.0.1:3000"]` |
  | `ReviewSetup` | type `{ reviewRequirements: ReviewRequirements; requestedModel: string }` |
  | `reviewSetup(env: NodeJS.ProcessEnv): ReviewSetup \| null` | the selection below |
  | `ReviewHandlers` | type `{ POST: (request: Request) => Promise<Response>; GET: () => Response }` |
  | `createReviewHandlers(options: { getSetup: () => ReviewSetup \| null; memoryPath: string }): ReviewHandlers` | the handlers below |

- **`reviewSetup(env)`.**
  - If `env.REVIEWER_FAKE_AI` is exactly `"1"`, it returns `{ reviewRequirements: fakeReviewRequirements, requestedModel: FAKE_MODEL }`, with or without a key.
  - Otherwise, if `anthropicClientOptions(env)` is not `null`, it returns `{ reviewRequirements: claudeReviewRequirements, requestedModel: REVIEW_MODEL }`.
  - Otherwise it returns `null`.
- **State.** Each call of `createReviewHandlers` has its own registry, held in its closure: the last review, or none. A review is `{ state: "running" | "done" | "failed", processed, total, results }`. Nothing goes to disk except what `runReview` stores in the verdict memory.
- **`POST(request)`.** It runs these steps in order. The first step that answers ends the request. Every answer is `Response.json(body, { status })`.
  1. **Origin.** If `request.headers.get("origin")` is not one of `ALLOWED_ORIGINS`, compared exactly, the answer is 403 `{ result: "forbidden_origin" }`. A missing header is not allowed. The body is not read.
  2. **Size.** If the `content-length` header is present and its number is greater than `MAX_UPLOAD_BYTES`, the answer is 422 `{ result: "invalid", errors: [{ code: "V02" }], errorCount: 1 }`, and the body is not read. Otherwise the body is read from `request.body` with a reader, one chunk at a time. As soon as the bytes read exceed `MAX_UPLOAD_BYTES`, the reader is cancelled and the answer is the same V02 answer. A `null` body counts as 0 bytes. The chunks read are joined into one `ArrayBuffer`.
  3. **Validation.** `validateUpload(bytes)`. If it throws or rejects, the answer is 500 `{ result: "internal_error" }`, with no message.
  4. **Invalid file.** If the result is not `ok`, the answer is 422 `{ result: "invalid", errors, errorCount }`. `errorCount` is the number of errors found. `errors` holds the first `MAX_REPORTED_ERRORS` of them, in order. In each reported error, `id` and `duplicateOfId`, when present, are cut when longer than `MAX_REPORTED_ID_LENGTH` Unicode code points: they keep their first 100 code points followed by `…` (U+2026). Every other field stays as it is, and no field is added.
  5. **Key.** `setup = options.getSetup()`, called once per request that reaches this step. If it is `null`, the answer is 503 `{ result: "missing_api_key", total }`, where `total` is the number of validated requirements.
  6. **Running review.** If the last review is `running`, the answer is 409 `{ result: "review_running" }`. Steps 6 and 7 run with no `await` between them, so two simultaneous uploads cannot both start a review.
  7. **Start.** The last review becomes `{ state: "running", processed: 0, total, results: null }`. `runReview(requirements, { reviewRequirements: setup.reviewRequirements, requestedModel: setup.requestedModel, memoryPath: options.memoryPath, onProgress })` is called and not awaited. `onProgress` copies `processed` and `total` into this review. When the promise resolves, the review becomes `done` with its results. When it rejects, the review becomes `failed`, and `processed` and `total` keep their last values. The rejection is caught, so it is never unhandled. The answer is 202 `{ result: "started", total }`.

  A review that ends (`done` or `failed`) is kept until the next one starts, and the next one replaces it.
- **`GET()`.** Always 200, with:
  - `{ state: "none" }` before the first review starts;
  - `{ state: "running", processed, total }`;
  - `{ state: "done", processed, total, results }`;
  - `{ state: "failed", processed, total }`.

  `GET` does not check `Origin`.
- **Decisions of the human partner** (spec § 8.8.1, 2026-11-29): one review at a time, and the page reconnects to it (FUN-061, FUN-062); the first 500 errors plus their total, IDs cut at 100 characters (FUN-003); without a key a file is still validated and its errors returned, and a valid file is not reviewed (OPS-002).
- **Test fixtures**, defined in `tests/server/reviews.test.ts`:
  - `vi.mock("../../src/template/validate", async (importOriginal) => { const actual = await importOriginal<typeof import("../../src/template/validate")>(); return { ...actual, validateUpload: vi.fn(actual.validateUpload) }; })`. `validateUpload` then behaves as the real one, unless a test overrides one call.
  - `standardFile()`: an ExcelJS workbook with sheet `Requirements`, whose A1–D1 are `ID`, `Requirement`, `Verification Method`, `Traceability`, and sheet `_meta`, whose A1 is `template_version` and B1 is the number `1`. This is the same as in `tests/template/validate.test.ts`. `file(rows)` is async: it writes `rows[k]` (an array of strings) into row `k + 2` of a `standardFile()`, from column A, and returns `await workbook.xlsx.writeBuffer()`.
  - `TWO` and `ONE` are built once, in a `beforeAll`. `TWO`: `await file([["REQ-1", "The system shall start within 5 s of power-on.", "T"], ["REQ-2", "The system shall log every error.", "I"]])`. It validates to REQ-1 (row 2, methods `["T"]`) and REQ-2 (row 3, methods `["I"]`). The code checks of both are `{ C1: "PASS", C2: "PASS", C3: "PASS", forbiddenTerms: [] }`. `ONE`: `await file([["REQ-3", "The system shall stop within 2 s.", "T"]])`, with the same code checks.
  - `ITEMS_TWO`: the review items of `TWO`, `[{ id: "REQ-1", text: "The system shall start within 5 s of power-on.", verificationMethods: ["T"], codeChecks: { C1: "PASS", C2: "PASS", C3: "PASS" } }, { id: "REQ-2", text: "The system shall log every error.", verificationMethods: ["I"], codeChecks: { C1: "PASS", C2: "PASS", C3: "PASS" } }]`.
  - `REVIEW`: as in `tests/review/job.test.ts` (A1–A8 `{ result: "PASS", finding: null }`, `S1: { result: "PASS", corrections: [] }`, `suggestedRequirements: []`, `suggestedVerificationMethods: []`, `methodRationale: null`). Its score is 100, status `GREEN`.
  - `post(handlers, body, headers = { Origin: "http://localhost:3000" })`: `handlers.POST(new Request("http://127.0.0.1:3000/reviews", { method: "POST", body, headers, duplex: "half" } as RequestInit))`. Node needs `duplex: "half"` for a stream body. The `lib: ["dom"]` of `tsconfig.json` declares a `RequestInit` without `duplex`, so the object is cast. `state(handlers)`: `await handlers.GET().json()`.
  - `recorder()`: returns `{ calls, setup }`. `setup` is `{ reviewRequirements, requestedModel: "fake-model" }`, and `reviewRequirements` pushes a copy of its `items` into `calls` and returns `{ model: "fake-model", outcomes: items.map(() => ({ ok: true, review: REVIEW })) }`.
  - `gated()`: like `recorder()`, but `reviewRequirements` waits for a promise that the test resolves by calling `open()` before it returns. It returns `{ calls, setup, open }`.
  - `stream6MiB()`: returns `{ body, pulled }`. `body` is a `ReadableStream` whose `pull` enqueues a `Uint8Array` of 65 536 zero bytes and adds 65 536 to `pulled()`, until 6 291 456 bytes have been enqueued, then closes. Checked on this PC (`tests/scripts/t019claude/facts2.cjs`): a `Request` built on such a stream pulls 65 536 bytes before anything reads it.
  - `handlers = createReviewHandlers({ getSetup: () => setup, memoryPath })`, with `setup` from the criterion. Each test builds its own handlers.
  - A temporary folder per test, as in `tests/review/job.test.ts`: `beforeEach` runs `fs.mkdirSync("tests/tmp", { recursive: true })` and `dir = fs.mkdtempSync(path.join("tests", "tmp", "reviews-"))`, and `afterEach` removes `dir`. `memoryPath` is `path.join(dir, "verdict-memory.json")`. No test touches `data/`, and no test calls the real AI service.
  - "Wait until X", with X a full body, means `await vi.waitFor(async () => expect(await state(handlers)).toEqual(X))`, with the default timeout. "Wait until done, with F" means `await vi.waitFor(async () => expect((await state(handlers)).state).toEqual("done"))`, then each field listed in F is compared with `toEqual` on one more `state(handlers)`.
- **Drive C:** temporary files go only in `tests/tmp/`.

## Preconditions

| # | Fact | Check | Expected |
|---|------|-------|----------|
| P1 | T-018, the last task, is approved | `node -e "console.log(require('fs').readFileSync('docs/tasks/INDEX.md','utf8').split('\n').find(x=>x.includes('(T-018-')).includes('APPROVED'))"` | exit 0; prints `true` |
| P2 | The suite passes | `npm.cmd test` | exit 0; the Vitest summary reports `265 passed` and no failed test |
| P3 | The new files do not exist | `node -e "const f=require('fs');console.log(['src/server/reviews.ts','tests/server/reviews.test.ts'].map(p=>f.existsSync(p)).join(' '))"` | exit 0; prints `false false` |
| P4 | The modules this task imports export what it uses | `node -e "const r=p=>require('fs').readFileSync(p,'utf8');console.log(['export async function runReview(','export type RequirementResult'].every(x=>r('src/review/job.ts').includes(x)), ['export function anthropicClientOptions(','export const claudeReviewRequirements','export const REVIEW_MODEL = \"claude-opus-5-5\"'].every(x=>r('src/review/review-requirements.ts').includes(x)), ['export const fakeReviewRequirements','export const FAKE_MODEL = \"fake-model\"'].every(x=>r('src/review/fake.ts').includes(x)), ['export async function validateUpload(','export type ValidationError'].every(x=>r('src/template/validate.ts').includes(x)), r('src/review/verdict-memory.ts').includes('export function recallVerdicts('))"` | exit 0; prints `true true true true true` |
| P5 | Port 3000 is free on 127.0.0.1 (the suite starts the app) | `node -e "require('net').connect(3000,'127.0.0.1').on('connect',()=>{console.log('busy');process.exit(1)}).on('error',()=>console.log('free'))"` | exit 0; prints `free` |

## Acceptance Criteria

Test ids are `tests/server/reviews.test.ts > <describe> > <name>`. Every comparison uses `toEqual`. Unless a criterion says otherwise, `setup` is `recorder().setup` and the request has `Origin: http://localhost:3000`. "Status S, body B" means `response.status` is S and `await response.json()` equals B.

**`reviewSetup`**

| # | When | Then | Proven by | Before |
|---|------|------|-----------|--------|
| AC1 | `reviewSetup({ REVIEWER_FAKE_AI: "1" })` and `reviewSetup({ REVIEWER_FAKE_AI: "1", ANTHROPIC_API_KEY: "sk-test" })` | each equals `{ reviewRequirements: fakeReviewRequirements, requestedModel: "fake-model" }` | `reviewSetup > selects the simulated AI when REVIEWER_FAKE_AI is 1` | fails |
| AC2 | `reviewSetup({ ANTHROPIC_API_KEY: "sk-test" })` and `reviewSetup({ REVIEWER_FAKE_AI: "true", ANTHROPIC_API_KEY: "sk-test" })` | each equals `{ reviewRequirements: claudeReviewRequirements, requestedModel: "claude-opus-5-5" }` | `reviewSetup > selects Claude when the key is set and REVIEWER_FAKE_AI is not 1` | fails |
| AC3 | `reviewSetup({})`, `reviewSetup({ ANTHROPIC_API_KEY: "   " })`, `reviewSetup({ REVIEWER_FAKE_AI: "0" })` | each equals `null` | `reviewSetup > returns null without a key and without the simulated AI` | fails |

**Handlers**

| # | When | Then | Proven by | Before |
|---|------|------|-----------|--------|
| AC4 | new handlers; `GET()` | status 200, body `{ state: "none" }` | `review handlers > reports no review before the first upload` | fails |
| AC5 | `post(handlers, TWO, headers)` with `headers`, one test each: `{}` (no Origin), `{ Origin: "http://evil.example" }`, `{ Origin: "http://localhost:3001" }`, `{ Origin: "https://localhost:3000" }`, `{ Origin: "null" }` | status 403, body `{ result: "forbidden_origin" }`; `calls` equals `[]`; `state(handlers)` equals `{ state: "none" }` | `review handlers > rejects a request whose Origin is <label>`, an `it.each` with the labels `missing`, `http://evil.example`, `http://localhost:3001`, `https://localhost:3000`, `null` | fails |
| AC6 | `post(handlers, stream6MiB().body, { Origin: "http://evil.example" })` | status 403; `pulled()` is at most `131072` | `review handlers > does not read the body of a request with a foreign Origin` | fails |
| AC7 | `post(handlers, TWO, { Origin })` with `Origin` `http://localhost:3000`, then in a second test `http://127.0.0.1:3000` | status 202, body `{ result: "started", total: 2 }` | `review handlers > accepts the Origin <origin>`, an `it.each` with the two origins | fails |
| AC8 | `post(handlers, new Uint8Array(5242880))` | status 422, body `{ result: "invalid", errors: [{ code: "V01" }], errorCount: 1 }` | `review handlers > validates a body of exactly 5242880 bytes` | fails |
| AC9 | `post(handlers, new Uint8Array(5242881))` | status 422, body `{ result: "invalid", errors: [{ code: "V02" }], errorCount: 1 }` | `review handlers > rejects a body of 5242881 bytes with V02` | fails |
| AC10 | `post(handlers, stream6MiB().body)`, with no `Content-Length` | status 422, body `{ result: "invalid", errors: [{ code: "V02" }], errorCount: 1 }`; `pulled()` is at most `5373952` | `review handlers > stops reading a body without Content-Length once it exceeds 5242880 bytes` | fails |
| AC11 | `post(handlers, stream6MiB().body, { Origin: "http://localhost:3000", "Content-Length": "5242881" })` | status 422, body `{ result: "invalid", errors: [{ code: "V02" }], errorCount: 1 }`; `pulled()` is at most `131072` | `review handlers > does not read a body whose Content-Length exceeds 5242880 bytes` | fails |
| AC12 | `vi.mocked(validateUpload).mockRejectedValueOnce(new Error("failure at C:\\secret\\path"))`; `post(handlers, TWO)` | status 500; `await response.text()` equals `'{"result":"internal_error"}'`; `calls` equals `[]` | `review handlers > answers a validation exception with a generic error` | fails |
| AC13 | `post(handlers, await file(<502 rows: row k + 2 is ["REQ-" + (k + 1)], k = 0…501>))` | status 422, body `{ result: "invalid", errorCount: 503, errors: <500 entries: entry k is { code: "V08", row: k + 2, column: "Requirement" }, k = 0…499> }` | `review handlers > returns the first 500 errors and the total number of errors` | fails |
| AC14 | `post(handlers, await file([["A".repeat(150), "The system shall start."], ["a".repeat(150), "The system shall stop."], ["B".repeat(100), "The system shall log."], ["b".repeat(100), "The system shall wait."], ["😀".repeat(150), "The system shall run."], ["😀".repeat(150) + "-", "The system shall halt."]]))` | status 422, body `{ result: "invalid", errorCount: 3, errors: [{ code: "V07", row: 3, column: "ID", id: "a".repeat(100) + "…", duplicateOfRow: 2, duplicateOfId: "A".repeat(100) + "…" }, { code: "V07", row: 5, column: "ID", id: "b".repeat(100), duplicateOfRow: 4, duplicateOfId: "B".repeat(100) }, { code: "V07", row: 7, column: "ID", id: "😀".repeat(100) + "…", duplicateOfRow: 6, duplicateOfId: "😀".repeat(100) + "…" }] }` | `review handlers > cuts IDs longer than 100 characters in the errors` | fails |
| AC15 | `setup` is `null`; `post(handlers, new Uint8Array([1, 2, 3]))`, then `post(handlers, TWO)` | the first: status 422, body `{ result: "invalid", errors: [{ code: "V01" }], errorCount: 1 }`. The second: status 503, body `{ result: "missing_api_key", total: 2 }`. Afterwards `state(handlers)` equals `{ state: "none" }` | `review handlers > validates a file without a key and does not start a review` | fails |
| AC16 | `let setup = null`, handlers with `getSetup: () => setup`; `post(handlers, TWO)`; then `setup = recorder().setup`; `post(handlers, TWO)` | the first: status 503. The second: status 202, body `{ result: "started", total: 2 }` | `review handlers > reads the setup at every upload` | fails |
| AC17 | `post(handlers, TWO)` | status 202, body `{ result: "started", total: 2 }`. Wait until `{ state: "done", processed: 2, total: 2, results: [R1, R2] }`, where `Rk` is `{ row, id, text, verificationMethods }` of requirement k, plus `codeChecks: { C1: "PASS", C2: "PASS", C3: "PASS", forbiddenTerms: [] }, review: REVIEW, source: "ai", model: "fake-model", notEvaluatedReason: null, score: 100, status: "GREEN"`. `calls` equals `[ITEMS_TWO]`. `recallVerdicts(memoryPath, "fake-model", ITEMS_TWO)` equals `[{ model: "fake-model", review: REVIEW }, { model: "fake-model", review: REVIEW }]` | `review handlers > starts a review and reports its results` | fails |
| AC18 | `setup` is `gated().setup`; `post(handlers, TWO)` | status 202. Then `state(handlers)` equals `{ state: "running", processed: 0, total: 2 }`. After `open()`, wait until done, with `processed: 2`, `total: 2` | `review handlers > reports the progress of a running review` | fails |
| AC19 | `setup` is `gated().setup`; `post(handlers, TWO)`; then `post(handlers, TWO)` and `post(handlers, new Uint8Array([1, 2, 3]))`; then `open()` and wait until `done`; then `post(handlers, ONE)` | the second post: status 409, body `{ result: "review_running" }`. The third: status 422, body `{ result: "invalid", errors: [{ code: "V01" }], errorCount: 1 }`. `calls.length` is 1 before `open()`. After `open()`, wait until done. The fourth post: status 202, body `{ result: "started", total: 1 }`, and then wait until done, with `processed: 1`, `total: 1`, and `results.map((r) => r.id)` equal to `["REQ-3"]` | `review handlers > refuses to start a review while one is running` | fails |
| AC20 | `setup` is `gated().setup`; `const [a, b] = await Promise.all([post(handlers, TWO), post(handlers, TWO)])` | `[a.status, b.status].sort()` equals `[202, 409]`; `calls.length` is 1 | `review handlers > starts only one review for two simultaneous uploads` | fails |
| AC21 | `setup.reviewRequirements` rejects with `new Error("broken")` on its first call and answers like `recorder()` afterwards; `post(handlers, TWO)`; wait until `{ state: "failed", processed: 0, total: 2 }`; then `post(handlers, TWO)` | the first post: status 202. The second post: status 202, and then wait until done, with `processed: 2`, `total: 2` | `review handlers > marks a review failed when it throws, and starts the next one` | fails |

## Verification

Run from the repository root.

| # | Command | Expected |
|---|---------|----------|
| V1 | `npx.cmd tsc --noEmit` | exit 0; no output |
| V2 | `npx.cmd vitest run tests/server/reviews.test.ts` | exit 0; the Vitest summary reports `26 passed` and no failed test |
| V3 | `npm.cmd test` | exit 0; the Vitest summary reports `291 passed` and no failed test |
| V4 | `node -e "const f=require('fs');console.log(f.existsSync('data'), f.existsSync('tests/tmp') ? f.readdirSync('tests/tmp').length : 0)"`, after V3 | exit 0; prints `false 0` |
| V5 | the P5 command | exit 0; prints `free` |

Test count: AC1–AC4 are 4 tests, AC5 is 5, AC6 is 1, AC7 is 2, and AC8–AC21 are 14. That makes 26, and the suite grows from 265 to 291.

Run P2 and V3 when the computer runs no other heavy work (spec § 8.10). If the only failure of either is `tests/server/startup.test.ts` with `JavaScript heap out of memory` during `next build` (`docs/ecss/TR.md` § 5.2, PB-9), close other programs and run it once more, recording both runs in the report.

The task is done when every command gives its expected result.

## Files

- **May create:** `src/server/reviews.ts`, `tests/server/reviews.test.ts`, `docs/reports/T-019-report.md`

## Out of Scope

- Any change to an existing file under `src/` or `tests/`, including `src/app/` and `tests/server/startup.test.ts`. The route file and its test with the app running are the next task.
- The page, the polling, the notice of FUN-060, the missing key message, the clear memory control, the export: later tasks.
- Cancelling a review, a queue of reviews, keeping more than the last review, writing the state to disk.
- An `Origin` check on `GET`, CORS headers, `multipart/form-data`, a check of the request's `Content-Type`.
- Logging, retries, timeouts, and catching errors of `getSetup` or `onProgress`.
