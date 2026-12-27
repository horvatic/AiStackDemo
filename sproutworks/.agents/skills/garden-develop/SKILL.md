---
name: garden-develop
description: Implement a requested Sproutworks feature or behavior change in the local checkout and verify the affected paths.
---

Translate the request into an observable before/after check. Inspect `git status --short` and search the user-visible label or symbol with `rg`. Follow callers to the state owner and its closest test. Preserve unrelated edits. Run a relevant baseline locally when practical.

Keep connectivity in `game/flow.gd`, layouts in `game/levels.gd`, history in `game/round.gd` and persistence in `game/profile.gd`. Inspect `garden.gd` and `tile.gd` for UI changes. For server work, follow the HTTP route and shared contract to the Node tests. Keep gameplay in Godot.

Implement the smallest coherent change and a focused regression check. For history changes cover reset, stage transitions, undo/redo and restoration. For content changes check fixed endpoints, reachability and unfinished starts. Use synthetic data.

Run the relevant local tests from `AGENTS.md`. Rebuild before testing a changed Docker service. Use MCP when the result depends on the running integration, for example to compare a fixture or confirm a fresh report. Review the diff and describe the changed behavior, actual checks and any short human playtest.
