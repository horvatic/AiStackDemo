# Daymark

A Docker Compose demo of a todo list that you and a coding agent can edit together. The browser and MCP server use one HTTP API and one PostgreSQL database. The browser refreshes every three seconds while visible.

## Start the demo

Run from this directory with Docker and the Compose plugin installed.

```sh
docker compose up -d --build --wait
```

Open [Daymark](http://127.0.0.1:3000). Seven sample tasks appear on first startup. Click a title to edit it, the circle to complete or reopen it, or the three dots to delete it. Flags indicate high (red), medium (amber) and low (gray) priority.

## How it works

```mermaid
flowchart TD
    rules["AGENTS.md"] -. project instructions .-> agent
    skills["Skills · capture-tasks and plan-day"] -. workflows .-> agent
    config[".codex/config.toml"] -. server address .-> agent
    agent["Codex · MCP client"]
    browser["Daymark in your browser"]
    subgraph stack["Docker Compose"]
        mcp["Custom Daymark MCP server · mcp.js"]
        web["Web app and REST API · web.js"]
        db[("PostgreSQL · todos table")]
        mcp <-->|HTTP /api/todos| web
        web <-->|SQL| db
    end
    agent <-->|Streamable HTTP · port 3001 /mcp| mcp
    browser <-->|HTTP · port 3000| web
    db --- volume[("Persistent Docker volume · tasks")]
```

MCP stands for Model Context Protocol. Codex uses it to discover the tools a server offers, see what inputs they expect, and call them. Daymark uses the `@modelcontextprotocol/sdk` library for those protocol messages and the HTTP transport. The tool names, input schemas and calls to the Daymark API are custom.

| Codex tool | Request from the MCP server to the web service | Database operation |
| --- | --- | --- |
| `list_todos` | `GET /api/todos` | `SELECT` |
| `create_todo` | `POST /api/todos` | `INSERT` |
| `update_todo` | `PATCH /api/todos/:id` | `UPDATE` |
| `delete_todo` | `DELETE /api/todos/:id` | `DELETE` |

For example, when you ask Codex to finish a task by name, it calls `list_todos` to find the ID. For task 7, it calls `update_todo` with `{"id":7,"completed":true}`. The MCP server sends `PATCH /api/todos/7` with `{"completed":true}`. The web service updates PostgreSQL and returns the saved row through MCP to Codex. The browser picks up the change on its next refresh.

Only the web service connects to PostgreSQL. The browser keeps working even if the MCP service is stopped.

## Try it with Codex

The three services run in containers. Codex runs on the host as the MCP client. Open this folder as a trusted project and start a new chat so the project instructions, skills and MCP configuration load. The **Agent setup** button in Daymark also has prompts to copy.

1. Ask `Use $capture-tasks to add “Book a train ticket” as a high priority personal task.` Watch it appear in the browser. Repeat the request to see how the skill handles active duplicates.
2. Ask `Use $plan-day to pick my next three tasks.` The agent reads the list and suggests a plan without changing any tasks.
3. Ask `Mark “Book a train ticket” complete in Daymark.` The agent looks up the ID and updates the task. Check the Completed tab in the browser.

| File | Role |
| --- | --- |
| [AGENTS.md](AGENTS.md) | Guides the agent when choosing skills and modifying tasks. |
| [capture-tasks](.agents/skills/capture-tasks/SKILL.md) | Turns notes into tasks and checks for duplicates. |
| [plan-day](.agents/skills/plan-day/SKILL.md) | Prioritizes unfinished tasks. |
| [.codex/config.toml](.codex/config.toml) | Registers the local Streamable HTTP endpoint with Codex. |
| [mcp.js](mcp.js) | Exposes `list_todos`, `create_todo`, `update_todo` and `delete_todo`. |
| [web.js](web.js) | Serves the UI and handles PostgreSQL queries through `/api/todos`. |
| [init.sql](init.sql) | Creates and seeds the table when the database volume is empty. |

Run `codex mcp get daymark` from this directory to check discovery if you have the CLI. Other MCP clients can connect using Streamable HTTP at `http://127.0.0.1:3001/mcp`. The server accepts protocol POST requests. A browser GET to that path returns 405. Check [MCP health](http://127.0.0.1:3001/health) or [web and database health](http://127.0.0.1:3000/health) instead.

## Test and stop

Run integration tests in the MCP container while the stack is up. The tests use a real MCP client and a temporary task to verify that both interfaces see each other's changes.

```sh
docker compose exec -T mcp npm test
docker compose ps
```

Stop the demo with `docker compose down`. The named volume retains your tasks. Rebuild with the startup command after code changes. Editing init.sql does not change an existing database.

This is a local single-user demo. The web and MCP ports bind to loopback and have no login. Any local client with access can modify tasks. PostgreSQL has no published port. Compose uses a demo password, which you can override with POSTGRES_PASSWORD before first startup.
