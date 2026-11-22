# T-005 Review

- **Task:** docs/tasks/T-005-validate-uploaded-file.md
- **Report:** docs/reports/T-005-report.md (revision 2)
- **Verdict:** CHANGES REQUIRED

## Verification

Run by Claude on 2026-11-19, Git Bash.

| # | Command | Exit | Output | Result |
|---|---------|------|--------|--------|
| V1 | `npx.cmd tsc --noEmit` | 0 | no output | PASS |
| V2 | `npx.cmd vitest run tests/template/validate.test.ts` | 0 | `Tests  37 passed (37)` | PASS |
| V3 | `npx.cmd vitest run tests/template` | 0 | `Tests  40 passed (40)` | PASS |
| V4 | `npm.cmd test` | 0 | `Tests  50 passed (50)` | PASS |
| V5 | single-definition check | 0 | four lines, each ending in `src/template/definition.ts` | PASS |
| V6 | literal check on `src/template/validate.ts` | 0 | `0` | PASS |
| V7 | port probe on `127.0.0.1:3000` | 0 | `free` | PASS |

Additional checks by Claude:

- Scope: the only files modified after the task revision are `src/template/validate.ts`, `tests/template/validate.test.ts` and `docs/reports/T-005-report.md`.
- Tests: the 37 test names and literal expectations match AC1–AC12 and Tables A and B. The test file does not import `src/template/definition.ts`. The report's red run shows all 37 failing before the change.
- `code-reviewer` and `security-engineer` were dispatched. Both found issue 1. `security-engineer` found issue 2. Claude reproduced both, with the scripts recorded under each issue.

Both issues come from the task as written: revision 1 prescribed reading rows 2 to `rowCount` with `getCell` and assumed that `cell.text` is always a string. The implementation followed the task. The task is revised with the fixes and the tests below (AC14–AC16).

## Issues

### Critical (must fix before approval)

None.

### Important (must fix before the next task depends on it)

**1. `src/template/validate.ts:72-75`: a 7 KB file costs about 1 GB of memory and several seconds.**
- **What is wrong:** `sheet.getCell(row, n)` creates a Row and its Cells for every row it visits, including rows the file does not define. A file with one value in row 1048576 makes `rowCount` 1048576.
- **Evidence:** Claude ran a standard file with values in rows 2 and 1048576 (7138 bytes) through the same loop, using exceljs 4.4.0. It took 6924 ms and grew the heap by 1068 MB. The same file read with `findRow` took 85 ms and 1.8 MB, and found the same 2 rows.
- **Why it matters:** once the upload route exists, one small upload can exhaust the memory of the server process.
- **Fix:** for each row from 2 to `rowCount`, get it with `sheet.findRow(row)`. A row it does not return is ignored, like an empty row. Read the cells of a returned row with `row.getCell(1..3)`. Prove it with AC14 of the revised task.

**2. `src/template/validate.ts:73-75`: a hyperlinked rich-text cell makes `validateUpload` throw `TypeError`.**
- **What is wrong:** for a hyperlink cell, exceljs 4.4.0 returns its raw `model.text` as `cell.text` (`node_modules/exceljs/lib/doc/cell.js:616-618`). That value can be an object (`{ richText: [...] }`), a number or `undefined`, and `.trim()` then throws.
- **Evidence:** Claude wrote a cell with `{ text: { richText: [{ text: "REQ" }, { text: "-3" }] }, hyperlink: "http://x" }` using exceljs and read it back. `cell.text` was an object, and `.trim()` threw `TypeError`.
- **Why it matters:** an ordinary file, with a link on a partly formatted ID, gets no `ValidationResult`: no list of errors and no V01. The promise rejects instead.
- **Fix:** read every cell through an exported `cellText` helper that always returns a string, as specified in the revised task's Context. Prove it with AC15 and AC16.

---

# T-005 Review, round 2

- **Task:** docs/tasks/T-005-validate-uploaded-file.md (revision 3)
- **Report:** docs/reports/T-005-report.md (revision 3)
- **Verdict:** CHANGES REQUIRED

## Verification

Run by Claude on 2026-11-22, Git Bash. V7 was run again after V4 had completed.

| # | Command | Exit | Output | Result |
|---|---------|------|--------|--------|
| V1 | `npx.cmd tsc --noEmit` | 0 | no output | PASS |
| V2 | `npx.cmd vitest run tests/template/validate.test.ts` | 0 | `Tests  44 passed (44)` | PASS |
| V3 | `npx.cmd vitest run tests/template` | 0 | `Tests  47 passed (47)` | PASS |
| V4 | `npm.cmd test` | 0 | `Tests  57 passed (57)` | PASS |
| V5 | single-definition check | 0 | four lines, each ending in `src/template/definition.ts` | PASS |
| V6 | literal check on `src/template/validate.ts` | 0 | `0` | PASS |
| V7 | port probe on `127.0.0.1:3000` | 0 | `free` | PASS |

