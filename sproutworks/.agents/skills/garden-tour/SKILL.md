---
name: garden-tour
description: Trace a particular Sproutworks interaction, symbol or extension point through the local source for a contributor.
---

Start with the specific action. Use `rg -n 'pressed.connect|make_grid|rotate_pipe' game` for tile input or search the exact English label for another action. Follow the callback binding and its arguments, including branches that return early.

For a tile, trace `garden.gd` → `round.gd` → `Flow.state` → `render_board` → `tile.gd`. Explain what changes in memory, what is redrawn and when the profile is written. For level additions, follow `Levels.build` and `from_paths` to the selector, unlock checks and campaign tests. Check assumptions about stage counts before recommending a change.

Give a short path with file and function references, one extension point and one matching check in `game/tests/inspect.gd`. Keep board layouts and solutions private. A source trace requires no running services.
