# T-012 Report

- **Task:** docs/tasks/T-012-prompt-and-request.md
- **Status:** DONE
- **Revision:** 2

## Result

The module embeds the reviewed system prompt at version 1 and builds a compact JSON request with the prescribed fields and a 1-based index for each requirement.

## Preconditions

| # | Result | Evidence |
|---|--------|----------|
| P1 | PASS | Exit 0. The summary printed `Test Files  7 passed (7)` and `Tests  209 passed (209)`. |
| P2 | PASS | Exit 0. The new-file check printed `false`. |
| P3 | PASS | Exit 0. The fixture check printed `false false 0d1a9dcdc36eea5d3c6484a1f6830d01e1b2bb383a40d79f12ac6c0c34eece48`. |
| P4 | PASS | Exit 0. The `ReviewItem` export check printed `true`. |
| P5 | PASS | Exit 0. The loopback port check printed `free`. |

## Acceptance Criteria

| # | Result | Evidence |
|---|--------|----------|
| AC1 | PASS | `tests/review/prompt.test.ts::prompt > holds the reviewed system prompt` passed in V2. |
| AC2 | PASS | `tests/review/prompt.test.ts::prompt > numbers the system prompt` passed in V2. |
| AC3 | PASS | `tests/review/prompt.test.ts::prompt > numbers the requirements of a group` passed in V2. |
| AC4 | PASS | `tests/review/prompt.test.ts::prompt > sends only the data the AI may receive` passed in V2. |
| AC5 | PASS | `tests/review/prompt.test.ts::prompt > keeps the requirement text unchanged` passed in V2. |
| AC6 | PASS | V4 reported 214 passing tests, including the 209 unchanged baseline tests. |

## Verification

**V1** ran `npx.cmd tsc --noEmit`. Exit 0 with no output.

**V2** ran `npx.cmd vitest run tests/review/prompt.test.ts`. Exit 0.

```text
 Test Files  1 passed (1)
      Tests  5 passed (5)
```

**V3** ran the source check with PowerShell's stop-parsing token. Exit 0.

```powershell
node --% -e "const s=require('fs').readFileSync('src/review/prompt.ts','utf8');console.log(/node:fs|from \"fs\"|require\(|readFile|@anthropic-ai/.test(s))"
```

```text
false
```

**V4** ran `npm.cmd test`. Exit 0.

```text
 Test Files  8 passed (8)
      Tests  214 passed (214)
```

**V5** ran the P5 loopback check. Exit 0.

```powershell
node -e "require('net').connect(3000,'127.0.0.1').on('connect',()=>{console.log('busy');process.exit(1)}).on('error',()=>console.log('free'))"
```

```text
free
```

## Red Run

`npx.cmd vitest run tests/review/prompt.test.ts` exited 1 before the module existed. The initial tests loaded the module in each test's setup so Vitest could report all five failures. The final tests use a static import with the same assertions.

```text
 FAIL  tests/review/prompt.test.ts > prompt > holds the reviewed system prompt
 FAIL  tests/review/prompt.test.ts > prompt > numbers the system prompt
 FAIL  tests/review/prompt.test.ts > prompt > numbers the requirements of a group
 FAIL  tests/review/prompt.test.ts > prompt > sends only the data the AI may receive
 FAIL  tests/review/prompt.test.ts > prompt > keeps the requirement text unchanged
Error: Cannot find module '/src/review/prompt' imported from D:/VSCode/Projects/AI Agents/tests/review/prompt.test.ts

 Test Files  1 failed (1)
      Tests  5 failed (5)
```

## Iterations

None.

## Files Changed

- `src/review/prompt.ts` embeds the reviewed prompt and serializes the permitted request fields.
- `tests/review/prompt.test.ts` covers the prompt hash, version, request layout, field allowlist and text round trip.
- `docs/reports/T-012-report.md` records the revision 2 implementation and evidence.

## Notes

- The specification correction cited by task revision 2 resolved the request-content conflict recorded in revision 1 of this report.
- The full test suite emitted Node's existing `DEP0190` deprecation warning in both the baseline and final runs.
