# T-005: Validate an uploaded requirements file

- **Spec:** `docs/specs/2026-11-18-v1-requirements-reviewer-design.md` § 8.3, § 8.10
- **Requirements:** FUN-002, FUN-003, FUN-004
- **Depends on:** T-004

## Goal

`validateUpload(bytes)` returns either the requirements of a valid file or every violation of Table 7-1 (`docs/ecss/TS.md` § 7.4) found in it.

## Context

- **Why:** an invalid file gives wrong results or wastes AI cost. The engineer must see every error in one pass. This task builds the validation function only. The upload form, the error messages shown in the page, and the proof that a rejected file never reaches the AI service belong to later tasks.
- **The module** `src/template/validate.ts` exports exactly:

  ```ts
  export type VerificationMethod = "T" | "A" | "R" | "I";
  export type UploadedRequirement = {
    row: number;
    id: string;
    text: string;
    verificationMethods: VerificationMethod[];
  };
  export type ValidationError = {
    code: "V01" | "V02" | "V03" | "V04" | "V05" | "V06" | "V07" | "V08" | "V09" | "V10" | "V11";
    row?: number;
    column?: string;
    id?: string;
    duplicateOfRow?: number;
    duplicateOfId?: string;
  };
  export type ValidationResult =
    | { ok: true; requirements: UploadedRequirement[] }
    | { ok: false; errors: ValidationError[] };
  export async function validateUpload(bytes: ArrayBuffer): Promise<ValidationResult>;
  export function cellText(cell: { type?: ExcelJS.ValueType; text: unknown }): string;
  ```

  An error carries only the fields listed for its code below. The others are absent, not `undefined`.
- **Sheet names, column headers and the template version** come from `src/template/definition.ts` (T-004). `src/template/validate.ts` imports them and does not repeat them as literals. V6 checks this.
- **Reading cells:** read every cell of the `Requirements` sheet, row 1 included, through `cellText(cell)`. Never read `cell.text` directly. `cellText` returns:
  - `""` if `cell.type === ExcelJS.ValueType.Merge`, without reading `cell.text`. Such a cell is part of a merged range and is not its top-left cell. In a merged range only the top-left cell holds a value (`docs/ecss/TS.md` § 7.4, note below Table 7-1).

  Otherwise it takes `v = cell.text` and returns:
  - `v` if it is a string;
  - `""` if it is `null` or `undefined`;
  - the `text` of every element of `v.richText`, joined with no separator, if `v` is an object whose `richText` is an array;
  - `String(v)` otherwise.

  **Trap:** exceljs 4.4.0 usually returns a string from `cell.text`: `""` for an empty cell, the result for a formula, the joined text for rich text. For a cell with a hyperlink, though, it returns the raw stored value (`node_modules/exceljs/lib/doc/cell.js:616-618`), which can be an object, a number or `undefined`. "Trimmed" means `.trim()` applied to the result of `cellText`. A cell is empty when its trimmed text is `""`.

  **Trap 2:** for a cell of a merged range other than the top-left one, exceljs 4.4.0 computes `cell.text` from the top-left cell (`node_modules/exceljs/lib/doc/cell.js:233`, `:729-731`). When the top-left cell is empty, reading `cell.text` throws `TypeError: Cannot read properties of null (reading 'toString')`. This is why `cellText` checks `cell.type` first.

  **Trap 3:** exceljs 4.4.0 does not stop at Excel's last row, 1048576. A file can declare a row numbered up to 4294967295, and `worksheet.rowCount` is then that number. The row loop of step 4 would call `findRow` that many times: about 8.6 s for row 100000000, about 458 s for row 4294967295.
