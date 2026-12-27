---
name: garden-architecture
description: Explain a Sproutworks design boundary or evaluate a proposed change to data ownership, services or interfaces.
---

Pick one concrete read or write and follow its callers with `rg`. For a diagnostic, trace the tool definition in `src/shared/diagnostics.js` through `src/mcp/tools.js` and `src/api/routes.js` to the data owner. For progress and standings, compare `game/profile.gd`, `request_scores` in `game/garden.gd` and `src/api/scores.js`. Inspect mounts and service dependencies in `compose.yaml`.

State which process owns each value, who can change it, where it survives a restart and what happens when a dependency is down. Check the relevant test. Use `git log -p -- <path>` or local documentation for intent. Separate documented rationale from your inference.

For a proposal, give the decision, alternatives, compatibility and privacy consequences, and a check that would demonstrate the intended boundary. Keep an explanation read-only. Use a live integration check only when the question concerns deployed behavior.
