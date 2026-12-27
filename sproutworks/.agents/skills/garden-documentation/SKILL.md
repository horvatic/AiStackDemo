---
name: garden-documentation
description: Review or update Sproutworks developer documentation, setup instructions, generated references and workflow examples.
---

Check documented paths and commands against the local checkout with `git ls-files`, `rg` and `package.json`. Verify ports and service ownership in `compose.yaml`. For tool and skill counts, compare `src/shared/diagnostics.js` and `src/shared/workflows.js` with `.agents/skills/*/SKILL.md`. Check user-facing controls against the scene source.

For review, report each mismatch with the document location, source evidence and corrected wording. Keep review-only requests read-only. For edits, update the owning source or generator first. `scripts/document.mjs` owns `docs/reference.md` and `docs/release.md`.

Regenerate only requested outputs with `npm run docs` or `npm run notes` from `sproutworks/` using Node and Godot. With Docker only, rebuild the web service and use the corresponding `--print` command from `scripts/check.sh`, checking success before replacing the file. Verify relative links, commands and the final diff. Explain any unrun examples. A documentation edit alone requires no MCP calls.