- **Revision 3** *(2026-11-19, after `docs/reviews/T-005-review.md`)*: rows are read with `findRow` and cells through `cellText`. AC14–AC16 prove both changes. Everything else in the task is unchanged.
- **Revision 4** *(2026-11-22, after round 2 of `docs/reviews/T-005-review.md`)*: `cellText` returns `""` for a merged cell other than the top-left one, without reading `cell.text`; a `Requirements` sheet whose `rowCount` is above 1048576 gives V01, checked right after the file is loaded (rule 2). AC17–AC21 prove both changes. Everything else in the task is unchanged.
- **The rules, in the order they are checked:**
  1. **V02:** `bytes.byteLength > 5242880`. The result is exactly `[{ code: "V02" }]`, and the file is not parsed.
  2. **V01:** `new ExcelJS.Workbook().xlsx.load(bytes)` rejects, or the workbook has a worksheet named exactly `Requirements` whose `rowCount` is greater than `1048576`. The result is exactly `[{ code: "V01" }]`. The `rowCount` check comes right after `load`, before step 3 and before any row is read.
  3. **Structure.** Each of the following adds one error. If any of V03, V04, V05 is found, the result is these errors only, and steps 4 and 5 are skipped.
     - **V03:** no worksheet named exactly `Requirements`. The name is case-sensitive. Error `{ code: "V03" }`.
     - **V04:** only when the `Requirements` sheet exists. Each of A1, B1, C1 whose text is not exactly `ID`, `Requirement`, `Verification Method` respectively adds `{ code: "V04", row: 1, column: <expected header> }`, in column order. The comparison is exact: no trimming, case-sensitive. Columns D onwards are ignored.
     - **V05:** there is no worksheet named exactly `_meta`, or its B1 `cell.value` is not the number `1` (`!== TEMPLATE_VERSION`). The string `"1"` is a violation. Error `{ code: "V05" }`.
  4. **Rows.** The candidate rows are 2 to `worksheet.rowCount` of `Requirements`. Get each one with `worksheet.findRow(n)` and read its cells with `row.getCell(1)`, `row.getCell(2)`, `row.getCell(3)`. A row number for which `findRow` returns `undefined` is ignored. Never call `worksheet.getCell` or `worksheet.getRow` on a row: they create a Row object for every row number they visit, and a 7 KB file with one value in row 1048576 then costs about 1 GB of memory. A row whose cells A, B, C are all empty is ignored (FUN-004). Every other row is a *requirement row*. For each requirement row, in ascending order, check in this order:
     - **V06:** A is empty. Error `{ code: "V06", row, column: "ID" }`.
     - **V07:** A is not empty, and its *ID key* equals the key of an earlier requirement row. The ID key is the trimmed text, lower-cased, with every `-` and `.` removed. Error `{ code: "V07", row, column: "ID", id: <trimmed ID of this row>, duplicateOfRow: <row of the first row with that key>, duplicateOfId: <trimmed ID of that row> }`. `REQ1`, `req-1` and `REQ.1` share the key `req1`. `REQ 1` and `REQ_1` do not.
     - **V08:** B is empty. Error `{ code: "V08", row, column: "Requirement" }`.
     - **V09:** the trimmed text of B is longer than 2000 characters, counted as Unicode code points (`[...text].length`). Error `{ code: "V09", row, column: "Requirement" }`.
     - **V10:** C is not empty and does not parse (below). Error `{ code: "V10", row, column: "Verification Method" }`.
  5. **V11:** after all rows, if there are more than 500 requirement rows, append `{ code: "V11" }`.

  If the list is empty, the result is `{ ok: true, requirements }`. There is one entry per requirement row, in row order: `row` is the Excel row number, `id` and `text` are the trimmed texts of A and B, and `verificationMethods` comes from parsing C. Otherwise the result is `{ ok: false, errors }`.
- **Parsing the verification method:** an empty C gives `[]`. Otherwise split the text on `,`. For each item: trim it, replace every run of whitespace with one space, and lower-case it. Then map it:

  | Items | Method |
  |-------|--------|
  | `t`, `test` | `T` |
  | `a`, `analysis` | `A` |
  | `i`, `inspection` | `I` |
  | `r`, `rod`, `review of design`, `review of document`, `review of doc` | `R` |

  Any other item makes the cell invalid (V10), including an empty item (`T,,A`, `T,`). The result keeps each method once, in order of first appearance: `T, Test, a` gives `["T", "A"]`.
- **Tests** go in `tests/template/validate.test.ts`, in a `describe('validateUpload', …)` block. They build their input workbooks with exceljs (`new ExcelJS.Workbook()`, `addWorksheet`, `getCell(...).value = ...`, `xlsx.writeBuffer()`). They assert with `toEqual` against the literal objects given below. They do not import `src/template/definition.ts`.
- **The standard file** used below: a workbook with sheet `Requirements`, where A1, B1, C1 are `ID`, `Requirement`, `Verification Method`, followed by sheet `_meta`, where A1 is `template_version` and B1 is the number `1`. Rows are listed as `row: A | B | C`. A cell not listed is never assigned. `x×N` means the letter `x` repeated N times.
- **Commands on this machine:** use `npm.cmd` and `npx.cmd`. Do not run `next dev`.

