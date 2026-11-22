# T-004: Serve the requirements template for download

- **Spec:** `docs/specs/2026-11-18-v1-requirements-reviewer-design.md` § 8.2, § 8.10
- **Requirements:** FUN-001, DES-002
- **Depends on:** T-003

## Goal

`GET /template` returns the `.xlsx` file `requirements-template-v1.xlsx`, generated from a single template definition module. The page links to it.

## Context

- **Why one definition:** the columns, the sheet names and the template version are defined once, in `src/template/definition.ts`. Template generation (this task), file validation (T-005) and export (a later task) all read them from there. Adding a column later means changing that one module.
- **The definition module** `src/template/definition.ts` exports exactly these names and values:

  ```ts
  export const TEMPLATE_VERSION = 1;
  export const TEMPLATE_FILE_NAME = `requirements-template-v${TEMPLATE_VERSION}.xlsx`;
  export const REQUIREMENTS_SHEET = "Requirements";
  export const META_SHEET = "_meta";
  export const TEMPLATE_VERSION_KEY = "template_version";
  export const TEMPLATE_COLUMNS = [
    { header: "ID", required: true },
    { header: "Requirement", required: true },
    { header: "Verification Method", required: false },
  ] as const;
  ```

  No other file in `src/` contains the strings `Verification Method`, `template_version`, `_meta` or `requirements-template`. V5 checks this. Every other module imports the constants.
- **The generator** `src/template/generate.ts` exports `generateTemplate(): Promise<ArrayBuffer>`. It builds the workbook with exceljs from the constants of the definition module:
  - sheet `Requirements` first. Row 1 holds the `header` of each entry of `TEMPLATE_COLUMNS`, in order, starting at column A.
  - sheet `_meta` second. A1 holds `template_version`. B1 holds the number `1`, not the string `"1"`.
  - nothing else: no other rows, no example data, no styling, no column widths, no data validation, no other sheets.

  It returns the result of `workbook.xlsx.writeBuffer()`. Its exceljs type, `ExcelJS.Buffer`, extends `ArrayBuffer`, so `new Response(...)` accepts it.
- **The route** `src/app/template/route.ts` exports `async function GET()`. It returns `new Response(<the generateTemplate result>, { status: 200, headers })`, with these two headers:
  - `Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`
  - `Content-Disposition: attachment; filename="requirements-template-v1.xlsx"`, built from `TEMPLATE_FILE_NAME`

  `src/proxy.ts` already applies the `Host` check to this route. Do not touch it.
- **The page** `src/app/page.tsx` renders exactly this, with a plain `<a>` and not `next/link`:

  ```tsx
  <main>
    <h1>Requirements Reviewer</h1>
    <a href="/template">Download template</a>
  </main>
  ```

  Use a plain `<a>` because `next/link` would try client-side navigation to a route that returns a file.
- **The dependency:** install exceljs with exactly `npm.cmd install --save-exact exceljs@4.4.0`. That command is the only change allowed to `package.json` and `package-lock.json`. Import it as `import ExcelJS from "exceljs";`. exceljs ships its own types.
- **Unit tests** go in `tests/template/generate.test.ts`, in a `describe('generateTemplate', …)` block. They call `generateTemplate()` and load the result with `new ExcelJS.Workbook().xlsx.load(...)`.
- **Server tests** go in `tests/server/startup.test.ts`, inside the existing `describe('startup', …)` block, in a nested `describe('template download', …)`. They use the server the file already starts. Do not start a second server. Node's `fetch` to `http://127.0.0.1:3000/...` sends `Host: 127.0.0.1:3000`, which the proxy accepts.
- **Tests assert literal values.** They do not import `src/template/definition.ts`. A test that compares the output with the constants it was built from proves nothing.
- **Commands on this machine:** use `npm.cmd` and `npx.cmd`. Do not run `next dev`.

## Preconditions

| # | Fact | Check | Expected |
|---|------|-------|----------|
| P1 | The suite passes | `npm.cmd test` | exit 0; the Vitest summary reports `8 passed` and no failed test |
| P2 | exceljs is not installed | `node -e "console.log(require('fs').existsSync('node_modules/exceljs'))"` | exit 0; prints `false` |
| P3 | None of the new folders exists | `node -e "const f=require('fs');console.log(['src/template','src/app/template','tests/template'].some(p=>f.existsSync(p)))"` | exit 0; prints `false` |
| P4 | The page renders only the title | `node -e "console.log(require('fs').readFileSync('src/app/page.tsx','utf8').trim())"` | exit 0; prints exactly the three lines `export default function Home() {`, `  return <h1>Requirements Reviewer</h1>;`, `}` |
| P5 | Port 3000 is free on 127.0.0.1 | `node -e "require('net').connect(3000,'127.0.0.1').on('connect',()=>{console.log('busy');process.exit(1)}).on('error',()=>console.log('free'))"` | exit 0; prints `free` |

