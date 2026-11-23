# T-005 Report

- **Task:** docs/tasks/T-005-validate-uploaded-file.md (revision 7)
- **Status:** DONE
- **Revision:** 7

## Result

The validator counts the untrimmed text of columns A–C below the header and returns only V12 as soon as the total exceeds 10,000,000 UTF-16 code units.

## Preconditions

Both preconditions required by revision 7 ran before any edits.

| # | Result |
|---|--------|
| P4 | PASS. Exit 0, output `free`. |
| P5 | PASS. Exit 0, output `1`. |

```powershell
node -e "require('net').connect(3000,'127.0.0.1').on('connect',()=>{console.log('busy');process.exit(1)}).on('error',()=>console.log('free'))"
node -e "console.log(require('exceljs').ValueType.Merge)"
```

## Acceptance Criteria

Every new test is in `tests/template/validate.test.ts`, under `describe("validateUpload", ...)`. Fixtures are real ExcelJS workbooks, and expectations are literal values independent of the production template definition.

| # | Result | Evidence |
|---|--------|----------|
| AC1 | PASS | `returns the requirements of a valid file and ignores empty rows` passed in V2–V4; exact requirements, row numbers, trimmed values, and method arrays. |
| AC2 | PASS | `reports V01 for a file that is not an xlsx` passed in V2–V4. |
| AC3 | PASS | `reports V02 for a file over 5242880 bytes` passed in V2–V4. |
| AC4 | PASS | `does not report V02 for a file of exactly 5242880 bytes` passed in V2–V4, returning V01. |
| AC5 | PASS | `reports V03 and V05 for a workbook without Requirements and _meta sheets` passed in V2–V4 with the exact ordered error objects. |
| AC6 | PASS | `reports V04 for each wrong header and skips the rows` passed in V2–V4; no V06 is returned. |
| AC7 | PASS | Both `reports V05 when _meta B1 is 2` and `reports V05 when _meta B1 is the text 1` passed in V2–V4. |
| AC8 | PASS | `reports every row violation in row order` passed in V2–V4 with all six exact error objects and duplicate details. |
| AC9 | PASS | All five named Table A cases passed in V2–V4; duplicate expectations include literal IDs and first-row details, and distinct pairs return two requirements. |
| AC10 | PASS | All 21 named Table B cases passed in V2–V4, including aliases, whitespace, first-occurrence deduplication, an unassigned cell, and all rejected forms. |
| AC11 | PASS | `reports V11 for 501 requirements` passed in V2–V4. |
| AC12 | PASS | `accepts 500 requirements with an ignored empty row` passed in V2–V4; 500 entries, last Excel row 503. |
| AC13 | PASS | All 13 pre-existing tests passed unchanged in V4 as part of the 72-test suite. |
| AC14 | PASS | `reads a file with a value in row 1048576 within 2000 ms` passed in V2–V4, returning exactly two entries with Excel row numbers 2 and 1048576. |
| AC15 | PASS | `reads a hyperlinked rich-text ID as text` passed in V2–V4, returning the exact requirement object with ID `REQ-1`. |
| AC16 | PASS | All five named Table C cases passed in V2–V4, covering a string, a number, undefined, null, and rich text. |
| AC17 | PASS | `ignores an empty merged row` passed in V2–V4 and returned only the requirements on rows 2 and 4. |
| AC18 | PASS | `reports V08 for an empty merged Requirement` passed in V2–V4 and returned only the specified V08 error. |
| AC19 | PASS | `reads a merged ID below its top-left cell as empty` passed in V2–V4 and returned V06 for row 3. |
| AC20 | PASS | `reports V01 for a row numbered 1048577` passed in V2–V4 and returned only V01. |
| AC21 | PASS | `reports V01 for a row numbered 40000000 within 500 ms` passed in V2–V4. The measured validation call returned only V01 in less than 500 ms. |
| AC22 | PASS | `reads cells without creating them` passed in V2–V4. The result contained exactly rows 2 and 4, and the spy recorded zero calls to `Row.getCell`. |
| AC23 | PASS | V2–V4 returned only V12 for repeated long IDs in under 1000 ms. |
| AC24 | PASS | V2–V4 returned only V12 for repeated long requirements in under 1000 ms. |
| AC25 | PASS | V2–V4 returned only V12 for repeated long verification methods in under 1000 ms. |
| AC26 | PASS | V2–V4 returned only V12 for repeated whitespace-only IDs in under 1000 ms. |
| AC27 | PASS | V2–V4 returned only V12 for repeated rich-text requirements in under 500 ms. |
| AC28 | PASS | V2–V4 returned only V12 for repeated hyperlinked rich-text methods in under 500 ms. |
| AC29 | PASS | V2–V4 returned the expected V08 on row 3 at exactly 10,000,000 characters. |
| AC30 | PASS | V2–V4 returned only V12 at 10,000,001 characters. |
| AC31 | PASS | V2–V4 returned only V12 and discarded the earlier V06. |

