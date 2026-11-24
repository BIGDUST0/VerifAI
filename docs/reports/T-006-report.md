# T-006 Report

- **Task:** docs/tasks/T-006-code-checks.md
- **Status:** DONE
- **Revision:** 1

## Result

`runCodeChecks` checks for whole-word `shall`, reports the forbidden terms in first-occurrence order, and checks whether the requirement has a verification method.

## Preconditions

T-005 is marked APPROVED in the task index. All four checks ran before editing any files. P4 ran after the P1 server stopped.

| # | Result |
|---|--------|
| P1 | PASS. Exit 0, `Tests  72 passed (72)`. |
| P2 | PASS. Exit 0, output `false`. |
| P3 | PASS. Exit 0, output `true`. |
| P4 | PASS. Exit 0, output `free`. |

## Acceptance Criteria

The 57 new cases are in `tests/checks/code-checks.test.ts` under `runCodeChecks`.

| # | Result | Evidence |
|---|--------|----------|
| AC1 | PASS | `returns every check of a compliant requirement` passed in V2 and V3 with the exact three PASS outcomes and empty term list. |
| AC2 | PASS | All 7 named Table A cases passed in V2 and V3. |
| AC3 | PASS | All 18 named Table B cases passed in V2 and V3, including literal punctuation, whitespace, first-match order and deduplication. |
| AC4 | PASS | All 27 independently listed forbidden-term cases passed in V2 and V3. |
| AC5 | PASS | All 3 named Table C cases passed in V2 and V3. |
| AC6 | PASS | `returns every check of a non-compliant requirement` passed in V2 and V3 with the exact three FAIL outcomes and ordered term list. |
| AC7 | PASS | V3 passed all 129 tests, including the 72 existing cases. |

## Verification

All commands ran from the repository root after the final code and test changes. V4 ran after V3 completed.

### V1

```powershell
npx.cmd tsc --noEmit
```

Exit code: 0. No output.

### V2

```powershell
npx.cmd vitest run tests/checks
```

Exit code: 0.

```text
RUN  v5.1.1 D:/VSCode/Projects/AI Agents


 Test Files  1 passed (1)
      Tests  57 passed (57)
   Start at  23:30:39
   Duration  491ms (transform 39%, tests 27%, import 24%, worker 10%)
```

### V3

```powershell
npm.cmd test
```

Exit code: 0.

```text
> requirements-reviewer@0.1.0 test
> vitest run


 RUN  v5.1.1 D:/VSCode/Projects/AI Agents

(node:17644) [DEP0190] DeprecationWarning: Passing args to a child process with shell option true can lead to security vulnerabilities, as the arguments are not escaped, only concatenated.
(Use `node --trace-deprecation ...` to show where the warning was created)

 Test Files  4 passed (4)
      Tests  129 passed (129)
   Start at  23:30:48
   Duration  25.84s (tests 90%, import 9%)
```

### V4

```powershell
node -e "require('net').connect(3000,'127.0.0.1').on('connect',()=>{console.log('busy');process.exit(1)}).on('error',()=>console.log('free'))"
```

Exit code: 0.

```text
free
```

## Red Run

`npm.cmd test` exited 1 before the production module was created. A deferred import let all 57 new cases fail individually because `code-checks.ts` did not exist. The 72 existing tests passed. The final tests use a static import with the same fixtures and assertions.

```text
 ❯ tests/checks/code-checks.test.ts (57 tests | 57 failed) 917ms
Error: Cannot find module '/src/checks/code-checks.ts' imported from D:/VSCode/Projects/AI Agents/tests/checks/code-checks.test.ts
 Test Files  1 failed | 3 passed (4)
      Tests  57 failed | 72 passed (129)
```

## Iterations

None. The first full verification run passed.

## Files Changed

- `src/checks/code-checks.ts` defines the C1–C3 checks, with patterns compiled once and forbidden terms returned in first-match order.
- `tests/checks/code-checks.test.ts` adds all 57 prescribed cases.
- `docs/reports/T-006-report.md` records the task and verification evidence.

## Notes

The full suite emitted the existing Node DEP0190 warning from the startup harness.
