# T-013 Report

- **Task:** docs/tasks/T-013-traceability-column.md
- **Status:** DONE
- **Revision:** 1

## Result

The version 1 template contains the `Traceability` header in D1, and upload validation uses column D for V12 and empty-row detection and excludes its value from the returned requirements.

## Preconditions

| # | Result | Evidence |
|---|--------|----------|
| P1 | PASS | Exit 0. The T-012 approval check printed `true`. |
| P2 | PASS | Exit 0. `npm.cmd test` reported `Test Files  8 passed (8)` and `Tests  214 passed (214)`. N = 214. |
| P3 | PASS | Exit 0. `npx.cmd vitest run tests/template` reported `Test Files  2 passed (2)` and `Tests  62 passed (62)`. |
| P4 | PASS | Exit 0. The definition check printed `3 false`. |
| P5 | PASS | Exit 0. The loopback port check printed `free`. |

## Acceptance Criteria

| # | Result | Evidence |
|---|--------|----------|
| AC1 | PASS | `tests/template/generate.test.ts > generateTemplate > writes only the headers in row 1 of Requirements` passed in V2, V3. |
| AC2 | PASS | `tests/server/startup.test.ts > startup > template download > serves the template at /template` passed in V3. |
| AC3 | PASS | `tests/template/validate.test.ts > validateUpload > leaves the Traceability column out of the returned requirements` passed in V2, V3. |
| AC4 | PASS | `tests/template/validate.test.ts > validateUpload > reports V04 for a missing Traceability header` passed in V2, V3. |
| AC5 | PASS | `tests/template/validate.test.ts > validateUpload > reports V06 and V08 for a row with only Traceability` passed in V2, V3. |
| AC6 | PASS | `tests/template/validate.test.ts > validateUpload > ignores a row whose Traceability holds only spaces` passed in V2, V3. |
| AC7 | PASS | `tests/template/validate.test.ts > validateUpload > does not report V12 for exactly 10000000 characters with column D` passed in V2, V3. |
| AC8 | PASS | `tests/template/validate.test.ts > validateUpload > reports V12 for 10000001 characters with column D` passed in V2, V3. |
| AC9 | PASS | `tests/template/validate.test.ts > validateUpload > checks 5000 rows sharing a 1000000-character Traceability within 1000 ms` passed in V2, V3. |

## Verification

**V1** ran `npx.cmd tsc --noEmit`. Exit 0 with no output.

**V2** ran `npx.cmd vitest run tests/template`. Exit 0.

```text
 Test Files  2 passed (2)
      Tests  69 passed (69)
```

**V3** ran `npm.cmd test`. Exit 0.

```text
 Test Files  8 passed (8)
      Tests  221 passed (221)
   Duration  37.31s (tests 87%, import 13%)
```

**V4** ran the template definition check. Exit 0.

```powershell
node -e "const s=require('fs').readFileSync('src/template/definition.ts','utf8');console.log(/TEMPLATE_VERSION = 1;/.test(s), /header: .Traceability., required: false/.test(s))"
```

```text
true true
```

**V5** ran the P5 loopback check. Exit 0.

```powershell
node -e "require('net').connect(3000,'127.0.0.1').on('connect',()=>{console.log('busy');process.exit(1)}).on('error',()=>console.log('free'))"
```

```text
free
```

## Red Run

`npm.cmd test -- --reporter=verbose` exited 1 before the production change. The output for AC1–AC9 matched the Before column.

```text
 × tests/template/generate.test.ts > generateTemplate > writes only the headers in row 1 of Requirements 121ms
 × tests/server/startup.test.ts > startup > template download > serves the template at /template 558ms
 ✓ tests/template/validate.test.ts > validateUpload > leaves the Traceability column out of the returned requirements 76ms
 × tests/template/validate.test.ts > validateUpload > reports V04 for a missing Traceability header 131ms
 × tests/template/validate.test.ts > validateUpload > reports V06 and V08 for a row with only Traceability 53ms
 ✓ tests/template/validate.test.ts > validateUpload > ignores a row whose Traceability holds only spaces 47ms
 × tests/template/validate.test.ts > validateUpload > does not report V12 for exactly 10000000 characters with column D 698ms
 × tests/template/validate.test.ts > validateUpload > reports V12 for 10000001 characters with column D 1122ms
 × tests/template/validate.test.ts > validateUpload > checks 5000 rows sharing a 1000000-character Traceability within 1000 ms 852ms

 Test Files  3 failed | 5 passed (8)
      Tests  8 failed | 213 passed (221)
```

AC1 and AC2 saw `null` in D1. AC4, AC5, AC7 and AC8 received successful validation because column D was ignored. AC9 received `V11` where `V12` was expected.

The eighth failure was an existing test whose V12 result was correct and whose validation time exceeded 1000 ms in the full red run.

```text
 FAIL  tests/template/validate.test.ts > validateUpload > checks 5000 rows sharing a 1000000-character ID within 1000 ms
AssertionError: expected 1094.3271999999997 to be less than 1000
```

The isolated repeat, `npx.cmd vitest run tests/template --reporter=verbose`, exited 1 with the six expected failures in the template tests. The existing ID timing test passed with the same tests and production code.

```text
 ✓ tests/template/validate.test.ts > validateUpload > checks 5000 rows sharing a 1000000-character ID within 1000 ms 518ms

 Test Files  2 failed (2)
      Tests  6 failed | 63 passed (69)
```

## Iterations

| # | Failed check | Expected | Actual | Root cause | Fix |
|---|--------------|----------|--------|------------|-----|
| 1 | V3, initial full suite | Exit 0 with 221 passed | Exit 1 with 3 failed and 218 passed. Existing V12 timing tests measured 1316.29 ms and 1091.59 ms against 1000 ms, and 703.75 ms against 500 ms. | The measured validation times exceeded their limits during a period of high host CPU load. The suite took 124.29 s, the V12 result assertions succeeded, and all three tests had passed in isolated V2. A processor sample after the run reported 100% load. | Waited for the host load sample to fall to 10%, then reran verification with the same code, tests and thresholds. |

## Files Changed

- `src/template/definition.ts` adds the optional `Traceability` column to the shared version 1 definition.
- `src/template/validate.ts` reads column D with the shared cell reader, adds its raw length to V12 and checks it for empty rows.
- `tests/template/generate.test.ts` checks D1 and the four-column count.
- `tests/template/validate.test.ts` adds D1 to the shared fixture and adds seven validation tests for column D.
- `tests/server/startup.test.ts` checks D1 in the workbook downloaded from `/template`.
- `docs/reports/T-013-report.md` records the implementation and verification results.

## Notes

None.
