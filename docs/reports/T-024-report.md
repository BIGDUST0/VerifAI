# T-024 Report

- **Task:** docs/tasks/T-024-memory-rename-retry.md
- **Status:** DONE
- **Revision:** 1

## Result

Verdict memory retries a temporarily blocked rename up to ten times, waiting 50 ms between attempts and propagating the final error unchanged if the rename still fails.

## Preconditions

| # | Result | Evidence |
|---|--------|----------|
| P1 | PASS | Exit 0, `true` |
| P2 | PASS | Exit 0, 16 test files and 338 tests passed on the first run |
| P3 | PASS | Exit 0, `true true 1` |
| P4 | PASS | Exit 0, 6 review test files and 109 tests passed. The file check exited 0 and printed `false`. |

## Acceptance Criteria

| # | Result | Evidence |
|---|--------|----------|
| AC1 | PASS | `tests/review/verdict-memory-rename.test.ts > rememberVerdicts rename > stores the verdicts after the file is released` passed in V2. |
| AC2 | PASS | `tests/review/verdict-memory-rename.test.ts > rememberVerdicts rename > retries on EACCES and EBUSY too` passed in V2. |
| AC3 | PASS | `tests/review/verdict-memory-rename.test.ts > rememberVerdicts rename > gives up after 11 attempts` passed in V2. |
| AC4 | PASS | `tests/review/verdict-memory-rename.test.ts > rememberVerdicts rename > throws any other error at once` passed in V2. |
| AC5 | PASS | The 109 existing review tests passed unchanged in V3. |

## Verification

### V1

```powershell
npx.cmd tsc --noEmit
```

Exit code 0. No output.

### V2

```powershell
npx.cmd vitest run tests/review/verdict-memory-rename.test.ts
```

Exit code 0.

```text
 Test Files  1 passed (1)
      Tests  4 passed (4)
```

### V3

```powershell
npx.cmd vitest run tests/review
```

Exit code 0.

```text
 Test Files  7 passed (7)
      Tests  113 passed (113)
```

### V4

```powershell
npm.cmd test
```

Exit code 0.

```text
 Test Files  17 passed (17)
      Tests  342 passed (342)
```

### V5

```powershell
node -e "const f=require('fs');console.log(f.existsSync('data'), f.existsSync('tests/tmp') ? f.readdirSync('tests/tmp').length : 0)"
```

Exit code 0.

```text
false 0
```

## Red Run

`npx.cmd vitest run tests/review --reporter=verbose` exited 1 before the production change. The three retry tests failed on the existing single attempt. The `ENOENT` test passed, as did the 109 existing review tests.

```text
 × tests/review/verdict-memory-rename.test.ts > rememberVerdicts rename > stores the verdicts after the file is released 37ms
   → expected [Function] to not throw an error but 'Error: EPERM: simulated' was thrown
 × tests/review/verdict-memory-rename.test.ts > rememberVerdicts rename > retries on EACCES and EBUSY too 9ms
   → expected [Function] to not throw an error but 'Error: EACCES: simulated' was thrown
 × tests/review/verdict-memory-rename.test.ts > rememberVerdicts rename > gives up after 11 attempts 54ms
   → expected 1 to be 11 // Object.is equality
 ✓ tests/review/verdict-memory-rename.test.ts > rememberVerdicts rename > throws any other error at once 7ms
 Test Files  1 failed | 6 passed (7)
      Tests  3 failed | 110 passed (113)
```

## Iterations

None.

## Files Changed

- `src/review/verdict-memory.ts` adds a synchronous retry loop around the rename after the temporary file is written.
- `tests/review/verdict-memory-rename.test.ts` simulates rename failures and verifies recovery, retry timing and terminal errors.
- `docs/reports/T-024-report.md` records the execution evidence.

## Notes

The startup suite emitted the existing Node.js DEP0190 warning in P2 and V4. The retry tests simulated Windows error codes and mocked the wait, while using real reads, writes and successful renames.
