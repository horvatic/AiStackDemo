---
name: garden-performance
description: Measure Godot flow evaluation, frame rendering and memory for Sproutworks.
---

Call get_build_info and get_performance_metrics. For render timing use capture_test_scene in Docker. Compare multiple runs under the same renderer and dimensions. Report sample count, flow microseconds per operation, frame milliseconds and static memory bytes separately. Software-rendered frames cannot predict a player’s GPU performance. Identify noise and propose one variable to change before recommending an optimization.
