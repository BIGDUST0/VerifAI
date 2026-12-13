# T-020 Review

- **Task:** docs/tasks/T-020-reviews-route.md
- **Report:** docs/reports/T-020-report.md
- **Verdict:** APPROVED

## Verification

| # | Command | Exit | Output | Result |
|---|---------|------|--------|--------|
| V1 | `npx.cmd tsc --noEmit` | 0 | no output | PASS |
| V2 | `npx.cmd vitest run tests/server/startup.test.ts` | 0 | `Test Files  1 passed (1)`, `Tests  17 passed (17)` | PASS |
| V3 | `npm.cmd test` | 0 | `Test Files  12 passed (12)`, `Tests  298 passed (298)` | PASS |
| V4 | data and fixture folder check, after V3 | 0 | `false 0` | PASS |
| V5 | port check, after V3 | 0 | `free` | PASS |
| V6 | `/reviews` in the prerender manifest, after V3 | 0 | `false` | PASS |

The port was free before the run (P6 command: `free`). V2 passed on the first run (2026-12-13 21:52, 24.53 s) and V3 also passed on the first run (2026-12-13 21:52, 36.90 s), with no `heap out of memory`. Every result in the report matches my run. This verdict rests only on my own runs.

Further checks:

- **Scope:** on 2026-12-13 only `src/app/reviews/route.ts` (21:48), `tests/server/startup.test.ts` (21:48) and the report changed. The last writes to `src/server/reviews.ts`, `tests/server/reviews.test.ts`, `src/proxy.ts` and `package.json` are older than the task file (2026-12-01 19:07). The modified `.gitignore` (2026-11-30) was already recorded in the T-019 review as not belonging to any task. The other untracked files are Claude's scratch scripts in `tests/scripts/`.
- **Route file:** `src/app/reviews/route.ts:3-6` calls `createReviewHandlers` once, at module load, with `getSetup: () => reviewSetup(process.env)` and `memoryPath: "data/verdict-memory.json"`. It exports exactly `POST` and `GET` through one destructured `export const`. It has no segment config, no `OPTIONS` export and no headers. `code-reviewer` checked in `next@16.4.6` that the destructured export is found at runtime, because `module.js` reads keys on the module object, and that it does not break build-time analysis. The build lists `/reviews` in `app-path-routes-manifest.json`.
- **Tests prove the criteria:**
  - The `spawn` options change only by the `env` the task specifies.
  - The AC7 row is appended last in the rejected-hosts table.
  - `describe("reviews route")` follows `describe("template download")` inside `describe("startup")`.
  - The fixtures `TWO`, `postReviews` and `stream6MiB` match the task word for word. `stream6MiB` closes after exactly 96 chunks.
  - Each of the six new tests starts with `expect(server.exitCode).toBe(null)`, uses the inputs of its AC row and asserts status and body with `toEqual`. AC1 also asserts that `access-control-allow-origin` is `null`.
  - The timeouts are 6000 ms for AC1–AC4 and 15000 ms for AC5–AC6.
- **Red run:** I did not re-run the suite without the route. That would mean removing a product file, which is not mine to touch. Each of AC1–AC6 asserts the status first, with an expected value of 200, 422, 503 or 403, so a 404 from a missing route fails all six. The report's red run shows exactly that. AC7 and AC8 were expected to pass before the change, and they did.
- **Code review (`code-reviewer`):** no Critical or Important findings.
- **Security review (`security-engineer`):** no Critical or Important findings.
  - `POST` is protected against CSRF by the `Origin` check, which runs before the body is read. A missing `Origin` and `Origin: null` are both rejected.
  - A cross-origin page cannot read `GET`, because the route adds no CORS headers and the automatic `OPTIONS` sends no `Access-Control-Allow-*`.
  - DNS rebinding is blocked on `/reviews` by the `Host` check in `src/proxy.ts` (AC7).
  - The test environment (`ANTHROPIC_API_KEY: " "`) stops a real key from being used during the tests and exposes nothing new.
  - Next.js buffering up to 10 MB of the body before the handler is the behavior accepted in spec § 8.8.1. The handler's V02 limit still holds through the running app, with and without `Content-Length` (AC5, AC6).

## Issues

### Critical (must fix before approval)

None.

### Important (must fix before the next task depends on it)

None.
