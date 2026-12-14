# T-023: Upload a file from section 3 and show every answer of the server

- **Spec:** `docs/specs/2026-12-13-v1-page-and-converter-design.md` § 8.1.2 ("Chiave mancante", "Caricamento", and Claude's choices of 2026-12-14 for T-022 and T-023), § 8.1.5, § 8.5 (task 1c); `docs/specs/2026-12-13-v1-page-interface-design.md` § 3.3, § 3.4, § 3.5, § 3.7, § 3.8, § 4.2, § 4.6, § 5.4, § 5.6, § 7 (T 1, T 3.3, T 9.1, T 9.2), § 8.1 (decisions 2, 3, 4), § 8.2 (A 6b, A 7, A 9a, A 9b, A 14b)
- **Requirements:** FUN-003, OPS-002 (validation without a key), FUN-061 (the refusal shown)
- **Depends on:** T-022

## Goal

Section 3 has a file picker that sends the chosen file to `POST /reviews` and shows the answer: the review started, the list of errors, the missing key, the review already running, or the failure.

## Context

- **Revision 2** (2026-12-14, after Codex reported BLOCKED): revision 1 swapped the child counts of section 3. The key notice is there when `missingKey` is `true`, so that case has one child more. Only the picker placement sentence, the order-test bullets and AC17 changed.
- **What exists.** `src/app/review-sections.tsx` (T-022) is the client component `ReviewSections({ missingKey })` that renders sections 3 and 4. It asks `GET /reviews` on mount and, while the shown state is `running`, 1000 ms after each answer. It shows the review state in `<div role="status" id="progress">` and the notes of section 4, and puts the failed-first-request notice in `<div id="outcome">`. Everything T-022 specifies stays as it is, except what this task changes below.
- **`POST /reviews`** (T-019, T-020, `src/server/reviews.ts`) answers:
  - 202 `{ result: "started", total }`;
  - 422 `{ result: "invalid", errors, errorCount }`;
  - 503 `{ result: "missing_api_key", total }`;
  - 409 `{ result: "review_running" }`;
  - 500 `{ result: "internal_error" }`;
  - 403 `{ result: "forbidden_origin" }`.

  Each error in `errors` has `code` (`V01`–`V12`). It may also have `row` (number), `column` (a header of `TEMPLATE_COLUMNS`), and, for `V07`, `id`, `duplicateOfRow` and `duplicateOfId`. There are at most 500 errors; IDs are already cut to 100 characters.
- **The picker.** It is the new element child of section 3, right before the memory notice: after the key notice when `missingKey` is `true`, after the h2 when `missingKey` is `false`.
  ```html
  <div class="picker">
    <label for="review-file">File in the template format (.xlsx)</label>
    <input id="review-file" type="file" accept=".xlsx">
    <button type="button" class="button button--primary">Review file</button>
  </div>
  ```
  Its state:

  | State | `input` disabled | `button` disabled | `button` text |
  |-------|------------------|-------------------|---------------|
  | the first `GET /reviews` in flight, or the `GET /reviews` after a 409 in flight | yes | yes | `Review file` |
  | the shown state is `running` | yes | yes | `Review file` |
  | the upload in flight | yes | yes | `Uploading…` |
  | otherwise, no file chosen | no | yes | `Review file` |
  | otherwise, a file chosen | no | no | `Review file` |

  "Disabled" means the `disabled` attribute. `…` is the single character U+2026. The picker works with `missingKey` too: without a key, a file is still validated.
- **The upload.** A click on the button calls `fetch("/reviews", { method: "POST", body: file })`, where `file` is the `File` chosen in the input. When the answer (or the failure) arrives:
  - the input is replaced by a new `input` element, so it holds no file;
  - the button returns to `Review file`, disabled;
  - `#outcome` holds only the outcome of this answer; the focus moves as the table says.

  `#outcome` always holds one notice at most: the one of the last event (a failed first request, or an upload).

  | Answer | `#outcome` holds | Review state, `#progress`, notes of section 4 | Focus moves to |
  |--------|------------------|-----------------------------------------------|----------------|
  | 202, JSON body | nothing | shown state `running` with `processed` 0 and `total` from the body (the `running` row of T-022; a previous `done` notice disappears); the next `GET /reviews` 1000 ms after this answer | the `p` of `#progress` |
  | 422, JSON body | the error list (below) | unchanged | the first `p` of the error list |
  | 503, JSON body | notice `warning`: `The file is valid: {total} requirements. The review cannot start because the API key is missing (see the notice above).`; with `total` 1: `… 1 requirement. …` | unchanged | its `p` |
  | 409 | notice `warning`: `A review is already running, started from another tab or window. Its progress is shown below.` | at once one `GET /reviews` (`{ cache: "no-store" }`), whose answer is handled like the first answer on load (T-022): `running` shows the review and polls; a bad answer replaces this notice with the failed-first-request notice | its `p` |
  | 500 | notice `error`: `An internal error occurred. Try again; if it happens again, restart the application.` | unchanged | its `p` |
  | 403 | notice `error`: `The request was refused. Reload the page and try again.` | unchanged | its `p` |
  | any other status, or 202, 422 or 503 with a body that is not JSON | the notice `error` of 500 | unchanged | its `p` |
  | `fetch` rejects | notice `error`: `The application did not respond. Check that it is still running, then try again.` | unchanged | its `p` |

  A notice is `<div className="notice notice--{kind}"><p>{text}</p></div>`, as in T-022. Each `p` that receives the focus has `tabIndex={-1}`. That includes the `p` of `#progress` in the `running` state and the first `p` of every notice in `#outcome`. Only the upload moves the focus: the answers of `GET /reviews` never do. The fields of a JSON body are used as the server defines them, with no further checks.
- **The error list** (422) is one notice `error` with these element children, in order:
  1. `<p>`: `{errorCount} errors found. Fix them in the file and upload it again.`; with `errorCount` 1: `1 error found. Fix it in the file and upload it again.`;
  2. only when `errorCount > 500`: `<p>Only the first 500 are listed.</p>`;
  3. `<div className="table-region" role="region" aria-label="Errors table" tabIndex={0}>`, holding `<table className="table">` with:
     - `<caption className="visually-hidden">Errors in the uploaded file</caption>`;
     - `<thead>` with one row of `<th scope="col">`: `Code`, `Row`, `Column`, `Message`;
     - `<tbody>` with one `<tr>` per error, in the order received, holding four `<td>`:
       - the code;
       - the row as a plain integer (`1048576`), empty without `row`;
       - `{column} ({letter})`, empty without `column`. The letter is `A` plus the index of `column` among the headers of `TEMPLATE_COLUMNS`: `ID (A)`, `Requirement (B)`, `Verification Method (C)`;
       - the message.

  `TEMPLATE_COLUMNS` and `TEMPLATE_VERSION` are imported from `src/template/definition.ts`, not copied. The messages:

  | Code | Message |
  |------|---------|
  | V01 | `The file is not a readable Excel workbook (.xlsx). Save it from Excel as .xlsx and upload it again.` |
  | V02 | `The file is larger than 5 MB.` |
  | V03 | `The file has no sheet named Requirements. Use the template (section 1), or convert your own file (section 2).` |
  | V04 | `The header must be "{column}".` |
  | V05 | `The file is not in the format of template version {TEMPLATE_VERSION}. Download the template (section 1) and copy your requirements into it.` |
  | V06 | `The ID is empty.` |
  | V07 | `The ID "{id}" is the same as the ID "{duplicateOfId}" in row {duplicateOfRow}. IDs are compared ignoring letter case, hyphens (-) and full stops (.).` |
  | V08 | `The requirement text is empty.` |
  | V09 | `The requirement text is longer than 2000 characters.` |
  | V10 | `The verification method is not valid. Write one or more of T, A, R, I separated by commas. Also accepted: Test, Analysis, RoD, Review of Design, Review of Document, Review of Doc, Inspection.` |
  | V11 | `The file has more than 500 requirements. Split it into files of at most 500 requirements.` |
  | V12 | `Columns A to D hold more than 10,000,000 characters below row 1. Remove the content that is not a requirement and upload the file again.` |

  In V07, `{id}` and `{duplicateOfId}` come from the file. Each goes in its own `<bdi className="data">`, with the quotes outside it. All values are React text nodes: no `dangerouslySetInnerHTML`, and no value from the file in an attribute.
- **CSS.** `src/app/globals.css` gains these rules, before the `@media` block, each with exactly these declarations:

  | Selector | Declarations |
  |----------|--------------|
  | `.button` | `min-height: var(--control-height);` `padding: 0 var(--space-4);` `border: 1px solid transparent;` `border-radius: var(--radius);` `font-family: inherit;` `font-size: var(--font-size-base);` `font-weight: 600;` |
  | `.button--primary` | `background: var(--color-accent);` `color: var(--color-on-accent);` |
  | `.button--primary:hover:not(:disabled)` | `background: var(--color-accent-hover);` |
  | `.button:disabled` | `background: var(--grey-bg);` `color: var(--color-text-muted);` `border-color: var(--color-border);` `cursor: not-allowed;` |
  | `.picker` | `display: flex;` `flex-wrap: wrap;` `align-items: center;` `gap: var(--space-2) var(--space-3);` |
  | `.picker label` | `flex-basis: 100%;` |
  | `.picker input::file-selector-button` | `min-height: var(--control-height);` `padding: 0 var(--space-4);` `border: 1px solid var(--color-border-strong);` `border-radius: var(--radius);` `background: var(--color-bg);` `color: var(--color-text);` `font-family: inherit;` `font-size: var(--font-size-base);` `font-weight: 600;` |
  | `.picker input:enabled::file-selector-button:hover` | `background: var(--color-surface-subtle);` |
  | `.picker input:disabled::file-selector-button` | `background: var(--grey-bg);` `color: var(--color-text-muted);` `border-color: var(--color-border);` `cursor: not-allowed;` |
  | `.table-region` | `overflow-x: auto;` |
  | `.table` | `border-collapse: collapse;` |
  | `.table th, .table td` | `padding: var(--space-2) var(--space-3);` `border-bottom: 1px solid var(--color-border);` `font-size: var(--font-size-small);` `text-align: left;` `vertical-align: top;` |
  | `.table thead th` | `background: var(--color-surface-subtle);` `font-weight: 600;` |

- **Fixtures** of the new `tests/app/review-upload.test.tsx` (`// @vitest-environment jsdom`; `afterEach`: `cleanup()`, `vi.useRealTimers()`, `vi.unstubAllGlobals()`). Each test calls `vi.useFakeTimers()` first.
  - Copy from `tests/app/review-sections.test.tsx`, unchanged: `answers`, `step`, `show`, `section3`, `section4`, `status`, `notes4`, `NONE`, `RUN`, `DONE`, `REFUSE` and `PENDING`. Do not import between test files.
  - New answers, each created when its call happens:
    - `ACCEPTED(t)` = `Response.json({ result: "started", total: t }, { status: 202 })`;
    - `INVALID(errors, errorCount)` = `Response.json({ result: "invalid", errors, errorCount }, { status: 422 })`;
    - `NO_KEY(t)` = `Response.json({ result: "missing_api_key", total: t }, { status: 503 })`;
    - `CONFLICT` = `Response.json({ result: "review_running" }, { status: 409 })`;
    - `INTERNAL` = `Response.json({ result: "internal_error" }, { status: 500 })`;
    - `FORBIDDEN` = `Response.json({ result: "forbidden_origin" }, { status: 403 })`;
    - `STATUS418` = `Response.json({}, { status: 418 })`;
    - `TEXT(s)` = `new Response("not json", { status: s })`.
  - `file` = `new File(["x"], "requirements.xlsx")`, created in each test.
  - Element helpers:
    - `input()` = `screen.getByLabelText("File in the template format (.xlsx)")`;
    - `button()` = `section3().querySelector(".picker button")`;
    - `outcome()` = `section3().querySelector("#outcome")`.
  - Action helpers:
    - `choose(f)` = `fireEvent.change(input(), { target: { files: [f] } })`;
    - `send()` = `fireEvent.click(button())`, then `step(0)`.

    Claude ran this pattern (`tests/scripts/t023claude/upload.spike.test.mjs`): one `step(0)` resolves a POST answer and a `GET` started at once after it, and the focus and the input replacement are observable in jsdom.
  - Check helpers:
    - `rows()` = for each `tr` of the `tbody` in `#outcome`, the array of the `textContent` of its `td`;
    - `expectFocus(el)`: `document.activeElement` is `el`, and `el.getAttribute("tabindex")` is `"-1"`;
    - `expectReset(before, disabled)`: `input()` is not `before`, `input().disabled` is `disabled`, `button().disabled` is `true`, and `button().textContent` is `"Review file"`.
  - `ALL_CODES`: the 12 errors listed below, with `errorCount` 12. Each error is followed by the row that `rows()` must return for it.
    - `{ code: "V01" }` → `["V01", "", "", <V01 message>]`
    - `{ code: "V02" }` → `["V02", "", "", <V02>]`
    - `{ code: "V03" }` → `["V03", "", "", <V03>]`
    - `{ code: "V04", row: 1, column: "Verification Method" }` → `["V04", "1", "Verification Method (C)", "The header must be \"Verification Method\"."]`
    - `{ code: "V05" }` → `["V05", "", "", "The file is not in the format of template version 1. Download the template (section 1) and copy your requirements into it."]`
    - `{ code: "V06", row: 7, column: "ID" }` → `["V06", "7", "ID (A)", <V06>]`
    - `{ code: "V07", row: 9, column: "ID", id: "REQ-1", duplicateOfRow: 3, duplicateOfId: "req.1" }` → `["V07", "9", "ID (A)", "The ID \"REQ-1\" is the same as the ID \"req.1\" in row 3. IDs are compared ignoring letter case, hyphens (-) and full stops (.)."]`
    - `{ code: "V08", row: 10, column: "Requirement" }` → `["V08", "10", "Requirement (B)", <V08>]`
    - `{ code: "V09", row: 1048576, column: "Requirement" }` → `["V09", "1048576", "Requirement (B)", <V09>]`
    - `{ code: "V10", row: 12, column: "Verification Method" }` → `["V10", "12", "Verification Method (C)", <V10>]`
    - `{ code: "V11" }` → `["V11", "", "", <V11>]`
    - `{ code: "V12" }` → `["V12", "", "", <V12>]`

    `<Vnn>` is the message of the table above, written out in full in the test.
- **The order test of T-022.** `tests/app/review-sections.test.tsx > review sections > keeps the order of section 3` changes as follows. Nothing else in that file changes.
  - Section 3 has 6 element children when `missingKey` is `true` (h2, key notice, picker, note, `#outcome`, `#progress`) and 5 when it is `false` (the same without the key notice). In the test: `toHaveLength(missingKey ? 6 : 5)`.
  - `children[missingKey ? 2 : 1]` is a `DIV` with the class `picker`.
  - The memory note, `#outcome` and `#progress` follow it, checked as now.
- **Drive C:** temporary files go only in `tests/tmp/`.

## Preconditions

| # | Fact | Check | Expected |
|---|------|-------|----------|
| P1 | T-022 is approved | `node -e "console.log(require('fs').readFileSync('docs/tasks/INDEX.md','utf8').split('\n').find(x=>x.includes('(T-022-')).includes('APPROVED'))"` | exit 0; prints `true` |
| P2 | The suite passes | `npm.cmd test` | exit 0; the Vitest summary reports `Test Files  15 passed (15)` and `Tests  321 passed (321)` |
| P3 | The template definition holds the version and the four headers, and imports nothing | `node -e "const s=require('fs').readFileSync('src/template/definition.ts','utf8');console.log(s.includes('export const TEMPLATE_VERSION = 1;'), [...s.matchAll(/header: .([^,]+)., required/g)].map(m=>m[1]).join('\|'), /^import/m.test(s))"` | exit 0; prints `true ID\|Requirement\|Verification Method\|Traceability false` |
| P4 | `POST /reviews` gives the six answers of the Context | `node -e "const s=require('fs').readFileSync('src/server/reviews.ts','utf8');console.log([/result: .forbidden_origin. }, { status: 403 }/, /result: .invalid.,\s+errors: errors.slice\(0, MAX_REPORTED_ERRORS\)/, /result: .internal_error. }, { status: 500 }/, /result: .missing_api_key., total }, { status: 503 }/, /result: .review_running. }, { status: 409 }/, /result: .started., total }, { status: 202 }/].map(r=>r.test(s)).join(' '))"` | exit 0; prints `true true true true true true` |
| P5 | The order test is the T-022 one, and the new test file does not exist | `node -e "const f=require('fs');console.log(f.readFileSync('tests/app/review-sections.test.tsx','utf8').includes('expect(children).toHaveLength(missingKey ? 5 : 4);'), f.existsSync('tests/app/review-upload.test.tsx'))"` | exit 0; prints `true false` |
| P6 | Port 3000 is free on 127.0.0.1 | `node -e "require('net').connect(3000,'127.0.0.1').on('connect',()=>{console.log('busy');process.exit(1)}).on('error',()=>console.log('free'))"` | exit 0; prints `free` |

In P3 and its expected output, `\|` stands for `|`: it is escaped only because it sits in a table.

## Acceptance Criteria

Tests are `tests/app/review-upload.test.tsx > review upload > <name>` unless the row says otherwise. Texts are those of the Context.

| # | When | Then | Proven by | Before |
|---|------|------|-----------|--------|
| AC1 | `answers(NONE)`; `show()` | `section3().children[1]` is a `DIV` with the class `picker`. Its element children are `LABEL`, `INPUT`, `BUTTON`. The label's text is `"File in the template format (.xlsx)"` and its `htmlFor` is `"review-file"`. `input()` is the `INPUT`, with `id` `"review-file"`, `type` `"file"`, `accept` `".xlsx"`, not disabled. The button has `type` `"button"`, `className` `"button button--primary"` and text `"Review file"`, and is disabled | `shows the file picker` | fails |
| AC2 | `answers(PENDING)`; `show()` | `input().disabled` and `button().disabled` are `true`; button text `"Review file"` | `blocks the picker until the first answer` | fails |
| AC3 | `answers(RUN(1, 12), DONE(12))`; `show()` | `input().disabled` and `button().disabled` are `true`. After `step(1000)`: `input().disabled` is `false`, `button().disabled` is `true` | `blocks the picker while a review runs` | fails |
| AC4 | `answers(NONE)`; `show()`; `choose(file)` | `button().disabled` is `false` | `enables the button when a file is chosen` | fails |
| AC5 | `answers(NONE, PENDING)`; `show()`; `choose(file)`; `send()` | `calls` is 2. `fetchMock.mock.calls[1]` equals `["/reviews", { method: "POST", body: file }]`, and its `body` is `file` (`toBe`). Button text `"Uploading…"`; `input().disabled` and `button().disabled` are `true` | `sends the chosen file` | fails |
| AC6 | `answers(DONE(3), ACCEPTED(12), RUN(4, 12))`; `show()`; `before = input()`; `choose(file)`; `send()` | `outcome().children` has length 0. `status().querySelector("p")` has the text `"Reviewing: 0 of 12 requirements processed."` and `expectFocus` holds for it. The `progress` has `max` `"12"` and `value` `"0"`. `status().querySelectorAll(".notice")` has length 0. `notes4()` equals `["The results appear here when the review ends."]`. `expectReset(before, true)`; `calls` is 2. After `step(999)`: `calls` is 2. After `step(1)`: `calls` is 3, `fetchMock.mock.calls[2]` equals `["/reviews", { cache: "no-store" }]`, and the `p` text is `"Reviewing: 4 of 12 requirements processed."` | `starts a review` | fails |
| AC7 | `answers(DONE(3), INVALID(ALL_CODES, 12))`; `show()`; `before = input()`; `choose(file)`; `send()` | `outcome().children` is one `.notice.notice--error`, whose element children are a `P` and a `DIV.table-region`. The `P` text is `"12 errors found. Fix them in the file and upload it again."`, and `expectFocus` holds for it. `within(outcome()).getByRole("region", { name: "Errors table" })` is that `DIV`, with `tabindex` `"0"`, holding a `table` with the class `table`. Its `caption` has the text `"Errors in the uploaded file"` and the class `visually-hidden`. The texts of its `th[scope=col]` equal `["Code", "Row", "Column", "Message"]`. `rows()` equals the 12 rows of `ALL_CODES`. `expectReset(before, false)`. `#progress` still holds the success notice `"Last review complete: 3 requirements. The results are in section 4."`, and `notes4()` equals `["Results of the last review since the application started."]`. After `step(5000)`: `calls` is 2 | `lists the errors of a rejected file` | fails |
| AC8 | `answers(NONE, INVALID([{ code: "V07", row: 4, column: "ID", id: "<b>x</b>", duplicateOfRow: 2, duplicateOfId: "‮abc" }], 1))`; `show()`; `choose(file)`; `send()` | The message cell (fourth `td`) has the text `"The ID \"<b>x</b>\" is the same as the ID \"‮abc\" in row 2. IDs are compared ignoring letter case, hyphens (-) and full stops (.)."`. Its `bdi.data` elements have the texts `["<b>x</b>", "‮abc"]`. `outcome().querySelector("b")` is `null` | `isolates the values from the file` | fails |
| AC9 | `answers(NONE, INVALID([{ code: "V02" }], 1))`; `show()`; `choose(file)`; `send()` | the error list's first `p` text is `"1 error found. Fix it in the file and upload it again."`; `rows()` equals `[["V02", "", "", "The file is larger than 5 MB."]]` | `uses the singular for one error` | fails |
| AC10 | `errors` = 500 items `{ code: "V06", row: i + 2, column: "ID" }` for `i` 0–499. (a) `answers(NONE, INVALID(errors, 501))`; `show()`; `choose(file)`; `send()`. (b) After `cleanup()`, the same with `INVALID(errors, 500)` | (a) The notice's element children are `P`, `P`, `DIV`. The texts of the two `P` are `"501 errors found. Fix them in the file and upload it again."` and `"Only the first 500 are listed."`. `rows()` has length 500, and its last item is `["V06", "501", "ID (A)", "The ID is empty."]`. (b) The element children are `P`, `DIV`; the `P` text is `"500 errors found. Fix them in the file and upload it again."` | `says when only the first 500 errors are listed` | fails |
| AC11 | (a) `answers(DONE(3), NO_KEY(12))`; `show(true)`; `before = input()`; `choose(file)`; `send()`. (b) After `cleanup()`, `answers(NONE, NO_KEY(1))`; `show(true)`; `choose(file)`; `send()` | (a) Before `send()`, `button().disabled` is `false`. After it, `outcome()` holds one `.notice.notice--warning`, whose `p` has the text `"The file is valid: 12 requirements. The review cannot start because the API key is missing (see the notice above)."`, and `expectFocus` holds for that `p`. `expectReset(before, false)`. The success notice and `notes4()` are as in AC7. (b) The `p` text is `"The file is valid: 1 requirement. The review cannot start because the API key is missing (see the notice above)."` | `reports a valid file without a key` | fails |
| AC12 | (a) `answers(NONE, CONFLICT, RUN(5, 12), RUN(6, 12))`; `show()`; `choose(file)`; `send()`. (b) After `cleanup()`, `answers(NONE, CONFLICT, PENDING)`, same steps. (c) After `cleanup()`, `answers(NONE, CONFLICT, REFUSE)`, same steps | (a) `calls` is 3, and `fetchMock.mock.calls[2]` equals `["/reviews", { cache: "no-store" }]`. `outcome()` holds one `.notice.notice--warning`, whose `p` has the text `"A review is already running, started from another tab or window. Its progress is shown below."`, and `expectFocus` holds for that `p`. The status `p` text is `"Reviewing: 5 of 12 requirements processed."`. `notes4()` equals `["The results appear here when the review ends."]`. `input().disabled` and `button().disabled` are `true`. After `step(1000)`: `calls` is 4, and the status `p` text is `"Reviewing: 6 of 12 requirements processed."`. (b) `calls` is 3; `outcome()` holds the same warning; `input().disabled` and `button().disabled` are `true`. (c) `outcome().querySelectorAll(".notice")` has length 1: a `.notice--error` whose `p` text is `"The application did not respond. Check that it is still running, then try again."`. `input().disabled` is `false`; `status().textContent` is `""`; `notes4()` equals `["No results yet. Upload a file in section 3."]` | `shows a running review after a conflict` | fails |
| AC13 | for each of `INTERNAL`, `STATUS418`, `TEXT(422)`, `TEXT(503)`, `TEXT(202)`: `answers(NONE, it)`; `show()`; `before = input()`; `choose(file)`; `send()`; `step(5000)`; then `cleanup()` | `outcome()` holds one `.notice.notice--error`, whose `p` has the text `"An internal error occurred. Try again; if it happens again, restart the application."`, and `expectFocus` holds for that `p`. `expectReset(before, false)`. `status().textContent` is `""`; `notes4()` equals `["No results yet. Upload a file in section 3."]`; `calls` is 2 | `reports an unexpected answer as an internal error` | fails |
| AC14 | `answers(NONE, FORBIDDEN)`; `show()`; `before = input()`; `choose(file)`; `send()` | `outcome()` holds one `.notice.notice--error`, whose `p` has the text `"The request was refused. Reload the page and try again."`, and `expectFocus` holds for that `p`; `expectReset(before, false)` | `reports a refused request` | fails |
| AC15 | `answers(NONE, REFUSE)`; `show()`; `before = input()`; `choose(file)`; `send()`; `step(5000)` | `outcome()` holds one `.notice.notice--error`, whose `p` has the text `"The application did not respond. Check that it is still running, then try again."`, and `expectFocus` holds for that `p`; `expectReset(before, false)`; `calls` is 2 | `reports an upload without an answer` | fails |
| AC16 | `answers(REFUSE, INVALID([{ code: "V02" }], 1))`; `show()`; `choose(file)`; `send()` | Before `choose`: `outcome()` holds the failed-first-request notice, and `input().disabled` is `false`. After `send()`: `outcome().children` has length 1, and `outcome().querySelectorAll(".notice")` has length 1. Its first `p` text is `"1 error found. Fix it in the file and upload it again."` | `replaces the first request error` | fails |
| AC17 | as AC2 of T-022, with the order changed as the Context says | 6 element children when `missingKey` is `true` and 5 when it is `false`; `children[missingKey ? 2 : 1]` is a `DIV` with the class `picker` | `tests/app/review-sections.test.tsx > review sections > keeps the order of section 3` | fails |
| AC18 | `src/app/globals.css` is read, and only the part before `@media` is checked | each selector of the Context CSS table is found with `ruleBlock`, and its block contains each declaration of its row | `tests/app/styles.test.ts > globals.css > defines the upload rules` | fails |
| AC19 | the other tests of `tests/app` | they pass unchanged: the 6 page tests, the other 12 review-sections tests, and the 3 style tests of T-021 and T-022 (V3) | `npx.cmd vitest run tests/app` | passes |
| AC20 | the app is built and started | `tests/server/startup.test.ts` passes 18 tests, and `/` is not in the prerender manifest (V4, V6) | V4, V6 | passes |

## Verification

Run from the repository root.

| # | Command | Expected |
|---|---------|----------|
| V1 | `npx.cmd tsc --noEmit` | exit 0; no output |
| V2 | `npx.cmd vitest run tests/app/review-upload.test.tsx` | exit 0; the Vitest summary reports `Tests  16 passed (16)` |
| V3 | `npx.cmd vitest run tests/app` | exit 0; the Vitest summary reports `Test Files  4 passed (4)` and `Tests  39 passed (39)` |
| V4 | `npx.cmd vitest run tests/server/startup.test.ts` | exit 0; the Vitest summary reports `Tests  18 passed (18)` |
| V5 | `npm.cmd test` | exit 0; the Vitest summary reports `Test Files  16 passed (16)` and `Tests  338 passed (338)` |
| V6 | `node -e "console.log(Object.keys(require('./.next/prerender-manifest.json').routes).includes('/'))"`, after V5 | exit 0; prints `false` |
| V7 | `node -e "const f=require('fs');console.log(f.existsSync('data'), f.existsSync('tests/tmp') ? f.readdirSync('tests/tmp').length : 0)"`, after V5 | exit 0; prints `false 0` |
| V8 | the P6 command, after V5 | exit 0; prints `free` |

Test count: 16 tests in the new file and 1 new style test; the order test changes but is not added. `tests/app` goes from 22 to 39 tests and from 3 to 4 files; the suite goes from 321 to 338 tests and from 15 to 16 files.

Run P2, V4 and V5 when the computer runs no other heavy work (spec V1 § 8.10). If the only failure of one of them is `tests/server/startup.test.ts` with `JavaScript heap out of memory` during `next build` (`docs/ecss/TR.md` § 5.2, PB-9), close other programs and run it once more, recording both runs in the report. The same applies when the only failure of P2 or V5 is one test of `tests/template/validate.test.ts` and `npx.cmd vitest run tests/template/validate.test.ts` then passes (`Tests  66 passed (66)`). Record the failing test name and both runs in the report.

The task is done when every command gives its expected result.

## Files

- **May create:**
  - `tests/app/review-upload.test.tsx`
  - `docs/reports/T-023-report.md`
- **May change:**
  - `src/app/review-sections.tsx`
  - `src/app/globals.css`: the rules of the Context CSS table only
  - `tests/app/review-sections.test.tsx`: the test `keeps the order of section 3` only
  - `tests/app/styles.test.ts`: the new test only

## Out of Scope

- The results table and its details, the `Verdict memory` heading, the clear memory control, `button--secondary`, `button--danger`, and section 2.
- Any check of the file in the page (size, extension, content): the server validates it.
- Any change to what T-022 specifies other than the order of section 3, the content of `#outcome`, and the start of polling after 202 and 409.
- Any change to `src/server/`, the routes, `src/proxy.ts`, `src/template/`, `src/app/page.tsx`, `layout.tsx`, the dependencies, or the existing assertions of any test other than the order test.
