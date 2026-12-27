# Sproutworks contributor guide

People play this peaceful greenhouse game. Agents help design features, write code, test isolated fixtures and teach contributors. Never play a player's game, pick rotations, expose solutions, read player saves or submit scores. Keep MCP read-only. Use honest build evidence and ordinary passing tests. No staged failures, incident lab, or automatic publishing. Keep work local.

## Choose evidence for the question

Run commands from `sproutworks/`. Start with the smallest local check that answers the request.

| Question | Where to look |
| --- | --- |
| What exists here? | Use `ls -a`, `git ls-files --cached --others --exclude-standard -- .` and `rg -n 'symbol' game src tests`. Search hidden folders explicitly, for example `rg --hidden 'garden-team' .agents .codex`. |
| What changed? | Use `git status --short -- .`, `git diff -- .` and `git diff --cached -- .`. Read relevant untracked files separately. For a committed feature, compare against its actual base. |
| Why does it work that way? | Trace the local callers and tests. Check the README, configuration and relevant Git history for rationale. Label inferences. |
| Does this checkout work? | Use the local checks below. Read `package.json` and `scripts/check.sh` before choosing commands. The full script also rewrites two generated documents. |
| Do the skills and example prompts agree? | Run `node --test tests/skills.test.js` with Node.js alone. Check the examples in `src/shared/workflows.js` when changing a skill. |
| What did a running build do? | Use MCP for measurements, recorded failures, fixture images and live integration evidence. Report which build or run you inspected. |

Source tours, planning, drafting and diff reviews work with Docker stopped. Do not start a service just to look up files or rules. A container contains the last build and can lag behind the working tree even when versions match. For example, compare a relevant file with `docker compose exec -T web cat game/flow.gd | diff - game/flow.gd`. Rebuild the affected services before claiming a change passed integration checks.

When a runtime check is unavailable, finish the source work and list the exact check still pending. Distinguish existing reports from new measurements. `get_test_results` reads the latest report, `audit_rules` records a fresh one, and `get_release_readiness` summarizes existing evidence.

## Development

- Follow the other examples’ request path. Both Dev Studio and the MCP adapter use the web API. Only web connects to PostgreSQL. Store isolated check reports there and keep the optional standings volume separate. Only the web service runs Godot.
- Start with the README walkthrough. Use `docker compose exec -T mcp npm run demo` to see the tools without an agent, then compare the results in Test explorer. The game and studio use port 5178 and MCP uses 5179.

- Game behavior belongs in Godot. Keep layout design in game/levels.gd, hydraulic rules in game/flow.gd and progression and migration in game/profile.gd. Never reimplement game behavior in JavaScript. Keep the optional daily standings API separate from MCP.
- Run headless checks with `godot --headless --path game --script res://tests/inspect.gd`. Node also accepts GODOT_BIN. Verify the container snapshot with `docker compose up --build --wait` and `docker compose exec -T mcp npm test`. Rebuild after edits.
- Use synthetic data and isolated paths for saves and visual captures. Check rules, English-only text, focus, contrast and reduced motion. Leave human playtesting and judgment to people. Report measured results separately from outstanding checks.
- Preserve pinned Docker digests, signed Debian sources, official Godot checksums, npm registry allowlisting, SHA-512 integrity, signatures and disabled lifecycle scripts. No runtime downloads or arbitrary command tools.
- Use .agents/skills for reusable work. For a team exercise, split work by owner (Godot implementation, tests, documentation), agree on acceptance checks first, then review the combined diff and rerun the complete suite. Do not change unrelated files.
