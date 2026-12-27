---
name: garden-orientation
description: Give a first-day tour of the entire Sproutworks project, including the game, architecture, development tools, setup and first contribution.
---

Build the tour from the checkout. Read `README.md`, `AGENTS.md`, `compose.yaml`, `package.json` and `game/project.godot`. Locate relevant files with `git ls-files` and follow symbols with `rg -n`. A first-day explanation works offline. Keep it read-only unless the user also asks for changes or verification.

1. Introduce the human player’s goal, progression, garden rewards, daily challenges and editor without spoilers. Explain why the same rules are useful for isolated engineering checks.
2. Draw a small diagram from the Dockerfile and Compose services. Show the Godot export, local saves, optional standings, Dev Studio, Node web API, PostgreSQL reports, MCP adapter and host Codex client. Explain why agents cannot make moves.
3. Trace one ordinary tile press from the scene signal to turn history, water calculation, redraw and persistence. Cite actual functions and distinguish authored levels from synthetic test fixtures.
4. Explain project rules, specialist roles, reusable skills and ordinary workspace edits. Expand Model Context Protocol (MCP). Trace `audit_rules` through `src/shared/diagnostics.js`, the MCP handler, API route, Godot runner and report store to Test explorer. Explain tools, resources and prompts.
5. Show exact local URLs, setup commands, package verification, the standalone demo and how to compare run numbers. Explain rebuilds, CI, English controls, visual coverage and human playtesting. Only report measured results when checked. If asked to verify setup, run the relevant checks and separate local evidence from hosted CI.
6. End with a short first-day checklist and one small change, its files, a measurable acceptance check and a relevant follow-up skill.
