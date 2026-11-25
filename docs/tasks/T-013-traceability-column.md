# T-013: Add the `Traceability` column to the requirements template

- **Spec:** `docs/specs/2026-11-18-v1-requirements-reviewer-design.md` § 8.2 (Colonna `Traceability`), § 8.3 (V12); `docs/specs/2026-11-25-v1.1-traceability-design.md` § 7.2
- **Requirements:** FUN-001, FUN-002 (Table 7-1 V04, V12), FUN-004, IF-003
- **Depends on:** T-012

## Goal

The requirements template has a fourth column `Traceability` in column D, which the validation requires as a header, reads for V12 and for the empty-row rule, and leaves out of the returned requirements.

## Context

- One template serves every version of the application, so the engineer never changes file. V1.1 will use column D to check traceability to customer requirements. V1 has not been released, so the column joins template **version 1**. `TEMPLATE_VERSION` stays `1`, and the file name stays `requirements-template-v1.xlsx`.
- The review of V1 ignores the column: `validateUpload` does not return its value, so it never reaches the AI service (IF-003). Reading the IDs inside the cell is V1.1 work, not this task.
- Header (V04): row 1 must hold exactly `Traceability` in D1, like the other headers. A file without it gets `{ code: "V04", row: 1, column: "Traceability" }`. The existing header loop over `TEMPLATE_COLUMNS` already produces this once the column is in the definition.
- Empty rows (FUN-004): a row is ignored only when A, B, C **and D** are empty after removing leading and trailing whitespace. A row with only D filled is a requirement row, so it gets V06 (empty `ID`) and V08 (empty `Requirement`).
- V12: the length of D counts like A, B and C. Raw text as read, before trimming, in UTF-16 units (`length`), added after each cell, and validation stops at once when the total exceeds 10 000 000. D is read with the same `readCellText` as the other columns, so the rich-text cache applies.
- `tests/template/validate.test.ts` builds its files with the helper `standardFile()`, which writes headers A1–C1. Add `D1 = "Traceability"` there so that every existing test still uses a valid header.
- `tests/server/startup.test.ts` runs `npm start` (a full `next build`) and needs port 3000 free.

## Preconditions

| # | Fact | Check | Expected |
|---|------|-------|----------|
| P1 | T-012 is approved | `node -e "const l=require('fs').readFileSync('docs/tasks/INDEX.md','utf8').split('\n').find(x=>x.includes('(T-012-'));console.log(l.includes('APPROVED'))"` | exit 0; prints `true` |
| P2 | The suite passes | `npm.cmd test` | exit 0; the Vitest summary reports no failed test. Write the passed count in the report as `N`: V3 uses it |
| P3 | The template tests pass | `npx.cmd vitest run tests/template` | exit 0; the Vitest summary reports `62 passed` and no failed test |
| P4 | The template has three columns | `node -e "const s=require('fs').readFileSync('src/template/definition.ts','utf8');console.log((s.match(/header:/g) ?? []).length, s.includes('Traceability'))"` | exit 0; prints `3 false` |
| P5 | Port 3000 is free on 127.0.0.1 | `node -e "require('net').connect(3000,'127.0.0.1').on('connect',()=>{console.log('busy');process.exit(1)}).on('error',()=>console.log('free'))"` | exit 0; prints `free` |

## Acceptance Criteria

Test ids are `file > describe > it`. "Valid row 2" means row 2 = `["REQ-1", "The system shall start.", "T"]` (29 characters).

