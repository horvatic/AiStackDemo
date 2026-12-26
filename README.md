# Daymark · .NET and JavaScript examples

Run the same todo app in two languages and follow a change from an AI agent through a custom Model Context Protocol (MCP) server to PostgreSQL. Each folder is a complete project with its own browser UI, API, MCP server, database scripts, tests, walkthrough, skills and Codex configuration.

| | [.NET example](dotnet/README.md) | [JavaScript example](javascript/README.md) |
| --- | --- | --- |
| Implementation | C# · .NET 10 · ASP.NET Core · Npgsql | JavaScript · Node.js 24 · Express · pg |
| Browser | [Open .NET on port 3000](http://127.0.0.1:3000) | [Open JavaScript on port 3100](http://127.0.0.1:3100) |
| MCP endpoint | `http://127.0.0.1:3001/mcp` | `http://127.0.0.1:3101/mcp` |
| Compose project | `daymark` | `daymark-js` |
| PostgreSQL volume | `daymark_tasks` | `daymark-js_tasks` |
| Source snapshot | [Current .NET implementation](https://github.com/horvatic/AiStackDemo/commit/2b70de148a08c715657bf50f1130318b9b5bebe5) | [Last JavaScript version before the .NET migration](https://github.com/horvatic/AiStackDemo/commit/fe1797ce8a5f11917eadfae54d504246d7cc9cef) |

**Both examples can run at the same time.** The .NET example keeps the original project name, ports and existing tasks. The restored JavaScript example uses separate host ports and storage. A fresh database starts with seven sample tasks. Changes in one example stay in that example.

## Start either or both

Run these commands from the repository root. Docker with the Compose plugin is enough. Pick either line or run both.

```sh
docker compose -f dotnet/compose.yaml up -d --build --wait
docker compose -f javascript/compose.yaml up -d --build --wait
```

Open the browser links above. To work inside one folder, run `cd dotnet` or `cd javascript` and use `docker compose up -d --build --wait`. The folder READMEs use that convention.

## Demonstrate skills and MCP independently

**A skill gives an agent instructions. An MCP server exposes tools to a client. Either can work without the other.**

### 1. Use a skill without MCP

Open [dotnet/](dotnet/) in Codex and try the [draft-checklist skill](dotnet/.agents/skills/draft-checklist/SKILL.md). This works even with Docker stopped.

> Use $draft-checklist to plan a weekend train trip. I already booked the tickets.

The agent drafts checkboxes in chat from the supplied text. It leaves the database alone. This standalone skill was added with the .NET example. The JavaScript snapshot retains its two original skills.

### 2. Call MCP without an agent or skills

Keep the **All** tab visible in the corresponding browser. From the repository root, run the walkthrough for a running example.

```sh
docker compose -f dotnet/compose.yaml exec -T mcp dotnet demo/Daymark.Demo.dll
docker compose -f javascript/compose.yaml exec -T mcp npm run demo
```

Each client discovers the four MCP tools, creates a temporary task, finds it, completes it and removes it. Watch the terminal for calls and the browser for changes every three seconds. Let the walkthrough finish so it can clean up. Neither client needs Codex or a model key.

### 3. Combine a skill with MCP

Open **one example folder** as the trusted Codex project and start a new chat. Both register a server named `daymark`. The selected folder determines which server and task list Codex uses. Run `codex mcp get daymark` inside that folder to check the URL.

1. Ask `Use $capture-tasks to add “Book a train ticket” as a high priority personal task.` Repeat the prompt to see the skill check for an active duplicate.
2. Ask `Use $plan-day to pick my next three tasks.` The skill reads live tasks and recommends a plan.
3. Ask `Mark “Book a train ticket” complete in Daymark.` Check the Completed tab in the matching browser.

## Compare the code

Each stack follows the same request path. The browser and the MCP server call the same REST API. Only the web service connects to PostgreSQL.

```mermaid
flowchart LR
    skills["AGENTS.md and skills"] -. guide .-> agent["Codex"]
    agent <-->|Tool calls| mcp["MCP server"]
    demo["Walkthrough client"] <-->|Tool calls| mcp
    mcp <-->|HTTP| api["REST API"]
    browser["Browser"] <-->|HTTP| api
    api <-->|SQL| db[("PostgreSQL")]
```

| Follow one task through the stack | .NET | JavaScript |
| --- | --- | --- |
| Project instructions | [AGENTS.md](dotnet/AGENTS.md) | [AGENTS.md](javascript/AGENTS.md) |
| Skills | [.agents/skills](dotnet/.agents/skills/) | [.agents/skills](javascript/.agents/skills/) |
| MCP configuration | [config.toml](dotnet/.codex/config.toml) | [config.toml](javascript/.codex/config.toml) |
| Walkthrough | [Program.cs](dotnet/demo/Program.cs) | [walkthrough.js](javascript/demo/walkthrough.js) |
| MCP host | [Program.cs](dotnet/src/Daymark.Mcp/Program.cs) | [server.js](javascript/src/mcp/server.js) |
| MCP tool definitions | [TodoTools.cs](dotnet/src/Daymark.Mcp/TodoTools.cs) | [tools.js](javascript/src/mcp/tools.js) |
| REST endpoints | [TodoRoutes.cs](dotnet/src/Daymark.Web/TodoRoutes.cs) | [routes.js](javascript/src/api/routes.js) |
| Validation | [Todos.cs](dotnet/src/Daymark.Shared/Todos.cs) | [todo-schema.js](javascript/src/shared/todo-schema.js) |
| PostgreSQL queries | [TodoStore.cs](dotnet/src/Daymark.Web/TodoStore.cs) | [postgres.js](javascript/src/api/postgres.js) |
| Browser | [wwwroot](dotnet/src/Daymark.Web/wwwroot/) | [browser](javascript/src/browser/) |

## Test and stop

Run the matching test command from the repository root with the stack running.

```sh
docker compose -f dotnet/compose.yaml run --rm --build tests
docker compose -f javascript/compose.yaml exec -T mcp npm test
```

Stop each project separately. These commands preserve both database volumes.

```sh
docker compose -f dotnet/compose.yaml down
docker compose -f javascript/compose.yaml down
```

Both demos bind to loopback and have no login. Use them for local development. PostgreSQL has no published host port.