## Preconditions

| # | Fact | Check | Expected |
|---|------|-------|----------|
| P1 | The suite passes | `npm.cmd test` | exit 0; the Vitest summary reports `13 passed` and no failed test |
| P2 | The new files do not exist | `node -e "const f=require('fs');console.log(['src/template/validate.ts','tests/template/validate.test.ts'].some(p=>f.existsSync(p)))"` | exit 0; prints `false` |
| P3 | The definition module holds the T-004 values | `node -e "const s=require('fs').readFileSync('src/template/definition.ts','utf8').split(String.fromCharCode(34)).join('');console.log(['TEMPLATE_VERSION = 1','REQUIREMENTS_SHEET = Requirements','META_SHEET = _meta','{ header: ID, required: true }','{ header: Requirement, required: true }','{ header: Verification Method, required: false }'].every(x=>s.includes(x)))"` | exit 0; prints `true` |
| P4 | Port 3000 is free on 127.0.0.1 | `node -e "require('net').connect(3000,'127.0.0.1').on('connect',()=>{console.log('busy');process.exit(1)}).on('error',()=>console.log('free'))"` | exit 0; prints `free` |
| P5 | exceljs exposes the merge cell type at runtime *(revision 4)* | `node -e "console.log(require('exceljs').ValueType.Merge)"` | exit 0; prints `1` |

P1–P4 describe the state before revision 1 and were recorded in report revision 2. For revision 4, check P4 and P5 only.

## Acceptance Criteria

Test ids are `tests/template/validate.test.ts::validateUpload > <name>`. Every test of AC1–AC12 fails before the change because `src/template/validate.ts` does not exist.

