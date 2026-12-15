# T-029: Separate the upload outcome from the review progress in section 3

- **Spec:** `docs/specs/2026-12-13-v1-page-interface-design.md` § 3.5 (space between two notices, decided by the human partner on 2026-12-15)
- **Requirements:** FUN-003
- **Depends on:** T-028

## Goal

In section 3, the notice of the last upload and the notice below it are 1rem apart.

## Context

- **Why:** when a file is refused after a finished review, section 3 shows two notices: the red one in `#outcome`, and the green `Last review complete: …` in `#progress`, right after it. Their borders touch, so they look like one box.
- **The change:** `src/app/globals.css` gains one rule, before the `@media` block, with exactly this declaration:

  | Selector | Declaration |
  |----------|-------------|
  | `#outcome .notice` | `margin-bottom: var(--space-4);` |

  Nothing else changes: not the other notices, not the markup.

## Preconditions

| # | Fact | Check | Expected |
|---|------|-------|----------|
| P1 | T-028 is approved | `node -e "console.log(require('fs').readFileSync('docs/tasks/INDEX.md','utf8').split('\n').find(x=>x.includes('(T-028-')).includes('APPROVED'))"` | exit 0; prints `true` |
| P2 | The suite passes | `npm.cmd test` | exit 0; the Vitest summary reports `Test Files  19 passed (19)` and `Tests  361 passed (361)` |
| P3 | The rule does not exist, and both regions do | `node -e "const f=require('fs');const s=f.readFileSync('src/app/review-sections.tsx','utf8');console.log(f.readFileSync('src/app/globals.css','utf8').includes('#outcome'), s.includes('id='+String.fromCharCode(34)+'outcome'), s.includes('id='+String.fromCharCode(34)+'progress'))"` | exit 0; prints `false true true` |
| P4 | Port 3000 is free on 127.0.0.1 | `node -e "require('net').connect(3000,'127.0.0.1').on('connect',()=>{console.log('busy');process.exit(1)}).on('error',()=>console.log('free'))"` | exit 0; prints `free` |

## Acceptance Criteria

| # | When | Then | Proven by | Before |
|---|------|------|-----------|--------|
| AC1 | `src/app/globals.css` is read, and only the part before `@media` is checked | `ruleBlock` finds `#outcome .notice`, and its block contains `margin-bottom: var(--space-4);` | `tests/app/styles.test.ts > globals.css > separates the upload outcome from the progress` | fails |
| AC2 | the existing tests run, unchanged | they pass (V3) | V3 | passes |

## Verification

Run from the repository root.

| # | Command | Expected |
|---|---------|----------|
| V1 | `npx.cmd tsc --noEmit` | exit 0; no output |
| V2 | `npx.cmd vitest run tests/app/styles.test.ts` | exit 0; the Vitest summary reports `Tests  7 passed (7)` |
| V3 | `npm.cmd test` | exit 0; the Vitest summary reports `Test Files  19 passed (19)` and `Tests  362 passed (362)` |
| V4 | the P4 command, after V3 | exit 0; prints `free` |

Run P2 and V3 when the computer runs no other heavy work (spec V1 § 8.10). Run one of them once more, recording both runs in the report, only when its sole failure is one of these in `tests/server/startup.test.ts`:
- `JavaScript heap out of memory` during `next build` (`docs/ecss/TR.md` § 5.2, PB-9): close other programs first;
- `Command failed: taskkill` in `afterAll`, with every test passed (`docs/reviews/T-025-review.md`, Anomaly outside the task): check first that the P4 command prints `free`.

The task is done when every command gives its expected result.

## Files

- **May create:** `docs/reports/T-029-report.md`
- **May change:**
  - `src/app/globals.css`: the one rule of Context
  - `tests/app/styles.test.ts`: the new test only

## Out of Scope

- Space around any other notice, such as the missing key notice or the `Retrying…` notice.
- The highlighted words of the suggested requirement: they are T-030.
