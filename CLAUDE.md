# CraftPlan

Browser-based Minecraft-style multiplayer voxel world for project planning. Tasks become 3D structures (size = effort, color = status). Includes a Claude-powered builder bot.

## Quick start

```bash
./craftplan.sh start          # server (background)
./craftplan.sh bot            # AI builder bot (background) — chat: @Claude help
./craftplan.sh status         # show server + bot state
./craftplan.sh stop           # stop server
./craftplan.sh ngrok          # public tunnel (needs NGROK_AUTHTOKEN once)
./craftplan.sh tunnel         # cloudflare quick tunnel (no account)
```

The server runs via `nix develop --command node server.js` so npm install never touches the host. Build/run is reproducible through `flake.nix` (`buildNpmPackage` with pinned `npmDepsHash`). The dev shells link `node_modules` from a derivation built from `package.json` + the lockfile only, so editing source never triggers a rebuild. Flakes only see git-tracked files: `git add` new source files before `nix build`/`nix run`.

## Tests

```bash
nix develop --command npm test     # node --test test/*.test.mjs
```

- `test/sandbox.test.mjs` — builder primitives, budget/dedup rules, and that
  generated code cannot escape the sandbox.
- `test/server.test.mjs` — boots the real server on a random port (throwaway
  `DATA_FILE`, AI off) and exercises the WebSocket protocol, input validation,
  import/export, persistence and the admin token.

Run them after touching `server.js`, `scripts/ai.mjs` or
`scripts/sandbox-runner.mjs`. CI runs them on every push (`.github/workflows/test.yml`).

## Architecture

```
server.js               WebSocket + Express. In-memory state (players, tasks,
                        block deltas). Auto-saves to data.json every 30s
                        (atomic write, only when something changed).
                        REST: /api/export, /api/import, /api/jira/import,
                        /api/qa, /healthz. Every client message is validated
                        (see "Server hardening").

public/index.html       Importmap loads three from unpkg, no bundler.
public/js/
  main.js               Three.js setup, controls, physics, raycast targeting,
                        game loop. Glues everything together.
  World.js              Voxel world: chunk-based block storage, tree gen,
                        merged BufferGeometry mesher per 16³ section (only
                        exposed faces, vertex colors, baked AO, block light).
  terrain.js            Pure (no DOM/Three) terrain: deterministic hash noise →
                        height + biomes, naturalBlockAt(), and the world
                        dimension constants. Shared by the client, the server
                        and the bot.
  Textures.js           Block enum (43 ids: naturals, 16 colours, metals,
                        glowing, liquids, effect blocks) + per-face color table
                        + material table + per-block color variation hash.
  Network.js            WebSocket client, message dispatch, auto-reconnect
                        with backoff (a fresh `welcome` is a full resync).
  TaskManager.js        Task storage, InstancedMesh task structures, canvas-
                        sprite floating labels, AABB hit-test (manual ray vs
                        bounding box — Three.js InstancedMesh raycast was
                        unreliable here).
  UI.js                 DOM event wiring: join, hotbar, task panel, chat,
                        JIRA import form, export/import.

scripts/
  builders.mjs          Reusable building primitives (castle, tower, tree,
                        sphere, house). Each returns [{x,y,z,block}, ...].
  build-castle.mjs      One-shot: connect, place a castle, disconnect.
  ai.mjs                Claude CLI wrapper + runSandbox(): executes generated
                        build code and returns the block list.
  sandbox-runner.mjs    Child process that actually runs the generated code
                        (see "Bot — AI building").
  geometry.mjs          BFS-samples the terrain around a build site and
                        describes it to the model as filled boxes.
  lib/ffmpeg.mjs        ffmpegTo(): encode to a temp file, rename when done.
  bot.mjs               Persistent WebSocket client named "Claude". Listens
                        for "@Name" in chat. For freeform builds it shells out
                        to `claude -p` (Opus 4.8 by default), feeds it a prompt
                        describing a sandbox API, and runs the returned
                        JavaScript through runSandbox() to collect block
                        ops. Throttled to ~40 blocks/sec for visible builds.
                        Multiple named bots can run concurrently.
```

### Branches

- `master` — base project (server, bot, demo recorder).
- `demo-mode` — adds the original 2:40 demo recorder + static GitHub Pages
  explore mode. Branched off master.
