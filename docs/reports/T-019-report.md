# T-019 Report

- **Task:** docs/tasks/T-019-review-handlers.md
- **Status:** DONE
- **Revision:** 1

## Result

`createReviewHandlers` validates uploads, starts at most one review at a time and serves the state and results of the last review.

## Preconditions

| # | Result | Evidence |
|---|--------|----------|
| P1 | PASS | Exit 0. The T-018 approval check printed `true`. |
| P2 | PASS | Exit 0. `npm.cmd test` printed `Test Files  11 passed (11)` and `Tests  265 passed (265)`. |
| P3 | PASS | Exit 0. The new-file existence check printed `false false`. |
| P4 | PASS | Exit 0. The export check printed `true true true true true`. |
| P5 | PASS | Exit 0. The loopback port check printed `free`. |

## Acceptance Criteria

| # | Result | Evidence |
|---|--------|----------|
| AC1 | PASS | `tests/server/reviews.test.ts > reviewSetup > selects the simulated AI when REVIEWER_FAKE_AI is 1` passed in V2 and V3. |
| AC2 | PASS | `tests/server/reviews.test.ts > reviewSetup > selects Claude when the key is set and REVIEWER_FAKE_AI is not 1` passed in V2 and V3. |
| AC3 | PASS | `tests/server/reviews.test.ts > reviewSetup > returns null without a key and without the simulated AI` passed in V2 and V3. |
| AC4 | PASS | `tests/server/reviews.test.ts > review handlers > reports no review before the first upload` passed in V2 and V3. |
| AC5 | PASS | V2 and V3 passed all five `review handlers > rejects a request whose Origin is <label>` cases. |
| AC6 | PASS | `tests/server/reviews.test.ts > review handlers > does not read the body of a request with a foreign Origin` passed in V2 and V3. |
| AC7 | PASS | V2 and V3 passed both `review handlers > accepts the Origin <origin>` cases. |
| AC8 | PASS | `tests/server/reviews.test.ts > review handlers > validates a body of exactly 5242880 bytes` passed in V2 and V3. |
| AC9 | PASS | `tests/server/reviews.test.ts > review handlers > rejects a body of 5242881 bytes with V02` passed in V2 and V3. |
| AC10 | PASS | `tests/server/reviews.test.ts > review handlers > stops reading a body without Content-Length once it exceeds 5242880 bytes` passed in V2 and V3. |
| AC11 | PASS | `tests/server/reviews.test.ts > review handlers > does not read a body whose Content-Length exceeds 5242880 bytes` passed in V2 and V3. |
| AC12 | PASS | `tests/server/reviews.test.ts > review handlers > answers a validation exception with a generic error` passed in V2 and V3. |
| AC13 | PASS | `tests/server/reviews.test.ts > review handlers > returns the first 500 errors and the total number of errors` passed in V2 and V3. |
| AC14 | PASS | `tests/server/reviews.test.ts > review handlers > cuts IDs longer than 100 characters in the errors` passed in V2 and V3. |
| AC15 | PASS | `tests/server/reviews.test.ts > review handlers > validates a file without a key and does not start a review` passed in V2 and V3. |
| AC16 | PASS | `tests/server/reviews.test.ts > review handlers > reads the setup at every upload` passed in V2 and V3. |
| AC17 | PASS | `tests/server/reviews.test.ts > review handlers > starts a review and reports its results` passed in V2 and V3. |
| AC18 | PASS | `tests/server/reviews.test.ts > review handlers > reports the progress of a running review` passed in V2 and V3. |
| AC19 | PASS | `tests/server/reviews.test.ts > review handlers > refuses to start a review while one is running` passed in V2 and V3. |
| AC20 | PASS | `tests/server/reviews.test.ts > review handlers > starts only one review for two simultaneous uploads` passed in V2 and V3. |
| AC21 | PASS | `tests/server/reviews.test.ts > review handlers > marks a review failed when it throws, and starts the next one` passed in V2 and V3. |

## Verification

**V1** ran `npx.cmd tsc --noEmit`. Exit 0 with no output.

**V2** ran `npx.cmd vitest run tests/server/reviews.test.ts`. Exit 0.

```text
 Test Files  1 passed (1)
      Tests  26 passed (26)
```

**V3** ran `npm.cmd test`. Exit 0. The pre-run host CPU sample was 16%.

```text
 Test Files  12 passed (12)
      Tests  291 passed (291)
   Duration  45.76s (tests 76%, import 23%)
```

**V4** ran the data and fixture-directory check after V3. Exit 0.

