# T-017 Review

- **Task:** docs/tasks/T-017-readme.md
- **Report:** docs/reports/T-017-report.md
- **Verdict:** APPROVED (round 2)

## Round 2 — revision 2

### Verification

| # | Command | Exit | Output | Result |
|---|---------|------|--------|--------|
| V1 | `node tests/scripts/t017/check-readme.mjs` | 0 | `OK` | PASS |
| V2 | `npm.cmd test` | 0 | `Test Files  10 passed (10)`, `Tests  254 passed (254)` | PASS |
| V3 | `node -e "require('net').connect(3000,'127.0.0.1')…"` (P5 command) | 0 | `free` | PASS |

### Checks

- **Round 1 issue 1 closed.** `README.md:15` now ends with the exact sentence required: `Checking each requirement by hand against ECSS guidance is slow, and the same criteria are hard to apply consistently as the workbook changes.`
- **Round 1 issue 2 closed.** `README.md:230` is now exactly `The review, once available, calls the Claude API and needs `ANTHROPIC_API_KEY` in `.env.local` at the repository root. The template download works without a key.`
- **Nothing else changed in `README.md`.** Neither old sentence remains. The file still has 259 lines. Its size grew by 35 bytes, from 12 970 to 13 005, which is exactly the UTF-8 difference between the two old sentences and the two new ones.
- **The check is intact.** `tests/scripts/t017/check-readme.mjs`, `package.json` and `package-lock.json` are unchanged since before the task (last modified 21:47 and 21:42 on 2026-11-29).
- **Scope.** Since the round 1 review, revision 2 changed only `README.md` and `docs/reports/T-017-report.md`. `docs/tasks/INDEX.md` changed too, but that was Claude's status update. The report has Revision 2 and a `Review Fixes` section.
- **Code review.** `code-reviewer` covered revision 1 in round 1. Revision 2 replaces two sentences with the exact text the round 1 review prescribed, and Claude verified both verbatim, so no new review was dispatched.

### Issues

#### Critical (must fix before approval)

None.

#### Important (must fix before the next task depends on it)

None.

## Round 1 — revision 1

- **Verdict:** CHANGES REQUIRED

### Verification

| # | Command | Exit | Output | Result |
|---|---------|------|--------|--------|
| V1 | `node tests/scripts/t017/check-readme.mjs` | 0 | `OK` | PASS |
| V2 | `npm.cmd test` | 0 | `Test Files  10 passed (10)`, `Tests  254 passed (254)` | PASS |
| V3 | `node -e "require('net').connect(3000,'127.0.0.1')…"` (P5 command) | 0 | `free` | PASS |

### Checks

- **The check is intact.** `tests/scripts/t017/check-readme.mjs`, `package.json` and `package-lock.json` were last modified at 21:47 and 21:42 on 2026-11-29, before the task was written (21:48). Codex did not change them.
- **Scope.** Two files changed after the task was written and belong to T-017: `README.md` and `docs/reports/T-017-report.md`. The other files changed in that period belong to T-016 and documentation batch 2: `docs/ecss/SUM.md`, `docs/reports/T-016-report.md`, `docs/reviews/T-016-review.md`, `docs/tasks/INDEX.md`, `tests/scripts/t016/v2-review.txt`.
- **Content.** `code-reviewer` checked the README against the specs, `project_goal`, `package.json`, `src/`, `.claude/CLAUDE.md` and `AGENTS.md`, and Claude confirmed the findings below. The following are accurate:
  - the score formula and thresholds (`src/checks/score.ts`);
  - the verdict memory key (`src/review/verdict-memory.ts`);
  - the example, which matches the task word for word;
  - the architecture, with solid links only where the code connects today;
  - the version states;
  - the badge versions.

  The README mentions no other project, person, contact or licence, and gives no count that changes over time.

### Issues

#### Critical (must fix before approval)

None.

#### Important (must fix before the next task depends on it)

1. **`README.md:15`.**
   - **What is wrong:** "Checking each requirement against ECSS guidance takes time and makes it harder to apply the same criteria consistently as the workbook changes." The sentence states that checking against ECSS is the problem, which is what the product does. The problem is checking by hand (spec § 7, row 1: "controllarli a mano contro le regole ECSS è lento").
   - **Why it matters:** it is the first paragraph of the problem statement a reader sees.
   - **Fix:** replace the sentence with exactly: `Checking each requirement by hand against ECSS guidance is slow, and the same criteria are hard to apply consistently as the workbook changes.`
2. **`README.md:230`.**
   - **What is wrong:** "For Claude access, set `ANTHROPIC_API_KEY` in `.env.local` at the repository root." The sentence implies that a key gives access to something today. Nothing the page can reach calls the model (`src/app/page.tsx` offers only the template download).
   - **Why it matters:** this breaks the task's rule that no part of V1 the page does not offer yet is described as usable today (Context, "State of each version").
   - **Fix:** replace the sentence with exactly: `The review, once available, calls the Claude API and needs ANTHROPIC_API_KEY in .env.local at the repository root.` Keep `ANTHROPIC_API_KEY` and `.env.local` in backticks, as they are now. Keep the following sentence, `The template download works without a key.`, unchanged.

After the fixes, V1, V2 and V3 must give the same results as above. Change nothing else in `README.md`.
