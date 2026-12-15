# T-028 Report

- **Task:** docs/tasks/T-028-details-panel.md
- **Status:** DONE
- **Revision:** 1

## Result

Each results row can open and close its requirement details without moving focus, and multiple rows can stay open together.

## Preconditions

| # | Result | Evidence |
|---|--------|----------|
| P1 | PASS | Exit 0, `true`. T-025 is approved. |
| P2 | PASS | Exit 0, 18 test files and 351 tests passed. |
| P3 | PASS | Exit 0, `false false false false` |
| P4 | PASS | Exit 0, `free` |

## Acceptance Criteria

| # | Result | Evidence |
|---|--------|----------|
| AC1 | PASS | `opens and closes the details of a row` in `tests/app/result-details.test.tsx` passed in V2. |
| AC2 | PASS | `keeps several rows open` in `tests/app/result-details.test.tsx` passed in V2. |
| AC3 | PASS | `shows every field of a split requirement` in `tests/app/result-details.test.tsx` passed in V2. |
| AC4 | PASS | `shows one suggested requirement without a prefix` in `tests/app/result-details.test.tsx` passed in V2. |
| AC5 | PASS | `shows no suggested requirement for a green requirement` in `tests/app/result-details.test.tsx` passed in V2. |
| AC6 | PASS | `shows why a requirement was not evaluated` in `tests/app/result-details.test.tsx` passed in V2. |
| AC7 | PASS | `shows the details as text` in `tests/app/result-details.test.tsx` passed in V2. |
| AC8 | PASS | `closes every row when new results arrive` in `tests/app/result-details.test.tsx` passed in V2. |
| AC9 | PASS | `keeps the open rows after a rejected file` in `tests/app/result-details.test.tsx` passed in V2. |
| AC10 | PASS | `tests/app/styles.test.ts > globals.css > defines the details rules` passed in V3. |
| AC11 | PASS | All eight existing results tests passed with the seven specified adjustments in V3. |
| AC12 | PASS | All 40 other existing app tests passed in V3. |
| AC13 | PASS | V6 printed `true 1 0` for both components. |
| AC14 | PASS | All 18 startup tests passed in V4. |

## Verification

### V1

```powershell
npx.cmd tsc --noEmit
```

Exit code 0. No output.

### V2

```powershell
npx.cmd vitest run tests/app/result-details.test.tsx
```

Exit code 0.

```text
 Test Files  1 passed (1)
      Tests  9 passed (9)
```

### V3

```powershell
npx.cmd vitest run tests/app
```

Exit code 0.

```text
 Test Files  6 passed (6)
      Tests  58 passed (58)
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
 Test Files  19 passed (19)
      Tests  361 passed (361)
```

### V6

```powershell
node -e "const q=String.fromCharCode(34);for(const n of ['review-sections','result-details']){const s=require('fs').readFileSync('src/app/'+n+'.tsx','utf8');console.log(s.includes('import type { RequirementResult } from '+q+'../review/job'+q+';'), s.split('../review').length-1, s.split('../checks').length-1)}"
```

Exit code 0.

```text
true 1 0
true 1 0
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

`npx.cmd vitest run tests/app --reporter=verbose` exited 1 before the frontend edits. All nine details tests failed on the missing `Details` button. Four results tests failed on the missing first column. The style test failed on the missing table width. All 44 remaining app tests passed, including the other four results tests.

```text
 × tests/app/styles.test.ts > globals.css > defines the details rules 26ms
   → expected '\n  border-collapse: collapse;\n' to contain 'width: 100%;'
 × tests/app/review-results.test.tsx > review results > shows the results of a finished review 831ms
   → expected [ 'ID', 'Status', 'Score (%)', …(2) ] to deeply equal [ 'Details', 'ID', 'Status', …(3) ]
 × tests/app/review-results.test.tsx > review results > shows the status as a badge 110ms
   → expected  to have a length of 1 but got +0
 × tests/app/review-results.test.tsx > review results > lists the failed checks in a fixed order 134ms
   → expected [ 'memory', 'AI', '', '', 'AI' ] to deeply equal [ Array(5) ]
 × tests/app/review-results.test.tsx > review results > marks the cells for the column styles 232ms
   → expected [ [ 'ID', '' ], …(4) ] to deeply equal [ [ 'Details', 'col-details' ], …(5) ]
 × tests/app/result-details.test.tsx > result details > opens and closes the details of a row 1319ms
   → Unable to find an accessible element with the role "button" and name "Details"
 × tests/app/result-details.test.tsx > result details > keeps several rows open 364ms
   → Unable to find an accessible element with the role "button" and name "Details"
 × tests/app/result-details.test.tsx > result details > shows every field of a split requirement 224ms
   → Unable to find an accessible element with the role "button" and name "Details"
 × tests/app/result-details.test.tsx > result details > shows one suggested requirement without a prefix 197ms
   → Unable to find an accessible element with the role "button" and name "Details"
 × tests/app/result-details.test.tsx > result details > shows no suggested requirement for a green requirement 255ms
   → Unable to find an accessible element with the role "button" and name "Details"
 × tests/app/result-details.test.tsx > result details > shows why a requirement was not evaluated 262ms
   → Unable to find an accessible element with the role "button" and name "Details"
 × tests/app/result-details.test.tsx > result details > shows the details as text 115ms
   → Unable to find an accessible element with the role "button" and name "Details"
 FAIL  tests/app/result-details.test.tsx > result details > closes every row when new results arrive
 FAIL  tests/app/result-details.test.tsx > result details > keeps the open rows after a rejected file
 Test Files  3 failed | 3 passed (6)
      Tests  14 failed | 44 passed (58)
```

The V6 import check exited 1 because the panel component did not exist.

```text
true 1 0
Error: ENOENT: no such file or directory, open 'D:\VSCode\Projects\AI Agents\src\app\result-details.tsx'
```

The baseline startup tests passed in P2.

## Iterations

None.

## Files Changed

- `src/app/result-details.tsx` renders the details and exports the shared ordered failed-check function.
- `src/app/review-sections.tsx` renders the details controls and tracks which results are open.
- `src/app/globals.css` adds the table width, panel and control styles, and mobile layout rules.
- `tests/app/result-details.test.tsx` adds the nine panel tests.
- `tests/app/review-results.test.tsx` adjusts the existing assertions for the new first column in the seven specified places.
- `tests/app/styles.test.ts` adds the details rules test.
- `docs/reports/T-028-report.md` records the execution evidence.

## Notes

The frontend edits were delegated to `frontend_developer`. The startup tests emitted the existing Node.js DEP0190 warning.
