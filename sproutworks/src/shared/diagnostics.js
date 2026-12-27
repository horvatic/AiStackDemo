// Keep the public MCP contract and its fixed HTTP routes together.
// No endpoint accepts a caller-supplied path, command or game action.
export const tools = {
  project_map: ['Read curated paths and commands from the built image. Use local files for current source and uncommitted changes.', 'GET', '/project'],
  get_project_architecture: ['Explain ownership and developer data flows.', 'GET', '/architecture'],
  read_rules: ['Read mechanics and controls for onboarding.', 'GET', '/rules'],
  level_catalog: ['Inspect aggregate campaign content without layouts.', 'GET', '/levels'],
  audit_rules: ['Run headless checks and record the aggregate results.', 'POST', '/checks'],
  get_build_info: ['Identify the running build and platform.', 'GET', '/build'],
  get_test_results: ['Read the most recent rule results.', 'GET', '/checks/latest'],
  get_error_logs: ['List sanitized diagnostic failures from this process.', 'GET', '/errors'],
  get_performance_metrics: ['Measure flow evaluation and static memory.', 'GET', '/performance'],
  capture_test_scene: ['Render the fixed opening fixture without player data.', 'POST', '/captures'],
  compare_screenshots: ['Compare the fixture against the reviewed reference.', 'POST', '/comparisons'],
  validate_levels: ['Read campaign coverage and level checks from the latest stored report.', 'GET', '/levels/validation'],
  validate_assets: ['Check game files and exported assets.', 'GET', '/assets'],
  get_feature_flags: ['Describe shipped features and availability.', 'GET', '/features'],
  get_architecture_decisions: ['Read project decision records.', 'GET', '/decisions'],
  get_release_readiness: ['Summarize automated gates and outstanding human review.', 'GET', '/release'],
};

export const resources = {
  guidance: '/guidance', architecture: '/architecture', rules: '/rules',
  tests: '/checks/latest', skills: '/workflows',
};

export const prompts = {
  onboard: 'garden-orientation', review: 'garden-code-review', performance: 'garden-performance',
  visual: 'garden-visual-regression', release: 'garden-release', diagnose: 'garden-debug',
};
