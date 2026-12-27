#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
docker compose config --quiet
docker compose up --build --wait -d
docker compose exec -T sproutworks node server/sources.mjs
docker compose exec -T sproutworks npm test
docker compose exec -T sproutworks node server/document.mjs --print >docs/reference.md
docker compose exec -T sproutworks node server/document.mjs --notes --print >docs/release.md