| # | When `validateUpload` receives | Then it returns | Test name |
|---|--------------------------------|-----------------|-----------|
| AC1 | the standard file with rows `2: " REQ-1 " \| "The system shall start." \| "T, a"`; `3: "   "`; `5: "REQ-2" \| "The system shall stop."`; `6: "REQ-3" \| " The system shall log. " \| "Review of design, inspection"` | `{ ok: true, requirements: [{ row: 2, id: "REQ-1", text: "The system shall start.", verificationMethods: ["T", "A"] }, { row: 5, id: "REQ-2", text: "The system shall stop.", verificationMethods: [] }, { row: 6, id: "REQ-3", text: "The system shall log.", verificationMethods: ["R", "I"] }] }` | `returns the requirements of a valid file and ignores empty rows` |
| AC2 | the bytes of the UTF-8 text `not an xlsx` | `{ ok: false, errors: [{ code: "V01" }] }` | `reports V01 for a file that is not an xlsx` |
| AC3 | `new ArrayBuffer(5242881)` | `{ ok: false, errors: [{ code: "V02" }] }` | `reports V02 for a file over 5242880 bytes` |
| AC4 | `new ArrayBuffer(5242880)` | `{ ok: false, errors: [{ code: "V01" }] }` | `does not report V02 for a file of exactly 5242880 bytes` |
| AC5 | a workbook with one sheet, `requirements` (lower case), whose A1, B1, C1 are `ID`, `Requirement`, `Verification Method` | `{ ok: false, errors: [{ code: "V03" }, { code: "V05" }] }` | `reports V03 and V05 for a workbook without Requirements and _meta sheets` |
| AC6 | the standard file with B1 set to `requirement` and C1 to `Verification Method ` (one trailing space), and row `2: "" \| "The system shall start." \| "T"` | `{ ok: false, errors: [{ code: "V04", row: 1, column: "Requirement" }, { code: "V04", row: 1, column: "Verification Method" }] }`. There is no V06: rows are not checked. | `reports V04 for each wrong header and skips the rows` |
| AC7 | the standard file with `_meta` B1 set to each value below, and row `2: "REQ-1" \| "The system shall start." \| "T"` | `{ ok: false, errors: [{ code: "V05" }] }` | one test per value, built with `it.each` from rows `{ name, value }`: `reports V05 when _meta B1 is 2` (the number `2`); `reports V05 when _meta B1 is the text 1` (the string `"1"`) |
| AC8 | the standard file with rows `2: "REQ-1" \| "The system shall start." \| "T"`; `3: "" \| "The system shall stop." \| "A"`; `4: "req.1" \| "" \| "Test"`; `5: "REQ-5" \| x×2001 \| "I"`; `6: "REQ-6" \| x×2000 \| "T, X"`; `7: "REQ-7" \| "The system shall log." \| "T,,A"` | `{ ok: false, errors: [{ code: "V06", row: 3, column: "ID" }, { code: "V07", row: 4, column: "ID", id: "req.1", duplicateOfRow: 2, duplicateOfId: "REQ-1" }, { code: "V08", row: 4, column: "Requirement" }, { code: "V09", row: 5, column: "Requirement" }, { code: "V10", row: 6, column: "Verification Method" }, { code: "V10", row: 7, column: "Verification Method" }] }` | `reports every row violation in row order` |
| AC9 | the standard file with rows `2: <first> \| "The system shall start." \| "T"` and `3: <second> \| "The system shall stop." \| "T"`, for each pair below | a duplicate pair: `{ ok: false, errors: [{ code: "V07", row: 3, column: "ID", id: <trimmed second>, duplicateOfRow: 2, duplicateOfId: <trimmed first> }] }`; a distinct pair: `ok` is `true` and `requirements` has 2 entries | one test per pair, built with `it.each` from rows `{ name, first, second, duplicate }`, see Table A |
| AC10 | the standard file with row `2: "REQ-1" \| "The system shall start." \| <value>`, for each value below | an accepted value: `ok` is `true` and `requirements[0].verificationMethods` equals the methods given; a rejected value: `{ ok: false, errors: [{ code: "V10", row: 2, column: "Verification Method" }] }` | one test per value, built with `it.each` from rows `{ name, value, methods }` (`methods` is `null` for a rejected value), see Table B |
| AC11 | the standard file with 501 rows `n: "REQ-<n>" \| "The system shall start." \| "T"` for n = 2 to 502 | `{ ok: false, errors: [{ code: "V11" }] }` | `reports V11 for 501 requirements` |
| AC12 | the standard file with rows `n: "REQ-<n>" \| "The system shall start." \| "T"` for n = 2 to 500 and for n = 503; row 501 never assigned; row 502 with only A502 set to `" "` (500 requirement rows) | `ok` is `true`; `requirements` has 500 entries; the last has `row: 503` | `accepts 500 requirements with an ignored empty row` |
| AC13 | the 13 existing tests run | all pass, unchanged | V4 |
| AC14 | the standard file with rows `2: "REQ-1" \| "The system shall start." \| "T"` and `1048576: "REQ-2" \| "The system shall stop." \| "T"`. Building the file is inside the test. | `ok` is `true`; `requirements` has 2 entries, whose `row` values are `2` and `1048576`. The test has a timeout of `2000` ms, passed as the third argument of `it`. | `reads a file with a value in row 1048576 within 2000 ms` |
| AC15 | the standard file with A2 set to `{ text: { richText: [{ text: "REQ" }, { text: "-1" }] }, hyperlink: "http://example.com" }`, B2 `The system shall start.`, C2 `T` | `{ ok: true, requirements: [{ row: 2, id: "REQ-1", text: "The system shall start.", verificationMethods: ["T"] }] }` | `reads a hyperlinked rich-text ID as text` |
| AC16 | `cellText` called with each object of Table C | the string given | one test per row, built with `it.each` from rows `{ name, cell, expected }`, see Table C |
| AC17 | the standard file with rows `2: "REQ-1" \| "The system shall start." \| "T"` and `4: "REQ-2" \| "The system shall stop." \| "T"`, and `requirements.mergeCells("A3:C3")` with no value assigned in row 3 | `{ ok: true, requirements: [{ row: 2, id: "REQ-1", text: "The system shall start.", verificationMethods: ["T"] }, { row: 4, id: "REQ-2", text: "The system shall stop.", verificationMethods: ["T"] }] }` | `ignores an empty merged row` |
| AC18 | the standard file with A2 set to `REQ-1` and `requirements.mergeCells("B2:C2")` with no value assigned to B2 or C2 | `{ ok: false, errors: [{ code: "V08", row: 2, column: "Requirement" }] }` | `reports V08 for an empty merged Requirement` |
| AC19 | the standard file with `requirements.mergeCells("A2:A3")`, then A2 `REQ-1`, B2 `The system shall start.`, C2 `T`, B3 `The system shall stop.`, C3 `T` | `{ ok: false, errors: [{ code: "V06", row: 3, column: "ID" }] }` | `reads a merged ID below its top-left cell as empty` |
| AC20 | the standard file with rows `2: "REQ-1" \| "The system shall start." \| "T"` and `1048577: "REQ-2" \| "The system shall stop." \| "T"` | `{ ok: false, errors: [{ code: "V01" }] }` | `reports V01 for a row numbered 1048577` |
| AC21 | the standard file with rows `2: "REQ-1" \| "The system shall start." \| "T"` and `40000000: "REQ-2" \| "The system shall stop." \| "T"`. The test builds the bytes with `xlsx.writeBuffer()` first (about 3 s), then measures only the call: `const start = performance.now(); const result = await validateUpload(bytes); const elapsed = performance.now() - start;` | `result` equals `{ ok: false, errors: [{ code: "V01" }] }`, asserted with `toEqual`, and `expect(elapsed).toBeLessThan(500)`. The test has a timeout of `15000` ms, passed as the third argument of `it`. | `reports V01 for a row numbered 40000000 within 500 ms` |

