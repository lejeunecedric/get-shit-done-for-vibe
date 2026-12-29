<div align="center">
  <img src="assets/gsd-vibe/banner.png" alt="GSD for Vibe — Git. Ship. Done. Native Vibe edition" width="1200" />
</div>

# GSD for Vibe

**Spec-driven development for Vibe Code by [Mistral AI](https://mistral.ai/).**

GSD started as **Get Shit Done**: a disciplined workflow for AI coding agents. This native Vibe edition keeps the useful parts—clear requirements, small plans, persistent state, and evidence-based verification—under the friendlier **Git. Ship. Done.** tagline.

No Claude installer. No simulated subagents. No magic. Just a resumable development loop that uses Vibe's real tools.

## One loop, zero magic

```text
Discuss → Plan → Approve → Execute → Verify → Ship
   ↑                                      │
   └──────────────── gaps found ──────────┘
```

| Stage | What happens |
| --- | --- |
| **Discuss** | Capture requirements, decisions, evidence, open questions, and non-goals. |
| **Plan** | Split the phase into atomic tasks with files, actions, checks, and done criteria. |
| **Approve** | Confirm the roadmap or plan when the request does not already authorize implementation. |
| **Execute** | Implement sequentially with Vibe, run narrow checks first, and record actual results. |
| **Verify** | Map every requirement to executed evidence: `passed`, `gaps_found`, or `human_needed`. |
| **Ship** | Inspect the diff and deliver through the Git path permitted by the session and repository. |

## Why GSD + Vibe?

| Problem | GSD for Vibe |
| --- | --- |
| Context rot | Persistent `.planning/STATE.md` and phase artifacts make sessions resumable. |
| Vague prompts | Stable requirements and atomic plans turn intent into observable work. |
| “It works on my machine” | Verification records the exact commands, outcomes, gaps, and human checks. |
| Claude-specific setup | Native Vibe tools replace Claude slash commands, hooks, and subagents. |
| Long, fragile sessions | Sequential tasks and durable summaries reduce dependence on conversational memory. |

## Built for Vibe Code

<div align="center">
  <img src="assets/gsd-vibe/mistral-vibe-logo.png" alt="Mistral AI — Vibe Code" width="480" />
</div>

Vibe Code is Mistral AI's async software-engineering agent. The `gsd-vibe` skill uses the tools exposed by the current session: `read_file`, `write_file`, `edit`, `bash`, `todo`, `ask_user_question`, `run_typescript`, connector discovery, and authenticated Git tooling.

The skill lives in [`skills/gsd-vibe/`](skills/gsd-vibe/SKILL.md). Keep its references, templates, and validator together when loading it through Vibe's skill catalog.

## Quickstart

1. Load the **`gsd-vibe`** skill through Vibe's skill catalog.
2. Onboard your repository:

   ```text
   Use gsd-vibe to onboard this repository and produce a roadmap.
   ```

3. Review `REQUIREMENTS.md`, `ROADMAP.md`, and the phase plan.
4. Continue in natural language:

   ```text
   Execute the next approved task in the current GSD Vibe phase.
   ```

   ```text
   Verify phase 01 and report any gaps without changing code.
   ```

   ```text
   Resume the current GSD Vibe phase from STATE.md.
   ```

## Your project memory

```text
.planning/
  PROJECT.md                 Vision, users, scope, and constraints
  REQUIREMENTS.md            Stable REQ-NNN identifiers and acceptance criteria
  ROADMAP.md                 Phases, goals, and requirement mapping
  STATE.md                   Current position, last action, next action, blockers
  phases/
    01-short-slug/
      CONTEXT.md             Decisions, evidence, questions, and non-goals
      PLAN.md                Atomic tasks and verification commands
      SUMMARY.md             Actual changes, checks, and deviations
      VERIFICATION.md        Requirement-by-requirement evidence and verdict
```

## Validate and test

Validate any project from this repository:

```bash
node skills/gsd-vibe/scripts/validate.cjs /absolute/path/to/project
```

The validator emits typed JSON and checks artifact structure, requirement mapping, phase identity, task fields, status values, and verification consistency. Exit codes are `0` for valid, `1` for validation errors, and `2` for invalid invocation or internal failure.

Run the focused test suite:

```bash
node --test tests/gsd-vibe.test.cjs
```

The validator is structural: it does not replace tests, code review, or human judgment.

## Meet the ship mascot

<table>
  <tr>
    <td width="280" align="center">
      <img src="assets/gsd-vibe/smiling-ship-poop.png" alt="Smiling poop mascot with a validation check badge" width="240" />
    </td>
    <td>
      <h3>Yes, it is a smiling poop. 💩</h3>
      <p>No, it does not replace tests.</p>
      <p>It celebrates the only acceptable kind of ship: <strong>implemented, verified, reviewed, and delivered without bypassing safety rules.</strong></p>
      <p>The mascot smiles. The verifier still checks everything.</p>
    </td>
  </tr>
</table>

## Deliberate limits

- No fresh-context subagents or parallel execution waves.
- No Claude hooks, statusline, plugin, or slash-command compatibility.
- No automatic cross-runtime installer or model switching.
- No behavioral proof from the artifact validator alone.

These boundaries keep the skill honest: it uses only capabilities exposed by the current Vibe session.

## Documentation

Read the **[complete GSD for Vibe guide](docs/VIBE.md)** for the workflow, artifact contract, tool mappings, security boundaries, and delivery rules.

The historical GSD source remains in this repository for reference. It is not required by the native skill. Upstream GSD development continues in **[GSD Core](https://github.com/open-gsd/gsd-core)**.

## License

MIT. See [LICENSE](LICENSE).

---

<div align="center">
  <sub>Unofficial community adaptation. Mistral AI and Vibe Code names belong to their respective owner. Mascot drawn for this project.</sub>
</div>
