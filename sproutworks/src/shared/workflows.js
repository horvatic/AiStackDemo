export const workflows=[
  ['orientation','Explain the entire project','Give me a first-day tour of Sproutworks. Explain what we built, why, the architecture, onboarding, development tools and how to verify a first change.','A map of the game, Docker, MCP and the development lifecycle.'],
  ['tour','Trace a Godot interaction','Trace a tile press and show me where to add a level.','A focused tour of the files behind a single interaction.'],
  ['develop','Build a feature','Add a personal best indicator to the puzzle screen and test its behavior after a reset.','A reviewable local edit with tests. This prompt changes source.'],
  ['qa','Review quality','Check levels, rules, keyboard controls and gaps in test coverage.','Separate automatic checks from human playtesting.'],
  ['debug','Investigate a real report','Check current diagnostics for evidence of a problem. If everything passes, explain what information you need from a reporter.','Evidence from this build without inventing an incident.'],
  ['guide','Welcome players','Draft a short, spoiler-free introduction and a keyboard checklist for first-time players.','Player-facing help based on the current controls.'],
  ['code-review','Review code','Review the working changes against our architecture and player data boundaries.','Prioritized findings linked to source and verification.'],
  ['performance','Measure performance','Compare headless timings and render performance. Identify one measurement worth repeating.','A measured baseline with test conditions.'],
  ['visual-regression','Compare screenshots','Capture the test scene, compare it with the reviewed reference and report visible changes.','Before and after images from an isolated fixture.'],
  ['accessibility','Review accessibility','Review keyboard reachability, visible focus, reduced motion, and non-color cues.','An accessibility checklist with concrete evidence.'],
  ['level-design','Review level content','Inspect the seven region learning curves. Propose a variation using existing mechanics.','A design review without revealing rotations.'],
  ['architecture','Review architecture','Explain how game data, saved progress, scores and developer tools stay separate.','A decision record and ownership map.'],
  ['documentation','Refresh documentation','Compare the onboarding guide with current tools and generate a local reference.','Generated documentation from the tool definitions.'],
  ['dependencies','Verify dependencies','Verify the registry allowlist, integrity pins, signatures and base image sources.','A reproducible dependency report.'],
  ['release','Prepare a release','Run the local release checks. Generate draft release notes and flag missing manual reviews. Do not publish.','A local release checklist and generated changelog.'],
  ['save-migration','Check save migration','Verify previous completion records, reward accounting and new save behavior using isolated fixtures.','Compatibility evidence without opening real saves.'],
  ['team','Plan a team change','Divide a greenhouse expansion between implementation, testing and documentation. Include ownership and a handoff checklist.','Separate agent assignments with one integration check.']
].map(([id,title,task,outcome])=>({id:'garden-'+id,title,task,outcome}))
