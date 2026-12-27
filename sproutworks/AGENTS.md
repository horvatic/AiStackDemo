# Sproutworks contributor guide

People play this peaceful greenhouse game. Agents help design features, write code, test isolated fixtures and teach contributors. Never play a player's game, pick rotations, expose solutions, read player saves or submit scores. Keep MCP read-only. Use honest build evidence and ordinary passing tests. No staged failures, incident lab, or automatic publishing. Keep work local.

## Development

- Game behavior belongs in Godot. Keep layout design in game/levels.gd, hydraulic rules in game/flow.gd and progression and migration in game/profile.gd. Never reimplement game behavior in JavaScript. Keep the optional daily standings API separate from MCP.
- Run headless checks with `godot --headless --path game --script res://tests/inspect.gd`. Node also accepts GODOT_BIN. Verify the container snapshot with `docker compose up --build --wait` and `docker compose exec -T sproutworks npm test`. Rebuild after edits.
- Use synthetic data and isolated paths for saves and visual captures. Check rules, English-only text, focus, contrast and reduced motion. Leave human playtesting and judgment to people. Report measured results separately from outstanding checks.
- Preserve pinned Docker digests, signed Debian sources, official Godot checksums, npm registry allowlisting, SHA-512 integrity, signatures and disabled lifecycle scripts. No runtime downloads or arbitrary command tools.
- Use .agents/skills for reusable work. For a team exercise, split work by owner (Godot implementation, tests, documentation), agree on acceptance checks first, then review the combined diff and rerun the complete suite. Do not change unrelated files.
