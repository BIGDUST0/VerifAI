# T-017 Report

- **Task:** docs/tasks/T-017-readme.md
- **Status:** DONE
- **Revision:** 2

## Result

The README now identifies manual ECSS checking as the problem and places the Claude API key requirement in the future review workflow.

## Preconditions

These checks are the revision 1 baseline. The revision 2 work order is the `CHANGES REQUIRED` review.

| # | Result | Evidence |
|---|--------|----------|
| P1 | PASS | Exit 0. The file existence check printed `false`. |
| P2 | PASS | Exit 1. The README checker printed the single expected failure. See Red Run. |
| P3 | PASS | Exit 0. The installed checker dependency versions were `11.4.1 25.0.1`. |
| P4 | PASS | Exit 0. `npm.cmd test` reported `Test Files  10 passed (10)` and `Tests  254 passed (254)`. |
| P5 | PASS | Exit 0. The loopback port check printed `free`. |

## Acceptance Criteria

| # | Result | Evidence |
|---|--------|----------|
| AC1 | PASS | V1 confirmed the title, subtitle, badges and twelve populated sections in order. |
| AC2 | PASS | V1 checked the required content and examples. The final README matches the original file with the two exact sentence replacements from the review, including the credential formatting and the following template-download sentence. |
| AC3 | PASS | V1 parsed all four diagrams with Mermaid 11.4.1 and confirmed their sections and required labels. |
| AC4 | PASS | V1 confirmed the expandable sections and the blank lines after the summaries. |
| AC5 | PASS | V1 checked relative links, heading anchors and the forbidden text and email rules. |
| AC6 | PASS | V2 reported 254 passing tests. |

## Verification

**V1** ran `node tests/scripts/t017/check-readme.mjs`. Exit 0.

```text
OK
```

**V2** ran `npm.cmd test`. Exit 0.

```text
 Test Files  10 passed (10)
      Tests  254 passed (254)
   Duration  38.84s (tests 83%, import 16%, transform 1%)
```

**V3** ran the P5 loopback check after V2. Exit 0.

```powershell
node -e "require('net').connect(3000,'127.0.0.1').on('connect',()=>{console.log('busy');process.exit(1)}).on('error',()=>console.log('free'))"
```

```text
free
```

## Red Run

Revision 2 follows the review's verification loop. The revision 1 red run is retained here as baseline evidence.

`node tests/scripts/t017/check-readme.mjs` exited 1 before the README existed.

```text
FAIL README.md does not exist
```

## Iterations

None.

## Files Changed

- `README.md` updates the two sentences specified by the review.
- `docs/reports/T-017-report.md` records the review fixes and final verification evidence.

## Review Fixes

- Issue 1. The problem statement explicitly describes checking requirements by hand against ECSS guidance.
- Issue 2. The setup section places the Claude API key requirement in the review workflow once it becomes available and retains the sentence about downloading the template without a key.

## Notes

The README edits were delegated to `documentation_engineer`. V1 checked the relative links. In revision 1, HEAD requests to all five badge URLs returned HTTP 200.