AC13 passes before the change. Against the revision 2 code:
- AC14 fails: the loop takes 4–7 s.
- AC15 fails: `validateUpload` rejects with `TypeError`.
- AC16 fails: `cellText` is not exported.

Write AC14–AC16 first and see them fail against the current `src/template/validate.ts`, then change it.

AC1–AC16 pass before the revision 4 change. Against the revision 3 code:
- AC17 and AC18 fail: `validateUpload` rejects with `TypeError: Cannot read properties of null (reading 'toString')`.
- AC19 fails: it returns `{ ok: false, errors: [{ code: "V07", row: 3, column: "ID", id: "REQ-1", duplicateOfRow: 2, duplicateOfId: "REQ-1" }] }`.
- AC20 fails: it returns `ok: true` with 2 requirements.
- AC21 fails: it returns `ok: true`, and `elapsed` is about 2400 ms.

Write AC17–AC21 first and see them fail against the current `src/template/validate.ts`, then change it.

**Table C, `cellText` (AC16).** Tests import `cellText` from `src/template/validate.ts`.

| name | cell | expected |
|------|------|----------|
| `cellText returns a string as it is` | `{ text: " REQ-1 " }` | `" REQ-1 "` |
| `cellText returns a number as text` | `{ text: 42 }` | `"42"` |
| `cellText returns an empty string for undefined` | `{ text: undefined }` | `""` |
| `cellText returns an empty string for null` | `{ text: null }` | `""` |
| `cellText joins rich text` | `{ text: { richText: [{ text: "REQ" }, { text: "-1" }] } }` | `"REQ-1"` |

**Reading the tables:** quotes are shown only where a value has leading or trailing spaces, or is empty (`""`). They are not part of the value. Every `it.each` test uses the title `"$name"`, as in `tests/server/startup.test.ts`.

**Table A, ID pairs (AC9):**

| name | first | second | duplicate |
|------|-------|--------|-----------|
| `treats REQ1 and req-1 as the same ID` | `REQ1` | `req-1` | yes |
| `treats REQ.1 and req-1 as the same ID` | `REQ.1` | `req-1` | yes |
| `treats " REQ-1 " and REQ-1 as the same ID` | `" REQ-1 "` | `REQ-1` | yes |
| `treats REQ-1 and REQ-2 as different IDs` | `REQ-1` | `REQ-2` | no |
| `treats REQ 1 and REQ1 as different IDs` | `REQ 1` | `REQ1` | no |

For the third pair, the expected error has `id: "REQ-1"` and `duplicateOfId: "REQ-1"`.

**Table B, verification methods (AC10):**