Additional checks by Claude:

- **Scope:** since round 1 (2026-11-19 23:21), Codex modified only `src/template/validate.ts`, `tests/template/validate.test.ts` and `docs/reports/T-005-report.md`. The task and the spec were revised by Claude. `src/template/definition.ts` is unchanged.
- **Round-1 issues:** both fixed. Rows are read with `findRow` and `row.getCell` (`src/template/validate.ts:67-69`, `:83-88`), and every cell of `Requirements` goes through `cellText`. The round-1 sparse file (values in rows 2 and 1048576) now takes 129 ms and 1.8 MB of heap (`security-engineer`).
- **Tests:** the names and literal values of AC14–AC16 match the task, and AC14 passes `2000` as the third argument of `it`. AC1–AC12 are unchanged. Red run reproduced by Claude with exceljs 4.4.0 and the revision 2 access pattern: on the AC15 fixture `cell.text` is an object and `.trim()` throws `TypeError`; on the AC14 fixture the `getCell` loop takes 2852 ms. AC16 fails on revision 2 because `cellText` was not exported.
- `code-reviewer` and `security-engineer` were dispatched. `code-reviewer` found issue 1, `security-engineer` found issue 2 and the open risk below. Claude reproduced all of them against a transpile of the current `src/template/validate.ts`, with scripts in the session scratchpad.

Both issues are gaps in the task, not deviations from it: the code follows revision 3. The task will be revised (revision 4) with the fixes and the tests.

**Open risk, for the human partner to decide before revision 4:** a merged range covering a whole column (`<mergeCell ref="A1:A1048576"/>`, 7082 bytes) costs about 584 MB of heap and 1.8 s inside `xlsx.load`, before any code of `validate.ts` runs (`worksheet._parseMergeCells` creates every covered cell); merging columns A, B and C separately costs about 1 GB. It is the same class as the compressed-file risk accepted in spec § 8.11. Decided by the human partner on 2026-11-22: accepted, recorded in spec § 8.11.

## Issues

### Critical (must fix before approval)

None.

### Important (must fix before the next task depends on it)

**1. `src/template/validate.ts:24` (`cellText`), reached from `:69` and `:86-88`: a merged range whose top-left cell is empty makes `validateUpload` reject with `TypeError`.**
- **What is wrong:** for a merged cell other than the top-left one, exceljs 4.4.0 evaluates `cell.text` as `MergeValue.toString()`, which calls `this._master.value.toString()` (`node_modules/exceljs/lib/doc/cell.js:233`, `:729-731`). When the top-left cell is empty its value is `null`, and the getter throws before `cellText` can apply its `null` rule.
- **Evidence:** the standard file with rows `2: "REQ-1" | "The system shall start." | "T"` and `4: "REQ-2" | "The system shall stop." | "T"`, and `A3:C3` merged with nothing assigned: the promise rejects with `TypeError: Cannot read properties of null (reading 'toString')`. The same happens with `A2 = "REQ-1"` and `B2:C2` merged and empty.
- **Related effect:** cells of a merged range return the text of the top-left cell. With `A1:A1048576` merged, every row from 2 to 1048576 becomes a requirement row: `validateUpload` takes 7804 ms, grows the heap by 1416 MB and returns 2 097 150 errors (150 MB as JSON).
- **Why it matters:** an ordinary spreadsheet, with merged cells used for layout, gets no `ValidationResult`: no list of errors and no V01. It is the same failure class as round-1 issue 2.
- **Fix:** `cellText` returns a string for every cell of a merged range, with the rule for the cells other than the top-left one set in revision 4. A merged empty row is ignored (FUN-004), and a merged range never turns the rows it covers into extra requirement rows. Proven by the tests of revision 4.

**2. `src/template/validate.ts:83-85`: a row number above 1048576 keeps the row loop running for minutes.**
- **What is wrong:** exceljs 4.4.0 does not cap `<row r="N">` at Excel's last row, 1048576. `sheet.rowCount` becomes N, and the loop calls `findRow` for every number from 2 to N. The row is also accepted as a requirement at a row number Excel cannot have.
- **Evidence:** the standard file with A2:C2 set, plus one row with `r="100000000"` added to `xl/worksheets/sheet1.xml` (7151 bytes): `xlsx.load` takes 39 ms, `validateUpload` 8582 ms, and returns `ok: true` with a requirement at row 100000000. With `r="1048577"` it returns `ok: true` with row 1048577. `security-engineer` measured `r="4294967295"`: 458 579 ms.
- **Why it matters:** Node runs on one thread. Once the upload route exists, one 7 KB file blocks the server for minutes.
- **Fix:** a `Requirements` sheet whose `rowCount` is above 1048576 is rejected before the row loop, with the code set in revision 4. Tests: a row at `r="1048577"` returns that code; a row at `r="4294967295"` returns it within 2000 ms.
