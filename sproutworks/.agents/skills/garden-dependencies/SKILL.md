---
name: garden-dependencies
description: Audit Sproutworks dependency changes, registry origins, lockfile integrity, image pins and package signatures.
---

Read the diff for `package.json`, `package-lock.json`, `Dockerfile`, `compose.yaml`, `godot.sha512` and `../.github/workflows/sproutworks.yml`. Check the changed direct and transitive packages. Compare the Godot version with the archive names and checksum list, inspect pinned official Node and PostgreSQL images, signed Debian sources, action commit pins and the install flags.

Run `node scripts/sources.mjs` from the checkout. This checks the allowed npm registry and SHA-512 fields in the lockfile. It cannot verify downloaded bytes or publisher identity. No running services are needed.

For requested installation verification, use the Docker build’s `npm ci --ignore-scripts` and `npm audit signatures` in a clean environment. Identify cached steps and network-dependent checks that did not run. Preserve existing local dependencies. Report registry signatures and publisher attestations separately. Flag unexpected sources with their path and the smallest correction. Avoid adding new registries or updating versions during an audit.
