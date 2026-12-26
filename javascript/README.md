# Daymark · JavaScript

One task list, two ways to edit it. Use the browser or ask Codex to call Daymark’s custom Model Context Protocol (MCP) server. Both paths use the same API and PostgreSQL table.

## Run the demo

Start the three services with Docker Compose. Docker handles Node.js and PostgreSQL.

```sh
docker compose up -d --build --wait
```

Open [Daymark](http://127.0.0.1:3100) on the **All** tab. The first startup loads seven sample tasks. Keep the page visible beside your terminal and run the walkthrough.

```sh
docker compose exec -T mcp npm run demo
```

The [walkthrough](demo/walkthrough.js) uses a real MCP client. It discovers the four tools, creates a temporary task, finds it in the list, marks it complete and deletes it. Watch the terminal for tool calls and the browser for changes. The page refreshes every three seconds. Let the walkthrough finish so it can remove its task.

## Show what Codex adds

The walkthrough calls the tools directly. To demonstrate how an agent chooses tools, open this folder as a trusted project in Codex and start a new chat. Try these prompts in order.

| Ask Codex | What to watch for |
| --- | --- |
| `Use $capture-tasks to add “Book a train ticket” as a high priority personal task.` | The task appears in the browser. Repeat the prompt to show the skill’s duplicate check. |
| `Use $plan-day to pick my next three tasks.` | Codex reads the list and suggests a plan without changing it. |
| `Mark “Book a train ticket” complete in Daymark.` | Codex looks up the task ID and updates that row. Check the Completed tab. |

[AGENTS.md](AGENTS.md) tells Codex when to use each skill. [capture-tasks](.agents/skills/capture-tasks/SKILL.md) and [plan-day](.agents/skills/plan-day/SKILL.md) describe the workflows. The [project configuration](.codex/config.toml) tells Codex where to connect.

## How the parts fit together

```mermaid
flowchart TD
    rules["AGENTS.md and skills"] -. guide .-> codex["Codex"]
    demo["Terminal walkthrough"]
    browser["Daymark browser"]
    subgraph stack["Docker Compose"]
        mcp["mcp · MCP server"]
        web["web · browser files and REST API"]
        db[("db · PostgreSQL")]
        mcp <-->|HTTP /api/todos| web
        web <-->|SQL| db
    end
    codex <-->|MCP on port 3101| mcp
    demo <-->|MCP| mcp
    browser <-->|HTTP on port 3100| web
    db --- volume[("Persistent tasks volume")]
```

The MCP SDK handles tool discovery and message transport. Daymark defines the tools and translates calls into HTTP requests. Only the web service connects to PostgreSQL. You can still use the browser when the MCP server is offline.

| MCP tool | REST request | SQL operation |
| --- | --- | --- |
| `list_todos` | `GET /api/todos` | `SELECT` |
| `create_todo` | `POST /api/todos` | `INSERT` |
| `update_todo` | `PATCH /api/todos/:id` | `UPDATE` |
| `delete_todo` | `DELETE /api/todos/:id` | `DELETE` |

## Follow one edit through the code

For a live code tour, start with the request to complete a task. Use ID 7 as an example.

1. [src/mcp/tools.js](src/mcp/tools.js) maps `update_todo({id: 7, completed: true})` to `PATCH /api/todos/7`. The [MCP server](src/mcp/server.js) handles the connection.
2. [src/api/routes.js](src/api/routes.js) validates the ID and request body using [the shared schema](src/shared/todo-schema.js). Creation defaults apply only to new tasks.
3. [src/api/postgres.js](src/api/postgres.js) updates the row and returns it. [db/](db/) contains the table definition and sample data in execution order.
4. [src/browser/app.js](src/browser/app.js) fetches the updated list. [task-list.js](src/browser/task-list.js) displays the completed row. [dialogs.js](src/browser/dialogs.js) handles forms and agent setup.

The [web server](src/api/server.js) serves the browser and mounts the API routes. [compose.yaml](compose.yaml) wires up the services and persistent volume.

## Verify and stop

```sh
docker compose exec -T mcp npm test
docker compose ps
docker compose down
```

[Tests](tests/) cover validation, browser assets and a round trip between MCP and the API. Stopping the stack keeps the named volume. The SQL files run only on a fresh database.

If Codex cannot find the tools, run `codex mcp get daymark` from this folder and check [MCP health](http://127.0.0.1:3101/health) and [web and database health](http://127.0.0.1:3100/health). The Streamable HTTP endpoint is `http://127.0.0.1:3101/mcp`. A browser GET there returns 405 because this server expects MCP POST requests.

This local demo binds to loopback without a login. Any local client with access can modify tasks. PostgreSQL has no published port. Set `POSTGRES_PASSWORD` before first startup to override the demo password.
