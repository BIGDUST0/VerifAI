# T-021 Review

- **Task:** docs/tasks/T-021-page-foundation.md (revision 2)
- **Report:** docs/reports/T-021-report.md (revision 3)
- **Verdict:** APPROVED (round 2, 2026-12-14). Round 1 (report revision 2, 2026-12-13): CHANGES REQUIRED, kept below as the record.

## Round 2 (report revision 3)

### Verification

| # | Command | Exit | Output | Result |
|---|---------|------|--------|--------|
| V1 | devDependencies versions | 0 | `29.1.1 16.3.3 10.4.2` | PASS |
| V2 | `npx.cmd tsc --noEmit` | 0 | no output | PASS |
| V3 | `npx.cmd vitest run tests/app` | 0 | `Test Files  2 passed (2)`, `Tests  8 passed (8)` | PASS |
| V4 | `npx.cmd vitest run tests/server/startup.test.ts` | 0 | `Test Files  1 passed (1)`, `Tests  18 passed (18)` | PASS |
| V5 | `npm.cmd test` | 0 | `Test Files  14 passed (14)`, `Tests  307 passed (307)` | PASS |
| V6 | `/` in the prerender manifest, after V5 | 0 | `false` | PASS |
| V7 | data and fixture folder check, after V5 | 0 | `false 0` | PASS |
| V8 | port check, after V5 | 0 | `free` | PASS |

The port was free before the runs. Every command passed on the first run (2026-12-14). Every result matches the report.

Further checks:

- **The round 1 issue is fixed.** `tests/app/styles.test.ts:86-102` now finds the `{` after `@media (max-width: 47.99rem)` and walks to its matching `}` by counting braces. It checks `.page` only in that body.
  - Claude ran the unchanged test file itself from two folders, because it reads `src/app/globals.css` relative to the working folder: `tests/scripts/t021claude/ctlroot` holds a copy of the real stylesheet, and `tests/scripts/t021claude/mutroot` holds the round 1 mutant, the mobile `.page` rule outside the media block followed by another rule.
  - Results: control `Tests  2 passed (2)`; mutant `Tests  1 failed | 1 passed (2)`, failing at line 102, the media check. Before the fix the mutant passed.
- **Code review (`code-reviewer`):** no Critical or Important findings.
  - It ran the extraction on nine stylesheets. The real file, rules after the block, a nested `@supports` and a line break before `{` pass. The mutant, a selector list outside the block, a missing `}`, `.page-x` and `main .page` fail.
  - It found two edges, neither of which needs a fix. A comment between `@media (…)` and `{` fails a valid stylesheet, so it fails closed. Comments holding unbalanced braces could fool the count, but only if crafted on purpose.
  - It found nothing weakened: the token checks, the 20 base rules, `ruleBlock`, the `@media` count and the split are unchanged.
- **Scope.** In this round only `tests/app/styles.test.ts` and the report changed. `src/app/globals.css`, `layout.tsx`, `page.tsx` and `tests/app/page.test.tsx` were last written on 2026-12-13. The edit of `docs/specs/2026-11-18-v1-requirements-reviewer-design.md` at 2026-12-14 20:55 is Claude's: the accepted risk of `unzipper`, `archiver` and `glob`, decided by the human partner.

### Issues

#### Critical (must fix before approval)

None.

#### Important (must fix before the next task depends on it)

None.

## Round 1 (report revision 2): CHANGES REQUIRED

### Verification

| # | Command | Exit | Output | Result |
|---|---------|------|--------|--------|
| V1 | devDependencies versions | 0 | `29.1.1 16.3.3 10.4.2` | PASS |
| V2 | `npx.cmd tsc --noEmit` | 0 | no output | PASS |
| V3 | `npx.cmd vitest run tests/app` | 0 | `Test Files  2 passed (2)`, `Tests  8 passed (8)` | PASS |
| V4 | `npx.cmd vitest run tests/server/startup.test.ts` | 0 | `Test Files  1 passed (1)`, `Tests  18 passed (18)` | PASS |
| V5 | `npm.cmd test` | 0 | `Test Files  14 passed (14)`, `Tests  307 passed (307)` | PASS |
| V6 | `/` in the prerender manifest, after V5 | 0 | `false` | PASS |
| V7 | data and fixture folder check, after V5 | 0 | `false 0` | PASS |
| V8 | port check, after V5 | 0 | `free` | PASS |

