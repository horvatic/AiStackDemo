#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
echo "Checking Compose and building the Godot export, web API and MCP server"
docker compose config --quiet
docker compose up --build --wait --wait-timeout 120 -d
echo "Checking locked package sources"
docker compose exec -T mcp node scripts/sources.mjs
echo "Checking local skill links and testing standings with isolated data"
docker compose exec -T web npm test
echo "Testing the served game, Godot fixtures and live MCP integration"
docker compose exec -T mcp npm test
echo "Regenerating the developer reference and release notes"
docker compose exec -T web node scripts/document.mjs --print >docs/reference.md
docker compose exec -T web node scripts/document.mjs --notes --print >docs/release.md
