# T-025: Show the results of the last review in a table in section 4

- **Spec:** `docs/specs/2026-12-13-v1-page-and-converter-design.md` § 8.1.3 (with Claude's choices of 2026-12-14 for T-025), § 8.5 (task 2a); `docs/specs/2026-12-13-v1-page-interface-design.md` § 3.8, § 3.9 (without the `Details` column), § 3.12, § 5.3, § 5.4, § 5.6, § 8.2 (A 11, A 12, A 14a, A 15)
- **Requirements:** FUN-019 (the table), FUN-017 (NOT EVALUATED shown with no score and with C1–C3)
- **Depends on:** T-027
- **Revision:** 2. Revision 1 was BLOCKED at P2 before any change: one timing test of `tests/template/validate.test.ts` measured 596 ms and, alone, 512 ms against 500 ms. The cause is the way that test measures, not this task: T-027 fixes it first. Only the dependency, P1 and the report line in Files changed.

## Goal

When the last review is `done` with at least one result, section 4 shows a table with one row per requirement: ID, status, score, failed checks and source.

## Context

- **What exists.** `src/app/review-sections.tsx` (T-022, T-023) is the client component `ReviewSections({ missingKey })` that renders sections 3 and 4. It reads `GET /reviews`, whose `done` answer is `{ state: "done", processed, total, results }` (T-019, T-020). Today it keeps only whether `results` is empty. Section 4 is an `h2` and one `p.note`: [A 13a]–[A 13d], or, for `done` with results, `Results of the last review since the application started.` Everything T-022 and T-023 specify stays as it is, except what this task adds.
- **The data.** Each item of `results` is a `RequirementResult` (`src/review/job.ts`): `row`, `id`, `text`, `verificationMethods`, `codeChecks` (`C1`, `C2`, `C3` each `"PASS"` or `"FAIL"`, and `forbiddenTerms`), `review` (`RequirementReview` or `null`), `source` (`"memory"`, `"ai"` or `null`), `model`, `notEvaluatedReason`, `score` (integer or `null`) and `status` (`"GREEN"`, `"YELLOW"`, `"RED"`, `"NOT EVALUATED"`).
  - The component keeps the `results` array of the last `done` answer and shows it as received, with no further checks.
  - The type is imported with exactly `import type { RequirementResult } from "../review/job";`. It is the only import from `../review`: an `import type` is erased, so no server code enters the page.
- **The table.** When the shown state is `done` and `results` has at least one item, section 4 has three element children: the `h2`, the existing `p.note`, then:
  ```html
  <div class="table-region" role="region" aria-label="Results table" tabindex="0">
    <table class="table">
      <caption class="visually-hidden">Review results, one row per requirement. Use the Details button of a row to show its details.</caption>
      <thead><tr>
        <th scope="col">ID</th>
        <th scope="col" class="col-status">Status</th>
        <th scope="col" class="col-score">Score (%)</th>
        <th scope="col">Failed checks</th>
        <th scope="col" class="col-source">Source</th>
      </tr></thead>
      <tbody><!-- one tr per item of results, in the order received --></tbody>
    </table>
  </div>
  ```
  In JSX the attributes are `className`, `role`, `aria-label` and `tabIndex={0}`.
  - The caption names a `Details` button that the next task adds (spec § 8.1.3). Write it as given.
  - No element is rendered for the export button.
  - In every other state (loading, `none`, `running`, `failed`, lost, unavailable, `done` with no results), there is no table and section 4 is as today.
- **One row**, for one result:
  ```html
  <tr>
    <th scope="row"><span class="data result-id">{id}</span></th>
    <td class="col-status"><span class="badge badge--{color}">{status}</span></td>
    <td class="col-score">{score}</td>
    <td>{failed checks}</td>
    <td class="col-source">{source}</td>
  </tr>
  ```
  - `{color}` is `green` for `GREEN`, `yellow` for `YELLOW`, `red` for `RED`, `grey` for `NOT EVALUATED`. The badge text is `status` exactly.
  - `{score}` is the integer `score` as plain text (`85`). The cell is empty when `score` is `null`.
  - `{failed checks}` is the codes whose result is `"FAIL"`, in the fixed order `C1`, `C2`, `C3`, `A1`, `A2`, `A3`, `A4`, `A5`, `A6`, `A7`, `A8`, `S1`, joined by `, `.
    - `C1`–`C3` are read from `codeChecks`; `A1`–`A8` from `review.A1.result` … `review.A8.result`; `S1` from `review.S1.result`.
    - For `NOT EVALUATED`, only `C1`–`C3` are listed.
    - The order never follows the order of the keys in the received object.
    - With no failed check, the cell holds `<span class="muted">None</span>` and nothing else. Otherwise it holds only the text, with no element.
  - `{source}` is `memory` for `"memory"`, `AI` for `"ai"`, and empty for `null`.
  - All values are React text nodes: no `dangerouslySetInnerHTML`, and no value from `results` in an attribute. React's `key` for a row is `row`.
- **CSS.** `src/app/globals.css` gains these rules, before the `@media` block, each with exactly these declarations:

  | Selector | Declarations |
  |----------|--------------|
  | `.badge` | `display: inline-block;` `padding: 0.125rem var(--space-2);` `border: 1px solid;` `border-radius: var(--radius);` `font-size: var(--font-size-small);` `font-weight: 600;` `white-space: nowrap;` |
  | `.badge--red` | `background: var(--red-bg);` `color: var(--red-text);` `border-color: var(--red-line);` |
  | `.badge--yellow` | `background: var(--yellow-bg);` `color: var(--yellow-text);` `border-color: var(--yellow-line);` |
  | `.badge--green` | `background: var(--green-bg);` `color: var(--green-text);` `border-color: var(--green-line);` |
  | `.badge--grey` | `background: var(--grey-bg);` `color: var(--grey-text);` `border-color: var(--grey-line);` |
  | `.result-id` | `display: -webkit-box;` `-webkit-box-orient: vertical;` `-webkit-line-clamp: 3;` `line-clamp: 3;` `overflow: hidden;` `min-width: 8rem;` `max-width: 24rem;` |
  | `.table .col-status` | `width: 10rem;` `white-space: nowrap;` |
  | `.table .col-score` | `width: 6rem;` `text-align: right;` `font-variant-numeric: tabular-nums;` |
  | `.table .col-source` | `width: 6rem;` |
  | `.muted` | `color: var(--color-text-muted);` |

- **Fixtures of the existing tests.** In `tests/app/review-sections.test.tsx` and `tests/app/review-upload.test.tsx`, `DONE(n)` answers results that are empty objects (`{}`), which the table cannot show. In both files:
  - add, right before `DONE`, the constants `PASS`, `REVIEW` and `RESULT` below;
  - change `DONE(n)` to `async () => Response.json({ state: "done", processed: n, total: n, results: Array.from({ length: n }, (_, i) => RESULT(i + 1)) })`.

  Nothing else in those files changes, except as written under Files.
  ```ts
  const PASS = { result: "PASS", finding: null };
  const REVIEW = {
    A1: PASS, A2: PASS, A3: PASS, A4: PASS, A5: PASS, A6: PASS, A7: PASS, A8: PASS,
    S1: { result: "PASS", corrections: [] },
    suggestedRequirements: [], suggestedVerificationMethods: [], methodRationale: null,
  };
  const RESULT = (n: number) => ({
    row: n + 1, id: "REQ-" + n, text: "The system shall do task " + n + ".", verificationMethods: ["T"],
    codeChecks: { C1: "PASS", C2: "PASS", C3: "PASS", forbiddenTerms: [] },
    review: REVIEW, source: "ai", model: "fake-model", notEvaluatedReason: null, score: 100, status: "GREEN",
  });
  ```
- **Fixtures of the new test file** `tests/app/review-results.test.tsx` (`// @vitest-environment jsdom`; `afterEach`: `cleanup()`, `vi.useRealTimers()`, `vi.unstubAllGlobals()`). Each test calls `vi.useFakeTimers()` first. Do not import between test files.
  - Copy, unchanged:
    - from `tests/app/review-sections.test.tsx`: `answers`, `step`, `show`, `section3`, `section4`, `notes4`, `NONE`, `RUN`, `FAILED`, `PENDING`;
    - from `tests/app/review-upload.test.tsx`: `INVALID`, `input`, `button`, `choose`, `send`;
    - `PASS`, `REVIEW`, `RESULT` and the new `DONE` above.
  - New answers and results:
    - `FINISHED(results)` = `async () => Response.json({ state: "done", processed: results.length, total: results.length, results })`;
    - `FAIL(finding)` = `{ result: "FAIL", finding }`;
    - `GREEN_AI` = `RESULT(1)`;
    - `RED_MEMORY` = `{ ...RESULT(2), codeChecks: { C1: "FAIL", C2: "FAIL", C3: "PASS", forbiddenTerms: ["etc."] }, review: REVERSED, source: "memory", score: 42, status: "RED" }`. Here `REVERSED` = `Object.fromEntries(Object.entries({ ...REVIEW, A1: FAIL("Not quantified."), A3: FAIL("Two requirements."), A6: { result: "N/A", finding: null }, A7: FAIL("Not verifiable."), S1: { result: "FAIL", corrections: [{ wrong: "recieve", correct: "receive" }] } }).reverse())`: the same review with its keys in reverse order;
    - `NOT_EVALUATED` = `{ ...RESULT(3), verificationMethods: [], codeChecks: { C1: "PASS", C2: "FAIL", C3: "FAIL", forbiddenTerms: ["goal"] }, review: null, source: null, model: null, notEvaluatedReason: "error", score: null, status: "NOT EVALUATED" }`;
    - `YELLOW_AI` = `{ ...RESULT(4), review: { ...REVIEW, A5: FAIL("Ambiguous.") }, score: 91, status: "YELLOW" }`;
    - `NOT_EVALUATED_CLEAN` = `{ ...RESULT(5), review: null, source: null, model: null, notEvaluatedReason: "schema", score: null, status: "NOT EVALUATED" }`.
  - `file` = `new File(["x"], "requirements.xlsx")`, created in the test that uses it.
  - Helpers:
    - `region()` = `within(section4()).queryByRole("region", { name: "Results table" })`;
    - `cells()` = for each `tr` of the `tbody` of `region()`, the array of the `textContent` of its `th`, then of each of its `td`.
  - Expected rows:
    - `GREEN_AI` → `["REQ-1", "GREEN", "100", "None", "AI"]`;
    - `RED_MEMORY` → `["REQ-2", "RED", "42", "C1, C2, A1, A3, A7, S1", "memory"]`;
    - `NOT_EVALUATED` → `["REQ-3", "NOT EVALUATED", "", "C2, C3", ""]`;
    - `YELLOW_AI` → `["REQ-4", "YELLOW", "91", "A5", "AI"]`;
    - `NOT_EVALUATED_CLEAN` → `["REQ-5", "NOT EVALUATED", "", "None", ""]`.
- **Drive C:** temporary files go only in `tests/tmp/`.

## Preconditions

| # | Fact | Check | Expected |
|---|------|-------|----------|
| P1 | T-027 is approved | `node -e "console.log(require('fs').readFileSync('docs/tasks/INDEX.md','utf8').split('\n').find(x=>x.includes('(T-027-')).includes('APPROVED'))"` | exit 0; prints `true` |
| P2 | The suite passes | `npm.cmd test` | exit 0; the Vitest summary reports `Test Files  17 passed (17)` and `Tests  342 passed (342)` |
| P3 | `src/review/job.ts` exports `RequirementResult` with the fields of the Context | `node -e "const s=require('fs').readFileSync('src/review/job.ts','utf8').split(String.fromCharCode(34)).join('');console.log(['export type RequirementResult = {','  row: number;','  id: string;','  codeChecks: CodeCheckResults;','  review: RequirementReview \| null;','  source: memory \| ai \| null;','  score: number \| null;','  status: GREEN \| YELLOW \| RED \| NOT EVALUATED;'].map(x=>s.includes(x)).join(' '))"` | exit 0; prints `true true true true true true true true` |
| P4 | Both existing test files have the empty-result `DONE`, the component imports nothing from `../review`, and the new test file does not exist | `node -e "const f=require('fs');const d='results: Array.from({ length: n }, () => ({})),';console.log(f.readFileSync('tests/app/review-sections.test.tsx','utf8').includes(d), f.readFileSync('tests/app/review-upload.test.tsx','utf8').includes(d), f.readFileSync('src/app/review-sections.tsx','utf8').includes('../review'), f.existsSync('tests/app/review-results.test.tsx'))"` | exit 0; prints `true true false false` |
| P5 | Port 3000 is free on 127.0.0.1 | `node -e "require('net').connect(3000,'127.0.0.1').on('connect',()=>{console.log('busy');process.exit(1)}).on('error',()=>console.log('free'))"` | exit 0; prints `free` |

In P3 and its expected output, `\|` stands for `|`: it is escaped only because it sits in a table.

## Acceptance Criteria

Tests are `tests/app/review-results.test.tsx > review results > <name>` unless the row says otherwise.

| # | When | Then | Proven by | Before |
|---|------|------|-----------|--------|
| AC1 | `answers(FINISHED([GREEN_AI, RED_MEMORY, NOT_EVALUATED]))`; `show()` | The tag names of `section4().children` are `["H2", "P", "DIV"]`. `notes4()` equals `["Results of the last review since the application started."]`. `region()` is `section4().children[2]`, with the class `table-region` and `tabindex` `"0"`. It holds one `table` with the class `table`, whose `caption` has the text `"Review results, one row per requirement. Use the Details button of a row to show its details."` and the class `visually-hidden`. The texts of the `th[scope=col]` are `["ID", "Status", "Score (%)", "Failed checks", "Source"]`. `cells()` equals the expected rows of `GREEN_AI`, `RED_MEMORY`, `NOT_EVALUATED`, in this order. Each `tbody tr` has as first child a `th` with `scope` `"row"` | `shows the results of a finished review` | fails |
| AC2 | `answers(FINISHED([GREEN_AI, YELLOW_AI, RED_MEMORY, NOT_EVALUATED]))`; `show()` | In each `tbody tr`, the second cell has exactly one element child, a `SPAN`. Its `className` is, row by row, `"badge badge--green"`, `"badge badge--yellow"`, `"badge badge--red"`, `"badge badge--grey"`, and its text is `"GREEN"`, `"YELLOW"`, `"RED"`, `"NOT EVALUATED"` | `shows the status as a badge` | fails |
| AC3 | `answers(FINISHED([RED_MEMORY, YELLOW_AI, NOT_EVALUATED, NOT_EVALUATED_CLEAN, GREEN_AI]))`; `show()` | The fourth cell of each row has the texts `["C1, C2, A1, A3, A7, S1", "A5", "C2, C3", "None", "None"]`. In rows 4 and 5 it has exactly one element child, a `SPAN` with `className` `"muted"`. In rows 1–3 it has no element child | `lists the failed checks in a fixed order` | fails |
| AC4 | `answers(FINISHED([YELLOW_AI]))`; `show()` | In `thead`, the `th` texts `Status`, `Score (%)`, `Source` have the `className` `"col-status"`, `"col-score"`, `"col-source"`, and the `th` texts `ID` and `Failed checks` have no class. In the row, the `th` has exactly one element child, a `SPAN` with `className` `"data result-id"` and text `"REQ-4"`. The `td` have the `className` `["col-status", "col-score", "", "col-source"]` | `marks the cells for the column styles` | fails |
| AC5 | `answers(FINISHED([{ ...RESULT(1), id: "<b>x</b>" }, { ...RESULT(2), id: "\u202eabc" }]))`; `show()` | The first item of the two rows of `cells()` is `"<b>x</b>"` and `"\u202eabc"`. `section4().querySelector("b")` is `null` | `shows the values from the file as text` | fails |
| AC6 | for each of `NONE`, `RUN(1, 12)`, `FAILED(2, 12)`, `DONE(0)`, `PENDING`: `answers(it)`; `show()`; then `cleanup()` | `region()` is `null`, and `section4().querySelector("table")` is `null`. For `DONE(0)`, the tag names of `section4().children` are `["H2", "P"]` | `shows no table without results` | passes |
| AC7 | `answers(RUN(1, 2), FINISHED([GREEN_AI, YELLOW_AI]))`; `show()` | `region()` is `null`. After `step(1000)`: `cells()` equals the expected rows of `GREEN_AI` and `YELLOW_AI` | `shows the results when a running review ends` | fails |
| AC8 | `answers(FINISHED([GREEN_AI, YELLOW_AI, NOT_EVALUATED]), INVALID([{ code: "V02" }], 1))`; `show()`; `choose(file)`; `send()` | `section3().querySelector("#outcome .notice--error")` is not `null`, and `cells()` equals the expected rows of `GREEN_AI`, `YELLOW_AI`, `NOT_EVALUATED` | `keeps the results after a rejected file` | fails |
| AC9 | `src/app/globals.css` is read, and only the part before `@media` is checked | each selector of the Context CSS table is found with `ruleBlock`, and its block contains each declaration of its row | `tests/app/styles.test.ts > globals.css > defines the results rules` | fails |
| AC10 | the tests of `tests/app/review-sections.test.tsx`, `tests/app/review-upload.test.tsx`, `tests/app/page.test.tsx` and the other tests of `tests/app/styles.test.ts`, with the new `DONE` | they pass with their assertions unchanged (V3) | `npx.cmd vitest run tests/app` | passes |
| AC11 | the component's imports | exactly one import from `../review`, and it is `import type { RequirementResult } from "../review/job";` (V7) | V7 | fails |
| AC12 | the app is built and started | `tests/server/startup.test.ts` passes 18 tests, and `/` is not in the prerender manifest (V4, V6) | V4, V6 | passes |

AC6 passes before the change because no table exists yet. It must keep passing.

## Verification

Run from the repository root.

| # | Command | Expected |
|---|---------|----------|
| V1 | `npx.cmd tsc --noEmit` | exit 0; no output |
| V2 | `npx.cmd vitest run tests/app/review-results.test.tsx` | exit 0; the Vitest summary reports `Tests  8 passed (8)` |
| V3 | `npx.cmd vitest run tests/app` | exit 0; the Vitest summary reports `Test Files  5 passed (5)` and `Tests  48 passed (48)` |
| V4 | `npx.cmd vitest run tests/server/startup.test.ts` | exit 0; the Vitest summary reports `Tests  18 passed (18)` |
| V5 | `npm.cmd test` | exit 0; the Vitest summary reports `Test Files  18 passed (18)` and `Tests  351 passed (351)` |
| V6 | `node -e "console.log(Object.keys(require('./.next/prerender-manifest.json').routes).includes('/'))"`, after V5 | exit 0; prints `false` |
| V7 | `node -e "const s=require('fs').readFileSync('src/app/review-sections.tsx','utf8');console.log(s.includes('import type { RequirementResult } from ' + String.fromCharCode(34) + '../review/job' + String.fromCharCode(34) + ';'), s.split('../review').length - 1)"` | exit 0; prints `true 1` |
| V8 | `node -e "const f=require('fs');console.log(f.existsSync('data'), f.existsSync('tests/tmp') ? f.readdirSync('tests/tmp').length : 0)"`, after V5 | exit 0; prints `false 0` |
| V9 | the P5 command, after V5 | exit 0; prints `free` |

Test count: 8 tests in the new file and 1 new style test. `tests/app` goes from 39 to 48 tests and from 4 to 5 files; the suite goes from 342 to 351 tests and from 17 to 18 files.

Run P2, V4 and V5 when the computer runs no other heavy work (spec V1 § 8.10). If the only failure of one of them is `tests/server/startup.test.ts` with `JavaScript heap out of memory` during `next build` (`docs/ecss/TR.md` § 5.2, PB-9), close other programs and run it once more, recording both runs in the report. The same applies when the only failure of P2 or V5 is one test of `tests/template/validate.test.ts` and `npx.cmd vitest run tests/template/validate.test.ts` then passes (`Tests  66 passed (66)`). Record the failing test name and both runs in the report.

The task is done when every command gives its expected result.

## Files

- **May create:**
  - `tests/app/review-results.test.tsx`
- **May change:**
  - `docs/reports/T-025-report.md`, raising its revision to 2
  - `src/app/review-sections.tsx`
  - `src/app/globals.css`: the rules of the Context CSS table only
  - `tests/app/review-sections.test.tsx`: the `DONE` fixture and the new `PASS`, `REVIEW`, `RESULT` constants only
  - `tests/app/review-upload.test.tsx`: the `DONE` fixture and the new `PASS`, `REVIEW`, `RESULT` constants only
  - `tests/app/styles.test.ts`: the new test only

## Out of Scope

- The `Details` column, its button, the details panel, the open row background, and the differences in the suggested requirement: they belong to the next two tasks.
- The export button, the clear memory control, section 2.
- Sorting, filtering or paging the table.
- Any change to what T-022 and T-023 specify, other than the table in section 4.
- Any change to `src/server/`, `src/review/`, the routes, `src/proxy.ts`, `src/template/`, `src/app/page.tsx`, `layout.tsx`, the dependencies, or the assertions of any existing test.
