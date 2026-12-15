# T-027 Report

- **Task:** docs/tasks/T-027-fastest-of-three.md
- **Status:** DONE
- **Revision:** 1

## Result

Each of the eight timed validation tests checks the expected result on three calls and applies its existing time limit to the fastest call.

## Preconditions

| # | Result | Evidence |
|---|--------|----------|
| P1 | PASS | Exit 0, no output from the file diff command. |
| P2 | PASS | Exit 0, all six lines matched Table A Before. |
| P3 | PASS | Exit 0, all nine lines matched Table B. |
| P4 | PASS | Exit 0, 17 test files and all 342 tests passed on the first run. |
| P5 | PASS | Exit 0, `free`. |

## Acceptance Criteria

| # | Result | Evidence |
|---|--------|----------|
| AC1 | PASS | V2 printed all six lines of Table A After in order. |
| AC2 | PASS | V3 printed all nine lines of Table B in order. |
| AC3 | PASS | V4 printed exactly `28\t33\ttests/template/validate.test.ts`, with tab separators. |
| AC4 | PASS | V5 passed all 66 validator tests. |

## Verification

### V1

```powershell
npx.cmd tsc --noEmit
```

Exit code 0. No output.

### V2

```powershell
node tests/scripts/t027/check-timing.cjs
```

Exit code 0.

```text
2 performance.now()
8 await fastestOfThree(bytes);
1 expect(results).toEqual(Array(3).fill({ ok: false, errors: [{ code: "V01" }] }));
7 expect(results).toEqual(Array(3).fill({ ok: false, errors: [{ code: "V12" }] }));
3 expect(elapsed).toBeLessThan(500);
5 expect(elapsed).toBeLessThan(1000);
```

### V3

```powershell
node tests/scripts/t009/limits.cjs
```

Exit code 0.

```text
2000 reads a file with a value in row 1048576 within 2000 ms
60000 reports V01 for a row numbered 40000000 within 500 ms
15000 checks 5000 rows sharing a 1000000-character ID within 1000 ms
15000 checks 498 rows sharing a 1000000-character Requirement within 1000 ms
15000 checks 5000 rows sharing a 1000000-character Verification Method within 1000 ms
15000 reports V12 for 5000 rows sharing a 1000000-space ID within 1000 ms
120000 checks 2500 rows sharing a two-run rich-text Requirement within 500 ms
120000 checks 2500 rows sharing a hyperlinked two-run rich-text Verification Method within 500 ms
15000 checks 5000 rows sharing a 1000000-character Traceability within 1000 ms
```

### V4

```powershell
git diff --numstat -- tests/template/validate.test.ts
```

Exit code 0.

```text
28	33	tests/template/validate.test.ts
```

### V5

```powershell
npx.cmd vitest run tests/template/validate.test.ts
```

Exit code 0.

```text
 Test Files  1 passed (1)
      Tests  66 passed (66)
```

### V6

```powershell
npm.cmd test
```

Exit code 0.

```text
 Test Files  17 passed (17)
      Tests  342 passed (342)
```

### V7

```powershell
node -e "require('net').connect(3000,'127.0.0.1').on('connect',()=>{console.log('busy');process.exit(1)}).on('error',()=>console.log('free'))"
```

Exit code 0.

```text
free
```

## Red Run

Before the edits, P2 exited 0 and printed Table A Before, which fails AC1's expected After output. P1 exited 0 with no output, which fails AC3's expected diff. P3 already matched Table B for AC2. The task does not require the timing tests to fail at baseline.

```text
16 performance.now()
0 await fastestOfThree(bytes);
0 expect(results).toEqual(Array(3).fill({ ok: false, errors: [{ code: "V01" }] }));
0 expect(results).toEqual(Array(3).fill({ ok: false, errors: [{ code: "V12" }] }));
3 expect(elapsed).toBeLessThan(500);
5 expect(elapsed).toBeLessThan(1000);
```

## Iterations

None.

## Files Changed

- `tests/template/validate.test.ts` adds `fastestOfThree` and uses it in the eight timed tests.
- `docs/reports/T-027-report.md` records the execution evidence.

## Notes

The diff matched the specified import, helper and eight assertion blocks. The tests kept their fixtures, timing thresholds and Vitest timeouts. The startup tests emitted the existing Node.js DEP0190 warning. Git emitted a line-ending warning on stderr in V4.
