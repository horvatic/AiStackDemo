# AI Stack Demo

Explore how an AI agent uses project instructions, skills and the Model Context Protocol (MCP) in three independent Docker Compose projects.

| Example | What to try | Browser | MCP endpoint |
| --- | --- | --- | --- |
| [Daymark · .NET](dotnet/README.md) | Follow a task from C# through ASP.NET Core to PostgreSQL. | [Task list](http://127.0.0.1:3000) | `http://127.0.0.1:3001/mcp` |
| [Daymark · JavaScript](javascript/README.md) | Compare the same workflow in Node.js and Express. | [Task list](http://127.0.0.1:3100) | `http://127.0.0.1:3101/mcp` |
| [Sproutworks · Godot](sproutworks/README.md) | Inspect a game's rules and test results with read-only MCP tools. | [Play](http://127.0.0.1:5178/) · [Dev Studio](http://127.0.0.1:5178/studio.html) | `http://127.0.0.1:5179/mcp` |

## Start an example

Run the matching command from the repository root. All three projects can run together on separate ports. Sproutworks requires Linux amd64 support and downloads about 1.35 GB of Godot export templates on the first build.

```sh
docker compose -f dotnet/compose.yaml up -d --build --wait
docker compose -f javascript/compose.yaml up -d --build --wait
docker compose -f sproutworks/compose.yaml up -d --build --wait
```

Each folder has its own README, `AGENTS.md`, skills and Codex configuration. Open the folder for the example you want to use.

## Daymark · compare two implementations

Both versions run the same todo app. Each database starts with seven sample tasks and keeps changes separate.

| | [.NET example](dotnet/README.md) | [JavaScript example](javascript/README.md) |
| --- | --- | --- |
| Implementation | C# · .NET 10 · ASP.NET Core · Npgsql | JavaScript · Node.js 24 · Express · pg |
| Compose project | `daymark` | `daymark-js` |
| PostgreSQL volume | `daymark_tasks` | `daymark-js_tasks` |
| Source snapshot | [Current .NET implementation](https://github.com/horvatic/AiStackDemo/commit/2b70de148a08c715657bf50f1130318b9b5bebe5) | [Last JavaScript version before the .NET migration](https://github.com/horvatic/AiStackDemo/commit/fe1797ce8a5f11917eadfae54d504246d7cc9cef) |

## Demonstrate skills and MCP independently

**A skill gives an agent instructions. An MCP server exposes tools to a client. Either can work without the other.**

### 1. Use a skill without MCP

Open [dotnet/](dotnet/) in Codex and try the [draft-checklist skill](dotnet/.agents/skills/draft-checklist/SKILL.md). This works even with Docker stopped.

> Use $draft-checklist to plan a weekend train trip. I already booked the tickets.

The agent drafts checkboxes in chat from the supplied text. It leaves the database alone. This standalone skill was added with the .NET example. The JavaScript snapshot retains its two original skills.

In [sproutworks/](sproutworks/), try the [player guide skill](sproutworks/.agents/skills/garden-guide/SKILL.md) with Docker stopped.

> Use $garden-guide to write a two-sentence hint from these facts alone. Turn pipes clockwise with a click. Connect matching openings to water every flower.

### 2. Call MCP without an agent or skills

Open **All** in Daymark or **Test explorer** in [Dev Studio](http://127.0.0.1:5178/studio.html). From the repository root, run the walkthrough for your example. Each uses a real MCP client and works without Codex or a model key.

```sh
docker compose -f dotnet/compose.yaml exec -T mcp dotnet demo/Daymark.Demo.dll
docker compose -f javascript/compose.yaml exec -T mcp npm run demo
docker compose -f sproutworks/compose.yaml exec -T mcp npm run demo
```

Each Daymark client discovers the four MCP tools, creates a temporary task, finds it, completes it and removes it. Watch the terminal for calls and the browser for changes every three seconds. Let the walkthrough finish so it can clean up.

Sproutworks discovers 16 tools, checks the 70-stage campaign and reads back a fresh Godot report. Compare the terminal’s run number with **Test explorer** and watch **Agent activity**. People play the game. The tools only inspect isolated fixtures and development data.

### 3. Combine a skill with MCP

Open **one Daymark folder** as the trusted Codex project and start a new chat. Both register a server named `daymark`. The selected folder determines which server and task list Codex uses. Run `codex mcp get daymark` inside that folder to check the URL.

1. Ask `Use $capture-tasks to add “Book a train ticket” as a high priority personal task.` Repeat the prompt to see the skill check for an active duplicate.
2. Ask `Use $plan-day to pick my next three tasks.` The skill reads live tasks and recommends a plan.
3. Ask `Mark “Book a train ticket” complete in Daymark.` Check the Completed tab in the matching browser.

For Sproutworks, open [sproutworks/](sproutworks/) as the trusted project. Try `Use $garden-orientation to explain the project and show how to verify a first change.` Then ask `Call audit_rules and get_release_readiness on sproutworks. Which checks still need a person?` Compare the answer with **Release** in Dev Studio.

[Try all 17 Sproutworks skills](sproutworks/README.md#examples-for-every-sproutworks-skill) with copyable prompts grouped by what you need to run them.

## Compare the code

All three stacks follow the same request path. The browser and the MCP server call the same REST API. Only the web service connects to PostgreSQL. Daymark stores tasks. Sproutworks stores aggregate Godot check reports.

```mermaid
flowchart LR
    skills["AGENTS.md and skills"] -. guide .-> agent["Codex"]
    agent <-->|Tool calls| mcp["MCP server"]
    demo["Walkthrough client"] <-->|Tool calls| mcp
    mcp <-->|HTTP| api["REST API"]
    browser["Browser"] <-->|HTTP| api
    api <-->|SQL| db[("PostgreSQL")]
```

| Follow a request | .NET | JavaScript | Sproutworks · Godot |
| --- | --- | --- | --- |
| Project instructions | [AGENTS.md](dotnet/AGENTS.md) | [AGENTS.md](javascript/AGENTS.md) | [AGENTS.md](sproutworks/AGENTS.md) |
| Skills | [.agents/skills](dotnet/.agents/skills/) | [.agents/skills](javascript/.agents/skills/) | [.agents/skills](sproutworks/.agents/skills/) |
| MCP configuration | [config.toml](dotnet/.codex/config.toml) | [config.toml](javascript/.codex/config.toml) | [config.toml](sproutworks/.codex/config.toml) |
| Walkthrough | [Program.cs](dotnet/demo/Program.cs) | [walkthrough.js](javascript/demo/walkthrough.js) | [walkthrough.js](sproutworks/demo/walkthrough.js) |
| MCP host | [Program.cs](dotnet/src/Daymark.Mcp/Program.cs) | [server.js](javascript/src/mcp/server.js) | [server.js](sproutworks/src/mcp/server.js) |
| MCP tool definitions | [TodoTools.cs](dotnet/src/Daymark.Mcp/TodoTools.cs) | [tools.js](javascript/src/mcp/tools.js) | [tools.js](sproutworks/src/mcp/tools.js) |
| REST endpoints | [TodoRoutes.cs](dotnet/src/Daymark.Web/TodoRoutes.cs) | [routes.js](javascript/src/api/routes.js) | [routes.js](sproutworks/src/api/routes.js) |
| Shared code | [Todos.cs](dotnet/src/Daymark.Shared/Todos.cs) | [todo-schema.js](javascript/src/shared/todo-schema.js) | [diagnostics.js](sproutworks/src/shared/diagnostics.js) |
| PostgreSQL queries | [TodoStore.cs](dotnet/src/Daymark.Web/TodoStore.cs) | [postgres.js](javascript/src/api/postgres.js) | [postgres.js](sproutworks/src/api/postgres.js) |
| Browser | [wwwroot](dotnet/src/Daymark.Web/wwwroot/) | [browser](javascript/src/browser/) | [browser](sproutworks/src/browser/) |

## Test and stop

Run the matching test command from the repository root with the stack running.

```sh
docker compose -f dotnet/compose.yaml run --rm --build tests
docker compose -f javascript/compose.yaml exec -T mcp npm test
docker compose -f sproutworks/compose.yaml exec -T mcp npm test
```

Stop each project separately. These commands preserve all three databases and the Sproutworks daily standings volume.

```sh
docker compose -f dotnet/compose.yaml down
docker compose -f javascript/compose.yaml down
docker compose -f sproutworks/compose.yaml down
```

All three demos bind to loopback and have no login. Use them for local development. PostgreSQL has no published host port.
