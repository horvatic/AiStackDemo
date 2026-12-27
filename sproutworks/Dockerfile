FROM node:24-bookworm-slim@sha256:57701ab7c5e907b8a28c043c4ae5dad66156fc2016bc05602f07d688cf2c0202 AS engine
ARG VERSION=4.5.1
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates curl unzip libfontconfig1 && rm -rf /var/lib/apt/lists/*
WORKDIR /tmp
COPY godot.sha512 sums
RUN set -eux; \
    base="https://github.com/godotengine/godot-builds/releases/download/${VERSION}-stable"; \
    name="Godot_v${VERSION}-stable"; \
    for file in "${name}_linux.x86_64.zip" "${name}_export_templates.tpz"; do \
      curl -fsSL --retry 3 "$base/$file" -o "$file"; \
      grep -F " $file" sums | sha512sum -c -; \
    done; \
    unzip -p "${name}_linux.x86_64.zip" > /usr/local/bin/godot; chmod +x /usr/local/bin/godot; \
    dest="/root/.local/share/godot/export_templates/${VERSION}.stable"; mkdir -p "$dest"; \
    unzip -j "${name}_export_templates.tpz" 'templates/web*release*.zip' -d "$dest"; \
    rm "${name}_linux.x86_64.zip" "${name}_export_templates.tpz"; godot --version

FROM engine AS web
WORKDIR /app
COPY game game
RUN mkdir web && godot --headless --path game --import && godot --headless --path game --export-release Web /app/web/index.html && test -s web/index.wasm

FROM node:24-bookworm-slim@sha256:57701ab7c5e907b8a28c043c4ae5dad66156fc2016bc05602f07d688cf2c0202 AS runtime
RUN apt-get update && apt-get install -y --no-install-recommends xvfb xauth libgl1-mesa-dri libgl1 libx11-6 libxcursor1 libxi6 libxinerama1 libxrandr2 libxrender1 libasound2 libfontconfig1 && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY package*.json ./
COPY server/sources.mjs server/sources.mjs
ENV NPM_CONFIG_REGISTRY=https://registry.npmjs.org/
RUN node server/sources.mjs && npm ci --ignore-scripts --no-audit --no-fund && npm audit signatures
COPY --from=engine /usr/local/bin/godot /usr/local/bin/godot
RUN mkdir /scores && chown node:node /scores
ENV SCORE_DIR=/scores
FROM runtime AS app
COPY game game
COPY server server
COPY scripts scripts
RUN mkdir /app/docs && chown node:node /app/docs
COPY AGENTS.md ./
COPY docs/greenhouse.png /app/reference.png
COPY .agents/skills .agents/skills
COPY --from=web /app/web web
ENV BIND_ADDRESS=0.0.0.0
USER node
RUN npm test
EXPOSE 5178
CMD ["node", "server/index.mjs"]
