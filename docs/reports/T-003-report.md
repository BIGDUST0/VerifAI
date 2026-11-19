# T-003 Report

- **Task:** docs/tasks/T-003-remove-dev-script.md
- **Status:** DONE
- **Revision:** 1

## Result

Removed the dev script from package.json; only the unchanged start and test scripts remain, and all eight existing tests pass.

## Preconditions

All preconditions were checked before editing package.json.

| # | Result |
|---|--------|
| P1 | PASS: exit 0; `next dev --hostname 127.0.0.1 --port 3000`. |
| P2 | PASS: `npm.cmd test` exited 0; `Tests  8 passed (8)`. |
| P3 | PASS: exit 0; SHA-256 `84755d880a980b61d5614f86ad37327f5c616bd4b54a04ef0826599d8d4cb27f`. |

T-002 is APPROVED in the task index and its review. Spec § 8.10 and DES-009 require removal of the development script.

## Acceptance Criteria

| # | Result | Evidence |
|---|--------|----------|
| AC1 | PASS | V1 printed `false`: no script value contains next dev. |
| AC2 | PASS | V2 printed exactly the required start/test object, preserving order and values. |
| AC3 | PASS | V3 reported `Tests  8 passed (8)`, exit 0. |

## Verification

All commands ran after the one-line change. V4 and V5 were also repeated after V3 completed; their final results are shown below.

### V1

Command:

```powershell
node -e "const s=require('./package.json').scripts;console.log(Object.values(s).some(v=>v.includes('next dev')))"
```

Exit code: 0.

```text
false
```

### V2

Command:

```powershell
node -e "console.log(JSON.stringify(require('./package.json').scripts))"
```

Exit code: 0.

```text
{"start":"next build && next start --hostname 127.0.0.1 --port 3000","test":"vitest run"}
```

### V3

Command: `npm.cmd test`

Exit code: 0.

```text
> requirements-reviewer@0.1.0 test
> vitest run


 RUN  v5.1.1 D:/VSCode/Projects/AI Agents

(node:13188) [DEP0190] DeprecationWarning: Passing args to a child process with shell option true can lead to security vulnerabilities, as the arguments are not escaped, only concatenated.
(Use `node --trace-deprecation ...` to show where the warning was created)

 Test Files  1 passed (1)
      Tests  8 passed (8)
   Start at  22:22:44
   Duration  38.55s (tests 99%)
```

### V4

Command: `git diff --name-only -- AGENTS.md`

Exit code: 0. No output.

### V5

Command:

```powershell
node -e "console.log(require('crypto').createHash('sha256').update(require('fs').readFileSync('package-lock.json')).digest('hex'))"
```

Exit code: 0.

```text
84755d880a980b61d5614f86ad37327f5c616bd4b54a04ef0826599d8d4cb27f
```

## Red Run

The task uses its inspection commands and the existing suite; no test files were added or modified.

Before the change, V1 exited 0 but printed `true`, so AC1 failed as expected:

```text
true
```

Before the change, V2 exited 0 but included the dev entry, so AC2 failed as expected:

```text
{"start":"next build && next start --hostname 127.0.0.1 --port 3000","dev":"next dev --hostname 127.0.0.1 --port 3000","test":"vitest run"}
```

The P2 suite run also establishes the passing before-state required for AC3. Command: `npm.cmd test`, exit 0:

```text
> requirements-reviewer@0.1.0 test
> vitest run


 RUN  v5.1.1 D:/VSCode/Projects/AI Agents

(node:22632) [DEP0190] DeprecationWarning: Passing args to a child process with shell option true can lead to security vulnerabilities, as the arguments are not escaped, only concatenated.
(Use `node --trace-deprecation ...` to show where the warning was created)

 Test Files  1 passed (1)
      Tests  8 passed (8)
   Start at  22:21:32
   Duration  57.49s (tests 99%)
```

## Iterations

None. The first full verification run passed.

## Files Changed

- `package.json`: deleted only the dev line in scripts.
- `docs/reports/T-003-report.md`: created this report with precondition, before-state, and final verification evidence.

## Notes

- The existing Node DEP0190 warning remains visible in the startup suite and was left unchanged.
- No development server was run. No dependencies were installed, no lock-file change was made, and no Git state-changing commands were run.
- Pre-existing working-tree changes outside this task were left untouched.