## Verification

All commands ran from the repository root after the final changes. V7 ran after V4 completed.

### V1

```powershell
npx.cmd tsc --noEmit
```

Exit code: 0. No output.

### V2

```powershell
npx.cmd vitest run tests/template/validate.test.ts
```

Exit code: 0.

```text
RUN  v5.1.1 D:/VSCode/Projects/AI Agents


 Test Files  1 passed (1)
      Tests  59 passed (59)
   Start at  23:53:05
   Duration  19.86s (tests 93%, import 7%)
```

### V3

```powershell
npx.cmd vitest run tests/template
```

Exit code: 0.

```text
RUN  v5.1.1 D:/VSCode/Projects/AI Agents


 Test Files  2 passed (2)
      Tests  62 passed (62)
   Start at  23:53:31
   Duration  21.73s (tests 87%, import 12%)
```

### V4

```powershell
npm.cmd test
```

Exit code: 0.

```text
> requirements-reviewer@0.1.0 test
> vitest run


 RUN  v5.1.1 D:/VSCode/Projects/AI Agents

(node:15684) [DEP0190] DeprecationWarning: Passing args to a child process with shell option true can lead to security vulnerabilities, as the arguments are not escaped, only concatenated.
(Use `node --trace-deprecation ...` to show where the warning was created)

 Test Files  3 passed (3)
      Tests  72 passed (72)
   Start at  23:53:59
   Duration  32.04s (tests 91%, import 8%)
```

### V5

```powershell
node -e "const f=require('fs'),p=require('path');const w=d=>f.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?w(p.join(d,e.name)):[p.join(d,e.name).split(p.sep).join('/')]);for(const s of ['Verification Method','template_version','_meta','requirements-template'])console.log(s+': '+w('src').filter(x=>f.readFileSync(x,'utf8').includes(s)).join(','))"
```

Exit code: 0.

```text
Verification Method: src/template/definition.ts
template_version: src/template/definition.ts
_meta: src/template/definition.ts
requirements-template: src/template/definition.ts
```

### V6

```powershell
node -e "const s=require('fs').readFileSync('src/template/validate.ts','utf8');const q=[String.fromCharCode(34),String.fromCharCode(39)];console.log(['Requirements','ID','Requirement'].flatMap(w=>q.map(c=>c+w+c)).filter(x=>s.includes(x)).length)"
```

Exit code: 0.

