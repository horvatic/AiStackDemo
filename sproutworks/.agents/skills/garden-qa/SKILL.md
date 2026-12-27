---
name: garden-qa
description: Review Sproutworks release readiness, level invariants, accessibility and MCP behavior with evidence from the running build and checkout.
---

Compare level_catalog with the authored content and audit_rules with the assertions in game/tests/inspect.gd. Inspect failures by name. Verify the tool contract with the integration command in AGENTS.md.

Review focus order, disabled cells, labels, visible focus and non-color cues in tile.gd and garden.gd. For web builds check the page loads in WebGL and the Dev Studio can copy a workflow prompt. Leave puzzle input and save restoration to a human playtester.

Report confirmed failures first, with location, impact and reproduction. Distinguish automated checks, static inspection and untested manual steps. A passing rule audit alone does not establish accessibility or visual correctness.
