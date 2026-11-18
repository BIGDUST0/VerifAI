---
name: writing-tasks
description: Use when an approved design has to become work for Codex, when writing or revising a file in docs/tasks/, when a bug or change request has to be handed to Codex, or when Codex reported BLOCKED on an ambiguous or unverifiable task
---

# Writing Tasks

## Overview

A task is a contract Codex executes alone. It cannot ask you anything while it works. Whatever the task leaves open, Codex settles by guessing, and you find out at review.

**Core principle:** Codex must be able to run a command and know, without judgment, whether the goal is reached, and when it is not, which criterion failed.

**Violating the letter of these rules is violating the spirit of these rules.**

## The Iron Law

```
NO TASK WITHOUT A DECIDED SPEC AND A COMMAND THAT PROVES THE GOAL
```

## Before You Write

All three must hold for the part of the work you are about to write a task for.

1. **The spec is approved.** It is in `docs/specs/` and came through brainstorming. A request is not a spec, however detailed or urgent. For a development task, every requirement it implements is also in `docs/ecss/TS.md`, with its ID.
2. **You know the code the task touches.** Every path, name, fixture, and command in the task is one you saw in the repository. A fact you rely on and could not see goes in Preconditions with the command that checks it.
3. **Every decision the task needs is in the spec.** When the spec is silent:
   - The decision changes what a user of the software sees or can do: behavior, names in a public contract, access, data exposed. Your human partner decides. Ask, and wait for the answer.
   - Anything else is yours. Decide it, write it into the spec as your call, and say so when you hand off.

   A task never holds a decision the spec does not.

When a part of the work fails this gate, write no task for it. Write the tasks that pass, and tell your human partner exactly what is undecided. Codex waiting costs less than Codex building the wrong thing.

## One Task, One Goal

- The goal is one sentence: a fact that is false now and true when the task is done.
- Two outcomes are two tasks. So are a refactor and a behavior change, or a schema change and the code that uses it.
- Every acceptance criterion is needed for the goal to be true.
- Tasks that touch the same file are ordered with **Depends on**, never merged.
- A task longer than 400 lines is more than one task.

## The Task File

Write `docs/tasks/T-NNN-<slug>.md`. `NNN` is the next free number; numbers are never reused. Follow `task-template.md` in this directory: every section, in its order.

| Section | Holds |
|---------|-------|
| Header | The spec section the task implements; the IDs of the TS requirements it implements (`none` for a documentation task); the task it depends on |
| Goal | The one sentence |
| Context | What Codex cannot learn from the repository: why, decisions from the spec, known traps |
| Preconditions | Facts the task relies on, each with a command and its expected result |
| Acceptance Criteria | Per criterion: exact input, exact observable result, the named test or command that proves it, and whether that check passes before the change |
| Verification | The commands to run, each with its expected exit code and output |
| Files | Exact paths Codex may change and may create |
| Out of Scope | What Codex would be tempted to do and must not |

How Codex executes, loops on failures, stops, and reports is in `AGENTS.md`. The task does not repeat it.

## Criteria Codex Cannot Misread

Each criterion is binary: run the check, get yes or no.

| Instead of | Write |
|------------|-------|
| "rejects invalid dates" | "`--start 2026-02-30` → exit code 2, stderr exactly `invalid date: 2026-02-30`" |
| "search is faster" | the number and how it is measured: "at most 3 SQL statements per request, with 10 rows and with 1000" |
| "errors are user-friendly" | the exact message for each error |
| "works with large files" | the size at the boundary, and the result on each side of it |
| "tests cover the feature" | the full test id for each criterion |
| "adapt if the code differs" | a precondition. False means `BLOCKED` |
| "X or Y, whichever fits" | the one you chose |
| "N is fine, more is acceptable if..." | one number |

These words mean a decision is missing: fast, robust, clean, proper, correct, appropriate, user-friendly, efficient, handle, support, works, should, etc., e.g., if needed, as appropriate, where possible, or similar, provisional, for now, TBD. Replace each with a value, or go back to Before You Write.

## The Checks Are Part of the Contract

You design the checks. Codex writes them first, then makes them pass.

- Give each criterion the full id of its test (`path::name`) and the exact values the test asserts.
- State how the test ends before the change: `fails` for new behavior, `passes` for behavior that must not change. Codex's red run has to match. If it does not, the task's premise is wrong and Codex stops.
- A check a person has to look at is not a check. Turn it into a command, or go back to Before You Write.

## After Writing

1. Read the task as Codex: no conversation, no spec in your head. Could two competent developers do different things with any sentence? Fix it.
2. Run every Preconditions command yourself. The expected results in the task are results you saw.
3. Add the task to `docs/tasks/INDEX.md` with status `TODO`.
4. Hand off one task: tell your human partner which file is ready for Codex. Set it to `IN PROGRESS`.

`docs/tasks/INDEX.md` is the plan. Only you write it.

```markdown
# Task Index

| ID | Task | Kind | Spec | Requirements | Depends on | Status |
|----|------|------|------|--------------|------------|--------|
| T-001 | [Reject uploads larger than 10 MB](T-001-reject-oversized-uploads.md) | DEV | 2026-11-10-document-upload-design.md | IF-003 | none | APPROVED |
```

Kind is `DEV` for a development task or `DOC` for a documentation task, such as the SUM update of a documentation batch. Only `DEV` tasks count toward the batch trigger.

Status is one of `TODO`, `IN PROGRESS`, `APPROVED`, `BLOCKED`.

## Red Flags - STOP

- "Provisional", "for now", or "we can refine later" anywhere in a task
- A decision in the task that is not in the spec
- "Codex is idle" as a reason to hand off
- A criterion without a named test or command
- A done checklist someone has to judge ("works", "is covered")
- "Adapt", "if ... otherwise", "whichever": a branch Codex must choose
- A path or name you did not see in the repository and did not make a precondition
- A goal that needs "and" to join two outcomes

**All of these mean: stop. Go back to Before You Write.**

## Common Rationalizations

| Excuse | Reality |
|--------|---------|
| "Codex is idle, we can refine later" | Refining later is rework plus a review of code built on a guess. Idle is cheaper. |
| "I marked it provisional, so it's cheap to change" | Provisional in a task is a decision you made for your human partner. Codex builds it as final. |
| "The task is complete, nothing is left to interpret" | Complete is not decided. You moved the guess from Codex to yourself. |
| "I was told to skip the questions" | Then skip the questions you can answer from the spec. The rest still belong to your human partner. |
| "It's a senior dev, keep it lean" | Lean means no narrative. It never means fewer exact values. |
| "The spec is silent, I'll decide in the task" | Then the spec and the task disagree. Decide in the spec first. |
| "I raised it, a follow-up task will fix it" | Raised is not answered. Wait for the answer. |
| "I can't see the code, so Codex should adapt" | State what you rely on as a precondition. Adapting is deciding. |
| "Codex can map tests to criteria in the report" | Then Codex chooses what counts as proof. Name the test now. |