- `shorts-mode` — branched off `demo-mode`. Adds the vertical YouTube
  Shorts pipeline + cinematic rendering upgrades (real shadows, SSAO,
  bloom, gradient sky, multi-angle camera, build-order strategies,
  weather, configurable world size). See `DEMO.md` "Shorts mode" for
  the full workflow.

Key files added in shorts-mode:
```
public/js/sky.js           Shared sky/sun/shadow/ocean setup. setupSky()
                           + setupRenderer() called from all 3 entry
                           points (main / record / explore).
public/js/composer.js      EffectComposer pipeline: SSAO + UnrealBloom +
                           OutputPass with ACES tonemap.
public/js/buildOrder.js    Build-order strategies: structural, painterly,
                           bfs-corner, dfs-corner, flood-fill, etc.
public/js/weather.js       Particle/quad weather: snow, rain, storm,
                           clouds, fog.
scripts/smoke-record.mjs   Single-frame screenshot helper.
scripts/build-showcase.mjs Multi-clip showcase stitcher.
public/data/plans/dragon-attacking.json
public/data/plans/dragons-fighting.json
public/data/plans/hogwarts-big.json
                           Bigger LLM-cached builds (10-14K blocks).
```

The recorder gains a `?single=<slug>` URL param that synthesises a
single-build orbit manuscript, bypassing the full 2:40 movie. World
size is now configurable via `World` constructor `{ chunks }`. The
chunk mesher bakes per-corner ambient occlusion into vertex colors.

## Networking

- One server on a port (default 3000). All clients connect via WebSocket.
- Server is the source of truth for tasks and block deltas. Terrain itself is
  client-generated from a deterministic noise function (no need to sync).
- When a client joins, server sends: existing players, tasks, block changes.
- 10 Hz position broadcast; remote players are interpolated client-side.

## World

- 16×16 chunks of 16×16×128 blocks = 256×256 world (constants live in
  `terrain.js`).
- Deterministic noise: `hash2 → smoothNoise → terrainHeight + biomeAt`.
- Biomes are slow-varying noise (frequency 0.008). Surface block + tree density
  + dirt/sand subsoil depend on biome. y≥19 forces stone, y≥22 forces snow.
- Trees densities: desert ~0, plains ~0.6%, taiga ~1.5%, forest ~4%.
- Players and bots spawn at (64, terrain+2, 64); the Shorts recorder builds at
  the world centre (128, 128).

## Tasks

Each task is a colored InstancedMesh tower:

| Size | Footprint | Height |
|------|-----------|--------|
| S    | 1×1       | 3      |
| M    | 2×2       | 5      |
| L    | 3×3       | 7      |
| XL   | 5×5       | 10     |

Status colors: `todo`=red, `wip`=orange, `done`=green, `blocked`=purple.

Position: client computes `baseY = max(server.position.y, terrainHeight+1)` so
imported tasks (server-set y=0) sit on the surface.

## JIRA import

`POST /api/jira/import { url, email, token, jql }`. Uses the new
`/rest/api/3/search/jql` endpoint. Maps:
- story points (`customfield_10016`) → size for leaf issues (≤2 S, ≤5 M, ≤8 L, else XL)
- status category → status (todo/wip/done)
- descendant count → parent size override
- parents and all their descendants form clusters in the world
- paginated (up to 500 issues); re-importing updates existing tasks by issue
  key instead of duplicating them

Token is sent on the wire; not stored.

## Bot — AI building

The bot is a normal WebSocket player. Triggers on chat regex `^@<Name>\s+(.+)$`.

For preset builds (`@Claude build castle here`), it calls a function from
`builders.mjs`. For freeform (`@Claude build a dragon here`), it spawns
`claude -p --model claude-opus-4-8` with a prompt that defines an API:

```js
block(x, y, z, BLOCK)
cube(x1, y1, z1, x2, y2, z2, BLOCK)
hollowCube(...)
sphere(cx, cy, cz, r, BLOCK)
hollowSphere(...)
cylinder(cx, cy, cz, r, h, BLOCK)
hollowCylinder(...)
disk(cx, cy, cz, r, BLOCK)
line(x1, y1, z1, x2, y2, z2, BLOCK)
// constants: every Block in Textures.js except BEDROCK (AIR, GRASS, …, the
// 16 colours, GOLD/IRON/COPPER, LAVA/GLOWSTONE/NEON_*, WATER, FIRE/ELECTRIC/
// STEAM). SANDBOX_API_DOC in ai.mjs is the prompt-facing description.
// Math is available
```

