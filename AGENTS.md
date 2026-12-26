# Daymark examples

- The repository has two independent projects. Follow [dotnet/AGENTS.md](dotnet/AGENTS.md) for C# and [javascript/AGENTS.md](javascript/AGENTS.md) for Node.js. Run each project's commands from its own directory.
- The root [README](README.md) compares the two implementations and lists commands that work from this directory.
- Each folder configures a local MCP server named `daymark` for its own database. The .NET server uses port 3001 and JavaScript uses 3101. For live task changes, use the selected project's server. If the target is unclear, clarify before changing tasks.
- Keep each example runnable on its own. Preserve both named PostgreSQL volumes.
