# T-020: Serve the review handlers at `/reviews` in the running app

- **Spec:** `docs/specs/2026-11-18-v1-requirements-reviewer-design.md` § 8.8.1 ("Un solo indirizzo, `/reviews`", "Lettura del corpo da parte di Next.js", "Moduli", "Test della route"), § 8.11 (Caricamento)
- **Requirements:** FUN-002 (a rejected file, V01 and V02, through the running app), OPS-002 (validation without a key, no review, through the running app)
- **Depends on:** T-019

## Goal

The running app answers `GET /reviews` and `POST /reviews` with the handlers of `src/server/reviews.ts`.

## Context

- **What exists.** `src/server/reviews.ts` (T-019) exports `createReviewHandlers(options: { getSetup: () => ReviewSetup | null; memoryPath: string })`, which returns `{ POST, GET }`, and `reviewSetup(env: NodeJS.ProcessEnv)`. `src/app/template/route.ts` is the only route file today. `src/proxy.ts` rejects a foreign `Host` with 403 and body `Forbidden` on every path.
- **The route file `src/app/reviews/route.ts`.** At module load it calls `createReviewHandlers` once, with `getSetup: () => reviewSetup(process.env)` and `memoryPath: "data/verdict-memory.json"`. It exports exactly two names: `POST` and `GET`, set to the two handlers that call returned. It exports nothing else: no `dynamic`, `runtime` or other segment config, and no CORS headers. Because both methods come from one call, they share one registry.
- **The test app runs without a key.** `tests/server/startup.test.ts` starts the app once with `spawn("npm.cmd", ["start"], ...)`, and every test in it uses that one app. This task adds `env: { ...process.env, ANTHROPIC_API_KEY: " ", REVIEWER_FAKE_AI: "0" }` to that `spawn` options object, and changes nothing else in the options. Checked on this PC (`tests/scripts/t020claude/facts.cjs`):
  - the value `" "` reaches a child started through the shell;
  - Next.js does not replace a variable already set with a value from `.env.local`.

  So `reviewSetup` returns `null` in the test app, a valid file gets 503 `missing_api_key`, and no review starts. No test calls the AI service, and no test writes to `data/`.
- **Next.js reads the body first** (spec § 8.8.1, decided by the human partner on 2026-12-01). Because a proxy exists, Next.js reads the whole request body before the handler runs, and keeps at most 10 MB of it. A body over 5 242 880 bytes still gets V02 from the handler, with or without `Content-Length`. Do not change any Next.js setting.
- **Not proven here.** That `GET` and `POST` share the registry across requests (FUN-062), and that only one review runs at a time (FUN-061). Both need a review to start, and the end-to-end task will prove them.
- **Fixtures**, defined inside a new `describe("reviews route")`, nested in `describe("startup")` after `describe("template download")` in `tests/server/startup.test.ts`, so its tests use the same `server`:
  - `TWO`: an `ArrayBuffer` from `workbook.xlsx.writeBuffer()` of an ExcelJS workbook with sheet `Requirements`, whose rows are `["ID", "Requirement", "Verification Method", "Traceability"]`, `["REQ-1", "The system shall start within 5 s of power-on.", "T"]` and `["REQ-2", "The system shall log every error.", "I"]`, and sheet `_meta`, whose first row is `["template_version", 1]`. Built once, in a `beforeAll` of that `describe`. This is the `TWO` of `tests/server/reviews.test.ts`, which validates to two requirements.
  - `postReviews(body, origin)`: `fetch("http://127.0.0.1:3000/reviews", { method: "POST", headers: { Origin: origin }, body, duplex: "half", signal: AbortSignal.timeout(14000) } as RequestInit)`. With a `Uint8Array` or `ArrayBuffer` body, `fetch` sends `Content-Length`. With a `ReadableStream` body, it sends `Transfer-Encoding: chunked` and no `Content-Length` (checked on this PC with `tests/scripts/t020claude/facts.cjs`).
  - `stream6MiB()`: a `ReadableStream<Uint8Array>` whose `pull` enqueues a `Uint8Array` of 65 536 zero bytes until 6 291 456 bytes have been enqueued, then closes.
  - `"Status S, body B"` means `response.status` equals S and `await response.json()` equals B, both with `toEqual`.
  - Every new test starts with `expect(server.exitCode).toBe(null)`, like the existing ones.
- **Drive C:** temporary files go only in `tests/tmp/`.

## Preconditions

| # | Fact | Check | Expected |
|---|------|-------|----------|
| P1 | T-019 is approved | `node -e "console.log(require('fs').readFileSync('docs/tasks/INDEX.md','utf8').split('\n').find(x=>x.includes('(T-019-')).includes('APPROVED'))"` | exit 0; prints `true` |
| P2 | The suite passes | `npm.cmd test` | exit 0; the Vitest summary reports `291 passed` and no failed test |
| P3 | The route file does not exist, and the handlers module exports what the route uses | `node -e "const f=require('fs');const r=f.readFileSync('src/server/reviews.ts','utf8');console.log(f.existsSync('src/app/reviews/route.ts'), r.includes('export function createReviewHandlers('), r.includes('export function reviewSetup('))"` | exit 0; prints `false true true` |
| P4 | The startup test starts the app with one `spawn` call whose options are `{ shell: true, windowsHide: true }` | `node -e "const s=require('fs').readFileSync('tests/server/startup.test.ts','utf8');console.log(s.split('spawn(').length - 1, s.split('[' + String.fromCharCode(34) + 'start' + String.fromCharCode(34) + '], { shell: true, windowsHide: true });').length - 1)"` | exit 0; prints `1 1` |
| P5 | `data/` does not exist | `node -e "console.log(require('fs').existsSync('data'))"` | exit 0; prints `false` |
| P6 | Port 3000 is free on 127.0.0.1 (the suite starts the app) | `node -e "require('net').connect(3000,'127.0.0.1').on('connect',()=>{console.log('busy');process.exit(1)}).on('error',()=>console.log('free'))"` | exit 0; prints `free` |

