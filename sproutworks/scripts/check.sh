#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
docker compose config --quiet
docker compose up --build --wait -d
docker compose exec -T mcp node scripts/sources.mjs
docker compose exec -T web npm test
docker compose exec -T mcp npm test
docker compose exec -T web node scripts/document.mjs --print >docs/reference.md
docker compose exec -T web node scripts/document.mjs --notes --print >docs/release.md