| name | value | methods |
|------|-------|---------|
| `accepts T` | `T` | `["T"]` |
| `accepts test` | `test` | `["T"]` |
| `accepts TEST, analysis` | `TEST, analysis` | `["T", "A"]` |
| `accepts a,I` | `a,I` | `["A", "I"]` |
| `accepts Inspection` | `Inspection` | `["I"]` |
| `accepts r` | `r` | `["R"]` |
| `accepts RoD` | `RoD` | `["R"]` |
| `accepts review of design` | `review of design` | `["R"]` |
| `accepts Review of Document` | `Review of Document` | `["R"]` |
| `accepts REVIEW OF DOC` | `REVIEW OF DOC` | `["R"]` |
| `accepts Review of Design with repeated spaces` | `Review  of   Design` | `["R"]` |
| `accepts spaces around methods` | `" T , A "` | `["T", "A"]` |
| `accepts a repeated method once` | `T, Test, a` | `["T", "A"]` |
| `accepts an empty cell` | the cell is never assigned | `[]` |
| `rejects X` | `X` | `null` |
| `rejects T;A` | `T;A` | `null` |
| `rejects a trailing comma` | `T,` | `null` |
| `rejects an empty item` | `T,,A` | `null` |
| `rejects Tests` | `Tests` | `null` |
| `rejects Review` | `Review` | `null` |
| `rejects T A without a comma` | `T A` | `null` |

## Verification

Run from the repository root.

| # | Command | Expected |
|---|---------|----------|
| V1 | `npx.cmd tsc --noEmit` | exit 0; no output |
| V2 | `npx.cmd vitest run tests/template/validate.test.ts` | exit 0; the Vitest summary reports `49 passed` and no failed test |
| V3 | `npx.cmd vitest run tests/template` | exit 0; the Vitest summary reports `52 passed` and no failed test |
| V4 | `npm.cmd test` | exit 0; the Vitest summary reports `62 passed` and no failed test |
| V5 | `node -e "const f=require('fs'),p=require('path');const w=d=>f.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?w(p.join(d,e.name)):[p.join(d,e.name).split(p.sep).join('/')]);for(const s of ['Verification Method','template_version','_meta','requirements-template'])console.log(s+': '+w('src').filter(x=>f.readFileSync(x,'utf8').includes(s)).join(','))"` | exit 0; prints exactly four lines: `Verification Method: src/template/definition.ts`, `template_version: src/template/definition.ts`, `_meta: src/template/definition.ts`, `requirements-template: src/template/definition.ts` |
| V6 | `node -e "const s=require('fs').readFileSync('src/template/validate.ts','utf8');const q=[String.fromCharCode(34),String.fromCharCode(39)];console.log(['Requirements','ID','Requirement'].flatMap(w=>q.map(c=>c+w+c)).filter(x=>s.includes(x)).length)"` | exit 0; prints `0`: no `Requirements`, `ID` or `Requirement` string literal in single or double quotes |
| V7 | the P4 command | exit 0; prints `free` |

Test count: AC1–AC6, AC8, AC11, AC12 are 9 tests. AC7 adds 2, AC9 adds 5 and AC10 adds 21, for 37 in `validate.test.ts`. With the 3 tests of `generate.test.ts`, `tests/template` holds 40. The suite grows from 13 to 50. *(Revised on 2026-11-19 after the BLOCKED report: revision 1 of this task stated 43, 46 and 56, which was an arithmetic error.)* Revision 3 adds AC14 (1 test), AC15 (1 test) and AC16 (5 tests, Table C), for a total of 44. With the 3 tests of `generate.test.ts`, `tests/template` holds 47, and the suite holds 57. Revision 4 adds AC17–AC21 (5 tests), for a total of 49. `tests/template` holds 52, and the suite holds 62.

The task is done when every command gives its expected result.

## Files

- **May create:** `src/template/validate.ts`, `tests/template/validate.test.ts`, `docs/reports/T-005-report.md`
- **May change:** nothing else

## Out of Scope

- The upload form, an upload route, error messages for the page, or any change to `src/app/`.
- Any change to `src/template/definition.ts`, `src/template/generate.ts`, `package.json`, or any dependency.
- A rule not in Table 7-1. For example, a file with no requirement rows is valid (`ok: true`, `requirements: []`), and that needs no test.
- Accepting the string `"1"` in `_meta` B1, trimming or lower-casing the headers, or normalising IDs in the returned requirements beyond trimming.
- Protection against compressed files that expand to a very large size.
- The memory exceljs uses inside `xlsx.load` for a merged range that covers a whole column (`A1:A1048576`). It is an accepted risk (spec § 8.11), and needs no check and no test.
- Rows numbered 0, or 4294967296 and above: exceljs 4.4.0 does not load them, so they need no check and no test.
- Any change to how the top-left cell of a merged range is read: it goes through `cellText` like any other cell.
