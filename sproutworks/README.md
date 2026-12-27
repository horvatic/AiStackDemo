# Sproutworks

**A greenhouse puzzle game for people and a development toolkit for AI-assisted engineering.** Rotate pipes, bring a garden into bloom and earn seeds for a garden of your own. The Godot game runs without a model, account or cloud service. Controls and onboarding are in English.

![The opening greenhouse](docs/greenhouse.png)

## Run locally

From this folder with Docker Compose and Linux amd64 support, run

```sh
docker compose up --build --wait -d
```

Open [Sproutworks](http://127.0.0.1:5178/) in a WebGL 2 browser and [Dev Studio](http://127.0.0.1:5178/studio.html) in another tab. The first build downloads about 1.35 GB of official export templates plus the Linux engine and base images. Stop with `docker compose down`. No publishing step is included.

## Play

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

## A new developer’s first ten minutes

1. Open the **`sproutworks/`** folder as a trusted project in Codex, with Docker running. Read [AGENTS.md](AGENTS.md) and [.codex/config.toml](.codex/config.toml). A new thread in this folder can discover the repository skills. Check the configured server with `codex mcp get sproutworks`.
2. Ask **Use $garden-orientation to explain this whole project to a new developer. Trace a tile press, explain the AI tooling and show me how to verify a first change.** The [orientation skill](.agents/skills/garden-orientation/SKILL.md) covers the game, architecture, dependency sources, Docker, project conventions and test evidence.
3. Follow the agent activity in Dev Studio. Try a campaign region in Test explorer and compare the fixed opening scene in Visual review. Open Performance to see isolated timing samples and Release for evidence and human signoff.
4. Start small. For example, review the English help text against [the flow rules](game/flow.gd) and [the scene](game/garden.gd). After edits rebuild the image before trusting its results. Review the diff and keep changes local.

If your CLI needs an explicit endpoint, from this folder use

```sh
codex -c 'mcp_servers.sproutworks.url="http://127.0.0.1:5178/mcp"'
```

## What we built and why

| Component | Purpose | How it helps development |
| --- | --- | --- |
| [Game rules](game/flow.gd) and [level design](game/levels.gd) | Separate water connections and content from drawing | Check hundreds of relationships and every stage without a playthrough |
| [Scene](game/garden.gd), [tiles](game/tile.gd), [round history](game/round.gd) and [profile](game/profile.gd) | Keep interaction, rendering, undo and long-term progress distinct | Trace a change to its owner and verify it on isolated data |
| [Project guidance](AGENTS.md) and [17 skills](.agents/skills) | Keep decisions and workflows available across sessions | Onboard a teammate, review code, design levels, verify saves or draft a release |
| [Node.js MCP server](server/index.mjs) | Give the development agent read-only evidence from the build | Inspect 16 tools, five resources and six prompt templates without exposing gameplay |
| [Dev Studio](server/public/studio.html) | Make engineering work observable | Check tool activity, timings, captures, readiness and unresolved manual checks |
| [Docker Compose](compose.yaml) and [local checks](scripts/check.sh) | Run the same export and checks from a clean checkout | Verify dependencies, rebuild, run tests and generate local documentation |

### Follow one change through the stack

A human press on a tile reaches `rotate_pipe` in the scene. The round records history and changes the selected tile. `Flow.state` evaluates connectivity and regional conditions. The scene refreshes the tiles and stores progress through the profile.

A developer request follows a separate path. Codex uses the Model Context Protocol (MCP) to call the Node service. For example, `audit_rules` starts [headless Godot](game/tests/inspect.gd) on isolated inputs and returns pass counts. The agent uses normal workspace tools for authorized file edits. A fixed scene with player storage disabled supplies the image comparison. The server remains on the loopback interface through Docker. Codex and its credentials stay on the host.

For coordinated development, [the team skill](.agents/skills/garden-team/SKILL.md) separates acceptance criteria and handoffs. Three optional [Codex roles](.codex/agents) cover engineering, verification and writing. Explicitly request delegation when you want separate agents. One owner integrates their work and runs the full suite.

![Developer orientation and checks](docs/studio.png)

## Verification and release

```sh
sh scripts/check.sh
```

This local pipeline rebuilds Compose, verifies package sources, runs the integration suite and writes [the developer reference](docs/reference.md) and [draft release notes](docs/release.md). It never uploads artifacts. The [reference](docs/reference.md) lists every tool, skill and test group. To run the already built suite alone, use `docker compose exec -T sproutworks npm test`.

The renderer samples 15 frames using a software driver. The flow benchmark covers 1,000 evaluations. These are diagnostic samples, not a performance guarantee for a player’s device. The comparison counts pixels whose summed RGB difference exceeds 0.1 in the fixed 1200 × 800 starting scene. Review changes before updating the reference. Human testing still matters for puzzle difficulty, audio, input, accessibility and save restoration.

Optional native development uses Godot 4.5.1 and Node 24. Import [game/project.godot](game/project.godot) or set GODOT_BIN and use `npm run play`. With Node available run `node server/sources.mjs`, `npm ci --ignore-scripts`, `npm audit signatures` and `npm test`. Use Docker for the browser export, daily standings and fixed-render comparison.

## Package sources

The [Dockerfile](Dockerfile) pins the official Node image by digest and installs packages from its signed Debian repositories. [Godot hashes](godot.sha512) are pinned to the official engine and template archives. The build verifies both downloads before extraction. The npm source check requires registry.npmjs.org and SHA-512 integrity on each entry. Install scripts are disabled and the build verifies registry signatures before tests. Registry signatures and publisher provenance are distinct. Only some packages have publisher attestations.

[Godot license](server/public/GODOT-LICENSE.txt) · [Third-party notices](server/public/GODOT-COPYRIGHT.txt)
