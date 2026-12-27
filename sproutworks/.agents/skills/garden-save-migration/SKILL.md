---
name: garden-save-migration
description: Evaluate or test compatibility of Sproutworks progress, settings, round snapshots and reward accounting using synthetic state.
---

Trace `Profile.restore` and `award` in `game/profile.gd`, `begin` in `game/garden.gd` and `restore` in `game/round.gd`. Distinguish permanent progress from a resumable layout. Compare the stored layout version with `level.initial` and identify what survives a changed layout.

Inspect `player_systems` in `game/tests/inspect.gd`. Use in-memory `ConfigFile.new()` data and fresh round objects. Never invoke the real profile’s open or store path. For implementation requests, add focused fixtures for the changed behavior.

Check old completion credit, retrying a completed stage, improving a rating, defaults for missing settings, restoring a compatible snapshot and rejecting malformed state without partial changes. Verify a second restore from a migrated fixture cannot duplicate credits. Mark any uncovered case as a gap.

Run the headless checks locally. For a built-image question, use `audit_rules` after rebuilding. Report each fixture’s expected and observed values, what resets, what is preserved and any device-level restoration still awaiting human review.
