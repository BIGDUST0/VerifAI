# T-015 Review

- **Task:** docs/tasks/T-015-verdict-memory.md
- **Report:** docs/reports/T-015-report.md
- **Verdict:** APPROVED

## Verification

| # | Command | Exit | Output | Result |
|---|---------|------|--------|--------|
| P6 | port check, before V4 | 0 | `free` | PASS |
| V1 | `npx.cmd tsc --noEmit` | 0 | no output | PASS |
| V2 | `npx.cmd vitest run tests/review/verdict-memory.test.ts tests/review/prompt.test.ts` | 0 | `Tests  20 passed (20)` | PASS |
| V3 | `git check-ignore data/verdict-memory.json tests/tmp/x` | 0 | `data/verdict-memory.json`, `tests/tmp/x` | PASS |
| V4 | `npm.cmd test` (run 3) | 0 | `Test Files  10 passed (10)`, `Tests  254 passed (254)` | PASS |
| V5 | data and fixture folder check, after V4 | 0 | `false 0` | PASS |
| V6 | port check, after V4 | 0 | `free` | PASS |

V4 failed in runs 1 and 2, then passed in run 3 with no change to any file:

- Run 1: exit 1, `Tests  244 passed (254)`, `Errors  1 error`.
- Run 2: exit 1, `Test Files  1 failed | 9 passed (10)`, `Tests  244 passed | 10 skipped (254)`.
- In both runs, `tests/server/startup.test.ts` failed with `Application exited before startup: 1`. Inside it, `next build` stopped during `Running TypeScript ...` with `FATAL ERROR: NewSpace::EnsureCurrentCapacity Allocation failed - JavaScript heap out of memory`, at about 327 MB of heap.
- At that moment the PC had 1 300 MB of free virtual memory out of 15 296 MB (`Win32_OperatingSystem`). VS Code, two Claude sessions and Chrome were open, and no `node` process was left running.
- `npx.cmd vitest run tests/server/startup.test.ts` run alone passed: `Tests  10 passed (10)`. That run includes `next build` type-checking the new files.

The failure comes from memory pressure on the PC, not from this task. It is recorded here for the TR.

Further checks:

- **Scope:** `git status` and `git diff` show only the allowed files. `.gitignore` gains exactly `/data/` and `/tests/tmp/`. `src/review/prompt.ts` gains exactly `export const CHECKLIST_VERSION = 1;` after `SYSTEM_PROMPT_VERSION`. The new files are `src/review/verdict-memory.ts`, `tests/review/verdict-memory.test.ts` and the report.
- **Tests prove the criteria:** each test uses the exact input of its AC row and asserts the exact expected value with `toEqual`. The AC2 and AC3 hashes match the ones computed independently while writing the task (`tests/scripts/t015claude/key.cjs`).
- **Mutation run:** `node tests/scripts/t015claude/mutate.cjs` runs the tests against 9 mutants of the module, without editing `src/`. The unmutated copy gives 15 passed. Each mutant is caught by exactly the expected test:

  | Mutant | Failing test |
  |--------|--------------|
  | `index` check removed | AC14 |
  | key-count check removed | AC14 |
  | hex-key check removed | AC14 |
  | validation removed | AC14 |
  | methods sorted in place | AC3 |
  | methods not sorted | AC3 |
  | key built from the answering model | AC6 |
  | null-model guard removed | AC10 |
  | no merge with stored entries | AC11 |

- **Code review (`code-reviewer`):** no Critical or Important findings. Its probes (`tests/scripts/t015cr/probe.test.mjs`) confirmed four behaviours:
  - `__proto__` and `constructor` keys are rejected at every level: top level, entry, review, A1 and `S1.corrections`;
  - rule 3 holds for an entry `{ model, __proto__ }`;
  - a file with a BOM is read as an empty memory;
  - a recall from 2 000 entries takes 16 ms (`tests/scripts/t015cr/perf.test.mjs`).
- **Security review:** not dispatched. The module reads and writes one local file at a fixed path and takes no outside input. Prototype keys were probed as listed above.

## Issues

### Critical (must fix before approval)

None.

### Important (must fix before the next task depends on it)

None.

## Notes for the next task (not issues of T-015)

- On Windows, `renameSync` fails with `EPERM` when another handle holds `data/verdict-memory.json` open. The code reviewer's probe gave `rename while open: EPERM keys 1 dir vm.json,vm.json.tmp`. The old file stays whole and the new entries are lost. The next save overwrites the stale `.tmp`. The contract leaves write errors uncaught, and spec § 8.8.3 gives this case to the review job, so the job's design must decide what happens to that group's results.
- If `outcomes` is longer than `items`, `rememberVerdicts` throws a `TypeError` before writing anything. The job always passes matching arrays, so this is not an issue.
