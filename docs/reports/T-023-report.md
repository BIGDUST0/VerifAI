# T-023 Report

- **Task:** docs/tasks/T-023-review-upload.md
- **Status:** DONE
- **Revision:** 2

## Result

Section 3 uploads the selected workbook to `POST /reviews`, shows the response and starts or resumes progress updates when a review is running.

## Preconditions

| # | Result | Evidence |
|---|--------|----------|
| P1 | PASS | Exit 0, `true` |
| P2 | PASS | Exit 0, 15 test files and 321 tests passed |
| P3 | PASS | Exit 0, `true ID\|Requirement\|Verification Method\|Traceability false` |
| P4 | PASS | Exit 0, `true true true true true true` |
| P5 | PASS | Exit 0, `true false` |
| P6 | PASS | Exit 0, `free` |

## Acceptance Criteria

| # | Result | Evidence |
|---|--------|----------|
| AC1 | PASS | `shows the file picker` in `tests/app/review-upload.test.tsx` passed in V2. |
| AC2 | PASS | `blocks the picker until the first answer` in `tests/app/review-upload.test.tsx` passed in V2. |
| AC3 | PASS | `blocks the picker while a review runs` in `tests/app/review-upload.test.tsx` passed in V2. |
| AC4 | PASS | `enables the button when a file is chosen` in `tests/app/review-upload.test.tsx` passed in V2. |
| AC5 | PASS | `sends the chosen file` in `tests/app/review-upload.test.tsx` passed in V2. |
| AC6 | PASS | `starts a review` in `tests/app/review-upload.test.tsx` passed in V2. |
| AC7 | PASS | `lists the errors of a rejected file` in `tests/app/review-upload.test.tsx` passed in V2. |
| AC8 | PASS | `isolates the values from the file` in `tests/app/review-upload.test.tsx` passed in V2. |
| AC9 | PASS | `uses the singular for one error` in `tests/app/review-upload.test.tsx` passed in V2. |
| AC10 | PASS | `says when only the first 500 errors are listed` in `tests/app/review-upload.test.tsx` passed in V2. |
| AC11 | PASS | `reports a valid file without a key` in `tests/app/review-upload.test.tsx` passed in V2. |
| AC12 | PASS | `shows a running review after a conflict` in `tests/app/review-upload.test.tsx` passed in V2. |
| AC13 | PASS | `reports an unexpected answer as an internal error` in `tests/app/review-upload.test.tsx` passed in V2. |
| AC14 | PASS | `reports a refused request` in `tests/app/review-upload.test.tsx` passed in V2. |
| AC15 | PASS | `reports an upload without an answer` in `tests/app/review-upload.test.tsx` passed in V2. |
| AC16 | PASS | `replaces the first request error` in `tests/app/review-upload.test.tsx` passed in V2. |
| AC17 | PASS | `tests/app/review-sections.test.tsx > review sections > keeps the order of section 3` passed in V3. |
| AC18 | PASS | `tests/app/styles.test.ts > globals.css > defines the upload rules` passed in V3. |
| AC19 | PASS | All 21 unchanged page, review state and style tests passed in V3. |
| AC20 | PASS | All 18 startup tests passed in V4. The prerender manifest check in V6 printed `false`. |

## Verification

### V1

```powershell
npx.cmd tsc --noEmit
```

Exit code 0. No output.

### V2

```powershell
npx.cmd vitest run tests/app/review-upload.test.tsx
```

Exit code 0.

```text
 Test Files  1 passed (1)
      Tests  16 passed (16)
```

### V3

```powershell
npx.cmd vitest run tests/app
```

Exit code 0.

```text
 Test Files  4 passed (4)
      Tests  39 passed (39)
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
 Test Files  16 passed (16)
      Tests  338 passed (338)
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

`npx.cmd vitest run tests/app --reporter=verbose` exited 1 before the frontend edits. All 16 upload tests failed on the absent picker, the section order test found five children instead of six with `missingKey = true`, and the CSS test could not find `.button`. All 21 unchanged app tests passed. The baseline suite included the 18 startup tests, and the baseline prerender manifest check printed `false`.

```text
 × tests/app/review-upload.test.tsx > review upload > shows the file picker 423ms
 × tests/app/review-upload.test.tsx > review upload > blocks the picker until the first answer 28ms
 × tests/app/review-upload.test.tsx > review upload > blocks the picker while a review runs 18ms
 × tests/app/review-upload.test.tsx > review upload > enables the button when a file is chosen 18ms
 × tests/app/review-upload.test.tsx > review upload > sends the chosen file 19ms
 × tests/app/review-sections.test.tsx > review sections > keeps the order of section 3 71ms
 × tests/app/review-upload.test.tsx > review upload > starts a review 24ms
 × tests/app/review-upload.test.tsx > review upload > lists the errors of a rejected file 22ms
 × tests/app/review-upload.test.tsx > review upload > isolates the values from the file 17ms
 × tests/app/review-upload.test.tsx > review upload > uses the singular for one error 18ms
 × tests/app/review-upload.test.tsx > review upload > says when only the first 500 errors are listed 30ms
 × tests/app/review-upload.test.tsx > review upload > reports a valid file without a key 40ms
 × tests/app/review-upload.test.tsx > review upload > shows a running review after a conflict 20ms
 × tests/app/review-upload.test.tsx > review upload > reports an unexpected answer as an internal error 9ms
 × tests/app/review-upload.test.tsx > review upload > reports a refused request 12ms
 × tests/app/review-upload.test.tsx > review upload > reports an upload without an answer 18ms
 × tests/app/review-upload.test.tsx > review upload > replaces the first request error 58ms
 × tests/app/styles.test.ts > globals.css > defines the upload rules 7ms
   → Unable to find a label with the text of: File in the template format (.xlsx)
   → expected [ <h2 id="s3"></h2>, …(4) ] to have a length of 6 but got 5
   → .button: expected undefined to be defined
 Test Files  3 failed | 1 passed (4)
      Tests  18 failed | 21 passed (39)
```

## Iterations

| # | Failed check | Expected | Actual | Root cause | Fix |
|---|--------------|----------|--------|------------|-----|
| 1 | V1 | Exit 0 with no output | Exit 1, TS7016 for the new `react-dom` import | The installed `react-dom` package has no TypeScript declarations and the repository has no `@types/react-dom` dependency. | Use a React layout effect to apply upload focus after commit and start the 409 recheck immediately afterward. |

## Files Changed

- `src/app/review-sections.tsx` adds file selection, upload outcome handling, the validation table, and upload focus.
- `src/app/globals.css` adds the 13 picker, button, and table rules before the media query.
- `tests/app/review-upload.test.tsx` adds the 16 upload tests.
- `tests/app/review-sections.test.tsx` updates the section order test for the picker.
- `tests/app/styles.test.ts` adds the upload rules test.
- `docs/reports/T-023-report.md` records the revision 2 implementation and evidence.

## Notes

Task revision 2 resolved the revision 1 blocker by specifying six section 3 children with `missingKey = true` and five with `missingKey = false`. The frontend implementation was delegated to `frontend_developer`.

The startup tests emitted the existing Node.js DEP0190 warning in P2, V4 and V5.
