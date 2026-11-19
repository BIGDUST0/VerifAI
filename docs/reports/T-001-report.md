# T-001 Report

- **Task:** docs/tasks/T-001-serve-app-on-loopback.md (revision 2)
- **Status:** DONE
- **Revision:** 3

## Result
The application passes V1–V5; the startup tests now reject an occupied port before spawning the application and assert that the spawned process has not exited before either test proceeds.

## Preconditions
The following precondition evidence was captured during revision 2 before creating application or test files. This review pass follows AGENTS.md's After a Review procedure; the original empty-project preconditions were not rerun against the implemented application. The port was checked before reproducing V5 and printed `free` with exit 0.

| # | Result |
|---|--------|
| P1 | PASS: `node --version` exited 0; `v24.14.1`. |
| P2 | PASS: `npm.cmd --version` exited 0; `11.11.0`. |
| P3 | PASS: prescribed package existence check exited 0; `false`. |
| P4 | PASS: prescribed loopback connection check exited 0; `free`. |
| P5 | PASS: prescribed network-interface check exited 0; `true`. |

The revision 1 PowerShell blocker is resolved by the task's revised .cmd invocations. No execution policy was changed.

## Acceptance Criteria
| # | Result | Evidence |
|---|--------|----------|
| AC1 | PASS | V1 printed `true` for the resolved TypeScript strict option. |
| AC2 | PASS | `tests/server/startup.test.ts::startup > serves the page on 127.0.0.1:3000` passed in V3; checks HTTP 200 and the exact required heading regex. |
| AC3 | PASS | `tests/server/startup.test.ts::startup > refuses connections on a non-loopback IPv4 address` passed in V3; checks ECONNREFUSED within 5000 ms on the first non-loopback IPv4 interface. |
| AC4 | PASS | V2 exited 0 with no output. |
| AC5 | PASS | V4 exited 0 and printed `free` both after V3 and after V5. |

## Verification
Dependencies from revision 2 were reused. The following evidence is from the final full V1–V5 verification run after both review fixes. No implementation changes followed this run.

### V1
Command:

```powershell
node -e "const c=require('child_process').execSync('npx.cmd tsc --showConfig').toString();console.log(JSON.parse(c).compilerOptions.strict)"
```

Exit code: 0.

```text
true
```

### V2
Command: `npx.cmd tsc --noEmit`

Exit code: 0. No output.

### V3
Command: `npm.cmd test`

Exit code: 0.

```text
> requirements-reviewer@0.1.0 test
> vitest run


 RUN  v5.1.1 D:/VSCode/Projects/AI Agents

(node:23100) [DEP0190] DeprecationWarning: Passing args to a child process with shell option true can lead to security vulnerabilities, as the arguments are not escaped, only concatenated.
(Use `node --trace-deprecation ...` to show where the warning was created)

 Test Files  1 passed (1)
      Tests  2 passed (2)
   Start at  22:42:59
   Duration  15.64s (tests 99%)
```

### V4
Command:

```powershell
node -e "require('net').connect(3000,'127.0.0.1').on('connect',()=>{console.log('busy');process.exit(1)}).on('error',()=>console.log('free'))"
```

Exit code: 0.

```text
free
```

V4 was repeated after V5: exit code 0, output `free`.

### V5
Command, exactly as specified by the review:

```powershell
node -e "const s=require('net').createServer().listen(3000,'127.0.0.1',()=>{const r=require('child_process').spawnSync('npm.cmd',['test'],{shell:true,encoding:'utf8'});const out=r.stdout+r.stderr;console.log(r.status!==0&&out.includes('Port 3000 is already in use'));s.close()})"
```

Exit code: 0.

```text
true
(node:13664) [DEP0190] DeprecationWarning: Passing args to a child process with shell option true can lead to security vulnerabilities, as the arguments are not escaped, only concatenated.
(Use `node --trace-deprecation ...` to show where the warning was created)
```

The `true` result proves that the nested test command failed and reported the prescribed occupied-port message. The subsequent V4 result confirms cleanup.

## Red Run
### Review regression, before revision 3 changes
The exact V5 command above was run before editing startup.test.ts. It exited 0 but printed `false`, reproducing Claude's finding:

```text
false
(node:13816) [DEP0190] DeprecationWarning: Passing args to a child process with shell option true can lead to security vulnerabilities, as the arguments are not escaped, only concatenated.
(Use `node --trace-deprecation ...` to show where the warning was created)
```

Code inspection also confirmed the two causes: the readiness loop accepted any HTTP response without checking for an existing listener, and neither test checked `server.exitCode` before exercising its behavior.

### Original implementation red run, retained from revision 2
The two startup tests were written before production code, then `npm.cmd test` was run while package.json was absent.

Exit code: 1.

```text
npm error code ENOENT
npm error syscall open
npm error path D:\VSCode\Projects\AI Agents\package.json
npm error errno -4058
npm error enoent Could not read package.json: Error: ENOENT: no such file or directory, open 'D:\VSCode\Projects\AI Agents\package.json'
npm error enoent This is related to npm not being able to find a file.
npm error enoent
npm error A complete log of this run can be found in: C:\Users\39342\AppData\Local\npm-cache\_logs\2026-11-18T21_30_29_300Z-debug-0.log
```

As explicitly allowed by the task, the absent package and toolchain count as the failing before-state for V1, V2, and V3 (AC1–AC4). V1 and V2 were not invoked before installation; the Vitest tests could not execute individually without package.json.

The V4 command was also run before production code, exited 0, and printed:

```text
free
```

This establishes the passing before-state for AC5.

## Iterations
| # | Failed check | Expected | Actual | Root cause | Fix |
|---|--------------|----------|--------|------------|-----|
| 1 | Review V5 replay before the fix | exit 0; `true` | exit 0; `false` | No TCP occupied-port probe ran before spawning the application; the required error message was absent. | Probe loopback first and reject an existing listener with `Port 3000 is already in use`. |

The first full V1–V5 run after the review fixes passed. No failed verification rounds occurred during the original implementation.

## Review Fixes
- **I-1:** added a TCP probe at the start of `beforeAll`, before `spawn`. A successful connection is closed and rejects with exactly `Port 3000 is already in use`; only ECONNREFUSED allows startup, and other connection errors propagate. V5 changed from `false` before the fix to `true` afterward.
- **I-2:** added `expect(server.exitCode).toBe(null)` as the first assertion in both tests. Both tests passed in the final V3 run.

## Files Changed
This review revision changes only:

- `tests/server/startup.test.ts`: added the occupied-port probe and the first assertion in both tests, as specified in the review.
- `docs/reports/T-001-report.md`: raised the revision to 3, replaced verification evidence, and recorded both review fixes and the regression red run.

## Notes
- Node 24 emits DEP0190 for the task-required `spawn("npm.cmd", ["start"], { shell: true })` invocation. The command and argument are fixed literals. The warning remains visible; it was not suppressed.
- The review's V5 wrapper also emits DEP0190 because it uses `spawnSync` with `shell: true`; its stdout is the required `true`.
- The optional Sharp WebAssembly/transitive-package observation recorded in revision 2 was outside this review's scope and was left alone.
- Existing working-tree changes to the spec and task were present before this review pass and were left untouched.
- No Git state-changing commands were run. The test server was stopped; V4 confirms the port is free.

