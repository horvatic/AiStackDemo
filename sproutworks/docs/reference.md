# Sproutworks developer reference

Generated from the local project. Use npm run docs to refresh.

## Boundaries

**Godot** One GDScript engine powers the playable export and the isolated checks. JavaScript never decides whether a plant blooms.

**Progress** User storage holds stars, settings, designs and garden plots. MCP has no game controls or save access.

**Scores** The browser can post a nickname and daily turn count to the same local instance. The standalone HTTP router keeps ten daily entries.

**Development** Codex reads project guidance and skills on the host. The MCP service calls the web API. Only web runs Godot and stores check reports in PostgreSQL.

**Verification** The rendered comparison uses a fixed opening scene with animation and storage disabled. A person reviews changes to the baseline.

## MCP tools

**project_map** Read curated paths and commands from the built image. Use local files for current source and uncommitted changes.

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

**validate_levels** Read campaign coverage and level checks from the latest stored report.

**validate_assets** Check game files and exported assets.

**get_feature_flags** Describe shipped features and availability.

**get_architecture_decisions** Read project decision records.

**get_release_readiness** Summarize automated gates and outstanding human review.

## Agent skills

The labels describe what each Dev Studio example needs. You can review source with Docker stopped.

**[$garden-orientation](../.agents/skills/garden-orientation/SKILL.md)** · Checkout only — A source tour, a diagram and a first contribution with an acceptance check.

**[$garden-tour](../.agents/skills/garden-tour/SKILL.md)** · Checkout only — A path through the callbacks, state owners and relevant tests.

**[$garden-develop](../.agents/skills/garden-develop/SKILL.md)** · Godot or Docker Compose — A local source edit, a regression check and a short playtest plan.

**[$garden-qa](../.agents/skills/garden-qa/SKILL.md)** · Docker Compose + MCP — A fresh diagnostic report with automated results and outstanding human checks.

**[$garden-debug](../.agents/skills/garden-debug/SKILL.md)** · Checkout only — The deciding condition, relevant evidence and a way to test it safely.

**[$garden-guide](../.agents/skills/garden-guide/SKILL.md)** · Checkout only — Spoiler-free copy using the current English controls.

**[$garden-code-review](../.agents/skills/garden-code-review/SKILL.md)** · Checkout only — Prioritized findings with locations, impact and a targeted check for each.

**[$garden-performance](../.agents/skills/garden-performance/SKILL.md)** · Docker Compose + MCP — Comparable measurements with units, sample counts and renderer conditions.

**[$garden-visual-regression](../.agents/skills/garden-visual-regression/SKILL.md)** · Docker Compose + MCP — A visual assessment of one isolated frame and its coverage limits.

**[$garden-accessibility](../.agents/skills/garden-accessibility/SKILL.md)** · Checkout only — A screen-by-screen review with evidence and manual checks.

**[$garden-level-design](../.agents/skills/garden-level-design/SKILL.md)** · Checkout only — A learning goal, a visible success cue and a testable level proposal.

**[$garden-architecture](../.agents/skills/garden-architecture/SKILL.md)** · Checkout only — A data ownership map grounded in source and Compose configuration.

**[$garden-documentation](../.agents/skills/garden-documentation/SKILL.md)** · Checkout only — A documentation review with source references and suggested corrections.

**[$garden-dependencies](../.agents/skills/garden-dependencies/SKILL.md)** · Node.js — A source and integrity report distinguishing local checks from registry verification.

**[$garden-release](../.agents/skills/garden-release/SKILL.md)** · Docker Compose — A tested local build and updated generated Markdown files.

**[$garden-save-migration](../.agents/skills/garden-save-migration/SKILL.md)** · Godot or Docker Compose — A compatibility report based on isolated fixtures.

**[$garden-team](../.agents/skills/garden-team/SKILL.md)** · Checkout only — A reviewable plan with file ownership, interfaces and verification steps.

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