LLM returns JavaScript. `extractCode()` strips fences / leading prose, then
`runSandbox()` runs it in a **throwaway child process** (`sandbox-runner.mjs`,
10 s timeout, heap cap, empty env). Inside that process the code runs in a bare
`vm` context whose API is defined *in* the context, so it never holds a
host-realm object. Do not go back to passing host functions into
`vm.createContext`: that allowed `block.constructor('return process')()`, and
task names / chat text reach the prompt, so it was remote code execution by
prompt injection. The block list is then filtered (valid block IDs, coord
bounds, last write per cell wins, solid-block budget; AIR is free) and sent
over WebSocket throttled to ~40 ops/sec so users see the build happen.

Cached plans must stay reproducible: after changing the sandbox, check that
`scripts/rederive-plans.mjs --dry-run` reports the same set as before (only
builds that call `Math.random()` may differ).

Coordinate conventions: relative to user — origin (0,0,0) is center-bottom.
The bot translates to absolute world coords (`pos + speakerPos`).

`@Name come` / `@Name goto here` — "here" / "me" expand to the speaker's
position (bot tracks all players via `player_join`/`player_move`).

## Server hardening

The server is routinely exposed through tunnels, so treat every client as
hostile:

- Every WebSocket message is type-checked and clamped (`cleanText`, `cleanVec`,
  `inWorld`, `cleanTaskPosition` in `server.js`); the handler is wrapped in
  try/catch. A new message type must validate its fields the same way.
- Nothing is accepted before `join`. Block edits must be integer coords inside
  the world with a known block id; the bedrock layer (y=0) is immutable.
- Browser WebSocket connections must be same-origin (`ALLOWED_ORIGINS` adds
  hosts, `*` disables). Bots send no Origin header and are allowed.
- Limits: 64 KB frames, 1000 msgs/s per socket, chat 20/10 s, 200 players,
  2000 tasks, 2M block deltas. A 30 s ping drops dead sockets.
- `ADMIN_TOKEN=<secret>` requires an `X-Admin-Token` header on `/api/import`,
  `/api/jira/import` and `POST /api/qa` (the UI prompts for it). Unset = open.
- Imports and `data.json` go through `cleanTask`/`loadWorld`, so a bad file
  can't inject junk; a corrupt `data.json` is renamed aside, not overwritten.

## State / persistence

- `data.json` — `{ tasks, blockChanges, nextTaskSlot }`. Auto-save every 30s
  and on SIGINT/SIGTERM. Loaded on startup.
- `/api/export` returns this as a download. `/api/import` overwrites and
  broadcasts a `world_reset` to clients (which simply `location.reload()`).

## Deployment notes

Public access via tunneling:
- **ngrok** — reliable, needs auth token (free signup). `NGROK_AUTHTOKEN=…
  ./craftplan.sh ngrok` first time, persists to `~/.config/ngrok`.
- **Cloudflare quick tunnel** — `./craftplan.sh tunnel`. No account needed
  but DNS is sometimes slow / fails to register.

Office WiFi often has client isolation, so LAN multiplayer between colleagues
on the same network may not work. Tunnel is usually the safest path.

## Things I learned the hard way

- `nix run` serves files from the nix store, not from the working dir. After
  source edits, restart with `nix develop --command node server.js` (which
  `./craftplan.sh start` does).
- Three.js `InstancedMesh` raycasting is buggy enough that a manual AABB
  ray-test was simpler and more reliable for task structures.
- Raycaster from `setFromCamera` uses the camera position from the previous
  frame. To stay consistent with the player's current view direction, build
  the ray manually from `pos` + `yaw/pitch`.
- The new JIRA `/rest/api/3/search/jql` endpoint is POST-only and rejects
  unrestricted JQL (must include a project filter or similar).
- Always use `lsof ... || true` after `set -euo pipefail` — `lsof` exits 1
  when nothing matches and would silently abort the script otherwise.

## Roadmap

See `PLAN.md`.
