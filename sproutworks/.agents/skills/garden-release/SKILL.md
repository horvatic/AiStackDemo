---
name: garden-release
description: Assess Sproutworks release readiness or prepare local candidate notes with traceable build and test evidence.
---

Record `git rev-parse --short HEAD` and `git status --short`. Inspect the requested release range, `package.json`, `scripts/check.sh` and `../.github/workflows/sproutworks.yml`. For a review, identify which evidence already exists and when it was collected. A clean checkout alone cannot establish which source an image contains.

For verification, rebuild and run the suites documented in `README.md`. The full `sh scripts/check.sh` also regenerates the reference and release notes. Protect local edits and use an isolated copy for a read-only assessment. Run `docker compose exec -T mcp npm run demo` for the end-to-end path. If using MCP, compare `get_build_info` and `get_release_readiness` with the tested build and run number. Separate local results from hosted CI.

For requested notes, compare the actual changes with the generator output before describing what shipped. List failed or missing gates and outstanding keyboard, audio, editor, accessibility, save and difficulty checks. Give a recommendation tied to the evidence. Keep artifacts local.
