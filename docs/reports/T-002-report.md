# T-002 Report

- **Task:** docs/tasks/T-002-reject-foreign-host-header.md
- **Status:** DONE
- **Revision:** 1

## Result

The application accepts only the exact Host values localhost:3000 and 127.0.0.1:3000, returning HTTP 403 with the body Forbidden for other values through a proxy with no matcher.

## Preconditions

All checks ran before changing any files; P3 ran after the P1 test server stopped.

| # | Result |
|---|--------|
| P1 | PASS: `npm.cmd test` exited 0; `Tests  2 passed (2)`. |
| P2 | PASS: the prescribed proxy/middleware existence command exited 0; `false`. |
| P3 | PASS: the prescribed loopback connection command exited 0; `free`. |

The task index records T-001 as APPROVED. The implementation follows spec § 8.8.2, requirement DES-008, and the bundled Next.js proxy documentation.

## Acceptance Criteria

All named tests are in `tests/server/startup.test.ts`. Host-header cases run under `startup > host header` using the existing server and real GET requests made with `node:http` to 127.0.0.1:3000.

| # | Result | Evidence |
|---|--------|----------|
| AC1 | PASS | `startup > host header > accepts Host localhost:3000` passed in V2; status 200 and required heading regex. |
| AC2 | PASS | `startup > host header > accepts Host 127.0.0.1:3000` passed in V2; status 200 and required heading regex. |
| AC3 | PASS | `startup > host header > rejects Host evil.example:3000` passed in V2; status 403 and body exactly Forbidden. |
| AC4 | PASS | `startup > host header > rejects Host localhost without port` passed in V2; status 403 and body exactly Forbidden. |
| AC5 | PASS | `startup > host header > rejects Host with a local prefix` passed in V2; status 403 and body exactly Forbidden. |
| AC6 | PASS | `startup > host header > rejects Host evil.example:3000 on a path with no route` passed in V2; status 403 and body exactly Forbidden at /does-not-exist. |
| AC7 | PASS | Both existing T-001 tests passed in V2, unchanged. |

## Verification

All commands ran from the repository root after the final code change.

### V1

Command: `npx.cmd tsc --noEmit`

Exit code: 0. No output.

### V2

Command: `npm.cmd test`

Exit code: 0.

```text
> requirements-reviewer@0.1.0 test
> vitest run


 RUN  v5.1.1 D:/VSCode/Projects/AI Agents

(node:5624) [DEP0190] DeprecationWarning: Passing args to a child process with shell option true can lead to security vulnerabilities, as the arguments are not escaped, only concatenated.
(Use `node --trace-deprecation ...` to show where the warning was created)

 Test Files  1 passed (1)
      Tests  8 passed (8)
   Start at  22:49:22
   Duration  17.67s (tests 100%)
```

### V3

Command:

```powershell
node -e "require('net').connect(3000,'127.0.0.1').on('connect',()=>{console.log('busy');process.exit(1)}).on('error',()=>console.log('free'))"
```

Exit code: 0.

```text
free
```

## Red Run

The six tests were added before creating src/proxy.ts. Command: `npm.cmd test`. Exit code: 1.

- AC1 and AC2 passed, as specified in the Before column.
- AC3, AC4, and AC5 failed because the server returned 200 instead of 403.
- AC6 failed because the nonexistent route returned 404 instead of 403.
- Both T-001 tests (AC7) passed.

The four failures establish the missing Host check on the running application. They detect acceptance of foreign or incomplete hosts, acceptance based only on a local prefix, and a check that fails to intercept a nonexistent route. The allowed-host tests preserve access for the two exact permitted values.

```text
> requirements-reviewer@0.1.0 test
> vitest run


 RUN  v5.1.1 D:/VSCode/Projects/AI Agents

(node:5200) [DEP0190] DeprecationWarning: Passing args to a child process with shell option true can lead to security vulnerabilities, as the arguments are not escaped, only concatenated.
(Use `node --trace-deprecation ...` to show where the warning was created)
 ❯ tests/server/startup.test.ts (8 tests | 4 failed) 15135ms
   ❯ startup (8)
     ❯ host header (6)
       × rejects Host evil.example:3000 14ms
       × rejects Host localhost without port 5ms
       × rejects Host with a local prefix 5ms
       × rejects Host evil.example:3000 on a pat… 31ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 4 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/server/startup.test.ts > startup > host header > rejects Host evil.example:3000
 FAIL  tests/server/startup.test.ts > startup > host header > rejects Host localhost without port
 FAIL  tests/server/startup.test.ts > startup > host header > rejects Host with a local prefix
AssertionError: expected 200 to be 403 // Object.is equality

- Expected
+ Received

- 403
+ 200

 ❯ tests/server/startup.test.ts:134:31
    132|       expect(server.exitCode).toBe(null);
    133|       const response = await getWithHost(host, path);
    134|       expect(response.status).toBe(403);
       |                               ^
    135|       expect(response.body).toBe("Forbidden");
    136|     }, 6000);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/2]⎯

 FAIL  tests/server/startup.test.ts > startup > host header > rejects Host evil.example:3000 on a pat…
AssertionError: expected 404 to be 403 // Object.is equality

- Expected
+ Received

- 403
+ 404

 ❯ tests/server/startup.test.ts:134:31
    132|       expect(server.exitCode).toBe(null);
    133|       const response = await getWithHost(host, path);
    134|       expect(response.status).toBe(403);
       |                               ^
    135|       expect(response.body).toBe("Forbidden");
    136|     }, 6000);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/2]⎯


 Test Files  1 failed (1)
      Tests  4 failed | 4 passed (8)
   Start at  22:48:48
   Duration  15.56s (tests 99%)
```

## Iterations

None. The first full verification run after adding the proxy passed. The expected red run is recorded above.

## Files Changed

- `src/proxy.ts`: created the named proxy function; reads request.headers.get("host"), compares the two exact strings, rejects all other values (including null) with status 403 and body Forbidden, and otherwise continues the request. No matcher is exported.
- `tests/server/startup.test.ts`: added the node:http request import and the nested host header block containing the six required cases and their HTTP helper. Existing tests and lifecycle hooks were left unchanged.
- `docs/reports/T-002-report.md`: created the task report with precondition, red-run, and final verification evidence.

## Notes

- The existing Node 24 DEP0190 warning remains visible for the task-prescribed npm.cmd spawn with shell: true. The startup lifecycle was outside this task's change scope and was left unchanged.
- Existing working-tree changes outside the allowed files were left untouched. No Git state-changing commands were run.

