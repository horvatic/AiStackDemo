# AI Stack Demo

- Follow the guide for the selected example. Use [dotnet/AGENTS.md](dotnet/AGENTS.md) for Daymark in C#, [javascript/AGENTS.md](javascript/AGENTS.md) for Daymark in JavaScript and [sproutworks/AGENTS.md](sproutworks/AGENTS.md) for the Godot game and Node.js developer tools. Run each project's commands from its own directory.
- The root [README](README.md) introduces all three projects, compares the Daymark implementations and lists commands that work from this directory.
- Each Daymark folder configures a local MCP server named `daymark` for its own database. The .NET server uses port 3001 and JavaScript uses 3101. For live task changes, use the selected project's server. If the target is unclear, clarify before changing tasks.
- Sproutworks uses a separate read-only MCP server named `sproutworks` on port 5178. Keep agents separate from gameplay and player saves.
- Keep each example runnable on its own. Preserve both named PostgreSQL volumes.
