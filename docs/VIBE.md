# GSD for Vibe

GSD for Vibe is a native skill for **Vibe Code by Mistral AI**. It keeps the useful GSD discipline—explicit requirements, small plans, persistent state, and evidence-based verification—while removing dependencies on Claude-specific runtime features.

## Design differences

| Legacy GSD | GSD for Vibe |
| --- | --- |
| `/gsd-*` slash commands | Natural-language requests routed by one `gsd-vibe` skill |
| Fresh-context subagents and parallel waves | Sequential tasks in the current Vibe session |
| Claude `Read`, `Write`, `Edit`, `Task`, and hook names | Vibe tools such as `read_file`, `write_file`, `edit`, `todo`, and `bash` |
| Runtime-specific installer and plugin | Self-contained skill directory with relative references |
| Model-tier routing across providers | Current session model; no invented model switching |
| Prompt-only artifact conventions | Templates plus a deterministic Node validator |

## Skill contents

```text
skills/gsd-vibe/
  SKILL.md
  references/
    workflow.md
    vibe-runtime.md
    artifacts.md
  templates/
    project.md
    requirements.md
    roadmap.md
    state.md
    context.md
    plan.md
    summary.md
    verification.md
  scripts/
    validate.cjs
```

Keep this directory together when loading or copying the skill. `SKILL.md` resolves its instructions and templates through relative paths.

## Load and use

Load `gsd-vibe` through the Vibe skill catalog. Discovery and installation are controlled by the host Vibe version; this project does not assume a hardcoded global configuration path and does not ship a Claude plugin.

Example requests:

```text
Use gsd-vibe to create a new project plan for this repository.
```

```text
Use gsd-vibe to onboard this existing codebase without changing product code.
```

```text
Resume the current phase and execute the next approved task.
```

```text
Verify the current phase. Do not mark it passed if any check is unrun or blocked.
```

```text
Ship the current phase using this session's Git delivery rules.
```

## Workflow

1. **Orient:** read repository guidance, inspect code and tests, and check Git state.
2. **Discuss:** record requirements, decisions, evidence, open questions, and non-goals.
3. **Plan:** create atomic tasks with intended files, actions, verification commands, and done criteria.
4. **Approve:** pause when the user has not already authorized implementation or when risk is high.
5. **Execute:** implement sequentially, run narrow checks first, and record actual results.
6. **Verify:** map requirements to executed evidence and assign `passed`, `gaps_found`, or `human_needed`.
7. **Ship:** inspect the diff and use only the Git delivery path permitted by the session and repository.

The full procedure is in [`skills/gsd-vibe/references/workflow.md`](../skills/gsd-vibe/references/workflow.md).

## Artifacts

GSD Vibe uses a portable `.planning/` tree:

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

`STATE.md` is the resume boundary. It records the current phase, last action, next action, and blockers so a later session does not depend on conversational memory.

The artifact schemas and accepted status values are documented in [`skills/gsd-vibe/references/artifacts.md`](../skills/gsd-vibe/references/artifacts.md).

## Validate

From the repository containing the skill:

```bash
node skills/gsd-vibe/scripts/validate.cjs /absolute/path/to/project
```

The validator emits typed JSON containing `ok`, `errors`, `warnings`, and `phases`. It checks:

- Required project artifacts and readable regular files.
- Unique requirement, roadmap phase, and task identifiers.
- Requirement-to-roadmap mapping.
- Phase directory and frontmatter identity.
- Required task fields.
- Accepted status values.
- A `passed` verdict without an implementation summary.
- Symbolic-link planning roots, phase directories, and artifacts.

Exit codes:

- `0`: no validation errors.
- `1`: validation errors.
- `2`: invalid invocation or unexpected validator failure.

The validator is structural. It does not run the plan's commands and cannot prove behavioral correctness.

## Tests

Run the focused suite:

```bash
node --test tests/gsd-vibe.test.cjs
```

The suite covers valid projects, missing artifacts, unmapped and duplicate requirements, incomplete tasks, invalid statuses and directory names, missing summaries, future-phase warnings, symbolic-link refusal, and usage errors.

## Security and delivery

The skill follows Vibe's higher-priority safety rules: no secret exposure, no public sandbox exposure, no bypassed hooks or approvals, no unrelated changes, and no force-push used to bypass rejection. Risky delivery operations require explicit approval.

Repository contribution rules still apply. In particular, this repository's legacy contribution policy requires an approved linked issue for pull requests and forbids draft pull requests. A branch can be delivered without opening a non-compliant PR; any PR blocker must be reported rather than hidden.

## Current limits

- No fresh-context subagents or parallel execution waves.
- No Claude hooks, statusline, plugin, or slash-command compatibility.
- No automatic cross-runtime installer.
- No model switching or provider-specific model catalog.
- No behavioral proof from the artifact validator alone.

These are deliberate boundaries, not missing claims. The skill uses only capabilities exposed by the current Vibe session.

## Legacy source

The historical GSD CLI, SDK, agents, commands, and hooks remain in this repository for reference. The native skill does not import or execute them. Upstream development continues in [GSD Core](https://github.com/open-gsd/gsd-core).
