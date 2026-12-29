# GSD for Vibe

**Git. Ship. Done. Native Vibe edition.**

A lightweight, spec-driven development skill for **Vibe Code by Mistral AI**. It adapts the GSD loop—discuss, plan, execute, verify, ship—to Vibe's real tools and persistent `.planning` artifacts.

The native skill lives in [`skills/gsd-vibe/`](skills/gsd-vibe/SKILL.md). It does not require the legacy Claude installer, Claude slash commands, subagents, or hooks.

## Quickstart

1. Load the `gsd-vibe` skill through Vibe's skill catalog, keeping the whole `skills/gsd-vibe/` directory together.
2. Ask Vibe to use it for your repository:

   ```text
   Use gsd-vibe to onboard this repository and produce a roadmap.
   ```

3. Review the generated requirements, roadmap, and phase plan.
4. Continue with natural-language requests:

   ```text
   Execute the next approved task in the current GSD Vibe phase.
   ```

   ```text
   Verify phase 01 and report any gaps without changing code.
   ```

   ```text
   Resume the current GSD Vibe phase from STATE.md.
   ```

## What you get

- Persistent `PROJECT.md`, `REQUIREMENTS.md`, `ROADMAP.md`, and `STATE.md` files.
- Phase-local context, atomic plans, implementation summaries, and verification verdicts.
- Sequential execution that matches Vibe's actual capabilities instead of simulated fresh-context subagents.
- A deterministic artifact validator with typed JSON output.
- Git delivery rules aligned with the current Vibe session and repository contribution policy.

## Validate a project

From this repository:

```bash
node skills/gsd-vibe/scripts/validate.cjs /absolute/path/to/project
```

The validator exits `0` when no errors are found, `1` for validation errors, and `2` for invalid invocation or an internal failure. Warnings are reported separately and still require review.

## Test the skill

```bash
node --test tests/gsd-vibe.test.cjs
```

## Documentation

See **[GSD for Vibe](docs/VIBE.md)** for the workflow, artifact contract, tool mappings, security boundaries, and current limits.

The historical GSD source remains in this repository for reference. It is not required by the native Vibe skill. Upstream GSD development continues in **[GSD Core](https://github.com/open-gsd/gsd-core)**.

## License

MIT. See [LICENSE](LICENSE).
