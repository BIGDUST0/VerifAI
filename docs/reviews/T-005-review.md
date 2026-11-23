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

---

# T-005 Review, round 3

- **Task:** docs/tasks/T-005-validate-uploaded-file.md (revision 4)
- **Report:** docs/reports/T-005-report.md (revision 4)
- **Verdict:** CHANGES REQUIRED

## Verification

Run by Claude on 2026-11-22, Git Bash, after the report was written.

| # | Command | Exit | Output | Result |
|---|---------|------|--------|--------|
| P5 | `node -e "console.log(require('exceljs').ValueType.Merge)"` | 0 | `1` | PASS |
| V1 | `npx.cmd tsc --noEmit` | 0 | no output | PASS |
| V2 | `npx.cmd vitest run tests/template/validate.test.ts` | 0 | `Tests  49 passed (49)` | PASS |
| V3 | `npx.cmd vitest run tests/template` | 0 | `Tests  52 passed (52)` | PASS |
| V4 | `npm.cmd test` | 0 | `Tests  62 passed (62)` | PASS |
| V5 | single-definition check | 0 | four lines, each ending in `src/template/definition.ts` | PASS |
| V6 | literal check on `src/template/validate.ts` | 0 | `0` | PASS |
| V7 | port probe on `127.0.0.1:3000` | 0 | `free` | PASS |

Additional checks by Claude:

- **Scope:** after the task's revision 4 (2026-11-22 22:35), Codex modified only `src/template/validate.ts`, `tests/template/validate.test.ts` and `docs/reports/T-005-report.md`. The diff of `validate.ts` is the two hunks revision 4 prescribes; the test diff appends the five tests of AC17–AC21.
- **Tests:** AC17–AC21 have the exact names and literal values of the task. AC21 measures only the `validateUpload` call and passes `15000` as the third argument of `it`. AC1–AC16 are unchanged.
- **Round-2 issues:** both fixed. Measured by Claude on the current source: a row at `r="4294967295"` returns V01 in 65 ms (was about 458 s); `A3:C3` merged and empty returns a `ValidationResult` (was `TypeError`); `A3:A1048576` merged returns `ok: true` with 1 requirement (was 2 097 150 errors).
- **Report:** P5 is not recorded in the report. Claude ran it (above).
- `code-reviewer` and `security-engineer` were dispatched. `code-reviewer` found the merge case of issue 1, `security-engineer` found the empty-row case of issue 1 and issue 2. Claude reproduced each one with scripts in `tests/scripts/r3claude/`.

Both issues come from the task as written: revision 4 prescribed `row.getCell` and computing the derived values of each row from scratch. The implementation follows the task. The task will be revised (revision 5) with the fixes and tests below.

## Issues

### Critical (must fix before approval)

None.

### Important (must fix before the next task depends on it)

**1. `src/template/validate.ts:72` and `:89-91`: `row.getCell(n)` creates a Cell for every row that has no cell in columns A–C.**
- **What is wrong:** exceljs `Row.getCell` creates the cell when it is absent. Every row that exists in the file without cells in A–C gets three new Cells.
- **Evidence:**
  - the standard file plus 1 048 000 `<row r="n"/>` with no cells (DEFLATE, 2 592 459 bytes): `validateUpload` takes 4115 ms and grows the heap by 997 MB;
  - the standard file with `D3:D1048576` merged (7130 bytes): loading costs 634 MB (the accepted risk of spec § 8.11), and the row loop with `getCell` adds 677 MB and 2851 ms. The same loop with `row.findCell` adds 8 MB and 149 ms.
- **Why it matters:** an ordinary file (rows given a height, or a merge in a column outside A–C) makes the code of `validate.ts` allocate hundreds of MB, on top of what exceljs uses. It is the failure class of round-1 issue 1.
- **Fix:** read cells with `row.findCell(n)`, header row included; an absent cell is empty. Proven by the spy test of revision 5.

