# T-030: Highlight the new words of a suggested requirement

- **Spec:** `docs/specs/2026-12-13-v1-page-interface-design.md` § 3.11 (`Suggested requirement`), § 3.11.1 (with the rule of 2026-12-15 for equal alternatives), § 5.4, § 8.2 (A 16); `docs/specs/2026-12-13-v1-page-and-converter-design.md` § 8.1.3 (with Claude's choices of 2026-12-15 for T-030), § 8.5 (task 2c)
- **Requirements:** FUN-069
- **Depends on:** T-029

## Goal

In the details panel, each suggested requirement text highlights the words that are not in the requirement.

## Context

- **What exists.** `src/app/result-details.tsx` (T-028) renders the field `Suggested requirement` as one `<div>` per text. Each text is the only content of a `<bdi class="data">`. For a split requirement (A3 `FAIL`) the `<div>` starts with `<bdi class="data">{id}</bdi>.{n} `. Everything T-028 specifies stays as it is, except what this task changes.
- **The comparison** is a function in the new file `src/app/word-diff.ts`, which imports nothing:
  ```ts
  export function diffWords(original: string, suggested: string): { text: string; changed: boolean }[]
  ```
  - A **word** is a maximal sequence of characters that do not match `\s`. Punctuation attached to a word is part of it. Two words are equal only when their characters are identical: letter case counts.
  - The **kept** words of `suggested` are those of a longest common subsequence of words between `original` and `suggested`. When there is more than one, go through the words of `suggested` from the first to the last: a word is kept when at least one longest common subsequence contains it together with all the words already kept.
  - The other words of `suggested` are **changed**. The words of `original` that are missing from `suggested` are not reported.
  - The result covers `suggested` completely: the `text` of its parts, joined, is `suggested`, with every space, tab and line break as it was.
  - Consecutive changed words form one part with `changed: true`, which includes the white space between them. White space anywhere else, also at the start and at the end, belongs to parts with `changed: false`. Two parts in a row never have the same `changed`, and no part has an empty `text`.
- **In the panel.** Each suggested text is compared with the whole `text` of the result, also for a split requirement. Inside its `<bdi class="data">`, a part with `changed: true` is `<ins class="diff">{text}</ins>`, and any other part is a plain text node. The prefix `{id}.{n} ` is outside the comparison and is never highlighted. Values stay React text nodes: no `dangerouslySetInnerHTML`.
- **The note.** The first child of the `dd` of `Suggested requirement`, before the `<div>`s, is:
  ```html
  <p class="note">Highlighted words are new or changed compared with the original requirement.</p>
  ```
  It is there whenever the field is, also when no word is highlighted. It appears nowhere else.
- **CSS.** `src/app/globals.css` gains these rules, before the `@media` block, each with exactly these declarations. `--diff-bg` and `--diff-line` already exist.

  | Selector | Declarations |
  |----------|--------------|
  | `.details .note` | `margin: 0 0 var(--space-1);` |
  | `.diff` | `background: var(--diff-bg);` `text-decoration: none;` `border-bottom: 2px solid var(--diff-line);` |

- **One existing assertion changes**, in `tests/app/result-details.test.tsx`, `shows every field of a split requirement`: `expect(panel(2)!.querySelector("p")).toBeNull()` becomes an assertion that the `textContent` of the `p` elements of `panel(2)` are exactly `["Highlighted words are new or changed compared with the original requirement."]`.
- **New tests of the panel** go in the same file, inside `describe("result details", …)`, with its fixtures and helpers and one new helper:
  - `suggestion(row)` = the `nextElementSibling` of the `dt` of `panel(row)` whose text is `Suggested requirement`.
- **Drive C:** temporary files go only in `tests/tmp/`.

## Preconditions

| # | Fact | Check | Expected |
|---|------|-------|----------|
| P1 | T-029 is approved | `node -e "console.log(require('fs').readFileSync('docs/tasks/INDEX.md','utf8').split('\n').find(x=>x.includes('(T-029-')).includes('APPROVED'))"` | exit 0; prints `true` |
| P2 | The suite passes | `npm.cmd test` | exit 0; the Vitest summary reports `Test Files  19 passed (19)` and `Tests  362 passed (362)` |
| P3 | The new files do not exist, the panel has no `ins`, the stylesheet has no `.diff` rule, and the two color tokens exist | `node -e "const f=require('fs');const c=f.readFileSync('src/app/globals.css','utf8');console.log(f.existsSync('src/app/word-diff.ts'), f.existsSync('tests/app/word-diff.test.ts'), f.readFileSync('src/app/result-details.tsx','utf8').includes('<ins'), c.includes('.diff'), c.includes('--diff-bg: #ddf4ff;'), c.includes('--diff-line: #0a58ca;'))"` | exit 0; prints `false false false false true true` |
| P4 | Port 3000 is free on 127.0.0.1 | `node -e "require('net').connect(3000,'127.0.0.1').on('connect',()=>{console.log('busy');process.exit(1)}).on('error',()=>console.log('free'))"` | exit 0; prints `free` |

## Acceptance Criteria

AC1–AC8 are tests `tests/app/word-diff.test.ts > diffWords > <name>`. Each asserts with `toEqual` the whole result of `diffWords(original, suggested)`, written here as `[text, changed]` pairs: `["a", true]` stands for `{ text: "a", changed: true }`. Strings are TypeScript literals.

| # | `original` | `suggested` | Result | Name | Before |
|---|------------|-------------|--------|------|--------|
| AC1 | `"The system shall be user-friendly."` | `"The system shall display every error message within 2 s."` | `["The system shall ", false], ["display every error message within 2 s.", true]` | `marks consecutive new words as one part` | fails |
| AC2 | `"The system shall stop."` | `"The system shall stop."` | `["The system shall stop.", false]` | `marks nothing in an equal text` | fails |
| AC3 | `"Stop now"` | `"The valve opens."` | `["The valve opens.", true]` | `marks a text with no common word` | fails |
| AC4 | `"The system shall quickly stop."` | `"The system shall stop."` | `["The system shall stop.", false]` | `marks nothing when words are only removed` | fails |
| AC5 | `"The system shall stop."` | `"the system shall stop"` | `["the", true], [" system shall ", false], ["stop", true]` | `counts letter case and punctuation` | fails |
| AC6 | `"a b c d"` | `"  a\n\nx  y\tb  d "` | `["  a\n\n", false], ["x  y", true], ["\tb  d ", false]` | `keeps the white space of the suggested text` | fails |
| AC7 | `"a b c"` | `"c a b"` | `["c", true], [" a b", false]` | `keeps the longest common sequence` | fails |
| AC8 | `"a b"` | `"b a"` | `["b ", false], ["a", true]` | `keeps the first words among equal alternatives` | fails |

The others are tests `tests/app/result-details.test.tsx > result details > <name>` unless the row says otherwise. `NOTE` is the text of the note.

| # | When | Then | Proven by | Before |
|---|------|------|-----------|--------|
| AC9 | `answers(FINISHED([R]))`, where `R` is `SINGLE` with `text` `"The system shall be user-friendly."` and, in `review`, `suggestedRequirements` `["The system shall display every error message within 2 s."]`; `show()`; open the row | The tag names of `suggestion(3).children` are `["P", "DIV"]`. The `P` has `className` `"note"` and text `NOTE`. The `DIV` has one child, a `BDI` with `className` `"data"`, whose `childNodes` have the `[nodeName, textContent]` `[["#text", "The system shall "], ["INS", "display every error message within 2 s."]]`. The `className` of the `INS` is `"diff"` | `highlights the new words of a suggested requirement` | fails |
| AC10 | `answers(FINISHED([R]))`, where `R` is `SPLIT` with `text` `"The system shall log every error and shall send an alert."` and, in `review`, `suggestedRequirements` `["The system shall log every error.", "The system shall send an alert to the operator."]`; `show()`; open the row | The texts of the `div`s of `suggestion(2)` are `["REQ-1.1 The system shall log every error.", "REQ-1.2 The system shall send an alert to the operator."]`. The texts of the `ins` elements of each are `[["error."], ["alert to the operator."]]` | `compares each part of a split requirement with the whole original` | fails |
| AC11 | `answers(FINISHED([RESULT(1), R]))`, where `R` is `SINGLE` with `text` `"The system shall quickly stop."` and, in `review`, `suggestedRequirements` `["The system shall stop."]`; `show()`; open both rows | `panel(2).querySelector("p, ins")` is `null`. The `textContent` of `suggestion(3)` is `NOTE + "The system shall stop."`, and `panel(3).querySelector("ins")` is `null` | `highlights nothing when the suggestion only removes words` | fails |
| AC12 | the 9 tests of T-028 run, with the one assertion changed as Context says | they pass (V3) | V3 | `shows every field of a split requirement` fails; the other 8 pass |
| AC13 | `src/app/globals.css` is read, and only the part before `@media` is checked | each selector of the Context CSS table is found with `ruleBlock`, and its block contains each declaration of its row | `tests/app/styles.test.ts > globals.css > defines the difference rules` | fails |
| AC14 | the other existing tests of `tests/app` run, unchanged | they pass (V4) | V4 | passes |
| AC15 | the app is built and started | `tests/server/startup.test.ts` passes its 18 tests (V5) | V5 | passes |

Before the change the tests of AC1–AC8 fail because `src/app/word-diff.ts` does not exist.

## Verification

Run from the repository root.

| # | Command | Expected |
|---|---------|----------|
| V1 | `npx.cmd tsc --noEmit` | exit 0; no output |
| V2 | `npx.cmd vitest run tests/app/word-diff.test.ts` | exit 0; the Vitest summary reports `Tests  8 passed (8)` |
| V3 | `npx.cmd vitest run tests/app/result-details.test.tsx` | exit 0; the Vitest summary reports `Tests  12 passed (12)` |
| V4 | `npx.cmd vitest run tests/app` | exit 0; the Vitest summary reports `Test Files  7 passed (7)` and `Tests  71 passed (71)` |
| V5 | `npx.cmd vitest run tests/server/startup.test.ts` | exit 0; the Vitest summary reports `Tests  18 passed (18)` |
| V6 | `npm.cmd test` | exit 0; the Vitest summary reports `Test Files  20 passed (20)` and `Tests  374 passed (374)` |
| V7 | `node -e "const f=require('fs');console.log(f.readFileSync('src/app/word-diff.ts','utf8').includes('import'), f.existsSync('data'), f.existsSync('tests/tmp') ? f.readdirSync('tests/tmp').length : 0)"`, after V6 | exit 0; prints `false false 0` |
| V8 | the P4 command, after V6 | exit 0; prints `free` |

Test count: 8 tests in the new file, 3 new tests of the panel and 1 new style test. `tests/app` goes from 59 to 71 tests and from 6 to 7 files; the suite goes from 362 to 374 tests and from 19 to 20 files.

Run P2, V5 and V6 when the computer runs no other heavy work (spec V1 § 8.10). Run one of them once more, recording both runs in the report, only when its sole failure is one of these in `tests/server/startup.test.ts`:
- `JavaScript heap out of memory` during `next build` (`docs/ecss/TR.md` § 5.2, PB-9): close other programs first;
- `Command failed: taskkill` in `afterAll`, with every test passed (`docs/reviews/T-025-review.md`, Anomaly outside the task): check first that the P4 command prints `free`.

The task is done when every command gives its expected result.

## Files

- **May create:**
  - `src/app/word-diff.ts`
  - `tests/app/word-diff.test.ts`
  - `docs/reports/T-030-report.md`
- **May change:**
  - `src/app/result-details.tsx`
  - `src/app/globals.css`: the two rules of Context
  - `tests/app/result-details.test.tsx`: the one assertion of Context, the new helper and the three new tests
  - `tests/app/styles.test.ts`: the new test only

## Out of Scope

- Showing the words removed from the original, or highlighting anything in the field `Requirement`.
- Highlighting in the exported Excel file.
- A library for text comparison, or any other new dependency.
- Any change to `src/app/review-sections.tsx`, `src/server/`, `src/review/`, `src/checks/`, `src/template/`, the routes, `src/proxy.ts`, `src/app/page.tsx` or `layout.tsx`.
