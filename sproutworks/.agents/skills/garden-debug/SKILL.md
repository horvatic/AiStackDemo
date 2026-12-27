---
name: garden-debug
description: Diagnose a reported Sproutworks symptom or failing check using local code, isolated fixtures and relevant runtime evidence.
---

Pin down the smallest observable symptom, expected outcome and context. Start with the provided error, task or test name. Search it with `rg -n` and inspect the closest caller, test and relevant diff. For a general health request, begin with the affected test suite. Never manufacture a failure.

Choose evidence that can distinguish likely causes.

- Rules, history or saves — reproduce with a synthetic case in `game/tests/inspect.gd` and run the local headless check. Keep real saves and boards untouched.
- Service or integration — read the failing Node test and route. For a running stack, check `docker compose ps` and the affected service’s logs. MCP `get_error_logs` covers sanitized diagnostics in the current web process only.
- Stale results — record the previous run before triggering new checks. Compare the relevant built file with the checkout. Use `audit_rules` for a fresh isolated report only when useful.
- Rendering — inspect the affected screen. The fixed capture covers only the opening scene.

Report the first divergent state, evidence, confidence and smallest verification step. If unreproduced, specify what is still unknown and request only the missing detail that would change the investigation. Edit code only when a fix is requested.