## Acceptance Criteria

Unit test ids are `tests/template/generate.test.ts::generateTemplate > <name>`. Server test ids are `tests/server/startup.test.ts::startup > template download > <name>`.

| # | When | Then | Test name | Before |
|---|------|------|-----------|--------|
| AC1 | the `generateTemplate()` result is loaded with exceljs | the worksheet names, in order, equal `["Requirements", "_meta"]` | `contains the sheets Requirements and _meta in this order` | fails |
| AC2 | the same, sheet `Requirements` | A1 is `"ID"`, B1 is `"Requirement"`, C1 is `"Verification Method"`; `actualRowCount` is `1`; `actualColumnCount` is `3` | `writes only the headers in row 1 of Requirements` | fails |
| AC3 | the same, sheet `_meta` | A1 is `"template_version"`; B1 is the number `1` (`toBe(1)`); `actualRowCount` is `1`; `actualColumnCount` is `2` | `writes only template_version 1 in _meta` | fails |
| AC4 | `GET http://127.0.0.1:3000/template` | status `200`; header `content-type` exactly `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`; header `content-disposition` exactly `attachment; filename="requirements-template-v1.xlsx"`; the body, loaded with exceljs, has worksheet names `["Requirements", "_meta"]` and `Requirements` A1, B1, C1 equal to `"ID"`, `"Requirement"`, `"Verification Method"` | `serves the template at /template` | fails |
| AC5 | `GET http://127.0.0.1:3000/` | status `200`; the body contains the exact string `<a href="/template">Download template</a>` | `links the template from the page` | fails |
| AC6 | the 8 existing tests run | all pass, unchanged | V4 | passes |

AC4 fails before the change because the path has no route: the status is `404`.

## Verification

Run from the repository root.

| # | Command | Expected |
|---|---------|----------|
| V1 | `node -e "console.log(require('./package.json').dependencies.exceljs)"` | exit 0; prints `4.4.0` |
| V2 | `npx.cmd tsc --noEmit` | exit 0; no output |
| V3 | `npx.cmd vitest run tests/template/generate.test.ts` | exit 0; the Vitest summary reports `3 passed` and no failed test |
| V4 | `npm.cmd test` | exit 0; the Vitest summary reports `13 passed` and no failed test |
| V5 | `node -e "const f=require('fs'),p=require('path');const w=d=>f.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?w(p.join(d,e.name)):[p.join(d,e.name).split(p.sep).join('/')]);for(const s of ['Verification Method','template_version','_meta','requirements-template'])console.log(s+': '+w('src').filter(x=>f.readFileSync(x,'utf8').includes(s)).join(','))"` | exit 0; prints exactly four lines: `Verification Method: src/template/definition.ts`, `template_version: src/template/definition.ts`, `_meta: src/template/definition.ts`, `requirements-template: src/template/definition.ts` |
| V6 | `node -e "console.log(JSON.stringify(require('./package.json').scripts))"` | exit 0; prints exactly `{"start":"next build && next start --hostname 127.0.0.1 --port 3000","test":"vitest run"}` |
| V7 | the P5 command | exit 0; prints `free` |

The task is done when every command gives its expected result.

## Files

- **May create:** `src/template/definition.ts`, `src/template/generate.ts`, `src/app/template/route.ts`, `tests/template/generate.test.ts`, `docs/reports/T-004-report.md`
- **May change:**
  - `src/app/page.tsx`
  - `tests/server/startup.test.ts`, only by adding the `describe('template download', …)` block and the imports it needs
  - `package.json` and `package-lock.json`, only through `npm.cmd install --save-exact exceljs@4.4.0`

## Out of Scope

- Example rows, styling, column widths, frozen panes or drop-down lists in the template.
- Reading or validating an uploaded file: that is T-005.
- Any change to `src/proxy.ts`, `src/app/layout.tsx`, `tsconfig.json`, `vitest.config.ts`, or the scripts of `package.json`.
- A `next.config.ts`, a route segment config (`dynamic`, `revalidate`), or any other dependency.
- Changes to the 8 existing tests or to their `beforeAll` and `afterAll`.
