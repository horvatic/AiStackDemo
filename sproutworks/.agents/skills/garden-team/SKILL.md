---
name: garden-team
description: Plan a Sproutworks change with file ownership, acceptance checks and a handoff. Coordinate separate Codex agents when explicitly requested.
---

For planning, work in the local checkout. Read `AGENTS.md` and the roles under `.codex/agents/`. Use `git status --short` and `git ls-files --cached --others --exclude-standard -- .` to find work in progress. Search the requested feature and callers with `rg`. Include the repository root for cross-project changes such as `../.github/workflows/`.

State one observable outcome shared by all assignments. For example, after a reset the board returns to its initial state and earned rewards stay unchanged. Trace the actual interfaces before assigning files.

- Give each owner a self-contained prompt with the goal, files they may change, shared interfaces, expected result and one verification command or manual check.
- Match the work to the available roles. The engineer owns Godot implementation, the verifier owns isolated tests and the writer owns Markdown. Keep shared files, CI and server wiring with the integrator unless another owner is agreed. Omit irrelevant assignments.
- For a plan, stop after the assignments and handoff. Launch subagents only on explicit request. For implementation in one chat, use the same ownership boundaries.

The integrator reviews the combined diff against the outcome, resolves overlaps, runs the relevant local checks and rebuilds once if integration is affected. Report results and remaining human checks. Keep the handoff local.
