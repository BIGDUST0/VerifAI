# T-011 Report

- **Task:** docs/tasks/T-011-fake-reviewer.md
- **Status:** DONE
- **Revision:** 1

## Result

The simulated reviewer looks up nine recordings by exact requirement text and validates their responses with the shared response validator.

## Preconditions

T-010 is APPROVED in the task index. All four checks ran before any edits. P4 ran after P1 completed.

| # | Result |
|---|--------|
| P1 | PASS. `npm.cmd test` exited 0 with `Tests  197 passed (197)`. |
| P2 | PASS. The new-file absence check exited 0 and printed `false`. |
| P3 | PASS. The response module export check exited 0 and printed `true`. |
| P4 | PASS. The port probe exited 0 and printed `free`. |

## Acceptance Criteria

AC1–AC12 passed in V2 and V4 under `fakeReviewRequirements` in `tests/review/fake.test.ts`.

| # | Result | Evidence |
|---|--------|----------|
| AC1 | PASS | `holds the recorded responses` verifies that the exact nine recordings match Table R. |
| AC2 | PASS | `returns a recorded review` verifies that R1 is returned with the fake model. |
| AC3 | PASS | `returns the recorded reviews of a group in its order` verifies that the four reviews follow input order. |
| AC4 | PASS | `returns a suggested method when none is declared` verifies that R5 returns the methods and rationale. |
| AC5 | PASS | `validates a recorded review against the code checks` verifies that R5 with a declared method returns rule 3. |
| AC6 | PASS | `rejects only the requirement whose review breaks a rule` verifies that R1 succeeds and R9 returns rule 1. |
| AC7 | PASS | `fails the whole group when the request fails` verifies that both outcomes are error and the model is null. |
| AC8 | PASS | `fails the whole group when the model refuses` verifies that both outcomes are refusal. |
| AC9 | PASS | `fails the whole group when the response is malformed` verifies that both outcomes are schema failures from the shared validator. |
| AC10 | PASS | `fails the whole group when a text has no recording` verifies that both outcomes are error and the model is null. |
| AC11 | PASS | `reports a refusal before a malformed response` verifies that both outcomes are refusal. |
| AC12 | PASS | `reports a failed request before a refusal` verifies that both outcomes are error and the model is null. |
| AC13 | PASS | V4 passed all 209 cases, including the 197 existing tests. |

## Verification

All five commands ran from the repository root after the final changes. V5 ran after V4 completed.

### V1

```powershell
npx.cmd tsc --noEmit
```

Exit code: 0. No output.

### V2

```powershell
npx.cmd vitest run tests/review/fake.test.ts
```

Exit code: 0.

```text
RUN  v5.1.1 D:/VSCode/Projects/AI Agents


 Test Files  1 passed (1)
      Tests  12 passed (12)
   Start at  23:08:44
   Duration  774ms (import 70%, transform 21%, tests 7%, worker 3%)
```

### V3

```powershell
node -e "const s=require('fs').readFileSync('src/review/fake.ts','utf8');console.log(/@anthropic-ai|process\.env/.test(s))"
```

Exit code: 0.

```text
false
```

### V4

```powershell
npm.cmd test
```

Exit code: 0.

```text
> requirements-reviewer@0.1.0 test
> vitest run


 RUN  v5.1.1 D:/VSCode/Projects/AI Agents

(node:8168) [DEP0190] DeprecationWarning: Passing args to a child process with shell option true can lead to security vulnerabilities, as the arguments are not escaped, only concatenated.
(Use `node --trace-deprecation ...` to show where the warning was created)

 Test Files  7 passed (7)
      Tests  209 passed (209)
   Start at  23:08:55
   Duration  30.05s (tests 87%, import 12%)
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

`npm.cmd test` exited 1 before the fake module existed. A deferred import let all 12 new cases fail individually on the missing module. The 197 existing cases passed. The final tests use a static import with the same fixtures and whole-result assertions.

```text
 ❯ tests/review/fake.test.ts (12 tests | 12 failed) 250ms
Error: Cannot find module '/src/review/fake.ts' imported from D:/VSCode/Projects/AI Agents/tests/review/fake.test.ts
 Test Files  1 failed | 6 passed (7)
      Tests  12 failed | 197 passed (209)
```

## Iterations

None. The first full verification sequence passed.

## Files Changed

- `src/review/reviewer.ts` defines the review item, outcome, batch result and reviewer function types.
- `src/review/fake.ts` defines the nine recordings and the simulated reviewer.
- `tests/review/fake.test.ts` adds the 12 prescribed cases.
- `docs/reports/T-011-report.md` records the task and verification evidence.

## Notes

The full suite emitted the existing Node DEP0190 diagnostic from the startup harness.
