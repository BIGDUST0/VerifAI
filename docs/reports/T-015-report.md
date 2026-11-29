# T-015 Report

- **Task:** docs/tasks/T-015-verdict-memory.md
- **Status:** DONE
- **Revision:** 1

## Result

The verdict memory stores successful AI outcomes in a JSON file and recalls them across module loads using a versioned key for the requested model.

## Preconditions

| # | Result | Evidence |
|---|--------|----------|
| P1 | PASS | Exit 0. The T-014 approval check printed `true`. |
| P2 | PASS | Exit 0. `npm.cmd test` printed `Test Files  9 passed (9)` and `Tests  239 passed (239)`. |
| P3 | PASS | Exit 0. The path existence check printed `false false false false`. |
| P4 | PASS | Exit 1 with no output from `git check-ignore data/verdict-memory.json tests/tmp/x`. |
| P5 | PASS | Exit 0. The exports check printed `true false true true`. |
| P6 | PASS | Exit 0. The loopback port check printed `free`. |

## Acceptance Criteria

| # | Result | Evidence |
|---|--------|----------|
| AC1 | PASS | `tests/review/verdict-memory.test.ts > constants > set the checklist version and the memory file path` passed in V2 and V4. |
| AC2 | PASS | `tests/review/verdict-memory.test.ts > verdictKey > hashes text, methods, checklist version, model and prompt version` passed in V2 and V4. |
| AC3 | PASS | `tests/review/verdict-memory.test.ts > verdictKey > ignores the order of the verification methods` passed in V2 and V4. |
| AC4 | PASS | `tests/review/verdict-memory.test.ts > verdictKey > changes when any part changes` passed in V2 and V4. |
| AC5 | PASS | `tests/review/verdict-memory.test.ts > recallVerdicts > returns null for every item when the file does not exist` passed in V2 and V4. |
| AC6 | PASS | `tests/review/verdict-memory.test.ts > rememberVerdicts > stores a valid result under the requested model, with the model that answered` passed in V2 and V4. |
| AC7 | PASS | `tests/review/verdict-memory.test.ts > recallVerdicts > ignores the requirement ID and keeps the order of the items` passed in V2 and V4. |
| AC8 | PASS | `tests/review/verdict-memory.test.ts > recallVerdicts > ignores entries stored with another checklist or system prompt version` passed in V2 and V4. |
| AC9 | PASS | `tests/review/verdict-memory.test.ts > rememberVerdicts > stores only valid results` passed in V2 and V4. |
| AC10 | PASS | `tests/review/verdict-memory.test.ts > rememberVerdicts > writes nothing when no result is valid or no model answered` passed in V2 and V4. |
| AC11 | PASS | `tests/review/verdict-memory.test.ts > rememberVerdicts > keeps the stored entries and replaces the entry with the same key` passed in V2 and V4. |
| AC12 | PASS | `tests/review/verdict-memory.test.ts > recallVerdicts > reads the entries stored before the module was loaded again` passed in V2 and V4. |
| AC13 | PASS | `tests/review/verdict-memory.test.ts > recallVerdicts > reads an unreadable file as an empty memory, replaced by the next store` passed in V2 and V4. |
| AC14 | PASS | `tests/review/verdict-memory.test.ts > recallVerdicts > reads a file with any entry of another form as an empty memory` passed in V2 and V4. |
| AC15 | PASS | `tests/review/verdict-memory.test.ts > rememberVerdicts > creates the missing folders and leaves no temporary file` passed in V2 and V4. |
| AC16 | PASS | V3 listed both paths as ignored. |

## Verification

**V1** ran `npx.cmd tsc --noEmit`. Exit 0 with no output.

**V2** ran `npx.cmd vitest run tests/review/verdict-memory.test.ts tests/review/prompt.test.ts`. Exit 0.

```text
 Test Files  2 passed (2)
      Tests  20 passed (20)
```

**V3** ran `git check-ignore data/verdict-memory.json tests/tmp/x`. Exit 0.

```text
data/verdict-memory.json
tests/tmp/x
```

**V4** ran `npm.cmd test`. Exit 0. The host CPU load sample before the run was 20%.

```text
 Test Files  10 passed (10)
      Tests  254 passed (254)
   Duration  43.97s (tests 84%, import 15%)
```

**V5** ran the data and fixture-directory check after V4. Exit 0.

```powershell
node -e "const f=require('fs');console.log(f.existsSync('data'), f.existsSync('tests/tmp') ? f.readdirSync('tests/tmp').length : 0)"
```

```text
false 0
```

The empty fixture root was removed after this check.

**V6** ran the P6 loopback check. Exit 0.

```powershell
node -e "require('net').connect(3000,'127.0.0.1').on('connect',()=>{console.log('busy');process.exit(1)}).on('error',()=>console.log('free'))"
```

```text
free
```

## Red Run

`npx.cmd vitest run tests/review/verdict-memory.test.ts` exited 1 before the production module existed. The test setup imported the module separately for each test during this run. The final tests use a static import at module scope and keep the reload test's separate dynamic import.

```text
 FAIL  tests/review/verdict-memory.test.ts > constants > set the checklist version and the memory file path
 FAIL  tests/review/verdict-memory.test.ts > verdictKey > hashes text, methods, checklist version, model and prompt version
 FAIL  tests/review/verdict-memory.test.ts > verdictKey > ignores the order of the verification methods
 FAIL  tests/review/verdict-memory.test.ts > verdictKey > changes when any part changes
 FAIL  tests/review/verdict-memory.test.ts > recallVerdicts > returns null for every item when the file does not exist
 FAIL  tests/review/verdict-memory.test.ts > recallVerdicts > ignores the requirement ID and keeps the order of the items
 FAIL  tests/review/verdict-memory.test.ts > recallVerdicts > ignores entries stored with another checklist or system prompt version
 FAIL  tests/review/verdict-memory.test.ts > recallVerdicts > reads the entries stored before the module was loaded again
 FAIL  tests/review/verdict-memory.test.ts > recallVerdicts > reads an unreadable file as an empty memory, replaced by the next store
 FAIL  tests/review/verdict-memory.test.ts > recallVerdicts > reads a file with any entry of another form as an empty memory
 FAIL  tests/review/verdict-memory.test.ts > rememberVerdicts > stores a valid result under the requested model, with the model that answered
 FAIL  tests/review/verdict-memory.test.ts > rememberVerdicts > stores only valid results
 FAIL  tests/review/verdict-memory.test.ts > rememberVerdicts > writes nothing when no result is valid or no model answered
 FAIL  tests/review/verdict-memory.test.ts > rememberVerdicts > keeps the stored entries and replaces the entry with the same key
 FAIL  tests/review/verdict-memory.test.ts > rememberVerdicts > creates the missing folders and leaves no temporary file
Error: Cannot find module '/src/review/verdict-memory' imported from D:/VSCode/Projects/AI Agents/tests/review/verdict-memory.test.ts
 Test Files  1 failed (1)
      Tests  15 failed (15)
```

P4 also established the expected before state for AC16. Neither path was ignored.

## Iterations

None.

## Files Changed

- `.gitignore` ignores the data and test fixture directories.
- `src/review/prompt.ts` defines `CHECKLIST_VERSION` directly below `SYSTEM_PROMPT_VERSION`.
- `src/review/verdict-memory.ts` hashes the verdict keys, validates stored entries and writes valid outcomes through a temporary file and rename.
- `tests/review/verdict-memory.test.ts` covers keys, storage, reload, malformed files and filesystem effects.
- `docs/reports/T-015-report.md` records the implementation and verification results.

## Notes

None.
