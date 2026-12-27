---
name: garden-performance
description: Measure or compare Sproutworks Godot flow time, fixture frames and memory under repeatable conditions.
---

Read the measurement loops in `game/tests/inspect.gd` and `game/tests/capture.gd`. Record the source revision, relevant local changes, engine, renderer and host conditions. For a source-only question, identify the operation being timed and what the measurement omits.

For local flow timing, collect the `metrics` object from several `npm run --silent audit:game` runs. For the Docker build, use `get_build_info` and `get_performance_metrics`. The latter runs fresh flow checks but reuses the last frame time. Request `capture_test_scene` for each fresh rendering sample. Leave frame timing unmeasured if the renderer is unavailable.

Compare like environments and vary one factor. Report sample counts, median and range across runs for flow in µs per evaluation and frames in ms. Separate static and peak bytes from timings. Identify noise and avoid claims about player hardware based on software rendering. With one build, report a baseline and the next experiment.