## Acceptance Criteria

Test ids are `tests/server/startup.test.ts > startup > reviews route > <name>`, except AC7. Unless a criterion says otherwise, the request has `Origin: http://localhost:3000`.

| # | When | Then | Proven by | Before |
|---|------|------|-----------|--------|
| AC1 | `fetch("http://127.0.0.1:3000/reviews", { signal: AbortSignal.timeout(5000) })` | status 200, body `{ state: "none" }`; `response.headers.get("access-control-allow-origin")` equals `null` | `reports no review` | fails |
| AC2 | `postReviews(new Uint8Array([1, 2, 3]), "http://localhost:3000")` | status 422, body `{ result: "invalid", errors: [{ code: "V01" }], errorCount: 1 }` | `validates an uploaded file` | fails |
| AC3 | `postReviews(TWO, "http://localhost:3000")`, then a `GET` as in AC1 | the `POST`: status 503, body `{ result: "missing_api_key", total: 2 }`. The `GET`: status 200, body `{ state: "none" }` | `does not start a review without a key` | fails |
| AC4 | `postReviews(TWO, "http://evil.example")` | status 403, body `{ result: "forbidden_origin" }` | `rejects a foreign Origin` | fails |
| AC5 | `postReviews(new Uint8Array(6291456), "http://localhost:3000")` (sent with `Content-Length: 6291456`) | status 422, body `{ result: "invalid", errors: [{ code: "V02" }], errorCount: 1 }` | `rejects a 6 MiB body with Content-Length` | fails |
| AC6 | `postReviews(stream6MiB(), "http://localhost:3000")` (sent chunked, without `Content-Length`) | status 422, body `{ result: "invalid", errors: [{ code: "V02" }], errorCount: 1 }` | `rejects a 6 MiB body without Content-Length` | fails |
| AC7 | `getWithHost("evil.example:3000", "/reviews")` | status 403, body `Forbidden` | `tests/server/startup.test.ts > startup > host header > rejects Host evil.example:3000 on /reviews`, a new row `{ name: "rejects Host evil.example:3000 on /reviews", host: "evil.example:3000", path: "/reviews" }` added at the end of the existing `it.each` table of rejected hosts | passes |
| AC8 | after V3 has built and run the app | `/reviews` is not a prerendered route | V6 prints `false` | passes |

Timeouts: AC1–AC4 use `6000` ms, like the existing tests. AC5 and AC6 use `15000` ms.

## Verification

Run from the repository root.

| # | Command | Expected |
|---|---------|----------|
| V1 | `npx.cmd tsc --noEmit` | exit 0; no output |
| V2 | `npx.cmd vitest run tests/server/startup.test.ts` | exit 0; the Vitest summary reports `17 passed` and no failed test |
| V3 | `npm.cmd test` | exit 0; the Vitest summary reports `298 passed` and no failed test |
| V4 | `node -e "const f=require('fs');console.log(f.existsSync('data'), f.existsSync('tests/tmp') ? f.readdirSync('tests/tmp').length : 0)"`, after V3 | exit 0; prints `false 0` |
| V5 | the P6 command, after V3 | exit 0; prints `free` |
| V6 | `node -e "console.log(Object.keys(require('./.next/prerender-manifest.json').routes).includes('/reviews'))"`, after V3 | exit 0; prints `false` |

Test count: `tests/server/startup.test.ts` has 10 tests today. AC1–AC6 add 6, and AC7 adds 1: 17. The suite grows from 291 to 298.

Run P2, V2 and V3 when the computer runs no other heavy work (spec § 8.10). If the only failure of one of them is `tests/server/startup.test.ts` with `JavaScript heap out of memory` during `next build` (`docs/ecss/TR.md` § 5.2, PB-9), close other programs and run it once more, recording both runs in the report.

The task is done when every command gives its expected result.

## Files

- **May create:** `src/app/reviews/route.ts`, `docs/reports/T-020-report.md`
- **May change:** `tests/server/startup.test.ts`: only the `env` added to the `spawn` options, the new row of the rejected-hosts table, and the new `describe("reviews route")` with its fixtures and tests

## Out of Scope

- Any change to `src/server/reviews.ts`, `src/proxy.ts`, `next.config.*`, `package.json`, or any other file under `src/` or `tests/`.
- Any Next.js setting, including `experimental.proxyClientMaxBodySize`, and any route segment config.
- Starting a review through the running app, `REVIEWER_FAKE_AI=1` in the test app, and any test that writes to `data/`.
- CORS headers, an `Origin` check on `GET`, the page, the polling, the export.
- Changing or removing any existing test in `tests/server/startup.test.ts`, other than the `spawn` options.
