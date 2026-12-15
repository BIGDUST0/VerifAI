# T-028: Open the details of a requirement from its row in the results table

- **Spec:** `docs/specs/2026-12-13-v1-page-and-converter-design.md` § 8.1.3 (with Claude's choices of 2026-12-15 for T-028), § 8.5 (task 2b); `docs/specs/2026-12-13-v1-page-interface-design.md` § 2.2 (details panel, tables), § 3.9 (`Details` column, open row), § 3.10, § 3.11 (without § 3.11.1), § 4.7, § 5.4, § 5.6, § 7 (T4, T5), § 8.2 (A 10, A 11, A 15)
- **Requirements:** FUN-019 (the details), FUN-012, FUN-013
- **Depends on:** T-025

## Goal

Each row of the results table has a button that opens and closes a panel with the details of its requirement.

## Context

- **What exists.** `src/app/review-sections.tsx` renders the results table of T-025 for a `done` review with results: five columns, one `tr` per `RequirementResult` (`src/review/job.ts`). The shape of `review` is `RequirementReview` (`src/review/response.ts`). Everything T-022, T-023 and T-025 specify stays as it is, except what this task changes.
- **Where the code goes.** The panel is a component in the new file `src/app/result-details.tsx`. The list of failed checks is computed by one function, used by both the `Failed checks` cell and the panel. Both files import from `../review` only `import type { RequirementResult } from "../review/job";`, written exactly so, and nothing from `../checks`: an `import type` is erased, so no server code enters the page.
- **The `Details` column** is the first of the table:
  - header: `<th scope="col" class="col-details"><span class="visually-hidden">Details</span></th>`;
  - cell, the first child of each requirement row, before its `th`:
    ```html
    <td class="col-details"><button type="button" class="details-button" aria-expanded="false" aria-controls="details-{row}"><span aria-hidden="true">▸</span><span class="visually-hidden">Details</span></button></td>
    ```
    `{row}` is the `row` of the result. When the row is open, `aria-expanded` is `"true"` and the triangle is `▾` (U+25BE) instead of `▸` (U+25B8).
- **Opening and closing.** A click on the button opens the row if it is closed and closes it if it is open. Enter and Space work because it is a native button: no key handler. The same button element stays in the page, so the focus stays on it. Several rows can be open together.
  - Every `done` answer of `GET /reviews` closes all the rows, also when the state before it was already `done` (after a 409).
  - An upload that is refused leaves the open rows open.
- **The panel.** The `tr` of an open requirement has the class `row--open`. Right after it comes:
  ```html
  <tr class="row--open"><td colspan="6" class="details-cell" id="details-{row}"><dl class="details">…</dl></td></tr>
  ```
  The `tr` of a closed requirement has no class, and no panel is rendered for it.
- **The fields.** Each field is one `dt` followed by one `dd`, both direct children of the `dl`, in this order. A field whose condition is false is not rendered.

  | `dt` | When | `dd` |
  |------|------|------|
  | `ID` | always | `<dd class="data">{id}</dd>` |
  | `Requirement` | always | `<dd class="data">{text}</dd>` |
  | `Not evaluated` | `notEvaluatedReason` is not `null` | the text of Table A, one space, then `It is not stored in the verdict memory: the next review sends it to the AI again.` |
  | `Failed checks` | always | `<ul>` with one `<li>` per failed check, `{code}: {explanation}` (Table B), in the order of the `Failed checks` cell. With none: `<span class="muted">None</span>` and nothing else |
  | `Suggested requirement` | `status` is `RED` or `YELLOW`, and `review.suggestedRequirements` is not empty | one `<div>` per text. When `review.A3.result` is `"FAIL"`: `{id}.{n} {text}`, with `n` from 1. Otherwise: `{text}` |
  | `Declared verification method` | always | `verificationMethods` joined by `, `. With none: `<span class="muted">None</span>` and nothing else |
  | `Suggested verification method` | `review.suggestedVerificationMethods` is not empty | its letters joined by `, ` |
  | `Method rationale` | `review.methodRationale` is not `null` | `<dd class="data">{methodRationale}</dd>` |

  **Table A, reasons:**

  | `notEvaluatedReason` | Text |
  |----------------------|------|
  | `schema` | `The AI response could not be read: it was incomplete or not in the expected format.` |
  | `rule` | `The AI response for this requirement was inconsistent (for example, a failed check without an explanation) and was discarded.` |
  | `error` | `The AI service could not be reached, or it returned an error, after repeated attempts.` |
  | `refusal` | `The AI model declined to review this requirement.` |

  **Table B, explanations:**

  | Code | Explanation |
  |------|-------------|
  | `C1` | `The text does not contain "shall".` |
  | `C2` | `Forbidden terms: {terms}.`, with `codeChecks.forbiddenTerms` joined by `, ` |
  | `C3` | `No verification method declared.` |
  | `A1`–`A8` | the `finding` of the check |
  | `S1` | each item of `review.S1.corrections` as `{wrong} → {correct}` (space, U+2192, space), joined by `; ` |

- **Values from the file or from the AI** are React text nodes: no `dangerouslySetInnerHTML`, and none of them in an attribute. Where the table above gives no `dd class="data"`, each one is the only content of its own `<bdi class="data">`: each finding, each `wrong`, each `correct`, each suggested text, and the `{id}` of each prefix. The `.{n} ` after the `{id}` is outside the `bdi`. Forbidden terms and method letters come from fixed lists of the application and need no element.
- **CSS.** `src/app/globals.css` changes so:
  - `.table` gains `width: 100%;`, as interface § 2.2 requires. Claude left it out of T-023 and T-025. Without it an open panel widens the table. It applies to the errors table too.
  - these rules are added before the `@media` block, each with exactly these declarations:

    | Selector | Declarations |
    |----------|--------------|
    | `.table .col-details` | `width: 2.5rem;` |
    | `.table .row--open` | `background: var(--color-surface-subtle);` |
    | `.table .details-cell` | `padding: 0;` |
    | `.details-button` | `width: 2rem;` `height: 2rem;` `padding: 0;` `border: 1px solid var(--color-border-strong);` `border-radius: var(--radius);` `background: transparent;` `color: var(--color-text);` `font-family: inherit;` `font-size: var(--font-size-base);` |
    | `.details-button:hover` | `background: var(--color-surface-subtle);` |
    | `.details` | `display: grid;` `grid-template-columns: 14rem minmax(0, 1fr);` `gap: var(--space-2) var(--space-4);` `margin: 0;` `padding: var(--space-3) var(--space-4);` |
    | `.details dt` | `font-weight: 600;` |
    | `.details dd` | `margin: 0;` `max-width: 80ch;` |
    | `.details ul` | `margin: 0;` `padding: 0;` `list-style: none;` |

  - inside the existing `@media (max-width: 47.99rem)` block, after `.page`: `.table` with `min-width: 40rem;`, and `.details` with `grid-template-columns: minmax(0, 1fr);`. The file keeps one `@media`.
- **Existing tests.** The new first column changes what `tests/app/review-results.test.tsx` reads. Change only these seven places:
  1. `cells()`: `row.querySelectorAll("td")` becomes `row.querySelectorAll("td:not(.col-details)")`.
  2. `shows the results of a finished review`: the expected header texts become `["Details", "ID", "Status", "Score (%)", "Failed checks", "Source"]`.
  3. Same test: the two assertions on `row.firstElementChild` become three: `row.children[0].className` is `"col-details"`, `row.children[1].tagName` is `"TH"`, and the `scope` of `row.children[1]` is `"row"`.
  4. `shows the status as a badge`: `row.children[1]` becomes `row.children[2]`.
  5. `lists the failed checks in a fixed order`: `row.children[3]` becomes `row.children[4]`.
  6. `marks the cells for the column styles`: the expected headers gain `["Details", "col-details"]` as first item.
  7. Same test: the expected `td` classes become `["col-details", "col-status", "col-score", "", "col-source"]`.
- **The new test file** `tests/app/result-details.test.tsx` starts with `// @vitest-environment jsdom`, has the same `afterEach` as `review-results.test.tsx`, and one `describe("result details", …)`. Each test calls `vi.useFakeTimers()` first. Do not import between test files.
  - Copy, unchanged: from `tests/app/review-results.test.tsx`: `PASS`, `REVIEW`, `RESULT`, `answers`, `step`, `show`, `section3`, `section4`, `INVALID`, `input`, `button`, `choose`, `send`, `FINISHED`, `FAIL`, `region`, `bodyRows`; from `tests/app/review-upload.test.tsx`: `CONFLICT`.
  - New fixtures (`RESULT(n)` has `row` `n + 1` and `id` `REQ-n`):
    ```ts
    const SPLIT = {
      ...RESULT(1), text: "Line one etc.\nline two goal", verificationMethods: [],
      codeChecks: { C1: "FAIL", C2: "FAIL", C3: "FAIL", forbiddenTerms: ["etc.", "goal"] },
      review: {
        ...REVIEW, A1: FAIL("Not quantified."), A3: FAIL("Two requirements."), A8: { result: "N/A", finding: null },
        S1: { result: "FAIL", corrections: [{ wrong: "recieve", correct: "receive" }, { wrong: "teh", correct: "the" }] },
        suggestedRequirements: ["The system shall start.", "The system shall stop."],
        suggestedVerificationMethods: ["T", "A"], methodRationale: "A test shows the time.",
      },
      score: 30, status: "RED",
    };
    const SINGLE = {
      ...RESULT(2), verificationMethods: ["T", "A"],
      review: { ...REVIEW, A5: FAIL("Ambiguous."), suggestedRequirements: ["The system shall stop within 2 s."] },
      source: "memory", score: 91, status: "YELLOW",
    };
    const GREEN_FIX = {
      ...RESULT(3),
      review: {
        ...REVIEW, S1: { result: "FAIL", corrections: [{ wrong: "teh", correct: "the" }] },
        suggestedRequirements: ["The system shall do the task."],
      },
      score: 95,
    };
    const UNREVIEWED = (n: number, reason: string) => ({
      ...RESULT(n), verificationMethods: [], codeChecks: { C1: "PASS", C2: "PASS", C3: "FAIL", forbiddenTerms: [] },
      review: null, source: null, model: null, notEvaluatedReason: reason, score: null, status: "NOT EVALUATED",
    });
    ```
  - Helpers:
    - `buttons()` = `within(region()!).getAllByRole("button", { name: "Details" })`;
    - `panel(row)` = `document.getElementById("details-" + row)`;
    - `fields(row)` = for each `dt` of `panel(row)`, the array of its text followed by the texts of its `dd`: the `textContent` of each `li` and `div` in the `dd`, or, when there are none, the `textContent` of the `dd`. The `dd` is the `nextElementSibling` of the `dt`.
  - `file` = `new File(["x"], "requirements.xlsx")`, created in the test that uses it.
- **Drive C:** temporary files go only in `tests/tmp/`.

## Preconditions

| # | Fact | Check | Expected |
|---|------|-------|----------|
| P1 | T-025 is approved | `node -e "console.log(require('fs').readFileSync('docs/tasks/INDEX.md','utf8').split('\n').find(x=>x.includes('(T-025-')).includes('APPROVED'))"` | exit 0; prints `true` |
| P2 | The suite passes | `npm.cmd test` | exit 0; the Vitest summary reports `Test Files  18 passed (18)` and `Tests  351 passed (351)` |
| P3 | The new files do not exist, the table has no `Details` column, and `.table` has no width | `node -e "const f=require('fs');console.log(f.existsSync('src/app/result-details.tsx'), f.existsSync('tests/app/result-details.test.tsx'), f.readFileSync('src/app/review-sections.tsx','utf8').includes('col-details'), /\.table \{[^}]*width/.test(f.readFileSync('src/app/globals.css','utf8')))"` | exit 0; prints `false false false false` |
| P4 | Port 3000 is free on 127.0.0.1 | `node -e "require('net').connect(3000,'127.0.0.1').on('connect',()=>{console.log('busy');process.exit(1)}).on('error',()=>console.log('free'))"` | exit 0; prints `free` |

## Acceptance Criteria

Tests are `tests/app/result-details.test.tsx > result details > <name>` unless the row says otherwise.

| # | When | Then | Proven by | Before |
|---|------|------|-----------|--------|
| AC1 | `answers(FINISHED([SPLIT, SINGLE]))`; `show()`; `const first = buttons()[0]`; `first.focus()`; click `first`; click `first` again | At the start: `buttons()` has 2 items. `first` has `type` `"button"`, `className` `"details-button"`, `aria-controls` `"details-2"`, `aria-expanded` `"false"`. The text of its `[aria-hidden="true"]` is `"▸"` and the text of its `.visually-hidden` is `"Details"`. `panel(2)` is `null`. After the first click: `aria-expanded` is `"true"` and the triangle `"▾"`. `buttons()[0]` is `first`, and `document.activeElement` is `first`. `bodyRows()` has 3 rows with the `className` `["row--open", "row--open", ""]`. The only child of the second row is `panel(2)`, a `TD` with `colspan` `"6"` and `className` `"details-cell"`, whose only child is a `DL` with `className` `"details"`. After the second click: `"false"`, `"▸"`, `panel(2)` is `null`, and the `className` of `bodyRows()` is `["", ""]` | `opens and closes the details of a row` | fails |
| AC2 | `answers(FINISHED([SPLIT, SINGLE]))`; `show()`; click both `buttons()`; click `buttons()[0]` | After the two clicks `panel(2)` and `panel(3)` are not `null`. After the third, `panel(2)` is `null` and `panel(3)` is not | `keeps several rows open` | fails |
| AC3 | `answers(FINISHED([SPLIT]))`; `show()`; open the row | `fields(2)` equals Table C. `panel(2).querySelector("p")` is `null` | `shows every field of a split requirement` | fails |
| AC4 | `answers(FINISHED([SINGLE]))`; `show()`; open the row | `fields(3)` equals `[["ID", "REQ-2"], ["Requirement", "The system shall do task 2."], ["Failed checks", "A5: Ambiguous."], ["Suggested requirement", "The system shall stop within 2 s."], ["Declared verification method", "T, A"]]` | `shows one suggested requirement without a prefix` | fails |
| AC5 | `answers(FINISHED([RESULT(1), GREEN_FIX]))`; `show()`; open both rows | `fields(2)` equals `[["ID", "REQ-1"], ["Requirement", "The system shall do task 1."], ["Failed checks", "None"], ["Declared verification method", "T"]]`. `fields(4)` equals `[["ID", "REQ-3"], ["Requirement", "The system shall do task 3."], ["Failed checks", "S1: teh → the"], ["Declared verification method", "T"]]` | `shows no suggested requirement for a green requirement` | fails |
| AC6 | `answers(FINISHED([UNREVIEWED(1, "schema"), UNREVIEWED(2, "rule"), UNREVIEWED(3, "error"), UNREVIEWED(4, "refusal")]))`; `show()`; open the four rows | for n = 1 to 4, `fields(n + 1)` equals `[["ID", "REQ-n"], ["Requirement", "The system shall do task n."], ["Not evaluated", <the text of Table A for the reason> + " It is not stored in the verdict memory: the next review sends it to the AI again."], ["Failed checks", "C3: No verification method declared."], ["Declared verification method", "None"]]`. The test writes the four texts of Table A in full | `shows why a requirement was not evaluated` | fails |
| AC7 | `answers(FINISHED([HOSTILE]))`, where `HOSTILE` is `SPLIT` with `id` `"<b>id</b>"`, `text` `"<i>text</i>"`, and in `review`: `A3` `FAIL("<script>alert(1)</script>")`, `S1` with the one correction `{ wrong: "<u>wrong</u>", correct: "<s>correct</s>" }`, `suggestedRequirements` `["<em>one</em>", "<q>two</q>"]`, `methodRationale` `"<a>why</a>"`; `show()`; open the row | The `textContent` of the `.data` elements of `panel(2)` include each of these eight values as a whole, and `"<b>id</b>"` exactly 3 times. `section4().querySelector("b, i, script, u, s, em, q, a")` is `null` | `shows the details as text` | fails |
| AC8 | `answers(FINISHED([SPLIT, SINGLE]), CONFLICT, FINISHED([GREEN_FIX, SINGLE]))`; `show()`; open both rows; `choose(file)`; `send()` | The text of the `th` of each of `bodyRows()` is `["REQ-3", "REQ-2"]`. The `aria-expanded` of `buttons()` are `["false", "false"]`. `region().querySelector("dl")` is `null` | `closes every row when new results arrive` | fails |
| AC9 | `answers(FINISHED([SPLIT, SINGLE]), INVALID([{ code: "V02" }], 1))`; `show()`; click `buttons()[1]`; `choose(file)`; `send()` | `section3().querySelector("#outcome .notice--error")` is not `null`. The `aria-expanded` of `buttons()` are `["false", "true"]`, and `panel(3)` is not `null` | `keeps the open rows after a rejected file` | fails |
| AC10 | `src/app/globals.css` is read | Before `@media`: `.table` contains `width: 100%;`, and each selector of the Context CSS table is found with `ruleBlock` and contains each declaration of its row. After `@media`: the block of `.table` contains `min-width: 40rem;` and the block of `.details` contains `grid-template-columns: minmax(0, 1fr);` | `tests/app/styles.test.ts > globals.css > defines the details rules` | fails |
| AC11 | `tests/app/review-results.test.tsx` runs with the seven changes of Context | its 8 tests pass (V3) | V3 | 4 fail: `shows the results of a finished review`, `shows the status as a badge`, `lists the failed checks in a fixed order`, `marks the cells for the column styles`. The other 4 pass |
| AC12 | the other existing tests of `tests/app` run, unchanged | they pass (V3) | V3 | passes |
| AC13 | the imports of the two component files | in each, exactly one import from `../review`, the one of Context, and none from `../checks` (V6) | V6 | fails: `result-details.tsx` does not exist |
| AC14 | the app is built and started | `tests/server/startup.test.ts` passes its 18 tests (V4) | V4 | passes |

**Table C, `fields(2)` of AC3:**

```ts
[
  ["ID", "REQ-1"],
  ["Requirement", "Line one etc.\nline two goal"],
  ["Failed checks",
    "C1: The text does not contain \"shall\".",
    "C2: Forbidden terms: etc., goal.",
    "C3: No verification method declared.",
    "A1: Not quantified.",
    "A3: Two requirements.",
    "S1: recieve → receive; teh → the"],
  ["Suggested requirement", "REQ-1.1 The system shall start.", "REQ-1.2 The system shall stop."],
  ["Declared verification method", "None"],
  ["Suggested verification method", "T, A"],
  ["Method rationale", "A test shows the time."],
]
```

## Verification

Run from the repository root.

| # | Command | Expected |
|---|---------|----------|
| V1 | `npx.cmd tsc --noEmit` | exit 0; no output |
| V2 | `npx.cmd vitest run tests/app/result-details.test.tsx` | exit 0; the Vitest summary reports `Tests  9 passed (9)` |
| V3 | `npx.cmd vitest run tests/app` | exit 0; the Vitest summary reports `Test Files  6 passed (6)` and `Tests  58 passed (58)` |
| V4 | `npx.cmd vitest run tests/server/startup.test.ts` | exit 0; the Vitest summary reports `Tests  18 passed (18)` |
| V5 | `npm.cmd test` | exit 0; the Vitest summary reports `Test Files  19 passed (19)` and `Tests  361 passed (361)` |
| V6 | `node -e "const q=String.fromCharCode(34);for(const n of ['review-sections','result-details']){const s=require('fs').readFileSync('src/app/'+n+'.tsx','utf8');console.log(s.includes('import type { RequirementResult } from '+q+'../review/job'+q+';'), s.split('../review').length-1, s.split('../checks').length-1)}"` | exit 0; prints `true 1 0` twice, one per line |
| V7 | `node -e "const f=require('fs');console.log(f.existsSync('data'), f.existsSync('tests/tmp') ? f.readdirSync('tests/tmp').length : 0)"`, after V5 | exit 0; prints `false 0` |
| V8 | the P4 command, after V5 | exit 0; prints `free` |

Test count: 9 tests in the new file and 1 new style test. `tests/app` goes from 48 to 58 tests and from 5 to 6 files; the suite goes from 351 to 361 tests and from 18 to 19 files.

Run P2, V4 and V5 when the computer runs no other heavy work (spec V1 § 8.10). Run one of them once more, recording both runs in the report, only when its sole failure is one of these in `tests/server/startup.test.ts`:
- `JavaScript heap out of memory` during `next build` (`docs/ecss/TR.md` § 5.2, PB-9): close other programs first;
- `Command failed: taskkill` in `afterAll`, with every test passed (`docs/reviews/T-025-review.md`, Anomaly outside the task): check first that the P4 command prints `free`.

The task is done when every command gives its expected result.

## Files

- **May create:**
  - `src/app/result-details.tsx`
  - `tests/app/result-details.test.tsx`
  - `docs/reports/T-028-report.md`
- **May change:**
  - `src/app/review-sections.tsx`
  - `src/app/globals.css`: only what the CSS item of Context names
  - `tests/app/review-results.test.tsx`: only the seven places of Context
  - `tests/app/styles.test.ts`: the new test only

## Out of Scope

- Highlighting the words that differ in the suggested requirement, its `<ins>` elements, the `.diff` rule, and the note `Highlighted words are new or changed compared with the original requirement.`: they belong to the next task.
- A button that opens or closes all the rows, animations, keyboard shortcuts.
- Sorting, filtering or paging the table; the export button; the clear memory control; section 2.
- The unstable `taskkill` in `tests/server/startup.test.ts`.
- Any change to `src/server/`, `src/review/`, `src/checks/`, `src/template/`, the routes, `src/proxy.ts`, `src/app/page.tsx`, `layout.tsx`, or the dependencies.
