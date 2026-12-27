---
name: garden-dependencies
description: Verify package origin, registry signatures and build inputs for Sproutworks without adding repositories.
---

Inspect Dockerfile, godot.sha512, scripts/sources.mjs and package-lock.json. Use node scripts/sources.mjs and npm audit signatures in the installed environment. Check official Node and PostgreSQL digest pinning, Debian sources, SHA-512 verification and disabled install scripts. Distinguish signed registry packages from publisher attestations. Report evidence and unresolved verification separately. Preserve the existing registry allowlist.
