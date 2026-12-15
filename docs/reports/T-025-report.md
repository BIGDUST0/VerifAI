# T-025 Report

- **Task:** docs/tasks/T-025-results-table.md
- **Status:** DONE
- **Revision:** 2

## Result

Section 4 displays the results of the last completed review in the received order, with an ID, status, score, failed checks and source for each requirement.

## Preconditions

| # | Result | Evidence |
|---|--------|----------|
| P1 | PASS | Exit 0, `true`. T-027 is approved. |
| P2 | PASS | Exit 0, 17 test files and 342 tests passed on the first run. |
| P3 | PASS | Exit 0, `true true true true true true true true` |
| P4 | PASS | Exit 0, `true true false false` |
| P5 | PASS | Exit 0, `free` |

## Acceptance Criteria

| # | Result | Evidence |
|---|--------|----------|
| AC1 | PASS | `shows the results of a finished review` in `tests/app/review-results.test.tsx` passed in V2. |
| AC2 | PASS | `shows the status as a badge` in `tests/app/review-results.test.tsx` passed in V2. |
| AC3 | PASS | `lists the failed checks in a fixed order` in `tests/app/review-results.test.tsx` passed in V2. |
| AC4 | PASS | `marks the cells for the column styles` in `tests/app/review-results.test.tsx` passed in V2. |
| AC5 | PASS | `shows the values from the file as text` in `tests/app/review-results.test.tsx` passed in V2. |
| AC6 | PASS | `shows no table without results` in `tests/app/review-results.test.tsx` passed in V2. |
| AC7 | PASS | `shows the results when a running review ends` in `tests/app/review-results.test.tsx` passed in V2. |
| AC8 | PASS | `keeps the results after a rejected file` in `tests/app/review-results.test.tsx` passed in V2. |
| AC9 | PASS | `tests/app/styles.test.ts > globals.css > defines the results rules` passed in V3. |
| AC10 | PASS | All 39 existing app tests passed in V3 with their assertions intact. |
| AC11 | PASS | V7 printed `true 1` for the type-only import. |
| AC12 | PASS | All 18 startup tests passed in V4. The prerender manifest check in V6 printed `false`. |

## Verification

### V1

```powershell
npx.cmd tsc --noEmit
```

Exit code 0. No output.

### V2

```powershell
npx.cmd vitest run tests/app/review-results.test.tsx
```

Exit code 0.

```text
 Test Files  1 passed (1)
      Tests  8 passed (8)
```

### V3

```powershell
npx.cmd vitest run tests/app
```

Exit code 0.

```text
 Test Files  5 passed (5)
      Tests  48 passed (48)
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
 Test Files  18 passed (18)
      Tests  351 passed (351)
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
node -e "const s=require('fs').readFileSync('src/app/review-sections.tsx','utf8');console.log(s.includes('import type { RequirementResult } from ' + String.fromCharCode(34) + '../review/job' + String.fromCharCode(34) + ';'), s.split('../review').length - 1)"
```

Exit code 0.

```text
true 1
```

### V8

```powershell
node -e "const f=require('fs');console.log(f.existsSync('data'), f.existsSync('tests/tmp') ? f.readdirSync('tests/tmp').length : 0)"
```

Exit code 0.

```text
false 0
```

### V9

```powershell
node -e "require('net').connect(3000,'127.0.0.1').on('connect',()=>{console.log('busy');process.exit(1)}).on('error',()=>console.log('free'))"
```

Exit code 0.

```text
free
```

## Red Run

`npx.cmd vitest run tests/app --reporter=verbose` exited 1 before the frontend edits. Seven table tests failed because the results table had not been added. The new style test failed on the missing `.badge` rule. The no-results test and all 39 existing app tests passed. The baseline startup tests passed in P2, and the baseline prerender manifest check printed `false`.

```text
 × tests/app/styles.test.ts > globals.css > defines the results rules 15ms
   → .badge: expected undefined to be defined
 × tests/app/review-results.test.tsx > review results > shows the results of a finished review 564ms
   → expected [ 'H2', 'P' ] to deeply equal [ 'H2', 'P', 'DIV' ]
 × tests/app/review-results.test.tsx > review results > shows the status as a badge 54ms
   → expected [] to deeply equal [ …(4) ]
 × tests/app/review-results.test.tsx > review results > lists the failed checks in a fixed order 62ms
   → expected [] to deeply equal [ Array(5) ]
 × tests/app/review-results.test.tsx > review results > marks the cells for the column styles 53ms
   → expected [] to deeply equal [ [ 'ID', '' ], …(4) ]
 × tests/app/review-results.test.tsx > review results > shows the values from the file as text 49ms
   → expected [] to deeply equal [ '<b>x</b>', '\u202eabc' ]
 ✓ tests/app/review-results.test.tsx > review results > shows no table without results 327ms
 × tests/app/review-results.test.tsx > review results > shows the results when a running review ends 78ms
   → expected [] to deeply equal [ …(2) ]
 × tests/app/review-results.test.tsx > review results > keeps the results after a rejected file 379ms
   → expected [] to deeply equal [ …(3) ]
 Test Files  2 failed | 3 passed (5)
      Tests  8 failed | 40 passed (48)
```

The V7 command printed `false 0` on the baseline, which fails AC11's expected `true 1`.


## Iterations

| # | Failed check | Expected | Actual | Root cause | Fix |
|---|--------------|----------|--------|------------|-----|
| 1 | V5 | Exit 0, 18 files and 351 tests passed | Exit 1, all 351 tests passed and the startup suite failed in `afterAll` | Windows `taskkill` reported no running instance for the test process during teardown. The process was absent and port 3000 was free on inspection. | Re-ran the full suite after confirming teardown had completed. |

```text
 FAIL  tests/server/startup.test.ts > startup
Error: Command failed: taskkill /pid 20216 /T /F
 Test Files  1 failed | 17 passed (18)
      Tests  351 passed (351)
```


## Files Changed

- `src/app/review-sections.tsx` retains completed results and renders the table.
- `src/app/globals.css` adds the ten requested table, badge and column style rules.
- `tests/app/review-results.test.tsx` adds the eight table tests.
- `tests/app/review-sections.test.tsx` and `tests/app/review-upload.test.tsx` give the completed-review fixtures full result records.
- `tests/app/styles.test.ts` adds the results rules test.
- `docs/reports/T-025-report.md` records the revision 2 evidence.

## Notes

Revision 1 was blocked at P2 when the baseline validator took about 596 ms in the full suite and 512 ms in isolation against a 500 ms limit. Revision 2 depends on approved T-027, which updates the timing tests. The frontend edits were delegated to `frontend_developer`.
