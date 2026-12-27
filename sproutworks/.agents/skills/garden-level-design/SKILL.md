---
name: garden-level-design
description: Evaluate Sproutworks campaign progression or design a spoiler-free level variation using existing mechanics.
---

Read `game/levels.gd` for regional transforms, authored paths, generation and par calculation. Compare `Flow.state` in `game/flow.gd` with the regional checks in `game/tests/inspect.gd`. For an expansion, search the selector, unlock limits, achievements and release gates for assumptions about campaign size.

For quantitative review, use the local `npm run --silent audit:game` catalog. Compare plant count, rotatable cells and par across adjacent stages within each region. Treat par as a target derived from the scramble, not a proven minimum. If inspecting a running image, `level_catalog` and `validate_levels` describe its latest stored report. Label unmeasured judgments as design hypotheses.

For a proposal, name the skill a player learns, the new constraint, a visible success cue and a difficulty risk. Specify checks for adjacent paths, fixed endpoints, reachable targets, an unfinished start and deterministic seeded generation. Keep solutions, rotations and board layouts out of the response. Leave difficulty playtesting to people.
