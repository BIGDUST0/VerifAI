# T-024: Retry the rename of the verdict memory file when Windows reports it locked

- **Spec:** `docs/specs/2026-11-18-v1-requirements-reviewer-design.md` § 8.8.3 ("Rinomina ripetuta", decided 2026-12-14, and Claude's choices of the same day)
- **Requirements:** FUN-027
- **Depends on:** T-023

## Goal

`rememberVerdicts` stores the verdicts when the rename of `verdict-memory.json.tmp` fails with `EPERM`, `EACCES` or `EBUSY` up to 10 times in a row.

## Context

- **Why.** `rememberVerdicts` (`src/review/verdict-memory.ts`) writes `filePath + ".tmp"` and then calls `renameSync(temporaryPath, filePath)`. On Windows the rename sometimes fails with `EPERM`, because another process (most likely the antivirus) holds the file open for an instant. During the review of T-023, `npm.cmd test` failed in 2 of 4 runs, both times in `tests/review/verdict-memory.test.ts > rememberVerdicts > keeps the stored entries and replaces the entry with the same key`, with `EPERM: operation not permitted, rename '…verdict-memory.json.tmp' -> '…verdict-memory.json'`. In the running app, `runReview` catches the error (`src/review/job.ts`, around line 75), so the verdicts of that group are lost and paid for again at the next review.
- **The retry.** Replace the single `renameSync(temporaryPath, filePath)` call with this behavior:
  - at most 11 calls of `renameSync(temporaryPath, filePath)`: the first and 10 retries;
  - a call that succeeds ends the save;
  - a call that throws an error whose `code` is `"EPERM"`, `"EACCES"` or `"EBUSY"`, and that is not the 11th call, is followed by one wait of 50 ms, then the next call;
  - any other error, or the error of the 11th call, is thrown unchanged: the same object `renameSync` threw.
- **The wait.** It is synchronous: `Atomics.wait(pause, 0, 0, 50)`, where `pause` is an `Int32Array` over a `SharedArrayBuffer` of 4 bytes, created once at module level and never written. The save is synchronous by design (spec § 8.8.3, "Modulo"), so it stays synchronous. Claude ran this pattern (`tests/scripts/t024claude/retry.spike.test.mjs`): in Node.js 24.14.1, `Atomics.wait` blocks the main thread for about 50 ms, and returns `"timed-out"`.
- **Nothing else changes.** The `.tmp` file is still written once, before the first rename. After a final failure it stays on disk, as today (`docs/ecss/TR.md`, PB-10). `recallVerdicts`, `verdictKey`, `readMemory`, the file format and `runReview` do not change.
- **The test file.** The new tests go in their own file, `tests/review/verdict-memory-rename.test.ts`, because they mock `node:fs` for the whole file. `tests/review/verdict-memory.test.ts` does not change.
  - **Mock.** Claude ran it in the spike above, with a module that imports `renameSync` by name from `node:fs`, as `src/review/verdict-memory.ts` does:
    ```ts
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
    ```
    `rename.failures` lists the codes of the next failing calls. Once it is empty, `renameSync` is the real one.
  - **Wait.** Each test calls `wait = vi.spyOn(Atomics, "wait").mockReturnValue("timed-out")` first, so the tests do not really wait. `afterEach` runs `vi.restoreAllMocks()`, sets `rename.failures = []` and `rename.calls = 0`, and removes `dir`.
  - **Folder and fixtures.**
    - Each test has its own folder, as in `tests/review/verdict-memory.test.ts`: `beforeEach` runs `fs.mkdirSync("tests/tmp", { recursive: true })`, `dir = fs.mkdtempSync(path.join("tests", "tmp", "verdict-memory-rename-"))` and `file = path.join(dir, "verdict-memory.json")`.
    - `afterEach` removes `dir` with the same guard as that file: `path.dirname(path.resolve(dir))` must be `path.resolve("tests", "tmp")`.
    - Copy, unchanged, `MODEL`, `PASS`, `REVIEW`, `FAIL_REVIEW`, `KEY_PARTS`, `item`, `key` and `ok` from `tests/review/verdict-memory.test.ts`. Do not import between test files.
  - **Helpers.**
    - `store(n, review)` calls `memory.rememberVerdicts(file, MODEL, [item(n)], { model: MODEL, outcomes: [ok(review)] })`.
    - `stored()` returns `JSON.parse(fs.readFileSync(file, "utf8"))`.
    - `waits()` returns `wait.mock.calls.map((call) => [call[0] instanceof Int32Array, call[1], call[2], call[3]])`.
- **Drive C:** temporary files go only in `tests/tmp/`.

## Preconditions

| # | Fact | Check | Expected |
|---|------|-------|----------|
| P1 | T-023 is approved | `node -e "console.log(require('fs').readFileSync('docs/tasks/INDEX.md','utf8').split('\n').find(x=>x.includes('(T-023-')).includes('APPROVED'))"` | exit 0; prints `true` |
| P2 | The suite passes | `npm.cmd test` | exit 0; the Vitest summary reports `Test Files  16 passed (16)` and `Tests  338 passed (338)` |
| P3 | The save ends with one rename, and the module imports `renameSync` by name from `node:fs` | `node -e "const s=require('fs').readFileSync('src/review/verdict-memory.ts','utf8');console.log(s.includes('  renameSync(temporaryPath, filePath);\n}'), /import \{ mkdirSync, readFileSync, renameSync, writeFileSync \} from .node:fs.;/.test(s), s.split('renameSync(').length - 1)"` | exit 0; prints `true true 1` |
| P4 | The review tests pass, and the new test file does not exist | `npx.cmd vitest run tests/review`, then `node -e "console.log(require('fs').existsSync('tests/review/verdict-memory-rename.test.ts'))"` | exit 0; the Vitest summary reports `Test Files  6 passed (6)` and `Tests  109 passed (109)`; then prints `false` |

P2 may fail in exactly one way, which is the defect this task fixes. If its only failure is the `EPERM` error of `tests/review/verdict-memory.test.ts > rememberVerdicts > keeps the stored entries and replaces the entry with the same key`, run it once more and record both runs in the report. The same holds for the rules of T-023: a `JavaScript heap out of memory` during `next build` in `tests/server/startup.test.ts` (`docs/ecss/TR.md` § 5.2, PB-9), or one failing test of `tests/template/validate.test.ts` that passes in `npx.cmd vitest run tests/template/validate.test.ts`.

## Acceptance Criteria

Tests are `tests/review/verdict-memory-rename.test.ts > rememberVerdicts rename > <name>`.

| # | When | Then | Proven by | Before |
|---|------|------|-----------|--------|
| AC1 | `rename.failures = ["EPERM", "EPERM"]`; `store(1, REVIEW)` | it does not throw. `rename.calls` is 3. `waits()` equals `[[true, 0, 0, 50], [true, 0, 0, 50]]`. `stored()` equals `{ [key(1)]: { model: MODEL, review: REVIEW } }`. `fs.readdirSync(dir)` equals `["verdict-memory.json"]` | `stores the verdicts after the file is released` | fails |
| AC2 | `rename.failures = ["EACCES", "EBUSY"]`; `store(1, REVIEW)` | it does not throw. `rename.calls` is 3. `waits()` has length 2. `stored()` equals `{ [key(1)]: { model: MODEL, review: REVIEW } }` | `retries on EACCES and EBUSY too` | fails |
| AC3 | `store(1, REVIEW)`; then `rename.calls = 0`, `wait.mockClear()` and `rename.failures` = 11 times `"EPERM"`; then `store(2, FAIL_REVIEW)`, caught | the caught value has `code` `"EPERM"` and `message` `"EPERM: simulated"`. `rename.calls` is 11. `waits()` has length 10, every item `[true, 0, 0, 50]`. `stored()` equals `{ [key(1)]: { model: MODEL, review: REVIEW } }`. `fs.readdirSync(dir).sort()` equals `["verdict-memory.json", "verdict-memory.json.tmp"]` | `gives up after 11 attempts` | fails |
| AC4 | `rename.failures = ["ENOENT"]`; `store(1, REVIEW)`, caught | the caught value has `code` `"ENOENT"`. `rename.calls` is 1. `waits()` equals `[]` | `throws any other error at once` | passes |
| AC5 | the 15 tests of `tests/review/verdict-memory.test.ts` and the other review tests | they pass unchanged | V3 | passes |

## Verification

Run from the repository root.

| # | Command | Expected |
|---|---------|----------|
| V1 | `npx.cmd tsc --noEmit` | exit 0; no output |
| V2 | `npx.cmd vitest run tests/review/verdict-memory-rename.test.ts` | exit 0; the Vitest summary reports `Tests  4 passed (4)` |
| V3 | `npx.cmd vitest run tests/review` | exit 0; the Vitest summary reports `Test Files  7 passed (7)` and `Tests  113 passed (113)` |
| V4 | `npm.cmd test` | exit 0; the Vitest summary reports `Test Files  17 passed (17)` and `Tests  342 passed (342)` |
| V5 | `node -e "const f=require('fs');console.log(f.existsSync('data'), f.existsSync('tests/tmp') ? f.readdirSync('tests/tmp').length : 0)"`, after V4 | exit 0; prints `false 0` |

Test count: 4 new tests in 1 new file. `tests/review` goes from 109 to 113 tests and from 6 to 7 files; the suite goes from 338 to 342 tests and from 16 to 17 files.

Run V4 when the computer runs no other heavy work. Only the PB-9 and `validate.test.ts` cases of the Preconditions allow a second run of V4. The `EPERM` failure is fixed by this task, so it no longer allows one.

The task is done when every command gives its expected result.

## Files

- **May create:**
  - `tests/review/verdict-memory-rename.test.ts`
  - `docs/reports/T-024-report.md`
- **May change:**
  - `src/review/verdict-memory.ts`: `rememberVerdicts` and one new module-level constant for the wait buffer only

## Out of Scope

- An asynchronous save, or any change to `runReview` and its handling of a failed save.
- Removing the stale `.tmp` file after a final failure (PB-10).
- Retrying `writeFileSync` or `mkdirSync`.
- Any change to `tests/review/verdict-memory.test.ts`, `recallVerdicts`, `verdictKey` or the file format.