```powershell
node -e "const f=require('fs');console.log(f.existsSync('data'), f.existsSync('tests/tmp') ? f.readdirSync('tests/tmp').length : 0)"
```

```text
false 0
```

**V5** ran the P5 loopback check after V3. Exit 0.

```powershell
node -e "require('net').connect(3000,'127.0.0.1').on('connect',()=>{console.log('busy');process.exit(1)}).on('error',()=>console.log('free'))"
```

```text
free
```

## Red Run

`npx.cmd vitest run tests/server/reviews.test.ts` exited 1 before the handler module existed. The test setup used a per-test import to record the missing module for each test. The final tests use a static import and retain the same assertions.

```text
 FAIL  tests/server/reviews.test.ts > reviewSetup > selects the simulated AI when REVIEWER_FAKE_AI is 1
 FAIL  tests/server/reviews.test.ts > reviewSetup > selects Claude when the key is set and REVIEWER_FAKE_AI is not 1
 FAIL  tests/server/reviews.test.ts > reviewSetup > returns null without a key and without the simulated AI
 FAIL  tests/server/reviews.test.ts > review handlers > reports no review before the first upload
 FAIL  tests/server/reviews.test.ts > review handlers > rejects a request whose Origin is missing
 FAIL  tests/server/reviews.test.ts > review handlers > rejects a request whose Origin is http://evil.example
 FAIL  tests/server/reviews.test.ts > review handlers > rejects a request whose Origin is http://localhost:3001
 FAIL  tests/server/reviews.test.ts > review handlers > rejects a request whose Origin is https://localhost:3000
 FAIL  tests/server/reviews.test.ts > review handlers > rejects a request whose Origin is null
 FAIL  tests/server/reviews.test.ts > review handlers > does not read the body of a request with a foreign Origin
 FAIL  tests/server/reviews.test.ts > review handlers > accepts the Origin http://localhost:3000
 FAIL  tests/server/reviews.test.ts > review handlers > accepts the Origin http://127.0.0.1:3000
 FAIL  tests/server/reviews.test.ts > review handlers > validates a body of exactly 5242880 bytes
 FAIL  tests/server/reviews.test.ts > review handlers > rejects a body of 5242881 bytes with V02
 FAIL  tests/server/reviews.test.ts > review handlers > stops reading a body without Content-Length once it exceeds 5242880 bytes
 FAIL  tests/server/reviews.test.ts > review handlers > does not read a body whose Content-Length exceeds 5242880 bytes
 FAIL  tests/server/reviews.test.ts > review handlers > answers a validation exception with a generic error
 FAIL  tests/server/reviews.test.ts > review handlers > returns the first 500 errors and the total number of errors
 FAIL  tests/server/reviews.test.ts > review handlers > cuts IDs longer than 100 characters in the errors
 FAIL  tests/server/reviews.test.ts > review handlers > validates a file without a key and does not start a review
 FAIL  tests/server/reviews.test.ts > review handlers > reads the setup at every upload
 FAIL  tests/server/reviews.test.ts > review handlers > starts a review and reports its results
 FAIL  tests/server/reviews.test.ts > review handlers > reports the progress of a running review
 FAIL  tests/server/reviews.test.ts > review handlers > refuses to start a review while one is running
 FAIL  tests/server/reviews.test.ts > review handlers > starts only one review for two simultaneous uploads
 FAIL  tests/server/reviews.test.ts > review handlers > marks a review failed when it throws, and starts the next one
Error: Cannot find module '/src/server/reviews' imported from D:/VSCode/Projects/AI Agents/tests/server/reviews.test.ts
 Test Files  1 failed (1)
      Tests  26 failed (26)
```

## Iterations

| # | Failed check | Expected | Actual | Root cause | Fix |
|---|--------------|----------|--------|------------|-----|
| 1 | V1 | Exit 0 with no output | Exit 1 with `TS2345` on the rejected-origin cases. | The fixture inferred a union that assigned an optional `Origin` property the type `undefined` for the empty headers object. That type conflicts with `Record<string, string>`. | Declared the case table and request helper headers as `Record<string, string>` without changing the fixtures or assertions. |

## Files Changed

- `src/server/reviews.ts` adds the reviewer selection, upload validation and latest-review handlers.
- `tests/server/reviews.test.ts` adds the 26 tests with injected reviewers and temporary verdict memory files.
- `docs/reports/T-019-report.md` records the results and verification evidence.

## Notes

The tests use local Request objects and injected reviewers. They make no calls to the AI service.
