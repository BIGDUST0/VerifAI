# T-011 Review

- **Task:** docs/tasks/T-011-fake-reviewer.md
- **Report:** docs/reports/T-011-report.md
- **Verdict:** APPROVED

## Verification

Run by Claude on 2026-11-24, PowerShell, after the report was written.

| # | Command | Exit | Output | Result |
|---|---------|------|--------|--------|
| V1 | `npx.cmd tsc --noEmit` | 0 | no output | PASS |
| V2 | `npx.cmd vitest run tests/review/fake.test.ts` | 0 | `Tests  12 passed (12)` | PASS |
| V3 | SDK and environment check on `src/review/fake.ts` | 0 | `false` | PASS |
| V4 | `npm.cmd test` | 0 | `Tests  209 passed (209)` | PASS |
| V5 | port probe on `127.0.0.1:3000` | 0 | `free` | PASS |

Additional checks by Claude:

- **Scope:** Codex created `src/review/reviewer.ts`, `src/review/fake.ts`, `tests/review/fake.test.ts` and `docs/reports/T-011-report.md`. `src/review/response.ts`, its tests and `package.json` were last modified before the T-010 review (22:51 and 22:49, against 22:58) and are unchanged. Nothing was left on drive C:.
- **Tests:** the 12 tests have the names of AC1–AC12 and use the prescribed helpers; the only addition is `"T" as const`, a type annotation the task allows. They write the expected reviews as literals, separate from `FAKE_RECORDINGS`, and assert with `toEqual` on the whole result, awaiting every call. The report's red run shows the 12 tests failing on the missing module and the 197 existing tests passing.
- **Implementation:** both modules match the task's code blocks. The 9 recordings match Table R character for character. The precedence is error or unknown text first, then refusal, then malformed, then reviews; malformed passes `{ reviews: "malformed" }`, and indexes are `k + 1`. The lookup uses `Object.hasOwn`, so a text such as `constructor` or `__proto__` counts as having no recording, as the spec requires, instead of matching a member inherited from `Object.prototype`.
- **Differential check:** Claude compared the transpiled implementation with an independent prototype written before hand-off (`tests/scripts/t011/proto.cjs`). The comparison used 40 000 random groups of 1–10 requirements, with two seeds, drawing from the recorded texts, an unknown text and the texts `__proto__`, `constructor` and `toString`, with random code checks. It reached every outcome: valid, error, refusal, schema, rules 1, 3 and 4. The first run found differences on the inherited-member texts only. The cause was Claude's prototype, which read the table without `Object.hasOwn`; once it was fixed, there was no difference (`tests/scripts/t011/diff.cjs`).
- `code-reviewer` found no issue. `security-engineer` was not dispatched: the module holds fixed test data, reads no input other than the group it is given, and has no network, file or environment access (V3); the switch that enables it belongs to the next task.

## Issues

### Critical (must fix before approval)

None.

### Important (must fix before the next task depends on it)

None.
