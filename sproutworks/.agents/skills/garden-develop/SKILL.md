---
name: garden-develop
description: Implement a requested Sproutworks feature, level or UI change in Godot and verify its behavior across the Node developer tools.
---

Use project_map to locate ownership and audit_rules for a baseline. State an observable acceptance check. Keep pure transforms in flow.gd, content in levels.gd, round history in round.gd, saves in profile.gd, scene state in garden.gd, and tile rendering in tile.gd.

For changes affecting history, cover level switches, reset, completion and reload. Use isolated state fixtures. For new levels, check adjacency, reachable planters, legal initial twists, empty starting progress and available selector space. Avoid exposing a solution through MCP or documentation.

Implement the requested change and a focused regression check. Rebuild the image, run the Node integration suite and compare the updated checks with the baseline. Give the human tester a short UI checklist for behavior that needs an actual player.
