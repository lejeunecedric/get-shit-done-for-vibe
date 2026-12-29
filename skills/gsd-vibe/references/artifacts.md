# Planning artifact contract

## Layout

```text
.planning/
  PROJECT.md
  REQUIREMENTS.md
  ROADMAP.md
  STATE.md
  phases/
    01-short-slug/
      CONTEXT.md
      PLAN.md
      SUMMARY.md
      VERIFICATION.md
```

Use the templates in `templates/`. Replace every placeholder and remove instructional placeholder rows before considering an artifact final.

## Project artifacts

- `PROJECT.md`: vision, users, scope, non-goals, and technical constraints.
- `REQUIREMENTS.md`: one table row per `REQ-NNN`, with an acceptance criterion and phase mapping.
- `ROADMAP.md`: one `## Phase NN — Name` section per phase, with status, goal, requirements, and artifact path.
- `STATE.md`: frontmatter plus the actual current position, last action, next action, blockers, and recent decisions.

Requirement identifiers are unique. Every requirement must appear in the roadmap. Future roadmap phases may not have directories yet; this is a warning, not an error.

## Phase artifacts

- `CONTEXT.md`: goal, locked decisions, evidence, open questions, and non-goals.
- `PLAN.md`: frontmatter and one or more `<task>` blocks.
- `SUMMARY.md`: actual implementation evidence, files, checks, deviations, and next action.
- `VERIFICATION.md`: requirement-by-requirement evidence and one honest verdict.

Phase directories use `NN-short-slug`, where `NN` is two digits and the slug contains only lowercase letters, digits, and hyphens. The phase frontmatter identity must match its directory and roadmap section.

## Status values

`STATE.md` accepts:

- `new`
- `discussing`
- `planned`
- `in_progress`
- `needs_verification`
- `needs_review`
- `blocked`
- `complete`

`PLAN.md` accepts `draft`, `planned`, `approved`, `in_progress`, and `complete`.

`SUMMARY.md` accepts `in_progress`, `complete`, and `incomplete`.

`VERIFICATION.md` accepts `passed`, `gaps_found`, and `human_needed`.

## Task schema

```xml
<task id="01-01">
  <name>Short observable task</name>
  <files>src/example.js, tests/example.test.js</files>
  <action>Specific change to make after reading current code.</action>
  <verify>node --test tests/example.test.js</verify>
  <done>Observable result and required check outcome.</done>
</task>
```

Task identifiers are unique within a plan. All five fields are required and non-empty. Tasks execute sequentially unless the session explicitly provides a safe parallelism mechanism.

## Verification evidence

A verdict is a claim about evidence, not effort or intent.

- Record the exact commands and their outcomes.
- Link each requirement to code, tests, or human evidence.
- Name unreadable, unrun, failed, and blocked checks explicitly.
- `passed` requires a summary and sufficient evidence for every linked requirement.
- `gaps_found` requires a gap-closure next action.
- `human_needed` names the person-visible behavior that must be evaluated.

## Validation

From the repository containing this skill:

```bash
node skills/gsd-vibe/scripts/validate.cjs /absolute/path/to/project
```

The command emits JSON with `ok`, `errors`, `warnings`, and `phases` fields. Exit codes are:

- `0`: no validation errors.
- `1`: one or more validation errors.
- `2`: invalid invocation or an unexpected validator failure.

Warnings require review but do not alone make the result fail. The validator does not execute the plan's verification commands and cannot prove behavioral correctness.
