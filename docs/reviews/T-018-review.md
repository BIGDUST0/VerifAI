# T-018 Review

- **Task:** docs/tasks/T-018-review-job.md
- **Report:** docs/reports/T-018-report.md
- **Verdict:** APPROVED

## Verification

| # | Command | Exit | Output | Result |
|---|---------|------|--------|--------|
| P5 | port check, before V1 | 0 | `free` | PASS |
| V1 | `npx.cmd tsc --noEmit` | 0 | no output | PASS |
| V2 | `npx.cmd vitest run tests/review/job.test.ts` | 0 | `Test Files  1 passed (1)`, `Tests  11 passed (11)` | PASS |
| V3 | `npm.cmd test` | 0 | `Test Files  11 passed (11)`, `Tests  265 passed (265)` | PASS |
| V4 | data and fixture folder check, after V3 | 0 | `false 0` | PASS |
| V5 | port check, after V3 | 0 | `free` | PASS |

V3 passed on the first run. Logs: `tests/scripts/t018claude/v1.txt`, `v2.txt`, `v3.txt`.

### The BLOCKED report

The report has status `BLOCKED` because of V4 alone: Codex's run printed `false 3`. The three files in `tests/tmp/` were `t017-suite.txt`, `t017-review-suite.txt` and `t017-review2-suite.txt`. They are suite logs left by Claude's verification of T-017, written to the wrong folder. They do not come from this task's code or tests. Claude moved them to `tests/scripts/t017/`. The V4 run above was made after the move, and after V3 had run the job tests, which create and remove `tests/tmp/job-*` folders.

The blocker came from the environment, and the task needed no change. Every other result in the report matches my run. Codex's code has no defect, and this verdict uses only my own evidence.

Further checks:

- **Scope:** `git status --untracked-files=all` lists only three new product files: `src/review/job.ts`, `tests/review/job.test.ts` and the report. No existing file under `src/` or `tests/` changed. The other untracked files are Claude's scratch files in `tests/scripts/` and Claude's documents.
- **Algorithm:** `src/review/job.ts` follows steps 1–7 of the task:
  - items have exactly four keys, without `forbiddenTerms`;
  - `recallVerdicts` is called once;
  - `onProgress` is called once after the memory read, then once after each group;
  - groups of 10 run one after the other, in file order;
  - `rememberVerdicts` is called with the requested model, inside an empty `try/catch`;
  - `score` and `status` come from `scoreRequirement`.

  There are no retries, no parallelism, no logging and no other error handling.
- **Tests prove the criteria:** the 11 test names match the task. Each test uses the inputs of its AC row and asserts the exact expected values with `toEqual`. The only addition is the `afterEach` path guard (lines 85–86), which keeps `rmSync` inside `tests/tmp`.
- **Mutation run:** `node tests/scripts/t018claude/mut/make-mutants.cjs` builds mutants of `src/review/job.ts` as `.mjs` files, without editing `src/`. `tests/scripts/t018claude/mut/vitest.mut.config.mjs` then runs the unchanged `tests/review/job.test.ts` against each one. The unmutated copy gives `11 passed`. Every mutant is caught:

  | Mutant | Failing tests |
  |--------|---------------|
  | `try/catch` around `rememberVerdicts` removed | AC9 |
  | results stored under `batch.model` instead of the requested model | AC10 |
  | no progress call after the memory read | AC2, AC3, AC11 |
  | memory ignored (every requirement sent) | AC3, AC7 |
  | group size 11 | AC1, AC2, AC4, AC5 |
  | `forbiddenTerms` sent in the item | AC1, AC3, AC8 |

- **Code review (`code-reviewer`):** no Critical or Important findings. It confirmed four points:
  - `evaluations[index]` is always assigned;
  - a batch with `model: null` reaches `rememberVerdicts`, which returns early;
  - `requirements.map(runCodeChecks)` is safe, because `runCodeChecks` takes one parameter;
  - the AC7 score of 92 is correct.

  No test proves that groups run one after the other. No criterion asks for one, and the code awaits each group inside a plain `for` loop.
- **Security review:** not dispatched. The function takes no outside input. It writes only through `rememberVerdicts` (T-015), at a path the caller chooses.

## Issues

### Critical (must fix before approval)

None.

### Important (must fix before the next task depends on it)

None.
