# Sproutworks developer reference

Generated from the local project. Use npm run docs to refresh.

## Boundaries

**Godot** One GDScript engine powers the playable export and the isolated checks. JavaScript never decides whether a plant blooms.

**Progress** User storage holds stars, settings, designs and garden plots. MCP has no game controls or save access.

**Scores** The browser can post a nickname and daily turn count to the same local instance. The standalone HTTP router keeps ten daily entries.

**Development** Codex reads project guidance and skills on the host. The MCP service calls the web API. Only web runs Godot and stores check reports in PostgreSQL.

**Verification** The rendered comparison uses a fixed opening scene with animation and storage disabled. A person reviews changes to the baseline.

## MCP tools

**project_map** Locate game and server files and verification commands.

**get_project_architecture** Explain ownership and developer data flows.

**read_rules** Read mechanics and controls for onboarding.

**level_catalog** Inspect aggregate campaign content without layouts.

**audit_rules** Run headless checks and record the aggregate results.

**get_build_info** Identify the running build and platform.

**get_test_results** Read the most recent rule results.

**get_error_logs** List sanitized diagnostic failures from this process.

**get_performance_metrics** Measure flow evaluation and static memory.

**capture_test_scene** Render the fixed opening fixture without player data.

**compare_screenshots** Compare the fixture against the reviewed reference.

**validate_levels** Check campaign coverage, reachability and generated puzzles.

**validate_assets** Check game files and exported assets.

**get_feature_flags** Describe shipped features and availability.

**get_architecture_decisions** Read project decision records.

**get_release_readiness** Summarize automated gates and outstanding human review.

## Agent skills

**[$garden-orientation](../.agents/skills/garden-orientation/SKILL.md)** A map of the game, Docker, MCP and the development lifecycle.

**[$garden-tour](../.agents/skills/garden-tour/SKILL.md)** A focused tour of the files behind a single interaction.

**[$garden-develop](../.agents/skills/garden-develop/SKILL.md)** A reviewable local edit with tests. This prompt changes source.

**[$garden-qa](../.agents/skills/garden-qa/SKILL.md)** Separate automatic checks from human playtesting.

**[$garden-debug](../.agents/skills/garden-debug/SKILL.md)** Evidence from this build without inventing an incident.

**[$garden-guide](../.agents/skills/garden-guide/SKILL.md)** Player-facing help based on the current controls.

**[$garden-code-review](../.agents/skills/garden-code-review/SKILL.md)** Prioritized findings linked to source and verification.

**[$garden-performance](../.agents/skills/garden-performance/SKILL.md)** A measured baseline with test conditions.

**[$garden-visual-regression](../.agents/skills/garden-visual-regression/SKILL.md)** Before and after images from an isolated fixture.

**[$garden-accessibility](../.agents/skills/garden-accessibility/SKILL.md)** An accessibility checklist with concrete evidence.

**[$garden-level-design](../.agents/skills/garden-level-design/SKILL.md)** A design review without revealing rotations.

**[$garden-architecture](../.agents/skills/garden-architecture/SKILL.md)** A decision record and ownership map.

**[$garden-documentation](../.agents/skills/garden-documentation/SKILL.md)** Generated documentation from the tool definitions.

**[$garden-dependencies](../.agents/skills/garden-dependencies/SKILL.md)** A reproducible dependency report.

**[$garden-release](../.agents/skills/garden-release/SKILL.md)** A local release checklist and generated changelog.

**[$garden-save-migration](../.agents/skills/garden-save-migration/SKILL.md)** Compatibility evidence without opening real saves.

**[$garden-team](../.agents/skills/garden-team/SKILL.md)** Separate agent assignments with one integration check.

## MCP prompts

onboard, review, performance, visual, release, diagnose

## Game checks

Four rotations — 16 of 16 passed

Reciprocal openings — 1024 of 1024 passed

Row boundaries — 1 of 1 passed

Closed loop — 1 of 1 passed

Save migration — 1 of 1 passed

Reward accounting — 2 of 2 passed

Plot ownership — 2 of 2 passed

Editor validation — 2 of 2 passed

History — 4 of 4 passed

Save validation — 1 of 1 passed

Reachable targets — 70 of 70 passed

Unfinished starts — 70 of 70 passed

Fixed endpoints — 354 of 354 passed

Desert supply — 10 of 10 passed

Rainfall — 10 of 10 passed

Thaw — 10 of 10 passed

Shade — 10 of 10 passed

Pressure — 20 of 20 passed

Seeded puzzles — 100 of 100 passed

Seasonal puzzles — 100 of 100 passed
