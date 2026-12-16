# T-029 Report

- **Task:** docs/tasks/T-029-notice-spacing.md
- **Status:** DONE
- **Revision:** 1

## Result

Section 3 separates the upload outcome notice from the notice below it by 1rem.

## Preconditions

| # | Result | Evidence |
|---|--------|----------|
| P1 | PASS | Exit 0, `true`. T-028 is approved. |
| P2 | PASS | Exit 0, 19 test files and 361 tests passed. |
| P3 | PASS | Exit 0, `false true true` |
| P4 | PASS | Exit 0, `free` |

## Acceptance Criteria

| # | Result | Evidence |
|---|--------|----------|
| AC1 | PASS | `tests/app/styles.test.ts > globals.css > separates the upload outcome from the progress` passed in V2. |
| AC2 | PASS | All 361 existing tests passed in V3. |

## Verification

### V1

```powershell
npx.cmd tsc --noEmit
```

Exit code 0. No output.

### V2

```powershell
npx.cmd vitest run tests/app/styles.test.ts
```

Exit code 0.

```text
 Test Files  1 passed (1)
      Tests  7 passed (7)
```

### V3

```powershell
npm.cmd test
```

Exit code 0.

```text
 Test Files  19 passed (19)
      Tests  362 passed (362)
```

### V4

```powershell
node -e "require('net').connect(3000,'127.0.0.1').on('connect',()=>{console.log('busy');process.exit(1)}).on('error',()=>console.log('free'))"
```

Exit code 0.

```text
free
```

## Red Run

`npx.cmd vitest run tests/app/styles.test.ts --reporter=verbose` exited 1 before the CSS edit. The new test found no matching selector. The six existing style tests passed, and the baseline suite passed in P2.

```text
 ✓ tests/app/styles.test.ts > globals.css > defines the design tokens 4ms
 ✓ tests/app/styles.test.ts > globals.css > defines the base rules 4ms
 ✓ tests/app/styles.test.ts > globals.css > defines the progress rule 1ms
 ✓ tests/app/styles.test.ts > globals.css > defines the upload rules 2ms
 ✓ tests/app/styles.test.ts > globals.css > defines the results rules 2ms
 ✓ tests/app/styles.test.ts > globals.css > defines the details rules 3ms
 × tests/app/styles.test.ts > globals.css > separates the upload outcome from the progress 5ms
   → expected undefined to be defined
 Test Files  1 failed (1)
      Tests  1 failed | 6 passed (7)
```

## Iterations

None.

## Files Changed

- `src/app/globals.css` adds a margin below notices in the upload outcome region.
- `tests/app/styles.test.ts` adds the regression test for the scoped CSS rule.
- `docs/reports/T-029-report.md` records the execution evidence.

## Notes

The frontend edit was delegated to `frontend_developer`. The startup tests emitted the existing Node.js DEP0190 warning.
