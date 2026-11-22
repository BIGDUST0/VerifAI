# T-005 Report

- **Task:** docs/tasks/T-005-validate-uploaded-file.md (revision 3)
- **Status:** DONE
- **Revision:** 3

## Result

The validator reads sparse sheets without allocating missing rows and converts hyperlinked rich-text cells to strings before validation.

## Preconditions

The original task preconditions below were recorded in report revision 2 before creating the validator. This revision follows the After a Review procedure in AGENTS.md and uses the revision 2 validator as the baseline for AC14–AC16.

| # | Result |
|---|--------|
| P1 | PASS: `npm.cmd test` exited 0; `Tests  13 passed (13)`. |
| P2 | PASS: prescribed new-file existence check exited 0; `false`. |
| P3 | PASS: prescribed definition-module check exited 0; `true`. |
| P4 | PASS: prescribed loopback port check exited 0; `free`. |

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
| AC13 | PASS | All 13 pre-existing tests passed unchanged in V4 as part of the 57-test suite. |
| AC14 | PASS | `reads a file with a value in row 1048576 within 2000 ms` passed in V2–V4, returning exactly two entries with Excel row numbers 2 and 1048576. |
| AC15 | PASS | `reads a hyperlinked rich-text ID as text` passed in V2–V4, returning the exact requirement object with ID `REQ-1`. |
| AC16 | PASS | All five named Table C cases passed in V2–V4, covering a string, a number, undefined, null, and rich text. |

## Verification

All commands ran from the repository root after the revision 3 code and test changes. V7 ran after V4 completed.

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
      Tests  44 passed (44)
   Start at  23:25:51
   Duration  2.55s (import 61%, tests 35%, transform 3%, worker 1%)
```

### V3

```powershell
npx.cmd vitest run tests/template
```

Exit code: 0.

```text
RUN  v5.1.1 D:/VSCode/Projects/AI Agents


 Test Files  2 passed (2)
      Tests  47 passed (47)
   Start at  22:06:23
   Duration  9.35s (import 89%, tests 10%, transform 1%)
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

(node:14124) [DEP0190] DeprecationWarning: Passing args to a child process with shell option true can lead to security vulnerabilities, as the arguments are not escaped, only concatenated.
(Use `node --trace-deprecation ...` to show where the warning was created)

 Test Files  3 passed (3)
      Tests  57 passed (57)
   Start at  22:06:27
   Duration  23.96s (tests 73%, import 27%)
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

Command: `npx.cmd vitest run tests/template/validate.test.ts`. Exit code: 1.

The seven regression cases ran against the revision 2 validator before production changes. AC14 exceeded 2000 ms, AC15 threw when it called `.trim()` on a rich-text object, and the five AC16 cases failed because the helper was absent. The 37 existing validator tests passed. The original revision 2 red run had 37 missing-module failures and 13 existing tests passing.

```text
RUN  v5.1.1 D:/VSCode/Projects/AI Agents

 ❯ tests/template/validate.test.ts (44 tests | 7 failed) 4062ms
   ❯ validateUpload (44)
     × reads a file with a value in row 1048576 within 2000 ms 3350ms
     × reads a hyperlinked rich-text ID as text 48ms
     × cellText returns a string as it is 1ms
     × cellText returns a number as text 1ms
     × cellText returns an empty string for un… 0ms
     × cellText returns an empty string for nu… 0ms
     × cellText joins rich text 0ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 7 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/template/validate.test.ts > validateUpload > reads a file with a value in row 1048576 within 2000 ms
TestTimeoutError: Test timed out in 2000ms.
If this is a long-running test, pass a timeout value as the last argument or configure it globally with "testTimeout".
 ❯ tests/template/validate.test.ts:203:3
    201|   });
    202|
    203|   it("reads a file with a value in row 1048576 within 2000 ms", async …
       |   ^
    204|     const { workbook, requirements } = standardFile();
    205|     setRow(requirements, 2, ["REQ-1", "The system shall start.", "T"]);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/3]⎯

 FAIL  tests/template/validate.test.ts > validateUpload > reads a hyperlinked rich-text ID as text
TypeError: sheet.getCell(...).text.trim is not a function
 ❯ validateUpload src/template/validate.ts:73:43
     71|   let requirementCount = 0;
     72|   for (let row = 2; row <= sheet.rowCount; row++) {
     73|     const id = sheet.getCell(row, 1).text.trim();
       |                                           ^
     74|     const text = sheet.getCell(row, 2).text.trim();
     75|     const methodText = sheet.getCell(row, 3).text.trim();
 ❯ tests/template/validate.test.ts:223:12

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/3]⎯

 FAIL  tests/template/validate.test.ts > validateUpload > cellText returns a string as it is
 FAIL  tests/template/validate.test.ts > validateUpload > cellText returns a number as text
 FAIL  tests/template/validate.test.ts > validateUpload > cellText returns an empty string for un…
 FAIL  tests/template/validate.test.ts > validateUpload > cellText returns an empty string for nu…
 FAIL  tests/template/validate.test.ts > validateUpload > cellText joins rich text
TypeError: cellText is not a function
 ❯ tests/template/validate.test.ts:236:12
    234|     { name: "cellText joins rich text", cell: { text: { richText: [{ t…
    235|   ])("$name", ({ cell, expected }) => {
    236|     expect(cellText(cell)).toEqual(expected);
       |            ^
    237|   });
    238| });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/3]⎯


 Test Files  1 failed (1)
      Tests  7 failed | 37 passed (44)
   Start at  23:25:04
   Duration  6.18s (tests 72%, import 26%, transform 2%)
```

## Iterations

None. The first full verification run after both review fixes passed.

## Review Fixes

- **Issue 1:** Use `findRow` and skip missing rows before reading cells, so the sparse-sheet scan avoids creating rows for the gaps.
- **Issue 2:** Export `cellText` and use it for requirement headers and data cells, so ExcelJS hyperlink values are converted to strings before comparison or trimming.

## Files Changed

- `src/template/validate.ts`: updated row access and text extraction.
- `tests/template/validate.test.ts`: added the seven regression cases for AC14–AC16.
- `docs/reports/T-005-report.md`: recorded the review fixes, regression results, and revision 3 verification.

## Notes

The suite emitted the existing Node DEP0190 warning from the startup harness.

