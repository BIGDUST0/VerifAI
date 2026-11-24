# T-007 Report

- **Task:** docs/tasks/T-007-score-and-status.md
- **Status:** DONE
- **Revision:** 1

## Result

`scoreRequirement` computes a rounded score and status from the applicable checks, or returns `NOT EVALUATED` with a null score when the AI result is absent.

## Preconditions

T-006 is APPROVED in the task index. All four checks ran before any edits. P4 ran after the P1 server stopped.

| # | Result |
|---|--------|
| P1 | PASS. Exit 0, `Tests  129 passed (129)`. |
| P2 | PASS. Exit 0, output `false`. |
| P3 | PASS. Exit 0, output `true`. |
| P4 | PASS. Exit 0, output `free`. |

P3 used PowerShell's stop-parsing token to pass the quoted type literals to Node.

```powershell
node --% -e "const s=require('fs').readFileSync('src/checks/code-checks.ts','utf8');console.log(['export type CodeCheckOutcome = \"PASS\" | \"FAIL\";','export type CodeCheckResults = {','  C1: CodeCheckOutcome;','  C2: CodeCheckOutcome;','  C3: CodeCheckOutcome;'].every(x=>s.includes(x)))"
```

## Acceptance Criteria

The 20 new cases are in `tests/checks/score.test.ts` under `scoreRequirement`.

| # | Result | Evidence |
|---|--------|----------|
| AC1 | PASS | `scores a requirement that passes every check` returned GREEN and 100 in V2 and V3. |
| AC2 | PASS | All nine Table A cases passed in V2 and V3. They verify the exclusion of N/A, half-up rounding, and the S1 override. |
| AC3 | PASS | `scores a requirement that fails every check` returned RED and 0 in V2 and V3. |
| AC4 | PASS | `reports NOT EVALUATED without a score when there is no AI result` returned NOT EVALUATED and null in V2 and V3. |
| AC5 | PASS | All seven Table B status cases passed in V2 and V3. |
| AC6 | PASS | `defines the status thresholds` passed in V2 and V3. V4 confirmed one occurrence of each threshold. |
| AC7 | PASS | V3 passed all 149 tests, including the 129 existing cases. |

## Verification

All commands ran from the repository root after the final changes. V5 ran after the full suite stopped.

### V1

```powershell
npx.cmd tsc --noEmit
```

Exit code: 0. No output.

### V2

```powershell
npx.cmd vitest run tests/checks/score.test.ts
```

Exit code: 0.

```text
RUN  v5.1.1 D:/VSCode/Projects/AI Agents


 Test Files  1 passed (1)
      Tests  20 passed (20)
   Start at  20:43:22
   Duration  446ms (transform 54%, import 27%, tests 9%, worker 9%)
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

(node:5544) [DEP0190] DeprecationWarning: Passing args to a child process with shell option true can lead to security vulnerabilities, as the arguments are not escaped, only concatenated.
(Use `node --trace-deprecation ...` to show where the warning was created)

 Test Files  5 passed (5)
      Tests  149 passed (149)
   Start at  20:43:31
   Duration  26.63s (tests 90%, import 9%)
```

### V4

```powershell
node -e "const s=require('fs').readFileSync('src/checks/score.ts','utf8');console.log((s.match(/\b60\b/g)||[]).length, (s.match(/\b85\b/g)||[]).length)"
```

Exit code: 0.

```text
1 1
```

### V5

```powershell
node -e "require('net').connect(3000,'127.0.0.1').on('connect',()=>{console.log('busy');process.exit(1)}).on('error',()=>console.log('free'))"
```

Exit code: 0.

```text
free
```

## Red Run

`npm.cmd test` exited 1 before the score module existed. A deferred import let each of the 20 new tests fail on the missing module. The 129 existing tests passed. The final tests use static imports, with identical fixtures and expected results.

```text
 ❯ tests/checks/score.test.ts (20 tests | 20 failed) 298ms
Error: Cannot find module '/src/checks/score.ts' imported from D:/VSCode/Projects/AI Agents/tests/checks/score.test.ts
 Test Files  1 failed | 4 passed (5)
      Tests  20 failed | 129 passed (149)
```

## Iterations

None. The first full verification run passed.

## Files Changed

- `src/checks/score.ts` defines the score types, shared status thresholds, and functions for scoring and status.
- `tests/checks/score.test.ts` adds the 20 prescribed cases.
- `docs/reports/T-007-report.md` records the task and verification evidence.

## Notes

The full suite emitted the existing Node DEP0190 warning from the startup harness.
