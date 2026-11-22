# T-004 Review

- **Task:** docs/tasks/T-004-download-template.md
- **Report:** docs/reports/T-004-report.md (revision 1)
- **Verdict:** APPROVED

## Verification

Run by Claude on 2026-11-19, Git Bash.

| # | Command | Exit | Output | Result |
|---|---------|------|--------|--------|
| V1 | `node -e "console.log(require('./package.json').dependencies.exceljs)"` | 0 | `4.4.0` | PASS |
| V2 | `npx.cmd tsc --noEmit` | 0 | no output | PASS |
| V3 | `npx.cmd vitest run tests/template/generate.test.ts` | 0 | `Tests  3 passed (3)` | PASS |
| V4 | `npm.cmd test` | 0 | `Tests  13 passed (13)` | PASS |
| V5 | single-definition check | 0 | four lines, each ending in `src/template/definition.ts` | PASS |
| V6 | `node -e "console.log(JSON.stringify(require('./package.json').scripts))"` | 0 | `{"start":"next build && next start --hostname 127.0.0.1 --port 3000","test":"vitest run"}` | PASS |
| V7 | port probe on `127.0.0.1:3000` | 0 | `free` | PASS |

Additional checks by Claude:

- Scope: the product files modified after the T-003 review are `src/app/page.tsx`, `src/app/template/route.ts`, `src/template/definition.ts`, `src/template/generate.ts`, `tests/server/startup.test.ts`, `tests/template/generate.test.ts`, `package.json` and `package-lock.json`, all allowed by the task. In `package.json`, npm added `"exceljs": "4.4.0"` and sorted `devDependencies` alphabetically with unchanged values, as a side effect of the prescribed install command.
- Tests: the five new tests carry the names of AC1–AC5 and assert the literal values the task requires. `tests/template/generate.test.ts` does not import `src/template/definition.ts`. The report's red run shows all five failing before the change (missing module, `404`, missing anchor) and the 8 existing tests passing.
- `npm.cmd audit`: 2 moderate findings, `uuid` < 11.1.1 (GHSA-w5hq-g745-h8pq) and `exceljs`, which depends on it. The advisory concerns uuid v3/v5/v6 called with a caller-supplied buffer. exceljs 4.4.0 calls only `uuidv4()` without a buffer (`node_modules/exceljs/lib/xlsx/xform/sheet/cf-ext/cf-rule-ext-xform.js:1,43,77`), so the application is not exposed. The fix npm proposes downgrades exceljs to 3.4.0 and is not taken. Not an issue for this task.
- `code-reviewer` found no Critical or Important issue.

## Issues

### Critical (must fix before approval)

None.

### Important (must fix before the next task depends on it)

None.
