---
name: garden-release
description: Prepare local Sproutworks release notes and a readiness assessment without publication.
---

Compare get_build_info and get_release_readiness with the working tree. Use the local CI script in scripts/check.sh for verification and npm run notes for the candidate changelog when requested. Identify failed checks, pending visual signoff and human testing of input, audio, editor and saves. Name the exact build assessed. Never push, upload or publish.
