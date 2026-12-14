# T-022 Report

- **Task:** docs/tasks/T-022-review-progress.md
- **Status:** DONE
- **Revision:** 1

## Result

The page shows the current review state on load and refreshes it one second after each response while a review is running.

## Preconditions

| # | Result | Evidence |
|---|--------|----------|
| P1 | PASS | Exit 0, `true` |
| P2 | PASS | Exit 0, 14 test files and 307 tests passed |
| P3 | PASS | Exit 0, `true true false false` |
| P4 | PASS | Exit 0, `false` |
| P5 | PASS | Exit 0, `free` |

## Acceptance Criteria

| # | Result | Evidence |
|---|--------|----------|
| AC1 | PASS | `asks for the state once on load` in `tests/app/review-sections.test.tsx` passed in V2. |
| AC2 | PASS | `keeps the order of section 3` in `tests/app/review-sections.test.tsx` passed in V2. |
| AC3 | PASS | `shows no review` in `tests/app/review-sections.test.tsx` passed in V2. |
| AC4 | PASS | `shows a running review and asks again every second` in `tests/app/review-sections.test.tsx` passed in V2. |
| AC5 | PASS | `shows the end of a review` in `tests/app/review-sections.test.tsx` passed in V2. |
| AC6 | PASS | `uses the singular for one requirement` in `tests/app/review-sections.test.tsx` passed in V2. |
| AC7 | PASS | `shows a review without requirements` in `tests/app/review-sections.test.tsx` passed in V2. |
| AC8 | PASS | `shows a failed review` in `tests/app/review-sections.test.tsx` passed in V2. |
| AC9 | PASS | `shows a lost review` in `tests/app/review-sections.test.tsx` passed in V2. |
| AC10 | PASS | `keeps asking when a request fails during a review` in `tests/app/review-sections.test.tsx` passed in V2. |
| AC11 | PASS | `reports a failed first request` in `tests/app/review-sections.test.tsx` passed in V2. |
| AC12 | PASS | `treats an unknown state as a failed first request` in `tests/app/review-sections.test.tsx` passed in V2. |
| AC13 | PASS | `stops asking when it is removed` in `tests/app/review-sections.test.tsx` passed in V2. |
| AC14 | PASS | `tests/app/styles.test.ts > globals.css > defines the progress rule` passed in V3. |
| AC15 | PASS | All six existing page tests and two existing style tests passed in V3. |
| AC16 | PASS | All 18 startup tests passed in V4, including `serves the styled page with the missing key notice`. The route was absent from the prerender manifest in V6. |

## Verification

### V1

```powershell
npx.cmd tsc --noEmit
```

Exit code 0. No output.

### V2

```powershell
npx.cmd vitest run tests/app/review-sections.test.tsx
```

Exit code 0.

```text
 Test Files  1 passed (1)
      Tests  13 passed (13)
```

### V3

```powershell
npx.cmd vitest run tests/app
```

Exit code 0.

```text
 Test Files  3 passed (3)
      Tests  22 passed (22)
```

### V4

```powershell
npx.cmd vitest run tests/server/startup.test.ts
```

Exit code 0.

```text
 Test Files  1 passed (1)
      Tests  18 passed (18)
```

### V5

```powershell
npm.cmd test
```

Exit code 0.

```text
 Test Files  15 passed (15)
      Tests  321 passed (321)
```

### V6

```powershell
node -e "console.log(Object.keys(require('./.next/prerender-manifest.json').routes).includes('/'))"
```

Exit code 0.

```text
false
```

### V7

```powershell
node -e "const f=require('fs');console.log(f.existsSync('data'), f.existsSync('tests/tmp') ? f.readdirSync('tests/tmp').length : 0)"
```

Exit code 0.

```text
false 0
```

### V8

```powershell
node -e "require('net').connect(3000,'127.0.0.1').on('connect',()=>{console.log('busy');process.exit(1)}).on('error',()=>console.log('free'))"
```

Exit code 0.

```text
free
```

## Red Run

`npx.cmd vitest run tests/app --reporter=verbose` exited 1 before the production edits. The component tests reached the missing module. The new style test received `undefined` from `ruleBlock` because the progress rule was absent. The six existing page tests and two existing style tests passed.

```text
⎯⎯⎯⎯⎯⎯ Failed Tests 14 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/app/review-sections.test.tsx > review sections > asks for the state once on load
 FAIL  tests/app/review-sections.test.tsx > review sections > keeps the order of section 3
 FAIL  tests/app/review-sections.test.tsx > review sections > shows no review
 FAIL  tests/app/review-sections.test.tsx > review sections > shows a running review and asks again every second
 FAIL  tests/app/review-sections.test.tsx > review sections > shows the end of a review
 FAIL  tests/app/review-sections.test.tsx > review sections > uses the singular for one requirement
 FAIL  tests/app/review-sections.test.tsx > review sections > shows a review without requirements
 FAIL  tests/app/review-sections.test.tsx > review sections > shows a failed review
 FAIL  tests/app/review-sections.test.tsx > review sections > shows a lost review
 FAIL  tests/app/review-sections.test.tsx > review sections > keeps asking when a request fails during a review
 FAIL  tests/app/review-sections.test.tsx > review sections > reports a failed first request
 FAIL  tests/app/review-sections.test.tsx > review sections > treats an unknown state as a failed first request
 FAIL  tests/app/review-sections.test.tsx > review sections > stops asking when it is removed
 FAIL  tests/app/styles.test.ts > globals.css > defines the progress rule
 Test Files  2 failed | 1 passed (3)
      Tests  14 failed | 8 passed (22)
```

Vitest reported the following error for each of the 13 component tests.

```text
Error: Cannot find module '/src/app/review-sections' imported from D:/VSCode/Projects/AI Agents/tests/app/review-sections.test.tsx
```

The style test reported the following error.

```text
AssertionError: the given combination of arguments (undefined and string) is invalid for this assertion. You can use an array, a map, an object, a set, a string, or a weakset instead of a string
```

The baseline suite passed in P2, including the startup tests. The baseline prerender manifest check also exited 0 and printed `false`.

## Iterations

None.

## Files Changed

- `src/app/review-sections.tsx` renders sections 3 and 4 and polls the review state.
- `src/app/page.tsx` renders `ReviewSections` with the server-computed `missingKey`.
- `src/app/globals.css` styles the native progress element.
- `tests/app/review-sections.test.tsx` covers the review states, polling, retries and cleanup.
- `tests/app/page.test.tsx` stubs and restores `fetch`.
- `tests/app/styles.test.ts` checks the progress rule before the media query.
- `docs/reports/T-022-report.md` records the execution evidence.

## Notes

The startup suite emitted the existing Node.js DEP0190 warning in P2, V4 and V5. The frontend edits were delegated to `frontend_developer`.