```text
0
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

The command below exited 1 against the revision 6 implementation. The diff options limit how much of the large old error results Vitest prints. All 50 test cases for AC1–AC22 and the exact-limit case AC29 passed. AC23–AC28, AC30 and AC31 failed on the expected V12 result.

```powershell
npx.cmd vitest run tests/template/validate.test.ts --diff.maxDepth=2 --diff.truncateThreshold=10
```

```text
RUN  v5.1.1 D:/VSCode/Projects/AI Agents

 ❯ tests/template/validate.test.ts (59 tests | 8 failed) 18565ms
   ❯ validateUpload (59)
     × checks 5000 rows sharing a 1000000-character ID within 1000 ms 460ms
     × checks 498 rows sharing a 1000000-character Requirement within 1000 ms 114ms
     × checks 5000 rows sharing a 1000000-character Verification Method within 1000 ms 394ms
     × reports V12 for 5000 rows sharing a 1000000-space ID within 1000 ms 176ms
     × checks 2500 rows sharing a two-run rich-text Requirement within 500 ms 5719ms
     × checks 2500 rows sharing a hyperlinked two-run rich-text Verification Method within 500 ms 5765ms
     × reports V12 for 10000001 characters 520ms
     × reports only V12 when earlier rows have errors 445ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 8 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/template/validate.test.ts > validateUpload > checks 5000 rows sharing a 1000000-character ID within 1000 ms
AssertionError: expected { ok: false, …(1) } to deeply equal { ok: false, …(1) }

- Expected
+ Received

  {
    "errors": [
      [Object],
-   ],
-   "ok": false,
- }
+     [Object],
+     [Object],
+     [Object],
+     [Object],
+     [Object],
+     [Object],
+     [Object],
... Diff result is truncated

 ❯ tests/template/validate.test.ts:327:20
    325|     const result = await validateUpload(bytes);
    326|     const elapsed = performance.now() - start;
    327|     expect(result).toEqual({ ok: false, errors: [{ code: "V12" }] });
       |                    ^
    328|     expect(elapsed).toBeLessThan(1000);
    329|   }, 15000);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/8]⎯

 FAIL  tests/template/validate.test.ts > validateUpload > checks 498 rows sharing a 1000000-character Requirement within 1000 ms
AssertionError: expected { ok: false, …(1) } to deeply equal { ok: false, …(1) }

- Expected
+ Received

  {
    "errors": [
      [Object],
-   ],
-   "ok": false,
- }
+     [Object],
+     [Object],
+     [Object],
+     [Object],
+     [Object],
+     [Object],
+     [Object],
... Diff result is truncated

 ❯ tests/template/validate.test.ts:341:20
    339|     const result = await validateUpload(bytes);
    340|     const elapsed = performance.now() - start;
    341|     expect(result).toEqual({ ok: false, errors: [{ code: "V12" }] });
       |                    ^
    342|     expect(elapsed).toBeLessThan(1000);
    343|   }, 15000);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/8]⎯

 FAIL  tests/template/validate.test.ts > validateUpload > checks 5000 rows sharing a 1000000-character Verification Method within 1000 ms
AssertionError: expected { ok: false, …(1) } to deeply equal { ok: false, …(1) }

- Expected
+ Received

  {
    "errors": [
      [Object],
-   ],
-   "ok": false,
- }
+     [Object],
+     [Object],
+     [Object],
+     [Object],
+     [Object],
+     [Object],
+     [Object],
... Diff result is truncated

 ❯ tests/template/validate.test.ts:355:20
    353|     const result = await validateUpload(bytes);
    354|     const elapsed = performance.now() - start;
    355|     expect(result).toEqual({ ok: false, errors: [{ code: "V12" }] });
       |                    ^
    356|     expect(elapsed).toBeLessThan(1000);
    357|   }, 15000);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/8]⎯

 FAIL  tests/template/validate.test.ts > validateUpload > reports V12 for 5000 rows sharing a 1000000-space ID within 1000 ms
AssertionError: expected { Object (ok, requirements) } to deeply equal { ok: false, …(1) }

- Expected
+ Received

  {
-   "errors": [
+   "ok": true,
+   "requirements": [
      [Object],
    ],
-   "ok": false,
  }

 ❯ tests/template/validate.test.ts:368:20
    366|     const result = await validateUpload(bytes);
    367|     const elapsed = performance.now() - start;
    368|     expect(result).toEqual({ ok: false, errors: [{ code: "V12" }] });
       |                    ^
    369|     expect(elapsed).toBeLessThan(1000);
    370|   }, 15000);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/8]⎯

 FAIL  tests/template/validate.test.ts > validateUpload > checks 2500 rows sharing a two-run rich-text Requirement within 500 ms
