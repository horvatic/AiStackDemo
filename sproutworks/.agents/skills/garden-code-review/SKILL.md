---
name: garden-code-review
description: Review a local Sproutworks patch or branch for regressions, data loss and missing tests. Return findings without editing the patch.
---

Honor the requested review range. For working changes, inspect `git status --short`, both staged and unstaged diffs, and relevant untracked files. For a branch, use `git diff <base>...HEAD` after confirming the base. An empty working diff can still have committed changes.

Follow changed symbols to callers and tests with `rg`. Check the risk introduced by this patch. For example, follow award calls across redraws and resets, verify undo clears stale redo state, check that fixtures bypass real saves, or trace new MCP routes for unintended player access. For a test change, check which behavior the assertions actually exercise.

Lead with actionable findings in severity order. Give file and line, triggering condition, impact, smallest correction and a regression check. Distinguish a demonstrated failure from a source-level risk. If clean, say so and list coverage gaps. Only consult runtime evidence for a specific unresolved behavior.
