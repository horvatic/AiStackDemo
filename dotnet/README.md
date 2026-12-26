# Daymark · .NET 10

Daymark is a Docker Compose demo of a browser todo list, an ASP.NET Core API, a custom Model Context Protocol (MCP) server and PostgreSQL.

**Skills and the MCP server work independently.** A skill gives an agent instructions for a task. An MCP server gives a client named tools it can call. A skill can work entirely in chat, and a program can call MCP tools without loading a skill or running an AI model.

| Demo | What runs | Where the result appears |
| --- | --- | --- |
| [Skill alone](#1-skill-alone) | Codex and a Markdown skill | A checklist in chat |
| [MCP alone](#2-mcp-alone) | A C# client and the Docker stack | A temporary task in Daymark |
| [Skill with MCP](#3-skill-with-mcp) | Codex, a workflow skill and the Docker stack | Saved tasks or a plan based on live data |

## 1. Skill alone

Open this folder in Codex and start a new chat. Try this before starting Docker.

> Use $draft-checklist to plan a weekend train trip. I already booked the tickets. I still need to pack and arrange a ride to the station.

The [draft-checklist skill](.agents/skills/draft-checklist/SKILL.md) works from the conversation alone. It returns a checklist like this one.

- [x] Book the train tickets
- [ ] Arrange a ride to the station
- [ ] Pack for the weekend

It uses no tools and makes no changes to files or the database.

## 2. MCP alone

Start the services from this directory. Docker and the Compose plugin are sufficient.

```sh
docker compose up -d --build --wait
```

Open [Daymark](http://127.0.0.1:3000) on the **All** tab and keep it visible beside your terminal. A fresh database loads seven sample tasks. Run the C# client.

```sh
docker compose exec -T mcp dotnet demo/Daymark.Demo.dll
```

The [walkthrough](demo/Program.cs) discovers the tools, creates a temporary task, finds it in the list, marks it complete and deletes it. Each call appears in the terminal. The browser refreshes every three seconds. Let the walkthrough finish so it can remove its task.

This client uses the C# MCP SDK directly. It needs no Codex session, model key, skill files or AGENTS.md. The server forwards requests to the web API, which stores tasks in PostgreSQL.

## 3. Skill with MCP

Keep the stack running. Open this folder as a trusted project in Codex and start a new chat. The [project configuration](.codex/config.toml) registers the local MCP endpoint. [AGENTS.md](AGENTS.md) guides Codex when choosing a workflow.

| Ask Codex | What to watch for |
| --- | --- |
| `Use $capture-tasks to add “Book a train ticket” as a high priority personal task.` | A task appears in the browser. Repeat the prompt to see the skill check for an active duplicate. |
| `Use $plan-day to pick my next three tasks.` | Codex reads the live list and proposes a plan without changing it. |
| `Mark “Book a train ticket” complete in Daymark.` | Codex looks up the ID and updates the task. Check the Completed tab. |

The [capture-tasks](.agents/skills/capture-tasks/SKILL.md) and [plan-day](.agents/skills/plan-day/SKILL.md) skills need Daymark tools because their workflows use live data. The duplicate check is a skill instruction. The API allows two tasks to have the same title.

## How the parts fit together

```mermaid
flowchart TD
    draft["draft-checklist"] -. instructions .-> agent["Codex"]
    agent -->|Draft in chat| checklist["Markdown checklist"]
    live["capture-tasks or plan-day"] -. instructions .-> agent
    browser["Browser"]
    subgraph stack["Docker Compose"]
        demo["C# walkthrough"] -->|MCP tools| mcp["mcp · ASP.NET Core"]
        mcp <-->|HTTP /api/todos| web["web · ASP.NET Core"]
        web <-->|Npgsql| db[("db · PostgreSQL")]
    end
    agent <-->|Live tasks via MCP on port 3001| mcp
    browser <-->|HTTP on port 3000| web
    db --- volume[("Persistent tasks volume")]
```

The MCP SDK handles discovery and transport. Daymark defines the tools and HTTP requests. Only the web service connects to PostgreSQL. The browser also works with just `docker compose up -d --build --wait web`.

| MCP tool | REST request | SQL operation |
| --- | --- | --- |
| `list_todos` | `GET /api/todos` | `SELECT` |
| `create_todo` | `POST /api/todos` | `INSERT` |
| `update_todo` | `PATCH /api/todos/:id` | `UPDATE` |
| `delete_todo` | `DELETE /api/todos/:id` | `DELETE` |

## Follow one edit through the code

1. [TodoTools.cs](src/Daymark.Mcp/TodoTools.cs) translates `update_todo({id: 7, completed: true})` to `PATCH /api/todos/7`. The [MCP host](src/Daymark.Mcp/Program.cs) registers the tools and HTTP transport.
2. [TodoRoutes.cs](src/Daymark.Web/TodoRoutes.cs) validates the ID and uses [TodoFields](src/Daymark.Shared/Todos.cs) for input validation. Defaults apply only to new tasks.
3. [TodoStore.cs](src/Daymark.Web/TodoStore.cs) updates the row and returns it. The [database scripts](db/) run in order only on an empty volume.
4. The [web host](src/Daymark.Web/Program.cs) serves [the browser files](src/Daymark.Web/wwwroot/). Browser JavaScript refreshes the list and renders the saved change.

## Build and test

The [solution](Daymark.slnx) targets .NET 10. [global.json](global.json) selects SDK 10.0.116 and allows a newer .NET 10 feature band if needed. Docker builds with the .NET 10 SDK image and runs the services on ASP.NET Core 10.0.16. The browser uses local JavaScript, Inter and Lucide assets. No Node.js installation is required.

With the stack running, use the [xUnit tests](tests/) to check input validation, browser assets and an MCP/API round trip.

```sh
docker compose run --rm --build tests
```

Alternatively, use the installed SDK on the host against the same running services.

```sh
dotnet build
dotnet test
dotnet run --project demo
```

If Codex cannot find the tools, run `codex mcp get daymark` in this folder. Check [MCP health](http://127.0.0.1:3001/health) and [web and database health](http://127.0.0.1:3000/health). The Streamable HTTP endpoint is `http://127.0.0.1:3001/mcp`.

Stop the stack with `docker compose down`. The named volume keeps your tasks. This demo binds to loopback without a login. Any local client with access can modify tasks. PostgreSQL has no published port. Set `POSTGRES_PASSWORD` before first startup to override the demo password.
