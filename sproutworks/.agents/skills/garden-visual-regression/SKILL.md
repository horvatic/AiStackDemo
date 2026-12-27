---
name: garden-visual-regression
description: Inspect a Sproutworks opening-scene comparison or review a UI change for clipping, spacing and visual regressions.
---

Locate the changed controls with `rg` in `game/garden.gd`, `game/tile.gd` and `game/landscape.gd`. Read `game/tests/capture.gd` to check whether the affected state is in the fixed opening scene. For other screens, inspect the source and request a human check or use supplied images.

Compare `docs/greenhouse.png` with a matching 1200 × 800 frame. For a rebuilt Docker stack, choose one MCP tool. `capture_test_scene` returns an image and comparison metrics. `compare_screenshots` renders again and returns metrics only. Use Dev Studio’s Visual review to inspect the current pair. Without a current frame, label the assessment as source-only.

Report dimensions, changed pixels and visibly affected elements. Missing captures or mismatched dimensions are inconclusive. A match covers one stationary scene with storage disabled. It cannot verify focus traversal, motion or other screens. Preserve the reviewed image unless explicitly authorized to replace it.