**2. `src/template/validate.ts:46`, `:89-91`, `:98`, `:110`: one long shared string referenced from many rows makes the row loop run for seconds to minutes.**
- **What is wrong:** exceljs gives every cell that refers to one shared string the same string. For each row the loop then does work proportional to its length: `trim` of a text made of spaces, the ID key (`toLowerCase().replace`), `[...text]` for V09, and method parsing.
- **Evidence (Claude):** a 1 000 000-character string in column B referenced by 1000 rows (STORE, 1 067 434 bytes): 7884 ms. Files built with exceljs, measured on the call only: the same string in A for rows 3–5002, 2806 ms; in B for rows 3–500, 3877 ms; in C for rows 3–5002, 2613 ms; 1 000 000 spaces in A for rows 3–5002, 3153 ms. `security-engineer` measured 76 714 ms for 8000 rows in B (1 424 233 bytes).
- **Why it matters:** Node runs on one thread. Once the upload route exists, a 1.4 MB file blocks the server for over a minute. It is the class of round-2 issue 2.
- **Fix:** within one call, compute each derived value once per distinct string and reuse it. A prototype by Claude ran the four files above in 34–179 ms, with identical results. Proven by the timing tests of revision 5.

---

# T-005 Review, round 4

- **Task:** docs/tasks/T-005-validate-uploaded-file.md (revision 5)
- **Report:** docs/reports/T-005-report.md (revision 5)
- **Verdict:** CHANGES REQUIRED

## Verification

Run by Claude on 2026-11-22, Git Bash, after the report was written.

| # | Command | Exit | Output | Result |
|---|---------|------|--------|--------|
| P4 | port probe on `127.0.0.1:3000` | 0 | `free` | PASS |
| P5 | `node -e "console.log(require('exceljs').ValueType.Merge)"` | 0 | `1` | PASS |
| V1 | `npx.cmd tsc --noEmit` | 0 | no output | PASS |
| V2 | `npx.cmd vitest run tests/template/validate.test.ts` | 0 | `Tests  54 passed (54)` | PASS |
| V3 | `npx.cmd vitest run tests/template` | 0 | `Tests  57 passed (57)` | PASS |
| V4 | `npm.cmd test` | 0 | `Tests  67 passed (67)` | PASS |
| V5 | single-definition check | 0 | four lines, each ending in `src/template/definition.ts` | PASS |
| V6 | literal check on `src/template/validate.ts` | 0 | `0` | PASS |
| V7 | port probe on `127.0.0.1:3000` | 0 | `free` | PASS |

Additional checks by Claude:

- **Scope:** after the task's revision 5, Codex modified only `src/template/validate.ts`, `tests/template/validate.test.ts` and `docs/reports/T-005-report.md`. The report records P4 and P5.
- **Tests:** AC22–AC26 have the exact names and literal values of the task; the timing tests measure only the call, assert `toEqual` then `toBeLessThan(1000)`, and pass `15000` as the third argument of `it`; AC22 creates the spy after `writeBuffer` and restores it in `finally`. AC1–AC21 are unchanged.
- **Round-3 issues:** both fixed for the inputs of round 3. `security-engineer` measured the 1 048 000 empty-row file: the loop of `validate.ts` now takes 107 ms and retains 0 MB (the rest is `xlsx.load`). A 1 000 000-character plain shared string in A, B and C for rows 3–3002 takes 254 ms.
- `code-reviewer` and `security-engineer` were dispatched. Both found the issue below; Claude reproduced it independently, with scripts in `tests/scripts/r4claude/`.

The issue comes from the task as written: revision 5 assumed that exceljs returns the same string for every cell that shares a text, which holds only for plain shared strings. The implementation follows the task. The task will be revised (revision 6) with the fix and the tests below.

## Issues

### Critical (must fix before approval)

None.

### Important (must fix before the next task depends on it)

