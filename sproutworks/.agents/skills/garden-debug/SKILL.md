---
name: garden-debug
description: Investigate a real Sproutworks report or unexpected test result using isolated evidence.
---

Use get_error_logs and get_test_results. Record build identity and the smallest observed symptom. Compare audit_rules with read_rules. If only rendering is implicated, use compare_screenshots and inspect tile.gd. For persistence inspect the synthetic migration assertions in game/tests/inspect.gd. If the evidence is clean, say so and ask for reproduction details only when necessary. Never stage a failure. Return location, expected and observed result, confidence and a focused verification step.
