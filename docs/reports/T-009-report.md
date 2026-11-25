# T-009 Report

- **Task:** docs/tasks/T-009-test-time-limits.md (revision 3)
- **Status:** DONE
- **Revision:** 3

## Result

The three tests have the prescribed whole-test deadlines, and the full suite passed all 149 tests three times consecutively.

## Preconditions

T-008 is APPROVED in the task index. The four checks ran before editing the test file. P4 ran after the P3 suite stopped.

| # | Result |
|---|--------|
| P1 | PASS. `git diff --numstat -- tests/template/validate.test.ts` exited 0 with no output. |
| P2 | PASS. `node tests/scripts/t009/limits.cjs` exited 0 and returned exactly the eight Before values. See Red Run. |
| P3 | PASS. `npm.cmd test` exited 0, with `Tests  149 passed (149)` and no failures. This was the fully passing result permitted by revision 3. |
| P4 | PASS. The port probe exited 0 and printed `free`. |

## Acceptance Criteria

| # | Result | Evidence |
|---|--------|----------|
| AC1 | PASS | V2 printed the eight After values in Table A, in order. |
| AC2 | PASS | V3 reported exactly three deletions and three additions on the validation test file. Inspection of the diff confirmed that the only edits were the three timeout literals. |
| AC3 | PASS | V4, V5 and V6 ran consecutively with no overlapping test, build, install or artificial load command. Each run exited 0 with all 149 tests passing. |

## Verification

The checks ran from the repository root in order. In this shell Vitest normally selects its minimal reporter. V4–V6 explicitly selected its standard reporter to capture the requested durations. The flag changes the reported output and runs the same suite. The per-test durations include fixture construction.

### V1

```powershell
npx.cmd tsc --noEmit
```

Exit code: 0. No output.

### V2

```powershell
node tests/scripts/t009/limits.cjs
```

Exit code: 0.

```text
2000 reads a file with a value in row 1048576 within 2000 ms
60000 reports V01 for a row numbered 40000000 within 500 ms
15000 checks 5000 rows sharing a 1000000-character ID within 1000 ms
15000 checks 498 rows sharing a 1000000-character Requirement within 1000 ms
15000 checks 5000 rows sharing a 1000000-character Verification Method within 1000 ms
15000 reports V12 for 5000 rows sharing a 1000000-space ID within 1000 ms
120000 checks 2500 rows sharing a two-run rich-text Requirement within 500 ms
120000 checks 2500 rows sharing a hyperlinked two-run rich-text Verification Method within 500 ms
```

### V3

```powershell
git diff --numstat -- tests/template/validate.test.ts
```

Exit code: 0.

```text
3	3	tests/template/validate.test.ts
```

### V4

```powershell
npm.cmd test -- --reporter=default
```

Exit code: 0.

```text
     ✓ checks 2500 rows sharing a two-run rich-text Requirement within 500 ms 8939ms
     ✓ checks 2500 rows sharing a hyperlinked two-run rich-text Verification Method within 500 ms 7915ms
 Test Files  5 passed (5)
      Tests  149 passed (149)
   Start at  22:20:45
   Duration  27.94s (tests 92%, import 7%, transform 1%)
```

### V5

```powershell
npm.cmd test -- --reporter=default
```

Exit code: 0.

```text
     ✓ checks 2500 rows sharing a two-run rich-text Requirement within 500 ms 10421ms
     ✓ checks 2500 rows sharing a hyperlinked two-run rich-text Verification Method within 500 ms 6963ms
 Test Files  5 passed (5)
      Tests  149 passed (149)
   Start at  22:21:16
   Duration  31.22s (tests 92%, import 8%)
```

### V6

```powershell
npm.cmd test -- --reporter=default
```

Exit code: 0.

```text
     ✓ checks 2500 rows sharing a two-run rich-text Requirement within 500 ms 8407ms
     ✓ checks 2500 rows sharing a hyperlinked two-run rich-text Verification Method within 500 ms 5864ms
 Test Files  5 passed (5)
      Tests  149 passed (149)
   Start at  22:21:49
   Duration  29.38s (tests 92%, import 8%)
```

### V7

```powershell
node -e "require('net').connect(3000,'127.0.0.1').on('connect',()=>{console.log('busy');process.exit(1)}).on('error',()=>console.log('free'))"
```

Exit code: 0.

```text
free
```

## Red Run

P1 showed no diff, confirming the Before state for AC2. P2 exited 0 and printed the Before limits, which differ from the AC1 target in the three specified cases.

```text
2000 reads a file with a value in row 1048576 within 2000 ms
15000 reports V01 for a row numbered 40000000 within 500 ms
15000 checks 5000 rows sharing a 1000000-character ID within 1000 ms
15000 checks 498 rows sharing a 1000000-character Requirement within 1000 ms
15000 checks 5000 rows sharing a 1000000-character Verification Method within 1000 ms
15000 reports V12 for 5000 rows sharing a 1000000-space ID within 1000 ms
15000 checks 2500 rows sharing a two-run rich-text Requirement within 500 ms
15000 checks 2500 rows sharing a hyperlinked two-run rich-text Verification Method within 500 ms
```

The timing-dependent baseline suite passed all 149 tests. Revision 3 uses AC1 as the red evidence and does not require a baseline timeout.

## Iterations

None. The first verification sequence passed.

## Files Changed

- `tests/template/validate.test.ts` changes the whole-test limit for AC21 to 60000 ms and for AC27 and AC28 to 120000 ms.
- `docs/reports/T-009-report.md` records the revision 3 baseline and verification evidence.

## Notes

Git emitted an LF-to-CRLF working-copy warning during V3. The test suite emitted the existing Node DEP0190 diagnostic from the startup harness.
