# GSD Vibe workflow

Execute the selected mode end-to-end. Keep the main context lean by writing durable artifacts after each meaningful step.

## 1. Orient

1. Resolve the project root with `pwd` and, when available, `git rev-parse --show-toplevel`.
2. Read repository guidance from the target path outward and the nearest equivalent code and tests.
3. Inspect `git status --short --branch`, the current branch, remotes, and recent commits.
4. Look for `.planning/STATE.md`. If it exists, use resume mode rather than overwriting the project history.
5. For a bug, CI failure, regression, or broken build, inspect the concrete failure before proposing a fix.
6. Create a `todo` list for multi-step work.

## 2. New or onboard

Use `new` for a greenfield request and `onboard` for an existing repository.

1. Inspect the existing stack, architecture, tests, and user work. Do not invent a greenfield design for a brownfield repository.
2. Create or update `PROJECT.md`, `REQUIREMENTS.md`, and `ROADMAP.md` from the templates.
3. Give every requirement a stable `REQ-NNN` identifier and map it to a phase in `ROADMAP.md`.
4. Keep phases vertical and user-visible when possible. Each phase needs a goal, requirement links, and an artifact directory.
5. Initialize `STATE.md` with the real current position and next action.
6. Stop for roadmap approval when the user has not already authorized the full implementation. High-risk or ambiguous scope always requires explicit approval.

## 3. Discuss a phase

1. Read the phase goal, linked requirements, prior decisions, and relevant code.
2. Identify implementation choices that materially change target, scope, risk, or delivery.
3. Ask only unresolved questions. Use evidence from the repository before asking.
4. Write `CONTEXT.md` with decisions, evidence, open questions, and explicit non-goals.
5. Update `STATE.md` to `discussing` while decisions are open, then to `planned` only after planning finishes.

## 4. Plan

1. Read `CONTEXT.md`, the nearest patterns, and the tests that constrain the change.
2. Write `PLAN.md` using the template. Tasks are atomic, ordered, and executable sequentially in the current Vibe context.
3. Every task must name its files, action, verification command, and observable done criterion.
4. Prefer the smallest correct change and existing dependencies, style, architecture, and test conventions.
5. Include a final verification task when the phase needs cross-cutting checks.
6. Update `STATE.md` with status `planned`, the current phase, and the next task.
7. Run `scripts/validate.cjs` against the project root and resolve all errors.
8. Obtain plan approval when required by the request's scope or risk. Record the approval source in `CONTEXT.md` or `STATE.md`.

## 5. Execute

1. Confirm that the plan is approved. Read the current task and nearby code before editing.
2. Mark exactly one todo item `in_progress` and complete it only when its done criterion and checks pass.
3. Implement one task at a time. Do not simulate parallel executors.
4. Run the narrowest useful test first, then broader checks when risk warrants.
5. Record actual files changed, commands run, results, and deviations in `SUMMARY.md` after each meaningful unit.
6. Commit only when the user request or session delivery rules require it. Stage intended files explicitly and inspect `git status --short` before every commit.
7. If work is blocked, set `STATE.md` to `blocked`, record the exact blocker and next action, and ask at most one focused question.

## 6. Verify

1. Run the relevant tests, lint, typecheck, build, smoke, or integration checks.
2. Run `scripts/validate.cjs` and inspect `git status` plus the complete diff.
3. Map each linked requirement to concrete evidence in `VERIFICATION.md`.
4. Use exactly one verdict:
   - `passed`: every requirement has sufficient executed evidence and no known blocking gap remains.
   - `gaps_found`: implementation or evidence is incomplete; name the gaps and next action.
   - `human_needed`: automated evidence is insufficient and a person must evaluate the result.
5. Never use `passed` for unrun, failed, unreadable, or unevaluated checks.
6. Update `ROADMAP.md` and `STATE.md` to match the verdict. A `gaps_found` verdict routes to gap-closure planning, not completion.

## 7. Resume or report status

1. Read `STATE.md`, the current phase artifacts, and the current Git state.
2. Run the validator and compare the recorded next action with reality.
3. Continue the recorded next action without restarting completed tasks or overwriting history.
4. If artifacts are stale or contradictory, report the mismatch and ask one focused question before mutating them.
5. For status-only requests, do not edit code or artifacts; summarize the validated state and blockers.

## 8. Ship

1. Confirm that delivery was requested and identify the exact target repository and change request, if any.
2. Read the repository's contribution and pull-request rules. Some repositories require an approved issue and forbid draft pull requests; do not open a non-compliant PR.
3. Inspect the final diff, `git status --short`, and the absence of secrets or unrelated files.
4. Commit focused changes with the repository's commit style.
5. Push only to a branch permitted by the session. Never force-push to get past a rejection.
6. Open a change request only when the session and repository both allow it and all required approvals exist.
7. Report the branch, commit, change-request URL, or exact delivery blocker. Local sandbox paths are not a delivery mechanism.

## State transitions

| Current evidence | Next state |
| --- | --- |
| Requirements or decisions are open | `discussing` |
| Plan exists and validates | `planned` |
| Approved task implementation has started | `in_progress` |
| Implementation finished and checks are being evaluated | `needs_verification` |
| Human review or action is required | `needs_review` or `blocked` |
| Verification passed and delivery finished | `complete` |
