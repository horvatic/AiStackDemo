---
name: garden-accessibility
description: Audit Sproutworks keyboard access, readable labels, focus, reduced motion, contrast and non-color cues in a specified screen or flow.
---

Trace how the screen is built in `game/garden.gd` and how tiles are configured, refreshed and drawn in `game/tile.gd`. Search `rg -n 'focus_mode|has_focus|accessibility_name|disabled|motion|contrast' game`. For Dev Studio, check the HTML controls, CSS focus styling and tab-switching code under `src/browser/`.

Check whether each enabled action has a name and visible focus, including empty garden and editor cells. Follow focus when a screen is rebuilt. Compare moving droplets with stationary indicators, disabled states, high contrast and textual status updates. Check English text fit and whether sound or color carries unique information.

Report each barrier by screen, affected user, source location, suggested remedy and retest. Use an opening capture only for visible initial-state issues. Label keyboard traversal, screen-reader announcements and motion checks that still need a person. Do not infer accessibility from a passing pixel comparison.