| # | When | Then | Proven by | Before |
|---|------|------|-----------|--------|
| AC1 | `generateTemplate()` is loaded with exceljs | sheet `Requirements`: A1 `ID`, B1 `Requirement`, C1 `Verification Method`, D1 `Traceability`; `actualRowCount` 1; `actualColumnCount` 4 | `tests/template/generate.test.ts > generateTemplate > writes only the headers in row 1 of Requirements` (updated: adds D1, column count 4) | fails |
| AC2 | `GET /template` on the running app | the downloaded workbook's `Requirements` D1 is `Traceability`; the other assertions of the test are unchanged | `tests/server/startup.test.ts > startup > template download > serves the template at /template` (updated: adds the D1 assertion) | fails |
| AC3 | `standardFile()` with row 2 = `["REQ-1", "The system shall start.", "T", "SYS-1, SYS-2"]` | `validateUpload` returns exactly `{ ok: true, requirements: [{ row: 2, id: "REQ-1", text: "The system shall start.", verificationMethods: ["T"] }] }` (`toEqual`) | `tests/template/validate.test.ts > validateUpload > leaves the Traceability column out of the returned requirements` | passes |
| AC4 | `standardFile()` with D1 set to `null` and valid row 2 | `{ ok: false, errors: [{ code: "V04", row: 1, column: "Traceability" }] }` | `tests/template/validate.test.ts > validateUpload > reports V04 for a missing Traceability header` | fails |
| AC5 | valid row 2; row 3 = `["", "", "", "SYS-1"]` | `{ ok: false, errors: [{ code: "V06", row: 3, column: "ID" }, { code: "V08", row: 3, column: "Requirement" }] }` | `tests/template/validate.test.ts > validateUpload > reports V06 and V08 for a row with only Traceability` | fails |
| AC6 | valid row 2; row 3 = `["", "", "", "   "]` | `{ ok: true, requirements: [{ row: 2, id: "REQ-1", text: "The system shall start.", verificationMethods: ["T"] }] }` | `tests/template/validate.test.ts > validateUpload > ignores a row whose Traceability holds only spaces` | passes |
| AC7 | valid row 2; D3 = `"x".repeat(9999971)` (total 10 000 000) | `{ ok: false, errors: [{ code: "V06", row: 3, column: "ID" }, { code: "V08", row: 3, column: "Requirement" }] }` | `tests/template/validate.test.ts > validateUpload > does not report V12 for exactly 10000000 characters with column D` | fails |
| AC8 | valid row 2; D3 = `"x".repeat(9999972)` (total 10 000 001) | `{ ok: false, errors: [{ code: "V12" }] }` | `tests/template/validate.test.ts > validateUpload > reports V12 for 10000001 characters with column D` | fails |
| AC9 | rows 3 to 5002 = ``[`REQ-${row}`, "The system shall start.", "T", long]`` with `long = "a".repeat(1000000)` | result `{ ok: false, errors: [{ code: "V12" }] }`; the `validateUpload` call, measured with `performance.now()`, takes less than 1000 ms; test time limit 15000 ms | `tests/template/validate.test.ts > validateUpload > checks 5000 rows sharing a 1000000-character Traceability within 1000 ms` | fails |

AC3 and AC6 pass before the change because today `validateUpload` reads neither D1 nor column D. They guard against returning the column, or counting a blank D as content.

## Verification

Run from the repository root.

| # | Command | Expected |
|---|---------|----------|
| V1 | `npx.cmd tsc --noEmit` | exit 0; no output |
| V2 | `npx.cmd vitest run tests/template` | exit 0; the Vitest summary reports `69 passed` and no failed test |
| V3 | `npm.cmd test` | exit 0; the Vitest summary reports `N + 7` passed (N from P2) and no failed test |
| V4 | `node -e "const s=require('fs').readFileSync('src/template/definition.ts','utf8');console.log(/TEMPLATE_VERSION = 1;/.test(s), /header: .Traceability., required: false/.test(s))"` | exit 0; prints `true true` |
| V5 | the P5 command | exit 0; prints `free` |

Test count: AC3–AC9 are 7 new tests. AC1 and AC2 update existing tests. The template tests grow from 62 to 69.

The task is done when every command gives its expected result.

## Files

- **May change:** `src/template/definition.ts`, `src/template/validate.ts`, `tests/template/generate.test.ts`, `tests/template/validate.test.ts`, `tests/server/startup.test.ts`
- **May create:** `docs/reports/T-013-report.md`

## Out of Scope

- Reading the IDs of the `Traceability` cell (separators, matching), any check on its content, or a length limit for it: that is V1.1.
- Adding the column's value to `UploadedRequirement` or to anything sent to the AI service.
- Changing `TEMPLATE_VERSION`, the template file name, the page, `src/review/`, `src/checks/`, or the expectations of existing tests other than those named in AC1 and AC2, plus the `standardFile()` helper.