AssertionError: expected { ok: false, …(1) } to deeply equal { ok: false, …(1) }

- Expected
+ Received

  {
    "errors": [
      [Object],
-   ],
-   "ok": false,
- }
+     [Object],
+     [Object],
+     [Object],
+     [Object],
+     [Object],
+     [Object],
+     [Object],
... Diff result is truncated

 ❯ tests/template/validate.test.ts:385:20
    383|     const result = await validateUpload(bytes);
    384|     const elapsed = performance.now() - start;
    385|     expect(result).toEqual({ ok: false, errors: [{ code: "V12" }] });
       |                    ^
    386|     expect(elapsed).toBeLessThan(500);
    387|   }, 15000);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/8]⎯

 FAIL  tests/template/validate.test.ts > validateUpload > checks 2500 rows sharing a hyperlinked two-run rich-text Verification Method within 500 ms
AssertionError: expected { ok: false, …(1) } to deeply equal { ok: false, …(1) }

- Expected
+ Received

  {
    "errors": [
      [Object],
-   ],
-   "ok": false,
- }
+     [Object],
+     [Object],
+     [Object],
+     [Object],
+     [Object],
+     [Object],
+     [Object],
... Diff result is truncated

 ❯ tests/template/validate.test.ts:402:20
    400|     const result = await validateUpload(bytes);
    401|     const elapsed = performance.now() - start;
    402|     expect(result).toEqual({ ok: false, errors: [{ code: "V12" }] });
       |                    ^
    403|     expect(elapsed).toBeLessThan(500);
    404|   }, 15000);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[6/8]⎯

 FAIL  tests/template/validate.test.ts > validateUpload > reports V12 for 10000001 characters
AssertionError: expected { ok: false, errors: [ { …(3) } ] } to deeply equal { ok: false, …(1) }

Compared values have no visual difference.

 ❯ tests/template/validate.test.ts:419:69
    417|     setRow(requirements, 2, ["REQ-1", "The system shall start.", "T"]);
    418|     requirements.getCell("A3").value = "x".repeat(9999972);
    419|     expect(await validateUpload(await workbook.xlsx.writeBuffer())).to…
       |                                                                     ^
    420|       ok: false, errors: [{ code: "V12" }],
    421|     });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[7/8]⎯

 FAIL  tests/template/validate.test.ts > validateUpload > reports only V12 when earlier rows have errors
AssertionError: expected { ok: false, …(1) } to deeply equal { ok: false, …(1) }

- Expected
+ Received

  {
    "errors": [
      [Object],
+     [Object],
    ],
    "ok": false,
  }

 ❯ tests/template/validate.test.ts:428:69
    426|     setRow(requirements, 2, ["", "The system shall start.", "T"]);
    427|     requirements.getCell("A3").value = "x".repeat(10000000);
    428|     expect(await validateUpload(await workbook.xlsx.writeBuffer())).to…
       |                                                                     ^
    429|       ok: false, errors: [{ code: "V12" }],
    430|     });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[8/8]⎯


 Test Files  1 failed (1)
      Tests  8 failed | 51 passed (59)
   Start at  23:52:16
   Duration  20.47s (tests 92%, import 7%)
```

## Iterations

None. The first full verification run after the review fix passed.

## Review Fixes

- **Round 5, issue 1.** Count the raw string length of each data cell in A, B and C in reading order. Return only V12 immediately when the total exceeds the limit, before reading the next cell or calculating values for the current row. AC23–AC31 cover the timing, boundary and error precedence.

## Files Changed

- `src/template/validate.ts` adds V12 to the error codes and checks the running text total after each cell.
- `tests/template/validate.test.ts` updates AC23–AC28 for V12 and adds the three boundary and precedence cases.
- `docs/reports/T-005-report.md` records revision 7 and its verification evidence.

## Notes

The full suite emitted the existing Node DEP0190 warning from the startup harness.