**1. `src/template/validate.ts:25`, `:29`, `:34-37`, `:109-111`: a rich-text text shared by many rows still costs time proportional to its length on every row.**
- **What is wrong:** every cell that refers to one rich-text shared string has the same `value` object (checked: `cell.value` is identical across rows). For a RichText cell, exceljs 4.4.0 builds a new string on every read of `cell.text` (`node_modules/exceljs/lib/doc/cell.js:511-513`); for a hyperlink whose text is rich text, `cellText` joins the runs itself (`validate.ts:29`). Each row then gets a new, equal string, which is built in full and hashed again by the `trimText` lookup. The cache of revision 5 returns the right value but saves none of the work.
- **Evidence (Claude, files built with exceljs, call only):** one value `{ richText: [{ text: "a"×500000 }, { text: "a"×500000 }] }` in B for rows 3–2502: 1278 ms; the same value as hyperlink text in C for rows 3–2502: 1440 ms. A two-run shared string referenced by 5000 rows in B only (STORE, 1 271 468 bytes): 4235 ms. `security-engineer` measured 33 024 ms for 12 000 rows in A, B and C (2 378 265 bytes), and 42 983 ms for 5000 rows of a string made of 100 000 one-character runs (2 079 183 bytes).
- **Why it matters:** rich text is ordinary (any cell with mixed formatting is saved as runs), and Node runs on one thread: once the upload route exists, a 2 MB file blocks the server for 30–45 s. It is the class of round-3 issue 2.
- **Fix:** within one call, compute the text of a rich-text cell once per rich-text object, keyed by `cell.value` for a RichText cell and by `cell.text` for a hyperlink whose text is an object, without reading `cell.text` again on a hit. A prototype by Claude ran the two files above in 90 ms each, with identical results, and passed the 54 tests of revision 5. Proven by the timing tests of revision 6.

---

# T-005 Review, round 5

- **Task:** docs/tasks/T-005-validate-uploaded-file.md (revision 6)
- **Report:** docs/reports/T-005-report.md (revision 6)
- **Verdict:** CHANGES REQUIRED

## Verification

Run by Claude on 2026-11-22, Git Bash, after the report was written.

| # | Command | Exit | Output | Result |
|---|---------|------|--------|--------|
| P4 | port probe on `127.0.0.1:3000` | 0 | `free` | PASS |
| P5 | `node -e "console.log(require('exceljs').ValueType.Merge)"` | 0 | `1` | PASS |
| V1 | `npx.cmd tsc --noEmit` | 0 | no output | PASS |
| V2 | `npx.cmd vitest run tests/template/validate.test.ts` | 0 | `Tests  56 passed (56)` | PASS |
| V3 | `npx.cmd vitest run tests/template` | 0 | `Tests  59 passed (59)` | PASS |
| V4 | `npm.cmd test` | 0 | `Tests  69 passed (69)` | PASS |
| V5 | single-definition check | 0 | four lines, each ending in `src/template/definition.ts` | PASS |
| V6 | literal check on `src/template/validate.ts` | 0 | `0` | PASS |
| V7 | port probe on `127.0.0.1:3000` | 0 | `free` | PASS |

Additional checks by Claude:

- **Scope:** after the task's revision 6, Codex modified only `src/template/validate.ts`, `tests/template/validate.test.ts` and `docs/reports/T-005-report.md`. The report records P4 and P5.
- **Tests:** AC27–AC28 have the exact names and literal values of the task, measure only the call, and pass `15000` as the third argument of `it`. AC1–AC26 are unchanged.
- **Round-4 issue:** fixed. Measured by Claude on the current source: 5000 rows referencing one two-run rich-text shared string take 88 ms (were 4235 ms); the AC27 and AC28 files take 101 ms and 129 ms. `security-engineer` measured 277 ms for the 12 000-row file of round 4 (was 33 024 ms). `code-reviewer` compared the current code with a cache-free variant on rich-text, hyperlink, merged and formula cells: identical results.
- `code-reviewer` found no issue. `security-engineer` found the issue below; Claude reproduced it with `tests/scripts/r5claude/dup.cjs`.

## Issues

### Critical (must fix before approval)

None.

### Important (must fix before the next task depends on it)

