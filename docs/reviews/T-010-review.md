# T-010 Review

- **Task:** docs/tasks/T-010-validate-ai-response.md
- **Report:** docs/reports/T-010-report.md
- **Verdict:** APPROVED

## Verification

Run by Claude on 2026-11-24, PowerShell, after the report was written.

| # | Command | Exit | Output | Result |
|---|---------|------|--------|--------|
| V1 | `node -e "console.log(require('./package.json').dependencies.zod)"` | 0 | `4.6.7` | PASS |
| V2 | `npx.cmd tsc --noEmit` | 0 | no output | PASS |
| V3 | `npx.cmd vitest run tests/review/response.test.ts` | 0 | `Tests  48 passed (48)` | PASS |
| V4 | `npm.cmd test` | 0 | `Tests  197 passed (197)` | PASS |
| V5 | port probe on `127.0.0.1:3000` | 0 | `free` | PASS |

Additional checks by Claude:

- **Scope:** Codex created `src/review/response.ts`, `tests/review/response.test.ts` and `docs/reports/T-010-report.md`. In `package.json` and `package-lock.json` the diff adds only `"zod": "4.6.7"` and its lock entry (MIT, with integrity hash). The other modified files in the working tree are Claude's or belong to T-008 and T-009. Nothing was left on drive C:.
- **Tests:** the 48 tests match Tables A, B and C, AC4 and AC5 name by name and value by value. The helpers are copied exactly from the task, and the assertions use `toEqual` on the whole outcome array. The report's red run shows the 48 tests failing on the missing module and the 149 existing tests passing.
- **Implementation:** matches the task's code block and exports nothing else. Every object of the schema is strict, and `index` is `z.int()`. The group is rejected on a schema failure or a wrong set of indexes. Rules 1–5 are checked in order and the first broken rule is returned. The review is returned without `index` and unchanged.
- **Differential check:** Claude compared the transpiled implementation with an independent prototype written before hand-off (`tests/scripts/t010/proto.cjs`). The comparison used 60 000 random responses, with two seeds, from a generator that reaches every outcome (valid, schema, rules 1–5) and includes malformed shapes: no difference (`tests/scripts/t010/diff.cjs`). Before hand-off, Claude also checked with zod 4.6.7 that the schema behaviours the tests rely on are real, and that the `z.ZodType<ReviewResponse>` annotation type-checks (`tests/scripts/t010/zod-check.cjs`).
- **Gap in the task, not an issue:** no row of the task's tables uses a C2 `FAIL` (`code-reviewer`), so a version that ignored C2 in rule 4 would pass the 48 tests. The code counts C2 (`src/review/response.ts:81`), and the differential check, which draws C2 at random, found no difference. A test row for it can be added when a task next changes `tests/review/response.test.ts`.
- `code-reviewer` found no issue.
- `security-engineer` found no issue. With the scripts in `tests/scripts/t010sec/` it checked that the function never throws on what `JSON.parse` can produce, including `__proto__` keys, 5000-level nesting and 50 MB strings. It also checked that the returned review is a new object with exactly the declared keys, and that the cost grows linearly: about 1 s for a schema-breaking response at the model's output limit. The risks it reported for later tasks are recorded in spec § 8.11: values remain untrusted text, `max_tokens` is fixed, characters XML does not allow are removed in the export, and the 32 767-character limit of an Excel cell is to be decided with the human partner in the export task.

## Issues

### Critical (must fix before approval)

None.

### Important (must fix before the next task depends on it)

None.
