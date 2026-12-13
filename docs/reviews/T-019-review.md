# T-019 Review

- **Task:** docs/tasks/T-019-review-handlers.md
- **Report:** docs/reports/T-019-report.md
- **Verdict:** APPROVED

## Verification

| # | Command | Exit | Output | Result |
|---|---------|------|--------|--------|
| V1 | `npx.cmd tsc --noEmit` | 0 | no output | PASS |
| V2 | `npx.cmd vitest run tests/server/reviews.test.ts` | 0 | `Test Files  1 passed (1)`, `Tests  26 passed (26)` | PASS |
| V3 | `npm.cmd test` | 0 | `Test Files  12 passed (12)`, `Tests  291 passed (291)` | PASS |
| V4 | data and fixture folder check, after V3 | 0 | `false 0` | PASS |
| V5 | port check, after V3 | 0 | `free` | PASS |

V3 passed on the first run (2026-12-01 18:12, 46.53 s). Every result in the report matches my run. This verdict uses only my own evidence.

Further checks:

- **Scope:** `git status --untracked-files=all` lists three new files from Codex: `src/server/reviews.ts`, `tests/server/reviews.test.ts` and the report. No existing file under `src/` or `tests/` changed. The other untracked files are Claude's scratch files in `tests/scripts/t019claude/`. The working tree also has a modified `.gitignore` (`.env.local` became `.env*`). Its last write is 2026-11-30 00:00, after commit `e879cc2` and before the T-019 files (2026-12-01 18:04), and the report does not list it. It is not part of this task and is not attributed to it.
- **Algorithm:** `src/server/reviews.ts` follows `reviewSetup` and steps 1–7 of `POST` in order:
  - the `Origin` is checked first, with exact matching, before the body is touched (`:93-96`);
  - the `content-length` pre-check comes next (`:38`), then the streamed read with the cap, `cancel()` and `releaseLock()` (`:44-59`);
  - a `null` body counts as 0 bytes (`:39`);
  - a validation exception gives a fixed 500 body (`:104-108`);
  - the first 500 errors are reported with `errorCount` (`:113-114`);
  - `shortenId` counts code points with `for…of` and appends U+2026 only past 100 (`:70-79`);
  - `getSetup()` is called once, after validation (`:118`);
  - there is no `await` between the `running` check and the start of the review (`:123-146`);
  - a rejection is caught by the second callback of `.then`, and it leaves `processed` and `total` unchanged;
  - `GET` adds `results` only for `done` (`:149-156`).
- **Tests prove the criteria:** the 26 test names match the task. Each test uses the inputs of its AC row and asserts the exact expected values with `toEqual`. The only addition is the `afterEach` path guard (lines 142–143), which keeps `rmSync` inside `tests/tmp`.
- **Mutation run:** `node tests/scripts/t019claude/mut/make-mutants.cjs` builds mutants of `src/server/reviews.ts` as `.mjs` files, without editing `src/`. `tests/scripts/t019claude/mut/vitest.mut.config.mjs` then runs the unchanged `tests/server/reviews.test.ts` against each one. Logs: `tests/scripts/t019claude/mut/*.txt`. The unmutated copy gives `26 passed`. Results:

  | Mutant | Failing tests |
  |--------|---------------|
  | body read before the `Origin` check | AC6 (and 13 others, because the body is consumed twice) |
  | `content-length` pre-check removed | AC11 |
  | limit `>=` instead of `>` | AC8 |
  | size checked only after reading the whole body | AC10 |
  | all errors reported | AC13 |
  | IDs cut on UTF-16 units | AC14 |
  | `id` not cut | AC14 |
  | setup read once, when the handlers are created | AC16 |
  | `running` check removed | AC19, AC20 |
  | failed review reported as `done` | AC21 |
  | exception message added to the 500 body | AC12 |
  | `await new Promise((r) => setTimeout(r, 50))` between the check and the start | AC20 |
  | `await Promise.resolve()` between the check and the start | none |

  The last mutant survives. The two simultaneous uploads of AC20 go through `validateUpload`, which takes many event-loop turns, so a single microtask between the check and the start does not let them interleave. This is a limit of AC20 as Claude wrote it, not a defect of Codex's tests, which assert what the task requires. The property itself holds: the code has no `await` between the two steps (see Algorithm).
- **Code review (`code-reviewer`):** no Critical or Important findings. It ran V2 independently: `26 passed`.
- **Security review (`security-engineer`):** no Critical or Important findings.
  - The exact-match `Origin` allowlist checked before the body is read is sufficient against CSRF for `POST`.
  - `GET` without an `Origin` check is safe while the route adds no CORS headers and `src/proxy.ts` (which has no `matcher`) still rejects a foreign `Host` on `/reviews`.
  - The size cap holds inside the module, and the 500 body has no message.
  - It made notes for later tasks, which are recorded below for the route task.

### Notes for the route task (not issues of T-019)

1. **Next.js reads the body before the handler.** Claude checked this in `next@16.4.6`. Because a proxy is present, `resolve-routes.js:125` wraps every non-upgrade request body with `getCloneableBody(req, experimental.proxyClientMaxBodySize)`, and `next-server.js:1233` awaits `finalize()` after the proxy runs. In the running app, a body is therefore buffered (default limit 10 MiB) before `POST` runs, whatever its `Origin`. In the running app, AC6 and the reader cancel of AC10 and AC11 hold only inside the module. The route task has to decide this and prove it with the app running, using a 6 MiB body with and without `Content-Length`, and with a foreign `Origin`.
2. **`GET /reviews` with a foreign `Host`** should get 403 in the route task's tests, and that task should say explicitly that it adds no CORS headers.
3. **Page task:** show error IDs and results as text, never through `dangerouslySetInnerHTML`. IDs can contain bidirectional control characters.

## Issues

### Critical (must fix before approval)

None.

### Important (must fix before the next task depends on it)

None.
