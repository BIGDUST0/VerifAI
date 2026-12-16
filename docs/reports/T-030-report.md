# T-030 Report

- **Task:** docs/tasks/T-030-highlight-changes.md
- **Status:** DONE
- **Revision:** 2

## Result

Each suggested requirement highlights the new or changed words relative to the complete original requirement and shows the explanatory note above its text.

## Preconditions

| # | Result | Evidence |
|---|--------|----------|
| P1 | PASS | Exit 0, `true`. T-029 is approved. |
| P2 | PASS | `npm.cmd test` exited 0 in the isolated baseline run. `Test Files  19 passed (19)` and `Tests  362 passed (362)`. |
| P3 | PASS | Exit 0, `false false false false true true`. |
| P4 | PASS | Exit 0, `free`. |

Two sessions initially ran P2 against the shared build directory. This session exited 0 with 19 passing files and 362 passing tests. Revision 1 recorded that the concurrent session exited 1. Its process check found two builds writing the same output directory. The cause of the UI timeouts remained unconfirmed.

```text
 FAIL  tests/server/startup.test.ts > startup
Error: Could not find a production build in the '.next' directory.
 FAIL  tests/app/result-details.test.tsx > result details > opens and closes the details of a row
 FAIL  tests/app/review-results.test.tsx > review results > shows the results of a finished review
 FAIL  tests/app/review-upload.test.tsx > review upload > shows the file picker
TestTimeoutError: Test timed out in 5000ms.
 Test Files  4 failed | 15 passed (19)
      Tests  3 failed | 341 passed | 18 skipped (362)
```

After the concurrent jobs finished, the first isolated setup used temporary copies with TypeScript filenames. Vitest discovered these copies and Next.js included them in type checking, where their relative imports failed. That run exited 1.

```text
 Test Files  4 failed | 18 passed (22)
      Tests  1 failed | 351 passed | 18 skipped (370)
```

The accepted P2 run used extensionless copies of the test edits while running against the original test files. The temporary copies were removed after the edits were restored for the red run.

```text
 Test Files  19 passed (19)
      Tests  362 passed (362)
   Start at  20:43:58
```

## Acceptance Criteria

| # | Result | Evidence |
|---|--------|----------|
| AC1 | PASS | `marks consecutive new words as one part` passed in V2. |
| AC2 | PASS | `marks nothing in an equal text` passed in V2. |
| AC3 | PASS | `marks a text with no common word` passed in V2. |
| AC4 | PASS | `marks nothing when words are only removed` passed in V2. |
| AC5 | PASS | `counts letter case and punctuation` passed in V2. |
| AC6 | PASS | `keeps the white space of the suggested text` passed in V2. |
| AC7 | PASS | `keeps the longest common sequence` passed in V2. |
| AC8 | PASS | `keeps the first words among equal alternatives` passed in V2. |
| AC9 | PASS | `highlights the new words of a suggested requirement` passed in V3. |
| AC10 | PASS | `compares each part of a split requirement with the whole original` passed in V3. |
| AC11 | PASS | `highlights nothing when the suggestion only removes words` passed in V3. |
| AC12 | PASS | All nine T-028 tests passed in V3, including the updated note assertion. |
| AC13 | PASS | `defines the difference rules` passed in V4. |
| AC14 | PASS | The existing app tests passed in V4. |
| AC15 | PASS | All 18 startup tests passed in V5. |

## Verification

### V1

```powershell
npx.cmd tsc --noEmit
```

Exit code 0. No output.

### V2

```powershell
npx.cmd vitest run tests/app/word-diff.test.ts
```

Exit code 0.

```text
 Test Files  1 passed (1)
      Tests  8 passed (8)
```

### V3

```powershell
npx.cmd vitest run tests/app/result-details.test.tsx
```

Exit code 0.

```text
 Test Files  1 passed (1)
      Tests  12 passed (12)
```

### V4

```powershell
npx.cmd vitest run tests/app
```

Exit code 0.

```text
 Test Files  7 passed (7)
      Tests  71 passed (71)
```

### V5

```powershell
npx.cmd vitest run tests/server/startup.test.ts
```

Exit code 0.

```text
 Test Files  1 passed (1)
      Tests  18 passed (18)
```

### V6

```powershell
npm.cmd test
```

Exit code 0.

```text
 Test Files  20 passed (20)
      Tests  374 passed (374)
```

### V7

```powershell
node -e "const f=require('fs');console.log(f.readFileSync('src/app/word-diff.ts','utf8').includes('import'), f.existsSync('data'), f.existsSync('tests/tmp') ? f.readdirSync('tests/tmp').length : 0)"
```

Exit code 0.

```text
false false 0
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

`npx.cmd vitest run tests/app/word-diff.test.ts` exited 1. AC1–AC8 could not load the module, as expected.

```text
 FAIL  tests/app/word-diff.test.ts [ tests/app/word-diff.test.ts ]
Error: Cannot find module '../../src/app/word-diff' imported from D:/VSCode/Projects/AI Agents/tests/app/word-diff.test.ts
 Test Files  1 failed (1)
      Tests  no tests
```

`npx.cmd vitest run tests/app --exclude tests/app/word-diff.test.ts --reporter=verbose` exited 1. The four expected panel assertions and the new style test failed. The remaining 58 app tests, including the other eight T-028 tests, passed. P2 covered the startup tests before the production edits.

```text
 × tests/app/result-details.test.tsx > result details > shows every field of a split requirement 457ms
   → expected [] to deeply equal [ Array(1) ]
 × tests/app/result-details.test.tsx > result details > highlights the new words of a suggested requirement 138ms
   → expected [ 'DIV' ] to deeply equal [ 'P', 'DIV' ]
 × tests/app/result-details.test.tsx > result details > compares each part of a split requirement with the whole original 94ms
   → expected [ [], [] ] to deeply equal [ [ 'error.' ], …(1) ]
 × tests/app/result-details.test.tsx > result details > highlights nothing when the suggestion only removes words 129ms
   → expected 'The system shall stop.' to be 'Highlighted words are new or changed …' // Object.is equality
 × tests/app/styles.test.ts > globals.css > defines the difference rules 17ms
   → .details .note: expected undefined to be defined
 Test Files  2 failed | 4 passed (6)
      Tests  5 failed | 58 passed (63)
```

## Iterations

| # | Failed check | Expected | Actual | Root cause | Fix |
|---|--------------|----------|--------|------------|-----|
| 1 | V1 | Exit 0 with no output | Exit 1. `src/app/word-diff.ts(20,41): error TS2345: Argument of type 'string' is not assignable to parameter of type 'never'.` | TypeScript inferred a union of `RegExpMatchArray` and `never[]` for the original words. The resulting `indexOf` parameter was inferred as `never`. | Declared the original words as `string[]` and restarted verification at V1. |

## Files Changed

- `src/app/word-diff.ts` computes the word comparison and preserves the suggested text across parts.
- `src/app/result-details.tsx` renders the explanatory note and the highlighted groups.
- `src/app/globals.css` adds the note spacing and highlight rules.
- `tests/app/word-diff.test.ts` adds eight comparison tests.
- `tests/app/result-details.test.tsx` adds three panel tests and updates the existing note assertion.
- `tests/app/styles.test.ts` adds the difference rule test.
- `docs/reports/T-030-report.md` records the implementation and verification evidence.

## Notes

The panel and CSS work was delegated to `frontend_developer`. An additional in-memory check compared the result with an exhaustive subsequence search for 3,969 pairs of short word sequences and checked the empty suggestion. The startup tests emitted the existing Node.js DEP0190 warning.
