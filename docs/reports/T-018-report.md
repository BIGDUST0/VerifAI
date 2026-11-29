# T-018 Report

- **Task:** docs/tasks/T-018-review-job.md
- **Status:** BLOCKED
- **Revision:** 1

## Result

V4 is blocked by three pre-existing T-017 suite logs under `tests/tmp` after all 265 tests passed.

## Preconditions

| # | Result | Evidence |
|---|--------|----------|
| P1 | PASS | Exit 0. The T-017 approval check printed `true`. |
| P2 | PASS | Exit 0. `npm.cmd test` printed `Test Files  10 passed (10)` and `Tests  254 passed (254)`. |
| P3 | PASS | Exit 0. The new-file existence check printed `false false`. |
| P4 | PASS | Exit 0. The export check printed `true true true true true`. |
| P5 | PASS | Exit 0. The loopback port check printed `free`. |

## Acceptance Criteria

| # | Result | Evidence |
|---|--------|----------|
| AC1 | PASS | `tests/review/job.test.ts > runReview > sends the requirements to the AI in groups of 10, in file order` passed in V2 and V3. |
| AC2 | PASS | `tests/review/job.test.ts > runReview > reports the progress after reading the memory and after each group` passed in V2 and V3. |
| AC3 | PASS | `tests/review/job.test.ts > runReview > does not send the requirements found in the verdict memory` passed in V2 and V3. |
| AC4 | PASS | `tests/review/job.test.ts > runReview > stores every valid result it receives` passed in V2 and V3. |
| AC5 | PASS | `tests/review/job.test.ts > runReview > continues with the next groups when a request fails` passed in V2 and V3. |
| AC6 | PASS | `tests/review/job.test.ts > runReview > returns the fields of a requirement reviewed by the AI` passed in V2 and V3. |
| AC7 | PASS | `tests/review/job.test.ts > runReview > returns the fields of a requirement found in the verdict memory` passed in V2 and V3. |
| AC8 | PASS | `tests/review/job.test.ts > runReview > marks a requirement without a valid AI result NOT EVALUATED, with its reason and its code checks` passed in V2 and V3. |
| AC9 | PASS | `tests/review/job.test.ts > runReview > continues and returns every result when the verdict memory cannot be written` passed in V2 and V3. |
| AC10 | PASS | `tests/review/job.test.ts > runReview > stores the results under the requested model` passed in V2 and V3. |
| AC11 | PASS | `tests/review/job.test.ts > runReview > returns no result for an empty list` passed in V2 and V3. |

## Verification

**V1** ran `npx.cmd tsc --noEmit`. Exit 0 with no output.

**V2** ran `npx.cmd vitest run tests/review/job.test.ts`. Exit 0.

```text
 Test Files  1 passed (1)
      Tests  11 passed (11)
```

**V3** ran `npm.cmd test`. Exit 0. The host CPU load sample before the run was 6%.

```text
 Test Files  11 passed (11)
      Tests  265 passed (265)
   Duration  36.58s (tests 81%, import 18%)
```

**V4** ran the data and fixture-directory check after V3. Exit 0. The output differed from the expected `false 0`.

```powershell
node -e "const f=require('fs');console.log(f.existsSync('data'), f.existsSync('tests/tmp') ? f.readdirSync('tests/tmp').length : 0)"
```

```text
false 3
```

**V5** ran the P5 loopback check after V3. Exit 0.

```powershell
node -e "require('net').connect(3000,'127.0.0.1').on('connect',()=>{console.log('busy');process.exit(1)}).on('error',()=>console.log('free'))"
```

```text
free
```

## Red Run

`npx.cmd vitest run tests/review/job.test.ts` exited 1 before the module existed. It used a per-test import to surface the missing module in each of the 11 tests. The final tests use a static import with the same assertions.

```text
 FAIL  tests/review/job.test.ts > runReview > sends the requirements to the AI in groups of 10, in file order
 FAIL  tests/review/job.test.ts > runReview > reports the progress after reading the memory and after each group
 FAIL  tests/review/job.test.ts > runReview > does not send the requirements found in the verdict memory
 FAIL  tests/review/job.test.ts > runReview > stores every valid result it receives
 FAIL  tests/review/job.test.ts > runReview > continues with the next groups when a request fails
 FAIL  tests/review/job.test.ts > runReview > returns the fields of a requirement reviewed by the AI
 FAIL  tests/review/job.test.ts > runReview > returns the fields of a requirement found in the verdict memory
 FAIL  tests/review/job.test.ts > runReview > marks a requirement without a valid AI result NOT EVALUATED, with its reason and its code checks
 FAIL  tests/review/job.test.ts > runReview > continues and returns every result when the verdict memory cannot be written
 FAIL  tests/review/job.test.ts > runReview > stores the results under the requested model
 FAIL  tests/review/job.test.ts > runReview > returns no result for an empty list
Error: Cannot find module '/src/review/job' imported from D:/VSCode/Projects/AI Agents/tests/review/job.test.ts
 Test Files  1 failed (1)
      Tests  11 failed (11)
```

## Iterations

| # | Failed check | Expected | Actual | Root cause | Fix |
|---|--------------|----------|--------|------------|-----|
| 1 | V4 | Exit 0 and `false 0` | Exit 0 and `false 3` in both checks. | Three T-017 suite logs created before T-018 remain directly under `tests/tmp`. | Pending relocation of those logs by their owner. |

## Files Changed

- `src/review/job.ts` implements the review job, groups and progress, memory lookup and storage, and result assembly.
- `tests/review/job.test.ts` adds the 11 tests with injected reviewers and temporary verdict memory files.
- `docs/reports/T-018-report.md` records the implementation and verification evidence.

## Blocker

V4 requires `tests/tmp` to be empty. The directory contains exactly the following three files, all created before the T-018 runs.

- `tests/tmp/t017-review-suite.txt`
- `tests/tmp/t017-review2-suite.txt`
- `tests/tmp/t017-suite.txt`

I listed the directory and reran the exact V4 command. It again printed `false 3`. The test fixtures `job-*` and `verdict-memory-*` were cleaned, and `data/` was absent. The three logs belong to earlier work and are outside this task's Files section. Claude needs to relocate those logs outside `tests/tmp` before the final verification run.

## Notes

None.
