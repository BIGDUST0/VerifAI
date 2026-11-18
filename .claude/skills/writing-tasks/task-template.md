# T-007: Reject uploads larger than 10 MB

<!--
A complete task, to copy and adapt. The comments state the rule for each
section; leave them out of the task you write.
Title: the outcome in a few words, verb first.
-->

- **Spec:** `docs/specs/2026-11-10-document-upload-design.md` § Limits
- **Requirements:** IF-003
- **Depends on:** T-006

<!--
Requirements: the IDs of the requirements in docs/ecss/TS.md that this task
implements, or `none` for a documentation task.
Depends on: the task that must be APPROVED first, or `none`.
-->

## Goal

`POST /documents` rejects any file larger than 10 485 760 bytes.

<!--
One sentence. A fact that is false now and true when the task is done.
The Acceptance Criteria say exactly what "rejects" means.
-->

## Context

The limit protects the 512 MB container the service runs in. The spec fixes it at 10 MB = 10 485 760 bytes and requires the check to happen before anything is written to disk. `settings.MAX_UPLOAD_BYTES` does not exist yet; this task creates it. A file of exactly 10 485 760 bytes is accepted.

<!--
Only what Codex cannot learn from the repository and needs in order not to
guess: why this exists, decisions the spec made, known traps. No narrative.
-->

## Preconditions

| # | Fact | Check | Expected |
|---|------|-------|----------|
| P1 | The suite is green | `pytest -q` | exit 0; last line starts with `41 passed` |
| P2 | Uploads are written by `save_upload` | `grep -c "def save_upload" src/app/storage.py` | exit 0; prints `1` |

<!--
Every fact the task relies on, with the command that checks it and the result
you saw when you ran it. Codex runs these before changing anything; a
different result means BLOCKED.
-->

## Acceptance Criteria

| # | When | Then | Proven by | Before |
|---|------|------|-----------|--------|
| AC1 | a 10 485 760-byte file is posted to `/documents` | status 201 | `tests/api/test_upload_limit.py::test_file_at_limit_is_accepted` | passes |
| AC2 | a 10 485 761-byte file is posted to `/documents` | status 413; body exactly `{"error": "file_too_large", "max_bytes": 10485760}` | `tests/api/test_upload_limit.py::test_file_over_limit_is_rejected` | fails |
| AC3 | the AC2 request has completed | the upload directory holds the same files as before the request | `tests/api/test_upload_limit.py::test_rejected_file_is_not_stored` | fails |

<!--
When: the exact input or state. Then: the exact observable result.
Proven by: the full id of one test, or one command.
Before: how that check ends before the production change. `fails` for new
behavior, `passes` for behavior that must not change.
-->

## Verification

Run from the repository root.

| # | Command | Expected |
|---|---------|----------|
| V1 | `pytest tests/api/test_upload_limit.py -q` | exit 0; last line starts with `3 passed` |
| V2 | `pytest -q` | exit 0; last line starts with `44 passed` |

The task is done when every command gives its expected result.

<!--
Every "Proven by" is covered by one of these commands. The last command is
always the project's whole suite.
-->

## Files

- **May change:** `src/app/api/documents.py`, `src/app/settings.py`
- **May create:** `tests/api/test_upload_limit.py`

<!-- Exact paths. Everything not listed is off limits. -->

## Out of Scope

- Limits per user or per file type
- Any change to `save_upload` or the storage backend
- A size check in the client

<!-- What Codex would be tempted to do while it is there, and must not. -->
