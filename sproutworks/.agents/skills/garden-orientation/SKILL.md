---
name: garden-orientation
description: Explain the entire Sproutworks project to a new developer, walk through its architecture and AI tooling, and show how to start, change, verify and review it. Use for first-day onboarding or a full repository tour.
---

Start at README.md, AGENTS.md, compose.yaml and game/project.godot. Check actual paths before citing them. If the server is available, use project_map, get_build_info, read_rules and get_architecture_decisions. Separate the running image from unbuilt changes. If offline, continue from the checkout and label the runtime checks still pending.

Give a new teammate a guided explanation organized around these questions.

1. What does a human player do, and why use a greenhouse puzzle to teach AI-assisted development? Explain game progression, plant rewards, daily challenges and creation tools. Avoid spoilers.
2. What runs where? Draw a small diagram covering the Godot scene, web export, web API, MCP adapter, PostgreSQL reports, Docker build, browser storage, optional score service and host Codex client. Explain how read-only MCP stays separate from gameplay.
3. How does one interaction work? Trace a generic tile press using actual function names through the scene, flow calculation, drawing and persistence. Explain the responsibilities of levels.gd, profile.gd and the test fixtures. Never load a player save.
4. How do developers collaborate with AI? Distinguish persistent project guidance, the reusable skills, tools, resources, prompts and Dev Studio evidence. Walk through one read-only request from src/mcp/tools.js through src/api/routes.js to headless Godot and src/api/postgres.js. Show how Dev Studio retrieves the same report. Explain where ordinary source edits happen.
5. How do I run and verify it? Give exact commands and local URLs. Include the independent MCP walkthrough in demo/walkthrough.js and explain how to verify its results in Test explorer. Cover dependencies, lockfile and signatures, rebuilds, CI, localization, visual checks and remaining human review. If asked to verify setup, run the documented checks and cite actual totals. Do not assume CI ran.
6. Where should I start? Suggest a small first contribution, name the files and one acceptance check, and point to a narrower skill. Keep orientation read-only unless implementation is requested.

Write for someone unfamiliar with Godot and MCP. Expand unfamiliar acronyms, link to the relevant source locations and explain why each boundary matters. End with a short checklist for the first day.