The port was free before the runs. V4 and V5 passed on the first run (2026-12-13), with no `heap out of memory` and no failure in `tests/template/validate.test.ts`. Every result in the report matches mine.

Further checks:

- **Product code.** `src/app/page.tsx`, `src/app/layout.tsx` and `src/app/globals.css` match the task: structure, order, classes, texts, the 42 tokens, the 20 base rules and the single media query. `page.tsx` exports `dynamic = "force-dynamic"` and renders nothing from the environment except the result of `reviewSetup(process.env) === null`.
- **No secret in the browser bundle** (`code-reviewer`). The 6 JS chunks and the CSS chunk in `.next/static` contain no `ANTHROPIC_API_KEY`, `anthropic` or `@anthropic-ai`. The page text is only in the server chunks, and `src/` has no `"use client"`.
- **Dependencies.** `package.json` adds only the three exact devDependencies. `git diff package-lock.json` has 0 removed lines: 51 packages are added, all `dev`, and no existing version changes.
- **Scope.** The changed and new files are the ones the task allows. The diffs in `docs/tasks/` are Claude's (revision 2 of the task, and the index).
- **Tests and criteria.** AC1–AC7, AC9 and AC10 are proven by tests that assert the exact values of the task. The red run in the report matches the `Before` column, AC4 and AC5 included. The CSS rule finder of `tests/app/styles.test.ts` cannot match the wrong base rule: `a` does not match `a:hover`, `p` does not match `.page`, `.notice` does not match `.notice > :first-child`, and a missing rule fails. The exception is the media block, below.
- **`npm audit`** (report, Notes). It reports 8 findings in dependencies that already existed before this task, including `unzipper` (high, GHSA-2756-j7rr-9464) and `glob` through `archiver`. In `exceljs` 4.4.0 they are used only by the streaming classes `WorkbookReader` and `WorkbookWriter`, which `src/` does not use. This is not an issue of T-021. Claude reports it to the human partner separately.

### Issues

#### Critical (must fix before approval)

1. **`tests/app/styles.test.ts:92-93`: the AC8 check of the media query passes when the mobile `.page` rule is outside `@media (max-width: 47.99rem)`.**
   - **What is wrong.** `/^\s*\{([\s\S]*)\}\s*$/` runs on all the text after `@media (max-width: 47.99rem)`. It captures from the block's first `{` to the last `}` of the file, so every rule written after the media block counts as if it were inside it.
   - **Evidence.** Claude reproduced the test's logic in `tests/scripts/t021claude/media-mutant.mjs`, without changing any file of the task. The stylesheet under test was the real base rules, then `@media (max-width: 47.99rem) { .data { color: red; } }`, then a top-level `.page { padding: 0 var(--space-4); }`, then `.button { color: red; }`. The check returns `true`. It returns `false` only when no `.page` rule with that padding exists anywhere.
   - **Why it matters.** AC8 requires that rule inside the media query; the Context says the two `.page` rules "are told apart by position". A top-level `.page` rule with that padding, placed after the base rule, would change the padding at every width, and the test would still pass. The next tasks add rules to this file, so a rule after the media block is the normal case.
   - **Fix required.**
     - The test takes only the body of the media block: from the `{` that follows `@media (max-width: 47.99rem)` to the `}` that closes it, found by counting braces, not by taking the last `}` of the file.
     - It checks the `.page` rule with `ruleBlock` on that body alone.
     - With that change, the stylesheet described under Evidence makes `defines the base rules` fail. Show this in the report: run the test's extraction on that stylesheet, for example with a script under `tests/tmp/` that you delete afterwards, and give its output.
     - `src/app/globals.css` does not change.

#### Important (must fix before the next task depends on it)

None.
