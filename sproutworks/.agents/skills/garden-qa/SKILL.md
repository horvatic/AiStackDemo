---
name: garden-qa
description: Evaluate Sproutworks test coverage or verify a change across Godot, the browser, web API and MCP.
---

Identify the requested scope and map each acceptance check to an assertion or human observation. Read `game/tests/inspect.gd`, `tests/` and the relevant local changes. Preserve unrelated work. For a coverage review, cite the assertions and gaps without assuming they passed.

- For current Godot source, run `npm run audit:game` with Node and Godot installed or the headless command in `AGENTS.md`. Report failing group names, cases and failures.
- For integration, rebuild with `docker compose up -d --build --wait`, then run `docker compose exec -T web npm test` and `docker compose exec -T mcp npm test`. HTTP asset checks cannot establish browser rendering. Verify Dev Studio prompts and the game startup separately if requested.
- For an MCP check, `audit_rules` creates a new run. Compare the `get_release_readiness` run ID with Test explorer and compare the groups with `get_test_results`. The catalog and level validation endpoints read stored data.

Lead with reproducible failures. Distinguish automated results, source findings, skipped checks and human playtesting. Include one concrete next check for each important gap. Keep gameplay, real saves and live scores out of automation.
