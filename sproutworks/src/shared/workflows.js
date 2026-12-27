// "needs" describes the example prompt. The same skill can also review source offline.
export const workflows = [
  {
    id: 'garden-orientation', title: 'Explain the entire project', needs: 'Checkout only',
    task: 'Give me a first-day tour from this checkout. Trace one tile press and one developer check. Show how to verify a first change.',
    outcome: 'A source tour, a diagram and a first contribution with an acceptance check.',
  },
  {
    id: 'garden-tour', title: 'Trace a Godot interaction', needs: 'Checkout only',
    task: 'Trace Undo from its button to the updated board. Which state is restored, and which rewards survive?',
    outcome: 'A path through the callbacks, state owners and relevant tests.',
  },
  {
    id: 'garden-develop', title: 'Build a feature', needs: 'Godot or Docker Compose',
    task: 'Add a personal best indicator to the puzzle screen. Verify that resetting the board preserves the best score using a synthetic fixture.',
    outcome: 'A local source edit, a regression check and a short playtest plan.',
  },
  {
    id: 'garden-qa', title: 'Verify the running build', needs: 'Docker Compose + MCP',
    task: 'Run audit_rules and get_release_readiness. Match the run ID to Test explorer and identify one important gap in the local tests.',
    outcome: 'A fresh diagnostic report with automated results and outstanding human checks.',
  },
  {
    id: 'garden-debug', title: 'Investigate a reported problem', needs: 'Checkout only',
    task: 'Trace how a saved round can be rejected after a level edit. Use the current source to distinguish an intentional reset from a defect. Do not open saves.',
    outcome: 'The deciding condition, relevant evidence and a way to test it safely.',
  },
  {
    id: 'garden-guide', title: 'Welcome players', needs: 'Checkout only',
    task: 'Write two English Help sentences for a keyboard user with Motion off. Verify the control names and stationary water cue in the scene.',
    outcome: 'Spoiler-free copy using the current English controls.',
  },
  {
    id: 'garden-code-review', title: 'Review code', needs: 'Checkout only',
    task: 'Review staged, unstaged and untracked changes for regressions. Check player data boundaries and test coverage. Leave files unchanged.',
    outcome: 'Prioritized findings with locations, impact and a targeted check for each.',
  },
  {
    id: 'garden-performance', title: 'Measure performance', needs: 'Docker Compose + MCP',
    task: 'Collect three fresh flow and opening-frame samples on this build. Report the median, range and limitations for each.',
    outcome: 'Comparable measurements with units, sample counts and renderer conditions.',
  },
  {
    id: 'garden-visual-regression', title: 'Compare screenshots', needs: 'Docker Compose + MCP',
    task: 'Capture the fixed opening scene once. Compare the returned image and pixel count with the reference. Identify screens this check misses.',
    outcome: 'A visual assessment of one isolated frame and its coverage limits.',
  },
  {
    id: 'garden-accessibility', title: 'Review accessibility', needs: 'Checkout only',
    task: 'Trace keyboard focus and accessible names for empty cells in Garden and Create. Identify any barriers and what a person should retest.',
    outcome: 'A screen-by-screen review with evidence and manual checks.',
  },
  {
    id: 'garden-level-design', title: 'Review level content', needs: 'Checkout only',
    task: 'Compare how frost and pressure are introduced. Propose one variation and the checks it needs without revealing a solution.',
    outcome: 'A learning goal, a visible success cue and a testable level proposal.',
  },
  {
    id: 'garden-architecture', title: 'Review architecture', needs: 'Checkout only',
    task: 'Trace local saves, daily scores and diagnostic reports to their owners. Which survive a restart, and what depends on MCP?',
    outcome: 'A data ownership map grounded in source and Compose configuration.',
  },
  {
    id: 'garden-documentation', title: 'Check the onboarding guide', needs: 'Checkout only',
    task: 'Compare the README setup commands, ports and skill examples with local definitions. Report discrepancies and corrected wording without editing files.',
    outcome: 'A documentation review with source references and suggested corrections.',
  },
  {
    id: 'garden-dependencies', title: 'Verify dependency sources', needs: 'Node.js',
    task: 'Run the local lockfile source check and inspect Docker and CI pins. Explain what still needs a clean install to verify. Do not install packages.',
    outcome: 'A source and integrity report distinguishing local checks from registry verification.',
  },
  {
    id: 'garden-release', title: 'Prepare a release', needs: 'Docker Compose',
    task: 'Run the local release checks, regenerate the reference and draft notes, and list remaining human checks. Keep the changes local.',
    outcome: 'A tested local build and updated generated Markdown files.',
  },
  {
    id: 'garden-save-migration', title: 'Check save migration', needs: 'Godot or Docker Compose',
    task: 'Run the synthetic migration and reward checks. Which assertions cover repeated completions, and which compatibility cases are missing?',
    outcome: 'A compatibility report based on isolated fixtures.',
  },
  {
    id: 'garden-team', title: 'Plan a team change', needs: 'Checkout only',
    task: 'Plan a greenhouse expansion using local files. Draft role assignments, one shared acceptance check and a handoff. Do not launch agents or edit files.',
    outcome: 'A reviewable plan with file ownership, interfaces and verification steps.',
  },
];
