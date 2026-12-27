# Sproutworks

**A greenhouse puzzle game for people and a development toolkit for AI-assisted engineering.** Rotate pipes, bring a garden into bloom and earn seeds for a garden of your own. The Godot game runs without a model, account or cloud service. Controls and onboarding are in English.

## Run the demo

Start the three services from this folder. Docker Compose handles Godot, Node.js and PostgreSQL. The first build requires Linux amd64 support and downloads about 1.35 GB of official Godot export templates plus the engine and base images.

```sh
docker compose up -d --build --wait
```

Open [Dev Studio](http://127.0.0.1:5178/studio.html) on **Test explorer**. Keep the page visible beside the terminal and run the walkthrough.

```sh
docker compose exec -T mcp npm run demo
```

The [walkthrough](demo/walkthrough.js) uses a real Model Context Protocol (MCP) client without a model or API key. It discovers 16 tools, reads the running engine and Node versions, counts 70 stages and runs 1,808 isolated checks. Compare the terminal’s run number with **Test explorer**. **Agent activity** shows the calls as the page refreshes every 2.5 seconds. Click **Run checks** to start another run from the browser.

Open [the game](http://127.0.0.1:5178/) in a WebGL 2 browser to play. Agents have no game controls or access to player saves.

Upgrading from the single-container version? Use `docker compose up -d --build --wait --remove-orphans` once to retire the old service on port 5178. Reopen the project in Codex to pick up the MCP endpoint at `http://127.0.0.1:5179/mcp`.

## Show what Codex adds

Open this folder as a trusted project in Codex and start a new chat. [AGENTS.md](AGENTS.md) sets the boundaries for contributors. The [skills](.agents/skills) describe repeatable tasks. The [project configuration](.codex/config.toml) selects the local MCP server. Check the URL with `codex mcp get sproutworks`.

## Examples for every Sproutworks skill

Copy a prompt into Codex with the `sproutworks/` folder open. Each example stands on its own. Select a skill name to read its instructions. If you’re new, start with the first prompt.

[Checkout only](#explore-the-checkout) · [Local checks](#run-local-checks) · [Running build](#inspect-the-running-build) · [File changes](#make-local-changes)

### Explore the checkout

These ten prompts work with Docker stopped and leave your files unchanged.

**[First-day orientation](.agents/skills/garden-orientation/SKILL.md)**

```text
Use $garden-orientation to give me a first-day tour. Trace a tile press
and a developer check, then suggest a small first change and how to test it.
```

**[Trace an interaction](.agents/skills/garden-tour/SKILL.md)**

```text
Use $garden-tour to follow Undo from the button to the redrawn board.
Which state gets restored, and what happens to earned rewards?
```

**[Understand the architecture](.agents/skills/garden-architecture/SKILL.md)**

```text
Use $garden-architecture to trace player saves, daily scores and test
reports. Show where each lives and what still works if MCP stops.
```

**[Investigate a symptom](.agents/skills/garden-debug/SKILL.md)** · **MCP optional** for live error logs and fresh rule checks

```text
Use $garden-debug to trace why a round might reset after a level edit.
Find the condition in the source and suggest an isolated test. Leave saves alone.
```

**[Review local changes](.agents/skills/garden-code-review/SKILL.md)**

```text
Use $garden-code-review to inspect staged, unstaged and untracked changes.
Flag regressions and missing tests with file and line references. Do not edit files.
```

**[Review accessibility](.agents/skills/garden-accessibility/SKILL.md)**

```text
Use $garden-accessibility to check focus and accessible names for empty
cells in Garden and Create. What should a keyboard user test manually?
```

**[Design a level](.agents/skills/garden-level-design/SKILL.md)** · **MCP optional** for the running build’s level catalog and stored checks

```text
Use $garden-level-design to compare how frost and pressure are introduced.
Propose a variation and two checks for it without revealing a solution.
```

**[Write player help](.agents/skills/garden-guide/SKILL.md)**

```text
Use $garden-guide to write two English Help sentences for a keyboard user
with Motion off. Check the control names and water cue in the local source.
```

**[Check the documentation](.agents/skills/garden-documentation/SKILL.md)**

```text
Use $garden-documentation to compare the README commands and ports with
package.json and compose.yaml. Suggest corrections without editing files.
```

**[Plan a team handoff](.agents/skills/garden-team/SKILL.md)** · [See an example assignment](#try-a-team-handoff)

```text
Use $garden-team to plan a new greenhouse region. Give the engineer,
verifier and writer one shared acceptance check and separate assignments.
Do not launch agents or edit files.
```

### Run local checks

**[Verify dependency sources](.agents/skills/garden-dependencies/SKILL.md)** · Node.js 24

```text
Use $garden-dependencies to run the lockfile source check and inspect
the Docker and CI pins. List what remains unverified without installing packages.
```

**[Check save compatibility](.agents/skills/garden-save-migration/SKILL.md)** · Godot 4.5.1 or Docker Compose · **MCP optional** for `audit_rules` on the running build

```text
Use $garden-save-migration to run the synthetic migration and reward checks.
Which tests cover repeat completions? Identify one missing compatibility case.
```

### Inspect the running build

Start or rebuild the [Docker Compose stack](#run-the-demo) and check `codex mcp get sproutworks`. Compare these results with [Dev Studio](http://127.0.0.1:5178/studio.html). These prompts can record a diagnostic report or refresh a fixture image.

**[Verify quality](.agents/skills/garden-qa/SKILL.md)** · **Uses MCP** for `audit_rules` and `get_release_readiness`

```text
Use $garden-qa to run audit_rules and get_release_readiness. Give me the
run number to compare with Test explorer and list what needs human review.
```

**[Measure performance](.agents/skills/garden-performance/SKILL.md)** · **Uses MCP** for `get_build_info`, `get_performance_metrics` and `capture_test_scene`

```text
Use $garden-performance to collect three fresh flow and opening-frame
samples on this build. Report the median, range and units for each.
```

**[Compare the opening scene](.agents/skills/garden-visual-regression/SKILL.md)** · **Uses MCP** for `capture_test_scene`

```text
Use $garden-visual-regression to capture the opening scene once. Compare
it with the reference and explain which screens the pixel count cannot cover.
```

### Make local changes

**The next two prompts write files.** Review your working tree first and inspect the diff afterward.

**[Build a feature](.agents/skills/garden-develop/SKILL.md)** · Godot 4.5.1 or Docker Compose · **MCP optional** for live integration checks

```text
Use $garden-develop to add a personal best indicator to the puzzle screen.
Add a synthetic regression test showing that Reset preserves the best score.
```

**[Prepare a release](.agents/skills/garden-release/SKILL.md)** · Docker Compose · **Uses MCP** through the integration tests and walkthrough

```text
Use $garden-release to run the local checks and regenerate docs/reference.md
and docs/release.md. List outstanding human checks. Do not publish anything.
```

## Agent roles and skills

**Agent roles define who owns a task. Skills describe how to do it.** You can use a skill in your current chat or ask Codex to delegate work to a specialist.

| Where to look | What the files contain | When to edit them |
| --- | --- | --- |
| [`.codex/agents/`](.codex/agents) | Three `.toml` files, each with a role name, description and instructions for a Codex subagent | Change a specialist’s responsibilities or which files they should edit. |
| [`.agents/skills/`](.agents/skills) | 17 folders, each with a `SKILL.md` describing when to use the skill and which steps to follow | Add or improve a repeatable workflow such as debugging, onboarding or release review. |

For example, [`garden_verifier.toml`](.codex/agents/garden_verifier.toml) assigns the verifier ownership of tests and tells it to leave the game engine and reviewed image alone. [`$garden-qa`](.agents/skills/garden-qa/SKILL.md) explains how to match acceptance checks to tests, verify a running build and flag what still needs a human playtester.

### Choose the right evidence

Start in your local checkout. In Dev Studio, search **Workflows** for **Checkout only** to find examples you can use in Codex with Docker stopped. The labels describe the example prompts. A skill can also help with a narrower task.

| Developer question | Starting point |
| --- | --- |
| Where is Undo implemented? | Ask `$garden-tour` to trace the button. Try `rg -n -e Undo -e 'func history' -e 'func rewind' game` to follow the local callbacks. |
| What changes are ready for review? | Ask `$garden-code-review` to inspect staged and unstaged changes plus new files from `git status --short`. |
| Does the current source pass rule checks? | Run `npm run audit:game` with local Node.js and Godot, or rebuild the Compose stack before testing it. |
| What did the running build report? | Use MCP `get_test_results` to read an existing report or `audit_rules` for a fresh run. Check the run ID with `get_release_readiness`. |

The MCP tool `project_map` remains available for clients inspecting a built image. It returns a curated list that can miss new files and unbuilt edits. The skills use the filesystem for discovery. Local file reads do not appear in **Agent activity**.

After editing skills, run `node --test tests/skills.test.js` from this folder. It checks the skill folders, Dev Studio workflows and MCP prompt targets using Node.js alone. Rebuild to refresh the copies served by Dev Studio.

### Try a team handoff

The [team planning example](#explore-the-checkout) above works in one chat. Separate agents run only when you explicitly request delegation and they are available. Here is one way to split the greenhouse expansion.

| Role | Example skill | Assignment |
| --- | --- | --- |
| [`garden_engineer`](.codex/agents/garden_engineer.toml) | [`$garden-level-design`](.agents/skills/garden-level-design/SKILL.md) | Design the region in the assigned Godot files and explain how players recognize success. |
| [`garden_verifier`](.codex/agents/garden_verifier.toml) | [`$garden-qa`](.agents/skills/garden-qa/SKILL.md) | Add isolated checks in `game/tests/` or `tests/` for reachable targets and unfinished starting boards. |
| [`garden_writer`](.codex/agents/garden_writer.toml) | [`$garden-guide`](.agents/skills/garden-guide/SKILL.md) | Draft spoiler-free English instructions in the assigned Markdown files. |

When you request implementation, the primary agent integrates the changes, reviews the combined diff with [`$garden-code-review`](.agents/skills/garden-code-review/SKILL.md) and runs the [verification steps](#verify-and-stop). [AGENTS.md](AGENTS.md) supplies the project rules for everyone. MCP provides evidence from the running build, and people playtest the game.

## How the parts fit together

```mermaid
flowchart TD
    rules["AGENTS.md and skills"] -. guide .-> codex["Codex"]
    demo["Terminal walkthrough"] <-->|MCP| mcp
    codex <-->|MCP on port 5179| mcp
    studio["Dev Studio"] <-->|HTTP on port 5178| web
    subgraph stack["Docker Compose"]
        mcp["mcp · Node.js adapter"] <-->|HTTP /api| web["web · Express API and browser files"]
        web <-->|SQL| db[("db · PostgreSQL reports")]
        web --> fixtures["Isolated Godot checks"]
    end
```

Only `web` connects to PostgreSQL and runs Godot. The browser and MCP adapter use the same API. The game and Dev Studio remain available if the MCP service stops. The tools are read-only with respect to game and project data. Running diagnostics records a report or refreshes the fixture image.

| MCP tool | Web API | Result |
| --- | --- | --- |
| `get_architecture_decisions` | `GET /api/decisions` | Read project decisions from the build |
| `level_catalog` | `GET /api/levels` | Read campaign metadata from the latest report |
| `audit_rules` | `POST /api/checks` | Run headless Godot and store a new report |
| `get_test_results` | `GET /api/checks/latest` | Read back the stored check groups |
| `get_release_readiness` | `GET /api/release` | Combine the latest run with the visual and asset checks |

## Follow one check through the code

1. The [MCP host](src/mcp/server.js) registers [tool handlers](src/mcp/tools.js). The [shared definitions](src/shared/diagnostics.js) map `audit_rules` to `POST /api/checks`.
2. The [web server](src/api/server.js) mounts [API routes](src/api/routes.js). Both the tool and **Run checks** call the same route. [The runner](src/api/inspect.js) starts [Godot checks](game/tests/inspect.gd) with isolated fixtures.
3. [PostgreSQL queries](src/api/postgres.js) keep the latest 30 reports in [check_runs](db/01-schema.sql). A fresh run at startup gives the browser current results. No player progress or scores enter this table.
4. [Dev Studio](src/browser/studio.js) fetches `GET /api/lab` to display the latest report and recent MCP operations. Only operation names, status and time appear in the activity list.

## What we built and why

| Component | Purpose | How it helps development |
| --- | --- | --- |
| [Game rules](game/flow.gd) and [level design](game/levels.gd) | Separate water connections and content from drawing | Check hundreds of relationships and every stage without a playthrough |
| [Scene](game/garden.gd), [tiles](game/tile.gd), [round history](game/round.gd) and [profile](game/profile.gd) | Keep interaction, rendering, undo and long-term progress distinct | Trace a change to its owner and verify it on isolated data |
| [Project guidance](AGENTS.md) and [17 skills](.agents/skills) | Keep decisions and workflows available across sessions | Onboard a teammate, review code, design levels, verify saves or draft a release |
| [Node.js MCP server](src/mcp/server.js) | Give the development agent read-only evidence from the build | Inspect 16 tools, five resources and six prompt templates without exposing gameplay |
| [Dev Studio](src/browser/studio.html) | Make engineering work observable | Check tool activity, timings, captures, readiness and unresolved manual checks |
| [Docker Compose](compose.yaml) and [local checks](scripts/check.sh) | Run the same export and checks from a clean checkout | Verify dependencies, rebuild, run tests and generate local documentation |

### Follow a player action

A human press on a tile reaches `rotate_pipe` in the scene. The round records history and changes the selected tile. `Flow.state` evaluates connectivity and regional conditions. The scene refreshes the tiles and stores progress through the profile. The MCP service has no role in this path.

![Developer orientation and checks](docs/studio.png)

## Verify and stop

Run the live integration tests and the isolated standings test from this folder. Stop the stack with `docker compose down` when finished. The named volumes preserve reports and daily standings.

```sh
docker compose exec -T mcp npm test
docker compose exec -T web npm test
```

To rebuild, test and regenerate documentation in one command, run

```sh
sh scripts/check.sh
```

This local pipeline rebuilds Compose, verifies package sources, runs the integration suite and writes [the developer reference](docs/reference.md) and [draft release notes](docs/release.md). It never uploads artifacts. The [reference](docs/reference.md) lists every tool, skill and test group.

### Continuous integration

[Sproutworks CI](../.github/workflows/sproutworks.yml) runs in GitHub Actions for pull requests and pushes to `main` that change `sproutworks/` or the workflow itself. You can also start it from **Actions → Sproutworks CI → Run workflow**.

1. The same [check script](scripts/check.sh) builds the Godot web export and the Node.js web and MCP images. Compose starts PostgreSQL and waits for all three services to be healthy.
2. The tests fetch the game page, JavaScript loader, WebAssembly engine and project data over HTTP. They also check isolated standings, Godot rules, the reference image and MCP integration.
3. The [walkthrough](demo/walkthrough.js) runs a fresh check through MCP and reads the report back from PostgreSQL through the web API. The job fails if the generated reference or release notes differ from the committed files.

Each job has its own Compose project and volumes. The [CI override](compose.ci.yaml) removes published ports. On failure, inspect the service logs in the job before reproducing the checks locally. GitHub Actions removes the test stack after the run. The workflow has read-only repository access and publishes no images or releases.

To reproduce the checks from this folder, run the following commands. The first command updates the generated Markdown files. Review any differences and include intended changes in your pull request.

```sh
sh scripts/check.sh
docker compose exec -T mcp npm run demo
git diff --exit-code -- docs/reference.md docs/release.md
```

### What still needs human review

The renderer samples 15 frames using a software driver. The flow benchmark covers 1,000 evaluations. These are diagnostic samples, not a performance guarantee for a player’s device. The comparison counts pixels whose summed RGB difference exceeds 0.1 in the fixed 1200 × 800 starting scene. Review changes before updating the reference. Human testing still matters for puzzle difficulty, audio, input, accessibility and save restoration.

Optional native development uses Godot 4.5.1 and Node 24. Import [game/project.godot](game/project.godot) or set GODOT_BIN and use `npm run play`. With Node available run `node scripts/sources.mjs`, `npm ci --ignore-scripts`, `npm audit signatures` and `npm run audit:game`. The Node integration tests target the running Compose services. Use Docker for the browser export, daily standings and fixed-render comparison.

## Play

![The opening greenhouse](docs/greenhouse.png)

- **Trail** has 70 stages in seven regions. Ten hand-drawn networks form the starting set. The other regions add branches, change the layout and introduce new rules. Completing a stage unlocks the next.
- **Controls** use a pointer or Tab and Enter. Turn a pipe clockwise to connect two open ends. Each flower needs water. White dots show where water flows. Undo and Redo cover up to 128 changes in the current session. Reset restores the starting layout without taking away earned rewards.
- **Stars** reward efficiency. Finish within the displayed target for three stars or within four extra turns for two. Every other clear still earns one. The target comes from the authored scramble and required actions. It is not necessarily the shortest route.
- **Garden** lets you arrange seven flower varieties, rocks, lanterns and ponds on 25 plots. First clears outside the editor earn three seeds and improved campaign ratings earn bonus seeds. A new variety becomes available every three completed stages. Clearing a plot returns its seed.
- **Daily** uses one UTC date seed. Choose whether to post a nickname and turn count after finishing. The ten best scores on this Docker instance reset at midnight UTC. Scores are on the honor system. There are no identity checks or global rankings.
- **Free play** grows a fresh network and cycles through drought, rain, frost and mild spring weather. The current free-play layout lasts for the session.
- **Create** lets you draw one path of 3–25 neighboring cells, save and test a shuffled version, or share its letter code yourself. The editor stores one design. Import a code to load another.
- **Options** shows six achievements, a keyboard guide, high contrast, a motion toggle and locally generated sound effects.

| Region | New challenge |
| --- | --- |
| Sunlit garden | Join branches and water every bud |
| Dune oasis | Conserve the water supply by sealing leaks |
| Rainforest | Route two springs to the plants and a storm drain |
| Winter glasshouse | Thaw frozen pipes |
| Glow caves | Lower the shade so the mushroom can grow |
| Kyoto terraces | Open the valve, power the pump and maintain pressure for the upper beds |
| Lunar nursery | Recycle water through the return inlet without leaks |

Godot stores progress locally in the browser profile or native installation. The game imports completion credit from the original three stages and restores compatible layouts. The independent daily score table uses a Docker volume. MCP cannot read player progress, post scores, choose moves or control a board.

## Package sources

[Compose](compose.yaml) pins the official PostgreSQL image by digest. The [Dockerfile](Dockerfile) pins the official Node image by digest and installs packages from its signed Debian repositories. [Godot hashes](godot.sha512) are pinned to the official engine and template archives. The build verifies both downloads before extraction. The npm source check requires registry.npmjs.org and SHA-512 integrity on each entry. Install scripts are disabled and the build verifies registry signatures before tests. Registry signatures and publisher provenance are distinct. Only some packages have publisher attestations.

[Godot license](src/browser/GODOT-LICENSE.txt) · [Third-party notices](src/browser/GODOT-COPYRIGHT.txt)