**1. `src/template/validate.ts:37` (`cacheByText`), reached from `:124-126`: a long text present twice in the file still costs time proportional to its length on every row that refers to the second copy.**
- **What is wrong:** the caches are keyed by string. Two copies of the same text (two equal `<si>` entries, two equal rich-text objects, or a plain string and a rich text with the same content) give equal but distinct strings, and a `Map` lookup then compares the whole content on every row. JavaScript cannot key a cache by the identity of a string, so no cache can remove this cost.
- **Evidence:** Claude, file built with exceljs: B3 a plain 1 000 000-character string, rows 4–5003 one two-run rich-text object of the same content in A, B and C (53 964 bytes): 870 ms; the control with the rich object in row 3 too: 401 ms. `security-engineer`: 3473 ms for a 5 016 085-byte STORE file, 8598 ms for a 524 770-byte DEFLATE file, growing with the number of rows.
- **Why it matters:** it is the fifth form of the class of rounds 3 and 4: one long text costs work on every row, on the single Node thread.
- **Fix:** decided by the human partner on 2026-11-22: a new rule V12 (`docs/ecss/TS.md` Table 7-1, revision 1/5), a limit of 10 000 000 characters on the total text of columns A, B and C, checked after every cell read. It bounds every length-proportional operation of `validate.ts`, whatever form exceljs gives the text. The task is revised (revision 7) with the rule and its tests. A prototype by Claude passed the nine tests of revision 7 for V12 and the 50 tests of revision 6 that revision 7 keeps unchanged.

---

# T-005 Review, round 6

- **Task:** docs/tasks/T-005-validate-uploaded-file.md (revision 7)
- **Report:** docs/reports/T-005-report.md (revision 7)
- **Verdict:** APPROVED

## Verification

Run by Claude on 2026-11-22, Git Bash, after the report was written.

| # | Command | Exit | Output | Result |
|---|---------|------|--------|--------|
| P4 | port probe on `127.0.0.1:3000` | 0 | `free` | PASS |
| P5 | `node -e "console.log(require('exceljs').ValueType.Merge)"` | 0 | `1` | PASS |
| V1 | `npx.cmd tsc --noEmit` | 0 | no output | PASS |
| V2 | `npx.cmd vitest run tests/template/validate.test.ts` | 0 | `Tests  59 passed (59)` | PASS |
| V3 | `npx.cmd vitest run tests/template` | 0 | `Tests  62 passed (62)` | PASS |
| V4 | `npm.cmd test` | 0 | `Tests  72 passed (72)` | PASS |
| V5 | single-definition check | 0 | four lines, each ending in `src/template/definition.ts` | PASS |
| V6 | literal check on `src/template/validate.ts` | 0 | `0` | PASS |
| V7 | port probe on `127.0.0.1:3000` | 0 | `free` | PASS |

Additional checks by Claude:

- **Scope:** after the task's revision 7, Codex modified only `src/template/validate.ts`, `tests/template/validate.test.ts` and `docs/reports/T-005-report.md`. `src/template/definition.ts` has no diff against HEAD. The report records P4 and P5.
- **Tests:** AC23–AC28 expect `[{ code: "V12" }]` with their thresholds; AC26 has its new name; AC29–AC31 have the exact names, inputs and literal results of the task. AC1–AC22 are unchanged. Before handing off revision 7, Claude ran AC23–AC31 against the revision 6 code: they ended as the task states (AC29 passes, the others fail).
- **Round-5 issue:** fixed. Measured by Claude on the current source: the round-5 file returns V12 in 168 ms (was 870 ms with a full scan); the round-4 files return V12 in 83 ms. `security-engineer` measured every round 3–5 input at 5–14 ms of `validate.ts`'s own time, and re-ran 23 edge inputs: none throws.
- `code-reviewer` found no issue and recommended approval. `security-engineer` reported two residual costs, which Claude reproduced (`tests/scripts/r6claude/r6.cjs`):
  - 610 distinct IDs of 16 384 characters (25 622 bytes): 2353 ms, against 510 ms at 16 383 characters, because V8 hashes strings longer than 16 383 characters by length only. Longer IDs cost less (1601 ms at 32 768, 1058 ms at 100 000), since V12 allows fewer of them: the cost is bounded at about 2.3 s.
  - one CJK cell of 9 999 921 characters (36 361 bytes): 1586 ms for the call, with about 324 MB of short-lived memory for `[...text]` in V09. V12 allows it once per file.

  Both are bounded by V12. The human partner decided on 2026-11-23 to accept them as residual risks for V1; they are recorded in spec § 8.11 with the possible fixes. They are therefore not issues of this task.

## Issues

### Critical (must fix before approval)

None.

### Important (must fix before the next task depends on it)

None.
